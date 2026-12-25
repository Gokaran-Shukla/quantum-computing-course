---
title: "Quantum Phase Estimation"
part: Part III · Quantum Algorithms
focus: ★★★ Core
time: 8 h
summary: The subroutine behind factoring, quantum chemistry and linear algebra. The Hadamard test; phase kickback from controlled powers U^(2^k); the full phase estimation circuit and its inverse QFT; exact phases versus the general case, the outcome distribution and the 8/π² guarantee; how many qubits buy how many bits with what confidence; what happens when the input is not an eigenvector (phase estimation as a measurement of U, and projection onto eigenstates); the cost of controlled powers; and single-ancilla iterative phase estimation with Heisenberg scaling. Project - the ground-state energy of the hydrogen molecule by phase estimation, with the full circuit, the analytic distribution, and an iterative single-ancilla version.
tag: Read the phase of a rotation, bit by bit: the engine inside Shor's algorithm and quantum chemistry.
first: 1,2,3
---

Quantum phase estimation (QPE) answers one question: given a unitary $U$ and an eigenvector $\ket u$ with $U\ket u = e^{2\pi i\varphi}\ket u$, what is $\varphi$? That question is surprisingly universal. Factoring is phase estimation of a modular-multiplication unitary (Module 16). Molecular energies are phases of $e^{-iHt}$ (Modules 19 and 30). Solving linear systems uses phase estimation to invert a matrix's eigenvalues (Module 20). If you understand one algorithm in depth, make it this one.

:::start
plain: A clock hand turns at an unknown speed. If you look after 1, 2, 4, 8 … steps, each look gives you one more digit of the speed. Phase estimation does that with a quantum gate.
can: run phase estimation and read the result
can: choose the number of qubits for an accuracy
can: say what happens if the input isn't an eigenstate
words: phase estimation, eigenphase, Hadamard test, controlled gate, ancilla, Heisenberg limit, eigenvector
:::

## 15.1 The Hadamard test

A single ancilla already reveals information about an eigenphase. Prepare the ancilla in $\ket+$, apply controlled-$U$ to $\ket u$, and the phase kicks back:

$$\frac{\ket0+\ket1}{\sqrt2}\ket u\xrightarrow{C(U)}\frac{\ket0+e^{2\pi i\varphi}\ket1}{\sqrt2}\ket u .$$

A final $H$ gives $P(0) = \tfrac12(1+\cos2\pi\varphi)$. For a general state $\ket\psi$ the same circuit (the **Hadamard test**) gives $P(0) - P(1) = \operatorname{Re}\bra\psi U\ket\psi$; inserting $S^\dagger$ before the final $H$ gives the imaginary part. Estimating $\cos 2\pi\varphi$ this way to precision $\epsilon$ costs $O(1/\epsilon^2)$ repetitions, the shot-noise scaling of Module 05. Phase estimation does exponentially better in the number of bits.

:::challenge Kick a phase back onto the control
target: state:[[0,0],[0.7071067811865476,0],[0,0],[0.5,0.5]]
gates: h,x,cp,t
max: 3
n: 2

Qubit 1 is the target; prepare it in the eigenstate $\ket1$ of $T$ (eigenvalue $e^{i\pi/4}$). Put the control (qubit 0) in $\ket+$ and apply a controlled-$T$ (a `cp` with angle $\pi/4$). The control should end in $\tfrac1{\sqrt2}(\ket0 + e^{i\pi/4}\ket1)$ while the target stays $\ket1$.

```qasm solution
x q[1];
h q[0];
cp(pi/4) q[0],q[1];
```
The target is unchanged because it is an eigenvector, but the control's $\ket1$ branch picks up the eigenvalue: the phase that "belongs" to $U$ appears on the control. This is phase kickback, the first step of phase estimation. The control now carries $\varphi = \tfrac18$ in its relative phase.
:::

## 15.2 The phase estimation circuit

Use $t$ **counting qubits**. Counting qubit $j$ (with weight $2^{t-1-j}$, so qubit 0 is the most significant) controls $U^{2^{t-1-j}}$, and each controlled power kicks back the phase $2\pi\varphi\,2^{t-1-j}$:

$$\ket{0}^{\otimes t}\ket u\xrightarrow{H^{\otimes t}}\ \xrightarrow{\text{controlled powers}}\ \frac1{\sqrt{2^t}}\sum_{k=0}^{2^t-1}e^{2\pi i\varphi k}\ket k\ket u .$$

Compare with the product formula of Module 14: if $\varphi = m/2^t$ exactly, this is $\text{QFT}\ket m$. So an **inverse QFT** returns $\ket m$, and measuring gives $\varphi = m/2^t$ with certainty.

