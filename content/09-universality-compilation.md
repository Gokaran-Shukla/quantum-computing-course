---
title: "Universality and Compilation"
part: Part I · Foundations
focus: ★★☆ Important
time: 9 h
summary: Why a handful of gates can build any computation, and how real compilers do it. Exact universality of CNOT plus single-qubit gates via two-level unitaries and Givens rotations; finite universal gate sets such as Clifford+T and why the Clifford group alone is not enough; the Solovay–Kitaev theorem and number-theoretic synthesis; the counting argument showing that almost every unitary needs exponentially many gates; error budgets for approximate compilation; and the compilation pipeline (decomposition, layout and routing on restricted connectivity, optimisation). Project - a small transpiler that decomposes, routes onto a line of qubits with SWAPs, optimises, and proves its output equivalent.
tag: Why a handful of gates is enough, and how a compiler uses them well.
first: 1,2,5
---

You now know dozens of gates. Which of them do you actually *need*? This module proves that CNOT plus single-qubit gates can build **any** unitary exactly, that a **finite** set such as $\{H, T, \text{CNOT}\}$ can approximate any unitary efficiently, and that almost every unitary is nevertheless astronomically expensive. Then it opens the black box of the **compiler** that turns your circuit into pulses on a chip with limited connectivity.

:::start
plain: Twenty-six letters are enough for every book, although most random strings of letters mean nothing. In the same way a few gates are enough for every quantum computation, although most conceivable computations would need absurdly long circuits.
can: say what "universal" means, exactly and approximately
can: explain the Solovay–Kitaev theorem
can: follow a circuit through a compiler
words: universal gate set, Solovay–Kitaev theorem, transpiler, T count, Clifford group, circuit optimisation, coupling map
:::

## 9.1 Exact universality: two-level unitaries

**Theorem.** Any unitary on $n$ qubits can be written exactly as a product of CNOTs and single-qubit gates.

The proof has two steps.

**Step 1: two-level unitaries.** A **two-level unitary** acts non-trivially on only two basis states $\ket i,\ket j$, like a $2\times2$ unitary embedded in a big identity matrix. Every $d\times d$ unitary is a product of at most $d(d-1)/2$ of them, times a diagonal matrix of phases. The construction is Gaussian elimination with rotations: choose a two-level **Givens rotation** on rows $(0, i)$ that zeroes entry $U_{i0}$ using $U_{00}$; do this for $i = d-1,\dots,1$ until the first column is $e_0$ (up to a phase); then repeat on the remaining $(d-1)\times(d-1)$ block.

**Step 2: each two-level unitary from CNOTs and single-qubit gates.** If $i$ and $j$ differ in one bit, the two-level unitary is a single-qubit gate on that bit **controlled** by all the other bits taking their values in $i$ (Module 08 shows how to build multi-controlled gates). If they differ in several bits, a **Gray code** path of CNOTs first permutes $\ket i$ next to $\ket j$, then the controlled gate acts, and the path is undone.

This proof is constructive but wasteful: $O(4^n)$ two-level gates, each costing $O(n^2)$ or more CNOTs. Better constructions (quantum Shannon decomposition) reach about $\tfrac{23}{48}4^n$ CNOTs, within a factor of two of the lower bound $\lceil\tfrac14(4^n - 3n - 1)\rceil$ (Shende, Markov and Bullock 2004). **Generic unitaries need exponentially many gates**; Section 9.4 shows that this is unavoidable, not a weakness of the method.

:::exercise A Givens rotation
Write `givens(a, b)` returning a $2\times2$ **unitary** $G$ with $G\begin{pmatrix}a\\b\end{pmatrix} = \begin{pmatrix}r\\0\end{pmatrix}$ and $r = \sqrt{|a|^2+|b|^2}\ge0$ real. If $a = b = 0$ return the identity.

```python starter
import numpy as np

def givens(a, b):
    return np.eye(2, dtype=complex)
```

```python solution
import numpy as np

def givens(a, b):
    r = np.hypot(abs(a), abs(b))
    if r < 1e-15:
        return np.eye(2, dtype=complex)
    return np.array([[np.conj(a), np.conj(b)], [-b, a]], dtype=complex) / r
```

```python tests
import numpy as np
rng = np.random.default_rng(0)
for _ in range(20):
    a, b = rng.normal(size=2) + 1j * rng.normal(size=2)
    G = givens(a, b)
    v = G @ np.array([a, b])
    check(np.allclose(G.conj().T @ G, np.eye(2)) and np.isclose(v[1], 0) and np.isclose(v[0], np.hypot(abs(a), abs(b))), f"G (a, b) = (r, 0) with r real for a = {a:.2f}, b = {b:.2f}")
    if not np.isclose(v[1], 0):
        break
check_close(givens(0, 1j) @ np.array([0, 1j]), [1, 0], "a = 0 works")
check_close(givens(0, 0), np.eye(2), "the zero vector gives the identity")
```

