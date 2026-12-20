"""qc — the course's small quantum-computing library (NumPy only).

It runs both on your own computer (python3 + numpy) and inside the course web pages (Pyodide).
Everything is deliberately transparent: a state is a NumPy vector, a gate is a NumPy matrix,
and every function is a few lines you can read.

Conventions (the same as the course text):
  * qubit 0 is the LEFTMOST qubit of a ket |q0 q1 ... q(n-1)>  (Nielsen & Chuang order);
    basis index i has qubit k's value in bit (n-1-k).  Qiskit uses the opposite order.
  * a gate on qubits [a, b] has its matrix written in the order |a b>, so CX on [control, target]
    is the block matrix diag(I, X).
"""
from __future__ import annotations

import math
import cmath
from functools import reduce
import numpy as np

__all__ = [
    "I", "X", "Y", "Z", "H", "S", "Sdg", "T", "Tdg", "SX", "CX", "CZ", "SWAP", "CCX",
    "Rx", "Ry", "Rz", "P", "U3", "controlled", "kron", "ket", "bra", "zero", "basis", "dagger",
    "is_unitary", "is_hermitian", "apply", "apply_gate", "operator_on", "Circuit", "probabilities",
    "measure", "sample", "expect", "pauli", "pauli_string", "bloch", "density", "partial_trace",
    "fidelity", "trace_distance", "purity", "von_neumann_entropy", "equal_up_to_phase", "show",
    "kraus_apply", "channels", "histogram", "plus", "minus", "bell",
]

# ----------------------------------------------------------------------------- basic matrices
I = np.eye(2, dtype=complex)
X = np.array([[0, 1], [1, 0]], dtype=complex)
Y = np.array([[0, -1j], [1j, 0]], dtype=complex)
Z = np.array([[1, 0], [0, -1]], dtype=complex)
H = np.array([[1, 1], [1, -1]], dtype=complex) / math.sqrt(2)
S = np.array([[1, 0], [0, 1j]], dtype=complex)
Sdg = S.conj().T
T = np.array([[1, 0], [0, cmath.exp(1j * math.pi / 4)]], dtype=complex)
Tdg = T.conj().T
SX = np.array([[1 + 1j, 1 - 1j], [1 - 1j, 1 + 1j]], dtype=complex) / 2


def Rx(theta: float) -> np.ndarray:
    """exp(-i theta X / 2)"""
    c, s = math.cos(theta / 2), math.sin(theta / 2)
    return np.array([[c, -1j * s], [-1j * s, c]], dtype=complex)


def Ry(theta: float) -> np.ndarray:
    """exp(-i theta Y / 2)"""
    c, s = math.cos(theta / 2), math.sin(theta / 2)
    return np.array([[c, -s], [s, c]], dtype=complex)


def Rz(theta: float) -> np.ndarray:
    """exp(-i theta Z / 2)"""
    return np.array([[cmath.exp(-1j * theta / 2), 0], [0, cmath.exp(1j * theta / 2)]], dtype=complex)


def P(lam: float) -> np.ndarray:
    """Phase gate diag(1, e^{i lam})"""
    return np.array([[1, 0], [0, cmath.exp(1j * lam)]], dtype=complex)


def U3(theta: float, phi: float, lam: float) -> np.ndarray:
    """The general single-qubit gate U(theta, phi, lam) of OpenQASM."""
    c, s = math.cos(theta / 2), math.sin(theta / 2)
    return np.array([[c, -cmath.exp(1j * lam) * s],
                     [cmath.exp(1j * phi) * s, cmath.exp(1j * (phi + lam)) * c]], dtype=complex)


def controlled(U: np.ndarray, n_controls: int = 1) -> np.ndarray:
    """The matrix of U controlled by n_controls qubits that come FIRST: diag(I, ..., I, U)."""
    d = U.shape[0] * 2 ** n_controls
    M = np.eye(d, dtype=complex)
    M[d - U.shape[0]:, d - U.shape[0]:] = U
    return M


CX = controlled(X)
CZ = controlled(Z)
SWAP = np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0], [0, 0, 0, 1]], dtype=complex)
CCX = controlled(X, 2)


def kron(*ms) -> np.ndarray:
    """Tensor (Kronecker) product of any number of vectors or matrices, left to right."""
    return reduce(np.kron, ms)


def dagger(M: np.ndarray) -> np.ndarray:
    return np.conj(np.asarray(M)).T