:::challenge Phase estimation of S with two counting qubits
target: state:|011>
gates: h,x,cp,swap
max: 9
n: 3

Qubits 0 and 1 are counting qubits (qubit 0 most significant) and qubit 2 is the target. Estimate the eigenphase of $S$ on $\ket1$ ($S\ket1 = e^{2\pi i\cdot\frac14}\ket1$, so $\varphi = 0.01_2$). Prepare $\ket1$, apply $H$ to the counting qubits, the controlled powers ($S^2 = Z$ controlled by qubit 0, $S$ controlled by qubit 1, as `cp(pi)` and `cp(pi/2)`), then the two-qubit inverse QFT. The register should read $\ket{01}$.

```qasm solution
x q[2];
h q[0];
h q[1];
cp(pi) q[0],q[2];
cp(pi/2) q[1],q[2];
swap q[0],q[1];
h q[1];
cp(-pi/2) q[1],q[0];
h q[0];
```
After the controlled powers the counting register holds $\tfrac12\sum_k e^{2\pi i k/4}\ket k = \text{QFT}\ket{01}$. The last four gates are $\text{QFT}^\dagger$ on two qubits (SWAP, then the reversed QFT with negative angles), giving $\ket{01}$: $\varphi = 1/4$ exactly.
:::

**The general case.** If $\varphi$ is not a $t$-bit fraction, the outcome $m$ has probability

$$P(m) = \left|\frac{1}{2^t}\sum_{k=0}^{2^t-1}e^{2\pi ik(\varphi - m/2^t)}\right|^2 = \frac{\sin^2\!\big(\pi2^t\delta\big)}{2^{2t}\sin^2(\pi\delta)},\qquad\delta = \varphi - \frac m{2^t}.$$

The nearest $t$-bit value has probability at least $4/\pi^2\approx0.405$, and the two nearest together at least $8/\pi^2\approx0.81$. The sidelobes decay like $1/\delta^2$. To obtain $n$ correct bits with failure probability at most $\epsilon$, use $t = n + \lceil\log_2(2 + \tfrac{1}{2\epsilon})\rceil$ counting qubits (Nielsen and Chuang, Eq. 5.35).

:::widget qpe
:::

:::quiz single
With $t$ counting qubits and an exact eigenvector, what precision does one run of phase estimation achieve with constant probability?
- [ ] $1/\sqrt t$
- [ ] $1/t$
- [x] about $2^{-t}$
- [ ] about $2^{-t/2}$
> One run returns $t$ bits of $\varphi$, so the error is of order $2^{-t}$. The total number of uses of $U$ is $\sum_k2^k\approx2^t$, so precision $\epsilon$ costs $O(1/\epsilon)$ applications of $U$: the **Heisenberg limit**, quadratically better than the $O(1/\epsilon^2)$ of repeated Hadamard tests.
:::

:::exercise The phase estimation distribution
Write `qpe_probs(phi, t)` returning the array of probabilities $P(m)$, $m = 0..2^t-1$, from the formula $\left|\frac{1}{2^t}\sum_ke^{2\pi ik(\varphi-m/2^t)}\right|^2$ (compute the sum directly with NumPy; no special cases needed).

```python starter
import numpy as np

def qpe_probs(phi, t):
    M = 2 ** t
    return np.ones(M) / M
```

```python solution
import numpy as np

def qpe_probs(phi, t):
    M = 2 ** t
    k = np.arange(M)
    m = np.arange(M)[:, None]
    amp = np.exp(2j * np.pi * k * (phi - m / M)).sum(axis=1) / M
    return np.abs(amp) ** 2
```

```python tests
import numpy as np
p = qpe_probs(5 / 16, 4)
check(abs(p[5] - 1) < 1e-12, "phi = 5/16 with t = 4: outcome 5 with certainty")
check(abs(qpe_probs(0.3, 6).sum() - 1) < 1e-12, "the probabilities sum to 1")
worst = min(np.sort(qpe_probs(phi, 5))[-2:].sum() for phi in np.linspace(0, 1, 401))
check(worst >= 8 / np.pi ** 2 - 1e-9, "the two most likely outcomes always carry at least 8/pi^2")
check(int(np.argmax(qpe_probs(0.7, 8))) == round(0.7 * 256), "the most likely outcome is the nearest 8-bit value")
```

**Line by line.** `m[:, None]` turns the outcome index into a column so that NumPy broadcasts the exponent over every pair $(m, k)$ at once; summing over `k` gives one amplitude per outcome. The checks confirm the exact case, normalisation, the $8/\pi^2$ guarantee over 401 phases, and that the peak sits at the nearest $t$-bit value.
:::