**Line by line.** The first row $(\bar a, \bar b)/r$ takes the inner product with $(a,b)$, giving $(|a|^2+|b|^2)/r = r$. The second row $(-b, a)/r$ is orthogonal to the first and gives $(-ba + ab)/r = 0$. The two rows are orthonormal, so $G$ is unitary, and $\det G = (|a|^2+|b|^2)/r^2 = 1$. This is the complex Givens rotation used in QR decompositions, and here the building block of exact synthesis.
:::

:::exercise Decompose a unitary into two-level unitaries
Write `two_level_decompose(U)` returning a list of tuples `(i, j, V)`, each meaning the two-level unitary that applies the $2\times2$ matrix `V` to basis states $\ket i,\ket j$, plus a final diagonal matrix `D`, such that
$U = T_1 T_2\cdots T_m D$ where $T_k$ is the two-level matrix built from the $k$-th tuple. Use Givens rotations to clear each column below the diagonal, from the bottom up. Return `(tuples, D)`. Use at most $d(d-1)/2$ tuples.

```python starter
import numpy as np

def two_level_decompose(U):
    U = np.asarray(U, dtype=complex)
    return [], U
```

```python solution
import numpy as np

def givens(a, b):
    r = np.hypot(abs(a), abs(b))
    if r < 1e-15:
        return np.eye(2, dtype=complex)
    return np.array([[np.conj(a), np.conj(b)], [-b, a]], dtype=complex) / r

def embed(V, i, j, d):
    T = np.eye(d, dtype=complex)
    T[np.ix_([i, j], [i, j])] = V
    return T

def two_level_decompose(U):
    W = np.asarray(U, dtype=complex).copy()
    d = W.shape[0]
    tuples = []
    for col in range(d - 1):
        for row in range(d - 1, col, -1):
            if abs(W[row, col]) < 1e-14:
                continue
            G = givens(W[col, col], W[row, col])
            W = embed(G, col, row, d) @ W              # zero W[row, col]
            tuples.append((col, row, G.conj().T))      # U = (product of G^dagger) W
    return tuples, W                                   # W is now diagonal
```

```python tests
import numpy as np
def rebuild(tuples, D):
    d = D.shape[0]; M = np.eye(d, dtype=complex)
    for i, j, V in tuples:
        T = np.eye(d, dtype=complex); T[np.ix_([i, j], [i, j])] = V; M = M @ T
    return M @ D
rng = np.random.default_rng(1)
for d in (2, 4, 8):
    Q, R = np.linalg.qr(rng.normal(size=(d, d)) + 1j * rng.normal(size=(d, d)))
    U = Q * (np.diag(R) / abs(np.diag(R)))
    tuples, D = two_level_decompose(U)
    check_close(rebuild(tuples, D), U, f"d = {d}: U = T1 T2 ... Tm D")
    check(np.allclose(D, np.diag(np.diag(D))), f"d = {d}: the remaining factor D is diagonal")
    check(len(tuples) <= d * (d - 1) // 2, f"d = {d}: at most d(d-1)/2 = {d * (d - 1) // 2} two-level factors (used {len(tuples)})")
    check(all(np.allclose(V.conj().T @ V, np.eye(2)) for _, _, V in tuples), f"d = {d}: every factor is unitary")
```

**Line by line.**

- For each column `col`, we zero the entries below the diagonal from the bottom up. Each Givens rotation mixes row `col` with row `row`, so it doesn't disturb the zeros already made in earlier columns: those rows have zeros in all earlier columns, and so does row `col`, because the matrix is unitary.
- `W = embed(G, col, row, d) @ W` applies $G$ to rows `col` and `row` only. We record $G^\dagger$, because if $G_m\cdots G_1U = W$ then $U = G_1^\dagger\cdots G_m^\dagger W$, which is the order `rebuild` multiplies in.
- After all columns are cleared, $W$ is upper triangular **and** unitary, so it is diagonal: a matrix of phases.
- At most one rotation per below-diagonal entry gives at most $d(d-1)/2$ factors. For $n$ qubits that is about $2^{2n-1}$, the exponential cost of generic synthesis.
:::

## 9.2 Finite universal gate sets

A real computer has a **finite** set of calibrated gates, so you cannot implement $R_z(\theta)$ for every real $\theta$ exactly. A finite gate set is **universal** if products of its gates are **dense** in the unitary group: every unitary can be approximated to any precision $\epsilon$.

- **Clifford+T** ($H$, $S$, CNOT, $T$) is universal. It is the standard fault-tolerant gate set, because Clifford gates are cheap in error-correcting codes and $T$ gates can be supplied by magic-state distillation (Module 24).
- **$\{H, T, \text{CNOT}\}$** suffices, since $S = T^2$.
- **$\{H, \text{Toffoli}\}$** is universal for real-amplitude quantum computation, which is enough to simulate everything (Shi 2003; Aharonov 2003).
- **Clifford gates alone are not universal**: they form a finite group (up to phase) on any number of qubits, and they are efficiently simulable classically (Gottesman–Knill, Module 23).