def is_unitary(M, tol: float = 1e-9) -> bool:
    M = np.asarray(M)
    return M.shape[0] == M.shape[1] and np.allclose(dagger(M) @ M, np.eye(M.shape[0]), atol=tol)


def is_hermitian(M, tol: float = 1e-9) -> bool:
    M = np.asarray(M)
    return np.allclose(M, dagger(M), atol=tol)


# ----------------------------------------------------------------------------- states
def ket(bits: str) -> np.ndarray:
    """ket('01') = |01>.  Also accepts '+', '-', 'r' (|+i>), 'l' (|-i>) per qubit, e.g. ket('+0')."""
    single = {"0": np.array([1, 0], dtype=complex), "1": np.array([0, 1], dtype=complex),
              "+": np.array([1, 1], dtype=complex) / math.sqrt(2), "-": np.array([1, -1], dtype=complex) / math.sqrt(2),
              "r": np.array([1, 1j], dtype=complex) / math.sqrt(2), "l": np.array([1, -1j], dtype=complex) / math.sqrt(2)}
    return kron(*[single[b] for b in bits])


def bra(bits: str) -> np.ndarray:
    return ket(bits).conj()


def zero(n: int) -> np.ndarray:
    v = np.zeros(2 ** n, dtype=complex)
    v[0] = 1
    return v


def basis(i: int, n: int) -> np.ndarray:
    v = np.zeros(2 ** n, dtype=complex)
    v[i] = 1
    return v


plus, minus = ket("+"), ket("-")


def bell(k: int = 0) -> np.ndarray:
    """The four Bell states: 0 Φ+, 1 Ψ+, 2 Φ-, 3 Ψ-."""
    return [(ket("00") + ket("11")), (ket("01") + ket("10")), (ket("00") - ket("11")), (ket("01") - ket("10"))][k] / math.sqrt(2)


# ----------------------------------------------------------------------------- gates on n qubits
def operator_on(U: np.ndarray, qubits, n: int) -> np.ndarray:
    """The full 2^n x 2^n matrix of the k-qubit gate U acting on `qubits` (in that order)."""
    qubits = list(qubits)
    k = len(qubits)
    N = 2 ** n
    M = np.zeros((N, N), dtype=complex)
    for col in range(N):
        e = np.zeros(N, dtype=complex)
        e[col] = 1
        M[:, col] = apply_gate(e, U, qubits)
    return M


def apply_gate(state: np.ndarray, U: np.ndarray, qubits) -> np.ndarray:
    """Apply a k-qubit gate U to `qubits` of a state vector without building the big matrix.

    Reshape the vector into an n-dimensional 2x2x...x2 tensor (axis k = qubit k), move the target axes
    to the front, multiply, and move them back.
    """
    qubits = list(qubits)
    n = int(round(math.log2(state.size)))
    k = len(qubits)
    if len(set(qubits)) != k:
        raise ValueError("a gate cannot act twice on the same qubit")
    psi = np.asarray(state, dtype=complex).reshape([2] * n)
    psi = np.moveaxis(psi, qubits, list(range(k)))
    shape = psi.shape
    psi = (np.asarray(U, dtype=complex) @ psi.reshape(2 ** k, -1)).reshape(shape)
    psi = np.moveaxis(psi, list(range(k)), qubits)
    return psi.reshape(-1)


def apply(state, U, *qubits):
    """apply(psi, H, 0)  or  apply(psi, CX, 0, 1)"""
    return apply_gate(state, U, qubits)


# ----------------------------------------------------------------------------- circuits
_GATES1 = {"i": I, "id": I, "x": X, "y": Y, "z": Z, "h": H, "s": S, "sdg": Sdg, "t": T, "tdg": Tdg, "sx": SX}
_GATESP = {"rx": Rx, "ry": Ry, "rz": Rz, "p": P, "u": U3, "u3": U3}