:::exercise Phase estimation as a circuit
Write `qpe_circuit_probs(phi, t)` that builds the full circuit with `qc.Circuit(t + 1)` for $U = P(2\pi\varphi)$ with target qubit $t$ prepared in $\ket1$: Hadamards on the counting qubits, `cp(2*pi*phi*2**(t-1-j), j, t)` for each counting qubit $j$, then the inverse QFT on qubits $0..t-1$ (SWAPs, then for $j = t-1$ down to 0 the controlled phases $P(-2\pi/2^{k-j+1})$ from $k > j$ and $H$ on $j$). Return the probabilities of the counting register (sum over the target).

```python starter
import numpy as np
from qc import Circuit

def qpe_circuit_probs(phi, t):
    return np.ones(2 ** t) / 2 ** t
```

```python solution
import numpy as np
from qc import Circuit

def qpe_circuit_probs(phi, t):
    c = Circuit(t + 1)
    c.x(t)
    for j in range(t):
        c.h(j)
    for j in range(t):
        c.cp(2 * np.pi * phi * 2 ** (t - 1 - j), j, t)
    for j in range(t // 2):
        c.swap(j, t - 1 - j)
    for j in reversed(range(t)):
        for k in reversed(range(j + 1, t)):
            c.cp(-2 * np.pi / 2 ** (k - j + 1), k, j)
        c.h(j)
    p = np.abs(c.state()) ** 2
    return p.reshape(2 ** t, 2).sum(axis=1)
```

```python tests
import numpy as np
def formula(phi, t):
    M = 2 ** t; k = np.arange(M); m = np.arange(M)[:, None]
    return np.abs(np.exp(2j * np.pi * k * (phi - m / M)).sum(axis=1) / M) ** 2
check(abs(qpe_circuit_probs(3 / 8, 3)[3] - 1) < 1e-9, "phi = 3/8 with t = 3 reads 011 exactly")
for phi in (0.1, 0.333, 0.77):
    check_close(qpe_circuit_probs(phi, 4), formula(phi, 4), f"phi = {phi}: the circuit reproduces the analytic distribution", tol=1e-9)
```

**Line by line.**

- `c.x(t)` prepares the eigenvector $\ket1$ of $P(2\pi\varphi)$, with eigenvalue $e^{2\pi i\varphi}$.
- Counting qubit $j$ has weight $2^{t-1-j}$, so it controls $U^{2^{t-1-j}} = P(2\pi\varphi\,2^{t-1-j})$: a power of a phase gate is a phase gate with a multiplied angle. In general, implementing $U^{2^k}$ is the expensive part (Section 15.4).
- The inverse QFT is the gate sequence from Module 14's exercise.
- The state is indexed with the counting register as the most significant bits and the target last, so `reshape(2**t, 2).sum(axis=1)` sums out the target.
:::

## 15.3 When the input is not an eigenvector

Write the input in the eigenbasis of $U$: $\ket\psi = \sum_kc_k\ket{u_k}$. By linearity, phase estimation produces

$$\sum_kc_k\ket{\tilde\varphi_k}\ket{u_k},$$

where $\ket{\tilde\varphi_k}$ is the counting register peaked at $\varphi_k$. Measuring returns an estimate of $\varphi_k$ with probability $|c_k|^2$, and **collapses the target onto (approximately) $\ket{u_k}$**. Phase estimation is a **measurement in the eigenbasis of $U$**. This has two big consequences:

- **No eigenvector needed.** A good approximation of the ground state, such as the Hartree–Fock state in chemistry, with overlap $|c_0|^2$, yields the ground-state energy with probability $|c_0|^2$ per run, about $1/|c_0|^2$ runs in expectation. The overlap is the crux of quantum chemistry on quantum computers (Module 30).
- **State preparation.** After the measurement the target *is* the eigenstate, so phase estimation can prepare ground states by projection.

:::quiz multi
Phase estimation is run on $U$ with input $\tfrac{\sqrt3}2\ket{u_0} + \tfrac12\ket{u_1}$ and enough counting qubits. Which statements hold?
- [x] The outcome estimates $\varphi_0$ with probability $\tfrac34$
- [x] After seeing an estimate of $\varphi_1$, the target is (approximately) $\ket{u_1}$
- [ ] The outcome is the average phase $\tfrac34\varphi_0 + \tfrac14\varphi_1$
- [x] Repeating on fresh copies gives both phases, in about the ratio 3 : 1
- [ ] The algorithm fails because the input is not an eigenvector
> The register ends entangled with the target, so a measurement selects one eigenpair with probability $|c_k|^2$. It never outputs averages; that would be what a Hadamard test estimates.
:::

