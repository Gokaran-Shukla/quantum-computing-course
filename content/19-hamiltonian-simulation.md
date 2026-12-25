---
title: "Hamiltonian Simulation"
part: Part III · Quantum Algorithms
focus: ★★★ Core
time: 10 h
summary: Feynman's original motivation, and still the most promising application. Exponentials of Pauli strings as circuits; product formulas (Lie–Trotter, Strang, Suzuki) and their commutator error bounds; randomised compilation with qDRIFT; linear combinations of unitaries, PREPARE/SELECT oracles and the Taylor-series method; qubitization and quantum signal processing with optimal query complexity; the no-fast-forwarding lower bound; and what resource estimates say about simulating molecules and materials. Project - a Trotterised quench of the transverse-field Ising chain, built from gates, with error scaling, gate counts and a comparison with the exact dynamics.
tag: Let one quantum system imitate another: the original reason to build a quantum computer.
first: 1,2,3
---

"Nature isn't classical, dammit, and if you want to make a simulation of nature, you'd better make it quantum mechanical" (Feynman, 1981). Simulating the time evolution $e^{-iHt}$ of a quantum system takes exponential resources classically in general, but only polynomial resources on a quantum computer when $H$ is a sum of local terms (Lloyd 1996). This module covers the algorithms that make that true, from the simple product formulas you can run today to the asymptotically optimal methods of fault-tolerant quantum computing.

:::start
plain: You want to follow a recipe that says "stir and heat at the same time", but you have only one hand. So you stir a little, heat a little, stir a little … With small enough steps nobody tastes the difference. That's the Trotter formula.
can: turn a Pauli string into a circuit
can: simulate a spin chain with product formulas
can: compare the costs of the main methods
words: Hamiltonian, time evolution, Trotter formula, Pauli string, commutator, qubitization, linear combination of unitaries, block encoding
:::

## 19.1 The problem

**Input:** a Hamiltonian $H$ on $n$ qubits, a time $t$ and an accuracy $\epsilon$. **Output:** a circuit $V$ with $\norm{V - e^{-iHt}}\le\epsilon$.

How $H$ is given matters. The usual case in physics and chemistry is a **sum of Pauli strings**,

$$H = \sum_{j=1}^{L}h_jP_j,\qquad P_j\in\{I,X,Y,Z\}^{\otimes n},\qquad \lambda = \sum_j|h_j|,$$

with $L$ polynomial in $n$: a spin chain has $L = O(n)$ terms, and a molecule in second quantisation has $L = O(n^4)$ (Module 29). Two numbers control the costs: the **number of terms** $L$ and the **1-norm** $\lambda$.

**Lower bound (no fast-forwarding).** Generic Hamiltonians can't be simulated in time sublinear in $t$: the cost is $\Omega(\norm H t)$ (Berry, Ahokas, Cleve and Sanders 2007). Otherwise you could solve problems faster than their circuit depth allows. The best algorithms reach $O(\lambda t + \log(1/\epsilon))$, which matches this bound.

## 19.2 Exponentials of Pauli strings

The basic building block is $e^{-i\theta P/2}$ for a single Pauli string $P$. For $P = Z\otimes Z$, the operator is diagonal: it applies phase $e^{-i\theta/2}$ when the parity of the two bits is even and $e^{+i\theta/2}$ when it is odd. Compute the parity into one qubit with a CNOT, rotate it, and uncompute:

$$e^{-i\theta Z\otimes Z/2} = \mathrm{CX}\,(I\otimes R_z(\theta))\,\mathrm{CX}.$$

Longer $Z$ strings use a CNOT ladder to compute the parity of all their qubits. For $X$ or $Y$ factors, change basis first: $H$ maps $X$ to $Z$, and $S^\dagger$ then $H$ (that is, $HS^\dagger$) maps $Y$ to $Z$. The cost of a weight-$w$ Pauli exponential is $2(w-1)$ CNOTs and one rotation.

:::challenge ZZ rotation from CNOTs
target: qasm:qreg q[2]; rzz(0.8) q[0],q[1];
gates: cx,rz
max: 3
n: 2

Build $e^{-i\,0.4\,Z\otimes Z} = R_{ZZ}(0.8)$ from CNOTs and one $R_z$. Click a placed gate to edit its angle.

```qasm solution
cx q[0],q[1];
rz(0.8) q[1];
cx q[0],q[1];
```
The first CNOT writes the parity $x_0\oplus x_1$ onto qubit 1. $R_z(0.8)$ multiplies by $e^{-0.4i}$ when that bit is 0 (even parity, $ZZ = +1$) and by $e^{+0.4i}$ when it is 1 (odd parity, $ZZ = -1$): exactly $e^{-0.4i\,ZZ}$. The second CNOT restores qubit 1.
:::

