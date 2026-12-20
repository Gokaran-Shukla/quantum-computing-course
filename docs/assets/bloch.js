/* Bloch sphere: a small 3-D renderer on <canvas> (drag to rotate) and the interactive single-qubit lab.
 * window.QBloch.view(canvas, opts) -> { set(vectors, trail), redraw() }
 * window.QBloch.mount(el)          -> the full widget used by :::bloch blocks */
(function () {
  "use strict";
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "#888";
  const COLORS = ["#e2552e", "#2f7de1", "#2aa36b", "#9a5bd6", "#d6a21a", "#18a3b5", "#d4458f", "#6b7b3a"];

  function view(canvas, opts = {}) {
    const st = { az: opts.az ?? -0.6, el: opts.el ?? 0.38, vecs: [], trail: [], labels: opts.labels !== false, small: !!opts.small };
    const ctx = canvas.getContext("2d");
    function size() {
      const dpr = window.devicePixelRatio || 1, w = canvas.clientWidth || +canvas.getAttribute("width") || 260;
      const h = canvas.clientHeight || w;
      if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return [w, h];
    }
    // physics axes: x toward viewer-ish, y right, z up.  Rotate by azimuth around z, tilt by elevation.
    function proj(v, R, cx, cy) {
      const [x, y, z] = v;
      const ca = Math.cos(st.az), sa = Math.sin(st.az);
      const x1 = x * ca - y * sa, y1 = x * sa + y * ca;        // azimuth
      const ce = Math.cos(st.el), se = Math.sin(st.el);
      const depth = x1 * ce + z * se;                            // toward the viewer
      const up = z * ce - x1 * se;
      return [cx + y1 * R, cy - up * R, depth];
    }
    function draw() {
      const [w, h] = size(), cx = w / 2, cy = h / 2, R = Math.min(w, h) * (st.small ? 0.38 : 0.36);
      const fg = css("--fg"), muted = css("--muted"), line = css("--line");
      ctx.clearRect(0, 0, w, h);
      // sphere shading
      const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.1, cx, cy, R);
      g.addColorStop(0, "rgba(120,160,255,0.16)"); g.addColorStop(1, "rgba(80,110,200,0.05)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.fill();
      ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.stroke();
      // great circles: equator (xy), and the xz and yz meridians
      const circle = (f, dashBack) => {
        const pts = [];
        for (let k = 0; k <= 96; k++) { const t = (k / 96) * 2 * Math.PI; pts.push(proj(f(t), R, cx, cy)); }
        for (let k = 0; k < 96; k++) {
          const a = pts[k], b = pts[k + 1], back = a[2] < 0 && b[2] < 0;
          ctx.setLineDash(back && dashBack ? [3, 3] : []);
          ctx.globalAlpha = back ? 0.45 : 0.9;
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
        ctx.setLineDash([]); ctx.globalAlpha = 1;
      };
      ctx.strokeStyle = muted; ctx.lineWidth = 1;
      circle((t) => [Math.cos(t), Math.sin(t), 0], true);
      ctx.strokeStyle = line;
      circle((t) => [Math.cos(t), 0, Math.sin(t)], true);
      circle((t) => [0, Math.cos(t), Math.sin(t)], true);
      // axes
      const axes = [[[1, 0, 0], "x", "|+⟩"], [[0, 1, 0], "y", "|+i⟩"], [[0, 0, 1], "z", "|0⟩"], [[-1, 0, 0], "", "|−⟩"], [[0, -1, 0], "", "|−i⟩"], [[0, 0, -1], "", "|1⟩"]];
      ctx.font = (st.small ? 10 : 12) + "px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const o = proj([0, 0, 0], R, cx, cy);
      for (const [v, name, ket] of axes) {
        const p = proj(v, R, cx, cy), q = proj(v.map((c) => c * (st.small ? 1.2 : 1.17)), R, cx, cy);
        ctx.strokeStyle = muted; ctx.globalAlpha = p[2] < -0.05 ? 0.35 : 0.8; ctx.setLineDash(name ? [] : [2, 3]);
        ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.setLineDash([]);
        if (st.labels && !(st.small && (ket === "|+i⟩" || ket === "|−i⟩"))) {
          ctx.fillStyle = fg; ctx.globalAlpha = p[2] < -0.05 ? 0.5 : 1;
          ctx.fillText(st.small ? ket : (name ? name + " " : "") + ket, q[0], q[1]);
        }
        ctx.globalAlpha = 1;
      }
      // trail
      if (st.trail.length > 1) {
        ctx.strokeStyle = COLORS[0]; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.6; ctx.beginPath();
        let pen = false;   // a null entry lifts the pen (breaks the path)
        st.trail.forEach((v) => { if (!v) { pen = false; return; } const p = proj(v, R, cx, cy); if (pen) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); pen = true; });
        ctx.stroke(); ctx.globalAlpha = 1;
      }
      // state vectors
      st.vecs.forEach((v, k) => {
        const col = v.color || COLORS[k % COLORS.length];
        const p = proj(v.v, R, cx, cy), len = Math.hypot(...v.v);
        const sh = proj([v.v[0], v.v[1], 0], R, cx, cy); // projection on the equator plane
        ctx.strokeStyle = col; ctx.globalAlpha = 0.35; ctx.setLineDash([2, 3]);
        ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(sh[0], sh[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = st.small ? 2 : 2.6;
        ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
        if (len > 1e-3) {
          const ang = Math.atan2(p[1] - o[1], p[0] - o[0]), hl = st.small ? 7 : 10;
          ctx.beginPath(); ctx.moveTo(p[0], p[1]);
          ctx.lineTo(p[0] - hl * Math.cos(ang - 0.4), p[1] - hl * Math.sin(ang - 0.4));
          ctx.lineTo(p[0] - hl * Math.cos(ang + 0.4), p[1] - hl * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill();
        }
        ctx.beginPath(); ctx.arc(p[0], p[1], st.small ? 2.5 : 3.5, 0, 2 * Math.PI); ctx.fill();
      });
    }
    // drag to rotate
    let drag = null;
    canvas.style.touchAction = "none"; canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY, st.az, st.el]; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag) return;
      st.az = drag[2] + (e.clientX - drag[0]) * 0.01;
      st.el = Math.max(-1.45, Math.min(1.45, drag[3] + (e.clientY - drag[1]) * 0.01));
      draw();
    });
    const up = () => { drag = null; canvas.style.cursor = "grab"; };
    canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
    document.addEventListener("cu-theme", draw);
    if (window.ResizeObserver) new ResizeObserver(() => draw()).observe(canvas);
    draw();
    return {
      set(vecs, trail) { st.vecs = vecs.map((v) => (Array.isArray(v) ? { v } : v)); if (trail) st.trail = trail; draw(); },
      trail(t) { st.trail = t; draw(); },
      redraw: draw,
    };
  }

  /* ------------------------------------------------------------ the single-qubit lab */
  // state [a, b] complex as [[re,im],[re,im]]
  const C = (re, im = 0) => [re, im];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const ab2 = (a) => a[0] * a[0] + a[1] * a[1];
  function blochOf(s) {
    const [a, b] = s; const ac = [a[0], -a[1]];
    const r = mul(ac, b); // conj(a) b
    return [2 * r[0], 2 * r[1], ab2(a) - ab2(b)];
  }
  function fromAngles(th, ph) { return [C(Math.cos(th / 2)), [Math.sin(th / 2) * Math.cos(ph), Math.sin(th / 2) * Math.sin(ph)]]; }
  // rotation about unit axis n by angle t : exp(-i t/2 n·σ)
  function rotMat(n, t) {
    const c = Math.cos(t / 2), s = Math.sin(t / 2);
    return [[C(c, -s * n[2]), [-s * n[1], -s * n[0]]], [[s * n[1], -s * n[0]], C(c, s * n[2])]];
  }
  const apply = (M, s) => [add(mul(M[0][0], s[0]), mul(M[0][1], s[1])), add(mul(M[1][0], s[0]), mul(M[1][1], s[1]))];
  const R2 = Math.SQRT1_2, PI = Math.PI;
  const GATEROT = { X: [[1, 0, 0], PI], Y: [[0, 1, 0], PI], Z: [[0, 0, 1], PI], H: [[R2, 0, R2], PI], S: [[0, 0, 1], PI / 2], "S†": [[0, 0, 1], -PI / 2],
    T: [[0, 0, 1], PI / 4], "T†": [[0, 0, 1], -PI / 4], "√X": [[1, 0, 0], PI / 2] };
  const fnum = (x) => { const r = Math.abs(x) < 5e-4 ? 0 : x; return (r < 0 ? "−" : "") + Math.abs(r).toFixed(3); };
  const fc = (z) => {
    const re = Math.abs(z[0]) < 5e-4 ? 0 : z[0], im = Math.abs(z[1]) < 5e-4 ? 0 : z[1];
    if (!im) return fnum(re); if (!re) return fnum(im) + "i";
    return `(${fnum(re)} ${im < 0 ? "−" : "+"} ${Math.abs(im).toFixed(3)}i)`;
  };

  function mount(el) {
    const startTh = +(el.dataset.theta || 0), startPh = +(el.dataset.phi || 0);
    const gates = (el.dataset.gates || "X,Y,Z,H,S,S†,T,T†,√X").split(",").map((s) => s.trim()).filter(Boolean);
    el.innerHTML = `
      <div class="bl-wrap">
        <div class="bl-canvas"><canvas width="300" height="300"></canvas><div class="bl-hint muted">drag to rotate the view</div></div>
        <div class="bl-side">
          <div class="bl-state"></div>
          <div class="bl-probs"></div>
          <label class="bl-sl">θ (polar) <input type="range" min="0" max="3.14159" step="0.01" class="bl-th"><span class="bl-thv"></span></label>
          <label class="bl-sl">φ (azimuth) <input type="range" min="0" max="6.28318" step="0.01" class="bl-ph"><span class="bl-phv"></span></label>
          <div class="bl-gates">${gates.map((g) => `<button class="btn small ghost" data-g="${g}" title="apply ${g}">${g}</button>`).join("")}</div>
          <div class="bl-rot">
            <select class="bl-ax"><option value="x">R<sub>x</sub></option><option value="y">Ry</option><option value="z">Rz</option></select>
            <input class="bl-ang" value="pi/2" size="6" aria-label="rotation angle"> <button class="btn small ghost bl-rbtn">rotate</button>
          </div>
          <div class="bl-actions"><button class="btn small bl-meas">Measure (Z)</button><button class="btn small ghost bl-reset">Reset |0⟩</button>
          <label class="bl-tr"><input type="checkbox" class="bl-trc" checked> trace path</label></div>
          <div class="bl-log muted"></div>
        </div>
      </div>`;
    const cv = el.querySelector("canvas"), V = view(cv);
    let s = fromAngles(startTh, startPh), trail = [], busy = false, hist = [];
    const th = el.querySelector(".bl-th"), ph = el.querySelector(".bl-ph");
    function syncSliders() {
      const b = blochOf(s); const t = Math.acos(Math.max(-1, Math.min(1, b[2]))); let p = Math.atan2(b[1], b[0]); if (p < 0) p += 2 * PI;
      th.value = t; ph.value = p;
      el.querySelector(".bl-thv").textContent = (t / PI).toFixed(3) + "π";
      el.querySelector(".bl-phv").textContent = (p / PI).toFixed(3) + "π";
    }
    function render() {
      // fix global phase: make amplitude of |0> real and non-negative
      const a = s[0], mag = Math.hypot(a[0], a[1]);
      if (mag > 1e-9) { const ph0 = [a[0] / mag, -a[1] / mag]; s = [mul(s[0], ph0), mul(s[1], ph0)]; }
      const b = blochOf(s);
      V.set([{ v: b }], el.querySelector(".bl-trc").checked ? trail : []);
      el.querySelector(".bl-state").innerHTML = `|ψ⟩ = <b>${fc(s[0])}</b>|0⟩ + <b>${fc(s[1])}</b>|1⟩<br><span class="muted">Bloch vector (x, y, z) = (${b.map(fnum).join(", ")})</span>`;
      const p0 = ab2(s[0]);
      el.querySelector(".bl-probs").innerHTML = `<div class="bl-bar"><span style="width:${p0 * 100}%"></span></div><div class="muted small">P(0) = ${p0.toFixed(3)} · P(1) = ${(1 - p0).toFixed(3)}</div>`;
      syncSliders();
    }
    function log(t) { hist.push(t); el.querySelector(".bl-log").textContent = hist.slice(-8).join(" → "); }
    function animateRot(n, ang, label) {
      if (busy) return; busy = true;
      const s0 = s, steps = Math.max(12, Math.round(Math.abs(ang) / PI * 40)); let k = 0;
      const tick = () => {
        k++; s = apply(rotMat(n, (ang * k) / steps), s0);
        trail.push(blochOf(s)); if (trail.length > 600) trail.shift();
        render();
        if (k < steps) requestAnimationFrame(tick); else { busy = false; if (label) log(label); }
      };
      requestAnimationFrame(tick);
    }
    el.querySelectorAll(".bl-gates button").forEach((b) => b.addEventListener("click", () => { const [n, a] = GATEROT[b.dataset.g]; animateRot(n, a, b.dataset.g); }));
    el.querySelector(".bl-rbtn").addEventListener("click", () => {
      let a; try { a = window.QSim ? QSim.evalExpr(el.querySelector(".bl-ang").value) : eval(el.querySelector(".bl-ang").value.replace(/pi/g, "Math.PI")); }
      catch (e) { (window.CMToast || alert)("Could not read the angle"); return; }
      const ax = el.querySelector(".bl-ax").value;
      animateRot({ x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[ax], a, `R${ax}(${el.querySelector(".bl-ang").value})`);
    });
    const fromSl = () => { s = fromAngles(+th.value, +ph.value); trail.push(blochOf(s)); render(); };
    th.addEventListener("input", fromSl); ph.addEventListener("input", fromSl);
    el.querySelector(".bl-trc").addEventListener("change", render);
    el.querySelector(".bl-reset").addEventListener("click", () => { s = fromAngles(0, 0); trail = []; hist = []; el.querySelector(".bl-log").textContent = ""; render(); });
    el.querySelector(".bl-meas").addEventListener("click", () => {
      if (busy) return;
      const p0 = ab2(s[0]), r = Math.random() < p0 ? 0 : 1;
      const target = r ? fromAngles(PI, 0) : fromAngles(0, 0);
      // animate the collapse along the shortest path
      const b0 = blochOf(s), b1 = blochOf(target); let k = 0; busy = true;
      const tick = () => {
        k++; const t = k / 14; const v = b0.map((x, i) => x * (1 - t) + b1[i] * t); const L = Math.hypot(...v) || 1;
        V.set([{ v: v.map((x) => x / L) }]);
        if (k < 14) requestAnimationFrame(tick); else { s = target; busy = false; trail = []; render(); log(`measured ${r} (P = ${(r ? 1 - p0 : p0).toFixed(3)})`); }
      };
      requestAnimationFrame(tick);
    });
    render();
  }

  window.QBloch = { view, mount, blochOf };
})();