## 15.4 The cost: controlled powers

The circuit needs controlled-$U^{2^k}$ for $k$ up to $t-1$. Everything depends on how cheaply those powers can be made:

- **Modular multiplication** (Shor): $U_a\ket y = \ket{ay\bmod N}$, so $U_a^{2^k} = U_{a^{2^k}\bmod N}$. The power is a *different* multiplication with the same cost; compute $a^{2^k}\bmod N$ classically by repeated squaring. Total cost: polynomial in $t$.
- **Hamiltonian evolution** (chemistry): $U = e^{-iH\tau}$ and $U^{2^k} = e^{-iH2^k\tau}$, which costs $2^k$ times as much to simulate. The total is $O(2^t)$, exactly the Heisenberg-limited $O(1/\epsilon)$ cost. Fine, but large for chemical accuracy.
- Generic $U$: just repeat it $2^k$ times.

## 15.5 Iterative, single-ancilla phase estimation

The inverse QFT followed by measurement can be done semiclassically (Module 14), so the $t$ counting qubits can be replaced by **one** reused ancilla. **Iterative phase estimation** (Kitaev; Dobšíček et al. 2007) measures the least significant bit first:

1. Ancilla in $\ket+$; controlled-$U^{2^{t-1}}$; this kicks back $2\pi\cdot 0.\varphi_t$ (only the last bit survives modulo $2\pi$); $H$; measure: that is bit $\varphi_t$.
2. For the next bit, controlled-$U^{2^{t-2}}$ kicks back $2\pi\cdot0.\varphi_{t-1}\varphi_t$. **Subtract** the already-known part with a phase $R_z$ correction $-2\pi\cdot0.0\varphi_t$ before the $H$, then measure $\varphi_{t-1}$.
3. Continue down to $\varphi_1$.

One ancilla, $t$ rounds, the same $2^t$ total uses of $U$. Each round's measurement result feeds the next round's correction: a dynamic circuit (Module 05). Modern variants (robust phase estimation, Bayesian phase estimation, and quantum signal processing based methods) tolerate noise and early stopping; they are the leading candidates for **early fault-tolerant** chemistry.

:::exercise Iterative phase estimation, bit by bit
Write `iterative_qpe(phi, t)` for a phase that is exactly a $t$-bit fraction ($\varphi = m/2^t$). Simulate one ancilla per round: for $k = t$ down to 1, the ancilla picks up the phase $\theta_k = 2\pi\,2^{k-1}\varphi$ from controlled-$U^{2^{k-1}}$; subtract the correction $2\pi\cdot 0.0\varphi_{k+1}\varphi_{k+2}\cdots\varphi_t$ built from the bits already measured. Then the ancilla is $\tfrac1{\sqrt2}(\ket0+e^{i\pi\varphi_k}\ket1)$, and $H$ followed by a measurement gives $\varphi_k$ deterministically. Return $m$.

```python starter
import numpy as np

def iterative_qpe(phi, t):
    return 0
```

```python solution
import numpy as np

def iterative_qpe(phi, t):
    bits = {}                                          # bits[k] = phi_k, phi = 0.phi_1 phi_2 ... phi_t
    for k in range(t, 0, -1):
        theta = 2 * np.pi * 2 ** (k - 1) * phi        # kickback from controlled-U^(2^(k-1))
        known = sum(bits[j] / 2 ** (j - k + 1) for j in range(k + 1, t + 1))   # 0.0 phi_{k+1} ... phi_t
        theta -= 2 * np.pi * known                     # the feedback correction
        anc = np.array([1, np.exp(1j * theta)]) / np.sqrt(2)
        p1 = abs((anc[0] - anc[1]) / np.sqrt(2)) ** 2  # after H: amplitude of |1> is (a0 - a1)/sqrt2
        bits[k] = int(round(p1))
    return sum(bits[k] << (t - k) for k in range(1, t + 1))
```

```python tests
import numpy as np
for t in (1, 3, 6, 10):
    for m in [0, 1, 2 ** t - 1, (2 ** t) // 3]:
        check(iterative_qpe(m / 2 ** t, t) == m, f"t = {t}: recovers m = {m} exactly")
```

**Line by line.**

- `theta`: controlled-$U^{2^{k-1}}$ kicks back $2\pi\,2^{k-1}\varphi$. Multiplying $\varphi = 0.\varphi_1\cdots\varphi_t$ by $2^{k-1}$ shifts the binary point, so modulo $2\pi$ only $0.\varphi_k\varphi_{k+1}\cdots\varphi_t$ remains.
- `known` is $0.0\varphi_{k+1}\cdots\varphi_t$, built from the bits already measured; subtracting $2\pi\cdot$`known` leaves $2\pi\cdot0.\varphi_k = \pi\varphi_k$, either 0 or $\pi$.
- After $H$, the ancilla is $\ket0$ if the phase is 0 and $\ket1$ if it is $\pi$: a deterministic measurement. The code computes $P(1)$ and rounds it, which is exactly 0 or 1 here.
- `bits[k] << (t - k)` reassembles $m = \sum_k\varphi_k2^{t-k}$.
:::