:::challenge XX rotation
target: qasm:qreg q[2]; rxx(0.8) q[0],q[1];
gates: h,cx,rz
max: 7
n: 2

Build $R_{XX}(0.8) = e^{-i\,0.4\,X\otimes X}$.

```qasm solution
h q[0];
h q[1];
cx q[0],q[1];
rz(0.8) q[1];
cx q[0],q[1];
h q[0];
h q[1];
```
$H^{\otimes2}(Z\otimes Z)H^{\otimes 2} = X\otimes X$, so $e^{-i\theta XX/2} = H^{\otimes2}\,e^{-i\theta ZZ/2}\,H^{\otimes2}$: conjugate the previous circuit by Hadamards on both qubits.
:::

:::exercise Exponentiate any Pauli string
Write `pauli_evolution(pauli, theta)` returning a `qc.Circuit` that implements $e^{-i\theta P/2}$ for a Pauli string such as `"XZIY"` (qubit 0 first). Use basis changes ($H$ for X; $S^\dagger$ then $H$ for Y), a CNOT ladder onto the last non-identity qubit, $R_z(\theta)$, and the reverse.

```python starter
from qc import Circuit

def pauli_evolution(pauli, theta):
    c = Circuit(len(pauli))
    return c
```

```python solution
from qc import Circuit

def pauli_evolution(pauli, theta):
    n = len(pauli)
    c = Circuit(n)
    support = [q for q, p in enumerate(pauli) if p != "I"]
    if not support:
        return c                                 # e^{-i theta I/2} is a global phase
    def basis_change(inverse=False):
        for q in support:
            if pauli[q] == "X":
                c.h(q)
            elif pauli[q] == "Y":
                if inverse:
                    c.h(q); c.s(q)
                else:
                    c.sdg(q); c.h(q)
    basis_change()
    for a, b in zip(support, support[1:]):
        c.cx(a, b)                               # parity accumulates on the last qubit
    c.rz(theta, support[-1])
    for a, b in reversed(list(zip(support, support[1:]))):
        c.cx(a, b)
    basis_change(inverse=True)
    return c
```

```python tests
import numpy as np
from scipy.linalg import expm
from functools import reduce
P = {"I": np.eye(2), "X": np.array([[0, 1], [1, 0]]), "Y": np.array([[0, -1j], [1j, 0]]), "Z": np.diag([1, -1])}
def target(s, th): return expm(-1j * th / 2 * reduce(np.kron, [P[ch] for ch in s]))
for s in ["Z", "X", "Y", "ZZ", "XY", "ZIZ", "XZIY", "YYYY"]:
    check_close(pauli_evolution(s, 0.73).unitary(), target(s, 0.73), f"e^(-i theta {s}/2)")
check(pauli_evolution("XZIY", 0.5).count_ops().get("cx", 0) == 4, "weight-3 string: 2(w-1) = 4 CNOTs")
```

**Line by line.** `support` lists the qubits where $P$ acts non-trivially; identity factors need no gates. The basis change rotates each $X$ or $Y$ factor into $Z$: $HXH = Z$, and $(HS^\dagger)Y(SH) = Z$. Undoing it applies the inverse gates in reverse order, $S$ after $H$ (hence `c.h(q); c.s(q)`). The CNOT chain $a\to b$ along the support leaves the parity of all support qubits on the last one, the $R_z$ applies the phase $e^{\mp i\theta/2}$ according to that parity, and the reversed chain uncomputes the parity.
:::

## 19.3 Product formulas

When the terms commute, $e^{-iHt} = \prod_je^{-ih_jP_jt}$. When they don't, split the time into $r$ steps of $\Delta t = t/r$:

- **First order (Lie–Trotter):** $S_1(\Delta t) = \prod_{j=1}^{L}e^{-ih_jP_j\Delta t}$, with error $\norm{S_1(t/r)^r - e^{-iHt}}\le\frac{t^2}{2r}\sum_{j<k}\norm{[h_jP_j,h_kP_k]}$.
- **Second order (Strang):** $S_2(\Delta t) = \prod_{j=1}^{L}e^{-ih_jP_j\Delta t/2}\prod_{j=L}^{1}e^{-ih_jP_j\Delta t/2}$, with error $O(t^3/r^2)$ times nested commutators.
- **Higher orders (Suzuki):** $S_{2k}(\Delta t) = S_{2k-2}(u_k\Delta t)^2\,S_{2k-2}((1-4u_k)\Delta t)\,S_{2k-2}(u_k\Delta t)^2$ with $u_k = 1/(4-4^{1/(2k-1)})$, error $O(t^{2k+1}/r^{2k})$, but at a cost of $2\cdot5^{k-1}$ exponentials per term per step.

The **commutator scaling** (Childs, Su, Tran, Wiebe and Zhu, *PRX* 11, 011020, 2021) is the key fact: product formulas are only as bad as the terms are non-commuting. For local Hamiltonians, almost all pairs of terms commute, which makes product formulas competitive with the asymptotically optimal methods, and often better in practice.

