---
title: "Measurement and the Born Rule"
part: Part I · Foundations
focus: ★★★ Core
time: 8 h
summary: How information gets out of a quantum computer. The measurement postulate and the collapse of the state; measuring in any basis by rotating first; observables, their expectation values and variances; measuring Pauli strings and parities; measuring part of a register and the state left behind; estimating expectation values from a finite number of shots and the 1/√N law; the uncertainty principle and complementary bases; telling non-orthogonal states apart (Helstrom) and generalised measurements (POVMs); mid-circuit measurement and the principle of deferred measurement. Project - single-qubit state tomography by linear inversion and maximum likelihood, with an error analysis.
tag: What you get when you look, what it costs, and how often you have to repeat it.
first: 1,2,3,4,5
---

Measurement is the only way information leaves a quantum computer, and it is the step that makes quantum mechanics feel strange: it is random, it disturbs the state, and the outcome depends on what you choose to measure. This module states the rules precisely and turns them into tools: rotating into a measurement basis, measuring parities, estimating expectation values to a target precision, and reconstructing an unknown state from measurement data.

:::start
plain: Asking a quantum system a question forces it to give one of the allowed answers, and afterwards it *is* in the state that fits the answer. You can't ask twice and get the original back.
can: calculate probabilities and the state after a measurement
can: measure in any basis
can: estimate how many repetitions you need
words: Born rule, collapse, observable, shot, POVM, uncertainty principle, statistical error, projective measurement
:::

## 5.1 The measurement postulate

**Measuring a qubit in the computational basis.** For $\ket\psi = \alpha\ket0+\beta\ket1$:

- the outcome is 0 with probability $|\alpha|^2$ and 1 with probability $|\beta|^2$ (the **Born rule**);
- afterwards the qubit is in $\ket0$ or $\ket1$ respectively: the state **collapses** onto the outcome.

Measuring again immediately gives the same result with certainty. The outcome is genuinely random. No hidden variable carried by the qubit determines it (Module 11), and two identically prepared qubits can give different results.

**In general.** A projective measurement is described by orthogonal projectors $\{P_m\}$ with $\sum_m P_m = I$. Outcome $m$ occurs with probability and leaves the state

$$p(m) = \bra\psi P_m\ket\psi, \qquad \ket\psi \;\longmapsto\; \frac{P_m\ket\psi}{\sqrt{p(m)}} .$$

For a measurement in an orthonormal basis $\{\ket{b_k}\}$, $P_k = \ketbra{b_k}{b_k}$ and $p(k) = |\braket{b_k}{\psi}|^2$.

:::widget bornsampler
:::

:::quiz single
A qubit in $\tfrac{1}{\sqrt3}\ket0 + \sqrt{\tfrac23}\ket1$ is measured and gives 1. It is immediately measured again in the same basis. What is the probability of getting 1 the second time?
- [ ] $\tfrac23$
- [ ] $\tfrac49$
- [x] $1$
- [ ] $\tfrac13$
> The first measurement collapsed the state to $\ket1$, so the second gives 1 with certainty. Repeatability is part of the definition of a projective measurement.
:::

:::quiz multi
Which statements about measuring $\ket\psi$ in the basis $\{\ket{b_0},\ket{b_1}\}$ are true?
- [x] $p(0) = |\braket{b_0}{\psi}|^2$
- [x] A global phase on $\ket\psi$ doesn't change any probability
- [ ] The relative phase between the amplitudes of $\ket\psi$ never matters
- [x] After outcome 0 the state is $\ket{b_0}$ (up to a phase)
- [ ] Measurement returns the amplitude $\braket{b_0}{\psi}$
> Relative phases do matter, for measurements in other bases: $\ket+$ and $\ket-$ give identical Z statistics but opposite X outcomes. A measurement returns an outcome label, never an amplitude; amplitudes can only be estimated statistically from many runs (Section 5.5).
:::

## 5.2 Measuring in another basis

Hardware usually measures only in the computational ($Z$) basis. To measure in a basis $\{\ket{b_k}\}$, find the unitary $U$ that maps the computational basis onto it, $U\ket k = \ket{b_k}$, then **apply $U^\dagger$ and measure in the computational basis**:

$$|\bra k U^\dagger\ket\psi|^2 = |\braket{b_k}{\psi}|^2 .$$

| Basis | Rotate with | Because |
|---|---|---|
| $X$: $\{\ket+, \ket-\}$ | $H$ | $H\ket\pm = \ket{0/1}$ |
| $Y$: $\{\ket{+i},\ket{-i}\}$ | $S^\dagger$ then $H$ | $HS^\dagger\ket{\pm i} = \ket{0/1}$ |
| Bell basis (Module 07) | CNOT then $H$ on the control | maps the Bell states onto $\ket{00},\ket{01},\ket{10},\ket{11}$ |

:::widget measurebasis
:::

:::composer n=1 panels=probs,bloch,state panel=probs
h q[0];
s q[0];
sdg q[0];
h q[0];
measure q[0] -> c[0];
:::

The circuit above prepares $\ket{+i}$ (with $H$, $S$), then measures in the $Y$ basis (with $S^\dagger$, $H$): it gives 0 every time. Delete the $S^\dagger$ to measure in the $X$ basis instead, and the result becomes 50/50.

:::challenge Measure in the Y basis
target: qasm:qreg q[1]; sdg q[0]; h q[0];
gates: h,s,sdg,z
max: 2
n: 1

