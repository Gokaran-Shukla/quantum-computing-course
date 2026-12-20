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
})();
