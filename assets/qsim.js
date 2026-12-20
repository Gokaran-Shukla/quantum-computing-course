/* Quantum Computing Mastery — state-vector and density-matrix simulator.
 *
 * Conventions (the same as the course text and assets/qc.py):
 *   • qubit 0 is the LEFTMOST qubit of a ket:  |q0 q1 … q(n-1)>  (Nielsen & Chuang order).
 *     Basis index i has qubit k's value in bit (n-1-k).  Qiskit uses the opposite order (Module 32).
 *   • a k-qubit gate applied to qubits [a, b, …] has its matrix written in the order |a b …>,
 *     so CX on [control, target] is diag-block (I, X).
 *
 * Exposed as window.QSim in the browser and module.exports in Node (tests).
 */
(function (root) {
  "use strict";
  const PI = Math.PI, SQ = Math.SQRT1_2;

  /* ------------------------------------------------------------------ complex numbers: [re, im] */
  const cx = (re, im = 0) => [re, im];
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const cexp = (t) => [Math.cos(t), Math.sin(t)];
  const conj = (a) => [a[0], -a[1]];
  const cabs2 = (a) => a[0] * a[0] + a[1] * a[1];

  /* ------------------------------------------------------------------ gate matrices (arrays of rows of [re,im]) */
  const M1 = (a, b, c, d) => [[a, b], [c, d]];
  const Z0 = cx(0), O1 = cx(1);
  function u3(t, p, l) {
    const c = Math.cos(t / 2), s = Math.sin(t / 2);
    return M1(cx(c), cmul(cexp(l), cx(-s)), cmul(cexp(p), cx(s)), cmul(cexp(p + l), cx(c)));
  }
  function controlled(m, nctrl = 1) {
    const k = Math.log2(m.length), dim = 1 << (k + nctrl), off = dim - m.length;
    const out = [];
    for (let i = 0; i < dim; i++) {
      out.push([]);
      for (let j = 0; j < dim; j++) out[i].push(i >= off && j >= off ? m[i - off][j - off] : cx(i === j ? 1 : 0));
    }
    return out;
  }
  function kron(a, b) {
    const out = [];
    for (let i = 0; i < a.length; i++) for (let k = 0; k < b.length; k++) {
      const row = [];
      for (let j = 0; j < a.length; j++) for (let l = 0; l < b.length; l++) row.push(cmul(a[i][j], b[k][l]));
      out.push(row);
    }
    return out;
  }
  function expPauli2(P, t) { // exp(-i t/2 P⊗P) for P∈{X,Y,Z}
    const c = Math.cos(t / 2), s = Math.sin(t / 2);
    const pp = kron(P, P);
    return pp.map((row, i) => row.map((v, j) => cadd(cx(i === j ? c : 0), cmul(cx(0, -s), v))));
  }
  const X = M1(Z0, O1, O1, Z0), Y = M1(Z0, cx(0, -1), cx(0, 1), Z0), Zm = M1(O1, Z0, Z0, cx(-1)), H = M1(cx(SQ), cx(SQ), cx(SQ), cx(-SQ));
  const GATES = {
    id: { q: 1, p: 0, m: () => M1(O1, Z0, Z0, O1), label: "I" },
    x: { q: 1, p: 0, m: () => X, label: "X" },
    y: { q: 1, p: 0, m: () => Y, label: "Y" },
    z: { q: 1, p: 0, m: () => Zm, label: "Z" },
    h: { q: 1, p: 0, m: () => H, label: "H" },
    s: { q: 1, p: 0, m: () => M1(O1, Z0, Z0, cx(0, 1)), label: "S" },
    sdg: { q: 1, p: 0, m: () => M1(O1, Z0, Z0, cx(0, -1)), label: "S†" },
    t: { q: 1, p: 0, m: () => M1(O1, Z0, Z0, cexp(PI / 4)), label: "T" },
    tdg: { q: 1, p: 0, m: () => M1(O1, Z0, Z0, cexp(-PI / 4)), label: "T†" },
    sx: { q: 1, p: 0, m: () => M1(cx(0.5, 0.5), cx(0.5, -0.5), cx(0.5, -0.5), cx(0.5, 0.5)), label: "√X" },
    sxdg: { q: 1, p: 0, m: () => M1(cx(0.5, -0.5), cx(0.5, 0.5), cx(0.5, 0.5), cx(0.5, -0.5)), label: "√X†" },
    rx: { q: 1, p: 1, m: ([t]) => M1(cx(Math.cos(t / 2)), cx(0, -Math.sin(t / 2)), cx(0, -Math.sin(t / 2)), cx(Math.cos(t / 2))), label: "RX" },
    ry: { q: 1, p: 1, m: ([t]) => M1(cx(Math.cos(t / 2)), cx(-Math.sin(t / 2)), cx(Math.sin(t / 2)), cx(Math.cos(t / 2))), label: "RY" },
    rz: { q: 1, p: 1, m: ([t]) => M1(cexp(-t / 2), Z0, Z0, cexp(t / 2)), label: "RZ" },
    p: { q: 1, p: 1, m: ([l]) => M1(O1, Z0, Z0, cexp(l)), label: "P" },
    u1: { q: 1, p: 1, m: ([l]) => M1(O1, Z0, Z0, cexp(l)), label: "U1" },
    u2: { q: 1, p: 2, m: ([p, l]) => u3(PI / 2, p, l), label: "U2" },
    u: { q: 1, p: 3, m: ([t, p, l]) => u3(t, p, l), label: "U" },
    u3: { q: 1, p: 3, m: ([t, p, l]) => u3(t, p, l), label: "U" },
    cx: { q: 2, p: 0, m: () => controlled(X), ctrl: 1, base: "x", label: "X" },
    cnot: { q: 2, p: 0, m: () => controlled(X), ctrl: 1, base: "x", label: "X" },
    cy: { q: 2, p: 0, m: () => controlled(Y), ctrl: 1, base: "y", label: "Y" },
    cz: { q: 2, p: 0, m: () => controlled(Zm), ctrl: 1, base: "z", label: "Z" },
    ch: { q: 2, p: 0, m: () => controlled(H), ctrl: 1, base: "h", label: "H" },
    cs: { q: 2, p: 0, m: () => controlled(GATES.s.m()), ctrl: 1, base: "s", label: "S" },
    csdg: { q: 2, p: 0, m: () => controlled(GATES.sdg.m()), ctrl: 1, base: "sdg", label: "S†" },
    csx: { q: 2, p: 0, m: () => controlled(GATES.sx.m()), ctrl: 1, base: "sx", label: "√X" },
    cp: { q: 2, p: 1, m: (a) => controlled(GATES.p.m(a)), ctrl: 1, base: "p", label: "P" },
    cu1: { q: 2, p: 1, m: (a) => controlled(GATES.p.m(a)), ctrl: 1, base: "p", label: "P" },
    crx: { q: 2, p: 1, m: (a) => controlled(GATES.rx.m(a)), ctrl: 1, base: "rx", label: "RX" },
    cry: { q: 2, p: 1, m: (a) => controlled(GATES.ry.m(a)), ctrl: 1, base: "ry", label: "RY" },
    crz: { q: 2, p: 1, m: (a) => controlled(GATES.rz.m(a)), ctrl: 1, base: "rz", label: "RZ" },
    cu: { q: 2, p: 4, m: ([t, p, l, g]) => controlled(u3(t, p, l).map((r) => r.map((v) => cmul(cexp(g || 0), v)))), ctrl: 1, base: "u", label: "U" },
    cu3: { q: 2, p: 3, m: ([t, p, l]) => controlled(u3(t, p, l)), ctrl: 1, base: "u", label: "U" },
    swap: { q: 2, p: 0, m: () => [[O1, Z0, Z0, Z0], [Z0, Z0, O1, Z0], [Z0, O1, Z0, Z0], [Z0, Z0, Z0, O1]], label: "×" },
    iswap: { q: 2, p: 0, m: () => [[O1, Z0, Z0, Z0], [Z0, Z0, cx(0, 1), Z0], [Z0, cx(0, 1), Z0, Z0], [Z0, Z0, Z0, O1]], label: "iSW" },
    rxx: { q: 2, p: 1, m: ([t]) => expPauli2(X, t), label: "RXX" },
    ryy: { q: 2, p: 1, m: ([t]) => expPauli2(Y, t), label: "RYY" },
    rzz: { q: 2, p: 1, m: ([t]) => expPauli2(Zm, t), label: "RZZ" },
    ccx: { q: 3, p: 0, m: () => controlled(X, 2), ctrl: 2, base: "x", label: "X" },
    toffoli: { q: 3, p: 0, m: () => controlled(X, 2), ctrl: 2, base: "x", label: "X" },
    ccz: { q: 3, p: 0, m: () => controlled(Zm, 2), ctrl: 2, base: "z", label: "Z" },
    cswap: { q: 3, p: 0, m: () => controlled(GATES.swap.m()), ctrl: 1, base: "swap", label: "×" },
  };

  /* ------------------------------------------------------------------ random numbers (seedable) */
  function rng(seed) {
    if (seed == null) return Math.random;
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------------------------------------------ state vector */
  class State {
    constructor(n, amps) {
      this.n = n;
      const N = 1 << n;
      this.re = new Float64Array(N); this.im = new Float64Array(N);
      if (amps) for (let i = 0; i < N; i++) { const a = amps[i]; this.re[i] = Array.isArray(a) ? a[0] : a; this.im[i] = Array.isArray(a) ? a[1] : 0; }
      else this.re[0] = 1;
    }
    clone() { const s = new State(this.n); s.re.set(this.re); s.im.set(this.im); return s; }
    get dim() { return 1 << this.n; }
    amp(i) { return [this.re[i], this.im[i]]; }
    bit(k) { return 1 << (this.n - 1 - k); }
    /* apply a 2^k × 2^k matrix to qubits qs (qs[0] is the most significant local bit) */
    apply(M, qs) {
      const k = qs.length, d = 1 << k, N = this.dim;
      const masks = qs.map((q) => this.bit(q));
      let all = 0; masks.forEach((m) => (all |= m));
      const idx = new Int32Array(d), vr = new Float64Array(d), vi = new Float64Array(d);
      const mr = new Float64Array(d * d), mi = new Float64Array(d * d);
      for (let r = 0; r < d; r++) for (let c = 0; c < d; c++) { mr[r * d + c] = M[r][c][0]; mi[r * d + c] = M[r][c][1]; }
      for (let base = 0; base < N; base++) {
        if (base & all) continue;
        for (let j = 0; j < d; j++) {
          let ix = base;
          for (let t = 0; t < k; t++) if ((j >> (k - 1 - t)) & 1) ix |= masks[t];
          idx[j] = ix; vr[j] = this.re[ix]; vi[j] = this.im[ix];
        }
        for (let r = 0; r < d; r++) {
          let sr = 0, si = 0;
          for (let c = 0; c < d; c++) {
            const ar = mr[r * d + c], ai = mi[r * d + c];
            if (ar === 0 && ai === 0) continue;
            sr += ar * vr[c] - ai * vi[c]; si += ar * vi[c] + ai * vr[c];
          }
          this.re[idx[r]] = sr; this.im[idx[r]] = si;
        }
      }
      return this;
    }
    gate(name, qs, params = []) {
      const g = GATES[name];
      if (!g) throw new Error("unknown gate " + name);
      return this.apply(g.m(params), qs);
    }
    probs() { const p = new Float64Array(this.dim); for (let i = 0; i < this.dim; i++) p[i] = this.re[i] ** 2 + this.im[i] ** 2; return p; }
    prob1(q) { const b = this.bit(q); let s = 0; for (let i = 0; i < this.dim; i++) if (i & b) s += this.re[i] ** 2 + this.im[i] ** 2; return s; }
    norm() { let s = 0; for (let i = 0; i < this.dim; i++) s += this.re[i] ** 2 + this.im[i] ** 2; return Math.sqrt(s); }
    normalize() { const n = this.norm(); for (let i = 0; i < this.dim; i++) { this.re[i] /= n; this.im[i] /= n; } return this; }
    /* projective measurement of qubit q in the Z basis; collapses the state */
    measure(q, rand = Math.random) {
      const p1 = this.prob1(q), out = rand() < p1 ? 1 : 0, b = this.bit(q);
      const keep = out ? p1 : 1 - p1, f = 1 / Math.sqrt(keep || 1);
      for (let i = 0; i < this.dim; i++) {
        if (((i & b) ? 1 : 0) === out) { this.re[i] *= f; this.im[i] *= f; } else { this.re[i] = 0; this.im[i] = 0; }
      }
      return out;
    }
    reset(q, rand) { if (this.measure(q, rand)) this.gate("x", [q]); return this; }
    /* reduced single-qubit density matrix and Bloch vector */
    rho1(q) {
      const b = this.bit(q); let r00 = 0, r11 = 0, r01r = 0, r01i = 0;
      for (let i = 0; i < this.dim; i++) {
        if (i & b) continue;
        const j = i | b, ar = this.re[i], ai = this.im[i], br = this.re[j], bi = this.im[j];
        r00 += ar * ar + ai * ai; r11 += br * br + bi * bi;
        r01r += ar * br + ai * bi; r01i += ai * br - ar * bi; // a * conj(b)
      }
      return { r00, r11, r01: [r01r, r01i] };
    }
    bloch(q) { const r = this.rho1(q); return [2 * r.r01[0], -2 * r.r01[1], r.r00 - r.r11]; }
    /* <psi| P |psi> for a Pauli string such as "XZI" (character k acts on qubit k) */
    expect(pauli) {
      const s = this.clone();
      for (let k = 0; k < pauli.length; k++) { const c = pauli[k].toLowerCase(); if (c !== "i") s.gate(c, [k]); }
      let re = 0;
      for (let i = 0; i < this.dim; i++) re += this.re[i] * s.re[i] + this.im[i] * s.im[i];
      return re;
    }
    inner(o) { let r = 0, i2 = 0; for (let i = 0; i < this.dim; i++) { r += this.re[i] * o.re[i] + this.im[i] * o.im[i]; i2 += this.re[i] * o.im[i] - this.im[i] * o.re[i]; } return [r, i2]; }
    fidelity(o) { return cabs2(this.inner(o)); }
    sample(shots, rand = Math.random, qubits = null) {
      const p = this.probs(), N = this.dim, cdf = new Float64Array(N);
      let acc = 0; for (let i = 0; i < N; i++) { acc += p[i]; cdf[i] = acc; }
      const counts = {};
      for (let s = 0; s < shots; s++) {
        const r = rand() * acc; let lo = 0, hi = N - 1;
        while (lo < hi) { const mid = (lo + hi) >> 1; if (cdf[mid] < r) lo = mid + 1; else hi = mid; }
        let key = bits(lo, this.n);
        if (qubits) key = qubits.map((q) => key[q]).join("");
        counts[key] = (counts[key] || 0) + 1;
      }
      return counts;
    }
    toString(tol = 1e-9) { return ketString(this, tol); }
  }
  const bits = (i, n) => i.toString(2).padStart(n, "0");

  function fmtNum(x) {
    const r = Math.round(x * 1e4) / 1e4;
    const known = [[0.7071, "1/√2"], [0.5, "1/2"], [0.3536, "1/(2√2)"], [0.25, "1/4"], [0.5774, "1/√3"], [0.8165, "√(2/3)"], [0.866, "√3/2"], [0.4082, "1/√6"], [0.1768, "1/(4√2)"], [0.125, "1/8"], [0.3333, "1/3"]];
    for (const [v, s] of known) if (Math.abs(Math.abs(r) - v) < 6e-5) return (r < 0 ? "−" : "") + s;
    return (r < 0 ? "−" : "") + Math.abs(r).toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
  }
  function fmtC(re, im) {
    if (Math.abs(im) < 1e-9) return fmtNum(re);
    if (Math.abs(re) < 1e-9) {
      const m = fmtNum(Math.abs(im));
      return (im < 0 ? "−" : "") + (m === "1" ? "i" : m.startsWith("1/") ? "i/" + m.slice(2) : m + "i");
    }
    return "(" + fmtNum(re) + (im < 0 ? " − " : " + ") + fmtNum(Math.abs(im)) + "i)";
  }
  function ketString(st, tol = 1e-9) {
    // pull out a global phase so the first non-zero amplitude is real positive when it makes the result simpler
    const terms = [];
    for (let i = 0; i < st.dim; i++) {
      const re = st.re[i], im = st.im[i];
      if (re * re + im * im < tol) continue;
      let c = fmtC(re, im);
      if (c === "1") c = ""; else if (c === "−1") c = "−";
      terms.push({ c, k: "|" + bits(i, st.n) + "⟩" });
    }
    if (!terms.length) return "0";
    return terms.map((t, j) => {
      let c = t.c;
      if (j > 0) { if (c.startsWith("−")) return " − " + c.slice(1) + t.k; return " + " + c + t.k; }
      return c + t.k;
    }).join("");
  }

  /* ------------------------------------------------------------------ density matrices (noise) */
  class Density {
    constructor(n, state) {
      this.n = n; const N = 1 << n; this.N = N;
      this.re = new Float64Array(N * N); this.im = new Float64Array(N * N);
      if (state) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        this.re[i * N + j] = state.re[i] * state.re[j] + state.im[i] * state.im[j];
        this.im[i * N + j] = state.im[i] * state.re[j] - state.re[i] * state.im[j];
      } else this.re[0] = 1;
    }
    clone() { const d = new Density(this.n); d.re.set(this.re); d.im.set(this.im); return d; }
    /* rho -> K rho K† summed over Kraus operators acting on qubits qs */
    kraus(Ks, qs) {
      const N = this.N, accR = new Float64Array(N * N), accI = new Float64Array(N * N);
      for (const K of Ks) {
        // apply K to every column (as a state), then K to every row via conjugation
        const tmp = this.clone();
        tmp._leftMul(K, qs); tmp._rightMulDagger(K, qs);
        for (let i = 0; i < N * N; i++) { accR[i] += tmp.re[i]; accI[i] += tmp.im[i]; }
      }
      this.re = accR; this.im = accI; return this;
    }
    _leftMul(K, qs) {
      const N = this.N, col = new State(this.n);
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) { col.re[i] = this.re[i * N + j]; col.im[i] = this.im[i * N + j]; }
        col.apply(K, qs);
        for (let i = 0; i < N; i++) { this.re[i * N + j] = col.re[i]; this.im[i * N + j] = col.im[i]; }
      }
    }
    _rightMulDagger(K, qs) { // rho K† = (K rho†)† ; rho stays Hermitian-shaped so apply to conjugated rows
      const N = this.N, row = new State(this.n);
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) { row.re[j] = this.re[i * N + j]; row.im[j] = -this.im[i * N + j]; }
        row.apply(K, qs);
        for (let j = 0; j < N; j++) { this.re[i * N + j] = row.re[j]; this.im[i * N + j] = -row.im[j]; }
      }
    }
    gate(name, qs, params = []) { return this.kraus([GATES[name].m(params)], qs); }
    probs() { const p = new Float64Array(this.N); for (let i = 0; i < this.N; i++) p[i] = this.re[i * this.N + i]; return p; }
    purity() { let s = 0; for (let i = 0; i < this.N * this.N; i++) s += this.re[i] ** 2 + this.im[i] ** 2; return s; }
    bloch(q) {
      const b = 1 << (this.n - 1 - q), N = this.N; let r00 = 0, r11 = 0, rr = 0, ri = 0;
      for (let i = 0; i < N; i++) {
        if (i & b) continue; const j = i | b;
        r00 += this.re[i * N + i]; r11 += this.re[j * N + j]; rr += this.re[i * N + j]; ri += this.im[i * N + j];
      }
      return [2 * rr, -2 * ri, r00 - r11];
    }
    fidelityPure(st) { // <psi|rho|psi>
      const N = this.N; let s = 0;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const a = cmul(conj(st.amp(i)), [this.re[i * N + j], this.im[i * N + j]]);
        s += cmul(a, st.amp(j))[0];
      }
      return s;
    }
  }
  const CH = {
    bitflip: (p) => [M1(cx(Math.sqrt(1 - p)), Z0, Z0, cx(Math.sqrt(1 - p))), X.map((r) => r.map((v) => cmul(v, cx(Math.sqrt(p)))))],
    phaseflip: (p) => [M1(cx(Math.sqrt(1 - p)), Z0, Z0, cx(Math.sqrt(1 - p))), Zm.map((r) => r.map((v) => cmul(v, cx(Math.sqrt(p)))))],
    depolarizing: (p) => { const a = Math.sqrt(1 - 3 * p / 4), b = Math.sqrt(p / 4); const sc = (M, s) => M.map((r) => r.map((v) => cmul(v, cx(s)))); return [sc(GATES.id.m(), a), sc(X, b), sc(Y, b), sc(Zm, b)]; },
    amplitude: (g) => [M1(O1, Z0, Z0, cx(Math.sqrt(1 - g))), M1(Z0, cx(Math.sqrt(g)), Z0, Z0)],
    phase: (l) => [M1(O1, Z0, Z0, cx(Math.sqrt(1 - l))), M1(Z0, Z0, Z0, cx(Math.sqrt(l)))],
  };

  /* ------------------------------------------------------------------ expressions (gate parameters) */
  function evalExpr(src, vars = {}) {
    const toks = String(src).replace(/π/g, "pi").match(/\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[A-Za-z_]\w*|\*\*|[-+*/^(),]/g) || [];
    let p = 0;
    const peek = () => toks[p], next = () => toks[p++];
    const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, log: Math.log, asin: Math.asin, acos: Math.acos, atan: Math.atan, abs: Math.abs };
    function prim() {
      const t = next();
      if (t === undefined) throw new Error("unexpected end of expression in '" + src + "'");
      if (t === "(") { const v = add(); if (next() !== ")") throw new Error("missing ) in '" + src + "'"); return v; }
      if (t === "-") return -unary();
      if (t === "+") return unary();
      if (/^[\d.]/.test(t)) return parseFloat(t);
      if (t === "pi") return PI;
      if (t === "tau") return 2 * PI;
      if (t === "e" ) return Math.E;
      if (FN[t]) { if (next() !== "(") throw new Error(t + " needs ("); const v = add(); next(); return FN[t](v); }
      if (t in vars) return vars[t];
      throw new Error("unknown name '" + t + "' in '" + src + "'");
    }
    function unary() { return prim(); }
    function pow() { let v = unary(); while (peek() === "^" || peek() === "**") { next(); v = Math.pow(v, unary()); } return v; }
    function mul() { let v = pow(); while (peek() === "*" || peek() === "/") { const o = next(), r = pow(); v = o === "*" ? v * r : v / r; } return v; }
    function add() { let v = mul(); while (peek() === "+" || peek() === "-") { const o = next(), r = mul(); v = o === "+" ? v + r : v - r; } return v; }
    const v = add();
    if (p !== toks.length) throw new Error("could not read expression '" + src + "'");
    return v;
  }

  /* ------------------------------------------------------------------ OpenQASM (2.0 and the common 3.0 subset) */
  function splitArgs(s) { // split on commas not inside parentheses
    const out = []; let depth = 0, cur = "";
    for (const ch of s) { if (ch === "(") depth++; if (ch === ")") depth--; if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += ch; }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function splitCall(st) { // "name(params...) rest" with balanced parentheses
    const m = st.match(/^(\w+)\s*/);
    if (!m) return null;
    let i = m[0].length, params = undefined;
    if (st[i] === "(") {
      let depth = 0, j = i;
      for (; j < st.length; j++) { if (st[j] === "(") depth++; else if (st[j] === ")") { depth--; if (depth === 0) break; } }
      if (depth !== 0) throw new Error("unbalanced parentheses in '" + st + "'");
      params = st.slice(i + 1, j); i = j + 1;
    }
    return { name: m[1], params, rest: st.slice(i).trim() };
  }
  function parseQASM(text) {
    const circ = { n: 0, nc: 0, ops: [], qregs: {}, cregs: {}, gates: {} };
    const src = text.replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
    // pull out gate definitions first
    const body = src.replace(/gate\s+(\w+)\s*(\(([^)]*)\))?\s*([\w\s,]+)\{([^}]*)\}/g, (_, name, _p, params, args, gbody) => {
      circ.gates[name] = { params: params ? params.split(",").map((s) => s.trim()).filter(Boolean) : [], args: args.split(",").map((s) => s.trim()), body: gbody };
      return "";
    });
    const stmts = body.split(";").map((s) => s.trim()).filter(Boolean);
    const qref = (r) => {
      const m = r.match(/^(\w+)\s*(\[\s*(\d+)\s*\])?$/);
      if (!m) throw new Error("bad qubit reference '" + r + "'");
      const reg = circ.qregs[m[1]];
      if (!reg) throw new Error("unknown quantum register '" + m[1] + "'");
      if (m[3] === undefined) return Array.from({ length: reg.size }, (_, i) => reg.start + i);
      if (+m[3] >= reg.size) throw new Error(`${m[1]}[${m[3]}] is out of range (register size ${reg.size})`);
      return [reg.start + +m[3]];
    };
    const cref = (r) => {
      const m = r.match(/^(\w+)\s*(\[\s*(\d+)\s*\])?$/);
      if (!m || !circ.cregs[m[1]]) throw new Error("unknown classical register '" + r + "'");
      const reg = circ.cregs[m[1]];
      if (m[3] === undefined) return Array.from({ length: reg.size }, (_, i) => reg.start + i);
      return [reg.start + +m[3]];
    };
    function emit(name, params, args, cond, depth = 0) {
      name = name.toLowerCase();
      if (circ.gates[name]) {
        if (depth > 20) throw new Error("gate definitions nest too deeply");
        const g = circ.gates[name], vars = {};
        g.params.forEach((pn, i) => (vars[pn] = params[i]));
        const amap = {}; g.args.forEach((an, i) => (amap[an] = args[i]));
        g.body.split(";").map((s) => s.trim()).filter(Boolean).forEach((st) => {
          const m = splitCall(st);
          const ps = m.params ? splitArgs(m.params).map((e) => evalExpr(e, vars)) : [];
          const as = splitArgs(m.rest).map((a) => { if (!(a in amap)) throw new Error("unknown argument " + a + " in gate " + name); return amap[a]; });
          emit(m.name, ps, as, cond, depth + 1);
        });
        return;
      }
      const g = GATES[name];
      if (!g) throw new Error(`unknown gate '${name}'`);
      if (params.length < g.p && !(name === "cu" && params.length === 3)) throw new Error(`gate ${name} needs ${g.p} parameter(s)`);
      if (args.length !== g.q) throw new Error(`gate ${name} acts on ${g.q} qubit(s), got ${args.length}`);
      if (new Set(args).size !== args.length) throw new Error(`gate ${name}: the same qubit appears twice`);
      const op = { g: name === "cnot" ? "cx" : name === "toffoli" ? "ccx" : name === "u3" ? "u" : name, q: args, p: params };
      if (cond) op.cond = cond;
      circ.ops.push(op);
    }
    for (let st of stmts) {
      let cond = null;
      const ifm = st.match(/^if\s*\(\s*(\w+)(\[\s*(\d+)\s*\])?\s*==\s*(\d+)\s*\)\s*(.*)$/s);
      if (ifm) { const bitsC = ifm[3] !== undefined ? cref(ifm[1] + "[" + ifm[3] + "]") : cref(ifm[1]); cond = { bits: bitsC, val: +ifm[4] }; st = ifm[5].trim(); }
      let m;
      if (/^OPENQASM/i.test(st) || /^include/.test(st)) continue;
      if ((m = st.match(/^qreg\s+(\w+)\s*\[\s*(\d+)\s*\]$/)) || (m = st.match(/^qubit\s*\[\s*(\d+)\s*\]\s*(\w+)$/))) {
        const [name, size] = st.startsWith("qreg") ? [m[1], +m[2]] : [m[2], +m[1]];
        circ.qregs[name] = { start: circ.n, size }; circ.n += size; continue;
      }
      if ((m = st.match(/^qubit\s+(\w+)$/))) { circ.qregs[m[1]] = { start: circ.n, size: 1 }; circ.n += 1; continue; }
      if ((m = st.match(/^creg\s+(\w+)\s*\[\s*(\d+)\s*\]$/)) || (m = st.match(/^bit\s*\[\s*(\d+)\s*\]\s*(\w+)$/))) {
        const [name, size] = st.startsWith("creg") ? [m[1], +m[2]] : [m[2], +m[1]];
        circ.cregs[name] = { start: circ.nc, size }; circ.nc += size; continue;
      }
      if ((m = st.match(/^measure\s+(.+?)\s*->\s*(.+)$/)) || (m = st.match(/^(.+?)\s*=\s*measure\s+(.+)$/))) {
        const [qs, cs] = st.startsWith("measure") ? [qref(m[1]), cref(m[2])] : [qref(m[2]), cref(m[1])];
        if (qs.length !== cs.length) throw new Error("measure: register sizes differ");
        qs.forEach((q, i) => circ.ops.push({ g: "measure", q: [q], c: cs[i], ...(cond ? { cond } : {}) }));
        continue;
      }
      if ((m = st.match(/^measure\s+(.+)$/))) { qref(m[1]).forEach((q) => circ.ops.push({ g: "measure", q: [q], c: -1 })); continue; }
      if ((m = st.match(/^reset\s+(.+)$/))) { qref(m[1]).forEach((q) => circ.ops.push({ g: "reset", q: [q], ...(cond ? { cond } : {}) })); continue; }
      if ((m = st.match(/^barrier\b(.*)$/))) { const a = m[1].trim(); circ.ops.push({ g: "barrier", q: a ? splitArgs(a).flatMap(qref) : [] }); continue; }
      const call = splitCall(st);
      if (!call) throw new Error("cannot read statement '" + st + "'");
      const params = call.params !== undefined ? splitArgs(call.params).map((e) => evalExpr(e)) : [];
      const refs = splitArgs(call.rest).map(qref);
      const len = Math.max(...refs.map((r) => r.length));
      for (let i = 0; i < len; i++) emit(call.name, params, refs.map((r) => (r.length === 1 ? r[0] : r[i])), cond);
    }
    if (!circ.n) throw new Error("no qubits declared (use  qreg q[2];  or  qubit[2] q;)");
    return circ;
  }
  function fmtParam(v) {
    const r = v / PI;
    for (const d of [1, 2, 3, 4, 6, 8, 12, 16, 32, 64]) {
      const k = r * d;
      if (Math.abs(k - Math.round(k)) < 1e-9 && Math.round(k) !== 0) {
        const num = Math.round(k);
        const n = num === 1 ? "pi" : num === -1 ? "-pi" : num + "*pi";
        return d === 1 ? n : n + "/" + d;
      }
    }
    return +v.toFixed(6) + "";
  }
  function toQASM(c) {
    const lines = ["OPENQASM 2.0;", 'include "qelib1.inc";', `qreg q[${c.n}];`];
    if (c.nc || c.ops.some((o) => o.g === "measure")) lines.push(`creg c[${c.nc || c.n}];`);
    for (const o of c.ops) {
      const pre = o.cond ? `if(c==${o.cond.val}) ` : "";
      if (o.g === "measure") lines.push(`${pre}measure q[${o.q[0]}] -> c[${o.c >= 0 ? o.c : o.q[0]}];`);
      else if (o.g === "barrier") lines.push(`barrier ${o.q.length ? o.q.map((q) => `q[${q}]`).join(",") : "q"};`);
      else if (o.g === "reset") lines.push(`${pre}reset q[${o.q[0]}];`);
      else lines.push(`${pre}${o.g}${o.p && o.p.length ? "(" + o.p.map(fmtParam).join(",") + ")" : ""} ${o.q.map((q) => `q[${q}]`).join(",")};`);
    }
    return lines.join("\n");
  }

  /* ------------------------------------------------------------------ running circuits */
  const isDynamic = (c) => {
    let measured = false;
    for (const o of c.ops) {
      if (o.cond || o.g === "reset") return true;
      if (o.g === "measure") measured = true;
      else if (measured && o.g !== "barrier") {
        // a gate after a measurement on a qubit that was measured makes the circuit dynamic
        return true;
      }
    }
    return false;
  };
  function stateOf(c, upto = Infinity, init = null) { // unitary part only (measurements skipped)
    const s = init ? init.clone() : new State(c.n);
    c.ops.slice(0, upto).forEach((o) => { if (GATES[o.g]) s.gate(o.g, o.q, o.p); });
    return s;
  }
  function condHolds(cond, cbits) {
    let v = 0; cond.bits.forEach((b, i) => { v |= (cbits[b] || 0) << i; });
    return v === cond.val;
  }
  function runShot(c, rand) {
    const s = new State(c.n), cbits = new Array(Math.max(c.nc, c.n)).fill(0);
    for (const o of c.ops) {
      if (o.cond && !condHolds(o.cond, cbits)) continue;
      if (o.g === "measure") { const r = s.measure(o.q[0], rand); cbits[o.c >= 0 ? o.c : o.q[0]] = r; }
      else if (o.g === "reset") s.reset(o.q[0], rand);
      else if (o.g !== "barrier") s.gate(o.g, o.q, o.p);
    }
    return { state: s, cbits };
  }
  /* counts keyed by the classical register printed c0 c1 … (left to right, same order as qubits) */
  function run(c, shots = 1024, seed = null) {
    const rand = rng(seed);
    const meas = c.ops.filter((o) => o.g === "measure");
    const nc = Math.max(c.nc, meas.length ? 1 + Math.max(...meas.map((o) => (o.c >= 0 ? o.c : o.q[0]))) : 0);
    const counts = {};
    if (!meas.length) return { counts: {}, state: stateOf(c), dynamic: false };
    if (!isDynamic(c)) {
      const s = stateOf(c);
      const p = s.probs(), N = s.dim, cdf = new Float64Array(N); let acc = 0;
      for (let i = 0; i < N; i++) { acc += p[i]; cdf[i] = acc; }
      for (let k = 0; k < shots; k++) {
        const r = rand() * acc; let lo = 0, hi = N - 1;
        while (lo < hi) { const mid = (lo + hi) >> 1; if (cdf[mid] < r) lo = mid + 1; else hi = mid; }
        const cb = new Array(nc).fill(0);
        meas.forEach((o) => { cb[o.c >= 0 ? o.c : o.q[0]] = (lo >> (c.n - 1 - o.q[0])) & 1; });
        const key = cb.join(""); counts[key] = (counts[key] || 0) + 1;
      }
      return { counts, state: s, dynamic: false };
    }
    let last = null;
    for (let k = 0; k < shots; k++) {
      const r = runShot(c, rand); last = r.state;
      const key = r.cbits.slice(0, nc).join(""); counts[key] = (counts[key] || 0) + 1;
    }
    return { counts, state: last, dynamic: true };
  }
  function unitary(c) {
    const N = 1 << c.n, U = [];
    for (let j = 0; j < N; j++) {
      const s = new State(c.n); s.re[0] = 0; s.re[j] = 1;
      c.ops.forEach((o) => { if (GATES[o.g]) s.gate(o.g, o.q, o.p); });
      U.push(s);
    }
    // U[col] holds column j; return rows of [re,im]
    return Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => [U[j].re[i], U[j].im[i]]));
  }
  /* |Tr(A† B)| / N : 1 when equal up to global phase */
  function unitaryOverlap(A, B) {
    const N = A.length; let r = 0, i2 = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const t = cmul(conj(A[i][j]), B[i][j]); r += t[0]; i2 += t[1]; }
    return Math.hypot(r, i2) / N;
  }
  function stateFromSpec(spec, n) {
    // "0.7071,0,0,0.7071" or "[[re,im],...]" or a ket expression like "|00>+|11>"
    spec = spec.trim();
    if (spec.startsWith("[")) return new State(n, JSON.parse(spec)).normalize();
    if (spec.includes("|")) {
      const s = new State(n); s.re[0] = 0;
      const re = /([+-]?)\s*(i)?\s*([\d.]*)\s*\|([01]+)>/g; let m;
      while ((m = re.exec(spec))) {
        const sign = m[1] === "-" ? -1 : 1, mag = m[3] ? parseFloat(m[3]) : 1, idx = parseInt(m[4], 2);
        if (m[2]) s.im[idx] += sign * mag; else s.re[idx] += sign * mag;
      }
      return s.normalize();
    }
    return new State(n, spec.split(",").map(Number)).normalize();
  }

  const QSim = { GATES, State, Density, CH, rng, parseQASM, toQASM, run, runShot, stateOf, unitary, unitaryOverlap, stateFromSpec,
    evalExpr, ketString, fmtC, fmtNum, fmtParam, bits, isDynamic, cx, cmul, cadd, cexp, conj, kron, controlled };
  if (typeof module !== "undefined" && module.exports) module.exports = QSim;
  else root.QSim = QSim;
})(typeof window !== "undefined" ? window : globalThis);