class Circuit:
    """A tiny circuit builder:  Circuit(2).h(0).cx(0, 1)

    .state()       the final state vector (measurements ignored)
    .unitary()     the circuit's matrix
    .run(shots)    sample measurement results {'00': 510, '11': 514}
    .qasm()        OpenQASM 2.0 text (paste it into the course's circuit composer)
    """

    def __init__(self, n: int):
        self.n = n
        self.ops: list[tuple] = []  # (name, qubits, matrix, params)

    def _add(self, name, U, qubits, params=()):
        for q in qubits:
            if not 0 <= q < self.n:
                raise IndexError(f"qubit {q} does not exist in a {self.n}-qubit circuit")
        self.ops.append((name, tuple(qubits), np.asarray(U, dtype=complex), tuple(params)))
        return self

    def gate(self, U, *qubits, name="unitary"):
        U = np.asarray(U, dtype=complex)
        if U.shape != (2 ** len(qubits),) * 2:
            raise ValueError(f"a {U.shape} matrix cannot act on {len(qubits)} qubit(s)")
        return self._add(name, U, qubits)

    def __getattr__(self, name):
        lname = name.lower()
        if lname in _GATES1:
            return lambda q: self._add(lname, _GATES1[lname], (q,))
        if lname in _GATESP:
            f = _GATESP[lname]
            return lambda *a: self._add(lname, f(*a[:-1]), (a[-1],), a[:-1])
        raise AttributeError(name)

    def cx(self, c, t): return self._add("cx", CX, (c, t))
    cnot = cx
    def cz(self, c, t): return self._add("cz", CZ, (c, t))
    def cy(self, c, t): return self._add("cy", controlled(Y), (c, t))
    def ch(self, c, t): return self._add("ch", controlled(H), (c, t))
    def cp(self, lam, c, t): return self._add("cp", controlled(P(lam)), (c, t), (lam,))
    def crx(self, th, c, t): return self._add("crx", controlled(Rx(th)), (c, t), (th,))
    def cry(self, th, c, t): return self._add("cry", controlled(Ry(th)), (c, t), (th,))
    def crz(self, th, c, t): return self._add("crz", controlled(Rz(th)), (c, t), (th,))
    def swap(self, a, b): return self._add("swap", SWAP, (a, b))
    def ccx(self, a, b, t): return self._add("ccx", CCX, (a, b, t))
    toffoli = ccx
    def rzz(self, th, a, b): return self._add("rzz", np.diag(np.exp(-1j * th / 2 * np.array([1, -1, -1, 1]))), (a, b), (th,))
    def measure_all(self): return self._add("measure", None, tuple(range(self.n)))

    def __len__(self):
        return len(self.ops)

    def depth(self) -> int:
        level = [0] * self.n
        for name, qs, *_ in self.ops:
            if name == "measure":
                continue
            d = max(level[q] for q in qs) + 1
            for q in qs:
                level[q] = d
        return max(level) if level else 0

    def count_ops(self) -> dict:
        out: dict = {}
        for name, *_ in self.ops:
            out[name] = out.get(name, 0) + 1
        return out

    def state(self, init=None) -> np.ndarray:
        psi = zero(self.n) if init is None else np.asarray(init, dtype=complex).copy()
        for name, qs, U, _ in self.ops:
            if name != "measure":
                psi = apply_gate(psi, U, qs)
        return psi

    def unitary(self) -> np.ndarray:
        N = 2 ** self.n
        return np.column_stack([self.state(basis(i, self.n)) for i in range(N)])

    def run(self, shots: int = 1024, seed=None) -> dict:
        return sample(self.state(), shots, seed=seed)

    def inverse(self) -> "Circuit":
        c = Circuit(self.n)
        for name, qs, U, p in reversed(self.ops):
            if name != "measure":
                c.ops.append((name + "†", qs, dagger(U), p))
        return c

    def qasm(self) -> str:
        lines = ["OPENQASM 2.0;", 'include "qelib1.inc";', f"qreg q[{self.n}];", f"creg c[{self.n}];"]
        for name, qs, U, p in self.ops:
            if name == "measure":
                lines += [f"measure q[{q}] -> c[{q}];" for q in qs]
                continue
            if name.endswith("†") or name == "unitary":
                raise ValueError("this circuit contains a custom or inverted gate that has no OpenQASM name")
            ps = "(" + ",".join(repr(float(x)) for x in p) + ")" if p else ""
            lines.append(f"{name}{ps} " + ",".join(f"q[{q}]" for q in qs) + ";")
        return "\n".join(lines)

    def draw(self) -> str:
        """A plain-text drawing of the circuit."""
        cols = [["─" * 5 for _ in range(self.n)]]
        for name, qs, U, p in self.ops:
            col = ["─────"] * self.n
            lo, hi = min(qs), max(qs)
            for q in range(lo, hi + 1):
                col[q] = "──┼──"
            if len(qs) == 1 or name in ("rzz", "swap", "unitary"):
                for q in qs:
                    label = name.upper()[:3] if name != "measure" else "M"
                    col[q] = f"┤{label:^3}├"
            else:
                for q in qs[:-1]:
                    col[q] = "──●──"
                lab = {"cx": "X", "ccx": "X", "cz": "●", "cy": "Y", "ch": "H"}.get(name, name[1:].upper()[:3])
                col[qs[-1]] = f"┤{lab:^3}├" if lab != "●" else "──●──"
                if name == "cx" or name == "ccx":
                    col[qs[-1]] = "──⊕──"
            cols.append(col)
        return "\n".join(f"q{q}: " + "".join(c[q] for c in cols) + "─" for q in range(self.n))

    def __repr__(self):
        return self.draw()