Build the basis change for a $Y$ measurement: a circuit $V$ with $V\ket{+i} = \ket0$ and $V\ket{-i} = \ket1$ (up to phases). The check compares your whole unitary with the expected one.

```qasm solution
sdg q[0];
h q[0];
```
$\ket{\pm i} = SH\ket{0/1}$, so the inverse is $(SH)^\dagger = H^\dagger S^\dagger = HS^\dagger$: apply $S^\dagger$ **first**, then $H$. On the Bloch sphere, $S^\dagger$ rotates $+y$ back to $+x$ and $H$ swaps $x$ and $z$. The other order, $H$ then $S^\dagger$, gives a different unitary.
:::

:::challenge Measure in the Bell basis
target: qasm:qreg q[2]; cx q[0],q[1]; h q[0];
gates: h,cx,x,z
max: 2
n: 2

The four Bell states are $\tfrac1{\sqrt2}(\ket{00}\pm\ket{11})$ and $\tfrac1{\sqrt2}(\ket{01}\pm\ket{10})$. Build the two-gate circuit that maps them onto the four computational basis states, so that measuring both qubits afterwards is a **Bell measurement** (used in teleportation, Module 10).

```qasm solution
cx q[0],q[1];
h q[0];
```
The Bell states are made from basis states by $H$ on qubit 0 followed by CNOT (Module 07). Undoing that (CNOT first, then $H$) maps them back. For example $\tfrac1{\sqrt2}(\ket{00}+\ket{11})\xrightarrow{\text{CNOT}}\tfrac1{\sqrt2}(\ket{00}+\ket{10}) = \ket+\ket0\xrightarrow{H}\ket{00}$. The second qubit's outcome tells you the parity ($\ket{00},\ket{11}$ versus $\ket{01},\ket{10}$), and the first tells you the sign.
:::

## 5.3 Observables, expectation values and variance

An **observable** is a Hermitian operator $A = \sum_\lambda \lambda P_\lambda$ (its spectral decomposition, grouping equal eigenvalues into projectors $P_\lambda$). "Measuring $A$" means performing the projective measurement $\{P_\lambda\}$ and reporting the eigenvalue $\lambda$. Then

$$\expval{A} = \sum_\lambda \lambda\, p(\lambda) = \bra\psi A\ket\psi, \qquad \operatorname{Var}(A) = \expval{A^2} - \expval A^2 .$$

For a Pauli observable the eigenvalues are $\pm1$, so $\expval P = p(+1) - p(-1)$, and since $P^2 = I$, $\operatorname{Var}(P) = 1 - \expval P^2$.

**Pauli strings measure parities.** $Z\otimes Z$ has eigenvalue $+1$ on $\ket{00},\ket{11}$ and $-1$ on $\ket{01},\ket{10}$: it measures the **parity** of the two bits without revealing them individually. Two ways to measure it:

1. Measure both qubits in $Z$ and multiply the $\pm1$ results. This destroys any superposition within each parity sector.
2. Copy the parity into an **ancilla** qubit with two CNOTs and measure only the ancilla. The data qubits stay in a superposition of states with that parity. This is the basic gadget of **quantum error correction** (Module 23): measure parities, never the data.

To measure an $X$ or $Y$ factor, rotate that qubit first (Section 5.2). So measuring $X\otimes Z$ means applying $H$ to qubit 0 and then measuring the $Z\otimes Z$ parity.

:::challenge Copy a parity onto an ancilla
target: qasm:qreg q[3]; cx q[0],q[2]; cx q[1],q[2];
gates: cx,h,x
max: 2
n: 3

Qubits 0 and 1 hold data, and qubit 2 is an ancilla starting in $\ket0$. Build a circuit that leaves the data unchanged and flips the ancilla exactly when the data have odd parity, so that measuring the ancilla measures $Z\otimes Z$ on the data.

```qasm solution
cx q[0],q[2];
cx q[1],q[2];
```
Each CNOT adds its control bit into the ancilla modulo 2, so afterwards the ancilla holds $x_0\oplus x_1$. For a superposition $a\ket{00}+b\ket{11}$ the ancilla is $\ket0$ in both branches, so measuring it learns "even parity" **without** collapsing $a$ and $b$. The superposition survives. Error-correction syndrome extraction (Module 23) is built from exactly this pattern.
:::

```python
import numpy as np
from qc import Circuit, expect, pauli

psi = Circuit(2).ry(1.0, 0).cx(0, 1).state()     # cos(0.5)|00> + sin(0.5)|11>
for P in ["ZI", "IZ", "ZZ", "XX", "XI"]:
    e = expect(psi, P)
    print(f"<{P}> = {e:+.4f}   Var = {1 - e * e:.4f}")
A = 0.5 * pauli("ZZ") + 0.3 * pauli("XX")         # observables add linearly
print("<0.5 ZZ + 0.3 XX> =", expect(psi, A), "=", 0.5 * expect(psi, "ZZ") + 0.3 * expect(psi, "XX"))
```

:::quiz single
For $\ket\psi = \cos(0.5)\ket{00} + \sin(0.5)\ket{11}$, what is $\expval{ZZ}$?
- [ ] $\cos 1$
- [x] $1$
- [ ] $0$
- [ ] $\cos^2(0.5)$
> Both components have even parity (eigenvalue $+1$ of $ZZ$), so every $ZZ$ measurement gives $+1$. The individual $\expval{ZI} = \cos^2(0.5) - \sin^2(0.5) = \cos 1$.
:::