:::widget trotter
:::

```python
import numpy as np
from scipy.linalg import expm
from functools import reduce

I2, X, Z = np.eye(2), np.array([[0, 1], [1, 0]]), np.diag([1.0, -1.0])
def op(n, d): return reduce(np.kron, [d.get(i, I2) for i in range(n)])

n, J, h, t = 6, 1.0, 0.6, 4.0
HZ = sum(-J * op(n, {i: Z, i + 1: Z}) for i in range(n - 1))
HX = sum(-h * op(n, {i: X}) for i in range(n))
U = expm(-1j * (HZ + HX) * t)
bound_const = np.linalg.norm(HX @ HZ - HZ @ HX, 2) * t ** 2 / 2
for r in [10, 20, 40, 80]:
    dt = t / r
    S1 = np.linalg.matrix_power(expm(-1j * HX * dt) @ expm(-1j * HZ * dt), r)
    S2 = np.linalg.matrix_power(expm(-1j * HZ * dt / 2) @ expm(-1j * HX * dt) @ expm(-1j * HZ * dt / 2), r)
    print(f"r = {r:3d}: first order {np.linalg.norm(S1 - U, 2):.2e} (bound {bound_const / r:.2e}),  second order {np.linalg.norm(S2 - U, 2):.2e}")
```

Notice that the bound is loose by a large factor. That is typical, and empirical error estimates often allow far fewer steps than worst-case bounds.

:::quiz multi
Which statements about product formulas are true?
- [x] If all terms commute, a single first-order step is exact
- [x] Doubling the number of steps roughly halves the first-order error and quarters the second-order error
- [x] Consecutive second-order steps can be merged, so second order costs barely more gates than first order
- [ ] Higher-order Suzuki formulas are always cheaper because their error falls faster
- [ ] The error depends only on the norm of $H$, not on how its terms commute
> Merging works because the last half-step of one Strang step and the first half-step of the next act with the same term and combine into one full step. Higher orders have errors that fall faster with $r$, but each step costs $5^{k-1}$ times more, so the best order depends on $t$, $\epsilon$ and the commutators; in practice orders 2 and 4 are most used.
:::

:::exercise Measure the Trotter error scaling
Write `trotter_error(A, B, t, r, order)` returning the spectral-norm error $\norm{S(t/r)^r - e^{-i(A+B)t}}$ for the two-term product formulas: order 1, $S_1 = e^{-iA\Delta t}e^{-iB\Delta t}$, and order 2, $S_2 = e^{-iA\Delta t/2}e^{-iB\Delta t}e^{-iA\Delta t/2}$.

```python starter
import numpy as np
from scipy.linalg import expm

def trotter_error(A, B, t, r, order):
    return 0.0
```

```python solution
import numpy as np
from scipy.linalg import expm

def trotter_error(A, B, t, r, order):
    dt = t / r
    if order == 1:
        step = expm(-1j * A * dt) @ expm(-1j * B * dt)
    else:
        half = expm(-1j * A * dt / 2)
        step = half @ expm(-1j * B * dt) @ half
    return np.linalg.norm(np.linalg.matrix_power(step, r) - expm(-1j * (A + B) * t), 2)
```

```python tests
import numpy as np
X = np.array([[0, 1], [1, 0]]); Z = np.diag([1.0, -1.0])
A, B = np.kron(Z, Z), np.kron(X, np.eye(2)) + np.kron(np.eye(2), X)
e1 = [trotter_error(A, B, 2.0, r, 1) for r in (50, 100)]
e2 = [trotter_error(A, B, 2.0, r, 2) for r in (50, 100)]
check(1.8 < e1[0] / e1[1] < 2.2, "first order: error proportional to 1/r")
check(3.6 < e2[0] / e2[1] < 4.4, "second order: error proportional to 1/r^2")
check(e2[1] < e1[1] / 20, "second order is far more accurate at the same r")
check(trotter_error(np.kron(Z, Z), np.kron(Z, np.eye(2)), 3.0, 1, 1) < 1e-12, "commuting terms: exact with one step")
bound = 2.0 ** 2 / (2 * 100) * np.linalg.norm(A @ B - B @ A, 2)
check(e1[1] <= bound, "the first-order commutator bound holds")
```

**Line by line.** One step is a product of exponentials, and `matrix_power` repeats it $r$ times. For order 2, the same half-step matrix is used on both sides. The tests confirm the predicted scaling (ratios about 2 and 4 when $r$ doubles), exactness for commuting terms, and that the first-order commutator bound $\frac{t^2}{2r}\norm{[A,B]}$ is never violated.
:::

## 19.4 Randomised compilation: qDRIFT