# ----------------------------------------------------------------------------- measurement
def probabilities(state) -> np.ndarray:
    return np.abs(np.asarray(state)) ** 2


def measure(state, qubit: int, rng=None):
    """Measure one qubit in the Z basis. Returns (outcome, post-measurement state)."""
    rng = np.random.default_rng(rng)
    psi = np.asarray(state, dtype=complex)
    n = int(round(math.log2(psi.size)))
    t = psi.reshape([2] * n)
    p1 = float(np.sum(np.abs(np.take(t, 1, axis=qubit)) ** 2))
    out = int(rng.random() < p1)
    t = t.copy()
    idx = [slice(None)] * n
    idx[qubit] = 1 - out
    t[tuple(idx)] = 0
    t = t / math.sqrt(p1 if out else 1 - p1)
    return out, t.reshape(-1)


def sample(state, shots: int = 1024, seed=None, qubits=None) -> dict:
    """Simulate `shots` measurements of every qubit (or of `qubits`). Returns {'01': count, ...}."""
    p = probabilities(state)
    p = p / p.sum()
    n = int(round(math.log2(p.size)))
    rng = np.random.default_rng(seed)
    out = rng.choice(p.size, size=shots, p=p)
    counts: dict = {}
    for i in out:
        b = format(int(i), f"0{n}b")
        if qubits is not None:
            b = "".join(b[q] for q in qubits)
        counts[b] = counts.get(b, 0) + 1
    return dict(sorted(counts.items()))


def histogram(counts: dict, width: int = 40) -> str:
    """A text bar chart of measurement counts."""
    total = sum(counts.values())
    lines = []
    for k in sorted(counts):
        v = counts[k]
        lines.append(f"{k} {'█' * round(width * v / total):<{width}} {v:5d}  ({v / total:.3f})")
    return "\n".join(lines)


_PAULI = {"I": I, "X": X, "Y": Y, "Z": Z}


def pauli(s: str) -> np.ndarray:
    """pauli('XZI') = X ⊗ Z ⊗ I."""
    return kron(*[_PAULI[c] for c in s.upper()])


pauli_string = pauli


def expect(state, op) -> float:
    """<psi|op|psi>; op may be a matrix or a Pauli string such as 'ZZ'.  Also works for density matrices."""
    op = pauli(op) if isinstance(op, str) else np.asarray(op)
    s = np.asarray(state)
    if s.ndim == 2:
        return float(np.real(np.trace(s @ op)))
    return float(np.real(np.vdot(s, op @ s)))


def bloch(state_or_rho, qubit: int = 0) -> np.ndarray:
    """Bloch vector (x, y, z) of one qubit (a pure state, or a density matrix)."""
    s = np.asarray(state_or_rho)
    rho = density(s) if s.ndim == 1 else s
    n = int(round(math.log2(rho.shape[0])))
    if n > 1:
        rho = partial_trace(rho, keep=[qubit])
    return np.real(np.array([np.trace(rho @ X), np.trace(rho @ Y), np.trace(rho @ Z)]))


# ----------------------------------------------------------------------------- density matrices
def density(state) -> np.ndarray:
    s = np.asarray(state, dtype=complex)
    return np.outer(s, s.conj())


def partial_trace(rho, keep) -> np.ndarray:
    """Reduced density matrix of the qubits in `keep` (sorted order)."""
    rho = np.asarray(rho, dtype=complex)
    if rho.ndim == 1:
        rho = density(rho)
    n = int(round(math.log2(rho.shape[0])))
    keep = sorted(keep)
    trace_out = [q for q in range(n) if q not in keep]
    t = rho.reshape([2] * (2 * n))
    # trace out from the highest index down so remaining axis numbers stay valid
    cur = n
    for q in sorted(trace_out, reverse=True):
        t = np.trace(t, axis1=q, axis2=q + cur)
        cur -= 1
    d = 2 ** len(keep)
    return t.reshape(d, d)


def purity(rho) -> float:
    rho = np.asarray(rho)
    return float(np.real(np.trace(rho @ rho)))