Density comes from irrational rotations. Module 04's project showed that $THTH$ is a rotation by an irrational multiple of $\pi$, so its powers approach every rotation about its axis. A second irrational rotation about a different axis then generates everything by the Euler decomposition.

:::widget htapprox
:::

:::quiz multi
Which of these gate sets are universal for quantum computation (with approximation allowed)?
- [x] $\{H, T, \text{CNOT}\}$
- [ ] $\{H, S, \text{CNOT}\}$
- [x] $\{H, \text{Toffoli}\}$
- [x] $\{\text{CNOT}\}\cup\{\text{all single-qubit gates}\}$
- [ ] $\{X, \text{Toffoli}\}$
> $\{H, S, \text{CNOT}\}$ generates only the Clifford group: finite and classically simulable. $\{X,\text{Toffoli}\}$ only permutes basis states, which is classical reversible computing. $\{H, \text{Toffoli}\}$ is universal in the encoded sense (real amplitudes, one extra qubit). CNOT with all single-qubit gates is exactly universal.
:::

:::quiz single
Why is the T gate so important in fault-tolerant quantum computing?
- [ ] It is the only gate that can create entanglement
- [x] Adding it to the (cheap, classically simulable) Clifford gates makes the set universal, but it is costly to implement fault-tolerantly
- [ ] It is its own inverse
- [ ] Hardware implements it with zero error
> Most error-correcting codes implement Clifford gates transversally or with lattice surgery cheaply, but no code can do a universal set transversally (the Eastin–Knill theorem). $T$ gates are made with **magic-state distillation**, which dominates the cost of fault-tolerant algorithms. Hence the focus on T-counts.
:::

## 9.3 The Solovay–Kitaev theorem and better synthesis

How long must a sequence of gates from a finite universal set be to approximate a given gate to error $\epsilon$? Brute force (the widget above) needs an exponential search. The **Solovay–Kitaev theorem** guarantees much more:

**Theorem (Solovay–Kitaev).** If a finite set of single-qubit gates, closed under inverses, generates a dense subgroup of $SU(2)$, then every $U\in SU(2)$ can be approximated to error $\epsilon$ by a sequence of length $O(\log^c(1/\epsilon))$, and the sequence can be found in time $O(\log^{c'}(1/\epsilon))$. Dawson and Nielsen's version has $c\approx3.97$; later refinements lowered the exponent.

The idea is recursive. Suppose you can approximate everything to error $\epsilon_{k-1}$. Take the best approximation $U_{k-1}$ of $U$; the remaining error $\Delta = UU_{k-1}^\dagger$ is close to $I$. Write $\Delta$ as a **group commutator** $VWV^\dagger W^\dagger$ of two rotations of size $O(\sqrt{\epsilon_{k-1}})$, approximate $V$ and $W$ recursively, and the commutator's error is only $O(\epsilon_{k-1}^{3/2})$. Each level multiplies the length by 5 and raises the precision to the power $\tfrac32$, which gives the polylogarithmic bound.

For practical work there are much better tools. Clifford+T approximations of $R_z(\theta)$ found with **number theory** (the structure of $\mathbb Z[\tfrac1{\sqrt2}, i]$) need about $3\log_2(1/\epsilon)$ T gates, close to the information-theoretic lower bound of about $\log_2(1/\epsilon)$ times a constant, and they are found in polynomial time (Ross and Selinger 2016). Precision $10^{-10}$ costs about 100 T gates per rotation, which is why rotation-heavy algorithms are expensive on fault-tolerant hardware.

**Error budgets.** If a circuit has $m$ gates and each is approximated to error $\epsilon/m$ (in operator norm), the whole circuit has error at most $\epsilon$, because errors in unitary circuits add up at worst linearly: $\lVert U_m\cdots U_1 - V_m\cdots V_1\rVert\le\sum_k\lVert U_k-V_k\rVert$. So approximate compilation costs only a logarithmic factor: $O(m\log^c(m/\epsilon))$ gates in total.

:::quiz single
A circuit has $10^6$ rotation gates and you want total error at most $10^{-3}$. Roughly how precisely must each rotation be synthesised?
- [ ] $10^{-3}$
- [x] $10^{-9}$
- [ ] $10^{-6}$
- [ ] $10^{-18}$
> Errors add at most linearly, so a per-gate error of $10^{-3}/10^6 = 10^{-9}$ is enough. With about $3\log_2(10^9)\approx 90$ T gates per rotation, the circuit needs about $10^8$ T gates, a typical early-fault-tolerant workload.
:::

## 9.4 Almost every unitary is exponentially hard

**Counting argument (Knill 1995).** Suppose a gate set has $g$ gates, each acting on at most two qubits. On $n$ qubits there are at most $g\,n^2$ choices per step, so at most $(g n^2)^m$ circuits of $m$ gates. Each circuit's unitary can approximate only a ball of radius $\epsilon$ in the unitary group, which has dimension $D = 4^n - 1$, so covering it needs about $(1/\epsilon)^D$ balls. Therefore

$$(g n^2)^m \gtrsim \epsilon^{-D} \quad\Longrightarrow\quad m \gtrsim \frac{(4^n-1)\log(1/\epsilon)}{\log(g n^2)} .$$

Almost all unitaries need exponentially many gates; the same counting applies to preparing almost all states ($\sim2^n$ gates). The unitaries a quantum computer can implement efficiently are a tiny, special set. Quantum algorithms are valuable exactly because they find useful problems whose solution lies in that set.

:::exercise The counting lower bound
Write `min_gates(n, g, eps)` returning the smallest integer $m$ with $(g n^2)^m\ge\epsilon^{-(4^n-1)}$, that is $m = \lceil (4^n-1)\ln(1/\epsilon)/\ln(gn^2)\rceil$. Use logarithms (the numbers are astronomically large).

```python starter
import math

def min_gates(n, g, eps):
    return n
```

```python solution
import math

def min_gates(n, g, eps):
    return math.ceil((4 ** n - 1) * math.log(1 / eps) / math.log(g * n * n))
```

```python tests
import math
check(min_gates(1, 4, 0.01) == math.ceil(3 * math.log(100) / math.log(4)), "one qubit, 4 gates, eps = 0.01")
m10 = min_gates(10, 4, 1e-3)
check(m10 > 10 ** 6, f"10 qubits already need more than a million gates for a generic unitary (bound: {m10:,})")
check(min_gates(20, 4, 1e-3) / min_gates(10, 4, 1e-3) > 1e5, "the bound grows by a factor of about 4^10 from 10 to 20 qubits")
check(min_gates(5, 4, 1e-6) > min_gates(5, 4, 1e-3), "higher precision needs more gates")
```

**Line by line.** Taking logarithms of $(gn^2)^m\ge\epsilon^{-(4^n-1)}$ gives $m\ln(gn^2)\ge(4^n-1)\ln(1/\epsilon)$; we divide and round up. Python integers handle $4^{20}$ exactly, and `math.log` converts to floating point only after that. For 10 qubits the bound is already in the millions; at 50 qubits it exceeds $10^{29}$. Generic unitaries are out of reach for any computer, quantum or classical.
:::

## 9.5 The compilation pipeline

A quantum compiler (often called a **transpiler**) turns an abstract circuit into one the hardware can run:

1. **Decomposition** (unrolling): rewrite every gate in the native gate set, for example Toffoli → 6 CNOTs + T gates, SWAP → 3 CNOTs, any single-qubit gate → $R_z\sqrt XR_z\sqrt XR_z$ (Module 06).
2. **Layout**: choose which physical qubit holds each logical qubit, ideally putting frequently interacting qubits next to each other and avoiding noisy ones.
3. **Routing**: real chips have a **coupling map** (a line, heavy-hex lattice, square grid, or all-to-all for trapped ions). A two-qubit gate between non-neighbours needs SWAPs, and the layout changes as qubits move. Finding the minimum number of SWAPs is NP-hard, so routers use heuristics such as SABRE.
4. **Optimisation**: cancel adjacent inverse gates, merge single-qubit runs into one $U$, commute gates to expose cancellations, resynthesise blocks (two-qubit blocks need at most 3 CNOTs).
5. **Scheduling**: assign times, insert dynamical-decoupling pulses into idle periods, and translate gates to pulses.

:::challenge Route a CNOT on a line
target: qasm:qreg q[3]; cx q[0],q[2];
gates: cx
max: 4
n: 3
coupling: 0-1,1-2

On a chip whose qubits are connected in a line 0–1–2, implement $\text{CNOT}_{0\to2}$ using only CNOTs between neighbours (0–1 and 1–2). The middle qubit must end up unchanged.

```qasm solution
cx q[1],q[2];
cx q[0],q[1];
cx q[1],q[2];
cx q[0],q[1];
```
Track basis states $\ket{a,b,c}$: the first CNOT gives $c\oplus b$; the second $b\oplus a$; the third $c\oplus b\oplus(b\oplus a) = c\oplus a$; the fourth restores $b$. Net: $c\to c\oplus a$ with $a$ and $b$ unchanged. Four CNOTs, versus seven for "SWAP(0,1), CNOT, SWAP(0,1)" done naively (or the cheaper "SWAP then leave the layout permuted" used by routers).
:::

:::challenge A controlled-Hadamard from Ry and CNOT
target: qasm:qreg q[2]; ch q[0],q[1];
gates: ry,cx
max: 3
n: 2

Many native gate sets have no controlled-$H$. Build it from $R_y$ rotations and one CNOT.

```qasm solution
ry(pi/4) q[1];
cx q[0],q[1];
ry(-pi/4) q[1];
```
$H$ is a $\pi$ rotation about $(x+z)/\sqrt2$, and $R_y(-\tfrac\pi4)$ rotates the $x$-axis onto that axis. So $H = R_y(-\tfrac\pi4)\,X\,R_y(\tfrac\pi4)$, and $C(H) = (I\otimes R_y(-\tfrac\pi4))\,\text{CNOT}\,(I\otimes R_y(\tfrac\pi4))$: in time order $R_y(\tfrac\pi4)$, CNOT, $R_y(-\tfrac\pi4)$. When the control is 0 the rotations cancel. Because $H$ has eigenvalues $\pm1$, one CNOT is enough (Module 08, challenge question 3).
:::

:::challenge A negatively controlled Toffoli
target: qasm:qreg q[3]; x q[0]; ccx q[0],q[1],q[2]; x q[0];
gates: x,ccx,cx
max: 3
n: 3

Flip qubit 2 exactly when qubit 0 is **0** and qubit 1 is 1.

```qasm solution
x q[0];
ccx q[0],q[1],q[2];
x q[0];
```
A control that triggers on 0 (drawn as an open circle) is an ordinary control conjugated by $X$. Compilers fuse such $X$ pairs with neighbouring gates, or absorb them into the classical description of an oracle.
:::

:::quiz multi
Which steps can a transpiler use to reduce the CNOT count of a circuit?
- [x] Cancelling two identical adjacent CNOTs
- [x] Resynthesising a two-qubit block with at most 3 CNOTs
- [x] Choosing an initial layout that places interacting qubits next to each other
- [ ] Replacing every CNOT with a SWAP
- [x] Commuting gates past each other to bring cancelling pairs together
> SWAPs cost three CNOTs each, so they increase the count. A good layout reduces routing SWAPs; commutation and resynthesis expose and remove redundancy.
:::

## 9.6 How far can a compiled circuit drift?

A compiler replaces each ideal gate $U_j$ by an approximation $V_j$ with a small error $\|U_j - V_j\|\le\epsilon_j$. After a million gates, is the result still any good? Yes, and the reason is one of the most useful inequalities in the field:

$$\|U_m\cdots U_1 - V_m\cdots V_1\|\ \le\ \sum_{j=1}^m\|U_j - V_j\| .$$

**Errors add up. They don't multiply or explode.** The proof is a short trick: exchange the gates one after the other and look at each single exchange. Because unitaries don't stretch anything, the gates before and after can't enlarge the difference.

**And the results?** If two circuits differ by at most $E$ in this norm, every measurement probability differs by at most $2E$. So to get probabilities right within 1 % from a circuit with $m = 10^6$ gates, each gate must be accurate to $5\cdot10^{-9}$. That sounds terrible, but by Solovay–Kitaev, or better methods, each extra digit costs only a few more $T$ gates: about $3\log_2(1/\epsilon)$ of them per rotation, here about 83.

Compare it with a classical chaotic system, where a small error grows exponentially. Quantum evolution is linear and keeps distances, so it doesn't.

:::quiz single
Every gate in a circuit has error at most $10^{-4}$, and there are 500 gates. What can you guarantee about the total error in the operator norm?
- [ ] At most $10^{-4}$
- [x] At most $0.05$
- [ ] At most $500\cdot2^{500}\cdot10^{-4}$
- [ ] Nothing
> $500\cdot10^{-4}$. If the errors have random signs, the real one is often much smaller, about $\sqrt{500}\cdot10^{-4}$.
:::

:::exercise Check the bound
Write `drift(ideal, real)`: two lists of unitary matrices (the first is applied first). Return a pair: the true error $\|U_m\cdots U_1 - V_m\cdots V_1\|$ in the operator norm, and the bound $\sum_j\|U_j-V_j\|$.

```python starter
import numpy as np

def drift(ideal, real):
    norm = lambda A: np.max(np.abs(A))
    return norm(ideal[-1] - real[-1]), sum(norm(u - v) for u, v in zip(ideal, real))
```

```python solution
import numpy as np

def drift(ideal, real):
    norm = lambda A: np.linalg.norm(A, 2)
    P, Q = np.eye(ideal[0].shape[0]), np.eye(ideal[0].shape[0])
    for u, v in zip(ideal, real):
        P, Q = u @ P, v @ Q
    return norm(P - Q), sum(norm(u - v) for u, v in zip(ideal, real))
```

```python tests
import numpy as np
from qc import Rx, Ry, Rz
n, e = 200, 1e-3
true, bound = drift([Rx(0.3)] * n, [Rx(0.3 + e)] * n)
check_close(bound, n * 2 * np.sin(e / 4), "bound: n times the error of one gate")
check(true <= bound and true > 0.98 * bound, "errors in the same direction nearly reach the bound")
rng = np.random.default_rng(5)
ideal = [f(t) for f, t in zip(rng.choice([Rx, Ry, Rz], n), rng.uniform(0, 6, n))]
real = [Rz(d) @ u for u, d in zip(ideal, rng.normal(0, e, n))]
true, bound = drift(ideal, real)
check(true < bound / 3, "random errors stay far below it")
```

**Line by line.** `np.linalg.norm(A, 2)` is the largest singular value, which is the operator norm. The products are built up with the later gate on the left. The first test is the worst case, where all errors point in the same direction (a coherent error). In the second one they partly cancel. Module 22 returns to that difference.
:::

## This module on one page

- One-qubit gates and CNOT produce every unitary exactly.
- $\{H, T, \text{CNOT}\}$ approximates every unitary as closely as you like.
- The cost grows only with the logarithm of the accuracy.
- Most unitaries on $n$ qubits need exponentially many gates. Useful algorithms are the exceptions.
- A compiler decomposes, places, routes, and simplifies.

**Common mistakes**

| Mistake | Better |
|---|---|
| "Universal means efficient" | it only means possible |
| Clifford gates alone are universal | they aren't: add $T$ |
| Counting only gates | on fault-tolerant machines count $T$ gates, on today's count two-qubit gates |

## Challenge questions

**1.** Show that the Clifford group on one qubit (up to phase) is finite, so $\{H, S\}$ cannot be universal.

:::answer Answer
A Clifford gate is determined up to phase by the images of $X$ and $Z$ under conjugation, each one of finitely many signed Paulis: 24 elements (Module 06). Products of $H$ and $S$ stay in this group, so they can reach only 24 distinct gates and cannot approximate, say, $T$. On $n$ qubits the Clifford group is also finite, with $2^{n^2+2n}\prod_{j=1}^n(4^j-1)$ elements up to phase.
:::

**2.** Show that errors in a sequence of unitaries add at most linearly: $\lVert U_2U_1 - V_2V_1\rVert\le\lVert U_1 - V_1\rVert + \lVert U_2-V_2\rVert$ in operator norm.

:::answer Answer
$U_2U_1 - V_2V_1 = U_2(U_1 - V_1) + (U_2 - V_2)V_1$. By the triangle inequality and $\lVert AB\rVert\le\lVert A\rVert\lVert B\rVert$ with $\lVert U_2\rVert = \lVert V_1\rVert = 1$ (unitaries), the bound follows. By induction it holds for $m$ gates. This is why approximate synthesis only needs per-gate precision $\epsilon/m$.
:::

**3.** If a quantum computer has qubits arranged on a $\sqrt n\times\sqrt n$ grid, how much extra depth can routing add to a circuit written for all-to-all connectivity?

:::answer Answer
A two-qubit gate between qubits at distance $\ell$ needs $O(\ell)$ SWAP layers, and on a grid the diameter is $O(\sqrt n)$. One layer of arbitrary pairwise gates (a permutation) can be routed in $O(\sqrt n)$ depth on a grid by sorting networks, so the worst-case overhead is a factor of $O(\sqrt n)$ in depth. On a line it is $O(n)$. Ion traps and neutral-atom arrays with movable atoms offer (near) all-to-all connectivity, which is one of their main advantages.
:::

## Plan your project: a mini transpiler

Build a transpiler that takes a circuit with gates `h, x, y, z, s, t, sdg, tdg, rx, ry, rz, cx, cz, swap, ccx` on $n$ qubits and produces an equivalent circuit for a chip whose qubits form a **line** $0-1-\cdots-(n-1)$, using only single-qubit unitaries and CNOTs between neighbours.

**What to build.**

1. `decompose(gates)`: rewrite into single-qubit matrices and CNOTs (Toffoli → the 15-gate Clifford+T circuit; CZ → $H$·CNOT·$H$; SWAP → 3 CNOTs).
2. `route_line(gates, n)`: track a layout `phys[logical]`; before each CNOT between non-neighbours, move the control towards the target with SWAPs (each 3 CNOTs), updating the layout. Return the routed circuit and the final layout.
3. `optimise(gates)`: merge runs of single-qubit gates on the same wire into one matrix (dropping identities), and cancel identical adjacent CNOTs. Repeat until nothing changes.
4. **Prove equivalence**: the routed circuit's unitary equals $P\,U_{\text{logical}}$ up to phase, where $P$ is the permutation that moves logical qubits to their final physical positions. Test on random programs.
5. Report CNOT counts before routing, after routing and after optimisation.

**Plan before you code.** Why must the equivalence check include the final permutation? When are two adjacent CNOTs safe to cancel? (Only if no gate on either of their qubits lies between them.) What is the worst-case number of SWAPs for one CNOT on a line of $n$ qubits?

**Milestones.** (1) Decomposition with a unitary check. (2) Routing with a coupling check (every CNOT on neighbours). (3) Optimisation. (4) Random-program tests and counts.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from qc import H, X, Y, Z, S, T, Sdg, Tdg, Rx, Ry, Rz, CX, operator_on, equal_up_to_phase

ONE = {"h": H, "x": X, "y": Y, "z": Z, "s": S, "t": T, "sdg": Sdg, "tdg": Tdg}
ROT = {"rx": Rx, "ry": Ry, "rz": Rz}
TOFFOLI = [("h", (2,)), ("cx", (1, 2)), ("tdg", (2,)), ("cx", (0, 2)), ("t", (2,)), ("cx", (1, 2)), ("tdg", (2,)),
           ("cx", (0, 2)), ("t", (1,)), ("t", (2,)), ("h", (2,)), ("cx", (0, 1)), ("t", (0,)), ("tdg", (1,)), ("cx", (0, 1))]


def decompose(gates):
    out = []
    for g in gates:
        name, qs, params = g[0], tuple(g[1]), g[2] if len(g) > 2 else ()
        if name in ONE:
            out.append(("u", qs, ONE[name]))
        elif name in ROT:
            out.append(("u", qs, ROT[name](*params)))
        elif name == "cx":
            out.append(("cx", qs))
        elif name == "cz":
            out += [("u", (qs[1],), H), ("cx", qs), ("u", (qs[1],), H)]
        elif name == "swap":
            a, b = qs
            out += [("cx", (a, b)), ("cx", (b, a)), ("cx", (a, b))]
        elif name == "ccx":
            out += decompose([(n, tuple(qs[i] for i in q)) for n, q in TOFFOLI])
        else:
            raise ValueError(f"unknown gate {name}")
    return out


def route_line(gates, n):
    phys = list(range(n))                          # phys[logical qubit] = physical position
    out = []
    for g in gates:
        if g[0] == "u":
            out.append(("u", (phys[g[1][0]],), g[2]))
            continue
        c, t = g[1]
        while abs(phys[c] - phys[t]) > 1:
            step = 1 if phys[t] > phys[c] else -1
            a, b = phys[c], phys[c] + step
            other = phys.index(b)                  # the logical qubit currently sitting at b
            out += [("cx", (a, b)), ("cx", (b, a)), ("cx", (a, b))]
            phys[c], phys[other] = b, a
        out.append(("cx", (phys[c], phys[t])))
    return out, phys


def optimise(gates):
    while True:
        res, pending = [], {}
        def flush(q):
            if q in pending:
                M = pending.pop(q)
                if not equal_up_to_phase(M, np.eye(2)):
                    res.append(("u", (q,), M))
        for g in gates:
            if g[0] == "u":
                q = g[1][0]
                pending[q] = g[2] @ pending.get(q, np.eye(2))
                continue
            c, t = g[1]
            flush(c); flush(t)
            if res and res[-1][0] == "cx" and res[-1][1] == (c, t):
                res.pop()                          # CNOT . CNOT = I
                continue
            res.append(g)
        for q in list(pending):
            flush(q)
        if len(res) == len(gates):
            return res
        gates = res


def unitary(gates, n):
    U = np.eye(2 ** n, dtype=complex)
    for g in gates:
        U = operator_on(g[2] if g[0] == "u" else CX, g[1], n) @ U
    return U


def perm_matrix(phys, n):
    P = np.zeros((2 ** n, 2 ** n))
    for i in range(2 ** n):
        bits, out = format(i, f"0{n}b"), ["0"] * n
        for l in range(n):
            out[phys[l]] = bits[l]
        P[int("".join(out), 2), i] = 1
    return P


cx_count = lambda gs: sum(g[0] == "cx" for g in gs)
n = 4
prog = [("h", [0]), ("cx", [0, 3]), ("ccx", [0, 2, 3]), ("t", [1]), ("t", [1]), ("swap", [1, 2]),
        ("rz", [3], (0.3,)), ("cz", [3, 0]), ("x", [2]), ("x", [2]), ("cx", [1, 3]), ("cx", [1, 3])]
logical = decompose(prog)
routed, phys = route_line(logical, n)
opt = optimise(routed)
P = perm_matrix(phys, n)
print("CNOTs: decomposed", cx_count(logical), "-> routed", cx_count(routed), "-> optimised", cx_count(opt), "| final layout", phys)
print("routed == P U:", equal_up_to_phase(unitary(routed, n), P @ unitary(logical, n)),
      "  optimised == P U:", equal_up_to_phase(unitary(opt, n), P @ unitary(logical, n)))

rng = np.random.default_rng(3)
names = ["h", "t", "s", "x", "cx", "cz", "ccx", "rz", "swap"]
for trial in range(30):
    prog = []
    for _ in range(15):
        nm = str(rng.choice(names))
        if nm in ("cx", "cz", "swap"):
            prog.append((nm, list(map(int, rng.choice(n, 2, replace=False)))))
        elif nm == "ccx":
            prog.append((nm, list(map(int, rng.choice(n, 3, replace=False)))))
        elif nm == "rz":
            prog.append((nm, [int(rng.integers(n))], (float(rng.uniform(0, 6)),)))
        else:
            prog.append((nm, [int(rng.integers(n))]))
    lg = decompose(prog); r, ph = route_line(lg, n); o = optimise(r)
    assert equal_up_to_phase(unitary(o, n), perm_matrix(ph, n) @ unitary(lg, n))
    assert all(abs(g[1][0] - g[1][1]) == 1 for g in o if g[0] == "cx")
print("30 random programs: equivalent, and every CNOT acts on neighbours")
```

**`decompose`.** Every gate becomes either `("u", (q,), matrix)` or `("cx", (c, t))`. Toffoli uses the 15-gate circuit of Module 08, with its abstract qubits 0, 1, 2 remapped to the actual ones (`qs[i] for i in q`), and is decomposed recursively.

**`route_line`.** `phys[l]` is where logical qubit `l` currently lives. For a distant CNOT we move the **control** one step at a time towards the target: a SWAP between physical positions `a` and `b` (three CNOTs, all between neighbours) exchanges whatever logical qubits sit there, so we update both entries of `phys`. When they are adjacent, we emit the CNOT on the new physical positions. Single-qubit gates are simply relabelled. The layout is **not** restored at the end, which saves SWAPs but means the outputs come out permuted.

**`optimise`.** One pass walks the circuit, accumulating single-qubit gates per wire in `pending` (multiplying on the left, since later gates act after earlier ones). Before a CNOT, the pending gates on its two wires are flushed, and dropped if they are the identity up to phase (such as `x; x` or $T^8$). A CNOT identical to the last emitted gate cancels it: since we flushed the wires and nothing else was appended in between, no gate on $c$ or $t$ lies between them. Repeating until a pass changes nothing catches cascades, where one cancellation brings two more CNOTs together.

**Equivalence.** The routed circuit, read on physical qubits, does $U_{\text{logical}}$ and then leaves logical qubit $l$ at position `phys[l]`. `perm_matrix` builds that relabelling as a permutation matrix $P$, so the correct statement is $U_{\text{physical}} = PU_{\text{logical}}$ up to a global phase. Without $P$ the check would fail whenever routing moved qubits.

**Results.** The example program has 13 CNOTs after decomposition, 37 after routing (8 SWAPs of 3 CNOTs each, needed because CNOT(0,3) and the Toffoli span the line), and 35 after optimisation. The single-qubit count also drops, from 17 to 12: the two $T$ gates merge into one, `x; x` disappears, and Hadamards merge with neighbours. The 30 random programs all pass both checks. Real routers do much better by choosing the initial layout, looking ahead, and moving either qubit (or both towards the middle).
:::

## The research frontier

- **Optimal routing and qubit mapping** is NP-hard. Exact solvers (SAT/MaxSAT) handle tens of qubits; heuristics like SABRE scale but leave gaps of 10–50 % on some benchmarks. The best routers also take noise into account.
- **Quantum Shannon decomposition and numerical synthesis** (BQSKit, QSearch) find short circuits for unitaries on 3–6 qubits, approaching the counting lower bound. Approximate synthesis trades a small error for many fewer CNOTs, which helps on noisy hardware.
- **Compilation for error-corrected machines** ("lattice surgery" scheduling, magic-state factory placement, routing of logical qubits) is a new and very active field (Module 24).

**Read next.** Nielsen and Chuang, Sections 4.5–4.6 and Appendix 3 (Solovay–Kitaev). Dawson and Nielsen, "The Solovay–Kitaev algorithm", *Quantum Inf. Comput.* 6 (2006). Li, Ding and Xie, "Tackling the qubit mapping problem for NISQ-era quantum devices" (SABRE), ASPLOS 2019.

## Five books, one chapter

:::merge
all: A small discrete gate set is universal, and approximation is cheap.
nc | contains the full proofs, from two-level unitaries to an appendix on Solovay–Kitaev, and the bound of section 9.6.
gentle | states the same results with less machinery, and explains the standard circuit model.
wong | gives the idea and a list of universal sets.
hidary | connects it with Gottesman–Knill: which gates make a circuit hard to simulate.
survey | gives today's cost figures for rotations and logical gates.
differ: The proof in textbooks isn't what compilers do. Modern methods for $R_z$ rotations are far shorter than the general Solovay–Kitaev construction.
:::

**Further reading on this topic**

:::books
barenco | the whole paper | Exact decompositions
kitaev | Chapter 8 | Approximation theorems by one of their inventors
:::