## 15.6 A gradient with one question: Jordan's algorithm

Phase kickback and the inverse QFT can do more than find eigenvalues. Stephen Jordan showed in 2005 that they find the **gradient** of a function, all $d$ components at once, with a *single* call of the function. Classically you need at least $d+1$ calls, one for each direction.

The idea fits on three lines. Near a point, a smooth function is linear: $f(x)\approx f(0) + g\cdot x$. Put each coordinate into a superposition over a small grid of $N$ points, and let the function appear as a phase:

$$\frac1{\sqrt{N^d}}\sum_x e^{2\pi i\,g\cdot x}\ket{x_1}\cdots\ket{x_d} = \bigotimes_{j=1}^d\Big(\frac1{\sqrt N}\sum_{x_j}e^{2\pi ig_jx_j}\ket{x_j}\Big).$$

A linear phase splits into a **product**, and each factor is exactly what the inverse QFT turns into the number $g_j$. So $d$ inverse QFTs read off the whole gradient.

**The fine print.** The function must be given as a phase, coherently, which costs more than one ordinary evaluation. Curvature disturbs the result. For smooth functions, the improved algorithm by Gilyén, Arunachalam and Wiebe needs about $\sqrt d/\epsilon$ calls: a quadratic speed-up, not an exponential one. In the survey of Dalzell and others this appears as a building block for optimisation.

:::quiz single
Why does the algorithm need only one QFT per coordinate, and no QFT on the whole $N^d$-dimensional space?
- [ ] The coordinates are entangled
- [x] The phase $e^{2\pi ig\cdot x}$ factorises into one phase per coordinate
- [ ] The gradient has only one component
- [ ] Because $N$ is a power of two
> A sum in the exponent is a product of exponentials. A curvature term such as $x_1x_2$ would couple the registers.
:::

:::exercise Two slopes at once
Write `gradient(phase, N)`: `phase(x, y)` returns the number $\varphi$ with which the state $\ket x\ket y$ gets the factor $e^{2\pi i\varphi}$, for integer $0\le x,y<N$. For a linear function $\varphi = (g_1x+g_2y)/N$ with integers $g_1, g_2$, return $(g_1\bmod N,\ g_2\bmod N)$ from the *most probable* measurement result. Build the state as an $N\times N$ array, call `phase` on each entry once, and use an inverse QFT along each axis.
:::hint Hint
The inverse QFT with $e^{-2\pi ijk/N}/\sqrt N$ is `np.fft.fft(..., norm="ortho")`.
:::

```python starter
import numpy as np

def gradient(phase, N):
    g1 = N * (phase(1, 0) - phase(0, 0))
    return int(round(g1)) % N, 0
```

```python solution
import numpy as np

def gradient(phase, N):
    state = np.array([[np.exp(2j * np.pi * phase(x, y)) for y in range(N)] for x in range(N)]) / N
    state = np.fft.fft(state, axis=0, norm="ortho")
    state = np.fft.fft(state, axis=1, norm="ortho")
    k = np.argmax(np.abs(state) ** 2)
    return int(k // N), int(k % N)
```

```python tests
check(gradient(lambda x, y: (3 * x + 5 * y) / 8, 8) == (3, 5), "slopes 3 and 5")
check(gradient(lambda x, y: 0.123 + (-2 * x + 7 * y) / 16, 16) == (14, 7), "a constant doesn't matter, and -2 = 14 mod 16")
check(gradient(lambda x, y: (4 * x + 1.2 * y + 0.01 * x * y) / 16, 16) == (4, 1), "a non-integer slope and a little curvature: the nearest value")
```

**Line by line.** The constant part of $\varphi$ is a global phase and disappears. After the first FFT the amplitude is concentrated on $x = g_1$ for each $y$, after the second on $y = g_2$. The starter uses finite differences: right for one component, but it needs a further call for each additional one.
:::

## This module on one page

- $U\ket u = e^{2\pi i\varphi}\ket u$: the wanted number is $\varphi$.
- $t$ ancillas give $t$ bits, with success probability at least $4/\pi^2$ for the nearest value.
- One extra digit of accuracy doubles the running time.
- A superposition of eigenstates gives a random one of the eigenphases, with the right probabilities.
- With one ancilla used repeatedly, you save qubits but not gates.