Product formulas cost at least $L$ exponentials per step. **qDRIFT** (Campbell, *PRL* 123, 070503, 2019) instead samples terms at random: repeat $N$ times, pick term $j$ with probability $|h_j|/\lambda$ and apply $e^{-i\,\mathrm{sgn}(h_j)P_j\,\lambda t/N}$. The *average* channel approximates $e^{-iHt}$ with diamond-norm error at most $2\lambda^2t^2/N$. The cost $N = O(\lambda^2t^2/\epsilon)$ is **independent of $L$**, which wins for Hamiltonians with very many small terms, such as molecules, where $L\sim n^4$ but most $|h_j|$ are tiny. It loses for long times or high accuracy (the $t^2/\epsilon$ scaling), and hybrid methods combine the two.

:::exercise qDRIFT as a quantum channel
Write `qdrift_channel(terms, t, N, rho)`: given `terms = [(h_j, P_j matrix), ...]`, apply the exact average qDRIFT channel $N$ times, $\rho\mapsto\sum_j p_j\,U_j\rho\,U_j^\dagger$ with $p_j = |h_j|/\lambda$ and $U_j = e^{-i\,\mathrm{sgn}(h_j)P_j\lambda t/N}$.

```python starter
import numpy as np
from scipy.linalg import expm

def qdrift_channel(terms, t, N, rho):
    return rho
```

```python solution
import numpy as np
from scipy.linalg import expm

def qdrift_channel(terms, t, N, rho):
    lam = sum(abs(h) for h, _ in terms)
    tau = lam * t / N
    Us = [expm(-1j * np.sign(h) * P * tau) for h, P in terms]
    ps = [abs(h) / lam for h, _ in terms]
    for _ in range(N):
        rho = sum(p * U @ rho @ U.conj().T for p, U in zip(ps, Us))
    return rho
```

```python tests
import numpy as np
from scipy.linalg import expm
from functools import reduce
Pm = {"I": np.eye(2), "X": np.array([[0, 1], [1, 0]]), "Y": np.array([[0, -1j], [1j, 0]]), "Z": np.diag([1.0, -1])}
def pauli(s): return reduce(np.kron, [Pm[c] for c in s])
terms = [(1.0, pauli("ZZI")), (1.0, pauli("IZZ")), (0.7, pauli("XII")), (0.7, pauli("IXI")), (0.7, pauli("IIX")), (0.3, pauli("YYI")), (-0.4, pauli("IYY"))]
H = sum(h * P for h, P in terms); psi = np.zeros(8); psi[0] = 1; rho0 = np.outer(psi, psi)
U = expm(-1j * H); exact = U @ rho0 @ U.conj().T
def td(a, b): return 0.5 * np.abs(np.linalg.eigvalsh(a - b)).sum()
d = [td(qdrift_channel(terms, 1.0, N, rho0), exact) for N in (100, 400)]
check(3.3 < d[0] / d[1] < 4.7, "error proportional to 1/N")
lam = sum(abs(h) for h, _ in terms)
check(d[1] <= 2 * lam ** 2 / 400, "Campbell's bound 2 lambda^2 t^2 / N holds")
check(np.isclose(np.trace(qdrift_channel(terms, 1.0, 50, rho0)).real, 1), "the channel preserves the trace")
```

**Line by line.** The step duration $\tau = \lambda t/N$ makes the *expected* generator $\sum_jp_j\,\mathrm{sgn}(h_j)P_j\,\tau = H t/N$ exactly, so each random step matches one $N$-th of the evolution to first order. Averaging over the random choices is a mixture of unitaries, the sum in the loop; a single run of the circuit samples one term sequence, and averaging measurement statistics over runs reproduces this channel. For this 3-qubit example, the error falls as $1/N$ and stays below Campbell's bound by a factor of about 3.
:::

## 19.5 Linear combinations of unitaries

Product formulas multiply exponentials. A different idea is to **add** unitaries. If $V = \sum_ja_jU_j$ with $a_j > 0$ and $\alpha = \sum_ja_j$, use two oracles:

$$\mathrm{PREPARE}\ket0 = \sum_j\sqrt{a_j/\alpha}\,\ket j,\qquad \mathrm{SELECT} = \sum_j\ketbra jj\otimes U_j.$$

Then $(\mathrm{PREPARE}^\dagger\otimes I)\,\mathrm{SELECT}\,(\mathrm{PREPARE}\otimes I)$ acting on $\ket0\ket\psi$ gives $\frac{1}{\alpha}\ket0V\ket\psi + \ket{\perp}$: a **block encoding** of $V/\alpha$ (Module 20). Post-selecting the ancilla on $\ket0$ applies $V$; when $V$ is (close to) unitary, **oblivious amplitude amplification** boosts the success to near 1 without knowing $\ket\psi$.