:::quiz multi
You want to estimate $\expval{H}$ for $H = 0.5\,Z_0Z_1 + 0.3\,X_0X_1 - 0.2\,Z_0$ on a device that measures only in the $Z$ basis. Which statements are true?
- [x] $\expval{H} = 0.5\expval{Z_0Z_1} + 0.3\expval{X_0X_1} - 0.2\expval{Z_0}$
- [x] $Z_0Z_1$ and $Z_0$ can be estimated from the same measurement settings
- [x] $X_0X_1$ needs a different setting: a Hadamard on both qubits before measuring
- [ ] You must measure $H$'s eigenbasis directly, which requires diagonalising $H$
- [ ] Each term needs its own separate state-preparation circuit that differs from the others
> Expectation values are linear, so you estimate each Pauli term and add them up. Terms that are diagonal in the same local bases can share shots; here two settings suffice. This **term grouping** is how VQE measures molecular energies (Module 26).
:::

## 5.4 Measuring part of a register

To measure qubit $k$ of $n$, use the projectors $P_0 = \ketbra00_k\otimes I_{\text{rest}}$ and $P_1 = \ketbra11_k\otimes I_{\text{rest}}$. Write the state grouped by the value of qubit $k$:

$$\ket\psi = \ket0_k\otimes\ket{\phi_0} + \ket1_k\otimes\ket{\phi_1} \quad (\text{unnormalised } \ket{\phi_b}).$$

Then $p(b) = \braket{\phi_b}{\phi_b}$, and after outcome $b$ the rest of the register is $\ket{\phi_b}/\lVert\phi_b\rVert$. For an entangled state, measuring one qubit **changes the state of the others**. In the Bell state $\tfrac1{\sqrt2}(\ket{00}+\ket{11})$, getting 0 on qubit 0 leaves qubit 1 in $\ket0$; getting 1 leaves it in $\ket1$. No signal travels: the outcomes are random and only their *correlation* is fixed (Module 11).

```python
import numpy as np
from qc import Circuit, measure, show

psi = Circuit(3).h(0).cx(0, 1).h(2).state()       # (|00> + |11>)/sqrt2 tensored with |+>
rng = np.random.default_rng(4)
for trial in range(4):
    out, post = measure(psi, 0, rng)
    print(f"qubit 0 gave {out}: remaining state {show(post)}")
```

:::quiz single
The state $\tfrac12\ket{00} + \tfrac12\ket{01} + \tfrac{1}{\sqrt2}\ket{11}$ is measured on qubit 0 and gives 1. What is the state of qubit 1 afterwards?
- [ ] $\tfrac1{\sqrt2}(\ket0+\ket1)$
- [x] $\ket1$
- [ ] $\tfrac{1}{\sqrt2}\ket1$
- [ ] $\ket0$
> The part with qubit 0 equal to 1 is $\tfrac1{\sqrt2}\ket1\ket1$, so $\ket{\phi_1} = \tfrac1{\sqrt2}\ket1$ and $p(1) = \tfrac12$. Normalised, qubit 1 is $\ket1$. Had the outcome been 0, qubit 1 would be in $\ket+$.
:::

:::exercise Measure one qubit of many
Write `measure_qubit(psi, q, r)` where `r` is a number in $[0,1)$ that plays the role of the random draw: return outcome 1 if `r < p1` (the probability of 1), else 0, together with the normalised post-measurement state of **all** $n$ qubits (still a length-$2^n$ vector). Use the reshape trick: `psi.reshape([2]*n)` makes axis `q` index qubit `q`.

```python starter
import numpy as np

def measure_qubit(psi, q, r):
    return 0, psi
```

```python solution
import numpy as np

def measure_qubit(psi, q, r):
    psi = np.asarray(psi, dtype=complex)
    n = int(np.log2(psi.size))
    t = psi.reshape([2] * n)
    p1 = float(np.sum(np.abs(np.take(t, 1, axis=q)) ** 2))
    out = 1 if r < p1 else 0
    t = t.copy()
    idx = [slice(None)] * n
    idx[q] = 1 - out
    t[tuple(idx)] = 0
    t = t / np.sqrt(p1 if out else 1 - p1)
    return out, t.reshape(-1)
```

```python tests
import numpy as np
from qc import bell, ket, Circuit
o, post = measure_qubit(bell(0), 0, 0.2)
check(o == 1, "draw 0.2 < P(1) = 0.5 gives outcome 1")
check_close(post, ket("11"), "after outcome 1 on a Bell pair, both qubits are |1>")
o, post = measure_qubit(bell(0), 1, 0.9)
check(o == 0, "draw 0.9 gives outcome 0")
check_close(post, ket("00"), "measuring qubit 1 instead collapses to |00>")
psi = Circuit(3).h(0).cx(0, 1).h(2).state()
o, post = measure_qubit(psi, 0, 0.99)
check_close(post, np.kron(ket("00"), ket("+")), "the unmeasured qubit 2 stays in |+>")
amps = np.array([0.5, 0.5, 0, 1 / np.sqrt(2)])
o, post = measure_qubit(amps, 0, 0.1)
check(o == 1 and np.allclose(post, ket("11")), "the quiz example: outcome 1 leaves qubit 1 in |1>")
o, post = measure_qubit(amps, 0, 0.6)
check(o == 0 and np.allclose(post, np.kron(ket("0"), ket("+"))), "outcome 0 leaves qubit 1 in |+>")
```

**Line by line.**