**Common mistakes**

| Mistake | Better |
|---|---|
| "It finds the ground state" | it needs a state with enough overlap |
| $\varphi$ and $\varphi+1$ | the phase is defined only modulo 1 |
| Counting $U^{2^k}$ as one gate | the cost lies there |

## Challenge questions

**1.** Show that for $\varphi = m/2^t + \delta$ with $|\delta|\le 2^{-t-1}$, the probability of the outcome $m$ is at least $4/\pi^2$.

:::answer Answer
$P(m) = \frac{\sin^2(\pi2^t\delta)}{2^{2t}\sin^2(\pi\delta)}$. Since $|\pi2^t\delta|\le\tfrac\pi2$, $|\sin(\pi2^t\delta)|\ge\frac2\pi\,\pi2^t|\delta| = 2^{t+1}|\delta|$. And $|\sin(\pi\delta)|\le\pi|\delta|$. So $P(m)\ge\frac{2^{2t+2}\delta^2}{2^{2t}\pi^2\delta^2} = \frac4{\pi^2}$. This is the same calculation as Module 14's challenge question 3: phase estimation is the QFT reading out a "frequency".
:::

**2.** A Hadamard test estimates $\cos2\pi\varphi$ from $N$ shots with error $O(1/\sqrt N)$. Show that phase estimation with $2^t\approx N$ total uses of $U$ reaches error $O(1/N)$. Why can't one simply average many Hadamard tests on $U^{2^k}$ to get the same?

