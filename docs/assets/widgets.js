/* Topic widgets: one function per ":::widget name args" block.  Each receives (element, argString). */
(function () {
  "use strict";
  const W = (window.QWidgets = window.QWidgets || {});
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const PI = Math.PI;
  function head(el, title, sub) {
    el.innerHTML = `<div class="w-head"><span class="w-tag">Interactive</span><b>${title}</b></div>${sub ? `<div class="muted small">${sub}</div>` : ""}<div class="w-body"></div>`;
    return el.querySelector(".w-body");
  }
  function canvas(parent, w, h) {
    const c = document.createElement("canvas"); c.className = "w-canvas"; c.style.maxWidth = w + "px"; c.style.aspectRatio = `${w} / ${h}`;
    parent.appendChild(c);
    const ctx = c.getContext("2d");
    const fit = () => { const dpr = window.devicePixelRatio || 1, cw = c.clientWidth || w; c.width = cw * dpr; c.height = (cw * h / w) * dpr; ctx.setTransform(dpr * cw / w, 0, 0, dpr * cw / w, 0, 0); };
    fit();
    return { c, ctx, fit, w, h };
  }
  function bars(values, labels, opts = {}) {
    const max = opts.max || Math.max(...values, 1e-9);
    return `<div class="cm-hist">${values.map((v, i) => `<div class="hb"><div class="hb-col"><div class="hb-bar" style="height:${(v / max) * 100}%;${opts.color ? "background:" + opts.color : ""}"></div>${opts.ref ? `<div class="hb-ov" style="bottom:${(opts.ref[i] / max) * 100}%"></div>` : ""}</div><div class="hb-v">${opts.fmt ? opts.fmt(v) : (v * 100).toFixed(1) + "%"}</div><div class="hb-k">${labels[i]}</div></div>`).join("")}</div>`;
  }
  W._util = { head, canvas, bars, esc, css };

  /* ------------------------------------------------------------ Mach–Zehnder interferometer */
  W.interferometer = function (el) {
    const b = head(el, "Single-photon Mach–Zehnder interferometer",
      "A photon meets a beam splitter, travels both arms, picks up a phase φ in the upper arm, and meets a second beam splitter. Slide φ, block an arm, and fire photons one at a time.");
    b.innerHTML = `<div class="w-grid2"><div class="w-cv"></div><div>
      <div class="w-row">phase φ <input type="range" min="0" max="6.2832" step="0.01" value="0" class="mz-ph"> <span class="mz-phv w-big"></span></div>
      <div class="w-row"><label><input type="checkbox" class="mz-block"> block the lower arm (which-path detector)</label></div>
      <div class="mz-amp"></div>
      <div class="w-row"><button class="btn small mz-fire">Fire 1 photon</button><button class="btn small ghost mz-fire100">Fire 100</button><button class="btn small ghost mz-clear">Clear counts</button></div>
      <div class="mz-counts"></div></div></div>`;
    const cv = canvas(b.querySelector(".w-cv"), 420, 300), ctx = cv.ctx;
    let counts = [0, 0, 0], flash = null;
    const ph = b.querySelector(".mz-ph"), blk = b.querySelector(".mz-block");
    function amps() {
      const f = +ph.value, s = Math.SQRT1_2;
      // after BS1: upper (u) and lower (l) arms amplitude 1/√2 each; upper gets e^{iφ}
      if (blk.checked) {
        // lower arm absorbed: photon survives with prob 1/2 in the upper arm, then BS2 splits it evenly
        return { d0: 0.25, d1: 0.25, lost: 0.5 };
      }
      // D0 = (u + l)/√2 ,  D1 = (u − l)/√2  with u = e^{iφ}/√2, l = 1/√2
      const d0 = 0.5 * (1 + Math.cos(f)) , d1 = 0.5 * (1 - Math.cos(f));
      void s; return { d0, d1, lost: 0 };
    }
    function draw() {
      const c = ctx, ink = css("--ink"), acc = css("--accent"), muted = css("--muted"), bad = css("--bad");
      c.clearRect(0, 0, 420, 300); c.lineWidth = 2; c.font = "12px system-ui"; c.fillStyle = ink;
      // geometry: source (20,220) -> BS1 (90,220); lower arm to mirror (330,220); upper arm up to (90,60) then to BS2 (330,60)
      const beam = (pts, col, a) => { c.strokeStyle = col; c.globalAlpha = a; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.globalAlpha = 1; };
      const A = amps();
      beam([[20, 220], [90, 220]], acc, 1);
      beam([[90, 220], [90, 60], [330, 60]], acc, 0.85);
      beam([[90, 220], [blk.checked ? 200 : 330, 220]], acc, 0.85);
      if (!blk.checked) beam([[330, 220], [330, 60]], acc, 0.85);
      beam([[330, 60], [400, 60]], acc, 0.25 + 0.75 * A.d0 * (blk.checked ? 2 : 1));
      beam([[330, 60], [330, 15]], acc, 0.25 + 0.75 * A.d1 * (blk.checked ? 2 : 1));
      const bs = (x, y, lab) => { c.save(); c.translate(x, y); c.rotate(-PI / 4); c.fillStyle = "rgba(120,160,255,.45)"; c.fillRect(-18, -3, 36, 6); c.restore(); c.fillStyle = ink; c.fillText(lab, x + 10, y + 18); };
      const mirror = (x, y) => { c.save(); c.translate(x, y); c.rotate(-PI / 4); c.fillStyle = muted; c.fillRect(-16, -2, 32, 4); c.restore(); };
      bs(90, 220, "BS1"); bs(330, 60, "BS2"); mirror(90, 60); mirror(330, 220);
      c.fillStyle = ink; c.fillText("photon source", 10, 245);
      c.fillStyle = "#d6a21a"; c.fillRect(190, 50, 26, 20); c.fillStyle = ink; c.fillText("phase φ", 180, 45);
      if (blk.checked) { c.fillStyle = bad; c.fillRect(200, 208, 10, 24); c.fillText("blocked", 185, 250); }
      const det = (x, y, lab, p, k) => {
        c.fillStyle = flash === k ? "#f2b632" : css("--bg2"); c.strokeStyle = ink; c.lineWidth = 1.5;
        c.beginPath(); c.arc(x, y, 14, 0, 2 * PI); c.fill(); c.stroke();
        c.fillStyle = ink; c.fillText(`${lab}  P = ${p.toFixed(3)}`, x - 30, y + (k === 1 ? -22 : 32));
      };
      det(404, 60, "D0", A.d0, 0); det(330, 12, "D1", A.d1, 1);
      b.querySelector(".mz-phv").textContent = (+ph.value / PI).toFixed(2) + "π";
      b.querySelector(".mz-amp").innerHTML = blk.checked
        ? `<p class="small">With the lower arm blocked the photon is absorbed half the time. If it survives, it was certainly in the upper arm, so the second beam splitter sends it to <b>either</b> detector with probability ½, whatever φ is: <b>no interference</b>.</p>`
        : `<p class="small">Amplitude at D0 = (1 + e<sup>iφ</sup>)/2, at D1 = (1 − e<sup>iφ</sup>)/2.<br>P(D0) = cos²(φ/2) = ${A.d0.toFixed(3)}, P(D1) = sin²(φ/2) = ${A.d1.toFixed(3)}. The two paths' amplitudes <b>add</b> at one detector and <b>cancel</b> at the other.</p>`;
      const tot = counts[0] + counts[1] + counts[2] || 1;
      b.querySelector(".mz-counts").innerHTML = counts[0] + counts[1] + counts[2] ? bars([counts[0] / tot, counts[1] / tot, counts[2] / tot], ["D0", "D1", "absorbed"], { max: 1 }) + `<div class="small muted">${counts[0]} at D0 · ${counts[1]} at D1 · ${counts[2]} absorbed</div>` : "";
    }
    function fire(n) {
      const A = amps();
      for (let k = 0; k < n; k++) { const r = Math.random(); const o = r < A.d0 ? 0 : r < A.d0 + A.d1 ? 1 : 2; counts[o]++; flash = o; }
      draw(); setTimeout(() => { flash = null; draw(); }, 250);
    }
    ph.addEventListener("input", draw); blk.addEventListener("change", () => { counts = [0, 0, 0]; draw(); });
    b.querySelector(".mz-fire").onclick = () => fire(1); b.querySelector(".mz-fire100").onclick = () => fire(100);
    b.querySelector(".mz-clear").onclick = () => { counts = [0, 0, 0]; draw(); };
    document.addEventListener("cu-theme", draw); window.addEventListener("resize", () => { cv.fit(); draw(); });
    draw();
  };

  /* ------------------------------------------------------------ Born-rule sampling: amplitudes -> frequencies */
  W.bornsampler = function (el) {
    const b = head(el, "From amplitudes to measurement statistics",
      "Choose the amplitudes of a qubit (they are normalised for you), then measure many copies. The frequencies approach |α|² and |β|², and the error shrinks like 1/√N.");
    b.innerHTML = `<div class="w-row">α (real part) <input type="range" class="bs-a" min="-1" max="1" step="0.01" value="0.6"></div>
      <div class="w-row">β = <input class="bs-br" value="0.8" size="5"> + <input class="bs-bi" value="0" size="5"> i</div>
      <div class="bs-state w-read"></div>
      <div class="w-row"><button class="btn small bs-1">Measure 1</button><button class="btn small ghost bs-10">10</button><button class="btn small ghost bs-1000">1000</button><button class="btn small ghost bs-c">Reset</button></div>
      <div class="bs-out"></div>`;
    let n0 = 0, n1 = 0, last = "";
    const st = () => {
      const a = +b.querySelector(".bs-a").value, br = parseFloat(b.querySelector(".bs-br").value) || 0, bi = parseFloat(b.querySelector(".bs-bi").value) || 0;
      const N = Math.hypot(a, br, bi) || 1; return { a: a / N, br: br / N, bi: bi / N, p0: (a * a) / (N * N) };
    };
    function draw() {
      const s = st(), N = n0 + n1;
      b.querySelector(".bs-state").innerHTML = `|ψ⟩ = <b>${s.a.toFixed(3)}</b>|0⟩ + <b>(${s.br.toFixed(3)} ${s.bi < 0 ? "−" : "+"} ${Math.abs(s.bi).toFixed(3)}i)</b>|1⟩ &nbsp; → &nbsp; P(0) = ${s.p0.toFixed(3)}, P(1) = ${(1 - s.p0).toFixed(3)}`;
      b.querySelector(".bs-out").innerHTML = N ? bars([n0 / N, n1 / N], ["0", "1"], { max: 1, ref: [s.p0, 1 - s.p0] }) +
        `<div class="small">${N} measurements: ${n0} × 0, ${n1} × 1 ${last}. The red line is the Born-rule probability. Typical error of a frequency: √(p(1−p)/N) = ${Math.sqrt(s.p0 * (1 - s.p0) / N).toFixed(4)}.</div>` : "";
    }
    const meas = (k) => { const p = st().p0; let a = 0; for (let i = 0; i < k; i++) { if (Math.random() < p) { n0++; a = 0; } else { n1++; a = 1; } } last = k === 1 ? `(this one gave ${a})` : ""; draw(); };
    b.querySelector(".bs-1").onclick = () => meas(1); b.querySelector(".bs-10").onclick = () => meas(10); b.querySelector(".bs-1000").onclick = () => meas(1000);
    b.querySelector(".bs-c").onclick = () => { n0 = n1 = 0; draw(); };
    b.querySelectorAll("input").forEach((i) => i.addEventListener("input", () => { n0 = n1 = 0; draw(); }));
    draw();
  };

  /* ------------------------------------------------------------ complex plane: multiplication is rotation and scaling */
  W.complexplane = function (el) {
    const b = head(el, "The complex plane",
      "Drag the two points z and w (or type them). Their product zw has magnitude |z||w| and angle arg z + arg w: multiplying by a complex number rotates and scales. The dashed circle holds the phases e<sup>iθ</sup>.");
    b.innerHTML = `<div class="w-grid2"><div class="cp-cv"></div><div>
      <div class="w-row">z = <input class="cp-z" size="14"> w = <input class="cp-w" size="14"></div>
      <div class="cp-read w-read"></div>
      <div class="w-row"><label><input type="checkbox" class="cp-roots"> show the n-th roots of unity, n = <input type="number" class="cp-n" min="2" max="24" value="5" style="width:4em"></label></div>
      <div class="cp-rootsum small muted"></div></div></div>`;
    const cv = canvas(b.querySelector(".cp-cv"), 360, 360), ctx = cv.ctx;
    let z = [0.8, 0.6], w = [0.5, 0.866], drag = null;
    const S = 70, O = 180, toPx = (p) => [O + p[0] * S, O - p[1] * S], fromPx = (x, y) => [(x - O) / S, (O - y) / S];
    const mul = (a, c) => [a[0] * c[0] - a[1] * c[1], a[0] * c[1] + a[1] * c[0]];
    const f = (x) => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(3);
    const fc = (a) => `${f(a[0])} ${a[1] < 0 ? "−" : "+"} ${f(Math.abs(a[1]))}i`;
    const ang = (a) => Math.atan2(a[1], a[0]);
    function parse(s) { const t = s.replace(/\s+/g, "").replace(/−/g, "-"); const m = t.match(/^([+-]?[\d.]+)?([+-][\d.]*)?i?$/); if (!m) return null;
      if (/i$/.test(t) && !m[2]) return [0, parseFloat(m[1] === undefined || m[1] === "+" ? "1" : m[1] === "-" ? "-1" : m[1])];
      return [parseFloat(m[1] || "0"), m[2] ? parseFloat(m[2].length === 1 ? m[2] + "1" : m[2]) : 0]; }
    function draw() {
      const c = ctx, ink = css("--ink"), muted = css("--muted"), line = css("--line");
      c.clearRect(0, 0, 360, 360); c.strokeStyle = line; c.lineWidth = 1;
      for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(O + k * S, 0); c.lineTo(O + k * S, 360); c.stroke(); c.beginPath(); c.moveTo(0, O + k * S); c.lineTo(360, O + k * S); c.stroke(); }
      c.strokeStyle = muted; c.beginPath(); c.moveTo(0, O); c.lineTo(360, O); c.moveTo(O, 0); c.lineTo(O, 360); c.stroke();
      c.beginPath(); c.arc(O, O, S, 0, 2 * PI); c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]);
      c.fillStyle = muted; c.font = "12px system-ui"; c.fillText("Re", 340, O - 6); c.fillText("Im", O + 6, 14); c.fillText("1", O + S + 3, O + 14); c.fillText("i", O + 5, O - S - 3);
      if (b.querySelector(".cp-roots").checked) {
        const n = Math.max(2, Math.min(24, +b.querySelector(".cp-n").value || 5));
        c.fillStyle = "#9a5bd6";
        for (let k = 0; k < n; k++) { const p = toPx([Math.cos(2 * PI * k / n), Math.sin(2 * PI * k / n)]); c.beginPath(); c.arc(p[0], p[1], 4, 0, 2 * PI); c.fill(); }
        b.querySelector(".cp-rootsum").textContent = `The ${n} roots e^{2πik/${n}} are equally spaced on the unit circle, and they sum to exactly 0: perfect destructive interference (Module 14).`;
      } else b.querySelector(".cp-rootsum").textContent = "";
      const zw = mul(z, w);
      const arrow = (p, col, lab) => { const [x, y] = toPx(p); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.2; c.beginPath(); c.moveTo(O, O); c.lineTo(x, y); c.stroke(); c.beginPath(); c.arc(x, y, 6, 0, 2 * PI); c.fill(); c.font = "bold 13px system-ui"; c.fillText(lab, x + 8, y - 8); };
      arrow(z, "#2f7de1", "z"); arrow(w, "#2aa36b", "w"); arrow(zw, "#e2552e", "zw");
      c.strokeStyle = "#e2552e"; c.globalAlpha = .5; c.beginPath(); c.arc(O, O, 26, -ang(z), -ang(zw), ang(zw) > ang(z)); c.stroke(); c.globalAlpha = 1;
      const deg = (a) => (a * 180 / PI).toFixed(1) + "°";
      b.querySelector(".cp-read").innerHTML = `z = ${fc(z)} = ${Math.hypot(...z).toFixed(3)}·e<sup>i·${deg(ang(z))}</sup><br>w = ${fc(w)} = ${Math.hypot(...w).toFixed(3)}·e<sup>i·${deg(ang(w))}</sup><br>
        <b>zw = ${fc(zw)}</b> = ${Math.hypot(...zw).toFixed(3)}·e<sup>i·${deg(ang(zw))}</sup><br>
        z̄ (conjugate) = ${fc([z[0], -z[1]])} · |z|² = z z̄ = ${(z[0] ** 2 + z[1] ** 2).toFixed(3)}`;
      b.querySelector(".cp-z").value = fc(z).replace(/\s/g, ""); b.querySelector(".cp-w").value = fc(w).replace(/\s/g, "");
    }
    const pos = (e) => { const r = cv.c.getBoundingClientRect(); return fromPx((e.clientX - r.left) * 360 / r.width, (e.clientY - r.top) * 360 / r.height); };
    cv.c.style.touchAction = "none";
    cv.c.addEventListener("pointerdown", (e) => { const p = pos(e); const dz = Math.hypot(p[0] - z[0], p[1] - z[1]), dw = Math.hypot(p[0] - w[0], p[1] - w[1]); drag = dz < dw ? "z" : "w"; cv.c.setPointerCapture(e.pointerId); });
    cv.c.addEventListener("pointermove", (e) => { if (!drag) return; const p = pos(e).map((x) => Math.round(x * 100) / 100); if (drag === "z") z = p; else w = p; draw(); });
    cv.c.addEventListener("pointerup", () => (drag = null));
    b.querySelector(".cp-z").addEventListener("change", (e) => { const v = parse(e.target.value); if (v) { z = v; draw(); } });
    b.querySelector(".cp-w").addEventListener("change", (e) => { const v = parse(e.target.value); if (v) { w = v; draw(); } });
    b.querySelector(".cp-roots").addEventListener("change", draw); b.querySelector(".cp-n").addEventListener("input", draw);
    document.addEventListener("cu-theme", draw); window.addEventListener("resize", () => { cv.fit(); draw(); });
    draw();
  };

  /* ------------------------------------------------------------ a real 2x2 matrix acting on the plane; eigenvectors */
  W.eigen2d = function (el) {
    const b = head(el, "What a matrix does to the plane",
      "Edit the matrix or pick a preset. The grey circle of unit vectors is mapped to the coloured ellipse. Eigenvectors (dashed) are the directions that are only stretched, by their eigenvalue.");
    b.innerHTML = `<div class="w-grid2"><div class="eg-cv"></div><div>
      <div class="w-row">A = [ <input class="eg-a" size="4"> <input class="eg-b" size="4"> ; <input class="eg-c" size="4"> <input class="eg-d" size="4"> ]</div>
      <div class="w-row">${["Pauli X", "Pauli Z", "Hadamard", "rotation 30°", "shear", "symmetric", "projector |0⟩⟨0|"].map((n) => `<button class="btn small ghost eg-p" data-n="${n}">${n}</button>`).join("")}</div>
      <div class="eg-read w-read"></div></div></div>`;
    const P = { "Pauli X": [0, 1, 1, 0], "Pauli Z": [1, 0, 0, -1], "Hadamard": [0.7071, 0.7071, 0.7071, -0.7071], "rotation 30°": [0.866, -0.5, 0.5, 0.866], "shear": [1, 1, 0, 1], "symmetric": [2, 1, 1, 2], "projector |0⟩⟨0|": [1, 0, 0, 0] };
    let A = [2, 1, 1, 2];
    const cv = canvas(b.querySelector(".eg-cv"), 340, 340), ctx = cv.ctx, O = 170, S = 52;
    const ins = ["a", "b", "c", "d"].map((k) => b.querySelector(".eg-" + k));
    function draw() {
      const c = ctx, muted = css("--muted"), line = css("--line");
      c.clearRect(0, 0, 340, 340); c.strokeStyle = line; c.beginPath(); c.moveTo(0, O); c.lineTo(340, O); c.moveTo(O, 0); c.lineTo(O, 340); c.stroke();
      const [a, bb, cc, d] = A;
      c.strokeStyle = muted; c.beginPath(); for (let k = 0; k <= 100; k++) { const t = 2 * PI * k / 100; const x = O + S * Math.cos(t), y = O - S * Math.sin(t); k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      for (let k = 0; k < 24; k++) {
        const t = 2 * PI * k / 24, u = [Math.cos(t), Math.sin(t)], v = [a * u[0] + bb * u[1], cc * u[0] + d * u[1]];
        c.strokeStyle = `hsl(${k * 15},65%,52%)`; c.globalAlpha = .55; c.beginPath(); c.moveTo(O + S * u[0], O - S * u[1]); c.lineTo(O + S * v[0], O - S * v[1]); c.stroke(); c.globalAlpha = 1;
        c.fillStyle = `hsl(${k * 15},65%,48%)`; c.beginPath(); c.arc(O + S * v[0], O - S * v[1], 3, 0, 2 * PI); c.fill();
      }
      const tr = a + d, det = a * d - bb * cc, disc = tr * tr / 4 - det;
      let txt = `trace = ${tr.toFixed(3)}, determinant = ${det.toFixed(3)}<br>`;
      if (disc >= -1e-12) {
        const r = Math.sqrt(Math.max(0, disc)), l1 = tr / 2 + r, l2 = tr / 2 - r;
        const ev = (l) => { const v = Math.abs(bb) > 1e-9 ? [bb, l - a] : Math.abs(cc) > 1e-9 ? [l - d, cc] : (Math.abs(l - a) < 1e-9 ? [1, 0] : [0, 1]); const n = Math.hypot(...v); return v.map((x) => x / n); };
        [[l1, ev(l1)], [l2, ev(l2)]].forEach(([l, v], i) => {
          c.strokeStyle = i ? "#2aa36b" : "#e2552e"; c.setLineDash([6, 4]); c.lineWidth = 2; c.beginPath(); c.moveTo(O - 3 * S * v[0], O + 3 * S * v[1]); c.lineTo(O + 3 * S * v[0], O - 3 * S * v[1]); c.stroke(); c.setLineDash([]); c.lineWidth = 1;
          txt += `<span style="color:${i ? "#2aa36b" : "#e2552e"}">eigenvalue λ${i + 1} = ${l.toFixed(3)}, eigenvector (${v.map((x) => x.toFixed(3)).join(", ")})</span><br>`;
        });
        if (Math.abs(disc) < 1e-12 && Math.abs(bb) + Math.abs(cc) > 1e-9) txt += "Repeated eigenvalue with only one eigenvector direction: this matrix cannot be diagonalised.<br>";
      } else txt += `Complex eigenvalues ${(tr / 2).toFixed(3)} ± ${Math.sqrt(-disc).toFixed(3)}i: no real direction is left unrotated.<br>`;
      const sym = Math.abs(bb - cc) < 1e-9, orth = Math.abs(a * a + cc * cc - 1) < 1e-3 && Math.abs(bb * bb + d * d - 1) < 1e-3 && Math.abs(a * bb + cc * d) < 1e-3;
      txt += sym ? "Symmetric (real Hermitian): real eigenvalues and <b>orthogonal</b> eigenvectors. " : "";
      txt += orth ? "Orthogonal (real unitary): it maps the circle to itself, so every length is preserved. " : "";
      b.querySelector(".eg-read").innerHTML = txt;
    }
    const sync = () => ins.forEach((x, i) => (x.value = A[i]));
    ins.forEach((x, i) => x.addEventListener("input", () => { const v = parseFloat(x.value); if (!isNaN(v)) { A[i] = v; draw(); } }));
    b.querySelectorAll(".eg-p").forEach((x) => x.addEventListener("click", () => { A = P[x.dataset.n].slice(); sync(); draw(); }));
    document.addEventListener("cu-theme", draw); window.addEventListener("resize", () => { cv.fit(); draw(); });
    sync(); draw();
  };

  /* ------------------------------------------------------------ tensor products of single-qubit states */
  W.tensor = function (el, args) {
    const b = head(el, "Building multi-qubit states with the tensor product",
      "Pick a state for each qubit. The joint state is their Kronecker product: amplitude of |b₀b₁…⟩ = (amplitude of b₀ in qubit 0) × (amplitude of b₁ in qubit 1) × …");
    const R = Math.SQRT1_2;
    const ST = { "|0⟩": [[1, 0], [0, 0]], "|1⟩": [[0, 0], [1, 0]], "|+⟩": [[R, 0], [R, 0]], "|−⟩": [[R, 0], [-R, 0]], "|+i⟩": [[R, 0], [0, R]], "|−i⟩": [[R, 0], [0, -R]], "cos·|0⟩+sin·|1⟩ (θ=π/3)": [[Math.cos(PI / 6), 0], [Math.sin(PI / 6), 0]] };
    let n = +(args || 3) || 3, pick = ["|+⟩", "|0⟩", "|1⟩", "|0⟩"];
    b.innerHTML = `<div class="w-row">qubits: <select class="tn-n"><option>1</option><option>2</option><option selected>3</option><option>4</option></select> <span class="tn-sel"></span></div><div class="tn-out"></div>`;
    b.querySelector(".tn-n").value = n;
    const mul = (a, c) => [a[0] * c[0] - a[1] * c[1], a[0] * c[1] + a[1] * c[0]];
    const f = (x) => { const r = Math.round(x * 1e4) / 1e4; return Math.abs(r - R) < 1e-4 ? "1/√2" : Math.abs(r + R) < 1e-4 ? "−1/√2" : Math.abs(r - 0.5) < 1e-4 ? "1/2" : Math.abs(r + 0.5) < 1e-4 ? "−1/2" : Math.abs(r - 0.3536) < 1e-4 ? "1/(2√2)" : Math.abs(r + 0.3536) < 1e-4 ? "−1/(2√2)" : Math.abs(r - 0.25) < 1e-4 ? "1/4" : Math.abs(r + 0.25) < 1e-4 ? "−1/4" : Number.isInteger(r) ? String(r) : r.toFixed(3); };
    const fc = (a) => Math.abs(a[1]) < 1e-9 ? f(a[0]) : Math.abs(a[0]) < 1e-9 ? f(a[1]) + "i" : `(${f(a[0])}${a[1] < 0 ? "" : "+"}${f(a[1])}i)`;
    function draw() {
      b.querySelector(".tn-sel").innerHTML = Array.from({ length: n }, (_, q) => `q${q}: <select data-q="${q}" style="width:auto">${Object.keys(ST).map((k) => `<option ${k === pick[q] ? "selected" : ""}>${k}</option>`).join("")}</select>`).join(" ⊗ ");
      b.querySelectorAll(".tn-sel select").forEach((x) => x.addEventListener("change", () => { pick[+x.dataset.q] = x.value; draw(); }));
      let rows = "";
      for (let i = 0; i < 1 << n; i++) {
        let a = [1, 0], parts = [];
        for (let q = 0; q < n; q++) { const bit = (i >> (n - 1 - q)) & 1, c = ST[pick[q]][bit]; a = mul(a, c); parts.push(fc(c)); }
        const m = Math.hypot(...a);
        rows += `<tr class="${m < 1e-9 ? "muted" : ""}"><td><code>${i}</code></td><td><code>|${i.toString(2).padStart(n, "0")}⟩</code></td><td>${parts.join(" × ")}</td><td><b>${fc(a)}</b></td><td><div class="ampbar"><span style="width:${m * 100}%;background:var(--accent)"></span></div></td></tr>`;
      }
      b.querySelector(".tn-out").innerHTML = `<table class="w-table"><thead><tr><th>index</th><th>basis state</th><th>factors (one per qubit)</th><th>amplitude</th><th>|amplitude|</th></tr></thead><tbody>${rows}</tbody></table>
        <p class="small muted">${1 << n} amplitudes from only ${2 * n} numbers: a product state is a tiny corner of the ${1 << n}-dimensional space. States that cannot be written this way are <b>entangled</b> (Module 07).</p>`;
    }
    b.querySelector(".tn-n").addEventListener("change", (e) => { n = +e.target.value; draw(); });
    draw();
  };

  /* ------------------------------------------------------------ measuring a qubit along any axis */
  W.measurebasis = function (el) {
    const b = head(el, "Measuring along any axis",
      "The state is the red arrow, the measurement axis the green line. The outcome '+' (towards the green end) has probability (1 + r·m)/2 = cos²(angle/2). Measure many copies and compare.");
    b.innerHTML = `<div class="w-grid2"><div class="mb-cv" style="max-width:320px"><canvas width="300" height="300" style="width:100%;aspect-ratio:1"></canvas></div><div>
      <div class="w-row">state θ <input type="range" class="mb-st" min="0" max="3.1416" step="0.01" value="0.9"> φ <input type="range" class="mb-sp" min="0" max="6.2832" step="0.01" value="0.4"></div>
      <div class="w-row">axis θ<sub>m</sub> <input type="range" class="mb-mt" min="0" max="3.1416" step="0.01" value="1.5708"> φ<sub>m</sub> <input type="range" class="mb-mp" min="0" max="6.2832" step="0.01" value="0"></div>
      <div class="w-row">${[["Z", 0, 0], ["X", 1.5708, 0], ["Y", 1.5708, 1.5708]].map(([n, t, p]) => `<button class="btn small ghost mb-ax" data-t="${t}" data-p="${p}">measure ${n}</button>`).join("")}</div>
      <div class="mb-read w-read"></div>
      <div class="w-row"><button class="btn small mb-go">Measure 200 copies</button><button class="btn small ghost mb-clr">Clear</button></div>
      <div class="mb-out"></div></div></div>`;
    const V = window.QBloch.view(b.querySelector("canvas"));
    const g = (c) => +b.querySelector(c).value;
    const vec = (t, p) => [Math.sin(t) * Math.cos(p), Math.sin(t) * Math.sin(p), Math.cos(t)];
    let n = [0, 0];
    function draw() {
      const r = vec(g(".mb-st"), g(".mb-sp")), m = vec(g(".mb-mt"), g(".mb-mp"));
      const pp = (1 + r[0] * m[0] + r[1] * m[1] + r[2] * m[2]) / 2;
      V.set([{ v: r, color: "#e2552e" }, { v: m, color: "#2aa36b" }, { v: m.map((x) => -x), color: "#8fcfae" }]);
      b.querySelector(".mb-read").innerHTML = `P(+) = <b>${pp.toFixed(3)}</b>, P(−) = <b>${(1 - pp).toFixed(3)}</b> · expectation of the observable m·σ: <b>${(2 * pp - 1).toFixed(3)}</b>`;
      const N = n[0] + n[1];
      b.querySelector(".mb-out").innerHTML = N ? bars([n[0] / N, n[1] / N], ["+", "−"], { max: 1, ref: [pp, 1 - pp] }) + `<div class="small muted">${N} copies measured; the average of ±1 outcomes is ${((n[0] - n[1]) / N).toFixed(3)} ± ${(2 * Math.sqrt(pp * (1 - pp) / N)).toFixed(3)}</div>` : "";
      return pp;
    }
    b.querySelectorAll("input").forEach((x) => x.addEventListener("input", () => { n = [0, 0]; draw(); }));
    b.querySelectorAll(".mb-ax").forEach((x) => x.addEventListener("click", () => { b.querySelector(".mb-mt").value = x.dataset.t; b.querySelector(".mb-mp").value = x.dataset.p; n = [0, 0]; draw(); }));
    b.querySelector(".mb-go").onclick = () => { const p = draw(); for (let k = 0; k < 200; k++) n[Math.random() < p ? 0 : 1]++; draw(); };
    b.querySelector(".mb-clr").onclick = () => { n = [0, 0]; draw(); };
    draw();
  };

  /* ------------------------------------------------------------ distinguishing two non-orthogonal states */
  W.helstrom = function (el) {
    const b = head(el, "How well can two states be told apart?",
      "Someone hands you |ψ₀⟩ or |ψ₁⟩ with equal probability; their Bloch vectors are 2α apart. Compare the naive measurement (in ψ₀'s basis) with the optimal Helstrom measurement and with unambiguous discrimination, which never errs but sometimes answers 'don't know'.");
    b.innerHTML = `<div class="w-row">half-angle α between the states <input type="range" class="hs-a" min="0" max="1.5708" step="0.01" value="0.5236"> <span class="hs-av w-big"></span></div><div class="hs-out"></div><div class="hs-cv"></div>`;
    const cv = canvas(b.querySelector(".hs-cv"), 520, 220), ctx = cv.ctx;
    function draw() {
      const a = +b.querySelector(".hs-a").value, ov = Math.cos(a); // |<psi0|psi1>| = cos(alpha) for Bloch angle 2 alpha
      const helst = 0.5 * (1 + Math.sqrt(1 - ov * ov)), naive = 0.5 * (1 + (1 - ov * ov)), unamb = 1 - ov;
      b.querySelector(".hs-av").textContent = (a / PI).toFixed(3) + "π";
      b.querySelector(".hs-out").innerHTML = `<table class="w-table"><tr><th>strategy</th><th>success</th><th>error</th><th>no answer</th></tr>
        <tr><td>random guess</td><td>0.500</td><td>0.500</td><td>0</td></tr>
        <tr><td>measure in the basis {ψ₀, ψ₀⊥}: answer ψ₀ on the first outcome</td><td>${naive.toFixed(3)}</td><td>${(1 - naive).toFixed(3)}</td><td>0</td></tr>
        <tr><td><b>Helstrom</b> (basis symmetric about both states)</td><td><b>${helst.toFixed(3)}</b></td><td>${(1 - helst).toFixed(3)}</td><td>0</td></tr>
        <tr><td>unambiguous (a POVM)</td><td>${unamb.toFixed(3)}</td><td>0</td><td>${(1 - unamb).toFixed(3)}</td></tr></table>
        <p class="small">|⟨ψ₀|ψ₁⟩| = ${ov.toFixed(3)}. Helstrom bound: P = ½(1 + √(1 − |⟨ψ₀|ψ₁⟩|²)). Identical states (α = 0) can't be told apart at all; orthogonal states (α = π/2) are told apart perfectly.</p>`;
      const c = ctx; c.clearRect(0, 0, 520, 220); c.font = "12px system-ui";
      const plot = (f, col, lab, k) => { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 100; i++) { const x = (i / 100) * PI / 2, y = f(Math.cos(x)); const px = 40 + i * 4.6, py = 200 - (y - 0.0) * 180; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.fillStyle = col; c.fillText(lab, 360, 30 + 16 * k); };
      c.strokeStyle = css("--line"); c.strokeRect(40, 20, 460, 180);
      plot((o) => 0.5 * (1 + Math.sqrt(1 - o * o)), "#e2552e", "Helstrom (optimal)", 0);
      plot((o) => 0.5 * (1 + 1 - o * o), "#2f7de1", "naive basis", 1);
      plot((o) => 1 - o, "#2aa36b", "unambiguous: success", 2);
      const x = 40 + (a / (PI / 2)) * 460; c.strokeStyle = css("--muted"); c.setLineDash([3, 3]); c.beginPath(); c.moveTo(x, 20); c.lineTo(x, 200); c.stroke(); c.setLineDash([]);
      c.fillStyle = css("--muted"); c.fillText("α →", 480, 215); c.fillText("1", 26, 24); c.fillText("0", 26, 204);
    }
    b.querySelector(".hs-a").addEventListener("input", draw); document.addEventListener("cu-theme", draw); window.addEventListener("resize", () => { cv.fit(); draw(); });
    draw();
  };

  /* ------------------------------------------------------------ ZYZ Euler decomposition, animated */
  W.euler = function (el) {
    const b = head(el, "Every single-qubit gate is three rotations: Rz(β) · Ry(γ) · Rz(δ)",
      "Pick a gate (or a random one). The widget finds the Euler angles and animates a test state through Rz(δ), then Ry(γ), then Rz(β), ending exactly where the gate sends it.");
    const Q = window.QSim, G = Q.GATES;
    const presets = { H: G.h.m(), X: G.x.m(), Y: G.y.m(), S: G.s.m(), T: G.t.m(), "√X": G.sx.m(), "U(1.1, 0.4, 2.0)": G.u.m([1.1, 0.4, 2.0]) };
    b.innerHTML = `<div class="w-grid2"><div style="max-width:320px"><canvas width="300" height="300" style="width:100%;aspect-ratio:1"></canvas></div><div>
      <div class="w-row">${Object.keys(presets).map((k) => `<button class="btn small ghost eu-p" data-k="${k}">${k}</button>`).join("")}<button class="btn small ghost eu-r">random</button></div>
      <div class="w-row">test state: θ <input type="range" class="eu-t" min="0" max="3.1416" step="0.01" value="0.6"> φ <input type="range" class="eu-f" min="0" max="6.2832" step="0.01" value="0.3"></div>
      <div class="eu-read w-read"></div><div class="w-row"><button class="btn small eu-go">▶ Animate</button></div></div></div>`;
    const V = window.QBloch.view(b.querySelector("canvas"));
    let U = presets.H, cur = "H";
    const mul = Q.cmul, conj = Q.conj;
    function zyz(M) {
      const det = Q.cmul(M[0][0], M[1][1]).map((x, i) => x - Q.cmul(M[0][1], M[1][0])[i]);
      const alpha = Math.atan2(det[1], det[0]) / 2;
      const ph = [Math.cos(-alpha), Math.sin(-alpha)], V2 = M.map((r) => r.map((x) => mul(x, ph)));
      const a = V2[0][0], c = V2[1][0];
      const gamma = 2 * Math.atan2(Math.hypot(...c), Math.hypot(...a));
      const pa = Math.atan2(a[1], a[0]), pc = Math.atan2(c[1], c[0]);
      // V = [[e^{-i(b+d)/2} cos, -e^{-i(b-d)/2} sin],[e^{i(b-d)/2} sin, e^{i(b+d)/2} cos]]
      let bpd = -2 * pa, bmd = 2 * pc;
      if (Math.hypot(...c) < 1e-9) bmd = 0; if (Math.hypot(...a) < 1e-9) bpd = 0;
      return { alpha, beta: (bpd + bmd) / 2, gamma, delta: (bpd - bmd) / 2 };
    }
    const st = () => { const t = +b.querySelector(".eu-t").value, f = +b.querySelector(".eu-f").value; return new Q.State(1, [[Math.cos(t / 2), 0], [Math.cos(f) * Math.sin(t / 2), Math.sin(f) * Math.sin(t / 2)]]); };
    const fp = (x) => (x / PI).toFixed(3) + "π";
    function show() {
      const e = zyz(U), s0 = st(), s1 = s0.clone().apply(U, [0]);
      b.querySelector(".eu-read").innerHTML = `<b>${esc(cur)}</b> = e<sup>i·${fp(e.alpha)}</sup> · R<sub>z</sub>(${fp(e.beta)}) · R<sub>y</sub>(${fp(e.gamma)}) · R<sub>z</sub>(${fp(e.delta)})<br>
        <span class="muted small">Applied right to left: first R<sub>z</sub>(δ), then R<sub>y</sub>(γ), then R<sub>z</sub>(β). Final Bloch vector (${s1.bloch(0).map((x) => x.toFixed(3)).join(", ")}).</span>`;
      V.set([{ v: s0.bloch(0), color: "#2f7de1" }, { v: s1.bloch(0), color: "#e2552e" }], []);
      return e;
    }
    function animate() {
      const e = show(); let s = st(); const trail = [s.bloch(0)];
      const steps = [["rz", e.delta], ["ry", e.gamma], ["rz", e.beta]];
      let k = 0, j = 0;
      const tick = () => {
        if (k >= steps.length) return;
        const [g, ang] = steps[k], n = 24;
        s = s.gate(g, [0], [ang / n]); trail.push(s.bloch(0)); j++;
        V.set([{ v: st().bloch(0), color: "#2f7de1" }, { v: s.bloch(0), color: "#e2552e" }], trail);
        if (j >= n) { j = 0; k++; }
        if (k < steps.length) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    b.querySelectorAll(".eu-p").forEach((x) => x.addEventListener("click", () => { U = presets[x.dataset.k]; cur = x.dataset.k; show(); }));
    b.querySelector(".eu-r").onclick = () => { const r = () => Math.random() * 2 * PI; const a = [r() / 2, r(), r()]; U = G.u.m(a); cur = `U(${a.map((x) => x.toFixed(2)).join(", ")})`; show(); };
    b.querySelectorAll("input").forEach((x) => x.addEventListener("input", show));
    b.querySelector(".eu-go").onclick = animate;
    show();
  };

  /* ------------------------------------------------------------ entanglement of two qubits: Schmidt coefficients live */
  W.schmidt = function (el) {
    const b = head(el, "How entangled is it?",
      "The circuit is Ry(θ₁) on q0, Ry(θ₂) on q1, then a controlled-Ry(θ₃) from q0 to q1, then a phase P(φ) on q1. Watch the Schmidt coefficients, the entanglement entropy and the length of each qubit's Bloch vector.");
    b.innerHTML = `<div class="w-row">θ₁ <input type="range" class="sc-1" min="0" max="6.2832" step="0.01" value="1.5708"> θ₂ <input type="range" class="sc-2" min="0" max="6.2832" step="0.01" value="0"></div>
      <div class="w-row">θ₃ (entangling) <input type="range" class="sc-3" min="0" max="6.2832" step="0.01" value="3.1416"> φ <input type="range" class="sc-4" min="0" max="6.2832" step="0.01" value="0"></div>
      <div class="sc-out w-read"></div>`;
    const Q = window.QSim;
    function draw() {
      const v = [1, 2, 3, 4].map((k) => +b.querySelector(".sc-" + k).value);
      const s = new Q.State(2).gate("ry", [0], [v[0]]).gate("ry", [1], [v[1]]).gate("cry", [0, 1], [v[2]]).gate("p", [1], [v[3]]);
      const c = [0, 1, 2, 3].map((i) => [s.re[i], s.im[i]]);
      const T = c.reduce((a, x) => a + x[0] ** 2 + x[1] ** 2, 0);
      const d = Q.cmul(c[0], c[3]).map((x, i) => x - Q.cmul(c[1], c[2])[i]), D = Math.hypot(...d);
      const disc = Math.sqrt(Math.max(0, T * T - 4 * D * D));
      const l1 = (T + disc) / 2, l2 = (T - disc) / 2;           // squared Schmidt coefficients
      const H = (p) => (p > 1e-12 ? -p * Math.log2(p) : 0), S = H(l1) + H(l2), C = 2 * D;
      const r0 = Math.hypot(...s.bloch(0)), r1 = Math.hypot(...s.bloch(1));
      b.querySelector(".sc-out").innerHTML = `|ψ⟩ = ${esc(s.toString())}<br>
        Schmidt coefficients λ₁ = ${Math.sqrt(l1).toFixed(3)}, λ₂ = ${Math.sqrt(l2).toFixed(3)} &nbsp;(λ₁² + λ₂² = 1)<br>
        <div class="w-row">entanglement entropy S = <b>${S.toFixed(3)}</b> ebit <div class="ampbar" style="width:220px"><span style="width:${S * 100}%;background:#9a5bd6"></span></div></div>
        concurrence C = 2|c₀₀c₁₁ − c₀₁c₁₀| = <b>${C.toFixed(3)}</b> · Bloch-vector lengths: q0 ${r0.toFixed(3)}, q1 ${r1.toFixed(3)} (= √(1 − C²) = ${Math.sqrt(Math.max(0, 1 - C * C)).toFixed(3)})<br>
        <span class="${S < 1e-6 ? "w-ok" : S > 0.999 ? "w-bad" : ""}">${S < 1e-6 ? "Product state: no entanglement." : S > 0.999 ? "Maximally entangled: each qubit alone is completely random." : "Partially entangled."}</span>`;
    }
    b.querySelectorAll("input").forEach((x) => x.addEventListener("input", draw));
    draw();
  };

  /* ------------------------------------------------------------ Pauli propagation through Clifford gates */
  W.paulitrack = function (el, args) {
    const Q = window.QSim;
    const b = head(el, "How Paulis move through gates",
      "Pick a Pauli on each qubit at the input and a Clifford circuit. The table shows U P U† after every gate. This is how errors spread through circuits (Module 23) and how stabilizer simulators work.");
    const presets = {
      "CNOT (0→1)": "cx q[0],q[1];", "CZ": "cz q[0],q[1];", "H on both": "h q[0]; h q[1];", "S then H on q0": "s q[0]; h q[0];",
      "Bell circuit": "h q[0]; cx q[0],q[1];", "SWAP as 3 CNOTs": "cx q[0],q[1]; cx q[1],q[0]; cx q[0],q[1];", "CNOT chain on 3": "cx q[0],q[1]; cx q[1],q[2];",
    };
    b.innerHTML = `<div class="w-row">circuit <select class="pt-c">${Object.keys(presets).map((k) => `<option>${k}</option>`).join("")}</select></div>
      <div class="w-row pt-in"></div><div class="pt-out"></div>`;
    const P1 = { I: [[1, 0], [0, 0], [0, 0], [1, 0]], X: [[0, 0], [1, 0], [1, 0], [0, 0]], Y: [[0, 0], [0, -1], [0, 1], [0, 0]], Z: [[1, 0], [0, 0], [0, 0], [-1, 0]] };
    let inp = ["X", "I", "I"];
    const strings = (n) => { let out = [""]; for (let k = 0; k < n; k++) out = out.flatMap((s) => ["I", "X", "Y", "Z"].map((c) => s + c)); return out; };
    function pmat(str) { // full matrix of a Pauli string, as rows of [re,im]
      let M = [[[1, 0]]];
      for (const c of str) { const m = P1[c], A = [[m[0], m[1]], [m[2], m[3]]]; M = Q.kron(M, A); }
      return M;
    }
    function matmul(A, B) { const N = A.length; return A.map((r, i) => B[0].map((_, j) => { let s = [0, 0]; for (let k = 0; k < N; k++) s = Q.cadd(s, Q.cmul(A[i][k], B[k][j])); return s; })); }
    const dag = (A) => A[0].map((_, j) => A.map((r) => Q.conj(r[j])));
    function identify(M, n) {
      for (const s of strings(n)) {
        const P = pmat(s);
        // M = c P with c in {±1, ±i}: compare via trace(P M)/N
        let t = [0, 0]; for (let i = 0; i < M.length; i++) for (let k = 0; k < M.length; k++) t = Q.cadd(t, Q.cmul(P[i][k], M[k][i]));
        t = t.map((x) => x / M.length);
        if (Math.abs(Math.hypot(...t) - 1) < 1e-6) return (t[0] > 0.5 ? "+" : t[0] < -0.5 ? "−" : t[1] > 0.5 ? "+i" : "−i") + s;
      }
      return "not a Pauli";
    }
    function draw() {
      const src = presets[b.querySelector(".pt-c").value];
      const n = /q\[2\]/.test(src) ? 3 : 2;
      inp = inp.slice(0, n); while (inp.length < n) inp.push("I");
      b.querySelector(".pt-in").innerHTML = "input Pauli: " + inp.map((c, q) => `q${q} <select data-q="${q}">${"IXYZ".split("").map((x) => `<option ${x === c ? "selected" : ""}>${x}</option>`).join("")}</select>`).join(" ⊗ ");
      b.querySelectorAll(".pt-in select").forEach((x) => x.addEventListener("change", () => { inp[+x.dataset.q] = x.value; draw(); }));
      const circ = Q.parseQASM(`qreg q[${n}];` + src);
      let rows = `<tr><td>input</td><td><b>${inp.join("")}</b></td></tr>`, M = pmat(inp.join(""));
      circ.ops.forEach((o, i) => {
        const U = Q.unitary({ n, ops: [o] });
        M = matmul(matmul(U, M), dag(U));
        rows += `<tr><td>after ${o.g} ${o.q.map((x) => "q" + x).join(",")}</td><td><b>${identify(M, n)}</b></td></tr>`;
      });
      b.querySelector(".pt-out").innerHTML = `<table class="w-table">${rows}</table><p class="small muted">Read "+XX" as X⊗X. A Clifford circuit always maps a Pauli string to ± a Pauli string, so tracking n letters replaces tracking 2ⁿ amplitudes.</p>`;
    }
    b.querySelector(".pt-c").addEventListener("change", draw);
    if (args && presets[args]) b.querySelector(".pt-c").value = args;
    draw();
  };

  /* ------------------------------------------------------------ approximating a gate with H and T (brute force) */
  W.htapprox = function (el) {
    const b = head(el, "Approximating a gate with only H and T, by brute force",
      "{H, T} is a finite gate set, yet it can approximate every single-qubit gate. This searches every word T^k₀ H T^k₁ H … H T^kₘ (k = 0…7) with up to m Hadamards, which is 8^(m+1) words, and reports the best approximation of U(θ, φ, λ) found so far.");
    b.innerHTML = `<div class="w-row">target U(θ, φ, λ): θ <input class="ha-t" value="0.7" size="6"> φ <input class="ha-p" value="1.1" size="6"> λ <input class="ha-l" value="0.3" size="6"> <button class="btn small ha-go">Search</button> <span class="ha-st muted small"></span></div><div class="ha-out"></div>`;
    const c = Math.SQRT1_2;
    const m2 = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]], ad = (x, y) => [x[0] + y[0], x[1] + y[1]];
    const mul = (A, B) => [ad(m2(A[0], B[0]), m2(A[1], B[2])), ad(m2(A[0], B[1]), m2(A[1], B[3])), ad(m2(A[2], B[0]), m2(A[3], B[2])), ad(m2(A[2], B[1]), m2(A[3], B[3]))];
    const H = [[c, 0], [c, 0], [c, 0], [-c, 0]];
    const Tk = Array.from({ length: 8 }, (_, k) => [[1, 0], [0, 0], [0, 0], [Math.cos(k * PI / 4), Math.sin(k * PI / 4)]]);
    function dist(U, V) {
      let re = 0, im = 0;
      for (let i = 0; i < 4; i++) { re += U[i][0] * V[i][0] + U[i][1] * V[i][1]; im += U[i][0] * V[i][1] - U[i][1] * V[i][0]; }
      return Math.sqrt(Math.max(0, 1 - Math.hypot(re, im) / 2));
    }
    const wordText = (w) => w.map((k, i) => (i ? "H " : "") + (k ? `T${k > 1 ? "^" + k : ""} ` : "")).join("").trim() || "I";
    function run() {
      let a; try { a = [".ha-t", ".ha-p", ".ha-l"].map((q) => window.QSim.evalExpr(b.querySelector(q).value)); } catch (e) { b.querySelector(".ha-st").textContent = e.message; return; }
      const G = window.QSim.GATES.u.m(a), target = [G[0][0], G[0][1], G[1][0], G[1][1]];
      let layer = Tk.map((M, k) => ({ M, w: [k] })), best = null, rows = [], t0 = performance.now(), count = 0;
      const consider = (M, w) => { count++; const d = dist(M, target); if (!best || d < best.d - 1e-12) best = { d, w }; };
      for (let m = 0; m <= 5; m++) {
        if (m < 5) layer.forEach((x) => consider(x.M, x.w));
        else { // last level on the fly
          for (const x of layer) { const HM = mul(H, x.M); for (let k = 0; k < 8; k++) consider(mul(Tk[k], HM), x.w.concat([k])); }
        }
        rows.push(`<tr><td>${m}</td><td>${count.toLocaleString()}</td><td><b>${best.d.toExponential(2)}</b></td><td><code>${esc(wordText(best.w))}</code></td><td>${best.w.filter((k) => k % 2).length}</td></tr>`);
        if (m < 4) { const next = []; for (const x of layer) { const HM = mul(H, x.M); for (let k = 0; k < 8; k++) next.push({ M: mul(Tk[k], HM), w: x.w.concat([k]) }); } layer = next; }
        else if (m === 4) { /* keep layer: level 5 is generated on the fly */ }
      }
      b.querySelector(".ha-st").textContent = `searched in ${Math.round(performance.now() - t0)} ms`;
      b.querySelector(".ha-out").innerHTML = `<table class="w-table"><tr><th>up to m H gates</th><th>words searched</th><th>best error so far</th><th>best word (time order)</th><th>T-count</th></tr>${rows.join("")}</table>
        <p class="small muted">d(U,V) = √(1 − |Tr U†V|/2) ignores global phase. T² = S, T⁴ = Z and T⁶ = S† are Clifford, so only odd powers cost a T gate. Brute force improves only slowly: a quarter of a million words buys an error of a few per cent. Reaching 10⁻³ takes words with about 30 T gates, far too many to search, but the Solovay–Kitaev recursion and number-theoretic synthesis construct such words directly.</p>`;
    }
    b.querySelector(".ha-go").onclick = () => { b.querySelector(".ha-st").textContent = "searching…"; setTimeout(run, 20); };
  };

  /* ------------------------------------------------------------ teleportation: Bob's qubit for each measurement outcome */
  W.teleport = function (el) {
    const Q = window.QSim;
    const b = head(el, "Teleportation, outcome by outcome",
      "Alice holds |ψ⟩ (choose it with the sliders) and half of a Bell pair; Bob holds the other half. After Alice's Bell measurement, Bob's qubit is one of four rotated copies of |ψ⟩ (top row). Alice's two bits tell Bob which correction to apply (bottom row): every branch ends in |ψ⟩.");
    b.innerHTML = `<div class="w-row">θ <input type="range" class="tp-t" min="0" max="3.1416" step="0.01" value="1.1"> φ <input type="range" class="tp-p" min="0" max="6.2832" step="0.01" value="2.4"></div>
      <div class="tp-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center"></div><div class="tp-note small muted"></div>`;
    const grid = b.querySelector(".tp-grid"), views = [];
    const labels = [["00", "I"], ["01", "X"], ["10", "Z"], ["11", "ZX"]];
    labels.forEach(([m, c]) => {
      const d = document.createElement("div");
      d.innerHTML = `<div><b>m₁m₂ = ${m}</b> · P = 1/4</div><canvas width="130" height="130" style="width:130px;height:130px"></canvas><div class="small">before correction</div><canvas width="130" height="130" style="width:130px;height:130px"></canvas><div class="small">after ${c === "I" ? "no correction" : c === "ZX" ? "X then Z" : c}</div>`;
      grid.appendChild(d);
      views.push([window.QBloch.view(d.querySelectorAll("canvas")[0], { small: true }), window.QBloch.view(d.querySelectorAll("canvas")[1], { small: true })]);
    });
    function draw() {
      const t = +b.querySelector(".tp-t").value, p = +b.querySelector(".tp-p").value;
      const s = new Q.State(3).gate("u", [0], [t, p, 0]).gate("h", [1]).gate("cx", [1, 2]).gate("cx", [0, 1]).gate("h", [0]);
      const target = new Q.State(1).gate("u", [0], [t, p, 0]).bloch(0);
      labels.forEach(([m, c], k) => {
        const m1 = +m[0], m2 = +m[1];
        const bob = new Q.State(1, [[s.re[(m1 << 2) | (m2 << 1)], s.im[(m1 << 2) | (m2 << 1)]], [s.re[(m1 << 2) | (m2 << 1) | 1], s.im[(m1 << 2) | (m2 << 1) | 1]]]).normalize();
        views[k][0].set([{ v: bob.bloch(0), color: "#9a5bd6" }, { v: target, color: "rgba(226,85,46,0.35)" }]);
        if (m2) bob.gate("x", [0]); if (m1) bob.gate("z", [0]);
        views[k][1].set([{ v: bob.bloch(0), color: "#e2552e" }]);
      });
      b.querySelector(".tp-note").innerHTML = `Purple: Bob's qubit right after Alice measures (the faint arrow is |ψ⟩). Before he learns the two bits, Bob's qubit is an equal mixture of the four purple states, whose average is the centre of the sphere: he knows nothing about |ψ⟩, so no information travelled faster than light.`;
    }
    b.querySelectorAll("input").forEach((x) => x.addEventListener("input", draw));
    draw();
  };

  /* ------------------------------------------------------------ the CHSH game */
  W.chsh = function (el) {
    const b = head(el, "The CHSH game",
      "A referee sends Alice a random bit x and Bob a random bit y. They win if their answer bits satisfy a ⊕ b = x·y. They share |Φ⁺⟩; on input x Alice measures along angle a_x in the x–z plane, Bob along b_y. Any classical strategy wins at most 75 %.");
    b.innerHTML = `<div class="w-grid2"><div>
        ${[["a0", "Alice, x = 0", 0], ["a1", "Alice, x = 1", 0.5], ["b0", "Bob, y = 0", 0.25], ["b1", "Bob, y = 1", -0.25]].map(([k, l, v]) => `<div class="w-row">${l}: angle <input type="range" class="ch-${k}" min="-1" max="1" step="0.005" value="${v}"> <span class="ch-${k}v"></span></div>`).join("")}
        <div class="w-row">visibility of the shared pair v <input type="range" class="ch-v" min="0" max="1" step="0.01" value="1"> <span class="ch-vv"></span></div>
        <div class="w-row"><button class="btn small ghost ch-opt">optimal angles</button><button class="btn small ghost ch-cl">a classical-like choice</button></div>
      </div><div><div class="ch-read w-read"></div><div class="w-row"><button class="btn small ch-play">Play 1000 rounds</button></div><div class="ch-out"></div></div></div>`;
    const g = (k) => +b.querySelector(".ch-" + k).value * PI;
    function vals() {
      const v = +b.querySelector(".ch-v").value, A = [g("a0"), g("a1")], B = [g("b0"), g("b1")];
      const E = (x, y) => v * Math.cos(A[x] - B[y]);
      const S = E(0, 0) + E(0, 1) + E(1, 0) - E(1, 1);
      return { v, A, B, E, S, win: 0.5 + S / 8 };
    }
    function draw() {
      const r = vals();
      ["a0", "a1", "b0", "b1"].forEach((k) => (b.querySelector(`.ch-${k}v`).textContent = (+b.querySelector(".ch-" + k).value).toFixed(3) + "π"));
      b.querySelector(".ch-vv").textContent = r.v.toFixed(2);
      b.querySelector(".ch-read").innerHTML = `Correlations E(x,y) = v·cos(a_x − b_y): E(0,0) = ${r.E(0, 0).toFixed(3)}, E(0,1) = ${r.E(0, 1).toFixed(3)}, E(1,0) = ${r.E(1, 0).toFixed(3)}, E(1,1) = ${r.E(1, 1).toFixed(3)}<br>
        <b>S = E(0,0) + E(0,1) + E(1,0) − E(1,1) = ${r.S.toFixed(4)}</b><br>
        local hidden variables: |S| ≤ 2 · quantum maximum (Tsirelson): 2√2 = 2.8284<br>
        <b>winning probability = ½ + S/8 = ${r.win.toFixed(4)}</b> <span class="${r.win > 0.75 + 1e-9 ? "w-ok" : "w-bad"}">${r.win > 0.75 + 1e-9 ? "beats every classical strategy" : "no better than classical"}</span>`;
    }
    b.querySelectorAll("input").forEach((x) => x.addEventListener("input", draw));
    const setA = (a) => { ["a0", "a1", "b0", "b1"].forEach((k, i) => (b.querySelector(".ch-" + k).value = a[i])); draw(); };
    b.querySelector(".ch-opt").onclick = () => setA([0, 0.5, 0.25, -0.25]);
    b.querySelector(".ch-cl").onclick = () => setA([0, 0, 0, 0]);
    b.querySelector(".ch-play").onclick = () => {
      const r = vals(); let wins = 0; const tab = { "00": [0, 0], "01": [0, 0], "10": [0, 0], "11": [0, 0] };
      for (let k = 0; k < 1000; k++) {
        const x = Math.random() < 0.5 ? 1 : 0, y = Math.random() < 0.5 ? 1 : 0;
        const same = Math.random() < (1 + r.E(x, y)) / 2;       // P(a = b) = (1 + E)/2
        const a = Math.random() < 0.5 ? 1 : 0, bb = same ? a : 1 - a;
        const w = (a ^ bb) === (x & y); wins += w; tab[`${x}${y}`][0] += w; tab[`${x}${y}`][1]++;
      }
      b.querySelector(".ch-out").innerHTML = `<p><b>${wins} / 1000</b> rounds won (${(wins / 10).toFixed(1)} %). Expected ${(r.win * 100).toFixed(1)} % ± ${(100 * Math.sqrt(r.win * (1 - r.win) / 1000)).toFixed(1)} %.</p>
        <table class="w-table"><tr><th>inputs x y</th><th>rule</th><th>won</th></tr>${Object.entries(tab).map(([k, [w, n]]) => `<tr><td>${k}</td><td>${k === "11" ? "answers must differ" : "answers must agree"}</td><td>${w}/${n}</td></tr>`).join("")}</table>`;
    };
    draw();
  };

  /* ------------------------------------------------------------ BB84 with an eavesdropper */
  W.bb84 = function (el) {
    const b = head(el, "BB84 with an eavesdropper",
      "Alice sends random bits in random bases (Z: |0⟩,|1⟩ or X: |+⟩,|−⟩). Eve intercepts a fraction of the qubits, measures each in a random basis and resends what she saw. Bob measures in random bases. They keep the rounds where their bases match, then sacrifice some of those bits to estimate the error rate.");
    b.innerHTML = `<div class="w-row">qubits sent <select class="bb-n"><option>200</option><option selected>2000</option><option>20000</option></select>
      Eve intercepts <input type="range" class="bb-e" min="0" max="1" step="0.05" value="0"> <span class="bb-ev"></span>
      channel noise <input type="range" class="bb-q" min="0" max="0.15" step="0.005" value="0.01"> <span class="bb-qv"></span></div>
      <div class="w-row"><button class="btn small bb-go">Run the protocol</button></div><div class="bb-out"></div>`;
    const h = (p) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
    const sync = () => { b.querySelector(".bb-ev").textContent = Math.round(100 * b.querySelector(".bb-e").value) + " %"; b.querySelector(".bb-qv").textContent = (100 * b.querySelector(".bb-q").value).toFixed(1) + " %"; };
    function run() {
      const N = +b.querySelector(".bb-n").value, fe = +b.querySelector(".bb-e").value, noise = +b.querySelector(".bb-q").value, R = Math.random;
      const rows = []; let sifted = 0, errs = 0, eveKnows = 0;
      for (let i = 0; i < N; i++) {
        const ab = R() < 0.5 ? 1 : 0, aB = R() < 0.5 ? "X" : "Z";
        let bit = ab, basis = aB, eve = "", eveBit = null;
        if (R() < fe) { // intercept-resend
          const eB = R() < 0.5 ? "X" : "Z";
          eveBit = eB === basis ? bit : (R() < 0.5 ? 1 : 0);
          bit = eveBit; basis = eB; eve = eB;
        }
        if (R() < noise) bit ^= 1;  // depolarising-like bit error in the travelling basis
        const bB = R() < 0.5 ? "X" : "Z";
        const bb = bB === basis ? bit : (R() < 0.5 ? 1 : 0);
        const keep = bB === aB;
        if (keep) { sifted++; if (bb !== ab) errs++; if (eveBit !== null && eveBit === ab) eveKnows++; }
        if (rows.length < 16) rows.push(`<tr class="${keep ? "" : "muted"}"><td>${ab}</td><td>${aB}</td><td>${eve || "–"}</td><td>${bB}</td><td>${bb}</td><td>${keep ? (bb === ab ? "✓ kept" : "<b class='w-bad'>✗ error</b>") : "discarded"}</td></tr>`);
      }
      const Q = sifted ? errs / sifted : 0, rate = Math.max(0, 1 - 2 * h(Q));
      b.querySelector(".bb-out").innerHTML = `<table class="w-table"><tr><th>Alice bit</th><th>Alice basis</th><th>Eve basis</th><th>Bob basis</th><th>Bob bit</th><th>result</th></tr>${rows.join("")}</table>
        <p>${N} sent → <b>${sifted}</b> sifted (bases matched, ≈ 50 %). Errors in the sifted key: ${errs}, so the quantum bit error rate is <b>QBER = ${(100 * Q).toFixed(2)} %</b>.
        Eve intercepted ${Math.round(fe * 100)} %, which alone causes ≈ ${(25 * fe).toFixed(1)} % errors.</p>
        <p>Secret-key fraction after error correction and privacy amplification (Shor–Preskill): r = 1 − 2h(QBER) = <b>${rate.toFixed(3)}</b> → about <b>${Math.floor(rate * sifted)}</b> secret bits.
        <span class="${rate > 0 ? "w-ok" : "w-bad"}">${rate > 0 ? "Secure key possible." : "QBER above 11 %: abort, no secure key."}</span></p>`;
    }
    b.querySelectorAll("input").forEach((x) => x.addEventListener("input", sync));
    b.querySelector(".bb-go").onclick = run; sync(); run();
  };

  /* ------------------------------------------------------------ query algorithms on one oracle call */
  W.oraclelab = function (el) {
    const b = head(el, "One query, one answer",
      "Pick a function on 3 bits. The circuit H⊗³ → phase oracle (−1)^f(x) → H⊗³ (Deutsch–Jozsa and Bernstein–Vazirani), or the Simon circuit with a bit oracle, runs once. The output distribution reveals a global property of f that a classical computer needs many queries to learn.");
    const n = 3, N = 8, pc = (v) => { let c = 0; while (v) { c += v & 1; v >>= 1; } return c; };
    const bal = [0, 1, 1, 0, 1, 0, 0, 1].map((x, i) => [1, 0, 0, 1, 1, 0, 1, 0][i]);
    const F = {
      "constant 0": { f: () => 0 }, "constant 1": { f: () => 1 },
      "parity with s = 101": { f: (x) => pc(x & 5) & 1 }, "parity with s = 011": { f: (x) => pc(x & 3) & 1 },
      "a balanced function (random-looking)": { f: (x) => bal[x] },
      "Simon, hidden s = 110 (2-to-1)": { f: (x) => Math.min(x, x ^ 6), simon: 6 },
      "Simon, hidden s = 011 (2-to-1)": { f: (x) => Math.min(x, x ^ 3), simon: 3 },
    };
    b.innerHTML = `<div class="w-row">function <select class="ol-f">${Object.keys(F).map((k) => `<option>${k}</option>`).join("")}</select></div><div class="ol-out"></div>`;
    function draw() {
      const key = b.querySelector(".ol-f").value, fn = F[key], bits = (v) => v.toString(2).padStart(n, "0");
      let table = `<table class="w-table"><tr><th>x</th>${Array.from({ length: N }, (_, x) => `<td><code>${bits(x)}</code></td>`).join("")}</tr><tr><th>f(x)</th>${Array.from({ length: N }, (_, x) => `<td>${fn.simon ? bits(fn.f(x)) : fn.f(x)}</td>`).join("")}</tr></table>`;
      let probs;
      if (fn.simon) { // P(y) = |sum over x with f(x)=v of (-1)^{x.y}|^2 / N^2 summed over v
        probs = Array.from({ length: N }, (_, y) => { let tot = 0; const groups = {}; for (let x = 0; x < N; x++) { const v = fn.f(x); groups[v] = (groups[v] || 0) + ((pc(x & y) & 1) ? -1 : 1); } for (const v in groups) tot += groups[v] ** 2; return tot / (N * N); });
      } else {
        probs = Array.from({ length: N }, (_, y) => { let a = 0; for (let x = 0; x < N; x++) a += ((fn.f(x) + pc(x & y)) & 1) ? -1 : 1; return (a / N) ** 2; });
      }
      let concl;
      if (fn.simon) concl = `Every outcome y satisfies y·s = 0 (mod 2) for the hidden s = ${bits(fn.simon)}. Each run gives one random linear equation on s; about n of them pin s down (Gaussian elimination). Classically you need about 2^(n/2) queries to find a collision.`;
      else if (probs[0] > 0.999) concl = "Outcome 000 with certainty: <b>f is constant</b>.";
      else if (probs[0] < 1e-9 && probs.some((p) => p > 0.999)) concl = `Outcome ${bits(probs.findIndex((p) => p > 0.999))} with certainty: f is the parity s·x with s = that string (Bernstein–Vazirani). Not 000, so f is <b>balanced</b> (Deutsch–Jozsa).`;
      else if (probs[0] < 1e-9) concl = "Outcome 000 never appears: <b>f is balanced</b>. One quantum query; a deterministic classical algorithm needs up to 2^(n−1) + 1 = 5 queries.";
      else concl = "";
      b.querySelector(".ol-out").innerHTML = table + `<div class="cm-sub">Measurement distribution of the first register after the circuit</div>` + bars(probs, Array.from({ length: N }, (_, y) => bits(y)), { max: 1 }) + `<p>${concl}</p>`;
    }
    b.querySelector(".ol-f").addEventListener("change", draw); draw();
  };

  /* ------------------------------------------------------------ the quantum Fourier transform: phases and periodicity */
  W.qftviz = function (el) {
    const b = head(el, "What the QFT does to amplitudes",
      "Left: the input |x⟩ on n qubits becomes an equal superposition whose phases turn at frequency x, one clock per output basis state, and each output qubit is a product factor with its own phase. Right: a periodic input (every r-th basis state) becomes sharp peaks at multiples of N/r.");
    b.innerHTML = `<div class="w-grid2"><div><div class="w-row">n = <select class="qf-n"><option>3</option><option selected>4</option><option>5</option></select> input x = <input type="range" class="qf-x" min="0" max="15" step="1" value="3"> <span class="qf-xv w-big"></span></div><div class="qf-clocks"></div><div class="qf-fact small"></div></div>
      <div><div class="w-row">period r <input type="range" class="qf-r" min="1" max="16" step="1" value="5"> <span class="qf-rv"></span> offset <input type="range" class="qf-o" min="0" max="15" step="1" value="2"> <span class="qf-ov"></span></div><div class="qf-spec"></div><div class="qf-note small muted"></div></div></div>`;
    const clock = (ang, size = 34, col = "#2f7de1") => `<svg viewBox="-12 -12 24 24" width="${size}" height="${size}"><circle r="10" fill="none" stroke="currentColor" stroke-opacity=".25"/><line x2="${(9 * Math.cos(-ang)).toFixed(2)}" y2="${(9 * Math.sin(-ang)).toFixed(2)}" stroke="${col}" stroke-width="2.4"/></svg>`;
    function draw() {
      const n = +b.querySelector(".qf-n").value, N = 1 << n, xs = b.querySelector(".qf-x");
      xs.max = N - 1; if (+xs.value > N - 1) xs.value = N - 1;
      const x = +xs.value; b.querySelector(".qf-xv").textContent = `${x} = |${x.toString(2).padStart(n, "0")}⟩`;
      b.querySelector(".qf-clocks").innerHTML = `<div class="cm-sub">QFT|x⟩ = (1/√${N}) Σ_k e^{2πi·xk/${N}} |k⟩ : the phase of each amplitude</div><div style="display:flex;flex-wrap:wrap;gap:4px">` +
        Array.from({ length: N }, (_, k) => `<div style="text-align:center;font:10px var(--mono)">${clock(2 * PI * x * k / N)}<br>${k}</div>`).join("") + "</div>";
      let fac = "As a product state, output qubit j (j = 0 … n−1) is (|0⟩ + e^{2πi·x/2^(j+1)}|1⟩)/√2:<br>";
      fac += Array.from({ length: n }, (_, j) => `q${j}: ${clock(2 * PI * x / (1 << (j + 1)), 30, "#e2552e")} angle ${((x / (1 << (j + 1))) % 1 * 360).toFixed(1)}°`).join(" &nbsp; ");
      b.querySelector(".qf-fact").innerHTML = fac + `<br><span class="muted">Qubit 0 carries only the lowest bit of x; the last qubit sees all of x as a fraction. That is why the circuit needs a final reversal (the SWAPs).</span>`;
      // periodic input
      const r = Math.min(+b.querySelector(".qf-r").value, N), o = +b.querySelector(".qf-o").value % r;
      b.querySelector(".qf-r").max = N; b.querySelector(".qf-o").max = N - 1;
      b.querySelector(".qf-rv").textContent = r; b.querySelector(".qf-ov").textContent = o;
      const support = []; for (let v = o; v < N; v += r) support.push(v);
      const amp = 1 / Math.sqrt(support.length);
      const P = Array.from({ length: N }, (_, k) => { let re = 0, im = 0; for (const v of support) { re += amp * Math.cos(2 * PI * v * k / N); im += amp * Math.sin(2 * PI * v * k / N); } return (re * re + im * im) / N; });
      b.querySelector(".qf-spec").innerHTML = `<div class="cm-sub">Input: equal superposition of x = ${o}, ${o + r}, ${o + 2 * r}, … (${support.length} terms) → QFT → probabilities</div>` + bars(P, Array.from({ length: N }, (_, k) => k), { max: 1, fmt: (v) => (v * 100).toFixed(0) });
      b.querySelector(".qf-note").innerHTML = N % r === 0 ? `r divides N = ${N}: exactly r = ${r} peaks at multiples of N/r = ${N / r}, independent of the offset (the offset only changes phases). Measuring gives a random multiple of N/r, from which r follows.` : `r doesn't divide N = ${N}: the peaks sit near multiples of N/r = ${(N / r).toFixed(2)} and spread a little. Shor's algorithm recovers r from such approximate peaks with continued fractions (Module 16).`;
    }
    b.querySelectorAll("input,select").forEach((x) => x.addEventListener("input", draw));
    draw();
  };

  /* ------------------------------------------------------------ quantum phase estimation: outcome distribution */
  W.qpe = function (el) {
    const b = head(el, "Phase estimation: what the counting register reads",
      "U|u⟩ = e^{2πiφ}|u⟩. With t counting qubits the outcome m estimates φ ≈ m/2^t. Exact binary fractions give a single sharp peak; others give a peak with sidelobes. Feed a superposition of two eigenvectors and you sample each eigenphase with its weight.");
    b.innerHTML = `<div class="w-row">φ₁ <input type="range" class="qp-p" min="0" max="0.999" step="0.001" value="0.3"> <span class="qp-pv w-big"></span> counting qubits t <input type="range" class="qp-t" min="1" max="8" step="1" value="5"> <span class="qp-tv"></span></div>
      <div class="w-row">second eigenvector: weight |c₂|² <input type="range" class="qp-w" min="0" max="1" step="0.01" value="0"> <span class="qp-wv"></span> φ₂ <input type="range" class="qp-p2" min="0" max="0.999" step="0.001" value="0.7"> <span class="qp-p2v"></span></div>
      <div class="qp-out"></div>`;
    const P = (phi, t, m) => { const M = 1 << t, d = phi - m / M; const s = Math.sin(PI * d); return Math.abs(s) < 1e-12 ? 1 : (Math.sin(PI * M * d) / (M * s)) ** 2; };
    function draw() {
      const p1 = +b.querySelector(".qp-p").value, t = +b.querySelector(".qp-t").value, w = +b.querySelector(".qp-w").value, p2 = +b.querySelector(".qp-p2").value, M = 1 << t;
      b.querySelector(".qp-pv").textContent = p1.toFixed(3); b.querySelector(".qp-tv").textContent = `(${M} outcomes, resolution 1/${M} = ${(1 / M).toFixed(4)})`;
      b.querySelector(".qp-wv").textContent = w.toFixed(2); b.querySelector(".qp-p2v").textContent = p2.toFixed(3);
      const probs = Array.from({ length: M }, (_, m) => (1 - w) * P(p1, t, m) + w * P(p2, t, m));
      const best = probs.indexOf(Math.max(...probs));
      const near = [Math.floor(p1 * M) % M, Math.ceil(p1 * M) % M];
      const pn = near[0] === near[1] ? P(p1, t, near[0]) : P(p1, t, near[0]) + P(p1, t, near[1]);
      b.querySelector(".qp-out").innerHTML = (M <= 64 ? bars(probs, Array.from({ length: M }, (_, m) => (m / M).toFixed(M > 16 ? 3 : 2)), { max: 1, fmt: (v) => (v * 100).toFixed(0) }) : "") +
        `<p>Most likely outcome m = ${best} → φ ≈ ${(best / M).toFixed(4)}. For φ₁ alone, the probability of one of the two nearest t-bit values is ${(100 * pn).toFixed(1)} % (always ≥ 81 %); ${Math.abs(p1 * M - Math.round(p1 * M)) < 1e-9 ? "φ₁ is an exact t-bit fraction, so the answer is certain." : "a non-dyadic phase leaks a little probability into sidelobes."}
        ${w > 0 ? `<br>With a superposition, the register returns φ₁ with probability ≈ ${(1 - w).toFixed(2)} and φ₂ with ≈ ${w.toFixed(2)}, and the target collapses onto the corresponding eigenvector: phase estimation <b>measures</b> U.` : ""}</p>`;
    }
    b.querySelectorAll("input").forEach((x) => x.addEventListener("input", draw)); draw();
  };

  /* ------------------------------------------------------------ Shor's algorithm, end to end */
  W.shor = function (el) {
    const b = head(el, "Shor's algorithm, step by step",
      "Choose N and a base a. The quantum part (simulated exactly) returns an m with m/2^t ≈ s/r; continued fractions turn it into a guess for the order r; then gcd(a^(r/2) ± 1, N) gives the factors.");
    const gcd = (x, y) => { while (y) [x, y] = [y, x % y]; return Math.abs(x); };
    const powmod = (a, e, n) => { let r = 1, x = a % n; while (e > 0) { if (e & 1) r = (r * x) % n; x = (x * x) % n; e = Math.floor(e / 2); } return r; };
    const Ns = [15, 21, 33, 35, 39, 51, 55, 57, 65, 77, 85, 91];
    b.innerHTML = `<div class="w-row">N <select class="sh-n">${Ns.map((n) => `<option>${n}</option>`).join("")}</select> a <select class="sh-a"></select> <button class="btn small sh-go">Run the quantum part</button><button class="btn small ghost sh-clr">clear</button></div><div class="sh-out"></div><div class="sh-runs"></div>`;
    let runs = [];
    function setup() {
      const N = +b.querySelector(".sh-n").value;
      b.querySelector(".sh-a").innerHTML = Array.from({ length: N - 3 }, (_, i) => i + 2).filter((a) => gcd(a, N) === 1).map((a) => `<option>${a}</option>`).join("");
      runs = []; draw();
    }
    function info() {
      const N = +b.querySelector(".sh-n").value, a = +b.querySelector(".sh-a").value, n = Math.ceil(Math.log2(N)), t = 2 * n + 1, M = 2 ** t;
      const seq = [1]; while (seq.length < 200) { const v = (seq[seq.length - 1] * a) % N; if (v === 1) break; seq.push(v); }
      return { N, a, n, t, M, r: seq.length, seq };
    }
    function qpeP(phi, t, m) { const M = 2 ** t, d = phi - m / M, sd = Math.sin(PI * d); return Math.abs(sd) < 1e-12 ? 1 : (Math.sin(PI * M * d) / (M * sd)) ** 2; }
    function sample(I) { // sample m from (1/r) sum_s P_qpe(s/r): pick s uniformly, then m near s/r*M
      const s0 = Math.floor(Math.random() * I.r), phi = s0 / I.r, c = phi * I.M;
      const cands = []; for (let d = -40; d <= 40; d++) { const m = ((Math.round(c) + d) % I.M + I.M) % I.M; cands.push([m, qpeP(phi, I.t, m)]); }
      const tot = cands.reduce((x, y) => x + y[1], 0); let u = Math.random() * tot;
      for (const [m, p] of cands) { u -= p; if (u <= 0) return { m, s0 }; } return { m: cands[40][0], s0 };
    }
    function convergents(num, den, maxDen) { const out = []; let [h0, h1, k0, k1] = [0, 1, 1, 0], x = num, y = den;
      while (y) { const q = Math.floor(x / y); [x, y] = [y, x - q * y]; [h0, h1] = [h1, q * h1 + h0]; [k0, k1] = [k1, q * k1 + k0]; if (k1 > maxDen) break; out.push([h1, k1]); } return out; }
    function draw() {
      const I = info();
      let h = `<p>n = ${I.n} bits, so t = 2n + 1 = ${I.t} counting qubits and ${I.n} work qubits (${I.t + I.n} qubits). Powers of a mod N: ${I.seq.slice(0, 24).join(", ")}${I.seq.length > 24 ? ", …" : ""} → back to 1, so the order is <b>r = ${I.r}</b> (unknown to the algorithm).</p>`;
      // histogram in 64 bins
      const B = Math.min(64, I.M), w = I.M / B, bins = new Array(B).fill(0);
      for (let s0 = 0; s0 < I.r; s0++) { const c = s0 / I.r * I.M; for (let d = -30; d <= 30; d++) { const m = ((Math.round(c) + d) % I.M + I.M) % I.M; bins[Math.floor(m / w)] += qpeP(s0 / I.r, I.t, m) / I.r; } }
      h += `<div class="cm-sub">Distribution of the counting register (grouped into ${B} bins of ${w}): peaks at m ≈ 2^t·s/r for s = 0 … r−1</div>` + bars(bins, bins.map((_, i) => (i % 8 === 0 ? String(i * w) : "")), { max: Math.max(...bins), fmt: () => "" });
      b.querySelector(".sh-out").innerHTML = h;
      b.querySelector(".sh-runs").innerHTML = runs.map((R) => R).join("");
    }
    b.querySelector(".sh-go").onclick = () => {
      const I = info(), { m, s0 } = sample(I), cv = convergents(m, I.M, I.N - 1);
      let guess = null, rows = "";
      for (const [p, q] of cv) { const ok = q > 0 && powmod(I.a, q, I.N) === 1; rows += `<tr><td>${p}/${q}</td><td>${(p / q).toFixed(6)}</td><td>${ok ? "a^" + q + " ≡ 1 ✓" : ""}</td></tr>`; if (ok && !guess) guess = q; }
      let res;
      if (!guess) res = `<span class="w-bad">No convergent's denominator is the order (this happens when gcd(s, r) > 1, here s = ${s0}, or when m fell in a sidelobe). Run again.</span>`;
      else if (guess % 2) res = `<span class="w-bad">r = ${guess} is odd: pick another a.</span>`;
      else { const x = powmod(I.a, guess / 2, I.N); if (x === I.N - 1) res = `<span class="w-bad">a^(r/2) ≡ −1 mod N: pick another a.</span>`;
        else { const f1 = gcd(x - 1, I.N), f2 = gcd(x + 1, I.N); res = `<span class="w-ok">r = ${guess}; a^(r/2) mod N = ${x}; gcd(${x} − 1, ${I.N}) = ${f1}, gcd(${x} + 1, ${I.N}) = ${f2} → <b>${I.N} = ${f1} × ${I.N / f1}</b></span>`; } }
      runs.unshift(`<div class="callout note" style="margin:8px 0"><b>Measured m = ${m}</b> (m/2^t = ${(m / I.M).toFixed(6)}; it came from s = ${s0})<table class="w-table"><tr><th>convergent</th><th>value</th><th>check</th></tr>${rows}</table>${res}</div>`);
      runs = runs.slice(0, 4); draw();
    };
    b.querySelector(".sh-clr").onclick = () => { runs = []; draw(); };
    b.querySelector(".sh-n").addEventListener("change", setup); b.querySelector(".sh-a").addEventListener("change", () => { runs = []; draw(); });
    setup();
  };

  /* ------------------------------------------------------------ Grover's search, iteration by iteration */
  W.grover = function (el) {
    const b = head(el, "Grover's search, one iteration at a time",
      "N items, M of them marked (red). Each iteration flips the sign of the marked amplitudes (oracle), then reflects every amplitude about the mean (diffusion). In the plane of 'good' and 'bad' states, each iteration rotates the state by 2θ, where sin θ = √(M/N).");
    b.innerHTML = `<div class="w-row">qubits n <select class="gr-n"><option>2</option><option>3</option><option selected>4</option><option>5</option><option>6</option></select> marked M <input type="number" class="gr-m" min="1" max="16" value="1" style="width:4em">
      <button class="btn small gr-o">Oracle</button><button class="btn small gr-d">Diffusion</button><button class="btn small ghost gr-g">Full iteration</button><button class="btn small ghost gr-r">Reset</button></div>
      <div class="w-grid2"><div class="gr-bars"></div><div class="gr-cv"></div></div><div class="gr-read w-read"></div>`;
    let amps = [], k = 0, half = false, N = 16, M = 1, marked = new Set();
    const cv = canvas(b.querySelector(".gr-cv"), 280, 280), ctx = cv.ctx;
    function reset() {
      N = 1 << +b.querySelector(".gr-n").value; M = Math.max(1, Math.min(N - 1, +b.querySelector(".gr-m").value || 1));
      marked = new Set(); const step = N / M; for (let i = 0; i < M; i++) marked.add(Math.floor(i * step + step / 3) % N);
      amps = new Array(N).fill(1 / Math.sqrt(N)); k = 0; half = false; draw();
    }
    const oracle = () => { amps = amps.map((a, i) => (marked.has(i) ? -a : a)); half = true; draw(); };
    const diffusion = () => { const mean = amps.reduce((x, y) => x + y, 0) / N; amps = amps.map((a) => 2 * mean - a); if (half) k++; half = false; draw(); };
    function draw() {
      const mean = amps.reduce((x, y) => x + y, 0) / N, max = Math.max(...amps.map(Math.abs), 1e-9);
      const W = Math.min(18, Math.floor(440 / N)), H = 70;
      let svg = `<svg viewBox="0 0 ${N * (W + 2) + 10} ${2 * H + 20}" style="width:100%;max-width:460px"><line x1="0" x2="${N * (W + 2) + 10}" y1="${H + 10}" y2="${H + 10}" stroke="var(--muted)"/>`;
      amps.forEach((a, i) => { const h = (a / max) * H; svg += `<rect x="${5 + i * (W + 2)}" y="${h >= 0 ? H + 10 - h : H + 10}" width="${W}" height="${Math.abs(h)}" fill="${marked.has(i) ? "#e2552e" : "var(--accent)"}"/>`; });
      const my = H + 10 - (mean / max) * H; svg += `<line x1="0" x2="${N * (W + 2) + 10}" y1="${my}" y2="${my}" stroke="#d6a21a" stroke-dasharray="4 3"/><text x="4" y="${my - 3}" font-size="10" fill="#d6a21a">mean</text></svg>`;
      b.querySelector(".gr-bars").innerHTML = svg;
      const th = Math.asin(Math.sqrt(M / N)), good = Math.sqrt([...marked].reduce((x, i) => x + amps[i] ** 2, 0)) * Math.sign(amps[[...marked][0]] || 1);
      const bad = Math.sqrt(amps.reduce((x, a, i) => x + (marked.has(i) ? 0 : a * a), 0)) * Math.sign(amps.find((a, i) => !marked.has(i)) || 1);
      const c = ctx; c.clearRect(0, 0, 280, 280); const O = [40, 240], R = 190;
      c.strokeStyle = css("--line"); c.beginPath(); c.arc(O[0], O[1], R, -PI / 2, 0); c.stroke();
      c.strokeStyle = css("--muted"); c.beginPath(); c.moveTo(O[0], O[1]); c.lineTo(O[0] + R + 10, O[1]); c.moveTo(O[0], O[1]); c.lineTo(O[0], O[1] - R - 10); c.stroke();
      c.fillStyle = css("--ink"); c.font = "12px system-ui"; c.fillText("|bad⟩", O[0] + R - 10, O[1] + 16); c.fillText("|good⟩", O[0] + 4, O[1] - R - 12);
      c.strokeStyle = "#e2552e"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(O[0], O[1]); c.lineTo(O[0] + bad * R, O[1] - good * R); c.stroke(); c.lineWidth = 1;
      c.strokeStyle = "#d6a21a"; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(O[0], O[1]); c.lineTo(O[0] + Math.cos(th) * R, O[1] - Math.sin(th) * R); c.stroke(); c.setLineDash([]);
      c.fillStyle = "#d6a21a"; c.fillText("start |s⟩ at angle θ", O[0] + Math.cos(th) * R - 70, O[1] - Math.sin(th) * R - 6);
      const p = [...marked].reduce((x, i) => x + amps[i] ** 2, 0), kopt = Math.max(0, Math.round(PI / (4 * th) - 0.5));
      b.querySelector(".gr-read").innerHTML = `iterations done: <b>${k}</b>${half ? " (oracle applied, diffusion pending)" : ""} · probability of measuring a marked item: <b>${(100 * p).toFixed(1)} %</b> · θ = ${(th * 180 / PI).toFixed(2)}° · optimal number of iterations ≈ π/(4θ) − ½ → <b>${kopt}</b> (success ${(100 * Math.sin((2 * kopt + 1) * th) ** 2).toFixed(1)} %). Classical search needs about N/(M+1) = ${(N / (M + 1)).toFixed(1)} tries on average.`;
    }
    b.querySelector(".gr-o").onclick = oracle; b.querySelector(".gr-d").onclick = diffusion; b.querySelector(".gr-g").onclick = () => { oracle(); diffusion(); };
    b.querySelector(".gr-r").onclick = reset; b.querySelector(".gr-n").addEventListener("change", reset); b.querySelector(".gr-m").addEventListener("change", reset);
    document.addEventListener("cu-theme", draw); reset();
  };
  W.qwalk = function (el) {
    const b = head(el, "Quantum walk vs random walk on a line",
      "A walker starts at the origin. The classical random walk flips a fair coin each step and spreads diffusively (σ ∝ √t). The discrete-time quantum walk uses a Hadamard coin and moves in superposition: the paths interfere, the distribution has two peaks near ±t/√2, and it spreads ballistically (σ ∝ t). The continuous-time walk evolves with exp(−iAt) for the line's adjacency matrix A.");
    b.innerHTML = `<div class="w-row">walk <select class="qw-kind"><option value="dt">discrete-time, Hadamard coin</option><option value="ct">continuous-time</option></select>
      initial coin <select class="qw-coin"><option value="sym">(|↑⟩ + i|↓⟩)/√2 (symmetric)</option><option value="up">|↑⟩ (drifts left)</option></select>
      steps t <input type="range" class="qw-t" min="0" max="100" value="50"> <span class="qw-tv"></span> <button class="btn small ghost qw-play">▶ animate</button></div>
      <div class="qw-cv"></div><div class="qw-read w-read"></div>`;
    const L = 101, cv = canvas(b.querySelector(".qw-cv"), 640, 240), ctx = cv.ctx;
    function dtqw(t, coin) {
      const n = 2 * L + 1; let ur = new Float64Array(n), ui = new Float64Array(n), dr = new Float64Array(n), di = new Float64Array(n);
      if (coin === "sym") { ur[L] = Math.SQRT1_2; di[L] = Math.SQRT1_2; } else ur[L] = 1;
      const h = Math.SQRT1_2;
      for (let s = 0; s < t; s++) {
        const nur = new Float64Array(n), nui = new Float64Array(n), ndr = new Float64Array(n), ndi = new Float64Array(n);
        for (let x = 1; x < n - 1; x++) {
          const ar = h * (ur[x] + dr[x]), ai = h * (ui[x] + di[x]), br = h * (ur[x] - dr[x]), bi = h * (ui[x] - di[x]);
          nur[x - 1] += ar; nui[x - 1] += ai; ndr[x + 1] += br; ndi[x + 1] += bi;   // up moves left, down moves right
        }
        ur = nur; ui = nui; dr = ndr; di = ndi;
      }
      return Array.from({ length: n }, (_, x) => ur[x] ** 2 + ui[x] ** 2 + dr[x] ** 2 + di[x] ** 2);
    }
    function ctqw(t) {   // amplitudes i^x J_x(2t) on the infinite line (use t/2 in time units of steps)
      const n = 2 * L + 1, tt = t / 2, out = new Array(n).fill(0);
      // propagate with RK4 on the finite line, small steps
      let re = new Float64Array(n), im = new Float64Array(n); re[L] = 1;
      const dt = 0.02, steps = Math.round(tt / dt);
      const f = (r, i) => { const dr = new Float64Array(n), di = new Float64Array(n); for (let x = 0; x < n; x++) { const sr = (x > 0 ? r[x - 1] : 0) + (x < n - 1 ? r[x + 1] : 0), si = (x > 0 ? i[x - 1] : 0) + (x < n - 1 ? i[x + 1] : 0); dr[x] = si; di[x] = -sr; } return [dr, di]; };
      for (let s = 0; s < steps; s++) {
        const [k1r, k1i] = f(re, im), a = (v, k, c) => v.map((y, j) => y + c * k[j]);
        const [k2r, k2i] = f(a(re, k1r, dt / 2), a(im, k1i, dt / 2)), [k3r, k3i] = f(a(re, k2r, dt / 2), a(im, k2i, dt / 2)), [k4r, k4i] = f(a(re, k3r, dt), a(im, k3i, dt));
        re = re.map((y, j) => y + dt / 6 * (k1r[j] + 2 * k2r[j] + 2 * k3r[j] + k4r[j])); im = im.map((y, j) => y + dt / 6 * (k1i[j] + 2 * k2i[j] + 2 * k3i[j] + k4i[j]));
      }
      for (let x = 0; x < n; x++) out[x] = re[x] ** 2 + im[x] ** 2; return out;
    }
    function classical(t) {
      const n = 2 * L + 1; let p = new Float64Array(n); p[L] = 1;
      for (let s = 0; s < t; s++) { const q = new Float64Array(n); for (let x = 1; x < n - 1; x++) { q[x - 1] += p[x] / 2; q[x + 1] += p[x] / 2; } p = q; }
      return Array.from(p);
    }
    const sd = (p) => { let m = 0, m2 = 0; p.forEach((v, i) => { m += v * (i - L); m2 += v * (i - L) ** 2; }); return Math.sqrt(Math.max(0, m2 - m * m)); };
    let cache = {};
    function draw() {
      const t = +b.querySelector(".qw-t").value, kind = b.querySelector(".qw-kind").value, coin = b.querySelector(".qw-coin").value;
      b.querySelector(".qw-tv").textContent = t; b.querySelector(".qw-coin").disabled = kind !== "dt";
      const key = kind + coin + t; const q = cache[key] || (cache[key] = kind === "dt" ? dtqw(t, coin) : ctqw(t)); const c = classical(t);
      // classical walk lives on even/odd sites only; smooth over pairs for display
      const cs = c.map((v, i) => (i > 0 && i < c.length - 1 ? (c[i - 1] + 2 * v + c[i + 1]) / 4 : v));
      const qs = kind === "dt" ? q.map((v, i) => (i > 0 && i < q.length - 1 ? (q[i - 1] + 2 * v + q[i + 1]) / 4 : v)) : q;
      const X = ctx, W = 640, H = 240, n = 2 * L + 1, ymax = Math.max(0.02, ...qs, ...cs) * 1.1;
      X.clearRect(0, 0, W, H); X.strokeStyle = css("--muted"); X.beginPath(); X.moveTo(20, H - 22); X.lineTo(W - 10, H - 22); X.moveTo(20 + (W - 30) / 2, H - 22); X.lineTo(20 + (W - 30) / 2, 8); X.stroke();
      const px = (i) => 20 + (i / (n - 1)) * (W - 30), py = (v) => H - 22 - (v / ymax) * (H - 40);
      const line = (arr, col, wid) => { X.strokeStyle = col; X.lineWidth = wid; X.beginPath(); arr.forEach((v, i) => (i ? X.lineTo(px(i), py(v)) : X.moveTo(px(i), py(v)))); X.stroke(); X.lineWidth = 1; };
      X.fillStyle = "rgba(90,90,90,0.18)"; X.beginPath(); X.moveTo(px(0), py(0)); cs.forEach((v, i) => X.lineTo(px(i), py(v))); X.lineTo(px(n - 1), py(0)); X.fill();
      line(cs, css("--muted"), 1.5); line(qs, "#e2552e", 2);
      X.fillStyle = css("--ink"); X.font = "11px system-ui";
      [-100, -50, 0, 50, 100].forEach((x) => X.fillText(String(x), px(x + L) - 8, H - 8));
      X.fillStyle = "#e2552e"; X.fillText("quantum", W - 80, 20); X.fillStyle = css("--muted"); X.fillText("classical", W - 80, 36);
      const sq = sd(q), sc = sd(c);
      b.querySelector(".qw-read").innerHTML = `t = <b>${t}</b> · spread σ<sub>quantum</sub> = <b>${sq.toFixed(1)}</b> (${t ? (sq / t).toFixed(3) : "–"}·t) · σ<sub>classical</sub> = <b>${sc.toFixed(1)}</b> (= √t = ${Math.sqrt(t).toFixed(1)}) · ` + (kind === "dt" ? `the Hadamard walk's σ/t tends to √(1 − 1/√2) ≈ 0.541.` : `the continuous-time walk's σ/t (t in units of 2× the hopping time) tends to 1/√2 ≈ 0.707: amplitudes are Bessel functions i<sup>x</sup>J<sub>x</sub>(t).`) + ` Displayed curves average neighbouring sites (parity effect).`;
    }
    let timer = null;
    b.querySelector(".qw-play").onclick = () => { if (timer) { clearInterval(timer); timer = null; return; } const s = b.querySelector(".qw-t"); s.value = 0; timer = setInterval(() => { s.value = +s.value + 1; draw(); if (+s.value >= 100) { clearInterval(timer); timer = null; } }, 60); };
    ["qw-t", "qw-kind", "qw-coin"].forEach((c) => b.querySelector("." + c).addEventListener("input", draw));
    document.addEventListener("cu-theme", draw); draw();
  };
  W.trotter = function (el) {
    const b = head(el, "Trotterisation of a quantum quench",
      "Transverse-field Ising chain H = −J Σ Zᵢ Zᵢ₊₁ − h Σ Xᵢ, started with all spins up. The exact magnetisation ⟨Z⟩(t) (grey) is compared with first-order (Lie–Trotter) and second-order (Strang) product formulas using time step Δt. Make Δt larger and watch the product formulas drift away. Compare the two plots: the local magnetisation stays accurate long after the full state has gone wrong.");
    b.innerHTML = `<div class="w-row">spins n <select class="tr-n"><option>4</option><option>6</option><option selected>8</option></select>
      h/J <input type="range" class="tr-h" min="0.1" max="2" step="0.05" value="1.2"> <span class="tr-hv"></span>
      Δt <input type="range" class="tr-dt" min="0.02" max="0.8" step="0.01" value="0.4"> <span class="tr-dtv"></span>
      plot <select class="tr-obs"><option value="mz">magnetisation ⟨Z⟩</option><option value="fid">fidelity with the exact state</option></select></div>
      <div class="tr-cv"></div><div class="tr-read w-read"></div>`;
    const cv = canvas(b.querySelector(".tr-cv"), 640, 240), X = cv.ctx, T = 6;
    function sim(n, h, dt, order, nsteps, every = 1) {
      const N = 1 << n; let re = new Float64Array(N), im = new Float64Array(N); re[0] = 1;
      const zzPhase = (tau) => { // exp(+i J tau Σ Z Z) with J = 1
        for (let x = 0; x < N; x++) { let s = 0; for (let i = 0; i < n - 1; i++) s += (((x >> (n - 1 - i)) ^ (x >> (n - 2 - i))) & 1) ? -1 : 1;
          const a = s * tau, c = Math.cos(a), si = Math.sin(a), r = re[x], m = im[x]; re[x] = r * c - m * si; im[x] = r * si + m * c; } };
      const xRot = (tau) => { // exp(+i h tau X) on every qubit
        const c = Math.cos(h * tau), s = Math.sin(h * tau);
        for (let i = 0; i < n; i++) { const bit = 1 << (n - 1 - i);
          for (let x = 0; x < N; x++) if (!(x & bit)) { const y = x | bit, ar = re[x], ai = im[x], br = re[y], bi = im[y];
            re[x] = c * ar - s * bi; im[x] = c * ai + s * br; re[y] = c * br - s * ai; im[y] = c * bi + s * ar; } } };
      const mz = () => { let m = 0; for (let x = 0; x < N; x++) { let z = 0; for (let i = 0; i < n; i++) z += ((x >> i) & 1) ? -1 : 1; m += (re[x] ** 2 + im[x] ** 2) * z; } return m / n; };
      const out = [[0, mz()]], snaps = [[re.slice(), im.slice()]];
      for (let k = 1; k <= nsteps; k++) {
        if (order === 1) { zzPhase(dt); xRot(dt); } else { zzPhase(dt / 2); xRot(dt); zzPhase(dt / 2); }
        if (k % every === 0) { out.push([k * dt, mz()]); snaps.push([re.slice(), im.slice()]); }
      }
      return { out, snaps, re, im };
    }
    function draw() {
      const n = +b.querySelector(".tr-n").value, h = +b.querySelector(".tr-h").value, dt = +b.querySelector(".tr-dt").value;
      b.querySelector(".tr-hv").textContent = h.toFixed(2); b.querySelector(".tr-dtv").textContent = dt.toFixed(2);
      const steps = Math.round(T / dt), m = Math.ceil(dt / 0.005), ex = sim(n, h, dt / m, 2, steps * m, m), s1 = sim(n, h, dt, 1, steps), s2 = sim(n, h, dt, 2, steps);
      const obs = b.querySelector(".tr-obs").value;
      const fid = (s) => s.snaps.map((st, k) => { const [er, ei] = ex.snaps[k]; let pr = 0, pi = 0; for (let x = 0; x < er.length; x++) { pr += er[x] * st[0][x] + ei[x] * st[1][x]; pi += er[x] * st[1][x] - ei[x] * st[0][x]; } return [k * dt, 2 * (pr * pr + pi * pi) - 1]; });
      const exPts = obs === "mz" ? ex.out : ex.out.map(([t]) => [t, 1]), p1 = obs === "mz" ? s1.out : fid(s1), p2 = obs === "mz" ? s2.out : fid(s2);
      const W = 640, H = 240, px = (t) => 40 + (t / T) * (W - 60), py = (m) => 20 + (1 - m) / 2 * (H - 50);
      X.clearRect(0, 0, W, H); X.strokeStyle = css("--line"); X.beginPath(); [-1, 0, 1].forEach((m) => { X.moveTo(40, py(m)); X.lineTo(W - 20, py(m)); }); X.stroke();
      X.fillStyle = css("--ink"); X.font = "11px system-ui"; [-1, 0, 1].forEach((m) => X.fillText(obs === "mz" ? String(m) : String((m + 1) / 2), 18, py(m) + 4)); [0, 2, 4, 6].forEach((t) => X.fillText("t=" + t, px(t) - 8, H - 8));
      const line = (pts, col, w, dash) => { X.strokeStyle = col; X.lineWidth = w; X.setLineDash(dash || []); X.beginPath(); pts.forEach(([t, m], i) => (i ? X.lineTo(px(t), py(m)) : X.moveTo(px(t), py(m)))); X.stroke(); X.setLineDash([]); X.lineWidth = 1; };
      line(exPts, css("--muted"), 4); line(p1, "#e2552e", 1.8); line(p2, "#2f6fd6", 1.8, [5, 3]);
      X.fillStyle = "#e2552e"; X.fillText("1st order", W - 90, 16); X.fillStyle = "#2f6fd6"; X.fillText("2nd order", W - 90, 30); X.fillStyle = css("--muted"); X.fillText("exact", W - 90, 44);
      // state error at the last common time (steps*dt) against the exact state at that time
      const tEnd = steps * dt, exEnd = { re: ex.re, im: ex.im };
      const dist = (s) => { let d = 0; for (let x = 0; x < s.re.length; x++) d += (s.re[x] - exEnd.re[x]) ** 2 + (s.im[x] - exEnd.im[x]) ** 2; return Math.sqrt(d); };
      b.querySelector(".tr-read").innerHTML = `${steps} steps to t = ${tEnd.toFixed(2)} · state error ‖ψ<sub>Trotter</sub> − ψ<sub>exact</sub>‖: first order <b style="color:#e2552e">${dist(s1).toExponential(1)}</b>, second order <b style="color:#2f6fd6">${dist(s2).toExponential(1)}</b> · two-qubit gates (ZZ rotations): ${(n - 1) * steps} (first order) vs ${(n - 1) * (steps + 1)} (second order, merging the half steps of neighbouring steps). Halving Δt halves the first-order error but quarters the second-order error.` + (obs === "fid" ? " (Fidelity axis runs from 0 to 1.)" : "");
    }
    ["tr-n", "tr-h", "tr-dt", "tr-obs"].forEach((c) => b.querySelector("." + c).addEventListener("input", draw));
    document.addEventListener("cu-theme", draw); draw();
  };
  W.qsp = function (el) {
    const b = head(el, "Quantum signal processing: polynomials from phases",
      "A single qubit alternates the signal rotation W(x) = exp(i·arccos(x)·X) with phase rotations exp(iφₖZ). The top-left matrix element is a polynomial P(x) of degree d. With all phases zero it is the Chebyshev polynomial T_d(x). Pick a target and press Fit: gradient descent finds phases that make Re P(x) approximate it. These polynomials, applied to the eigenvalues or singular values of a block-encoded matrix, give search, Hamiltonian simulation and matrix inversion.");
    b.innerHTML = `<div class="w-row">target <select class="qs-t"><option value="cheb">Chebyshev T_d (all phases 0)</option><option value="sign" selected>sign(x) (search, phase estimation)</option><option value="thr">threshold |x| &gt; ½ (eigenvalue filter)</option><option value="cos">cos(4x) (Hamiltonian simulation)</option><option value="inv">1/(4x) for |x| ≥ ¼ (matrix inversion, κ = 4)</option></select>
      degree d <input type="range" class="qs-d" min="1" max="31" value="15"> <span class="qs-dv"></span>
      <button class="btn small qs-fit">Fit</button><button class="btn small ghost qs-zero">Zero phases</button></div>
      <div class="qs-cv"></div><div class="qs-ph w-read" style="font-family:var(--mono);font-size:12px"></div><div class="qs-read w-read"></div>`;
    const cv = canvas(b.querySelector(".qs-cv"), 640, 260), X = cv.ctx;
    const cm = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], ca = (p, q) => [p[0] + q[0], p[1] + q[1]];
    function P(ph, x) {
      const s = Math.sqrt(Math.max(0, 1 - x * x)); let a = [Math.cos(ph[0]), Math.sin(ph[0])], bb = [0, 0], c = [0, 0], d = [Math.cos(ph[0]), -Math.sin(ph[0])];
      for (let k = 1; k < ph.length; k++) {
        const is = [0, s], xx = [x, 0], na = ca(cm(a, xx), cm(bb, is)), nb = ca(cm(a, is), cm(bb, xx)), nc = ca(cm(c, xx), cm(d, is)), nd = ca(cm(c, is), cm(d, xx));
        const ep = [Math.cos(ph[k]), Math.sin(ph[k])], em = [ep[0], -ep[1]]; a = cm(na, ep); bb = cm(nb, em); c = cm(nc, ep); d = cm(nd, em);
      }
      return a;
    }
    const targets = {
      cheb: null,
      sign: (x) => (Math.abs(x) < 0.15 ? [0, 0] : [0.9 * Math.sign(x), 1]),
      thr: (x) => (Math.abs(x) > 0.6 ? [0.9, 1] : Math.abs(x) < 0.4 ? [0, 1] : [0, 0]),
      cos: (x) => [0.95 * Math.cos(4 * x), 1],
      inv: (x) => (Math.abs(x) < 0.25 ? [0, 0] : [0.9 / (4 * x), 1]),
    };
    const parity = { sign: 1, inv: 1, thr: 0, cos: 0 };
    let ph = [], running = null, iter = 0;
    function degree() {
      let d = +b.querySelector(".qs-d").value; const t = b.querySelector(".qs-t").value;
      if (t in parity && d % 2 !== parity[t]) { d += 1; if (d > 31) d -= 2; b.querySelector(".qs-d").value = d; }
      b.querySelector(".qs-dv").textContent = d; return d;
    }
    function init() { stop(); const d = degree(); ph = new Array(d + 1).fill(0); if (b.querySelector(".qs-t").value !== "cheb") { ph[0] = Math.PI / 4; ph[d] = Math.PI / 4; } iter = 0; draw(); }
    function stop() { if (running) cancelAnimationFrame(running); running = null; b.querySelector(".qs-fit").textContent = "Fit"; }
    function grid(tf) { const xs = [], fs = [], ws = []; for (let i = 0; i < 80; i++) { const x = Math.cos(PI * (i + 0.5) / 80), [f, w] = tf(x); xs.push(x); fs.push(f); ws.push(w); } return { xs, fs, ws }; }
    function fit() {
      const t = b.querySelector(".qs-t").value; if (!targets[t]) { init(); return; }
      if (running) { stop(); return; }
      b.querySelector(".qs-fit").textContent = "Stop";
      const G = grid(targets[t]), loss = (p) => G.xs.reduce((L, x, i) => L + G.ws[i] * (P(p, x)[0] - G.fs[i]) ** 2, 0) / G.xs.length;
      let m = ph.map(() => 0), v = ph.map(() => 0);
      const step = () => {
        for (let r = 0; r < 25; r++) {
          iter++; const L0 = loss(ph), g = ph.map((_, k) => { const q = ph.slice(); q[k] += 1e-6; return (loss(q) - L0) / 1e-6; });
          ph = ph.map((p, k) => { m[k] = 0.9 * m[k] + 0.1 * g[k]; v[k] = 0.999 * v[k] + 0.001 * g[k] ** 2; return p - 0.05 * (m[k] / (1 - 0.9 ** iter)) / (Math.sqrt(v[k] / (1 - 0.999 ** iter)) + 1e-9); });
        }
        draw(loss(ph)); if (iter < 2000) running = requestAnimationFrame(step); else stop();
      };
      running = requestAnimationFrame(step);
    }
    function draw(L) {
      const W = 640, H = 260, px = (x) => 40 + (x + 1) / 2 * (W - 60), py = (y) => H / 2 - y * (H / 2 - 20), t = b.querySelector(".qs-t").value, d = ph.length - 1;
      X.clearRect(0, 0, W, H); X.strokeStyle = css("--line"); X.beginPath(); [-1, 0, 1].forEach((y) => { X.moveTo(40, py(y)); X.lineTo(W - 20, py(y)); }); [-1, 0, 1].forEach((x) => { X.moveTo(px(x), 10); X.lineTo(px(x), H - 10); }); X.stroke();
      X.fillStyle = css("--ink"); X.font = "11px system-ui"; [-1, 0, 1].forEach((y) => X.fillText(String(y), 20, py(y) + 4)); X.fillText("x = −1", px(-1) - 12, H - 1); X.fillText("x = 1", px(1) - 30, H - 1);
      const tf = targets[t] || ((x) => [Math.cos(d * Math.acos(x)), 1]);
      X.fillStyle = "rgba(120,120,120,0.35)"; for (let i = 0; i <= 200; i++) { const x = -1 + i / 100, [f, w] = tf(x); if (w) X.fillRect(px(x) - 1.5, py(f) - 1.5, 3, 3); }
      const curve = (fn, col, wid, dash) => { X.strokeStyle = col; X.lineWidth = wid; X.setLineDash(dash || []); X.beginPath(); for (let i = 0; i <= 400; i++) { const x = -1 + i / 200, y = fn(x); i ? X.lineTo(px(x), py(y)) : X.moveTo(px(x), py(y)); } X.stroke(); X.setLineDash([]); X.lineWidth = 1; };
      curve((x) => P(ph, x)[1], "#9b6bd6", 1.2, [4, 3]); curve((x) => P(ph, x)[0], "#e2552e", 2.2);
      X.fillStyle = css("--card") || "#fff"; X.globalAlpha = 0.85; X.fillRect(W - 96, 8, 80, 46); X.globalAlpha = 1;
      X.fillStyle = "#e2552e"; X.fillText("Re P(x)", W - 90, 20); X.fillStyle = "#9b6bd6"; X.fillText("Im P(x)", W - 90, 34); X.fillStyle = "rgb(120,120,120)"; X.fillText("target", W - 90, 48);
      b.querySelector(".qs-ph").textContent = "φ = [" + ph.map((p) => p.toFixed(3)).join(", ") + "]";
      b.querySelector(".qs-read").innerHTML = `degree <b>${d}</b> (${d + 1} phases)` + (L !== undefined ? ` · iteration ${iter} · mean squared error <b>${L.toExponential(2)}</b>` : "") + ` · |P(x)| ≤ 1 always (it is a matrix element of a unitary), and P has the parity of d, which is why odd targets need odd degree. ` + (t === "cheb" ? "Move the degree slider: T_d oscillates d times across [−1, 1]." : "Raise the degree to sharpen the approximation; the error falls exponentially for smooth targets (cos) and more slowly for jumps (sign, threshold).");
    }
    b.querySelector(".qs-fit").onclick = fit; b.querySelector(".qs-zero").onclick = () => { stop(); ph = ph.map(() => 0); iter = 0; draw(); };
    b.querySelector(".qs-t").addEventListener("change", init); b.querySelector(".qs-d").addEventListener("input", init);
    document.addEventListener("cu-theme", () => draw()); init();
  };
  W.mixed = function (el) {
    const b = head(el, "Mixed states inside the Bloch ball",
      "Pure states sit on the surface of the Bloch ball; mixed states sit inside, with Bloch vector r and ρ = (I + r·σ)/2. Mode 1: mix two pure states and see that many different ensembles give the same point (the same ρ). Mode 2: a qubit that is entangled with another qubit is described by its reduced density matrix, which is mixed: the more entanglement, the shorter its Bloch vector.");
    b.innerHTML = `<div class="w-row">mode <select class="mx-mode"><option value="ens">1 · mixture of two pure states</option><option value="ent">2 · one half of an entangled pair</option></select></div>
      <div class="w-grid2"><canvas class="bloch-canvas" width="300" height="300" style="width:300px;height:300px"></canvas><div>
      <div class="mx-ens"><div class="w-row">state A θ <input type="range" class="mx-t1" min="0" max="3.1416" step="0.01" value="0.6"> φ <input type="range" class="mx-p1" min="0" max="6.2832" step="0.01" value="0"></div>
        <div class="w-row">state B θ <input type="range" class="mx-t2" min="0" max="3.1416" step="0.01" value="2.2"> φ <input type="range" class="mx-p2" min="0" max="6.2832" step="0.01" value="1.8"></div>
        <div class="w-row">weight p of A <input type="range" class="mx-w" min="0" max="1" step="0.01" value="0.5"> <span class="mx-wv"></span></div></div>
      <div class="mx-ent" style="display:none"><div class="w-row">cos θ |0⟩|0⟩ + sin θ |1⟩(cos α|0⟩ + sin α|1⟩)</div>
        <div class="w-row">θ <input type="range" class="mx-th" min="0" max="1.5708" step="0.01" value="0.785"> α <input type="range" class="mx-al" min="0" max="1.5708" step="0.01" value="1.5708"></div></div>
      <div class="mx-read w-read"></div></div></div>`;
    const V = window.QBloch.view(b.querySelector("canvas"));
    const g = (c) => +b.querySelector(c).value, vec = (t, p) => [Math.sin(t) * Math.cos(p), Math.sin(t) * Math.sin(p), Math.cos(t)];
    const H2 = (q) => (q <= 0 || q >= 1 ? 0 : -q * Math.log2(q) - (1 - q) * Math.log2(1 - q));
    const fmt = (v) => "(" + v.map((x) => x.toFixed(2)).join(", ") + ")", nrm = (v) => Math.hypot(...v);
    function rhoText(r) { const a = (1 + r[2]) / 2, re = r[0] / 2, im = -r[1] / 2; return `ρ = [[${a.toFixed(3)}, ${re.toFixed(3)}${im >= 0 ? "+" : "−"}${Math.abs(im).toFixed(3)}i], [${re.toFixed(3)}${im >= 0 ? "−" : "+"}${Math.abs(im).toFixed(3)}i, ${(1 - a).toFixed(3)}]]`; }
    function draw() {
      const mode = b.querySelector(".mx-mode").value;
      b.querySelector(".mx-ens").style.display = mode === "ens" ? "" : "none"; b.querySelector(".mx-ent").style.display = mode === "ent" ? "" : "none";
      let r, extra = "";
      if (mode === "ens") {
        const r1 = vec(g(".mx-t1"), g(".mx-p1")), r2 = vec(g(".mx-t2"), g(".mx-p2")), p = g(".mx-w"); b.querySelector(".mx-wv").textContent = p.toFixed(2);
        r = r1.map((x, i) => p * x + (1 - p) * r2[i]); const L = nrm(r), u = L > 1e-9 ? r.map((x) => x / L) : [0, 0, 1];
        V.set([{ v: r1, color: "#f0a58f" }, { v: r2, color: "#9cc3f0" }, { v: r, color: "#e2552e" }, { v: u, color: "#2aa36b" }, { v: u.map((x) => -x), color: "#8fcfae" }]);
        extra = `Light red and light blue: the two pure states being mixed. Red: the mixture's Bloch vector r = p r<sub>A</sub> + (1 − p) r<sub>B</sub>. Green: the <b>eigen-ensemble</b> of the same ρ, namely ±r̂ with weights ${((1 + L) / 2).toFixed(3)} and ${((1 - L) / 2).toFixed(3)}. Both ensembles are physically indistinguishable.`;
      } else {
        const th = g(".mx-th"), al = g(".mx-al");
        r = [Math.sin(2 * th) * Math.cos(al), 0, Math.cos(2 * th)];
        // qubit B: c|0>|0> + s|1>(ca|0>+sa|1>) -> rhoB = c^2|0><0| + s^2|v><v|
        const c2 = Math.cos(th) ** 2, s2 = 1 - c2, rv = [Math.sin(2 * al), 0, Math.cos(2 * al)], rB = rv.map((x, i) => c2 * [0, 0, 1][i] + s2 * x);
        V.set([{ v: r, color: "#e2552e" }, { v: rB, color: "#2f7de1" }]);
        const lam = (1 + nrm(r)) / 2;
        extra = `Red: qubit A's reduced state, r<sub>A</sub> = ${fmt(r)}. Blue: qubit B's, r<sub>B</sub> = ${fmt(rB)}. Both have the same length ${nrm(r).toFixed(3)} (the Schmidt coefficients are shared), so the entanglement entropy is the same from either side: <b>S = ${H2(lam).toFixed(3)} ebit</b>. At θ = π/4 and α = π/2 the pair is a Bell state and both vectors shrink to the centre.`;
      }
      const L = nrm(r), lam = (1 + L) / 2;
      b.querySelector(".mx-read").innerHTML = `|r| = <b>${L.toFixed(3)}</b> · purity Tr ρ² = (1 + |r|²)/2 = <b>${((1 + L * L) / 2).toFixed(3)}</b> · von Neumann entropy S(ρ) = <b>${H2(lam).toFixed(3)}</b> bit · eigenvalues ${lam.toFixed(3)}, ${(1 - lam).toFixed(3)}<br><span style="font-family:var(--mono);font-size:12px">${rhoText(r)}</span><br>${extra}`;
    }
    b.querySelectorAll("input,select").forEach((x) => x.addEventListener("input", draw));
    document.addEventListener("cu-theme", draw); draw();
  };
  W.channelball = function (el) {
    const b = head(el, "What noise does to the Bloch ball",
      "Every single-qubit channel maps the Bloch ball to an ellipsoid inside it: r → M r + c. The red curves are the images of the three great circles. Choose a channel, set its strength, and apply it repeatedly to watch states flow to the channel's fixed point.");
    b.innerHTML = `<div class="w-grid2"><canvas class="bloch-canvas" width="300" height="300" style="width:300px;height:300px"></canvas><div>
      <div class="w-row">channel <select class="cb-ch"><option value="dep">depolarizing</option><option value="bit">bit flip (X)</option><option value="phase">phase flip (Z)</option><option value="ad" selected>amplitude damping (T₁)</option><option value="pd">phase damping (T₂)</option><option value="rot">coherent over-rotation Rx(ε)</option></select></div>
      <div class="w-row">strength p <input type="range" class="cb-p" min="0" max="1" step="0.01" value="0.3"> <span class="cb-pv"></span></div>
      <div class="w-row">input state θ <input type="range" class="cb-t" min="0" max="3.1416" step="0.01" value="1.2"> φ <input type="range" class="cb-f" min="0" max="6.2832" step="0.01" value="0.8"></div>
      <div class="w-row">apply the channel <b class="cb-nv">1</b> time(s) <button class="btn small cb-more">apply again</button><button class="btn small ghost cb-reset">reset</button></div>
      <div class="cb-read w-read"></div></div></div>`;
    const V = window.QBloch.view(b.querySelector("canvas"));
    let n = 1;
    function affine(ch, p) { // M (3x3), c
      const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      switch (ch) {
        case "dep": return [I3.map((r) => r.map((x) => x * (1 - p))), [0, 0, 0]];
        case "bit": return [[[1, 0, 0], [0, 1 - 2 * p, 0], [0, 0, 1 - 2 * p]], [0, 0, 0]];
        case "phase": return [[[1 - 2 * p, 0, 0], [0, 1 - 2 * p, 0], [0, 0, 1]], [0, 0, 0]];
        case "ad": { const s = Math.sqrt(1 - p); return [[[s, 0, 0], [0, s, 0], [0, 0, 1 - p]], [0, 0, p]]; }
        case "pd": { const s = Math.sqrt(1 - p); return [[[s, 0, 0], [0, s, 0], [0, 0, 1]], [0, 0, 0]]; }
        case "rot": { const e = p * Math.PI / 4, c = Math.cos(e), s = Math.sin(e); return [[[1, 0, 0], [0, c, -s], [0, s, c]], [0, 0, 0]]; }
      }
    }
    const ap = ([M, c], r) => M.map((row, i) => row[0] * r[0] + row[1] * r[1] + row[2] * r[2] + c[i]);
    function draw() {
      const ch = b.querySelector(".cb-ch").value, p = +b.querySelector(".cb-p").value; b.querySelector(".cb-pv").textContent = ch === "rot" ? `ε = ${(p * 45).toFixed(1)}°` : p.toFixed(2);
      b.querySelector(".cb-nv").textContent = n;
      const A = affine(ch, p), apn = (r) => { for (let k = 0; k < n; k++) r = ap(A, r); return r; };
      const trail = [];
      const circ = (f) => { for (let k = 0; k <= 72; k++) trail.push(apn(f((k / 72) * 2 * PI))); trail.push(null); };
      circ((t) => [Math.cos(t), Math.sin(t), 0]); circ((t) => [Math.cos(t), 0, Math.sin(t)]); circ((t) => [0, Math.cos(t), Math.sin(t)]);
      const th = +b.querySelector(".cb-t").value, ph = +b.querySelector(".cb-f").value, r0 = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)], r1 = apn(r0);
      V.set([{ v: r0, color: "#9cc3f0" }, { v: r1, color: "#2f7de1" }], trail);
      const L = Math.hypot(...r1), F = (1 + r0[0] * r1[0] + r0[1] * r1[1] + r0[2] * r1[2]) / 2;
      const fixed = { dep: "the centre (maximally mixed state)", bit: "the x axis (any mixture of |+⟩ and |−⟩)", phase: "the z axis (diagonal states)", ad: "the north pole |0⟩ (the ground state)", pd: "the z axis", rot: "the x axis (it is a unitary rotation, so nothing shrinks)" }[ch];
      b.querySelector(".cb-read").innerHTML = `input (light blue) r = (${r0.map((x) => x.toFixed(2)).join(", ")}) → output (blue) (${r1.map((x) => x.toFixed(2)).join(", ")}) · purity ${((1 + L * L) / 2).toFixed(3)} · fidelity with the input <b>${F.toFixed(4)}</b><br>Fixed points: ${fixed}. ` + (ch === "rot" ? "A coherent error keeps states pure but rotates them; errors from repeated applications add up in <i>amplitude</i> (the angle grows as nε), so the infidelity grows as n², not n." : ch === "ad" ? "Amplitude damping is not unital: it moves the centre of the ball towards |0⟩ (energy relaxation)." : "This channel is unital: the maximally mixed state stays at the centre.");
    }
    b.querySelector(".cb-more").onclick = () => { n++; draw(); }; b.querySelector(".cb-reset").onclick = () => { n = 1; draw(); };
    b.querySelectorAll("input,select").forEach((x) => x.addEventListener("input", () => { if (x.classList.contains("cb-ch")) n = 1; draw(); }));
    document.addEventListener("cu-theme", draw); draw();
  };
  W.stabcode = function (el) {
    const b = head(el, "Stabilizer code playground",
      "Click a data qubit to cycle its error I → X → Z → Y. The stabilizers that anticommute with the error flip to −1: that is the syndrome, all that error correction gets to see. A minimum-weight lookup decoder picks a correction. If correction × error is a stabilizer, the logical state is untouched; if it is a logical operator, the code has failed silently.");
    const CODES = {
      rep3: { name: "3-qubit bit-flip code [[3,1,1]] (corrects one X)", n: 3, S: ["ZZI", "IZZ"], LX: "XXX", LZ: "ZII" },
      five: { name: "five-qubit code [[5,1,3]]", n: 5, S: ["XZZXI", "IXZZX", "XIXZZ", "ZXIXZ"], LX: "XXXXX", LZ: "ZZZZZ" },
      steane: { name: "Steane code [[7,1,3]]", n: 7, S: ["IIIXXXX", "IXXIIXX", "XIXIXIX", "IIIZZZZ", "IZZIIZZ", "ZIZIZIZ"], LX: "XXXXXXX", LZ: "ZZZZZZZ" },
      shor: { name: "Shor code [[9,1,3]]", n: 9, S: ["ZZIIIIIII", "IZZIIIIII", "IIIZZIIII", "IIIIZZIII", "IIIIIIZZI", "IIIIIIIZZ", "XXXXXXIII", "IIIXXXXXX"], LX: "ZZZZZZZZZ", LZ: "XXXXXXXXX" },
    };
    b.innerHTML = `<div class="w-row">code <select class="sc-code">${Object.entries(CODES).map(([k, c]) => `<option value="${k}"${k === "steane" ? " selected" : ""}>${c.name}</option>`).join("")}</select>
      <button class="btn small ghost sc-clr">clear errors</button><button class="btn small ghost sc-rnd">random weight-2 error</button></div>
      <div class="sc-q" style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0"></div><div class="sc-tab"></div><div class="sc-read w-read"></div>`;
    const toV = (str) => { const n = str.length, v = new Uint8Array(2 * n); [...str].forEach((c, i) => { if (c === "X" || c === "Y") v[i] = 1; if (c === "Z" || c === "Y") v[n + i] = 1; }); return v; };
    const toS = (v) => { const n = v.length / 2; let s = ""; for (let i = 0; i < n; i++) s += v[i] ? (v[n + i] ? "Y" : "X") : v[n + i] ? "Z" : "I"; return s; };
    const sp = (a, b2) => { const n = a.length / 2; let t = 0; for (let i = 0; i < n; i++) t ^= (a[i] & b2[n + i]) ^ (a[n + i] & b2[i]); return t; };
    const mulv = (a, b2) => a.map((x, i) => x ^ b2[i]);
    function inSpan(rows, v) { // GF(2) membership
      const M = rows.map((r) => Array.from(r)), x = Array.from(v), m = x.length; let r = 0; const piv = [];
      for (let c = 0; c < m && r < M.length; c++) { let k = M.findIndex((row, i) => i >= r && row[c]); if (k < 0) continue; [M[r], M[k]] = [M[k], M[r]];
        for (let i = 0; i < M.length; i++) if (i !== r && M[i][c]) M[i] = M[i].map((y, j) => y ^ M[r][j]); piv.push(c); r++; }
      piv.forEach((c, i) => { if (x[c]) for (let j = 0; j < m; j++) x[j] ^= M[i][j]; });
      return x.every((y) => !y);
    }
    let code, err, table;
    function buildTable() { // minimum-weight Pauli per syndrome, enumerating weights 0..n
      table = new Map(); const n = code.n, S = code.S.map(toV);
      const rec = (start, w, cur) => {
        if (w === 0) { const v = toV(cur.join("")); const syn = S.map((s) => sp(s, v)).join(""); if (!table.has(syn)) table.set(syn, cur.join("")); return; }
        for (let i = start; i < n; i++) for (const p of "XYZ") { const c2 = cur.slice(); c2[i] = p; rec(i + 1, w - 1, c2); }
      };
      for (let w = 0; w <= Math.min(n, 3) && table.size < 2 ** S.length; w++) rec(0, w, new Array(n).fill("I"));
    }
    function reset() { code = CODES[b.querySelector(".sc-code").value]; err = new Array(code.n).fill("I"); buildTable(); draw(); }
    function draw() {
      const n = code.n, E = toV(err.join("")), S = code.S.map(toV), syn = S.map((s) => sp(s, E)), key = syn.join("");
      const corr = table.get(key) || "?".repeat(n);
      const qd = b.querySelector(".sc-q"); qd.innerHTML = "";
      err.forEach((e, i) => { const d = document.createElement("button"); d.className = "btn small" + (e === "I" ? " ghost" : ""); d.style.minWidth = "46px"; d.innerHTML = `q${i}<br><b>${e}</b>`;
        d.onclick = () => { err[i] = { I: "X", X: "Z", Z: "Y", Y: "I" }[e]; draw(); }; qd.appendChild(d); });
      b.querySelector(".sc-tab").innerHTML = `<table class="w-table" style="font-family:var(--mono);display:table;width:auto"><tr><th>stabilizer</th><th>outcome</th></tr>` +
        code.S.map((s, i) => `<tr><td>${s}</td><td style="color:${syn[i] ? "#e2552e" : "inherit"}"><b>${syn[i] ? "−1" : "+1"}</b></td></tr>`).join("") + `</table>`;
      let verdict = "";
      if (corr.includes("?")) verdict = "This syndrome is not in the decoder's table (no correction of weight ≤ 3 produces it).";
      else {
        const R = mulv(toV(corr), E), lx = toV(code.LX), lz = toV(code.LZ);
        if (inSpan(S, R)) verdict = `<b style="color:#2aa36b">Success.</b> Correction ${corr} × error ${err.join("")} = ${toS(R)}, which is ${R.every((x) => !x) ? "the identity" : "a stabilizer: it acts trivially on every code state (degeneracy)"}.`;
        else { const fx = sp(R, lz), fz = sp(R, lx); verdict = `<b style="color:#e2552e">Logical error.</b> Correction ${corr} × error ${err.join("")} = ${toS(R)} commutes with every stabilizer but is not one of them: it acts on the encoded qubit as logical ${fx && fz ? "Y" : fx ? "X" : "Z"}. The decoder guessed the lower-weight explanation, and the true error was too heavy for this code's distance.`; }
      }
      const w = err.filter((e) => e !== "I").length;
      b.querySelector(".sc-read").innerHTML = `error ${err.join("")} (weight ${w}) · syndrome <b>${key}</b> · decoder's correction <b>${corr}</b><br>${verdict}`;
    }
    b.querySelector(".sc-code").addEventListener("change", reset);
    b.querySelector(".sc-clr").onclick = () => { err = err.map(() => "I"); draw(); };
    b.querySelector(".sc-rnd").onclick = () => { err = err.map(() => "I"); const i = Math.floor(Math.random() * code.n); let j; do j = Math.floor(Math.random() * code.n); while (j === i); err[i] = "XYZ"[Math.floor(Math.random() * 3)]; err[j] = "XYZ"[Math.floor(Math.random() * 3)]; draw(); };
    reset();
  };
  W.surface = function (el) {
    const b = head(el, "The rotated surface code with a matching decoder",
      "Data qubits sit on the vertices; blue squares measure Z⊗Z⊗Z⊗Z (they detect X errors), orange squares measure X⊗X⊗X⊗X (they detect Z errors), and half-discs on the boundary are weight-2 checks. Click qubits to place errors. Lit-up checks are the syndrome (defects). The decoder pairs defects with each other or with a boundary along shortest paths (minimum-weight matching), and flips the qubits on those paths (dashed rings). A logical error happens when the error and correction together form a chain from one boundary to the opposite one.");
    b.innerHTML = `<div class="w-row">distance d <select class="sf-d"><option>3</option><option selected>5</option><option>7</option></select>
      place <select class="sf-e"><option value="X">X errors</option><option value="Z">Z errors</option></select>
      <button class="btn small sf-dec">decode</button><button class="btn small ghost sf-clr">clear</button><button class="btn small ghost sf-rnd">random errors at p</button>
      p <input type="range" class="sf-p" min="0.01" max="0.2" step="0.005" value="0.06"> <span class="sf-pv"></span></div>
      <div class="sf-svg"></div><div class="sf-read w-read"></div>
      <div class="w-row"><button class="btn small sf-mc">Monte Carlo: 1000 trials of bit-flip noise at p for d = 3, 5, 7</button></div><div class="sf-mcout w-read"></div>`;
    let d, faces, G = {}, errX, errZ, corr = null;
    function buildCode(d) {
      const F = [];
      for (let i = 0; i <= d; i++) for (let j = 0; j <= d; j++) {
        const type = (i + j) % 2 === 0 ? "Z" : "X", bulk = i >= 1 && i <= d - 1 && j >= 1 && j <= d - 1;
        const tb = (i === 0 || i === d) && j >= 1 && j <= d - 1 && type === "X", lr = (j === 0 || j === d) && i >= 1 && i <= d - 1 && type === "Z";
        if (!(bulk || tb || lr)) continue;
        const qs = []; for (const [r, c] of [[i - 1, j - 1], [i - 1, j], [i, j - 1], [i, j]]) if (r >= 0 && r < d && c >= 0 && c < d) qs.push(r * d + c);
        F.push({ i, j, type, qs });
      }
      return F;
    }
    function graph(type) {
      const ids = faces.map((f, k) => (f.type === type ? k : -1)).filter((k) => k >= 0), idx = new Map(ids.map((k, n) => [k, n])), B = ids.length, adj = Array.from({ length: B + 1 }, () => []);
      for (let q = 0; q < d * d; q++) { const fs = ids.filter((k) => faces[k].qs.includes(q)).map((k) => idx.get(k));
        if (fs.length === 2) { adj[fs[0]].push([fs[1], q]); adj[fs[1]].push([fs[0], q]); } else if (fs.length === 1) { adj[fs[0]].push([B, q]); adj[B].push([fs[0], q]); } }
      return { ids, B, adj };
    }
    function bfs(g, s) { const n = g.adj.length, dist = new Array(n).fill(Infinity), par = new Array(n).fill(null); dist[s] = 0; const Q = [s];
      for (let h = 0; h < Q.length; h++) { const u = Q[h]; if (u === g.B && u !== s) continue; for (const [v, q] of g.adj[u]) if (dist[v] === Infinity) { dist[v] = dist[u] + 1; par[v] = [u, q]; Q.push(v); } } return { dist, par }; }
    function decode(g, defects) {
      const k = defects.length; if (!k) return [];
      const T = defects.map((s0) => bfs(g, s0)); let pairs = [];
      if (k <= 18) { const memo = new Map();
        const f = (mask) => { if (!mask) return [0, []]; if (memo.has(mask)) return memo.get(mask); let i = 0; while (!((mask >> i) & 1)) i++;
          const m1 = mask & ~(1 << i), r0 = f(m1); let best = [T[i].dist[g.B] + r0[0], [[i, -1], ...r0[1]]];
          for (let j = i + 1; j < k; j++) if ((mask >> j) & 1) { const r = f(m1 & ~(1 << j)), c = T[i].dist[defects[j]] + r[0]; if (c < best[0]) best = [c, [[i, j], ...r[1]]]; }
          memo.set(mask, best); return best; };
        pairs = f((1 << k) - 1)[1];
      } else { const left = new Set(defects.map((_, i) => i)); // greedy fallback
        while (left.size) { let bi = -1, bj = -1, bc = Infinity; for (const i of left) { if (T[i].dist[g.B] < bc) { bc = T[i].dist[g.B]; bi = i; bj = -1; } for (const j of left) if (j > i && T[i].dist[defects[j]] < bc) { bc = T[i].dist[defects[j]]; bi = i; bj = j; } }
          pairs.push([bi, bj]); left.delete(bi); if (bj >= 0) left.delete(bj); } }
      const flips = new Map();
      for (const [i, j] of pairs) { let v = j < 0 ? g.B : defects[j]; while (v !== defects[i]) { const [u, q] = T[i].par[v]; flips.set(q, (flips.get(q) || 0) ^ 1); v = u; } }
      return [...flips].filter(([, v]) => v).map(([q]) => q);
    }
    const defectsOf = (g, err) => g.ids.map((k, n) => (faces[k].qs.reduce((a, q) => a ^ err[q], 0) ? n : -1)).filter((n) => n >= 0);
    function reset() { d = +b.querySelector(".sf-d").value; faces = buildCode(d); G.Z = graph("Z"); G.X = graph("X"); errX = new Uint8Array(d * d); errZ = new Uint8Array(d * d); corr = null; draw(); }
    function draw() {
      const S = 52, O = 40, W = O * 2 + S * (d - 1), cx = (c) => O + c * S, cy = (r) => O + r * S;
      const synX = new Set(defectsOf(G.Z, errX).map((n) => G.Z.ids[n])), synZ = new Set(defectsOf(G.X, errZ).map((n) => G.X.ids[n]));
      let svg = `<svg viewBox="0 0 ${W} ${W}" style="width:100%;max-width:${Math.min(520, W * 1.2)}px">`;
      faces.forEach((f, k) => {
        const lit = f.type === "Z" ? synX.has(k) : synZ.has(k), base = f.type === "Z" ? "47,125,225" : "226,140,46", fill = `rgba(${base},${lit ? 0.9 : 0.18})`, stroke = `rgb(${base})`;
        const x0 = cx(f.j - 1), y0 = cy(f.i - 1);
        if (f.qs.length === 4) svg += `<rect x="${x0}" y="${y0}" width="${S}" height="${S}" fill="${fill}" stroke="${stroke}" stroke-width="${lit ? 2.5 : 0.6}"/>`;
        else { // half disc on the boundary
          let path; const r = S / 2;
          if (f.i === 0) path = `M ${cx(f.j - 1)} ${cy(0)} A ${r} ${r} 0 0 1 ${cx(f.j)} ${cy(0)} Z`;
          else if (f.i === d) path = `M ${cx(f.j - 1)} ${cy(d - 1)} A ${r} ${r} 0 0 0 ${cx(f.j)} ${cy(d - 1)} Z`;
          else if (f.j === 0) path = `M ${cx(0)} ${cy(f.i - 1)} A ${r} ${r} 0 0 0 ${cx(0)} ${cy(f.i)} Z`;
          else path = `M ${cx(d - 1)} ${cy(f.i - 1)} A ${r} ${r} 0 0 1 ${cx(d - 1)} ${cy(f.i)} Z`;
          svg += `<path d="${path}" fill="${fill}" stroke="${stroke}" stroke-width="${lit ? 2.5 : 0.6}"/>`;
        }
      });
      const cset = corr ? { X: new Set(corr.X), Z: new Set(corr.Z) } : { X: new Set(), Z: new Set() };
      for (let r = 0; r < d; r++) for (let c = 0; c < d; c++) {
        const q = r * d + c, e = errX[q] && errZ[q] ? "Y" : errX[q] ? "X" : errZ[q] ? "Z" : "";
        svg += `<g class="sf-q" data-q="${q}" style="cursor:pointer"><circle cx="${cx(c)}" cy="${cy(r)}" r="13" fill="${e ? "#e2552e" : "var(--card)"}" stroke="var(--ink)" stroke-width="1.2"/>` +
          (cset.X.has(q) || cset.Z.has(q) ? `<circle cx="${cx(c)}" cy="${cy(r)}" r="18" fill="none" stroke="#2aa36b" stroke-width="2.5" stroke-dasharray="4 3"/>` : "") +
          `<text x="${cx(c)}" y="${cy(r) + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="${e ? "#fff" : "var(--muted)"}">${e}</text></g>`;
      }
      svg += `</svg>`; const host = b.querySelector(".sf-svg"); host.innerHTML = svg;
      host.querySelectorAll(".sf-q").forEach((g) => g.addEventListener("click", () => { const q = +g.dataset.q; (b.querySelector(".sf-e").value === "X" ? errX : errZ)[q] ^= 1; corr = null; draw(); }));
      let msg = `${synX.size} Z-check defects, ${synZ.size} X-check defects.`;
      if (corr) {
        const rX = errX.slice(), rZ = errZ.slice(); corr.X.forEach((q) => (rX[q] ^= 1)); corr.Z.forEach((q) => (rZ[q] ^= 1));
        let pX = 0, pZ = 0; for (let c = 0; c < d; c++) pX ^= rX[c]; for (let r = 0; r < d; r++) pZ ^= rZ[r * d];
        msg += ` Correction: X on ${corr.X.length} qubit(s), Z on ${corr.Z.length} qubit(s). ` + (pX || pZ ? `<b style="color:#e2552e">Logical ${pX && pZ ? "Y" : pX ? "X" : "Z"} error</b>: error × correction ${pX ? "runs from the top boundary to the bottom (logical X̄)" : ""}${pX && pZ ? " and " : ""}${pZ ? "runs from the left boundary to the right (logical Z̄)" : ""}.` : `<b style="color:#2aa36b">Success</b>: error × correction is a product of stabilizers (closed loops or nothing).`);
      } else msg += " Press decode.";
      b.querySelector(".sf-read").innerHTML = msg + ` The code uses ${d * d} data qubits and ${d * d - 1} checks, and corrects any ${Math.floor((d - 1) / 2)} error(s).`;
    }
    b.querySelector(".sf-dec").onclick = () => { corr = { X: decode(G.Z, defectsOf(G.Z, errX)), Z: decode(G.X, defectsOf(G.X, errZ)) }; draw(); };
    b.querySelector(".sf-clr").onclick = () => { errX.fill(0); errZ.fill(0); corr = null; draw(); };
    const pv = () => { const p = +b.querySelector(".sf-p").value; b.querySelector(".sf-pv").textContent = p.toFixed(3); return p; };
    b.querySelector(".sf-p").addEventListener("input", pv); pv();
    b.querySelector(".sf-rnd").onclick = () => { const p = pv(); for (let q = 0; q < d * d; q++) { const r = Math.random(); errX[q] = r < p / 3 || (r >= (2 * p) / 3 && r < p) ? 1 : 0; errZ[q] = r >= p / 3 && r < p ? 1 : 0; } corr = null; draw(); };
    b.querySelector(".sf-mc").onclick = () => {
      const p = pv(), out = b.querySelector(".sf-mcout"); out.textContent = "running…";
      setTimeout(() => {
        const saved = [d, faces, G.Z]; const rows = [];
        for (const dd of [3, 5, 7]) { d = dd; faces = buildCode(d); const g = graph("Z"); let fail = 0; const N = 1000;
          for (let t = 0; t < N; t++) { const e = new Uint8Array(d * d); for (let q = 0; q < d * d; q++) e[q] = Math.random() < p ? 1 : 0;
            for (const q of decode(g, defectsOf(g, e))) e[q] ^= 1; let par = 0; for (let c = 0; c < d; c++) par ^= e[c]; fail += par; }
          rows.push(`d = ${dd}: logical error rate <b>${(fail / N).toFixed(3)}</b> ± ${Math.sqrt((fail / N) * (1 - fail / N) / N).toFixed(3)}`); }
        [d, faces, G.Z] = saved;
        out.innerHTML = `bit-flip noise p = ${p.toFixed(3)} · ` + rows.join(" · ") + `<br>Below the threshold (about 10 % for this noise model and decoder) larger codes do better; above it, they do worse.`;
      }, 30);
    };
    b.querySelector(".sf-d").addEventListener("change", reset); reset();
  };
  W.zne = function (el) {
    const b = head(el, "Zero-noise extrapolation: trading variance for bias",
      "A noisy expectation value decays as the noise grows. Measure it at amplified noise levels (scale factors λ obtained by gate folding), fit a curve, and extrapolate to λ = 0. Each point has shot noise. Watch the trade-off: more scale factors and higher-order fits remove more bias, but amplify the statistical error.");
    b.innerHTML = `<div class="w-row">noise per circuit γ <input type="range" class="zn-g" min="0.02" max="0.8" step="0.01" value="0.25"> <span class="zn-gv"></span>
      shots per point <select class="zn-n"><option>1000</option><option selected>10000</option><option>100000</option></select>
      scale factors <select class="zn-s"><option value="1,3">1, 3</option><option value="1,3,5" selected>1, 3, 5</option><option value="1,2,3,4,5">1, 2, 3, 4, 5</option><option value="1,3,5,7,9">1, 3, 5, 7, 9</option></select>
      fit <select class="zn-f"><option value="lin">linear</option><option value="rich" selected>Richardson (polynomial through all points)</option><option value="exp">exponential</option></select>
      <button class="btn small zn-go">new experiment</button></div><div class="zn-cv"></div><div class="zn-read w-read"></div>`;
    const cv = canvas(b.querySelector(".zn-cv"), 640, 250), X = cv.ctx, E0 = 0.8;
    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * PI * v); };
    const trueE = (lam, g) => E0 * Math.exp(-g * lam) * (1 - 0.15 * (1 - Math.exp(-g * lam)));   // not exactly exponential
    function estimate(sc, ys, fit) {
      if (fit === "rich") return sc.reduce((acc, si, i) => acc + ys[i] * sc.reduce((pr, sj, j) => (j === i ? pr : pr * (0 - sj) / (si - sj)), 1), 0);
      if (fit === "lin") { const m = sc.length, mx = sc.reduce((a, x) => a + x, 0) / m, my = ys.reduce((a, x) => a + x, 0) / m; const sl = sc.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / sc.reduce((a, x) => a + (x - mx) ** 2, 0); return my - sl * mx; }
      const ok = ys.every((y) => y > 0); if (!ok) return NaN; const ls = ys.map(Math.log); return Math.exp(estimate(sc, ls, "lin"));
    }
    let data = null;
    function experiment() {
      const g = +b.querySelector(".zn-g").value, N = +b.querySelector(".zn-n").value, sc = b.querySelector(".zn-s").value.split(",").map(Number), fit = b.querySelector(".zn-f").value;
      const sample = () => sc.map((l) => { const e = trueE(l, g); return e + gauss() * Math.sqrt(Math.max(1e-9, 1 - e * e) / N); });
      const ys = sample(), est = estimate(sc, ys, fit);
      const boots = []; for (let k = 0; k < 400; k++) boots.push(estimate(sc, sample(), fit));
      const mean = boots.reduce((a, x) => a + x, 0) / boots.length, sd = Math.sqrt(boots.reduce((a, x) => a + (x - mean) ** 2, 0) / boots.length);
      data = { g, N, sc, fit, ys, est, mean, sd };
      draw();
    }
    function draw() {
      if (!data) return; const { g, N, sc, fit, ys, est, mean, sd } = data, W = 640, H = 250, lmax = Math.max(...sc) + 0.5;
      const px = (l) => 50 + (l / lmax) * (W - 80), py = (e) => H - 30 - (e / 1) * (H - 50);
      X.clearRect(0, 0, W, H); X.strokeStyle = css("--line"); X.beginPath(); X.moveTo(50, py(0)); X.lineTo(W - 20, py(0)); X.moveTo(px(0), 10); X.lineTo(px(0), H - 30); X.stroke();
      X.fillStyle = css("--ink"); X.font = "11px system-ui"; [0, 0.5, 1].forEach((e) => X.fillText(e.toFixed(1), 20, py(e) + 4)); for (let l = 0; l <= Math.floor(lmax); l++) X.fillText("λ=" + l, px(l) - 10, H - 12);
      X.strokeStyle = css("--muted"); X.setLineDash([4, 3]); X.beginPath(); for (let i = 0; i <= 100; i++) { const l = (i / 100) * lmax; i ? X.lineTo(px(l), py(trueE(l, g))) : X.moveTo(px(l), py(trueE(l, g))); } X.stroke(); X.setLineDash([]);
      // fitted curve through data
      X.strokeStyle = "#2f7de1"; X.lineWidth = 2; X.beginPath(); for (let i = 0; i <= 100; i++) { const l = (i / 100) * lmax;
        let y; if (fit === "rich") y = sc.reduce((acc, si, a) => acc + ys[a] * sc.reduce((pr, sj, j) => (j === a ? pr : pr * (l - sj) / (si - sj)), 1), 0);
        else if (fit === "lin") { const e0 = estimate(sc, ys, "lin"), e1 = estimate(sc.map((x) => x - 1), ys, "lin"); y = e0 + (e1 - e0) * l; }
        else { const ls = ys.map(Math.log), a0 = estimate(sc, ls, "lin"), a1 = estimate(sc.map((x) => x - 1), ls, "lin"); y = Math.exp(a0 + (a1 - a0) * l); }
        i ? X.lineTo(px(l), py(y)) : X.moveTo(px(l), py(y)); } X.stroke(); X.lineWidth = 1;
      ys.forEach((y, i) => { X.fillStyle = "#e2552e"; X.beginPath(); X.arc(px(sc[i]), py(y), 4, 0, 2 * PI); X.fill(); });
      X.fillStyle = "#2aa36b"; X.beginPath(); X.arc(px(0), py(est), 5, 0, 2 * PI); X.fill();
      X.strokeStyle = "#2aa36b"; X.beginPath(); X.moveTo(px(0), py(mean - sd)); X.lineTo(px(0), py(mean + sd)); X.stroke();
      X.fillStyle = css("--muted"); X.fillText("ideal value " + E0, px(0) + 8, py(E0) - 6);
      const raw = ys[0], sraw = Math.sqrt((1 - raw * raw) / N);
      b.querySelector(".zn-gv").textContent = g.toFixed(2);
      b.querySelector(".zn-read").innerHTML = `ideal ⟨O⟩ = <b>${E0}</b> · unmitigated (λ = 1) <b>${raw.toFixed(3)}</b> ± ${sraw.toFixed(3)} (bias ${(raw - E0).toFixed(3)}) · mitigated <b style="color:#2aa36b">${est.toFixed(3)}</b>; over 400 repeated experiments: mean ${mean.toFixed(3)} (bias ${(mean - E0).toFixed(3)}), spread ± ${sd.toFixed(3)} = <b>${(sd / sraw).toFixed(1)}×</b> the unmitigated statistical error. To match the unmitigated error bar you would need ≈ ${Math.round((sd / sraw) ** 2)}× more shots.`;
    }
    ["zn-g", "zn-n", "zn-s", "zn-f"].forEach((c) => b.querySelector("." + c).addEventListener("input", experiment)); b.querySelector(".zn-go").onclick = experiment;
    document.addEventListener("cu-theme", draw); experiment();
  };
  W.vqe = function (el) {
    const b = head(el, "VQE for the hydrogen molecule",
      "Two-qubit H₂ Hamiltonian (STO-3G basis, bond length 0.735 Å, after symmetry reduction): H = g₀II + g₁(IZ − ZI) + g₂ZZ + g₃XX. The ansatz R_y(θ) on q₀, X on q₁, CNOT gives cos(θ/2)|01⟩ + sin(θ/2)|10⟩. The optimiser estimates the energy and its gradient (parameter-shift rule) from a finite number of shots per Pauli term, and steps downhill. The green band is chemical accuracy (±1.6 mHa).");
    b.innerHTML = `<div class="w-row">optimiser <select class="vq-opt"><option value="gd">gradient descent (parameter shift)</option><option value="spsa">SPSA</option></select>
      shots per term <select class="vq-n"><option value="100">100</option><option value="1000" selected>1 000</option><option value="10000">10 000</option><option value="0">exact (∞)</option></select>
      learning rate <input type="range" class="vq-lr" min="0.05" max="1.5" step="0.05" value="0.6"> <span class="vq-lrv"></span>
      <button class="btn small vq-go">▶ optimise</button><button class="btn small ghost vq-rs">reset θ</button></div>
      <div class="w-grid2"><div class="vq-cv"></div><div class="vq-cv2"></div></div><div class="vq-read w-read"></div>`;
    const g0 = -1.052373245772859, g1 = 0.39793742484318045, g2 = -0.01128010425623538, g3 = 0.18093119978423156, Enuc = 0.7199689944489797;
    // <IZ> = -cos θ, <ZI> = cos θ, <ZZ> = -1, <XX> = sin θ
    const terms = (t) => [[g1, -Math.cos(t)], [-g1, Math.cos(t)], [g2, -1], [g3, Math.sin(t)]];
    const Ex = (t) => g0 + terms(t).reduce((a, [c, v]) => a + c * v, 0), Emin = g0 + g2 * -1 - Math.hypot(2 * g1, g3);
    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * PI * v); };
    const Est = (t) => { const N = +b.querySelector(".vq-n").value; return g0 + terms(t).reduce((a, [c, v]) => { if (!N || Math.abs(v) === 1) return a + c * v; const k = (() => { let s = 0; const p = (1 + v) / 2; if (N > 2000) return Math.max(-1, Math.min(1, v + gauss() * Math.sqrt((1 - v * v) / N))); for (let i = 0; i < N; i++) s += Math.random() < p ? 1 : -1; return s / N; })(); return a + c * k; }, 0); };
    const c1 = canvas(b.querySelector(".vq-cv"), 330, 230), c2 = canvas(b.querySelector(".vq-cv2"), 300, 230);
    let theta = 2.4, hist = [], timer = null, it = 0;
    function draw() {
      const X = c1.ctx, W = 330, H = 230, px = (t) => 30 + ((t + PI) / (2 * PI)) * (W - 40), Elo = -1.9, Ehi = -0.2, py = (e) => 10 + ((Ehi - e) / (Ehi - Elo)) * (H - 40);
      X.clearRect(0, 0, W, H); X.fillStyle = "rgba(42,163,107,0.18)"; X.fillRect(30, py(Emin + 0.0016), W - 40, Math.max(1, py(Emin - 0.0016) - py(Emin + 0.0016)));
      X.strokeStyle = css("--muted"); X.beginPath(); for (let i = 0; i <= 200; i++) { const t = -PI + (2 * PI * i) / 200; i ? X.lineTo(px(t), py(Ex(t))) : X.moveTo(px(t), py(Ex(t))); } X.stroke();
      X.fillStyle = css("--ink"); X.font = "11px system-ui"; X.fillText("θ = −π", 22, H - 10); X.fillText("θ = π", W - 40, H - 10); X.fillText("E(θ) (Ha)", 34, 20);
      hist.forEach(([t, e], i) => { X.fillStyle = i === hist.length - 1 ? "#e2552e" : "rgba(226,85,46,0.35)"; X.beginPath(); X.arc(px(((t + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI), py(e), i === hist.length - 1 ? 5 : 3, 0, 2 * PI); X.fill(); });
      const Y = c2.ctx; Y.clearRect(0, 0, 300, 230); const n = Math.max(10, hist.length), qx = (i) => 30 + (i / n) * 255, qy = (e) => 10 + Math.min(1, Math.max(0, Math.log10(Math.max(1e-5, e - Emin)) + 5) / 5) * 0; // placeholder
      const ly = (e) => { const d = Math.max(1e-5, Math.abs(e - Emin)); return 10 + (1 - (Math.log10(d) + 5) / 5) * 190; };
      Y.strokeStyle = css("--line"); Y.beginPath(); [1, 1e-1, 1e-2, 1e-3, 1e-4].forEach((d) => { Y.moveTo(30, ly(Emin + d)); Y.lineTo(290, ly(Emin + d)); }); Y.stroke();
      Y.fillStyle = css("--ink"); Y.font = "10px system-ui"; ["1", "0.1", "0.01", "1e-3", "1e-4"].forEach((t, i) => Y.fillText(t, 2, ly(Emin + 10 ** -i) + 3)); Y.fillText("|E − E₀| vs iteration", 120, 12);
      Y.strokeStyle = "rgba(42,163,107,0.8)"; Y.setLineDash([4, 3]); Y.beginPath(); Y.moveTo(30, ly(Emin + 0.0016)); Y.lineTo(290, ly(Emin + 0.0016)); Y.stroke(); Y.setLineDash([]);
      Y.strokeStyle = "#e2552e"; Y.beginPath(); hist.forEach(([t], i) => { const e = Ex(t); i ? Y.lineTo(qx(i), ly(e)) : Y.moveTo(qx(i), ly(e)); }); Y.stroke();
      const e = Ex(theta), N = +b.querySelector(".vq-n").value;
      b.querySelector(".vq-lrv").textContent = (+b.querySelector(".vq-lr").value).toFixed(2);
      b.querySelector(".vq-read").innerHTML = `iteration ${it} · θ = <b>${theta.toFixed(4)}</b> · exact energy at θ: <b>${e.toFixed(5)}</b> Ha (electronic) → total ${(e + Enuc).toFixed(5)} Ha · ground state ${Emin.toFixed(5)} Ha (total ${(Emin + Enuc).toFixed(5)}) · error <b>${((e - Emin) * 1000).toFixed(2)} mHa</b> ${e - Emin < 0.0016 ? "✓ within chemical accuracy" : ""}<br>Each energy estimate measures 3 Pauli terms${N ? ` with ${N} shots each; its statistical error is about ${(1000 * Math.sqrt((g1 * g1 + g1 * g1 + g3 * g3) / N)).toFixed(1)} mHa` : " exactly"}. The optimiser can find good parameters with few shots (near the minimum, the energy error is quadratic in the parameter error), but <i>reporting</i> the energy to chemical accuracy needs the statistical error below 1.6 mHa.`;
    }
    function step() {
      const opt = b.querySelector(".vq-opt").value, lr = +b.querySelector(".vq-lr").value; it++;
      if (opt === "gd") { const g = (Est(theta + PI / 2) - Est(theta - PI / 2)) / 2; theta -= lr * g; }
      else { const ck = 0.2 / Math.pow(it, 0.101), ak = lr / Math.pow(it, 0.602), dlt = Math.random() < 0.5 ? -1 : 1; const g = (Est(theta + ck * dlt) - Est(theta - ck * dlt)) / (2 * ck * dlt); theta -= ak * g; }
      hist.push([theta, Est(theta)]); draw(); if (it >= 60) stop();
    }
    function stop() { clearInterval(timer); timer = null; b.querySelector(".vq-go").textContent = "▶ optimise"; }
    b.querySelector(".vq-go").onclick = () => { if (timer) { stop(); return; } b.querySelector(".vq-go").textContent = "■ stop"; if (it >= 60) { it = 0; hist = [[theta, Ex(theta)]]; } timer = setInterval(step, 120); };
    b.querySelector(".vq-rs").onclick = () => { stop(); theta = 2.4; it = 0; hist = [[theta, Ex(theta)]]; draw(); };
    b.querySelectorAll("select,input").forEach((x) => x.addEventListener("input", draw));
    hist = [[theta, Ex(theta)]]; document.addEventListener("cu-theme", draw); draw();
  };
  W.qaoa = function (el) {
    const b = head(el, "QAOA landscape for MaxCut",
      "Pick a graph. The heat map shows the expected cut ⟨C⟩ of the depth-1 QAOA state exp(−iβB) exp(−iγC)|+⟩ⁿ over the angles (γ, β); brighter is better. Click anywhere on the map to choose angles and see the distribution of cut values you would sample.");
    const GRAPHS = {
      ring6: { name: "ring of 6 (bipartite)", n: 6, e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
      cube: { name: "cube graph, 8 nodes (3-regular, bipartite)", n: 8, e: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]] },
      prism: { name: "triangular prism, 6 nodes (3-regular, with triangles)", n: 6, e: [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]] },
      petersen: { name: "Petersen graph, 10 nodes (3-regular)", n: 10, e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [1, 6], [2, 7], [3, 8], [4, 9], [5, 7], [7, 9], [9, 6], [6, 8], [8, 5]] },
      k5: { name: "complete graph K5", n: 5, e: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]] },
    };
    b.innerHTML = `<div class="w-row">graph <select class="qa-g">${Object.entries(GRAPHS).map(([k, g]) => `<option value="${k}"${k === "prism" ? " selected" : ""}>${g.name}</option>`).join("")}</select></div>
      <div class="w-grid2"><div class="qa-hm" style="cursor:crosshair"></div><div><div class="qa-gr"></div><div class="qa-hist"></div></div></div><div class="qa-read w-read"></div>`;
    const R = 48, cv = canvas(b.querySelector(".qa-hm"), 300, 300), X = cv.ctx;
    let G, cost, cmax, grid, sel = null;
    function stateP1(g, bt) {
      const n = G.n, N = 1 << n; let re = new Float64Array(N), im = new Float64Array(N); const a = 1 / Math.sqrt(N);
      for (let z = 0; z < N; z++) { re[z] = a * Math.cos(-g * cost[z]); im[z] = a * Math.sin(-g * cost[z]); }
      const c = Math.cos(bt), s = Math.sin(bt);   // exp(-i beta X) = c I - i s X
      for (let q = 0; q < n; q++) { const bit = 1 << q; for (let z = 0; z < N; z++) if (!(z & bit)) { const y = z | bit, ar = re[z], ai = im[z], br = re[y], bi = im[y];
        re[z] = c * ar + s * bi; im[z] = c * ai - s * br; re[y] = c * br + s * ai; im[y] = c * bi - s * ar; } }
      return Array.from(re, (r, i) => r * r + im[i] * im[i]);
    }
    function reset() {
      G = GRAPHS[b.querySelector(".qa-g").value]; const N = 1 << G.n; cost = new Float64Array(N);
      for (let z = 0; z < N; z++) cost[z] = G.e.reduce((acc, [i, j]) => acc + (((z >> i) ^ (z >> j)) & 1), 0);
      cmax = Math.max(...cost); grid = [];
      for (let i = 0; i < R; i++) { grid.push([]); for (let j = 0; j < R; j++) { const g = (i + 0.5) / R * PI, bt = (j + 0.5) / R * (PI / 2); const P = stateP1(g, bt); grid[i].push(P.reduce((a, p, z) => a + p * cost[z], 0)); } }
      let best = [0, 0, -1]; grid.forEach((row, i) => row.forEach((v, j) => { if (v > best[2]) best = [i, j, v]; }));
      sel = [(best[0] + 0.5) / R * PI, (best[1] + 0.5) / R * (PI / 2)]; draw();
    }
    function draw() {
      const W = 300, cell = W / R, lo = Math.min(...grid.flat()), hi = Math.max(...grid.flat());
      for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) { const t = (grid[i][j] - lo) / (hi - lo || 1); X.fillStyle = `hsl(${250 - 200 * t}, 70%, ${20 + 50 * t}%)`; X.fillRect(i * cell, W - (j + 1) * cell, cell + 0.5, cell + 0.5); }
      X.strokeStyle = "#fff"; X.lineWidth = 2; X.beginPath(); X.arc((sel[0] / PI) * W, W - (sel[1] / (PI / 2)) * W, 7, 0, 2 * PI); X.stroke(); X.lineWidth = 1;
      X.fillStyle = "#fff"; X.font = "11px system-ui"; X.fillText("γ →  (0 … π)", 8, W - 8); X.save(); X.translate(14, W - 30); X.rotate(-PI / 2); X.fillText("β →  (0 … π/2)", 0, 0); X.restore();
      // graph drawing
      const n = G.n, pos = Array.from({ length: n }, (_, k) => [90 + 70 * Math.cos((2 * PI * k) / n - PI / 2), 80 + 70 * Math.sin((2 * PI * k) / n - PI / 2)]);
      const P = stateP1(sel[0], sel[1]); let zbest = 0; P.forEach((p, z) => { if (cost[z] === cmax && p > P[zbest] * (cost[zbest] === cmax ? 1 : 0)) zbest = z; });
      let svg = `<svg viewBox="0 0 180 160" style="width:180px">`;
      G.e.forEach(([i, j]) => { const cut = ((zbest >> i) ^ (zbest >> j)) & 1; svg += `<line x1="${pos[i][0]}" y1="${pos[i][1]}" x2="${pos[j][0]}" y2="${pos[j][1]}" stroke="${cut ? "#e2552e" : "var(--muted)"}" stroke-width="${cut ? 2.5 : 1}" ${cut ? "" : 'stroke-dasharray="3 3"'}/>`; });
      pos.forEach(([x, y], k) => { svg += `<circle cx="${x}" cy="${y}" r="9" fill="${(zbest >> k) & 1 ? "#2f7de1" : "var(--card)"}" stroke="var(--ink)"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="9" fill="${(zbest >> k) & 1 ? "#fff" : "var(--ink)"}">${k}</text>`; });
      b.querySelector(".qa-gr").innerHTML = svg + `</svg><div class="small muted">a maximum cut (red edges are cut)</div>`;
      const dist = new Array(cmax + 1).fill(0); P.forEach((p, z) => (dist[cost[z]] += p));
      b.querySelector(".qa-hist").innerHTML = bars(dist, dist.map((_, k) => String(k)), { max: Math.max(...dist) });
      const exp = P.reduce((a, p, z) => a + p * cost[z], 0), rnd = G.e.length / 2;
      b.querySelector(".qa-read").innerHTML = `γ = ${sel[0].toFixed(3)}, β = ${sel[1].toFixed(3)} · ⟨C⟩ = <b>${exp.toFixed(3)}</b> of max cut <b>${cmax}</b> · approximation ratio <b>${(exp / cmax).toFixed(3)}</b> (random guessing: ${(rnd / cmax).toFixed(3)}) · probability of sampling a maximum cut: <b>${(100 * dist[cmax]).toFixed(1)} %</b>. The histogram shows the probability of each cut value. Depth p = 1 can't reach the optimum on most graphs; deeper circuits can.`;
    }
    b.querySelector(".qa-hm").addEventListener("click", (ev) => { const r = ev.currentTarget.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = 1 - (ev.clientY - r.top) / r.height; sel = [x * PI, y * (PI / 2)]; draw(); });
    b.querySelector(".qa-g").addEventListener("change", reset); document.addEventListener("cu-theme", draw); reset();
  };
  W.reupload = function (el) {
    const b = head(el, "Data re-uploading: a one-qubit model is a Fourier series",
      "The model f(x) = ⟨Z⟩ after W(θ_L) R_x(x) … W(θ_1) R_x(x) W(θ_0)|0⟩ encodes the input L times. Each encoding can add frequency ±1, so f(x) is a Fourier series with frequencies up to L, and no more. Choose a target, the number of encodings L, and train: with too few encodings the model physically cannot represent the higher harmonics.");
    b.innerHTML = `<div class="w-row">target <select class="ru-t"><option value="s1">sin(x)</option><option value="s2" selected>0.5 sin(x) + 0.4 cos(2x)</option><option value="s3">0.6 sin(3x)</option><option value="sq">square wave</option></select>
      encodings L <select class="ru-l"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option></select>
      <button class="btn small ru-go">▶ train</button><button class="btn small ghost ru-rs">new random start</button></div>
      <div class="w-grid2"><div class="ru-cv"></div><div class="ru-sp"></div></div><div class="ru-read w-read"></div>`;
    const cv = canvas(b.querySelector(".ru-cv"), 360, 230), X = cv.ctx;
    const T = { s1: (x) => Math.sin(x), s2: (x) => 0.5 * Math.sin(x) + 0.4 * Math.cos(2 * x), s3: (x) => 0.6 * Math.sin(3 * x), sq: (x) => 0.8 * Math.sign(Math.sin(x)) };
    const xs = Array.from({ length: 48 }, (_, i) => -PI + (2 * PI * (i + 0.5)) / 48);
    const mul = (A, B) => [[cad(cmu(A[0][0], B[0][0]), cmu(A[0][1], B[1][0])), cad(cmu(A[0][0], B[0][1]), cmu(A[0][1], B[1][1]))], [cad(cmu(A[1][0], B[0][0]), cmu(A[1][1], B[1][0])), cad(cmu(A[1][0], B[0][1]), cmu(A[1][1], B[1][1]))]];
    function cmu(a, c) { return [a[0] * c[0] - a[1] * c[1], a[0] * c[1] + a[1] * c[0]]; } function cad(a, c) { return [a[0] + c[0], a[1] + c[1]]; }
    const rz = (t) => [[[Math.cos(t / 2), -Math.sin(t / 2)], [0, 0]], [[0, 0], [Math.cos(t / 2), Math.sin(t / 2)]]], ry = (t) => [[[Math.cos(t / 2), 0], [-Math.sin(t / 2), 0]], [[Math.sin(t / 2), 0], [Math.cos(t / 2), 0]]];
    const rx = (t) => [[[Math.cos(t / 2), 0], [0, -Math.sin(t / 2)]], [[0, -Math.sin(t / 2)], [Math.cos(t / 2), 0]]];
    const Wg = (a, bb, c) => mul(rz(c), mul(ry(bb), rz(a)));
    function f(x, th, L) { let U = Wg(th[0], th[1], th[2]); for (let l = 1; l <= L; l++) U = mul(Wg(th[3 * l], th[3 * l + 1], th[3 * l + 2]), mul(rx(x), U));
      const a = U[0][0], c = U[1][0]; return a[0] ** 2 + a[1] ** 2 - c[0] ** 2 - c[1] ** 2; }
    let th = [], L = 2, timer = null, it = 0;
    const loss = (p) => xs.reduce((a, x) => a + (f(x, p, L) - T[b.querySelector(".ru-t").value](x)) ** 2, 0) / xs.length;
    function init() { stop(); L = +b.querySelector(".ru-l").value; th = Array.from({ length: 3 * (L + 1) }, () => (Math.random() - 0.5) * 2 * PI); it = 0; draw(); }
    let m = [], v = [];
    function train() { if (timer) { stop(); return; } b.querySelector(".ru-go").textContent = "■ stop"; m = th.map(() => 0); v = th.map(() => 0);
      timer = setInterval(() => { for (let r = 0; r < 15; r++) { it++; const L0 = loss(th), g = th.map((_, k) => { const q = th.slice(); q[k] += 1e-5; return (loss(q) - L0) / 1e-5; });
        th = th.map((p, k) => { m[k] = 0.9 * m[k] + 0.1 * g[k]; v[k] = 0.999 * v[k] + 0.001 * g[k] ** 2; return p - 0.05 * (m[k] / (1 - 0.9 ** it)) / (Math.sqrt(v[k] / (1 - 0.999 ** it)) + 1e-9); }); }
        draw(); if (it > 1500) stop(); }, 30); }
    function stop() { clearInterval(timer); timer = null; b.querySelector(".ru-go").textContent = "▶ train"; }
    function draw() {
      const W = 360, H = 230, px = (x) => 20 + ((x + PI) / (2 * PI)) * (W - 30), py = (y) => H / 2 - y * (H / 2 - 15), tf = T[b.querySelector(".ru-t").value];
      X.clearRect(0, 0, W, H); X.strokeStyle = css("--line"); X.beginPath(); X.moveTo(20, H / 2); X.lineTo(W - 10, H / 2); X.stroke();
      X.fillStyle = css("--muted"); xs.forEach((x) => { X.beginPath(); X.arc(px(x), py(tf(x)), 2.5, 0, 2 * PI); X.fill(); });
      X.strokeStyle = "#e2552e"; X.lineWidth = 2; X.beginPath(); for (let i = 0; i <= 200; i++) { const x = -PI + (2 * PI * i) / 200, y = f(x, th, L); i ? X.lineTo(px(x), py(y)) : X.moveTo(px(x), py(y)); } X.stroke(); X.lineWidth = 1;
      X.fillStyle = css("--ink"); X.font = "11px system-ui"; X.fillText("x = −π", 14, H - 4); X.fillText("x = π", W - 34, H - 4);
      // Fourier magnitudes of the model (frequencies 0..6)
      const M = 64, amps = []; for (let k = 0; k <= 6; k++) { let re = 0, im = 0; for (let j = 0; j < M; j++) { const x = -PI + (2 * PI * j) / M, y = f(x, th, L); re += y * Math.cos(k * x); im += y * Math.sin(k * x); } amps.push(Math.hypot(re, im) / M * (k ? 2 : 1)); }
      b.querySelector(".ru-sp").innerHTML = bars(amps, amps.map((_, k) => "ω=" + k), { max: Math.max(0.5, ...amps), fmt: (v) => v.toFixed(2) }) + `<div class="small muted">|Fourier coefficient| of the model, by frequency</div>`;
      b.querySelector(".ru-read").innerHTML = `L = ${L} encodings · ${3 * (L + 1)} trainable angles · iteration ${it} · mean squared error <b>${loss(th).toExponential(2)}</b> · model frequencies above ω = ${L} are exactly zero (look at the spectrum), whatever the parameters. A square wave needs infinitely many harmonics, so no finite L fits it perfectly.`;
    }
    b.querySelector(".ru-go").onclick = train; b.querySelector(".ru-rs").onclick = init;
    b.querySelector(".ru-l").addEventListener("change", init); b.querySelector(".ru-t").addEventListener("change", () => { it = 0; draw(); });
    document.addEventListener("cu-theme", draw); init();
  };
  W.fermionmap = function (el) {
    const b = head(el, "Fermions to qubits: Jordan–Wigner, parity and Bravyi–Kitaev",
      "Choose a fermionic operator on n modes and an encoding. The widget builds it in second quantisation and prints its Pauli decomposition. Each encoding stores a different linear function of the occupation numbers in the qubits (the matrix β below, over GF(2)), which trades the locality of occupation numbers against the locality of parities. Watch the Pauli weights: Jordan–Wigner strings grow linearly with the distance between modes, Bravyi–Kitaev strings only logarithmically.");
    b.innerHTML = `<div class="w-row">modes n <select class="fm-n">${[2, 3, 4, 5, 6, 7, 8].map((k) => `<option${k === 8 ? " selected" : ""}>${k}</option>`).join("")}</select>
      encoding <select class="fm-e"><option value="jw">Jordan–Wigner</option><option value="par">parity</option><option value="bk">Bravyi–Kitaev (Fenwick tree)</option></select>
      operator <select class="fm-o"><option value="a">a_i</option><option value="n">n_i = a†_i a_i</option><option value="hop" selected>hopping a†_i a_j + a†_j a_i</option><option value="nn">n_i n_j</option></select>
      i <select class="fm-i"></select> j <select class="fm-j"></select></div>
      <div class="w-grid2"><div class="fm-out" style="font-family:var(--mono);font-size:13px"></div><div class="fm-mat"></div></div><div class="fm-read w-read"></div>`;
    // Pauli algebra: term = {x: Uint8Array, z: Uint8Array} representing X^x Z^z (per site), with complex coefficient
    const key = (x, z) => Array.from(x).join("") + "|" + Array.from(z).join("");
    function add(map, x, z, c) { const k = key(x, z); const o = map.get(k); if (o) { o.c = [o.c[0] + c[0], o.c[1] + c[1]]; } else map.set(k, { x, z, c }); }
    const cm = (a, c) => [a[0] * c[0] - a[1] * c[1], a[0] * c[1] + a[1] * c[0]];
    function mul(A, B) { const out = new Map();
      for (const p of A.values()) for (const q of B.values()) { let sgn = 0; for (let k = 0; k < p.x.length; k++) sgn ^= p.z[k] & q.x[k];   // Z^z1 X^x2 = (-1)^{z1.x2} X^x2 Z^z1
        const x = p.x.map((v, k) => v ^ q.x[k]), z = p.z.map((v, k) => v ^ q.z[k]); let c = cm(p.c, q.c); if (sgn) c = [-c[0], -c[1]]; add(out, x, z, c); }
      return out; }
    const sum = (A, B, s = 1) => { const out = new Map(); for (const p of A.values()) add(out, p.x, p.z, p.c); for (const q of B.values()) add(out, q.x, q.z, [s * q.c[0], s * q.c[1]]); return out; };
    function dagger(A) { // (c X^x Z^z)^† = c* Z^z X^x = c* (-1)^{x.z} X^x Z^z
      const out = new Map(); for (const p of A.values()) { let s = 0; for (let k = 0; k < p.x.length; k++) s ^= p.x[k] & p.z[k]; let c = [p.c[0], -p.c[1]]; if (s) c = [-c[0], -c[1]]; add(out, p.x, p.z, c); } return out; }
    function beta(n, enc) { const B = Array.from({ length: n }, () => new Uint8Array(n));
      for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) B[i][k] = enc === "jw" ? (i === k ? 1 : 0) : enc === "par" ? (k <= i ? 1 : 0) : (k >= (i & (i + 1)) && k <= i ? 1 : 0);
      return B; }
    function solveRow(B, target) { // find r with r·B = target over GF(2) (rows combination)
      const n = B.length; const M = B.map((row, i) => { const e = new Uint8Array(n); e[i] = 1; return [Array.from(row), Array.from(e)]; });
      // Gaussian elimination on columns of B^T: we want sum_i r_i B[i] = target
      const A = M.map(([row, e]) => row.concat(e)); let r = 0; const piv = [];
      for (let c = 0; c < n && r < n; c++) { const k = A.findIndex((row, i) => i >= r && row[c]); if (k < 0) continue; [A[r], A[k]] = [A[k], A[r]]; for (let i = 0; i < n; i++) if (i !== r && A[i][c]) A[i] = A[i].map((v, j) => v ^ A[r][j]); piv.push(c); r++; }
      const res = new Uint8Array(n); piv.forEach((c, i) => { if (target[c]) for (let j = 0; j < n; j++) res[j] ^= A[i][n + j]; }); return res;
    }
    function annihilate(j, n, enc) {
      const B = beta(n, enc), col = new Uint8Array(n); for (let i = 0; i < n; i++) col[i] = B[i][j];
      const par = new Uint8Array(n); for (let k = 0; k < j; k++) par[k] = 1; const ej = new Uint8Array(n); ej[j] = 1;
      const P = solveRow(B, par), F = solveRow(B, ej), zero = new Uint8Array(n);
      // a_j = X_col · Z_P · (1 - Z_F)/2   (Z's act first)
      const XP = new Map(); add(XP, col, zero, [1, 0]); const ZP = new Map(); add(ZP, zero, P, [1, 0]);
      const proj = new Map(); add(proj, zero, zero, [0.5, 0]); add(proj, zero, F, [-0.5, 0]);
      return mul(mul(XP, ZP), proj);
    }
    function fmt(A) {
      const terms = [...A.values()].filter((p) => Math.hypot(...p.c) > 1e-12).map((p) => {
        let w = 0, lab = ""; for (let k = 0; k < p.x.length; k++) { const l = p.x[k] ? (p.z[k] ? "Y" : "X") : p.z[k] ? "Z" : "I"; lab += l; if (p.x[k] && p.z[k]) w++; }
        let c = p.c; for (let k = 0; k < w; k++) c = cm(c, [0, -1]);   // X Z = -iY
        return { lab, c, wt: [...lab].filter((ch) => ch !== "I").length };
      }).sort((a, b2) => a.lab < b2.lab ? -1 : 1);
      const cs = (c) => { const r = Math.abs(c[0]) < 1e-12 ? 0 : c[0], i = Math.abs(c[1]) < 1e-12 ? 0 : c[1]; if (!i) return (r >= 0 ? "+" : "−") + Math.abs(r).toFixed(3); if (!r) return (i >= 0 ? "+" : "−") + Math.abs(i).toFixed(3) + "i"; return `+(${r.toFixed(3)}${i >= 0 ? "+" : "−"}${Math.abs(i).toFixed(3)}i)`; };
      return { html: terms.map((t) => `<div>${cs(t.c)} · ${t.lab.split("").map((ch) => ch === "I" ? `<span style="opacity:.35">I</span>` : `<b style="color:${{ X: "#e2552e", Y: "#2aa36b", Z: "#2f7de1" }[ch]}">${ch}</b>`).join("")}</div>`).join(""), maxw: Math.max(0, ...terms.map((t) => t.wt)), nt: terms.length };
    }
    function opts() { const n = +b.querySelector(".fm-n").value; ["fm-i", "fm-j"].forEach((c, k) => { const s2 = b.querySelector("." + c), cur = s2.value === "" ? NaN : +s2.value; s2.innerHTML = Array.from({ length: n }, (_, i) => `<option${i === (isNaN(cur) || cur >= n ? (k ? n - 1 : 0) : cur) ? " selected" : ""}>${i}</option>`).join(""); }); }
    function draw() {
      const n = +b.querySelector(".fm-n").value, enc = b.querySelector(".fm-e").value, o = b.querySelector(".fm-o").value, i = +b.querySelector(".fm-i").value, j = +b.querySelector(".fm-j").value;
      b.querySelector(".fm-j").disabled = o === "a" || o === "n";
      const ai = annihilate(i, n, enc), aj = annihilate(j, n, enc), ni = mul(dagger(ai), ai), nj = mul(dagger(aj), aj);
      let A, name;
      if (o === "a") { A = ai; name = `a<sub>${i}</sub>`; } else if (o === "n") { A = ni; name = `n<sub>${i}</sub>`; }
      else if (o === "hop") { A = sum(mul(dagger(ai), aj), mul(dagger(aj), ai)); name = `a†<sub>${i}</sub>a<sub>${j}</sub> + a†<sub>${j}</sub>a<sub>${i}</sub>`; }
      else { A = mul(ni, nj); name = `n<sub>${i}</sub>n<sub>${j}</sub>`; }
      const f = fmt(A);
      b.querySelector(".fm-out").innerHTML = `<div class="small muted" style="font-family:var(--sans)">${name} = (qubit 0 on the left)</div>` + (f.html || "0");
      const B = beta(n, enc);
      b.querySelector(".fm-mat").innerHTML = `<div class="small muted">β: qubit q stores the parity of the modes marked in row q</div><table class="w-table" style="font-family:var(--mono);display:table;width:auto">` + B.map((row, q) => `<tr><td>q${q}</td>${Array.from(row).map((v) => `<td style="color:${v ? "var(--ink)" : "var(--line)"}">${v}</td>`).join("")}</tr>`).join("") + `</table>`;
      // worst-case hopping weight across all pairs for this encoding
      let worst = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { const ap = annihilate(p, n, enc), aq = annihilate(q, n, enc); worst = Math.max(worst, fmt(sum(mul(dagger(ap), aq), mul(dagger(aq), ap))).maxw); }
      b.querySelector(".fm-read").innerHTML = `${f.nt} Pauli term(s), largest weight <b>${f.maxw}</b> · worst hopping term over all pairs of modes in this encoding: weight <b>${worst}</b> (n = ${n}). Jordan–Wigner: up to n; Bravyi–Kitaev: O(log n).`;
    }
    b.querySelector(".fm-n").addEventListener("change", () => { opts(); draw(); }); ["fm-e", "fm-o", "fm-i", "fm-j"].forEach((c) => b.querySelector("." + c).addEventListener("change", draw));
    opts(); draw();
  };
  W.qpechem = function (el) {
    const b = head(el, "Phase estimation of the H₂ ground-state energy",
      "Phase estimation with t ancilla qubits applied to U = exp(−iHτ), starting from a trial state. The outcome histogram has a peak at each eigenvalue, weighted by the trial state's overlap with that eigenstate. With the Hartree–Fock state (overlap 0.988 with the ground state) almost every run returns the ground energy; a poorer trial state wastes runs on excited states. More ancillas sharpen the peaks.");
    b.innerHTML = `<div class="w-row">ancilla qubits t <select class="qc-t"><option>4</option><option>5</option><option selected>6</option><option>7</option><option>8</option></select>
      ground-state weight of the trial state |c₀|² <input type="range" class="qc-w" min="0.05" max="1" step="0.0001" value="0.9876"> <span class="qc-wv"></span>
      <button class="btn small ghost qc-hf">Hartree–Fock</button></div><div class="qc-cv"></div><div class="qc-read w-read"></div>`;
    const g0 = -1.052373245772859, g1 = 0.39793742484318045, g2 = -0.01128010425623538, g3 = 0.18093119978423156, Enuc = 0.7199689944489797;
    const r = Math.hypot(2 * g1, g3), E = [g0 - g2 - r, g0 + g2 - g3, g0 + g2 + g3, g0 - g2 + r];   // ground, block-A pair, excited of block B
    const Emin = -2, Emax = 0, tau = (2 * PI) / (Emax - Emin);   // map [Emin, Emax) onto one phase period
    const cv = canvas(b.querySelector(".qc-cv"), 640, 230), X = cv.ctx;
    function draw() {
      const t = +b.querySelector(".qc-t").value, w0 = +b.querySelector(".qc-w").value, M = 1 << t; b.querySelector(".qc-wv").textContent = w0.toFixed(4);
      // HF (|01>) lives in block B: weights on E[0] and E[3] only; extra weight goes to E[3]
      const wts = [w0, 0, 0, 1 - w0], probs = new Array(M).fill(0);
      E.forEach((e, k) => { if (!wts[k]) return; const phi = (((Emax - e) * tau) / (2 * PI)) % 1;   // e^{-iEτ}: phase −Eτ ≡ (Emax − E)τ mod 2π up to a global shift
        for (let m = 0; m < M; m++) { const d = phi - m / M; let re = 0, im = 0; for (let j = 0; j < M; j++) { re += Math.cos(2 * PI * j * d); im += Math.sin(2 * PI * j * d); } probs[m] += wts[k] * (re * re + im * im) / (M * M); } });
      const energy = (m) => Emax - (m / M) * (Emax - Emin);
      const W = 640, H = 230, px = (e) => 30 + ((e - Emin) / (Emax - Emin)) * (W - 50), pmax = Math.max(...probs);
      X.clearRect(0, 0, W, H); X.strokeStyle = css("--line"); X.beginPath(); X.moveTo(30, H - 30); X.lineTo(W - 20, H - 30); X.stroke();
      const bw = Math.max(1, (W - 50) / M - 1);
      probs.forEach((p, m) => { const e = energy(m); X.fillStyle = "#2f7de1"; X.fillRect(px(e) - bw / 2, H - 30 - (p / pmax) * (H - 60), bw, (p / pmax) * (H - 60)); });
      E.forEach((e, k) => { X.strokeStyle = k === 0 ? "#2aa36b" : "rgba(226,85,46,0.6)"; X.setLineDash([4, 3]); X.beginPath(); X.moveTo(px(e), 15); X.lineTo(px(e), H - 30); X.stroke(); X.setLineDash([]);
        X.fillStyle = css("--ink"); X.font = "10px system-ui"; X.fillText(`E${k} = ${e.toFixed(3)}`, px(e) + 3, 14 + 12 * k); });
      X.fillStyle = css("--ink"); X.font = "11px system-ui"; [-2, -1.5, -1, -0.5, 0].forEach((e) => X.fillText(e.toFixed(1), px(e) - 8, H - 14)); X.fillText("electronic energy (Ha)", W / 2 - 50, H - 2);
      let mbest = 0; probs.forEach((p, m) => { if (p > probs[mbest]) mbest = m; });
      let pnear = 0; probs.forEach((p, m) => { if (Math.abs(energy(m) - E[0]) <= (Emax - Emin) / M) pnear += p; });
      b.querySelector(".qc-read").innerHTML = `Resolution of one outcome: ${((Emax - Emin) / M * 1000).toFixed(1)} mHa (chemical accuracy needs 1.6 mHa: t ≥ ${Math.ceil(Math.log2((Emax - Emin) / 0.0016))}). Most likely outcome: E ≈ <b>${energy(mbest).toFixed(4)}</b> Ha (exact ground energy ${E[0].toFixed(5)}, total with nuclear repulsion ${(E[0] + Enuc).toFixed(5)}). Probability of an outcome within one bin of E₀: <b>${(100 * pnear).toFixed(1)} %</b>, which can never exceed the trial state's ground-state weight.`;
    }
    b.querySelectorAll("select,input").forEach((x) => x.addEventListener("input", draw)); b.querySelector(".qc-hf").onclick = () => { b.querySelector(".qc-w").value = 0.9876; draw(); };
    document.addEventListener("cu-theme", draw); draw();
  };
  W.lightcone = function (el) {
    const b = head(el, "Spreading of a local excitation in a spin chain",
      "A chain of 12 spins starts fully polarised with the two middle spins flipped. The heat map shows ⟨S^z_i(t)⟩ (site i across, time t downward), computed by exact Trotterised evolution of all 4096 amplitudes. Compare free magnons (XX), the interacting Heisenberg chain, and the effect of random fields: with strong disorder the excitation stays put (many-body localisation).");
    b.innerHTML = `<div class="w-row">model <select class="lc-m"><option value="xx">XX chain (Δ = 0, free magnons)</option><option value="xxx" selected>Heisenberg XXX (Δ = 1)</option><option value="xxz">Ising-like XXZ (Δ = 3)</option></select>
      disorder W <input type="range" class="lc-w" min="0" max="12" step="0.5" value="0"> <span class="lc-wv"></span>
      <button class="btn small ghost lc-new">new disorder sample</button></div><div class="lc-cv"></div><div class="lc-read w-read"></div>`;
    const L = 12, N = 1 << L, T = 8, dt = 0.05, cv = canvas(b.querySelector(".lc-cv"), 640, 300), X = cv.ctx;
    let fields = Array.from({ length: L }, () => Math.random() * 2 - 1);
    function run() {
      const Dl = { xx: 0, xxx: 1, xxz: 3 }[b.querySelector(".lc-m").value], W = +b.querySelector(".lc-w").value;
      b.querySelector(".lc-wv").textContent = W.toFixed(1);
      let re = new Float64Array(N), im = new Float64Array(N); re[(1 << (L - 1 - (L / 2 - 1))) | (1 << (L - 1 - L / 2))] = 1;   // sites L/2-1 and L/2 flipped down (bit 1 = down)
      const steps = Math.round(T / dt), rows = [];
      const bond = (i, tau) => { // exp(-i tau [ (XX+YY)/4 + Δ ZZ/4 ]) on sites i, i+1  (J = 1, S = σ/2)
        const bi = 1 << (L - 1 - i), bj = 1 << (L - 2 - i), c = Math.cos(tau / 2), sn = Math.sin(tau / 2), pd = Dl * tau / 4;
        const cs = Math.cos(pd), ss = Math.sin(pd);
        for (let x = 0; x < N; x++) { const u = x & bi, v = x & bj; if (u && !v) { const y = (x ^ bi) | bj;   // pair |10> (x) and |01> (y)
            const ar = re[x], ai = im[x], br = re[y], bi2 = im[y];
            // block: e^{+iΔτ/4} [[c, -i s], [-i s, c]]
            let nr = c * ar + sn * bi2, ni = c * ai - sn * br, mr = c * br + sn * ai, mi = c * bi2 - sn * ar;
            re[x] = nr * cs - ni * ss; im[x] = nr * ss + ni * cs; re[y] = mr * cs - mi * ss; im[y] = mr * ss + mi * cs;
          } else if ((u && v) || (!u && !v)) { const ar = re[x], ai = im[x]; re[x] = ar * cs + ai * ss; im[x] = ai * cs - ar * ss; } } };
      const field = (tau) => { for (let x = 0; x < N; x++) { let ph = 0; for (let i = 0; i < L; i++) ph += W * fields[i] * ((x >> (L - 1 - i)) & 1 ? -0.5 : 0.5); const c = Math.cos(ph * tau), sn = Math.sin(ph * tau), ar = re[x], ai = im[x]; re[x] = ar * c + ai * sn; im[x] = ai * c - ar * sn; } };
      const sz = () => { const out = new Array(L).fill(0); for (let x = 0; x < N; x++) { const p = re[x] * re[x] + im[x] * im[x]; if (p < 1e-14) continue; for (let i = 0; i < L; i++) out[i] += p * ((x >> (L - 1 - i)) & 1 ? -0.5 : 0.5); } return out; };
      rows.push(sz());
      for (let k = 1; k <= steps; k++) {
        if (W) field(dt / 2);
        for (let i = 0; i < L - 1; i += 2) bond(i, dt / 2); for (let i = 1; i < L - 1; i += 2) bond(i, dt); for (let i = 0; i < L - 1; i += 2) bond(i, dt / 2);
        if (W) field(dt / 2);
        if (k % 2 === 0) rows.push(sz());
      }
      return rows;
    }
    function draw() {
      const rows = run(), W0 = 640, H0 = 300, cw = (W0 - 60) / L, rh = (H0 - 30) / rows.length;
      X.clearRect(0, 0, W0, H0);
      rows.forEach((r, t) => r.forEach((v, i) => { const u = (0.5 - v); X.fillStyle = `hsl(${220 - 200 * u}, 75%, ${92 - 55 * u}%)`; X.fillRect(40 + i * cw, 10 + t * rh, cw + 0.5, rh + 0.5); }));
      X.fillStyle = css("--ink"); X.font = "11px system-ui"; for (let i = 0; i < L; i++) X.fillText(String(i), 40 + i * cw + cw / 2 - 3, H0 - 6);
      [0, 2, 4, 6, 8].forEach((t) => X.fillText("t=" + t, 2, 14 + (t / T) * (rows.length - 1) * rh));
      const last = rows[rows.length - 1], mid = L / 2 - 1, stay = (1 - last[mid] - last[mid + 1]) / 2;
      b.querySelector(".lc-read").innerHTML = `Colour: blue = spin up (⟨S^z⟩ = ½), red = flipped. At t = ${T}, the fraction of the two flips still on the two initial sites is <b>${stay.toFixed(3)}</b> (1 at t = 0). Free magnons (XX) fly apart ballistically with maximum speed v = J: a light cone. For Δ > 1 the two flips form a bound pair that moves far more slowly (a single flip would move freely for any Δ: interactions need two magnons). Strong random fields (W ≫ J) localise everything. Trotter step Δt = ${dt}.`;
    }
    ["lc-m", "lc-w"].forEach((c) => b.querySelector("." + c).addEventListener("input", draw));
    b.querySelector(".lc-new").onclick = () => { fields = Array.from({ length: L }, () => Math.random() * 2 - 1); draw(); };
    document.addEventListener("cu-theme", draw); draw();
  };
  W.transmon = function (el) {
    const b = head(el, "From Cooper-pair box to transmon",
      "A superconducting island connected by a Josephson junction: H = 4E_C (n − n_g)² − E_J cos φ, diagonalised in the charge basis n = −15 … 15. Left: the lowest four energy levels against the offset charge n_g. Increasing E_J/E_C flattens the bands exponentially (charge noise stops mattering) while the anharmonicity, which separates the qubit transition from the next one, shrinks only slowly. That trade-off is the transmon (Koch et al. 2007).");
    b.innerHTML = `<div class="w-row">E_J / E_C <input type="range" class="tr-r" min="0" max="2.3" step="0.01" value="1.7"> <span class="tr-rv"></span>  (E_C = 0.25 GHz × h)</div>
      <div class="w-grid2"><div class="tr-cv"></div><div class="tr-read w-read"></div></div>`;
    const cv = canvas(b.querySelector(".tr-cv"), 330, 260), X = cv.ctx, Nc = 15;
    function levels(EJ, EC, ng, k) { // lowest k eigenvalues of symmetric tridiagonal matrix by bisection (Sturm sequence)
      const n = 2 * Nc + 1, d = Array.from({ length: n }, (_, i) => 4 * EC * (i - Nc - ng) ** 2), e = -EJ / 2;
      const count = (x) => { let c = 0, q = d[0] - x; if (q < 0) c++; for (let i = 1; i < n; i++) { q = d[i] - x - (e * e) / (q === 0 ? 1e-300 : q); if (q < 0) c++; } return c; };
      const lo0 = Math.min(...d) - Math.abs(EJ) - 1, hi0 = Math.max(...d) + Math.abs(EJ) + 1, out = [];
      for (let j = 0; j < k; j++) { let lo = lo0, hi = hi0; for (let it = 0; it < 80; it++) { const m = (lo + hi) / 2; if (count(m) > j) hi = m; else lo = m; } out.push((lo + hi) / 2); }
      return out;
    }
    function draw() {
      const ratio = Math.pow(10, +b.querySelector(".tr-r").value), EC = 0.25, EJ = ratio * EC; b.querySelector(".tr-rv").textContent = ratio.toFixed(1);
      const ngs = Array.from({ length: 81 }, (_, i) => -1 + i / 40), L = ngs.map((ng) => levels(EJ, EC, ng, 4));
      const E0min = Math.min(...L.map((l) => l[0])), sc = Math.max(...L.map((l) => l[3])) - E0min || 1;
      const W = 330, H = 260, px = (ng) => 30 + ((ng + 1) / 2) * (W - 40), py = (E) => H - 25 - ((E - E0min) / sc) * (H - 40);
      X.clearRect(0, 0, W, H); const cols = ["#2f7de1", "#e2552e", "#2aa36b", "#9a5bd6"];
      for (let k = 0; k < 4; k++) { X.strokeStyle = cols[k]; X.lineWidth = 2; X.beginPath(); ngs.forEach((ng, i) => (i ? X.lineTo(px(ng), py(L[i][k])) : X.moveTo(px(ng), py(L[i][k])))); X.stroke(); }
      X.lineWidth = 1; X.fillStyle = css("--ink"); X.font = "11px system-ui"; X.fillText("n_g = −1", 18, H - 8); X.fillText("0", px(0) - 3, H - 8); X.fillText("1", W - 14, H - 8);
      const l0 = levels(EJ, EC, 0.5, 3), l1 = levels(EJ, EC, 0, 3);
      const f01 = l1[1] - l1[0], f12 = l1[2] - l1[1], disp = Math.abs((l0[1] - l0[0]) - f01);
      b.querySelector(".tr-read").innerHTML = `E_J/E_C = <b>${ratio.toFixed(1)}</b><br>qubit frequency f₀₁ = <b>${f01.toFixed(3)} GHz</b><br>f₁₂ = ${f12.toFixed(3)} GHz<br>anharmonicity α = f₁₂ − f₀₁ = <b>${((f12 - f01) * 1000).toFixed(0)} MHz</b> (transmon limit: −E_C = −250 MHz)<br>charge dispersion of f₀₁ (change from n_g = 0 to ½): <b>${disp < 1e-6 ? disp.toExponential(1) : (disp * 1000).toFixed(3) + " MHz"}</b>${disp < 1e-6 ? " GHz" : ""}<br><span class="small muted">Typical transmons use E_J/E_C ≈ 50: frequencies of 4–6 GHz, |α| ≈ 200–300 MHz, and negligible charge dispersion. At E_J/E_C ≈ 1 (a Cooper-pair box) the levels depend strongly on n_g, so stray charges dephase the qubit.</span>`;
    }
    b.querySelector(".tr-r").addEventListener("input", draw); document.addEventListener("cu-theme", draw); draw();
  };
  W.simcost = function (el) {
    const b = head(el, "How much does it cost to simulate a circuit classically?",
      "Pick the circuit's size and structure. Each classical method has a cost driven by a different feature: the state vector by the number of qubits, matrix product states by entanglement, stabilizer-rank methods by the number of T gates, and Pauli/tensor contraction methods by the depth and connectivity. A circuit is hard to simulate only if it defeats all of them at once.");
    b.innerHTML = `<div class="w-row">qubits n <input type="range" class="sc-n" min="5" max="120" value="70"> <b class="sc-nv"></b>
      depth <input type="range" class="sc-d" min="1" max="60" value="24"> <b class="sc-dv"></b>
      T gates <input type="range" class="sc-t" min="0" max="400" value="400"> <b class="sc-tv"></b>
      entanglement across the middle cut <select class="sc-e"><option value="vol" selected>maximal (volume law, deep random circuit)</option><option value="lc">grows with depth (light cone, 1D)</option><option value="area">area law (shallow, structured)</option></select></div>
      <div class="sc-out"></div><div class="sc-read w-read"></div>`;
    const fmtB = (x) => { const u = ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"]; let i = 0; while (x >= 1024 && i < u.length - 1) { x /= 1024; i++; } return x >= 1e6 ? "≈ 10^" + Math.round(Math.log10(x) + 3 * i * Math.log10(1024) / 3) + " B" : x.toFixed(x < 10 ? 1 : 0) + " " + u[i]; };
    const fmtOps = (l2) => (l2 < 40 ? Math.pow(2, l2).toExponential(1) : "2^" + l2.toFixed(0) + " ≈ 10^" + (l2 * 0.30103).toFixed(0));
    function draw() {
      const n = +b.querySelector(".sc-n").value, d = +b.querySelector(".sc-d").value, t = +b.querySelector(".sc-t").value, e = b.querySelector(".sc-e").value;
      b.querySelector(".sc-nv").textContent = n; b.querySelector(".sc-dv").textContent = d; b.querySelector(".sc-tv").textContent = t;
      const gates = n * d;
      const S = e === "vol" ? Math.min(n / 2, d) : e === "lc" ? Math.min(n / 2, d / 2) : Math.min(n / 2, 2);   // bits of entanglement
      const rows = [
        ["State vector", 4 + n, Math.log2(gates) + n, "2ⁿ complex amplitudes (16 bytes each)"],
        ["Matrix product state", Math.log2(n) + 4 + 2 * S, Math.log2(gates) + 3 * S, `bond dimension χ = 2^S with S ≈ ${S.toFixed(1)} bits`],
        ["Stabilizer rank (Clifford + T)", Math.log2(n * n) + 0.23 * t, Math.log2(gates * n * n) + 0.23 * t, "≈ 2^(0.23 t) stabilizer terms (Bravyi–Gosset)"],
        ["Tensor-network contraction (2D)", 4 + Math.min(n, Math.sqrt(n) * Math.min(d, Math.sqrt(n)) * 0.9), Math.log2(gates) + 1.5 * Math.min(n, Math.sqrt(n) * Math.min(d, Math.sqrt(n)) * 0.9), "cost ~ 2^(treewidth); ~√n × min(d, √n) for 2D grids"],
      ];
      const laptop = Math.log2(16 * 2 ** 30), frontier = 60, timeOK = 76;   // 16 GB, ~1e14 ops; ~1 EB, ~1e23 ops (a day at an exaflop)
      b.querySelector(".sc-out").innerHTML = `<table class="w-table" style="display:table;width:100%"><tr><th>method</th><th>memory</th><th>operations</th><th>feasible?</th><th>what drives the cost</th></tr>` +
        rows.map(([name, m, o, why]) => { const ok = m < laptop && o < 46 ? "laptop" : m < frontier && o < timeOK ? "supercomputer" : "no"; return `<tr><td>${name}</td><td>${fmtB(Math.pow(2, Math.min(m, 1000)))}</td><td>${fmtOps(o)}</td><td style="color:${ok === "no" ? "#e2552e" : "#2aa36b"}"><b>${ok}</b></td><td class="small">${why}</td></tr>`; }).join("") + `</table>`;
      const any = rows.some(([, m, o]) => m < frontier && o < timeOK);
      b.querySelector(".sc-read").innerHTML = any ? "At least one method can simulate this circuit with classical resources (order-of-magnitude estimates: a laptop: 16 GB and ≈10¹⁴ operations in a day; an exascale supercomputer: ≈1 EB and ≈10²³ operations in a day). Google's 2019 circuit (n = 53, depth 20) falls here: it was eventually simulated classically." : "<b>Every method fails</b>: this circuit is large, deep, entangled and non-Clifford at the same time. That is the regime of the newest random-circuit experiments (for example n = 70, depth 24 in 2024).";
    }
    b.querySelectorAll("input,select").forEach((x) => x.addEventListener("input", draw)); draw();
  };
  W.resources = function (el) {
    const b = head(el, "Fault-tolerant resource estimator (surface code, back of the envelope)",
      "Enter an algorithm's logical requirements and the hardware's physical parameters. The estimator picks the smallest surface-code distance d that keeps the total failure probability below the target, using ε_d = 0.1 (p/p_th)^((d+1)/2) per logical qubit per cycle with p_th = 1 %, one Toffoli per magic-state factory per d cycles, and a routing overhead of 50 %. Real estimators (Azure, Qualtran, Gidney's spreadsheets) model far more, but the scaling is the same.");
    const presets = { custom: null, femoco: [2200, 4e9, "FeMoco (THC, Lee et al. 2021): ~2200 logical qubits, ~4×10⁹ Toffolis"], rsa: [1400, 6.5e9, "RSA-2048 (Gidney 2025): ~1400 logical qubits, ~6.5×10⁹ Toffolis"], hubbard: [300, 1e8, "2D Hubbard 10×10 energy: ~300 logical qubits, ~10⁸ Toffolis (order of magnitude)"] };
    b.innerHTML = `<div class="w-row">preset <select class="rs-pre">${Object.entries(presets).map(([k, v]) => `<option value="${k}"${k === "rsa" ? " selected" : ""}>${k === "custom" ? "custom" : v[2].split(":")[0]}</option>`).join("")}</select></div>
      <div class="w-row">logical qubits <input type="number" class="rs-q" value="1400" style="width:6em"> Toffoli count <input type="number" class="rs-t" value="6500000000" style="width:9em">
      physical error p <select class="rs-p"><option>0.0001</option><option selected>0.001</option><option>0.002</option><option>0.005</option></select>
      cycle time (μs) <input type="number" class="rs-c" value="1" step="0.1" style="width:4em"> factories <input type="number" class="rs-f" value="6" style="width:4em"> target failure <select class="rs-e"><option>0.1</option><option selected>0.01</option><option>0.001</option></select></div>
      <div class="rs-out"></div><div class="rs-read w-read"></div>`;
    const v = (c) => +b.querySelector(c).value;
    function draw() {
      const Q = v(".rs-q"), T = v(".rs-t"), p = v(".rs-p"), cyc = v(".rs-c") * 1e-6, F = Math.max(1, v(".rs-f")), target = v(".rs-e");
      if (p >= 0.01) { b.querySelector(".rs-out").innerHTML = "Above threshold: no code distance helps."; return; }
      let d = 3, cycles, perr, guard = 0;
      while (guard++ < 200) { cycles = (T / F) * d; perr = Q * 1.5 * cycles * 0.1 * Math.pow(p / 0.01, (d + 1) / 2); if (perr <= target) break; d += 2; }
      const dataQ = Math.round(Q * 1.5 * 2 * d * d), factQ = Math.round(F * 4 * 2 * d * d), total = dataQ + factQ, secs = cycles * cyc;
      const fmtT = (s2) => s2 < 120 ? s2.toFixed(0) + " s" : s2 < 7200 ? (s2 / 60).toFixed(0) + " min" : s2 < 172800 ? (s2 / 3600).toFixed(1) + " h" : (s2 / 86400).toFixed(1) + " days";
      b.querySelector(".rs-out").innerHTML = `<table class="w-table" style="display:table"><tr><td>code distance d</td><td><b>${d}</b></td></tr><tr><td>physical qubits for data and routing (1.5 × 2d² per logical qubit)</td><td>${dataQ.toLocaleString()}</td></tr><tr><td>physical qubits for ${F} magic-state factories (≈ 8d² each)</td><td>${factQ.toLocaleString()}</td></tr><tr><td><b>total physical qubits</b></td><td><b>${total.toLocaleString()}</b></td></tr><tr><td>surface-code cycles</td><td>${cycles.toExponential(2)}</td></tr><tr><td><b>run time</b></td><td><b>${fmtT(secs)}</b></td></tr><tr><td>estimated total logical failure probability</td><td>${perr.toExponential(1)}</td></tr></table>`;
      b.querySelector(".rs-read").innerHTML = `Try halving the physical error rate: d drops and the qubit count falls by roughly (d_new/d_old)². More factories shorten the run time until another bottleneck (routing, reaction time of the decoder) takes over. Published estimates use cleverer layouts (yoked surface codes for idle qubits, magic-state cultivation, fewer factories running longer) and come out a few times smaller in qubits: under a million qubits for about a week for RSA-2048 (Gidney 2025), and days on a few million qubits for FeMoco.`;
    }
    b.querySelector(".rs-pre").addEventListener("change", () => { const k = b.querySelector(".rs-pre").value; if (presets[k]) { b.querySelector(".rs-q").value = presets[k][0]; b.querySelector(".rs-t").value = presets[k][1]; } draw(); });
    b.querySelectorAll("input,select").forEach((x) => x.addEventListener("input", draw)); draw();
  };
})();