**Taylor-series method** (Berry, Childs, Cleve, Kothari and Somma, *PRL* 114, 090502, 2015): write $e^{-iH\tau}\approx\sum_{k=0}^{K}\frac{(-iH\tau)^k}{k!}$, expand each $H^k$ into products of Pauli strings (all unitary), and apply the LCU to segments with $\lambda\tau\approx\ln2$. Total cost $O\!\big(\lambda t\,\frac{\log(\lambda t/\epsilon)}{\log\log(\lambda t/\epsilon)}\big)$: exponentially better precision dependence than product formulas.

:::quiz single
For $H = \sum_jh_jP_j$, what does the SELECT oracle of an LCU do?
- [ ] Prepares the ground state of $H$
- [x] Applies the Pauli string $P_j$ to the system, controlled on the ancilla being in state $\ket j$
- [ ] Measures which term has the largest coefficient
- [ ] Applies $e^{-ih_jP_j}$ for every $j$ in sequence
> SELECT is a multiplexed controlled operation: one controlled-$P_j$ for each value $j$ of the ancilla register. The coefficients enter only through PREPARE, which loads $\sqrt{|h_j|/\lambda}$ into the ancilla's amplitudes (with signs absorbed into the $P_j$).
:::

## 19.6 Qubitization and quantum signal processing

With the block encoding $W = (\mathrm{PREPARE}^\dagger\otimes I)\,\mathrm{SELECT}\,(\mathrm{PREPARE}\otimes I)$ in hand, a reflection on the ancilla turns it into a **quantum walk** (Module 18) whose eigenphases are $\pm\arccos(E_k/\lambda)$ for the eigenvalues $E_k$ of $H$ (Low and Chuang, *Quantum* 3, 163, 2019). This is **qubitization**: each eigenvector of $H$ gets its own two-dimensional invariant subspace.

**Quantum signal processing** (QSP) then interleaves the walk with single-qubit phase rotations to apply a polynomial of its eigenvalues. Choosing the polynomial to approximate $e^{-i\lambda t\cos\phi}$ (a Jacobi–Anger expansion) gives Hamiltonian simulation with cost

$$O\big(\lambda t + \log(1/\epsilon)\big)$$

queries to the block encoding: **optimal** in both $t$ and $\epsilon$. The same walk with phase estimation, *without* any approximation, gives the most efficient known energy estimation in chemistry. Module 20 develops QSP and its generalisation QSVT in detail.

| Method | Query/gate cost | Strengths |
|---|---|---|
| First-order Trotter | $O(L\,\Gamma\, t^2/\epsilon)$ | simplest; no ancillas |
| $2k$-th order Trotter | $O(L\,5^k(\Gamma t)^{1+1/2k}/\epsilon^{1/2k})$ | commutator scaling; best for local models |
| qDRIFT | $O(\lambda^2t^2/\epsilon)$ | independent of $L$ |
| Taylor series (LCU) | $O(\lambda t\log(\lambda t/\epsilon)/\log\log)$ | high precision |
| Qubitization + QSP | $O(\lambda t + \log(1/\epsilon))$ | optimal |

Here $\Gamma$ stands for the relevant commutator norms (at most of order $\lambda$).

## 19.7 What does it cost to simulate chemistry?

Resource estimates for the FeMo cofactor of nitrogenase (the benchmark molecule for fault-tolerant chemistry) show how algorithms improved: from about $10^{14}$–$10^{15}$ T gates with Trotter methods (Reiher et al., *PNAS* 2017), to a few billion Toffoli gates and a few thousand logical qubits with qubitization and tensor hypercontraction (Lee et al., *PRX Quantum* 2021). On a surface-code machine that is days of run time with millions of physical qubits (Module 24). For spin models, Childs et al. (*PNAS* 2018) found that simulating a 100-spin Heisenberg chain beyond classical reach needs on the order of $10^7$ gates with product formulas, which is why product formulas are the first candidates for early fault-tolerant demonstrations.

:::quiz multi
Which are correct?
- [x] No algorithm can simulate generic Hamiltonians for time $t$ with $o(t)$ cost
- [x] qDRIFT's cost does not depend on the number of terms
- [ ] Qubitization's cost scales as $\lambda^2t^2/\epsilon$
- [x] For local spin models, product formulas are often the most practical method
- [ ] Hamiltonian simulation of chemistry already beats classical computers on current hardware
> As of 2026, no Hamiltonian simulation on hardware has beaten the best classical methods for a chemistry problem; the strongest claims of beyond-classical dynamics come from analog and digital simulations of spin models, where classical tensor-network methods keep catching up (Module 31).
:::

## 19.8 When the Hamiltonian changes with time

A laser pulse, a slow ramp of a magnetic field, an adiabatic algorithm: in all of these $H(t)$ itself depends on time. The solution of the Schrödinger equation is then a *time-ordered* product,