def von_neumann_entropy(rho, base: float = 2) -> float:
    w = np.linalg.eigvalsh(np.asarray(rho))
    w = w[w > 1e-12]
    return float(-np.sum(w * np.log(w)) / math.log(base))


def _sqrtm_psd(A):
    w, V = np.linalg.eigh(A)
    w = np.clip(w, 0, None)
    return (V * np.sqrt(w)) @ dagger(V)


def fidelity(a, b) -> float:
    """Fidelity between states (vectors) or density matrices: |<a|b>|^2 for pure states, (Tr sqrt(sqrt(r) s sqrt(r)))^2 in general."""
    a, b = np.asarray(a), np.asarray(b)
    if a.ndim == 1 and b.ndim == 1:
        return float(abs(np.vdot(a, b)) ** 2)
    if a.ndim == 1:
        return float(np.real(np.vdot(a, b @ a)))
    if b.ndim == 1:
        return float(np.real(np.vdot(b, a @ b)))
    r = _sqrtm_psd(a)
    return float(np.real(np.trace(_sqrtm_psd(r @ b @ r))) ** 2)


def trace_distance(a, b) -> float:
    a = density(a) if np.asarray(a).ndim == 1 else np.asarray(a)
    b = density(b) if np.asarray(b).ndim == 1 else np.asarray(b)
    return float(0.5 * np.sum(np.abs(np.linalg.eigvalsh(a - b))))


def equal_up_to_phase(a, b, tol: float = 1e-7) -> bool:
    """True if two vectors (or matrices) differ only by a global phase e^{i phi}."""
    a, b = np.asarray(a, dtype=complex).reshape(-1), np.asarray(b, dtype=complex).reshape(-1)
    if a.shape != b.shape:
        return False
    k = np.argmax(np.abs(a))
    if abs(a[k]) < tol or abs(b[k]) < tol:
        return np.allclose(a, b, atol=tol)
    ph = b[k] / a[k]
    return abs(abs(ph) - 1) < 1e-6 and np.allclose(a * ph, b, atol=tol)


def kraus_apply(rho, kraus_ops, qubits=None) -> np.ndarray:
    """Apply a channel given by Kraus operators (acting on `qubits` of a bigger register if given)."""
    rho = np.asarray(rho, dtype=complex)
    n = int(round(math.log2(rho.shape[0])))
    out = np.zeros_like(rho)
    for K in kraus_ops:
        Kf = K if qubits is None else operator_on(K, qubits, n)
        out += Kf @ rho @ dagger(Kf)
    return out


class channels:
    """Kraus operators of the standard single-qubit noise channels."""

    @staticmethod
    def bit_flip(p):
        return [math.sqrt(1 - p) * I, math.sqrt(p) * X]

    @staticmethod
    def phase_flip(p):
        return [math.sqrt(1 - p) * I, math.sqrt(p) * Z]

    @staticmethod
    def depolarizing(p):
        """rho -> (1-p) rho + p I/2"""
        return [math.sqrt(1 - 3 * p / 4) * I, math.sqrt(p / 4) * X, math.sqrt(p / 4) * Y, math.sqrt(p / 4) * Z]

    @staticmethod
    def amplitude_damping(g):
        return [np.array([[1, 0], [0, math.sqrt(1 - g)]], dtype=complex), np.array([[0, math.sqrt(g)], [0, 0]], dtype=complex)]

    @staticmethod
    def phase_damping(lam):
        return [np.array([[1, 0], [0, math.sqrt(1 - lam)]], dtype=complex), np.array([[0, 0], [0, math.sqrt(lam)]], dtype=complex)]


# ----------------------------------------------------------------------------- printing
def _fmt(z: complex, digits: int = 3) -> str:
    r, i = round(z.real, digits), round(z.imag, digits)
    r = 0.0 if r == 0 else r
    i = 0.0 if i == 0 else i
    if i == 0:
        return f"{r:g}"
    if r == 0:
        return f"{i:g}j"
    return f"({r:g}{i:+g}j)"


def show(state, digits: int = 3, tol: float = 1e-9) -> str:
    """Return a ket-notation string such as '0.707|00> + 0.707|11>'."""
    s = np.asarray(state).reshape(-1)
    n = int(round(math.log2(s.size)))
    terms = [f"{_fmt(a, digits)}|{format(i, f'0{n}b')}>" for i, a in enumerate(s) if abs(a) > tol]
    return " + ".join(terms).replace("+ -", "- ") if terms else "0"
