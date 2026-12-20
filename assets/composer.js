/* Interactive quantum circuit composer.
 *
 * Mounted on every <div class="composer"> by app.js (window.QComposer.mount(el)).
 *   data-n          number of qubits (default 2)
 *   data-panels     comma list of output panels: state,probs,bloch,matrix,code (default all)
 *   data-panel      panel shown first
 *   data-readonly   "1": the circuit cannot be edited (the step slider still works)
 *   data-gates      palette subset, e.g. "h,x,cx,measure"
 *   data-noise      "1": show the noise controls (density-matrix simulation)
 *   data-presets    "1": show the example-circuit menu
 *   <textarea class="qasm">  the starting circuit in OpenQASM
 * Challenges (auto-graded): data-challenge="ID" data-target="state:|00>+|11>" | "qasm:<circuit>" | "unitary-of-start"
 *   data-maxgates, data-locked (QASM of fixed gates placed first), data-goal (text shown to the learner)
 */
(function () {
  "use strict";
  const Q = () => window.QSim;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const toast = (m) => (window.CMToast ? window.CMToast(m) : console.log(m));
  const CW = 54, RH = 50, LX = 66, TY = 18;
  const PALETTE = [
    ["h", "H", "Hadamard: |0⟩→|+⟩, |1⟩→|−⟩"], ["x", "X", "Pauli X (NOT)"], ["y", "Y", "Pauli Y"], ["z", "Z", "Pauli Z (phase flip)"],
    ["s", "S", "S = √Z: phase i on |1⟩"], ["sdg", "S†", "S dagger"], ["t", "T", "T = ⁴√Z: phase e^{iπ/4} on |1⟩"], ["tdg", "T†", "T dagger"],
    ["sx", "√X", "square root of X"], ["rx", "RX", "rotation about x by θ"], ["ry", "RY", "rotation about y by θ"], ["rz", "RZ", "rotation about z by θ"],
    ["p", "P", "phase gate diag(1, e^{iλ})"], ["u", "U", "general single-qubit gate U(θ,φ,λ)"],
    ["cx", "CX", "controlled NOT: click the control, then the target"], ["cz", "CZ", "controlled Z"], ["cp", "CP", "controlled phase"],
    ["ch", "CH", "controlled Hadamard"], ["cry", "CRY", "controlled RY"], ["swap", "SWAP", "swap two qubits"], ["ccx", "CCX", "Toffoli: two controls, then the target"],
    ["rzz", "RZZ", "exp(−iθ Z⊗Z/2)"], ["measure", "M", "measure in the Z basis"], ["reset", "|0⟩", "reset to |0⟩"], ["barrier", "┊", "barrier (no effect on the state)"],
  ];
  const DEFAULT_PARAM = { rx: ["pi/2"], ry: ["pi/2"], rz: ["pi/2"], p: ["pi/4"], u: ["pi/2", "0", "pi"], cp: ["pi/2"], crx: ["pi/2"], cry: ["pi/2"], crz: ["pi/2"], rzz: ["pi/2"], rxx: ["pi/2"], ryy: ["pi/2"] };
  const PRESETS = {
    "Bell pair": "qreg q[2];\nh q[0];\ncx q[0],q[1];",
    "GHZ (3 qubits)": "qreg q[3];\nh q[0];\ncx q[0],q[1];\ncx q[1],q[2];",
    "Uniform superposition": "qreg q[3];\nh q[0];\nh q[1];\nh q[2];",
    "Phase kickback": "qreg q[2];\nx q[1];\nh q[0];\nh q[1];\ncx q[0],q[1];\nh q[0];",
    "Teleportation (deferred measurement)": "qreg q[3];\nry(1.1) q[0];\nbarrier q;\nh q[1];\ncx q[1],q[2];\ncx q[0],q[1];\nh q[0];\ncx q[1],q[2];\ncz q[0],q[2];",
    "Deutsch–Jozsa (balanced)": "qreg q[3];\nx q[2];\nh q[0];\nh q[1];\nh q[2];\ncx q[0],q[2];\ncx q[1],q[2];\nh q[0];\nh q[1];",
    "Grover, 2 qubits, marks |11⟩": "qreg q[2];\nh q[0];\nh q[1];\ncz q[0],q[1];\nh q[0];\nh q[1];\nx q[0];\nx q[1];\ncz q[0],q[1];\nx q[0];\nx q[1];\nh q[0];\nh q[1];",
    "QFT on 3 qubits (input |101⟩)": "qreg q[3];\nx q[0];\nx q[2];\nbarrier q;\nh q[0];\ncp(pi/2) q[1],q[0];\ncp(pi/4) q[2],q[0];\nh q[1];\ncp(pi/2) q[2],q[1];\nh q[2];\nswap q[0],q[2];",
    "Bernstein–Vazirani, s = 101": "qreg q[4];\nx q[3];\nh q[0];\nh q[1];\nh q[2];\nh q[3];\ncx q[0],q[3];\ncx q[2],q[3];\nh q[0];\nh q[1];\nh q[2];",
    "Toffoli from CNOT + T": "qreg q[3];\nh q[2];\ncx q[1],q[2];\ntdg q[2];\ncx q[0],q[2];\nt q[2];\ncx q[1],q[2];\ntdg q[2];\ncx q[0],q[2];\nt q[1];\nt q[2];\nh q[2];\ncx q[0],q[1];\nt q[0];\ntdg q[1];\ncx q[0],q[1];",
    "Mid-circuit measurement + feed-forward": "qreg q[2];\ncreg c[2];\nh q[0];\nmeasure q[0] -> c[0];\nif(c==1) x q[1];\nmeasure q[1] -> c[1];",
  };
  const isCtrl = (g) => { const d = Q().GATES[g]; return d && d.ctrl; };
  const arity = (g) => (g === "measure" || g === "reset" ? 1 : g === "barrier" ? 0 : Q().GATES[g].q);
  const nparams = (g) => (Q().GATES[g] ? Q().GATES[g].p : 0);
  const labelOf = (g) => ({ measure: "M", reset: "|0⟩" }[g] || (Q().GATES[g] ? Q().GATES[g].label : g.toUpperCase()));
  const fmtP = (v) => {
    const s = Q().fmtParam(v);
    return s.replace(/\*?pi/g, "π").replace(/^1π/, "π").replace(/-π/, "−π");
  };
  function hue(re, im) { let a = Math.atan2(im, re); if (a < 0) a += 2 * Math.PI; return (215 + (a / (2 * Math.PI)) * 360) % 360; }
  const phaseColor = (re, im, l = 52) => `hsl(${hue(re, im).toFixed(0)}, 70%, ${l}%)`;

  function mount(el) {
    if (el.dataset.mounted) return;
    el.dataset.mounted = "1";
    const QS = Q();
    const readonly = el.dataset.readonly === "1";
    const challenge = el.dataset.challenge || "";
    const panels = (el.dataset.panels || "state,probs,bloch,matrix,code").split(",").map((s) => s.trim());
    let panel = el.dataset.panel || panels[0];
    const allowed = el.dataset.gates ? el.dataset.gates.split(",").map((s) => s.trim()) : null;
    const maxGates = +(el.dataset.maxgates || 0);
    const coupling = el.dataset.coupling ? new Set(el.dataset.coupling.split(",").map((p) => p.split("-").map(Number).sort((a, b) => a - b).join("-"))) : null;
    const src = (el.querySelector("textarea.qasm") || {}).value || `qreg q[${el.dataset.n || 2}];`;
    const lockedSrc = (el.querySelector("textarea.locked") || {}).value || "";
    const maxQ = +(el.dataset.maxq || 8);
    const storeKey = challenge ? "qc-ch:" + challenge : null;

    // ------------------------------------------------------------------ model
    let circ;
    function load(text) {
      const c = QS.parseQASM(text);
      return { n: c.n, nc: c.nc, ops: c.ops.map((o) => ({ ...o })) };
    }
    let lockedOps = [];
    try {
      if (lockedSrc.trim()) lockedOps = load(lockedSrc).ops.map((o) => ({ ...o, locked: true }));
      circ = load(src);
      if (lockedOps.length) circ.ops = lockedOps.concat(circ.ops);
    } catch (e) { el.innerHTML = `<div class="output err">Circuit error: ${esc(e.message)}</div>`; return; }
    if (storeKey) {
      try { const sv = JSON.parse(localStorage.getItem(storeKey) || "null"); if (sv && sv.n === circ.n) circ.ops = lockedOps.concat(sv.ops.filter((o) => !o.locked)); } catch (e) { /* ignore */ }
    }
    let undo = [], redo = [];
    const snapshot = () => JSON.stringify(circ.ops);
    function commit(before) {
      if (before !== snapshot()) { undo.push(before); if (undo.length > 100) undo.shift(); redo = []; }
      if (storeKey) try { localStorage.setItem(storeKey, JSON.stringify({ n: circ.n, ops: circ.ops })); } catch (e) { /* ignore */ }
      step = null; draw(); update();
    }

    // ------------------------------------------------------------------ DOM
    const pal = PALETTE.filter(([g]) => !allowed || allowed.includes(g));
    const goal = (el.querySelector(".cm-goal-src") || {}).innerHTML || el.dataset.goal || "";
    const title = (el.querySelector(".cm-title") || {}).textContent || "";
    el.innerHTML = `${title ? `<div class="cm-title">${esc(title)}</div>` : ""}
      ${challenge ? `<div class="cm-goal"><span class="cm-tag">Circuit challenge · auto-graded</span><span class="cm-status">not solved yet</span><div class="cm-goal-text">${goal}</div></div>` : ""}
      ${readonly ? "" : `<div class="cm-palette">${pal.map(([g, l, t]) => `<button class="cm-pg" data-g="${g}" title="${esc(t)}">${l}</button>`).join("")}</div>`}
      <div class="cm-toolbar">
        ${readonly ? "" : `<button class="btn small ghost cm-undo" title="Undo (Ctrl+Z)">↶</button><button class="btn small ghost cm-redo" title="Redo (Ctrl+Y)">↷</button>
        <button class="btn small ghost cm-clear" title="Remove all gates">Clear</button>
        ${challenge ? "" : `<span class="cm-nq">qubits <button class="btn small ghost cm-qm">−</button><b class="cm-nqv"></b><button class="btn small ghost cm-qp">+</button></span>`}`}
        ${el.dataset.presets === "1" ? `<select class="cm-presets"><option value="">Load an example…</option>${Object.keys(PRESETS).map((k) => `<option>${esc(k)}</option>`).join("")}</select>` : ""}
        <span class="cm-info muted"></span>
      </div>
      <div class="cm-hint muted">${readonly ? "Drag the slider (or press ▶) to watch the state change gate by gate." : "Click a gate, then click a wire to place it (two-qubit gates: control first, then target). Click a placed gate to edit or delete it; drag it to move it."}</div>
      <div class="cm-board"><svg class="cm-svg" xmlns="http://www.w3.org/2000/svg"></svg></div><div class="cm-pop" hidden></div>
      <div class="cm-step"><button class="btn small ghost cm-play" title="Animate the circuit gate by gate">▶</button>
        <input type="range" class="cm-slider" min="0" value="0"><span class="cm-stepv muted"></span></div>
      ${el.dataset.noise === "1" ? `<div class="cm-noise"><b>Noise</b> <label>depolarizing error per gate p = <input type="range" class="cm-dep" min="0" max="0.2" step="0.002" value="0"><span class="cm-depv">0</span></label>
        <label>readout error <input type="range" class="cm-ro" min="0" max="0.2" step="0.005" value="0"><span class="cm-rov">0</span></label></div>` : ""}
      <div class="cm-tabs">${panels.map((p) => `<button class="cm-tab" data-p="${p}">${{ state: "State vector", probs: "Probabilities & shots", bloch: "Bloch spheres", matrix: "Unitary matrix", code: "Code (QASM / Python)" }[p]}</button>`).join("")}</div>
      <div class="cm-out"></div>
      ${challenge ? `<div class="cm-check"><button class="btn cm-checkbtn">✓ Check my circuit</button><span class="cm-verdict"></span></div>` : ""}`;
    const svg = el.querySelector(".cm-svg"), pop = el.querySelector(".cm-pop"), out = el.querySelector(".cm-out");
    const slider = el.querySelector(".cm-slider");
    let armed = null, pending = [], pendingCol = 0, selected = -1, step = null, layout = [];

    // ------------------------------------------------------------------ layout
    function computeLayout() {
      const level = new Array(circ.n).fill(0); const cols = [];
      circ.ops.forEach((o) => {
        let qs = o.q.length ? o.q : [...Array(circ.n).keys()];
        const lo = Math.min(...qs), hi = Math.max(...qs);
        let c = 0; for (let q = lo; q <= hi; q++) c = Math.max(c, level[q]);
        for (let q = lo; q <= hi; q++) level[q] = c + 1;
        cols.push(c);
      });
      return cols;
    }
    const nCols = () => (layout.length ? Math.max(...layout) + 1 : 0);

    // ------------------------------------------------------------------ drawing
    function draw() {
      layout = computeLayout();
      const nc = nCols(), cols = nc + (readonly ? 0 : 2), W = LX + cols * CW + 20, H = TY + circ.n * RH + 6;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", W); svg.setAttribute("height", H);
      const X = (c) => LX + c * CW + CW / 2, Y = (q) => TY + q * RH + RH / 2;
      let h = "";
      // step highlight
      const k = step == null ? nc : step;
      if (k < nc) h += `<rect class="cm-future" x="${LX + k * CW}" y="${TY - 6}" width="${(nc - k) * CW + 4}" height="${circ.n * RH + 6}"/>`;
      if (step != null && step <= nc) h += `<line class="cm-cursor" x1="${LX + k * CW}" x2="${LX + k * CW}" y1="${TY - 8}" y2="${TY + circ.n * RH}"/>`;
      for (let q = 0; q < circ.n; q++) {
        h += `<text class="cm-ql" x="8" y="${Y(q) + 5}">q<tspan baseline-shift="sub" font-size="10">${q}</tspan> |0⟩</text>`;
        h += `<line class="cm-wire" x1="${LX - 6}" x2="${W - 10}" y1="${Y(q)}" y2="${Y(q)}"/>`;
        if (!readonly) for (let c = 0; c < cols; c++) h += `<rect class="cm-slot" data-c="${c}" data-q="${q}" x="${LX + c * CW + 3}" y="${TY + q * RH + 3}" width="${CW - 6}" height="${RH - 6}" rx="6"/>`;
      }
      pending.forEach((q) => { h += `<circle class="cm-pending" cx="${X(pendingCol)}" cy="${Y(q)}" r="7"/>`; });
      circ.ops.forEach((o, i) => {
        const c = layout[i], x = X(c), sel = i === selected ? " sel" : "", lk = o.locked ? " locked" : "";
        let g = `<g class="cm-op${sel}${lk}" data-i="${i}">`;
        if (o.g === "barrier") {
          const qs = o.q.length ? o.q : [...Array(circ.n).keys()];
          g += `<rect class="cm-hit" x="${x - 10}" y="${Y(Math.min(...qs)) - 20}" width="20" height="${(Math.max(...qs) - Math.min(...qs)) * RH + 40}"/>`;
          g += `<line class="cm-barrier" x1="${x}" x2="${x}" y1="${Y(Math.min(...qs)) - 20}" y2="${Y(Math.max(...qs)) + 20}"/>`;
          h += g + "</g>"; return;
        }
        const d = QS.GATES[o.g];
        const box = (q, lab, sub) => `<rect class="cm-gate${o.g === "measure" ? " meas" : ""}" x="${x - 19}" y="${Y(q) - 19}" width="38" height="38" rx="5"/>` +
          (o.g === "measure" ? `<path class="cm-meter" d="M${x - 11} ${Y(q) + 7} A 12 12 0 0 1 ${x + 11} ${Y(q) + 7}"/><line class="cm-meter" x1="${x}" y1="${Y(q) + 7}" x2="${x + 8}" y2="${Y(q) - 8}"/>` :
            `<text class="cm-gl${lab.length > 2 ? " small" : ""}" x="${x}" y="${Y(q) + (sub ? 0 : 5)}">${esc(lab)}</text>` + (sub ? `<text class="cm-gp" x="${x}" y="${Y(q) + 13}">${esc(sub)}</text>` : ""));
        const psub = o.p && o.p.length ? o.p.map(fmtP).join(",") : "";
        if (o.cond) g += `<text class="cm-cond" x="${x}" y="${Y(o.q[0]) - 23}">if c=${o.cond.val}</text>`;
        if (d && (d.ctrl || o.g === "swap" || o.q.length > 1)) {
          const lo = Math.min(...o.q), hi = Math.max(...o.q);
          g += `<rect class="cm-hit" x="${x - 20}" y="${Y(lo) - 20}" width="40" height="${(hi - lo) * RH + 40}"/>`;
          g += `<line class="cm-vline" x1="${x}" x2="${x}" y1="${Y(lo)}" y2="${Y(hi)}"/>`;
          if (o.g === "swap") o.q.forEach((q) => { g += `<path class="cm-swap" d="M${x - 7} ${Y(q) - 7}L${x + 7} ${Y(q) + 7}M${x + 7} ${Y(q) - 7}L${x - 7} ${Y(q) + 7}"/>`; });
          else if (d.ctrl) {
            const ctrls = o.q.slice(0, d.ctrl), targ = o.q.slice(d.ctrl);
            ctrls.forEach((q) => { g += `<circle class="cm-dot" cx="${x}" cy="${Y(q)}" r="5.5"/>`; });
            if (d.base === "x") g += `<circle class="cm-plus" cx="${x}" cy="${Y(targ[0])}" r="12"/><path class="cm-plusl" d="M${x - 12} ${Y(targ[0])}H${x + 12}M${x} ${Y(targ[0]) - 12}V${Y(targ[0]) + 12}"/>`;
            else if (d.base === "z") g += `<circle class="cm-dot" cx="${x}" cy="${Y(targ[0])}" r="5.5"/>`;
            else if (d.base === "swap") targ.forEach((q) => { g += `<path class="cm-swap" d="M${x - 7} ${Y(q) - 7}L${x + 7} ${Y(q) + 7}M${x + 7} ${Y(q) - 7}L${x - 7} ${Y(q) + 7}"/>`; });
            else g += box(targ[0], d.label, psub);
          } else { // rzz, rxx, iswap…: a tall box
            g += `<rect class="cm-gate" x="${x - 19}" y="${Y(lo) - 19}" width="38" height="${(hi - lo) * RH + 38}" rx="5"/>` +
              `<text class="cm-gl small" x="${x}" y="${(Y(lo) + Y(hi)) / 2 + (psub ? 0 : 5)}">${esc(d.label)}</text>` + (psub ? `<text class="cm-gp" x="${x}" y="${(Y(lo) + Y(hi)) / 2 + 13}">${esc(psub)}</text>` : "");
          }
        } else {
          g += box(o.q[0], labelOf(o.g), psub);
        }
        h += g + "</g>";
      });
      svg.innerHTML = h;
      slider.max = nc; slider.value = step == null ? nc : step;
      el.querySelector(".cm-stepv").textContent = (step == null || step >= nc) ? `after all ${nc} column${nc === 1 ? "" : "s"}` : `after column ${step} of ${nc}`;
      const nq = el.querySelector(".cm-nqv"); if (nq) nq.textContent = circ.n;
      const cnt = circ.ops.filter((o) => !o.locked && o.g !== "barrier").length;
      el.querySelector(".cm-info").textContent = `${cnt} gate${cnt === 1 ? "" : "s"}${maxGates ? ` (at most ${maxGates})` : ""} · depth ${nc}${coupling ? ` · connected pairs: ${[...coupling].join(", ")}` : ""}`;
      el.querySelectorAll(".cm-pg").forEach((b) => b.classList.toggle("armed", b.dataset.g === armed));
    }

    // ------------------------------------------------------------------ editing
    function insertAt(op, col) {
      const idx = layout.findIndex((c) => c >= col);
      if (idx < 0) circ.ops.push(op); else circ.ops.splice(idx, 0, op);
      return idx < 0 ? circ.ops.length - 1 : idx;
    }
    function place(col, q) {
      const g = armed, need = arity(g);
      if (g === "barrier") { const before = snapshot(); insertAt({ g, q: [] }, col); commit(before); return; }
      if (pending.includes(q)) return;
      if (!pending.length) pendingCol = col;
      pending.push(q);
      if (pending.length < need) { draw(); el.querySelector(".cm-hint").textContent = `${labelOf(g)}: now click the ${need - pending.length === 1 && isCtrl(g) ? "target" : "next"} qubit.`; return; }
      const before = snapshot();
      const op = { g, q: pending.slice(), p: (DEFAULT_PARAM[g] || []).map((e) => QS.evalExpr(e)) };
      if (g === "measure") op.c = q;
      const i = insertAt(op, pendingCol); pending = [];
      el.querySelector(".cm-hint").textContent = "Placed. Click another wire to place it again, or Esc to stop.";
      commit(before);
      if (nparams(g)) openPop(i);
    }
    function remove(i) { if (circ.ops[i].locked) return; const before = snapshot(); circ.ops.splice(i, 1); selected = -1; pop.hidden = true; commit(before); }
    function openPop(i) {
      const o = circ.ops[i]; if (!o || readonly || o.locked) return;
      selected = i; draw();
      const names = { u: ["θ", "φ", "λ"] }[o.g] || [o.g === "p" || o.g === "cp" ? "λ" : "θ"];
      pop.innerHTML = `<div class="cm-pop-h"><b>${esc(labelOf(o.g))}</b> on ${o.q.map((q) => "q" + q).join(", ")}<button class="cm-x" title="close">×</button></div>` +
        (o.p || []).map((v, k) => `<label class="cm-pl">${names[k] || "p" + k} = <input class="cm-pe" data-k="${k}" value="${esc(QS.fmtParam(v).replace(/\*/g, ""))}" size="9">
          <input type="range" class="cm-pr" data-k="${k}" min="${-2 * Math.PI}" max="${2 * Math.PI}" step="0.01" value="${v}"></label>`).join("") +
        `<div class="cm-pop-b"><button class="btn small ghost cm-left" title="earlier">◀</button><button class="btn small ghost cm-right" title="later">▶</button>
         <button class="btn small danger cm-del">Delete</button></div>`;
      pop.hidden = false;
      const bb = svg.querySelector(`.cm-op[data-i="${i}"]`).getBoundingClientRect(), pb = el.getBoundingClientRect();
      pop.style.left = Math.max(4, Math.min(bb.left - pb.left, pb.width - 256)) + "px";
      pop.style.top = (bb.bottom - pb.top + 6) + "px";
      const before = snapshot();
      pop.querySelector(".cm-x").onclick = () => { pop.hidden = true; selected = -1; commit(before); };
      pop.querySelector(".cm-del").onclick = () => remove(i);
      pop.querySelector(".cm-left").onclick = () => { if (i > 0 && !circ.ops[i - 1].locked) { const b = snapshot(); [circ.ops[i - 1], circ.ops[i]] = [circ.ops[i], circ.ops[i - 1]]; commit(b); openPop(i - 1); } };
      pop.querySelector(".cm-right").onclick = () => { if (i < circ.ops.length - 1) { const b = snapshot(); [circ.ops[i + 1], circ.ops[i]] = [circ.ops[i], circ.ops[i + 1]]; commit(b); openPop(i + 1); } };
      pop.querySelectorAll(".cm-pe").forEach((inp) => inp.addEventListener("input", () => {
        try { const v = QS.evalExpr(inp.value); o.p[+inp.dataset.k] = v; pop.querySelector(`.cm-pr[data-k="${inp.dataset.k}"]`).value = v; inp.classList.remove("bad"); draw(); update(); }
        catch (e) { inp.classList.add("bad"); }
      }));
      pop.querySelectorAll(".cm-pr").forEach((r) => r.addEventListener("input", () => {
        const v = +r.value; o.p[+r.dataset.k] = v; pop.querySelector(`.cm-pe[data-k="${r.dataset.k}"]`).value = (+v.toFixed(3)) + ""; draw(); update();
      }));
    }
    // drag and drop of placed gates
    let drag = null;
    svg.addEventListener("pointerdown", (e) => {
      const opEl = e.target.closest(".cm-op");
      if (opEl && !readonly) {
        const i = +opEl.dataset.i; if (circ.ops[i].locked) return;
        const pt = svgPoint(e); drag = { i, x0: e.clientX, y0: e.clientY, q0: Math.floor((pt.y - TY) / RH), moved: false };
        svg.setPointerCapture(e.pointerId);
      }
    });
    svg.addEventListener("pointermove", (e) => {
      if (!drag) return;
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) { drag.moved = true; svg.classList.add("dragging"); }
    });
    svg.addEventListener("pointerup", (e) => {
      if (!drag) return;
      const d = drag; drag = null; svg.classList.remove("dragging");
      if (!d.moved) { if (armed) return; openPop(d.i); return; }
      const pt = svgPoint(e), col = Math.max(0, Math.floor((pt.x - LX) / CW)), q = Math.floor((pt.y - TY) / RH);
      const op = circ.ops[d.i], dq = q - d.q0, nq = op.q.map((x) => x + dq);
      if (nq.some((x) => x < 0 || x >= circ.n)) { toast("That would move the gate off the circuit"); return; }
      const before = snapshot();
      circ.ops.splice(d.i, 1); layout = computeLayout();
      op.q = nq; if (op.g === "measure" && op.c === op.q[0] - dq) op.c = op.q[0];
      insertAt(op, col); selected = -1; pop.hidden = true; commit(before);
    });
    function svgPoint(e) { const r = svg.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    svg.addEventListener("click", (e) => {
      if (readonly || !armed) return;
      const pt = svgPoint(e), c = Math.max(0, Math.floor((pt.x - LX) / CW)), q = Math.floor((pt.y - TY) / RH);
      if (q < 0 || q >= circ.n) return;
      if (maxGates && circ.ops.filter((o) => !o.locked && o.g !== "barrier").length >= maxGates && pending.length === 0) { toast(`This challenge allows at most ${maxGates} gates`); return; }
      place(c, q);
    });
    el.querySelectorAll(".cm-pg").forEach((b) => b.addEventListener("click", () => {
      armed = armed === b.dataset.g ? null : b.dataset.g; pending = [];
      el.querySelector(".cm-hint").textContent = armed ? `${labelOf(armed)} selected: click ${arity(armed) > 1 ? (isCtrl(armed) ? "the control qubit" : "the first qubit") : "a wire"}. Esc cancels.` : "";
      draw();
    }));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { armed = null; pending = []; pop.hidden = true; selected = -1; draw(); }
      if ((e.key === "Delete" || e.key === "Backspace") && selected >= 0 && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") { e.preventDefault(); remove(selected); }
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && e.target.tagName !== "TEXTAREA") { e.preventDefault(); doUndo(); }
      if ((e.ctrlKey || e.metaKey) && e.key === "y" && e.target.tagName !== "TEXTAREA") { e.preventDefault(); doRedo(); }
    });
    el.tabIndex = 0;
    function doUndo() { if (!undo.length) return; redo.push(snapshot()); circ.ops = JSON.parse(undo.pop()); selected = -1; pop.hidden = true; commit(snapshot()); }
    function doRedo() { if (!redo.length) return; undo.push(snapshot()); circ.ops = JSON.parse(redo.pop()); selected = -1; pop.hidden = true; draw(); update(); }
    const on = (sel, fn) => { const b = el.querySelector(sel); if (b) b.addEventListener("click", fn); };
    on(".cm-undo", doUndo); on(".cm-redo", doRedo);
    on(".cm-clear", () => { const b = snapshot(); circ.ops = circ.ops.filter((o) => o.locked); selected = -1; pop.hidden = true; commit(b); });
    on(".cm-qp", () => { if (circ.n >= maxQ) { toast(`At most ${maxQ} qubits here`); return; } circ.n++; commit(""); });
    on(".cm-qm", () => {
      if (circ.n <= 1) return;
      if (circ.ops.some((o) => o.q.includes(circ.n - 1))) { toast(`Remove the gates on q${circ.n - 1} first`); return; }
      circ.n--; commit("");
    });
    const pre = el.querySelector(".cm-presets");
    if (pre) pre.addEventListener("change", () => { if (!pre.value) return; const b = snapshot(); const c = load(PRESETS[pre.value]); circ.n = c.n; circ.ops = c.ops; pre.value = ""; commit(b); });
    slider.addEventListener("input", () => { step = +slider.value; if (step >= nCols()) step = null; draw(); update(); });
    let playing = null;
    on(".cm-play", () => {
      const btn = el.querySelector(".cm-play");
      if (playing) { clearInterval(playing); playing = null; btn.textContent = "▶"; return; }
      step = 0; draw(); update(); btn.textContent = "⏸";
      playing = setInterval(() => {
        step++; if (step >= nCols()) { step = null; clearInterval(playing); playing = null; btn.textContent = "▶"; }
        draw(); update();
      }, 750);
    });
    el.querySelectorAll(".cm-noise input").forEach((r) => r.addEventListener("input", () => {
      el.querySelector(".cm-depv").textContent = (+el.querySelector(".cm-dep").value).toFixed(3);
      el.querySelector(".cm-rov").textContent = (+el.querySelector(".cm-ro").value).toFixed(3); update();
    }));
    el.querySelectorAll(".cm-tab").forEach((t) => t.addEventListener("click", () => { panel = t.dataset.p; update(); }));

    // ------------------------------------------------------------------ simulation and output panels
    function opsUpTo() { const k = step == null ? Infinity : step; return circ.ops.filter((o, i) => layout[i] < k); }
    function curState() { const s = new QS.State(circ.n); opsUpTo().forEach((o) => { if (QS.GATES[o.g] && !o.cond) s.gate(o.g, o.q, o.p); }); return s; }
    const hasMeas = () => circ.ops.some((o) => o.g === "measure" || o.g === "reset" || o.cond);
    function noisyProbs() {
      const p = +((el.querySelector(".cm-dep") || {}).value || 0);
      if (!p || circ.n > 6) return null;
      const d = new QS.Density(circ.n);
      opsUpTo().forEach((o) => { if (QS.GATES[o.g] && !o.cond) { d.gate(o.g, o.q, o.p); o.q.forEach((q) => d.kraus(QS.CH.depolarizing(p), [q])); } });
      return d;
    }
    function readout(probs) {
      const e = +((el.querySelector(".cm-ro") || {}).value || 0);
      if (!e) return probs;
      let p = Array.from(probs);
      for (let q = 0; q < circ.n; q++) {
        const b = 1 << (circ.n - 1 - q), np = new Array(p.length).fill(0);
        for (let i = 0; i < p.length; i++) { np[i] += (1 - e) * p[i]; np[i ^ b] += e * p[i]; }
        p = np;
      }
      return p;
    }
    function update() {
      el.querySelectorAll(".cm-tab").forEach((t) => t.classList.toggle("on", t.dataset.p === panel));
      try { out.innerHTML = ""; ({ state: pState, probs: pProbs, bloch: pBloch, matrix: pMatrix, code: pCode }[panel] || pState)(); }
      catch (e) { out.innerHTML = `<div class="output err">${esc(e.message || e)}</div>`; }
    }
    function pState() {
      const s = curState(), N = s.dim, showAll = el.dataset.showall === "1";
      let rows = "";
      for (let i = 0; i < N; i++) {
        const re = s.re[i], im = s.im[i], m = Math.hypot(re, im);
        if (m < 1e-9 && !showAll) continue;
        const ang = Math.atan2(im, re);
        rows += `<tr><td class="ket">|${QS.bits(i, circ.n)}⟩</td><td class="amp">${QS.fmtC(re, im)}</td>
          <td class="barc"><div class="ampbar"><span style="width:${(m * 100).toFixed(1)}%;background:${phaseColor(re, im)}"></span></div></td>
          <td class="ph"><svg viewBox="-12 -12 24 24" width="22" height="22"><circle r="10" class="phc"/><line x2="${(9 * Math.cos(-ang)).toFixed(2)}" y2="${(9 * Math.sin(-ang)).toFixed(2)}" stroke="${phaseColor(re, im, 45)}" stroke-width="2.4"/></svg></td>
          <td class="pr">${(m * m * 100).toFixed(1)}%</td><td class="pa muted">${m > 1e-9 ? ((ang / Math.PI).toFixed(3).replace("-0.000", "0.000")) + "π" : ""}</td></tr>`;
        if (i > 255) { rows += `<tr><td colspan="6" class="muted">… (showing the first 256 basis states)</td></tr>`; break; }
      }
      const note = hasMeas() ? `<p class="muted small">Measurements, resets and classically-controlled gates are skipped here: this is the state just before them. Use “Probabilities & shots” to run the full circuit.</p>` : "";
      out.innerHTML = `<div class="cm-ket">|ψ⟩ = ${esc(s.toString())}</div>${note}
        <table class="cm-amps"><thead><tr><th>basis</th><th>amplitude</th><th>magnitude (colour = phase)</th><th>phase</th><th>probability</th><th></th></tr></thead><tbody>${rows}</tbody></table>
        <label class="small muted"><input type="checkbox" class="cm-all" ${showAll ? "checked" : ""}> show zero amplitudes</label>`;
      out.querySelector(".cm-all").addEventListener("change", (e) => { el.dataset.showall = e.target.checked ? "1" : ""; update(); });
    }
    function bars(entries, total, overlay) {
      const max = Math.max(...entries.map(([, v]) => v / total), overlay ? Math.max(...Object.values(overlay), 0) : 0, 1e-9);
      return `<div class="cm-hist">${entries.map(([k, v]) => `<div class="hb"><div class="hb-col"><div class="hb-bar" style="height:${(v / total / max) * 100}%"></div>${overlay && overlay[k] != null ? `<div class="hb-ov" style="bottom:${(overlay[k] / max) * 100}%"></div>` : ""}</div><div class="hb-v">${(v / total * 100).toFixed(1)}%</div><div class="hb-k">${k}</div></div>`).join("")}</div>`;
    }
    function pProbs() {
      const dm = noisyProbs();
      const s = curState();
      let probs = dm ? dm.probs() : s.probs();
      probs = readout(probs);
      const N = probs.length;
      let entries = [];
      for (let i = 0; i < N; i++) if (probs[i] > 1e-9 || N <= 16) entries.push([QS.bits(i, circ.n), probs[i]]);
      if (entries.length > 64) entries = entries.sort((a, b) => b[1] - a[1]).slice(0, 64).sort((a, b) => (a[0] < b[0] ? -1 : 1));
      const ideal = dm ? Object.fromEntries(Array.from(s.probs()).map((v, i) => [QS.bits(i, circ.n), v])) : null;
      out.innerHTML = `<div class="cm-sub">${dm ? "Noisy outcome probabilities (bars) — the ideal value is the thin line" : "Exact outcome probabilities if every qubit is measured now"}${hasMeas() ? " (gates before the first measurement)" : ""}</div>
        ${bars(entries, 1, ideal)}${dm ? `<p class="small muted">Purity Tr(ρ²) = ${dm.purity().toFixed(4)} (1 for a pure state, ${(1 / N).toFixed(4)} for the maximally mixed state)</p>` : ""}
        <div class="cm-shots"><label>Shots <select class="cm-nshots"><option>10</option><option>100</option><option selected>1024</option><option>8192</option></select></label>
        <button class="btn small cm-runshots">▶ Run on the simulator</button><span class="muted small cm-shotnote"></span></div><div class="cm-counts"></div>`;
      out.querySelector(".cm-runshots").addEventListener("click", () => {
        const shots = +out.querySelector(".cm-nshots").value;
        const sub = { n: circ.n, nc: circ.nc, ops: opsUpTo() };
        let counts;
        if (!sub.ops.some((o) => o.g === "measure")) {
          // no measurement gates: measure every qubit at the end
          const src = dm ? Array.from(readout(dm.probs())) : readout(s.probs());
          const rnd = Math.random; counts = {};
          const cdf = []; let acc = 0; src.forEach((p) => { acc += p; cdf.push(acc); });
          for (let k = 0; k < shots; k++) { const r = rnd() * acc; let i = cdf.findIndex((c) => c >= r); if (i < 0) i = cdf.length - 1; const key = QS.bits(i, circ.n); counts[key] = (counts[key] || 0) + 1; }
          out.querySelector(".cm-shotnote").textContent = "every qubit measured at the end (bits q0 q1 … left to right)";
        } else {
          counts = QS.run(sub, shots).counts;
          out.querySelector(".cm-shotnote").textContent = "classical bits c0 c1 … left to right" + (QS.isDynamic(sub) ? " · dynamic circuit: every shot simulated separately" : "");
        }
        const ent = Object.entries(counts).sort((a, b) => (a[0] < b[0] ? -1 : 1));
        out.querySelector(".cm-counts").innerHTML = `<div class="cm-sub">${shots} shots</div>` + bars(ent, shots) +
          `<div class="small muted">${ent.map(([k, v]) => `${k}: ${v}`).join(" · ")}</div>`;
      });
    }
    function pBloch() {
      const dm = noisyProbs(), s = curState();
      out.innerHTML = `<div class="cm-sub">The state of each qubit on its own (its reduced density matrix). An arrow shorter than the sphere's radius means the qubit is entangled with others${dm ? " or noisy" : ""}.</div><div class="cm-blochs"></div>`;
      const box = out.querySelector(".cm-blochs");
      for (let q = 0; q < circ.n; q++) {
        const v = dm ? dm.bloch(q) : s.bloch(q), L = Math.hypot(...v);
        const d = document.createElement("div"); d.className = "cm-bl";
        d.innerHTML = `<canvas width="150" height="150"></canvas><div><b>q${q}</b> · |r| = ${L.toFixed(3)}</div><div class="muted small">(${v.map((x) => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(2)).join(", ")})</div>`;
        box.appendChild(d);
        const V = window.QBloch.view(d.querySelector("canvas"), { small: true });
        V.set([{ v, color: L < 0.98 ? "#9a5bd6" : "#e2552e" }]);
      }
    }
    function pMatrix() {
      if (circ.n > 5) { out.innerHTML = `<p class="muted">The unitary of ${circ.n} qubits is ${1 << circ.n} × ${1 << circ.n}: too big to show. Use 5 qubits or fewer.</p>`; return; }
      const sub = { n: circ.n, ops: opsUpTo().filter((o) => QS.GATES[o.g] && !o.cond) };
      const U = QS.unitary(sub), N = U.length, cs = N <= 8 ? 46 : N <= 16 ? 26 : 14;
      let h = `<div class="cm-sub">The circuit's unitary U (column j = U|j⟩). Colour = phase, size = magnitude. Hover for values.${hasMeas() ? " Measurements are left out." : ""}</div><div class="cm-mat" style="grid-template-columns: 50px repeat(${N}, ${cs}px)"><div></div>`;
      for (let j = 0; j < N; j++) h += `<div class="mh">${N <= 16 ? QS.bits(j, circ.n) : j}</div>`;
      for (let i = 0; i < N; i++) {
        h += `<div class="mh">${QS.bits(i, circ.n)}</div>`;
        for (let j = 0; j < N; j++) {
          const [re, im] = U[i][j], m = Math.hypot(re, im);
          h += `<div class="mc" title="⟨${QS.bits(i, circ.n)}|U|${QS.bits(j, circ.n)}⟩ = ${QS.fmtC(re, im)}" style="height:${cs}px">${m > 1e-9 ? `<span style="width:${m * 100}%;height:${m * 100}%;background:${phaseColor(re, im)}"></span>` : ""}${N <= 4 && m > 1e-9 ? `<i>${QS.fmtC(re, im)}</i>` : ""}</div>`;
        }
      }
      out.innerHTML = h + "</div>";
    }
    function pythonOf() {
      const L = [`from qc import Circuit, show, histogram`, ``, `c = Circuit(${circ.n})`];
      circ.ops.forEach((o) => {
        if (o.g === "barrier") return;
        if (o.g === "measure" || o.g === "reset" || o.cond) { L.push(`# (${o.g === "measure" ? "measurement" : o.g} on q${o.q[0]} left out: qc.Circuit is unitary-only)`); return; }
        const ps = (o.p || []).map((v) => QS.fmtParam(v).replace(/pi/g, "np.pi")).join(", ");
        L.push(`c.${o.g}(${ps ? ps + ", " : ""}${o.q.join(", ")})`);
      });
      L.push(``, `print(c.draw())`, `print(show(c.state()))`, `print(histogram(c.run(1024)))`);
      const txt = L.join("\n");
      return txt.includes("np.pi") ? "import numpy as np\n" + txt : txt;
    }
    function qiskitOf() {
      const L = [`from qiskit import QuantumCircuit`, `import numpy as np`, ``, `# NOTE: Qiskit prints bit strings with qubit 0 on the RIGHT; this course puts q0 on the LEFT.`,
        `qc = QuantumCircuit(${circ.n}${circ.ops.some((o) => o.g === "measure") ? ", " + Math.max(circ.nc, circ.n) : ""})`];
      circ.ops.forEach((o) => {
        const ps = (o.p || []).map((v) => QS.fmtParam(v).replace(/pi/g, "np.pi"));
        if (o.g === "measure") L.push(`qc.measure(${o.q[0]}, ${o.c >= 0 ? o.c : o.q[0]})`);
        else if (o.g === "barrier") L.push(`qc.barrier()`);
        else if (o.g === "reset") L.push(`qc.reset(${o.q[0]})`);
        else L.push(`qc.${o.g === "u" ? "u" : o.g}(${ps.concat(o.q.map(String)).join(", ")})${o.cond ? `  # classically controlled: use qc.if_test` : ""}`);
      });
      return L.join("\n");
    }
    function pCode() {
      const plain = { n: circ.n, nc: circ.nc, ops: circ.ops };
      out.innerHTML = `<div class="cm-code"><div class="cm-sub">OpenQASM 2.0 ${readonly ? "" : "— edit it and press Apply (or Ctrl+Enter)"}</div>
        <textarea class="cm-qasm editor" spellcheck="false" ${readonly ? "readonly" : ""}>${esc(QS.toQASM(plain))}</textarea>
        <div class="cm-codebtns">${readonly ? "" : `<button class="btn small cm-apply">Apply</button>`}<button class="btn small ghost" data-copy="qasm">Copy QASM</button>
        <button class="btn small ghost" data-copy="py">Copy Python (qc.py)</button><button class="btn small ghost" data-copy="qiskit">Copy Qiskit</button><span class="cm-cerr"></span></div>
        <details><summary>Python with the course library</summary><pre class="cm-pre">${esc(pythonOf())}</pre></details>
        <details><summary>Qiskit</summary><pre class="cm-pre">${esc(qiskitOf())}</pre></details></div>`;
      const ta = out.querySelector(".cm-qasm");
      ta.style.height = Math.min(420, 30 + ta.value.split("\n").length * 19) + "px";
      const apply = () => {
        try {
          const c = load(ta.value); const b = snapshot();
          if (challenge && c.n !== circ.n) throw new Error(`this challenge uses ${circ.n} qubits`);
          circ.n = c.n; circ.nc = c.nc; circ.ops = lockedOps.length ? lockedOps.concat(c.ops.slice(lockedOps.length)) : c.ops;
          commit(b); toast("Circuit updated from QASM");
        } catch (e) { out.querySelector(".cm-cerr").textContent = "✗ " + e.message; out.querySelector(".cm-cerr").className = "cm-cerr bad"; }
      };
      const ab = out.querySelector(".cm-apply"); if (ab) ab.addEventListener("click", apply);
      ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); apply(); } });
      out.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
        const t = { qasm: () => QS.toQASM(plain), py: pythonOf, qiskit: qiskitOf }[b.dataset.copy]();
        try { await navigator.clipboard.writeText(t); toast("Copied ✓"); } catch (e) { toast("Copy failed: select the text instead"); }
      }));
    }

    // ------------------------------------------------------------------ challenge checking
    if (challenge) {
      const target = el.dataset.target || "";
      const verdict = el.querySelector(".cm-verdict");
      const solved = () => { const st = el.querySelector(".cm-status"); st.textContent = "✓ Solved"; st.className = "cm-status solved"; el.classList.add("solved"); };
      try { const d = JSON.parse(localStorage.getItem("qc-progress-v1") || "{}"); if (d.ex && d.ex[challenge]) solved(); } catch (e) { /* ignore */ }
      el.querySelector(".cm-checkbtn").addEventListener("click", () => {
        const user = circ.ops.filter((o) => !o.locked && o.g !== "barrier");
        let ok = false, msg = "";
        try {
          if (user.some((o) => o.g === "measure" || o.g === "reset" || o.cond)) throw new Error("leave out measurements: the check compares quantum states");
          if (allowed && user.some((o) => !allowed.includes(o.g))) throw new Error("use only the gates in the palette");
          if (coupling) { const bad = user.find((o) => o.q.length === 2 && !coupling.has(Math.min(...o.q) + "-" + Math.max(...o.q))); if (bad) throw new Error(`q${bad.q[0]} and q${bad.q[1]} are not connected on this chip (allowed pairs: ${[...coupling].join(", ")})`); }
          if (maxGates && user.length > maxGates) throw new Error(`use at most ${maxGates} gates (you have ${user.length})`);
          const full = { n: circ.n, ops: circ.ops };
          if (target.startsWith("state:")) {
            const want = QS.stateFromSpec(target.slice(6), circ.n), got = QS.stateOf(full), F = got.fidelity(want);
            ok = F > 0.9999; msg = ok ? "The final state matches the target (up to a global phase)." : `Fidelity with the target is ${F.toFixed(4)} (needs 1). Your state: ${got.toString()}`;
          } else if (target.startsWith("qasm:")) {
            const want = QS.unitary(QS.parseQASM(target.slice(5))), got = QS.unitary(full), ov = QS.unitaryOverlap(want, got);
            ok = ov > 0.9999; msg = ok ? "Your circuit implements exactly the target operation (up to a global phase) on every input." : `Your circuit's unitary differs from the target (overlap |Tr(U†V)|/N = ${ov.toFixed(4)}; needs 1). Check it on several inputs with the State vector tab.`;
          } else if (target.startsWith("probs:")) {
            const want = target.slice(6).split(",").map(Number), got = QS.stateOf(full).probs();
            ok = want.every((p, i) => Math.abs(p - got[i]) < 1e-4); msg = ok ? "The outcome probabilities match." : "The outcome probabilities don't match yet: " + Array.from(got).map((p) => p.toFixed(3)).join(", ");
          } else throw new Error("unknown target");
        } catch (e) { msg = e.message; }
        verdict.textContent = (ok ? "🎉 Correct! " : "✗ Not yet: ") + msg; verdict.className = "cm-verdict " + (ok ? "good" : "bad");
        if (ok) { solved(); el.dispatchEvent(new CustomEvent("qc-solved", { bubbles: true, detail: { id: challenge } })); }
      });
    }
    draw(); update();
    window.addEventListener("resize", () => { if (!pop.hidden) pop.hidden = true; });
  }

  window.QComposer = { mount, PRESETS };
})();