- `t = psi.reshape([2] * n)` views the vector as an $n$-dimensional $2\times\cdots\times2$ tensor; axis $q$ is qubit $q$, because qubit 0 is the most significant index bit.
- `np.take(t, 1, axis=q)` picks every amplitude where qubit $q$ is 1, which is $\ket{\phi_1}$; the sum of their squared magnitudes is $p(1)$.
- `r < p1` turns a uniform random number into an outcome with the right probabilities. Passing `r` in makes the function deterministic and testable; a real simulation passes `rng.random()`.
- `idx[q] = 1 - out` selects the slice for the outcome that did **not** happen, and we zero it: that is applying the projector. Dividing by $\sqrt{p(\text{out})}$ renormalises.
- `t.copy()` is essential: reshape returns a view, and writing zeros into it would silently modify the caller's array.
:::

## 5.5 Finite statistics: shots and error bars

A quantum computer returns samples, not probabilities. Estimating $\expval{P}$ for a Pauli $P$ from $N$ shots gives $\hat\mu = \tfrac1N\sum_i s_i$ with $s_i = \pm1$. This is an average of independent $\pm1$ variables, so

$$\mathbb E[\hat\mu] = \expval P, \qquad \text{standard error} = \sqrt{\frac{1-\expval P^2}{N}} \le \frac{1}{\sqrt N}.$$

**Precision $\epsilon$ needs $N\approx 1/\epsilon^2$ shots.** One more decimal digit costs 100 times more shots. This "shot noise" dominates the run time of variational algorithms (Module 26). For chemical accuracy ($\epsilon\approx 10^{-3}$) on a Hamiltonian with many terms, the counts reach $10^{8}$ or more. Phase estimation (Module 15) and amplitude estimation (Module 17) beat this scaling quadratically, reaching precision $\epsilon$ with $O(1/\epsilon)$ operations (the **Heisenberg limit**), but they need deeper circuits.

:::exercise Estimate an expectation value from shots
Write `estimate_z(counts, q)` that takes a dictionary of measurement counts such as `{'00': 480, '11': 520}` and returns a pair `(mean, stderr)`: the estimate of $\expval{Z_q}$ (outcome bit 0 counts as $+1$, bit 1 as $-1$) and its standard error $\sqrt{(1-\hat\mu^2)/N}$.

```python starter
def estimate_z(counts, q):
    return 0.0, 0.0
```

```python solution
import math

def estimate_z(counts, q):
    N = sum(counts.values())
    total = sum((1 if bits[q] == "0" else -1) * c for bits, c in counts.items())
    mean = total / N
    return mean, math.sqrt(max(0.0, 1 - mean * mean) / N)
```

```python tests
import numpy as np
from qc import Circuit
m, e = estimate_z({"0": 750, "1": 250}, 0)
check_close(m, 0.5, "750 zeros, 250 ones: <Z> = 0.5")
check_close(e, np.sqrt(0.75 / 1000), "standard error sqrt((1 - 0.25) / 1000)")
m, e = estimate_z({"01": 100, "11": 300}, 1)
check_close((m, e), (-1, 0), "qubit 1 is always 1: <Z_1> = -1 with zero error")
counts = Circuit(2).ry(1.2, 0).run(200000, seed=7)
m, e = estimate_z(counts, 0)
check(abs(m - np.cos(1.2)) < 4 * e, "the estimate is within 4 standard errors of cos(1.2) for 200000 shots")
check(e < 0.003, "200000 shots give a standard error below 0.003")
```

**Line by line.**

- `N = sum(counts.values())` is the number of shots.
- `bits[q]` is the outcome of qubit `q` in each bit string (qubit 0 first); bit `'0'` is the $+1$ eigenvalue of $Z$.
- The mean of the $\pm1$ values estimates $\expval Z$. Its standard error follows from $\operatorname{Var}(\pm1) = 1 - \mu^2$, divided by $N$ and square-rooted. `max(0, ...)` guards against $|\hat\mu|$ rounding to slightly above 1.
- The last test runs a real simulated experiment and checks that the truth lies within the error bars, as it should almost always.
:::

## 5.6 Complementarity and the uncertainty principle

The $Z$ basis and the $X$ basis are **mutually unbiased**: every state of one basis has overlap $\tfrac12$ with every state of the other. A qubit with a definite $Z$ value ($\ket0$) has a completely random $X$ value, and the other way round. More generally, for observables $A$ and $B$ (the Robertson uncertainty relation),

$$\Delta A\,\Delta B \ge \tfrac12\left|\expval{[A,B]}\right|, \qquad \Delta A = \sqrt{\operatorname{Var}A}.$$

For $A = X$ and $B = Y$: $[X,Y] = 2iZ$, so $\Delta X\,\Delta Y\ge|\expval Z|$. Only states on the equator ($\expval Z = 0$) can have both $\Delta X$ and $\Delta Y$ small, and only one of them at a time. On the Bloch sphere the constraint $\expval X^2+\expval Y^2+\expval Z^2\le 1$ says the same thing geometrically. Complementarity is the resource behind quantum cryptography (Module 12): an eavesdropper who doesn't know the basis cannot read a qubit without disturbing it.

:::quiz single
A qubit is in $\ket0$. What are $\Delta Z$ and $\Delta X$?
- [ ] $\Delta Z = 1$, $\Delta X = 0$
- [x] $\Delta Z = 0$, $\Delta X = 1$
- [ ] both $\tfrac12$
- [ ] both 0
> $\ket0$ is a $Z$ eigenstate: $\Delta Z = 0$. For $X$, $\expval X = 0$ and $\expval{X^2} = 1$, so $\Delta X = 1$, the maximum for a $\pm1$ observable. The Robertson bound for $(Z, X)$ is $|\expval Y| = 0$, so it is satisfied with room to spare.
:::