$$U(T) = \lim_{n\to\infty}e^{-iH(t_n)\delta}\cdots e^{-iH(t_2)\delta}\,e^{-iH(t_1)\delta},$$

with later times on the left. The order matters, since $H(t)$ and $H(t')$ usually don't commute.

**In practice:** cut the time into steps and keep $H$ constant in each. *Where* in the step you take $H$ makes a big difference:

| Choice | Error of the whole evolution |
|---|---|
| at the beginning, $H(t_k)$ | $\propto\delta$ |
| in the **middle**, $H(t_k+\delta/2)$ | $\propto\delta^2$ |

The middle costs nothing extra. It's the first term of the *Magnus expansion*. Combined with a symmetric Trotter step inside each interval, the whole scheme stays of second order.

There are also methods whose cost hardly depends on *how fast* $H$ varies: the truncated Dyson series, and qDRIFT with the norm integrated over time.

:::quiz single
For a slowly varying field you double the number of steps with the midpoint rule. What happens to the error?
- [ ] It's halved
- [x] It falls to about a quarter
- [ ] It stays the same
- [ ] It falls to a sixteenth
> Second order: the error is proportional to $\delta^2$.
:::

:::exercise Beginning or middle?
A qubit in a field that turns with time: $H(t) = \cos(t)\,X + \sin(t)\,Z$. Write `evolve(T, n, where)` with `where` equal to `"start"` or `"mid"`, returning the approximate $U(T)$ with $n$ steps. Then `order(where)`: the rounded exponent $k$ in error $\propto\delta^k$, from $n = 100$ and $n = 200$ at $T = 2$, compared with a very fine calculation.

```python starter
import numpy as np
from scipy.linalg import expm
from qc import X, Z

def evolve(T, n, where):
    return expm(-1j * T * (np.cos(T) * X + np.sin(T) * Z))

def order(where):
    return 0
```

```python solution
import numpy as np
from scipy.linalg import expm
from qc import X, Z

def evolve(T, n, where):
    d = T / n
    U = np.eye(2, dtype=complex)
    for k in range(n):
        t = (k + 0.5) * d if where == "mid" else k * d
        U = expm(-1j * d * (np.cos(t) * X + np.sin(t) * Z)) @ U
    return U

def order(where):
    exact = evolve(2, 4000, "mid")
    e1, e2 = (np.linalg.norm(evolve(2, n, where) - exact, 2) for n in (100, 200))
    return round(np.log2(e1 / e2))
```

```python tests
import numpy as np
from scipy.linalg import expm
from qc import X, Y, is_unitary
check(is_unitary(evolve(1.7, 13, "start")), "every step is unitary")
G = Y / 2
exact = expm(1j * 2 * G) @ expm(-1j * 2 * (X + G))
check_close(evolve(2, 3000, "mid"), exact, "agrees with the exact solution in the rotating frame", tol=1e-5)
check_close([order("start"), order("mid")], [1, 2], "first order at the start, second order in the middle")
```

**Line by line.** Each factor is multiplied from the left, so later times stand further left. The exact solution of the test uses $H(t) = e^{iGt}Xe^{-iGt}$ with $G = Y/2$: in the frame that turns along, the Hamiltonian is the constant $X + G$. That's the same trick as in Module 4, where a rotating field became a constant one.
:::

## This module on one page

- $e^{-i(A+B)t}\ne e^{-iAt}e^{-iBt}$, unless $A$ and $B$ commute. The commutator controls the error.
- First order: error $t^2/n$. Second order: $t^3/n^2$.
- $e^{-i\theta P}$ for a Pauli string: basis change, CNOT ladder, $R_z$, and back.
- LCU, qubitization and QSP reach the optimal cost in $t$ and $\epsilon$.
- For real problems, commuting structure makes simple product formulas surprisingly good.

**Common mistakes**

| Mistake | Better |
|---|---|
| Simulating longer with the same number of steps | the error grows with $t$ |
| "The newest method is always best" | constants matter for small systems |
| Forgetting that you must measure at the end | the result isn't a wave function on paper |

## Challenge questions

**1.** Show that $e^{-iA\delta}e^{-iB\delta} = e^{-i(A+B)\delta - \frac{\delta^2}{2}[A,B] + O(\delta^3)}$, and deduce the first-order Trotter error after $r$ steps.

:::answer Answer
Expand to second order: $e^{-iA\delta}e^{-iB\delta} = I - i(A+B)\delta - \frac{\delta^2}{2}(A^2 + 2AB + B^2) + O(\delta^3)$, while $e^{-i(A+B)\delta} = I - i(A+B)\delta - \frac{\delta^2}{2}(A^2+AB+BA+B^2) + O(\delta^3)$. They differ by $-\frac{\delta^2}{2}(AB - BA) = -\frac{\delta^2}{2}[A,B]$, which is the claimed exponent (Baker–Campbell–Hausdorff to this order). Each step therefore has error about $\frac{\delta^2}{2}\norm{[A,B]}$; errors of unitaries add at most linearly (a telescoping argument), so $r$ steps with $\delta = t/r$ give $r\cdot\frac{t^2}{2r^2}\norm{[A,B]} = \frac{t^2}{2r}\norm{[A,B]}$.
:::

**2.** Why is the second-order formula symmetric, and why does symmetry kill the even-order error terms?

:::answer Answer
$S_2(\delta) = e^{-iA\delta/2}e^{-iB\delta}e^{-iA\delta/2}$ satisfies $S_2(\delta)S_2(-\delta) = I$: it is time-reversal symmetric, like the exact evolution. Write $S_2(\delta) = e^{-i\delta H + \delta^2E_2 + \delta^3E_3+\cdots}$. Then $S_2(-\delta) = e^{i\delta H + \delta^2E_2 - \delta^3E_3+\cdots}$, and $S_2(-\delta) = S_2(\delta)^{-1} = e^{i\delta H - \delta^2E_2 - \delta^3E_3-\cdots}$. Comparing gives $E_2 = -E_2$, so $E_2 = 0$; the same holds for every even-order term. Suzuki's recursion builds higher-order symmetric formulas from symmetric pieces, cancelling one more odd order each time.
:::

**3.** A molecule's Hamiltonian has $L = 10^6$ Pauli terms with $\lambda = 500$ Hartree, and most coefficients are below $10^{-4}$. You want $t = 1$ (in atomic units) to accuracy $10^{-2}$. Compare the first-order Trotter cost, using the crude bound $\Gamma\le\lambda^2$ for the commutator sum, with qDRIFT.

:::answer Answer
qDRIFT: $N = 2\lambda^2t^2/\epsilon = 2\cdot2.5\times10^5/10^{-2} = 5\times10^7$ exponentials. First-order Trotter with the crude bound: $r\approx\lambda^2t^2/(2\epsilon) = 1.25\times10^7$ steps, each with $L = 10^6$ exponentials: about $10^{13}$ exponentials. With many tiny terms, qDRIFT wins by about $10^5$. In reality commutator bounds for molecular Hamiltonians are much smaller than $\lambda^2$ and terms can be grouped or truncated, which narrows the gap, but the lesson holds: when $L\gg\lambda^2t^2/\epsilon$, randomise.
:::

## Plan your project: a Trotterised quench of the Ising chain

You will simulate the time evolution of the transverse-field Ising chain after a quench, with circuits built from $R_{ZZ}$ and $R_x$ gates, and analyse accuracy and cost the way an experimental team would before running on hardware.

**The model.** $H = -J\sum_{i=0}^{n-2}Z_iZ_{i+1} - h\sum_{i=0}^{n-1}X_i$ with $n = 8$, $J = 1$, $h = 0.6$, starting from $\ket{0}^{\otimes 8}$ (all spins up).

**What to build.**

1. The exact reference: diagonalise $H$ once and evolve $\ket{\psi_0}$ to any time.
2. `trotter_circuit(t, r, order)` as a `qc.Circuit`: $e^{-i(-J)Z_iZ_{i+1}\Delta t} = R_{ZZ}(-2J\Delta t)$ and $e^{-i(-h)X_i\Delta t} = R_x(-2h\Delta t)$.
3. The magnetisation $\langle M_z\rangle = \frac1n\sum_i\langle Z_i\rangle$ at times $0..6$, exact versus second order with $r$ chosen so that $\Delta t = 0.1$.
4. The final-state error and the two-qubit gate count at $t = 4$ for $r = 20, 40, 80, 160$, first and second order. Which order and $r$ reach error $10^{-2}$ with the fewest $R_{ZZ}$ gates?

**Plan before you code.** Which terms commute with each other (so their order within a step doesn't matter)? Why is the ZZ layer exactly implementable regardless of $\Delta t$? How does the error budget change if you only need $\langle M_z\rangle$, not the full state?

**Milestones.** (1) Exact dynamics. (2) Trotter circuit, checked against `expm` for one step. (3) Magnetisation curves. (4) Error and cost table.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from functools import reduce
from qc import Circuit

n, J, h = 8, 1.0, 0.6
I2, X, Z = np.eye(2), np.array([[0, 1], [1, 0]]), np.diag([1.0, -1.0])
def op(d): return reduce(np.kron, [d.get(i, I2) for i in range(n)])

H = sum(-J * op({i: Z, i + 1: Z}) for i in range(n - 1)) + sum(-h * op({i: X}) for i in range(n))
Mz = sum(op({i: Z}) for i in range(n)) / n
E, V = np.linalg.eigh(H)
psi0 = np.zeros(2 ** n); psi0[0] = 1
def exact(t):
    return V @ (np.exp(-1j * E * t) * (V.T @ psi0))

def zz_layer(c, tau):
    for i in range(n - 1):
        c.rzz(-2 * J * tau, i, i + 1)           # exp(+i J tau Z_i Z_{i+1})

def x_layer(c, tau):
    for i in range(n):
        c.rx(-2 * h * tau, i)                   # exp(+i h tau X_i)

def trotter_circuit(t, r, order):
    c = Circuit(n); dt = t / r
    for _ in range(r):
        if order == 1:
            zz_layer(c, dt); x_layer(c, dt)
        else:
            zz_layer(c, dt / 2); x_layer(c, dt); zz_layer(c, dt / 2)
    return c

def mz(psi):
    return float(np.real(psi.conj() @ Mz @ psi))

print(" t    exact   2nd order (dt = 0.1)")
for t in np.arange(0, 6.01, 1.0):
    r = max(1, round(t / 0.1))
    print(f"{t:3.0f}  {mz(exact(t)):+.4f}   {mz(trotter_circuit(t, r, 2).state()):+.4f}")

print("\norder    r   state error   RZZ gates (merged for 2nd order)")
for order in (1, 2):
    for r in (20, 40, 80, 160):
        err = np.linalg.norm(trotter_circuit(4.0, r, order).state() - exact(4.0))
        rzz = (n - 1) * (r if order == 1 else r + 1)
        print(f"  {order}    {r:3d}   {err:.2e}      {rzz}")
```

**Exact reference.** Diagonalising the $256\times256$ matrix once makes evolution to any time a vector of phases: $e^{-iHt}\ket{\psi_0} = V e^{-iEt}V^\dagger\ket{\psi_0}$ ($V$ is real here because $H$ is real symmetric).

**The layers.** All $Z_iZ_{i+1}$ terms commute with each other, and so do all $X_i$ terms, so each layer is exact; only the split between the two layers causes Trotter error. The angles follow from $R_{ZZ}(\theta) = e^{-i\theta ZZ/2}$: we need $e^{-i(-J)\,ZZ\,\tau}$, so $\theta = -2J\tau$. Likewise $R_x(\theta) = e^{-i\theta X/2}$ gives $\theta = -2h\tau$.

**Magnetisation.** The second-order curve with $\Delta t = 0.1$ agrees with the exact one to about $0.002$ over the whole window. The spins start fully polarised, $\langle M_z\rangle = 1$; the transverse field tips them, and the magnetisation drops and then settles near 0.6, since $h < J$ keeps the chain on the ordered side and the coupling dephases the individual spin precessions.

**Error and cost.** At $t = 4$ the state error behaves as $1/r$ for first order and $1/r^2$ for second order. Second order reaches $10^{-2}$ at roughly $r = 80$, while first order needs roughly $r\approx550$ (seven times as many ZZ gates) for the same accuracy; since merged second-order steps cost only one extra ZZ layer in total, second order is far cheaper at the same accuracy. Expectation values such as $\langle M_z\rangle$ are typically more accurate than the state error suggests, because errors partially cancel in local observables; this is why experiments on noisy hardware can use surprisingly large Trotter steps.
:::

## The research frontier

- **Tighter Trotter error analysis**: error bounds for specific initial states, observables and low-energy subspaces, which are often orders of magnitude below worst-case bounds; and Trotter with error extrapolation (Richardson-style) in early fault-tolerant settings.
- **Randomised and hybrid methods**: partially randomised product formulas, qSWIFT and higher-order qDRIFT variants, and random-order product formulas that halve the error constants.
- **Early fault-tolerant algorithms** for energy estimation with a single ancilla and short circuits (Lin and Tong 2022; Ding and Lin 2023), designed for machines with hundreds of logical qubits.

**Read next.** Lloyd, "Universal quantum simulators", *Science* 273 (1996). Childs, Su, Tran, Wiebe and Zhu, "Theory of Trotter error with commutator scaling", *PRX* 11, 011020 (2021). Low and Chuang, "Hamiltonian simulation by qubitization", *Quantum* 3, 163 (2019). Campbell, "Random compiler for fast Hamiltonian simulation", *PRL* 123, 070503 (2019).

## Five books, one chapter

:::merge
all: Cut the evolution into simple pieces, control the error, and count the gates.
nc | explains the principle and the first product formulas in its chapter on circuits.
survey | compares all modern methods in one place, with their costs in $t$, $\epsilon$ and the number of terms.
gentle | names simulation as an application that may matter more than factoring.
hidary | uses it as preparation for chemistry and optimisation.
differ: Nielsen and Chuang (2000) know only product formulas. Everything about linear combinations, qubitization and signal processing is newer. For this module the survey is the more useful book.
:::

**Further reading on this topic**

:::books
linlin | Chapters 5 and 7 | Trotter methods, block encodings and qubitization, with proofs
childs | Part on simulation | From product formulas to quantum signal processing
:::