:::answer Answer
Phase estimation with $t$ qubits uses $U$ about $2^t$ times and returns $\varphi$ to within about $2^{-t}$ with constant probability; repeat $O(\log(1/\delta))$ times and take the median to boost the confidence. Error $\sim 1/N$ for $N\sim2^t$ uses. You *can* get Heisenberg scaling from Hadamard tests on $U^{2^k}$ (that is Kitaev's original algorithm, and robust phase estimation), but only by combining **different** powers to resolve the ambiguity $\varphi\to\varphi + j/2^k$. A Hadamard test on a single high power alone determines $2^k\varphi\bmod 1$, which is ambiguous. Combining powers coherently is what the QFT does in one go.
:::

**3.** What goes wrong in phase estimation if the controlled-$U$ is implemented as $U$ up to a global phase, $e^{i\alpha}U$?

:::answer Answer
A global phase of $U$ becomes a relative phase once controlled (Module 08): controlled-$(e^{i\alpha}U)$ kicks back $\varphi + \alpha/2\pi$ instead of $\varphi$. Phase estimation then measures the shifted phase. For energies this shifts every eigenvalue by the same constant, which is harmless if you know $\alpha$ and fatal if you don't. Hamiltonian-simulation subroutines must therefore track the identity component of $H$ (the $g_0\,I$ term in a molecular Hamiltonian), or subtract a known constant.
:::

## Plan your project: the energy of H₂ by phase estimation

In the minimal STO-3G basis, at bond length 0.735 Å, after symmetry reductions, the electronic Hamiltonian of H₂ fits on **two qubits** (Module 30 derives it):

$$H = -1.0524\,II + 0.3979\,IZ - 0.3979\,ZI - 0.0113\,ZZ + 0.1809\,XX$$

(full-precision coefficients in the code below). Its lowest eigenvalue plus the nuclear repulsion energy 0.7200 Ha is the exact (full CI) ground-state energy in this basis.

**What to build.**

1. Diagonalise $H$ exactly: the four energies and the ground state.
2. Choose $\tau$ so that every eigenphase of $U = e^{-iH\tau}$, $\varphi_k = -E_k\tau/2\pi \bmod 1$, is distinct and away from wrap-around. Compute the overlap of the Hartree–Fock state $\ket{01}$ with each eigenvector.
3. **Full-circuit QPE** with $t = 4$ counting qubits plus the 2 system qubits, using controlled $U^{2^k}$ matrices (`qc.controlled`) and the inverse QFT; compare the counting-register distribution with the analytic mixture $\sum_k|c_k|^2P(\varphi_k)$.
4. **Precision study**: with the analytic distribution, for $t = 4..12$ sample 200 runs each; take the most frequent outcome as the estimate of $E_0$, and plot the error against $2^t$ (the number of uses of $U$). Find the $t$ needed for chemical accuracy, 1.6 mHa.
5. **Iterative QPE** with one ancilla on the exact ground state: reach chemical accuracy and count the uses of $U$.

**Plan before you code.** What determines the probability that a run returns the ground state? Why does the estimate of $E$ have resolution $2\pi/(\tau2^t)$? How do you convert an outcome $m$ back to an energy, given the $\bmod 1$?

**Milestones.** (1) Exact energies and overlaps. (2) The full circuit matching the formula. (3) The precision plot. (4) Chemical accuracy with iterative QPE.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import matplotlib.pyplot as plt
from qc import pauli, controlled, kron, H as Hd, I, operator_on

E_NUC = 0.7199689944489797
Hm = (-1.052373245772859 * pauli("II") + 0.39793742484318045 * pauli("IZ")
      - 0.39793742484318045 * pauli("ZI") - 0.01128010425623538 * pauli("ZZ")
      + 0.18093119978423156 * pauli("XX"))

# 1. exact diagonalisation
E, V = np.linalg.eigh(Hm)
print("energies (Ha):", np.round(E, 6), "  ground state + nuclear repulsion:", round(E[0] + E_NUC, 6))

# 2. phases and overlaps with the Hartree-Fock state |01>
tau = np.pi                                       # phi = -E tau / 2 pi = -E / 2, all in (0, 1)
phis = (-E * tau / (2 * np.pi)) % 1
hf = np.zeros(4); hf[1] = 1                       # |01>
c2 = np.abs(V.conj().T @ hf) ** 2
for k in range(4):
    print(f"E_{k} = {E[k]: .6f}   phi = {phis[k]:.6f}   |<HF|u_{k}>|^2 = {c2[k]:.4f}")

U = V @ np.diag(np.exp(-1j * E * tau)) @ V.conj().T


def qpe_full(t, psi_sys):
    n = t + 2
    state = np.kron(np.eye(2 ** t)[:, 0], psi_sys).astype(complex)
    for j in range(t):
        state = operator_on(Hd, [j], n) @ state
    for j in range(t):
        Upow = np.linalg.matrix_power(U, 2 ** (t - 1 - j))
        state = operator_on(controlled(Upow), [j, t, t + 1], n) @ state
    # inverse QFT on the counting qubits, as a matrix
    M = 2 ** t; w = np.exp(2j * np.pi / M)
    F = np.array([[w ** (a * b) for a in range(M)] for b in range(M)]) / np.sqrt(M)
    state = np.kron(F.conj().T, np.eye(4)) @ state
    return (np.abs(state) ** 2).reshape(M, 4).sum(axis=1)


def qpe_analytic(t, weights):
    M = 2 ** t; k = np.arange(M); m = np.arange(M)[:, None]
    P = np.zeros(M)
    for wk, ph in zip(weights, phis):
        P += wk * np.abs(np.exp(2j * np.pi * k * (ph - m / M)).sum(axis=1) / M) ** 2
    return P


print("\nfull circuit (t = 4) matches the analytic mixture:", np.allclose(qpe_full(4, hf), qpe_analytic(4, c2)))


def outcome_to_energy(m, t):
    phi = m / 2 ** t
    Es = -2 * np.pi * np.array([phi, phi - 1]) / tau     # undo the mod 1: choose the branch in range
    return Es[np.argmin(np.abs(Es - E.mean()))]


# 4. precision study
rng = np.random.default_rng(0)
ts, errs = range(4, 13), []
for t in ts:
    P = qpe_analytic(t, c2)
    samples = rng.choice(2 ** t, size=200, p=P / P.sum())
    m_best = np.bincount(samples).argmax()
    errs.append(abs(outcome_to_energy(m_best, t) - E[0]))
    print(f"t = {t:2d}: estimate {outcome_to_energy(m_best, t): .6f}  error {errs[-1]:.2e} Ha  (uses of U per run: {2 ** t - 1})")
plt.loglog([2 ** t for t in ts], errs, "o-", label="error of the most frequent outcome")
plt.loglog([2 ** t for t in ts], [2 * np.pi / (tau * 2 ** t) for t in ts], "--", label="resolution 2π/(τ 2^t)")
plt.axhline(1.6e-3, c="k", ls=":", label="chemical accuracy")
plt.xlabel("uses of U = e^{-iHτ} per run"); plt.ylabel("energy error (Ha)"); plt.legend(); plt.show()

# 5. iterative QPE on the exact ground state with one ancilla
def iterative(phi, t):
    bits = {}
    for k in range(t, 0, -1):
        theta = 2 * np.pi * 2 ** (k - 1) * phi
        theta -= 2 * np.pi * sum(bits[j] / 2 ** (j - k + 1) for j in range(k + 1, t + 1))
        p1 = abs((1 - np.exp(1j * theta)) / 2) ** 2
        bits[k] = int(rng.random() < p1)
    return sum(bits[k] << (t - k) for k in range(1, t + 1))

for t in (8, 10, 12):
    est = [outcome_to_energy(iterative(phis[0], t), t) for _ in range(50)]
    print(f"iterative t = {t:2d}: median error {np.median(np.abs(np.array(est) - E[0])):.2e} Ha with one ancilla, {2 ** t - 1} uses of U")
```

**Energies and phases.** The lowest eigenvalue is $-1.857275$ Ha; adding the nuclear repulsion gives $-1.137306$ Ha, the full-CI energy of H₂ in STO-3G. With $\tau = \pi$ every phase is $-E/2\in(0,1)$: the energies $-1.857, -1.245, -0.883, -0.225$ map to $0.929, 0.622, 0.441, 0.112$, well separated and away from the wrap-around at 0 and 1.

**Overlaps.** The Hartree–Fock state $\ket{01}$ has overlap 0.988 with the ground state ($0.9938\ket{01} - 0.1115\ket{10}$, so $|c_0|^2 = 0.9876$) and 0.012 with one excited state. Phase estimation therefore returns the ground-state energy about 99 % of the time. For larger, strongly correlated molecules this overlap can become exponentially small, the main open problem for quantum chemistry (Module 30).

**`qpe_full`.** A literal simulation: counting register (4 qubits) followed by the 2 system qubits; Hadamards; for each counting qubit $j$ the controlled power $U^{2^{t-1-j}}$ (`qc.controlled` puts the control first, and `operator_on` places it on qubits $[j, t, t+1]$); then $\text{QFT}^\dagger\otimes I$ as a matrix. Summing out the system gives the counting distribution, which matches the analytic mixture $\sum_k|c_k|^2P_{\varphi_k}(m)$ exactly. That confirms Section 15.3 numerically.

**`outcome_to_energy`.** $m/2^t$ estimates $\varphi = -E\tau/2\pi\bmod1$. Inverting gives $E = -2\pi\varphi/\tau$ or $-2\pi(\varphi-1)/\tau$; we pick the branch closest to the middle of the spectrum.

**Precision.** The error tracks the resolution $2\pi/(\tau2^t) = 2^{1-t}$ Ha, halving with each extra counting qubit, so it is inversely proportional to the number of uses of $U$: Heisenberg scaling. Chemical accuracy (1.6 mHa) needs $t\approx10$–11, about $10^3$ uses of $U$ per run.

**Iterative QPE.** With one ancilla and feedback, the bits come out one at a time. For this non-dyadic phase, each bit is right with high probability, but not with certainty. The median error falls in the same way, reaching chemical accuracy at $t\approx 10$–12 with a single ancilla qubit. Repeating and taking medians (or Bayesian updating) makes it robust, which is why single-ancilla methods are favoured for early fault-tolerant hardware.
:::

## The research frontier

- **Early-fault-tolerant phase estimation.** Algorithms that use one ancilla, short circuits and classical post-processing (Lin and Tong 2022; Ding and Lin's QCELS) reach near-Heisenberg scaling with circuit depths compatible with the first error-corrected machines.
- **The overlap problem.** Phase estimation needs an initial state with non-negligible overlap with the ground state. Whether such states can be prepared efficiently for the hardest chemistry problems is debated (Lee et al., "Evaluating the evidence for exponential quantum advantage in ground-state quantum chemistry", *Nature Communications* 2023).
- **Quantum metrology** uses phase estimation with entangled probes to measure physical phases (fields, frequencies) at the Heisenberg limit, including in gravitational-wave detectors with squeezed light.

**Read next.** Nielsen and Chuang, Section 5.2. Kitaev, "Quantum measurements and the abelian stabilizer problem" (1995). Dobšíček, Johansson, Shumeiko and Wendin, "Arbitrary accuracy iterative quantum phase estimation algorithm using a single ancillary qubit", *Phys. Rev. A* 76 (2007). Aspuru-Guzik et al., "Simulated quantum computation of molecular energies", *Science* 309 (2005).

## Five books, one chapter

:::merge
all: Controlled powers write a phase into ancillas, and the inverse QFT reads it.
nc | analyses success probability and number of qubits exactly.
wong | calls it eigenvalue estimation and calculates several examples.
hidary | shows it beside VQE, as the method for the time after noisy machines.
survey | compares the modern variants and their constants, and lists gradient estimation (section 15.6 here) as a relative.
gentle | reaches it only by way of Shor's algorithm and its generalisations.
differ: Textbooks draw the version with many ancillas. In the laboratory, and in serious cost estimates, one uses variants with a single ancilla or with qubitization.
:::

**Further reading on this topic**

:::books
linlin | Chapters 3 and 4 | Phase estimation for scientific computing, free
kitaev | Chapter 13 | The original point of view
:::