## 5.7 Distinguishing states and generalised measurements

You are given one copy of either $\ket{\psi_0}$ or $\ket{\psi_1}$ (with equal probability). If they are orthogonal, measuring in a basis containing both identifies the state perfectly. If they are not, **no measurement can be always right**. The best possible success probability is the **Helstrom bound**

$$P_{\text{success}} = \frac12\left(1 + \sqrt{1 - |\braket{\psi_0}{\psi_1}|^2}\right),$$

reached by measuring in the basis placed symmetrically around the two states. Alternatively, a **generalised measurement** can be **unambiguous**: it never makes a mistake but sometimes answers "inconclusive", and the best success probability is $1 - |\braket{\psi_0}{\psi_1}|$.

Generalised measurements, called **POVMs** (positive operator-valued measures), are described by positive operators $E_m\ge0$ with $\sum_mE_m = I$ and $p(m) = \bra\psi E_m\ket\psi$. They need not be projectors, and there can be more outcomes than dimensions. Every POVM can be implemented as a projective measurement on the system plus an ancilla (**Naimark's theorem**), which is how a quantum computer runs one.

:::widget helstrom
:::

:::quiz multi
Which statements about distinguishing $\ket0$ from $\ket+$ (one copy, equal priors) are true?
- [x] No measurement identifies the state with certainty every time
- [x] The best error-allowed success probability is $\tfrac12(1+\tfrac1{\sqrt2}) \approx 0.854$
- [ ] Measuring in the $Z$ basis is optimal
- [x] An unambiguous measurement succeeds with probability $1 - \tfrac1{\sqrt2}\approx0.29$ and otherwise says "don't know"
- [ ] With two copies you could still not do better than 0.854
> $|\braket0+| = \tfrac1{\sqrt2}$. The $Z$ basis gives success 0.75 (always right for $\ket0$, right half the time for $\ket+$); the Helstrom basis, halfway between, gives 0.854. More copies help: the overlap of $n$ copies is $2^{-n/2}$, so the error decays exponentially. This is why you cannot cheat the no-cloning theorem (Module 10).
:::

:::exercise The Helstrom bound
Write `helstrom(psi0, psi1)` returning the optimal probability of identifying which of two (normalised) states you were given, with equal prior probabilities. Then the tests compare it with a brute-force search over all measurement bases of one qubit.

```python starter
import numpy as np

def helstrom(psi0, psi1):
    return 0.5
```

```python solution
import numpy as np

def helstrom(psi0, psi1):
    ov = abs(np.vdot(psi0, psi1)) ** 2
    return 0.5 * (1 + np.sqrt(1 - ov))
```

```python tests
import numpy as np
from qc import ket
check_close(helstrom(ket("0"), ket("1")), 1, "orthogonal states: success 1")
check_close(helstrom(ket("0"), ket("0")), 0.5, "identical states: success 1/2")
check_close(helstrom(ket("0"), ket("+")), 0.5 * (1 + 1 / np.sqrt(2)), "|0> versus |+>")
a, b = np.array([1, 0.3j]) / np.hypot(1, 0.3), np.array([0.4, 1]) / np.hypot(0.4, 1)
best = 0
for t in np.linspace(0, np.pi, 181):
    for p in np.linspace(0, 2 * np.pi, 181):
        m0 = np.array([np.cos(t / 2), np.exp(1j * p) * np.sin(t / 2)])
        P0a = abs(np.vdot(m0, a)) ** 2; P0b = abs(np.vdot(m0, b)) ** 2
        best = max(best, 0.5 * P0a + 0.5 * (1 - P0b))
check(abs(best - helstrom(a, b)) < 2e-3, "a brute-force search over measurement bases reaches the bound (and no further)")
```

**Line by line.** The formula only needs the overlap $|\braket{\psi_0}{\psi_1}|^2$, computed with `np.vdot`, which conjugates the first argument. The test searches all measurement bases $\{\ket{m_0},\ket{m_1}\}$ on a fine grid of the Bloch sphere and computes the success $\tfrac12 P(m_0|\psi_0) + \tfrac12P(m_1|\psi_1)$. Its best value agrees with the formula to grid accuracy, so no projective measurement beats Helstrom. (POVMs don't either; the bound holds for all measurements.)
:::

## 5.8 Mid-circuit measurement and deferred measurement

Measurements can happen in the middle of a circuit, and later gates can depend on their results: **classical feed-forward**, written `if (c==1) x q[1];` in OpenQASM. Teleportation (Module 10) and error correction (Module 23) need it. The composer runs such **dynamic circuits** shot by shot:

:::composer n=2 panels=probs,code panel=probs
h q[0];
measure q[0] -> c[0];
if(c==1) x q[1];
measure q[1] -> c[1];
:::

**The principle of deferred measurement**: a measurement whose result only controls later gates can be moved to the end of the circuit by replacing each classically controlled gate with a quantum-controlled one. The statistics are identical. Replace `if(c==1) x q[1]` by `cx q[0],q[1]` and measure both at the end; the output distribution is the same. This is why theory often ignores mid-circuit measurements, and why hardware supports them anyway: they let you **reuse** qubits (measure and reset an ancilla) and keep circuits short.

:::quiz single
In the circuit above, which outcomes $c_0c_1$ occur?
- [ ] all four, each with probability ¼
- [x] $00$ and $11$, each with probability ½
- [ ] only $00$
- [ ] $01$ and $10$
> Qubit 0 gives a random bit. If it is 1, qubit 1 is flipped to 1; otherwise it stays 0. The bits are perfectly correlated, the same statistics as measuring the Bell state made by the CNOT that the deferred-measurement principle substitutes.
:::

## 5.9 A watched pot: the quantum Zeno effect

Let a qubit turn slowly from $\ket0$ to $\ket1$. If you leave it alone, it arrives. If you measure it again and again on the way, it hardly moves. This isn't a joke: it follows from the Born rule in two lines.

Split a rotation by $\pi$ into $n$ steps of $\pi/n$. After one step the probability of still finding $\ket0$ is $\cos^2\tfrac\pi{2n}$, and then the state *is* $\ket0$ again. So

$$P(\text{still }0\text{ after all }n) = \Big(\cos^2\frac\pi{2n}\Big)^n \approx 1 - \frac{\pi^2}{4n}\ \longrightarrow\ 1 .$$

For short times the probability of a change grows like $t^2$, not like $t$. Halving the time between two looks quarters the chance of a jump in each, so frequent looking wins.

:::composer n=1 panels=probs,bloch,code panel=probs
qreg q[1]; creg c[1];
ry(pi/4) q[0];
ry(pi/4) q[0];
ry(pi/4) q[0];
ry(pi/4) q[0];
:::

*Without measurements the four quarter turns add up to a flip. Insert a measurement after each step and the probability of ending in $\ket1$ falls.*

**It's used in earnest.** Error correction asks again and again "has an error happened?", and so keeps small errors from growing (Module 23). With a clever arrangement you can even find out whether an absorbing object is in a beam *without* a photon hitting it: the Elitzur–Vaidman "bomb test". The object acts as the observer that freezes the photon.

:::quiz single
A radioactive atom decays exponentially: the probability grows like $t$ for small $t$. Would constant observation stop it?
- [ ] Yes, as with every quantum system
- [x] In practice no: the effect needs the $t^2$ behaviour, which for such a decay lasts only for an unmeasurably short time
- [ ] Only if you look with your own eyes
- [ ] It would decay faster at first and then stop
> With $p\propto t$, $n$ looks at intervals $t/n$ give the same total. No gain.
:::

:::exercise Zeno in numbers
Write `survival(theta, n)`: the probability that a qubit starting in $\ket0$ is found in $\ket0$ at **every one** of $n$ measurements, when a total rotation $R_y(\theta)$ is split into $n$ equal steps with a measurement after each. Then write `looks_needed(theta, p)`: the smallest $n$ for which the survival probability is at least $p$.

```python starter
import numpy as np

def survival(theta, n):
    return np.cos(theta / 2) ** 2

def looks_needed(theta, p):
    return 1
```

```python solution
import numpy as np

def survival(theta, n):
    return np.cos(theta / (2 * n)) ** (2 * n)

def looks_needed(theta, p):
    n = 1
    while survival(theta, n) < p:
        n += 1
    return n
```

```python tests
import numpy as np
from qc import Ry, ket
check_close(survival(np.pi, 1), 0, "one look: it has flipped")
check_close(survival(np.pi, 2), 0.25, "two looks: 1/4")
check_close(looks_needed(np.pi, 0.9), 24, "24 looks keep it with 90 %")
psi, p = ket("0"), 1.0
for _ in range(7):
    psi = Ry(1.3 / 7) @ psi
    p *= abs(psi[0]) ** 2; psi = ket("0")
check_close(survival(1.3, 7), p, "agrees with a step-by-step simulation")
```

**Line by line.** $R_y(\alpha)$ leaves the amplitude $\cos\tfrac\alpha2$ on $\ket0$. With $\alpha = \theta/n$ the probability per step is $\cos^2\tfrac\theta{2n}$, and the $n$ independent successes multiply. The approximation $1-\theta^2/4n$ predicts $n\approx\pi^2/0.4\approx 25$, close to the exact 24.
:::

## This module on one page

- $p(k) = |\braket k\psi|^2$, and afterwards the state is $\ket k$.
- To measure in another basis, rotate first, then measure in $Z$.
- The error of an average falls like $1/\sqrt{\text{shots}}$: ten times better costs a hundred times more.
- Non-commuting observables can't both be sharp.
- Measuring one qubit of an entangled pair changes what you know about the other.

**Common mistakes**

| Mistake | Better |
|---|---|
| Reading amplitudes from one shot | one shot gives one bit string |
| "The state had the value all along" | not in general (Module 11) |
| Forgetting to renormalise after a partial measurement | divide by the square root of the probability |

## Challenge questions

**1.** Show that no measurement on one copy of an unknown qubit can determine its state, even in principle. How many copies do you need to estimate its Bloch vector to precision $\epsilon$?

:::answer Answer
A measurement with $k$ outcomes yields at most $\log_2k$ bits, but a state has two continuous parameters. More precisely, outcome probabilities are linear in $\ketbra\psi\psi$, and the posterior after one outcome cannot pin down a point on the sphere. With $N$ copies split between $X$, $Y$ and $Z$ measurements, each Bloch component is estimated with standard error about $\sqrt{3/N}$, so $\epsilon$ precision needs $N = O(1/\epsilon^2)$ copies. That is the tomography project below. Adaptive and collective strategies improve the constant but not the scaling for estimating a single qubit, and for $n$ qubits full tomography needs exponentially many copies, about $4^n/\epsilon^2$. Classical shadows (Huang, Kueng and Preskill 2020) reduce that dramatically when you only need many *predictions* rather than the full state.
:::

**2.** Show that measuring $Z\otimes Z$ on $\tfrac1{\sqrt2}(\ket{00}+\ket{11})$ leaves the state unchanged, but measuring $Z\otimes I$ destroys the entanglement.

:::answer Answer
$Z\otimes Z$ has eigenvalue $+1$ on both $\ket{00}$ and $\ket{11}$, so the Bell state lies entirely in the $+1$ eigenspace: $P_{+1}\ket{\Phi^+} = \ket{\Phi^+}$. The outcome is $+1$ with certainty and the state is untouched. $Z\otimes I$ distinguishes $\ket{00}$ (eigenvalue $+1$) from $\ket{11}$ ($-1$), so the state collapses to one of them, a product state. Measuring **joint** observables that a state is an eigenstate of reveals nothing about the individual qubits; error-correcting codes are built so that the syndromes are of exactly this kind.
:::

**3.** Prove the Robertson uncertainty relation $\Delta A\,\Delta B\ge\tfrac12|\expval{[A,B]}|$.

:::answer Answer
Let $A' = A - \expval A$ and $B' = B - \expval B$, and set $\ket a = A'\ket\psi$, $\ket b = B'\ket\psi$. Then $\braket aa = (\Delta A)^2$ and $\braket bb = (\Delta B)^2$. Cauchy–Schwarz gives $(\Delta A)^2(\Delta B)^2\ge|\braket ab|^2\ge(\operatorname{Im}\braket ab)^2$. Now $\braket ab - \braket ba = \bra\psi[A',B']\ket\psi = \expval{[A,B]}$ (constants commute with everything), and $\braket ab - \overline{\braket ab} = 2i\operatorname{Im}\braket ab$. So $|\operatorname{Im}\braket ab| = \tfrac12|\expval{[A,B]}|$.
:::

## Plan your project: single-qubit state tomography

Someone gives you a device that prepares the same unknown qubit state again and again. Reconstruct it.

**What to build.**

1. `simulate_data(psi, shots, rng)`: measure $X$, $Y$ and $Z$, each `shots` times, using basis-change rotations and `qc.sample`, and return the counts.
2. **Linear inversion**: $\hat r_k = (n_k^{+} - n_k^-)/N$ for $k = x, y, z$. The estimate can land **outside** the Bloch ball, which is unphysical.
3. **Physical estimate**: if $|\hat r|>1$, rescale it to length 1. Then implement **maximum likelihood**: maximise $\sum_k \big[n_k^+\log\tfrac{1+r_k}2 + n_k^-\log\tfrac{1-r_k}{2}\big]$ over $|\vec r|\le1$.
4. **Error analysis**: for $N$ from 10 to $10^5$, repeat 200 times and plot the average infidelity $1 - F$ against $N$ on log–log axes. Find the slope. (For a pure true state, $F = \bra\psi\hat\rho\ket\psi = \tfrac12(1+\vec r\cdot\hat{\vec r})$.)

**Plan before you code.** Which rotation do you apply before measuring to get $X$ and $Y$ statistics? Why is $\mathbb E[\hat r_k] = r_k$? Why does infidelity fall as $1/N$ for pure states even though each component's error falls as $1/\sqrt N$? (Hint: on the surface of the sphere, errors in the radial direction are cut off, and the first-order term in the tangential error cancels.)

**Milestones.** (1) Data simulation, with a check that the $Z$ frequencies match the Born rule. (2) Linear inversion. (3) Projection onto the ball and maximum likelihood. (4) The scaling plot.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import matplotlib.pyplot as plt
from scipy.optimize import minimize
from qc import H, Sdg, sample

ROT = {"x": H, "y": H @ Sdg, "z": np.eye(2)}     # rotate so that the axis becomes Z


def simulate_data(psi, shots, rng):
    data = {}
    for k, U in ROT.items():
        c = sample(U @ psi, shots, seed=rng)
        data[k] = (c.get("0", 0), c.get("1", 0))     # (n_plus, n_minus)
    return data


def linear_inversion(data):
    return np.array([(p - m) / (p + m) for p, m in (data[k] for k in "xyz")])


def project_to_ball(r):
    L = np.linalg.norm(r)
    return r / L if L > 1 else r


def max_likelihood(data):
    n = np.array([data[k] for k in "xyz"], dtype=float)
    def nll(v):                                       # v unconstrained -> r inside the ball
        r = v / (1 + np.linalg.norm(v))               # this map has |r| < 1 always
        pp = np.clip((1 + r) / 2, 1e-12, 1)
        pm = np.clip((1 - r) / 2, 1e-12, 1)
        return -np.sum(n[:, 0] * np.log(pp) + n[:, 1] * np.log(pm))
    r0 = project_to_ball(linear_inversion(data)) * 0.99
    v0 = r0 / (1 - np.linalg.norm(r0))                # invert the map for a warm start
    res = minimize(nll, v0, method="Nelder-Mead", options={"xatol": 1e-9, "fatol": 1e-9, "maxiter": 4000})
    return res.x / (1 + np.linalg.norm(res.x))


def fidelity(r_true, r_est):
    return 0.5 * (1 + r_true @ r_est)


theta, phi = 1.0, 2.0
psi = np.array([np.cos(theta / 2), np.exp(1j * phi) * np.sin(theta / 2)])
r_true = np.array([np.sin(theta) * np.cos(phi), np.sin(theta) * np.sin(phi), np.cos(theta)])
rng = np.random.default_rng(0)

d = simulate_data(psi, 1000, rng)
print("Z frequencies:", d["z"], " Born rule predicts P(0) =", round(np.cos(theta / 2) ** 2, 4))
print("linear inversion:", np.round(linear_inversion(d), 4), " true:", np.round(r_true, 4))
print("max likelihood :", np.round(max_likelihood(d), 4))

Ns = [10, 30, 100, 300, 1000, 3000, 10000, 100000]
inf_lin, inf_ml = [], []
for N in Ns:
    a, b = [], []
    for _ in range(200):
        d = simulate_data(psi, N, rng)
        a.append(1 - fidelity(r_true, project_to_ball(linear_inversion(d))))
        b.append(1 - fidelity(r_true, max_likelihood(d)) if N <= 3000 else np.nan)
    inf_lin.append(np.mean(a)); inf_ml.append(np.nanmean(b) if N <= 3000 else np.nan)
slope = np.polyfit(np.log(Ns), np.log(inf_lin), 1)[0]
print("infidelity versus N, slope of the log-log fit:", round(slope, 3))
plt.loglog(Ns, inf_lin, "o-", label="linear inversion + projection")
plt.loglog(Ns[:6], inf_ml[:6], "s--", label="maximum likelihood")
plt.loglog(Ns, 1 / np.array(Ns), "k:", label="1/N")
plt.xlabel("shots per axis N"); plt.ylabel("average infidelity"); plt.legend(); plt.title("Single-qubit tomography")
plt.show()
```

**`ROT`.** To measure along $x$ we apply $H$ (which maps $\ket\pm\to\ket{0/1}$) and then measure $Z$. For $y$ we apply $HS^\dagger$: as a matrix product the gate written **rightmost**, $S^\dagger$, acts first. Outcome `"0"` then means the $+1$ eigenvalue of that Pauli.

**`simulate_data`.** `sample(U @ psi, shots, seed=rng)` draws shots from the rotated state. Passing the generator object as the seed continues one random stream, so repeated calls give independent data. We store $(n^+, n^-)$ per axis.

**`linear_inversion`.** $\hat r_k = (n^+-n^-)/N$ is the frequency estimate of $\expval{\sigma_k}$: unbiased, with variance $(1-r_k^2)/N$. Nothing forces $\lvert\hat r\rvert\le1$; for a pure state on the surface, about half of all estimates land outside.

**`project_to_ball`.** Rescaling an outside point onto the sphere is the simplest physical fix. (The closest physical state in other metrics, such as the Frobenius norm on density matrices, gives the same radial projection for one qubit.)

**`max_likelihood`.** The log-likelihood of the data is the sum over axes and outcomes of count × log(probability), with $P(\pm) = (1\pm r_k)/2$. The constraint $|\vec r|\le1$ is handled by optimising an unconstrained vector $v$ and mapping it with $r = v/(1+|v|)$, which always lies strictly inside the ball. `np.clip` avoids $\log 0$. A warm start from the projected linear estimate (inverted through the same map) makes Nelder–Mead converge quickly. Maximum likelihood always returns a physical state and is statistically efficient.

**The scaling result.** The fitted slope is close to $-1$: **infidelity falls as $1/N$**, while each component's error falls as $1/\sqrt N$. The reason is that for a pure state, $1 - F = \tfrac12(1 - \vec r\cdot\hat{\vec r})$, and a small tangential deviation $\delta$ changes $\vec r\cdot\hat{\vec r}$ only at second order, $1 - \cos\delta\approx\delta^2/2\propto 1/N$. Radial errors outwards are removed by the projection, and inward ones of order $1/\sqrt N$ appear in the fidelity at first order but only with a small weight. Maximum likelihood tracks the same line with a slightly smaller constant. For mixed states the infidelity scales as $1/\sqrt N$ instead, which is one reason tomography of high-purity states is "easier" than its naive error bars suggest.
:::

## The research frontier

- **Classical shadows** (Huang, Kueng and Preskill, *Nature Physics* 2020) predict $M$ observables of an $n$-qubit state from $O(\log M)$ randomised measurements, without full tomography. They are now a standard tool for estimating energies, entanglement and fidelities on hardware.
- **Mid-circuit measurement and feed-forward** at scale, with low latency, high fidelity and no crosstalk onto the unmeasured qubits, is an engineering frontier for error correction and for measurement-based protocols.
- **Quantum metrology** uses entangled probes to reach the Heisenberg limit $1/N$ instead of the shot-noise limit $1/\sqrt N$. Noise usually destroys that advantage, and finding robust schemes (with error correction for sensing) is open.

**Read next.** Nielsen and Chuang, Sections 2.2.3–2.2.6. Peres, *Quantum Theory: Concepts and Methods*, Chapter 9 (POVMs). Helstrom, *Quantum Detection and Estimation Theory*. Huang, Kueng and Preskill, "Predicting many properties of a quantum system from very few measurements", *Nature Physics* 16 (2020).

## Five books, one chapter

:::merge
all: The Born rule, projection, and repeated runs: that's the only way in which information leaves a quantum computer.
nc | formulates measurement in three levels of generality: operators, projectors, POVMs.
gentle | devotes a chapter to measuring *several* qubits, the point where most beginners stumble.
wong | works out small cases by hand, including different bases.
hidary | connects the postulate with what a program returns: counts.
differ: The older books call a measurement an axiom about "states before and after". Programs return only counts. Section 5.5 here links the two with error bars, which most textbooks leave out.
:::

**Further reading on this topic**

:::books
wiseman | Chapter 1 | Generalised and continuous measurements
mermin | Chapter 1 | Measurement gates, explained with care
:::
