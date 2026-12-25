---
title: "The Quantum Fourier Transform"
part: Part III · Quantum Algorithms
focus: ★★★ Core
time: 8 h
summary: The engine inside phase estimation and Shor's algorithm. The discrete Fourier transform as a unitary on 2ⁿ amplitudes; the product formula that makes the QFT a tensor product of single-qubit phases; the O(n²) circuit of Hadamards and controlled phase rotations, and why it ends with a reversal of the qubits; the approximate QFT with O(n log n) gates; how the QFT turns periodic states into peaks and shifts into phases; the inverse QFT and the semiclassical (measure-as-you-go) QFT; and what the QFT can and cannot do on its own. Project - arithmetic in Fourier space: the Draper adder for constants and for two quantum registers, verified on all inputs.
tag: The Fourier transform on amplitudes: exponentially fast, with a catch.
first: 1,2,3,4
---

The discrete Fourier transform turns a signal into frequencies. On $N = 2^n$ amplitudes a classical FFT takes $O(N\log N) = O(n2^n)$ operations. A quantum computer applies the same transform to the amplitudes of $n$ qubits with only $O(n^2)$ gates, exponentially fewer. The catch: the result sits in amplitudes you can't read out. The QFT is therefore never used alone; it is the final interference step of algorithms that first prepare a periodic or phase-encoded state.

:::start
plain: The Fourier transform finds the rhythm in a signal. The quantum version finds the rhythm hidden in a superposition, with astonishingly few gates. But you can't print the spectrum: you only get samples from it.
can: write down the QFT and its circuit
can: say what it does to periodic states
can: explain why it doesn't replace the FFT
words: quantum Fourier transform, discrete Fourier transform, roots of unity, periodic state, controlled phase gate, semiclassical QFT
:::

## 14.1 Definition

The **quantum Fourier transform** on $N = 2^n$ basis states is the unitary

$$\text{QFT}\ket j = \frac{1}{\sqrt N}\sum_{k=0}^{N-1}\omega^{jk}\ket k, \qquad \omega = e^{2\pi i/N} .$$

Its matrix $F_{kj} = \omega^{jk}/\sqrt N$ is the (normalised) DFT matrix; it is unitary because $\sum_k\omega^{(j-j')k} = N\delta_{jj'}$ (the roots-of-unity identity of Module 02). The inverse is $\text{QFT}^\dagger\ket k = \tfrac{1}{\sqrt N}\sum_j\omega^{-jk}\ket j$. For $n = 1$, the QFT is just $H$. (Physicists' and engineers' sign conventions differ; this is the convention of Nielsen and Chuang and of Qiskit.)

:::widget qftviz
:::

:::quiz single
What is $\text{QFT}\ket0$ on $n$ qubits?
- [x] the uniform superposition $\frac{1}{\sqrt N}\sum_k\ket k$
- [ ] $\ket0$
- [ ] $\ket{N-1}$
- [ ] $\frac1{\sqrt N}\sum_k(-1)^k\ket k$
> $\omega^{0\cdot k} = 1$ for every $k$. The zero frequency is the constant signal. Note that QFT and $H^{\otimes n}$ agree on $\ket0$ but on almost nothing else.
:::

## 14.2 The product formula

Write $j$ in binary, $j = j_0j_1\cdots j_{n-1}$ (with $j_0$ the most significant bit, as everywhere in this course), and $k$ likewise. Since $k = \sum_l k_l2^{n-1-l}$,

$$\omega^{jk} = \prod_{l=0}^{n-1}e^{2\pi i\, j k_l/2^{l+1}},$$

and the sum over $k$ factorises into a **product state**:

$$\text{QFT}\ket j = \bigotimes_{l=0}^{n-1}\frac{\ket0 + e^{2\pi i\, j/2^{l+1}}\ket1}{\sqrt2} .$$

Output qubit $l$ carries the phase $2\pi\,j/2^{l+1}$, and only the **fractional part** matters. So qubit 0 sees $2\pi\cdot 0.j_{n-1}$ (just the last bit of $j$), qubit 1 sees $2\pi\cdot0.j_{n-2}j_{n-1}$, and the last qubit sees $2\pi\cdot 0.j_0j_1\cdots j_{n-1}$ (all of $j$ as a binary fraction). Every output qubit is an equator state on its Bloch sphere, rotated by these angles.

**The QFT doesn't create entanglement from basis states**: it maps every basis state to a product state. This is what makes an efficient circuit possible.

:::quiz multi
For $n = 3$ and input $\ket{j} = \ket{101}$ ($j = 5$), which statements about the output qubits are correct?
- [x] Qubit 0 has relative phase $2\pi\cdot5/2 \equiv \pi$, so it is $\ket-$
- [x] Qubit 1 has relative phase $2\pi\cdot5/4\equiv\pi/2$, so it is $\ket{+i}$
- [x] Qubit 2 has relative phase $2\pi\cdot5/8$
- [ ] The output is entangled
- [ ] Qubit 0 depends on all three bits of $j$
> Fractional parts: $5/2 = 2.5\to0.5$; $5/4 = 1.25\to0.25$; $5/8 = 0.625$. Qubit 0 depends only on the last bit of $j$. The output is a product state.
:::

## 14.3 The circuit

Read the product formula backwards. Qubit $j_0$ must end up holding the phase $2\pi\cdot0.j_0j_1\cdots j_{n-1}$. Start with $H$ on qubit 0: $\ket{j_0}\to\tfrac1{\sqrt2}(\ket0+e^{2\pi i\cdot0.j_0}\ket1)$ (since $(-1)^{j_0} = e^{2\pi i\, j_0/2}$). Then add $2\pi j_1/4$, $2\pi j_2/8$, … with **controlled phase rotations** $R_m = P(2\pi/2^m)$ controlled by qubits $1, 2, \ldots$. Repeat for qubit 1 with the remaining qubits, and so on. Qubit 0 now holds the phase that the formula assigns to the *last* output qubit, so the circuit ends by **reversing the order of the qubits** with $\lfloor n/2\rfloor$ SWAPs:

:::composer n=3 panels=matrix,state panel=matrix
h q[0];
cp(pi/2) q[1],q[0];
cp(pi/4) q[2],q[0];
h q[1];
cp(pi/2) q[2],q[1];
h q[2];
swap q[0],q[2];
:::

**Cost:** $n$ Hadamards, $n(n-1)/2$ controlled phases and $\lfloor n/2\rfloor$ SWAPs, so $O(n^2)$ gates against $O(n2^n)$ for the classical FFT. The SWAPs are often skipped by just relabelling the outputs.

**The approximate QFT.** Rotations $R_m$ with large $m$ are tiny ($2\pi/2^m$). Dropping all with $m > m_0$ changes the transform by at most about $n\,2\pi/2^{m_0}$ in operator norm. With $m_0\approx\log_2(n/\epsilon)$, the circuit has $O(n\log(n/\epsilon))$ gates and error $\epsilon$ (Coppersmith 1994). In Shor's algorithm $m_0\approx\log_2n + 2$ suffices, and real hardware can't implement exponentially small rotations precisely anyway.

```python
import numpy as np
from qc import Circuit

def qft_matrix(n):
    N = 2 ** n
    w = np.exp(2j * np.pi / N)
    return np.array([[w ** (j * k) for j in range(N)] for k in range(N)]) / np.sqrt(N)

def qft_circuit(n, max_m=None):
    c = Circuit(n)
    for j in range(n):
        c.h(j)
        for k in range(j + 1, n):
            m = k - j + 1                          # R_m = P(2 pi / 2^m)
            if max_m is None or m <= max_m:
                c.cp(2 * np.pi / 2 ** m, k, j)
    for j in range(n // 2):
        c.swap(j, n - 1 - j)
    return c

for n in range(1, 7):
    assert np.allclose(qft_circuit(n).unitary(), qft_matrix(n))
print("circuit == DFT matrix for n = 1..6")
n = 8
for m0 in [2, 3, 4, 5, 8]:
    U = qft_circuit(n, m0).unitary()
    err = np.linalg.norm(U - qft_matrix(n), 2)
    print(f"keep rotations up to R_{m0}: gates {len(qft_circuit(n, m0)):3d}, operator-norm error {err:.4f}")
```

:::challenge The two-qubit QFT
target: qasm:qreg q[2]; h q[0]; cp(pi/2) q[1],q[0]; h q[1]; swap q[0],q[1];
gates: h,cp,swap,s,t
max: 4
n: 2

Build the QFT on two qubits: it maps $\ket{j_0j_1}$ to $\tfrac12\sum_k i^{jk}\ket k$.

```qasm solution
h q[0];
cp(pi/2) q[1],q[0];
h q[1];
swap q[0],q[1];
```
$H$ on qubit 0 gives the phase $\pi j_0$; the controlled $P(\pi/2)$ from qubit 1 adds $\tfrac\pi2j_1$, so qubit 0 holds $2\pi\cdot0.j_0j_1$, the phase of the *last* output qubit. $H$ on qubit 1 gives it $2\pi\cdot0.j_1$, the phase of the first output qubit. The SWAP puts them in the right order.
:::

:::challenge Prepare QFT|1⟩
target: state:|00>+i|01>-|10>-i|11>
gates: h,x,s,z,cp,swap
max: 4
n: 2

Prepare $\text{QFT}\ket{01} = \tfrac12(\ket{00}+i\ket{01}-\ket{10}-i\ket{11})$ with at most four gates. Don't build the QFT circuit: use the product formula to find what each qubit must be.

```qasm solution
h q[0];
z q[0];
h q[1];
s q[1];
```
By the product formula with $j = 1$, qubit 0 gets the phase $2\pi\cdot\tfrac12 = \pi$, so it is $\ket-$, and qubit 1 gets $2\pi\cdot\tfrac14 = \tfrac\pi2$, so it is $\ket{+i}$. Expanding $\ket-\otimes\ket{+i} = \tfrac12(\ket0-\ket1)(\ket0+i\ket1)$ gives the target. In time order, $H$ then $Z$ makes $\ket-$ (or $X$ then $H$), and $H$ then $S$ makes $\ket{+i}$. A product state never needs two-qubit gates, which is the whole point of the product formula.
:::

## 14.4 What the QFT does to structure

Two properties drive every QFT-based algorithm.

**Shifts become phases.** If $\ket\psi = \sum_x\alpha_x\ket x$, shifting it, $\sum_x\alpha_x\ket{x+s \bmod N}$, multiplies each Fourier amplitude by $\omega^{sk}$. Measurement probabilities after the QFT don't depend on the shift.

**Periodicity becomes peaks.** If the input is an equal superposition of $x_0, x_0 + r, x_0+2r,\ldots$ and $r$ divides $N$, the QFT gives

$$\text{QFT}\Big(\sqrt{\tfrac rN}\sum_{m}\ket{x_0+mr}\Big) = \frac{1}{\sqrt r}\sum_{l=0}^{r-1}\omega^{x_0\,lN/r}\Big|\,l\,\tfrac Nr\Big\rangle ,$$

with sharp peaks at the $r$ multiples of $N/r$, whatever the offset $x_0$. Every other amplitude cancels exactly, because it is a sum of roots of unity. Measuring gives a random multiple $l N/r$, and from a few samples you can find $r$. If $r$ doesn't divide $N$, the peaks broaden but stay concentrated near $lN/r$ (probability at least $4/\pi^2\approx 0.405$ on the nearest integers), and continued fractions recover $r$ (Module 16).

:::quiz single
A 4-qubit register ($N = 16$) holds an equal superposition of $\ket3,\ket7,\ket{11},\ket{15}$. Which outcomes can appear after the QFT?
- [ ] only 3
- [ ] 3, 7, 11, 15
- [x] 0, 4, 8, 12
- [ ] all 16, equally likely
> The period is $r = 4$, so the peaks are at multiples of $N/r = 4$, each with probability $\tfrac14$. The offset 3 only changes the phases of the peaks.
:::

:::exercise Find the peaks of a periodic state
Write `qft_probabilities(amps)` returning the measurement probabilities after applying the QFT (in this course's convention) to the state with amplitudes `amps`. Then `peaks(r, x0, n)` should return the sorted list of outcomes with probability above $10^{-9}$ for the equal superposition of $x_0, x_0+r, \ldots$ (all values below $2^n$).

```python starter
import numpy as np

def qft_probabilities(amps):
    return np.abs(np.asarray(amps)) ** 2

def peaks(r, x0, n):
    return []
```

```python solution
import numpy as np

def qft_probabilities(amps):
    a = np.asarray(amps, dtype=complex)
    N = a.size
    out = np.fft.ifft(a) * np.sqrt(N)          # sum_j a_j e^{+2 pi i jk/N} / sqrt(N)
    return np.abs(out) ** 2

def peaks(r, x0, n):
    N = 2 ** n
    a = np.zeros(N, dtype=complex)
    a[x0::r] = 1
    a /= np.linalg.norm(a)
    p = qft_probabilities(a)
    return [k for k in range(N) if p[k] > 1e-9]
```

```python tests
import numpy as np
check(peaks(4, 3, 4) == [0, 4, 8, 12], "period 4 on 16 states: peaks at multiples of 4")
check(peaks(8, 5, 5) == [0, 4, 8, 12, 16, 20, 24, 28], "period 8 on 32 states: 8 peaks spaced by 4")
check(peaks(1, 0, 3) == [0], "a uniform superposition has only the zero frequency")
N = 8; w = np.exp(2j * np.pi / N)
F = np.array([[w ** (j * k) for j in range(N)] for k in range(N)]) / np.sqrt(N)
rng = np.random.default_rng(0); v = rng.normal(size=8) + 1j * rng.normal(size=8); v /= np.linalg.norm(v)
check_close(qft_probabilities(v), np.abs(F @ v) ** 2, "matches the DFT-matrix definition on a random state")
p = qft_probabilities(np.roll(v, 3))
check_close(p, qft_probabilities(v), "a cyclic shift of the input doesn't change the probabilities")
```

**Line by line.**

- NumPy's `np.fft.fft` uses $e^{-2\pi ijk/N}$, the opposite sign. Our QFT has $e^{+2\pi ijk/N}$, which is what `np.fft.ifft` computes, up to its $1/N$ factor; multiplying by $\sqrt N$ gives exactly $\tfrac{1}{\sqrt N}\sum_ja_j\omega^{jk}$. Mixing up the conventions doesn't change probabilities, but it conjugates phases, which matters inside larger algorithms.
- `a[x0::r] = 1` sets every $r$-th amplitude starting at $x_0$; normalising gives the periodic state.
- The shift test demonstrates "shifts become phases": rolling the input changes only the phases of the output.
:::

## 14.5 The inverse and semiclassical QFT

$\text{QFT}^\dagger$ is the circuit run backwards with conjugated rotations: the SWAPs first, then for each qubit (in reverse order) the controlled $R_m^\dagger$ and then $H$. Phase estimation and Shor's algorithm use $\text{QFT}^\dagger$ to turn phases into bits.

When the QFT is followed immediately by measurement, as in those algorithms, it can be done **semiclassically** (Griffiths and Niu 1996). Measure the qubit that is finished first, and replace each controlled rotation it would have controlled by a rotation **classically controlled** by the measured bit. No two-qubit gates remain in the QFT at all: just single-qubit gates, measurements and feed-forward. With mid-circuit measurement and qubit reuse, Shor's algorithm can then run its whole period-finding register on **one** recycled qubit (Module 16).

:::quiz multi
Which statements are true?
- [x] The QFT on $n$ qubits needs $O(n^2)$ gates exactly, or $O(n\log n)$ approximately
- [ ] The QFT gives an exponential speed-up for computing the Fourier coefficients of a classical data vector
- [x] The QFT maps computational basis states to product states
- [x] If the QFT is immediately followed by measurement, its controlled rotations can be replaced by classically controlled single-qubit rotations
- [ ] The QFT on one qubit is the $S$ gate
> Loading a classical vector of $N$ numbers into amplitudes costs $\Omega(N)$ in general, and reading the result needs many samples, so there is no speed-up for classical Fourier analysis. On one qubit, $\omega = -1$ and the QFT is $H$.
:::

:::exercise Build the inverse QFT
Write `inverse_qft_circuit(n)` returning a `qc.Circuit` that implements $\text{QFT}^\dagger$, built gate by gate (not with `.inverse()`): SWAPs first, then for $j = n-1$ down to 0, the controlled $P(-2\pi/2^{k-j+1})$ from each qubit $k > j$ in decreasing order of $k$, then $H$ on qubit $j$.

```python starter
from qc import Circuit

def inverse_qft_circuit(n):
    return Circuit(n)
```

```python solution
import numpy as np
from qc import Circuit

def inverse_qft_circuit(n):
    c = Circuit(n)
    for j in range(n // 2):
        c.swap(j, n - 1 - j)
    for j in reversed(range(n)):
        for k in reversed(range(j + 1, n)):
            c.cp(-2 * np.pi / 2 ** (k - j + 1), k, j)
        c.h(j)
    return c
```

```python tests
import numpy as np
for n in (1, 2, 3, 5):
    N = 2 ** n; w = np.exp(2j * np.pi / N)
    F = np.array([[w ** (j * k) for j in range(N)] for k in range(N)]) / np.sqrt(N)
    check_close(inverse_qft_circuit(n).unitary(), F.conj().T, f"n = {n}: equals the conjugate transpose of the DFT matrix", tol=1e-9)
check(inverse_qft_circuit(4).count_ops().get("cp", 0) == 6, "n = 4 uses n(n-1)/2 = 6 controlled phases")
```

**Line by line.** The inverse of a product of gates is the product of the inverses in **reverse order**. The forward QFT ends with the SWAPs, so the inverse starts with them; then it walks backwards through the forward circuit. Each $H$ is its own inverse, and each $P(\theta)$ becomes $P(-\theta)$. Within qubit $j$'s block the forward order was $H$, then the rotations from $k = j+1, j+2, \ldots$; reversed, it is the rotations from the largest $k$ down, then $H$. (The controlled phases commute with one another, so their relative order doesn't matter, but the position of $H$ does.)
:::

## 14.6 A particle on a grid: the QFT as a change between position and momentum

In quantum mechanics the Fourier transform connects position and momentum. The QFT does the same for a particle whose wave function is stored in the amplitudes of a register: $\ket\psi = \sum_x\psi(x)\ket x$ on $N = 2^n$ grid points. Ten qubits hold 1024 points, and thirty hold a billion.

The motion in a potential follows $H = \tfrac{p^2}2 + V(x)$. The two parts don't commute, but each is simple in its own basis: $V$ is diagonal in position, $p^2$ in momentum. So alternate in small steps:

$$e^{-iH\,\delta}\approx e^{-iV\delta/2}\;\cdot\;\mathrm{QFT}\;e^{-ip^2\delta/2}\;\mathrm{QFT}^{-1}\;\cdot\;e^{-iV\delta/2}.$$

(Which of the two transforms is called the inverse depends on the sign convention.) This *split-operator method* is standard on classical computers with the FFT. On a quantum computer each step costs only a number of gates polynomial in $n$, if the phases can be calculated easily.

```python
import numpy as np

n = 8; N = 2 ** n; L = 20.0
x = (np.arange(N) - N // 2) * L / N
p = 2 * np.pi * np.fft.fftfreq(N, L / N)
V = 0.5 * x ** 2                                             # harmonic oscillator, omega = 1
psi = np.exp(-((x - 3) ** 2) / 2).astype(complex); psi /= np.linalg.norm(psi)

steps = 200; dt = 2 * np.pi / steps                          # one full period
for k in range(1, steps + 1):
    psi = np.exp(-0.5j * V * dt) * psi
    psi = np.fft.ifft(np.exp(-0.5j * p ** 2 * dt) * np.fft.fft(psi))   # QFT, phases, inverse QFT
    psi = np.exp(-0.5j * V * dt) * psi
    if k % 50 == 0:
        print(f"t = {k * dt / np.pi:.1f} pi   <x> = {np.sum(x * abs(psi) ** 2):+.4f}")
```

The packet swings from $+3$ to $-3$ and back, like a pendulum, stored on only eight qubits.

:::quiz single
Why isn't this automatically an exponential speed-up over the classical method?
- [ ] The QFT is slower than the FFT
- [x] You must also prepare the initial state and extract the answer by measuring, and both can be expensive
- [ ] Eight qubits are too few
- [ ] The phases can't be applied to qubits
> For one particle on a line the classical computer wins easily. The advantage appears with *many* particles, where the grid has $N^{3\eta}$ points for $\eta$ particles (Module 29).
:::

:::exercise One split step with qubits
Write `split_step(psi, V, p, dt)` for one step as above, with the QFT as an explicit unitary matrix instead of `np.fft`. Use $F_{jk} = \tfrac1{\sqrt N}e^{-2\pi ijk/N}$, which matches NumPy's sign, with the momenta `p` in NumPy's order.

```python starter
import numpy as np

def split_step(psi, V, p, dt):
    return np.exp(-1j * (V + p ** 2 / 2) * dt) * psi
```

```python solution
import numpy as np

def split_step(psi, V, p, dt):
    N = len(psi)
    j = np.arange(N)
    F = np.exp(-2j * np.pi * np.outer(j, j) / N) / np.sqrt(N)
    half = np.exp(-0.5j * V * dt)
    return half * (F.conj().T @ (np.exp(-0.5j * p ** 2 * dt) * (F @ (half * psi))))
```

```python tests
import numpy as np
N, L = 64, 16.0
x = (np.arange(N) - N // 2) * L / N; p = 2 * np.pi * np.fft.fftfreq(N, L / N); V = x ** 2 / 2
g = np.exp(-x ** 2 / 2).astype(complex); g /= np.linalg.norm(g)
out = g.copy()
for _ in range(50): out = split_step(out, V, p, 0.02)
check_close(np.linalg.norm(out), 1, "the step is unitary")
check_close(np.vdot(g, out), np.exp(-0.5j), "the ground state only gets the phase exp(-i E t) with E = 1/2", tol=1e-4)
s = np.exp(-(x - 1) ** 2 / 2 + 2j * x); s /= np.linalg.norm(s)
free = split_step(s, 0 * V, p, 0.5)
check_close(np.sum(x * abs(free) ** 2), 1 + 2 * 0.5, "a free packet with momentum 2 moves by 2 t", tol=1e-3)
```

**Line by line.** Half a step of the potential, then to momentum space, a full step of kinetic energy, back, and the second half of the potential. The symmetric order makes the error of a step of order $\delta^3$. $F$ is the matrix of the (inverse) QFT, applied here directly; on a quantum computer it's the circuit of section 14.3.
:::

## This module on one page

- $\mathrm{QFT}\ket j = \tfrac1{\sqrt N}\sum_k e^{2\pi ijk/N}\ket k$.
- The output is a product state: that's why the circuit is short.
- About $n^2/2$ gates, compared with $n2^n$ steps of the FFT.
- Period $r$ in, peaks at multiples of $N/r$ out.
- Small rotations can be left out.

**Common mistakes**

| Mistake | Better |
|---|---|
| "It speeds up every FFT" | neither input nor output are ordinary numbers |
| Forgetting the final swaps | the qubits come out in reverse order |
| The sign of the exponent | conventions differ: test with a small example |

## Challenge questions

**1.** Prove the product formula from the definition.

:::answer Answer
$\frac1{\sqrt N}\sum_k\omega^{jk}\ket k = \frac1{\sqrt N}\sum_{k_0,\ldots,k_{n-1}}\prod_l e^{2\pi i\,jk_l2^{n-1-l}/2^n}\ket{k_0}\cdots\ket{k_{n-1}}$. Since $2^{n-1-l}/2^n = 1/2^{l+1}$, the product splits: $\frac1{\sqrt N}\bigotimes_l\sum_{k_l\in\{0,1\}}e^{2\pi i\,jk_l/2^{l+1}}\ket{k_l} = \bigotimes_l\frac{\ket0+e^{2\pi i\,j/2^{l+1}}\ket1}{\sqrt2}$.
:::

**2.** Why can't the QFT be used to speed up the classical FFT?

:::answer Answer
Three costs ruin it. **Input**: preparing a state whose amplitudes are an arbitrary classical vector of length $N$ takes $\Omega(N)$ operations in general (or a QRAM whose cost is debated). **Output**: you can't read $N$ amplitudes; each run yields one sample $k$ from $|\hat a_k|^2$, and estimating even one coefficient to precision $\epsilon$ needs $O(1/\epsilon^2)$ runs. **Phases**: the measurement loses the phases of the Fourier coefficients entirely. The QFT is powerful only inside algorithms where the input state is prepared efficiently by a quantum process (modular exponentiation, controlled unitaries) and only a few samples are needed (a period, a phase).
:::

**3.** Show that the probability of measuring the integer nearest to $lN/r$ is at least $4/(\pi^2 r)$ when $r$ doesn't divide $N$.

:::answer Answer
With $M\approx N/r$ terms in the periodic superposition, the amplitude at $k$ is the geometric sum $\frac{1}{\sqrt{MN}}\sum_{m=0}^{M-1}e^{2\pi i\,m\,rk/N}$, of magnitude $\frac1{\sqrt{MN}}\left|\frac{\sin(\pi M\delta)}{\sin(\pi\delta)}\right|$, where $\delta = rk/N - l$ is the distance of $rk/N$ from the integer $l$. For the integer $k$ nearest to $lN/r$, $|\delta|\le\frac{r}{2N}$, so $\pi M|\delta|\le\frac\pi2$. On $[0,\tfrac\pi2]$, $\sin x\ge\tfrac{2x}\pi$, and always $\sin x\le x$; hence the ratio of sines is at least $\frac{2M|\delta|}{\pi|\delta|} = \frac{2M}\pi$. The probability is therefore at least $\frac{1}{MN}\left(\frac{2M}{\pi}\right)^2 = \frac{4M}{\pi^2N}\approx\frac{4}{\pi^2r}$. Summed over the $r$ peaks, the probability of landing on one of the "good" values $k$ is at least $4/\pi^2\approx0.405$.
:::

## Plan your project: arithmetic in Fourier space (the Draper adder)

Module 08 built an adder from Toffolis. Draper (2000) showed that addition is much simpler **in the Fourier basis**: after a QFT, adding $a$ to the register is just a phase rotation on each qubit, with no carries and no ancillas.

**What to build.**

1. `add_constant(n, a)`: $\ket b\to\ket{(a+b)\bmod 2^n}$. Apply the QFT, then $P(2\pi a/2^{l+1})$ on each qubit $l$ (by the product formula, qubit $l$ holds the phase $2\pi b/2^{l+1}$, so adding these phases turns $b$ into $a+b$), then $\text{QFT}^\dagger$. Verify on all $a, b$ for $n = 4$.
2. `add_quantum(n)`: $\ket a\ket b\to\ket a\ket{(a+b)\bmod2^n}$ with a second register: replace each phase by **controlled** phases from the bits of $a$, using the weight $2^{n-1-i}$ of bit $a_i$. Skip rotations by multiples of $2\pi$. Verify on all inputs for $n = 3$.
3. Compare gate counts with the Cuccaro adder of Module 08 for $n = 2..8$, and discuss which is better on hardware (rotations versus Toffolis).
4. Use the approximate QFT inside the adder and measure the probability of the correct sum for $n = 8$ as a function of the cutoff $m_0$.

**Plan before you code.** Why does no carry logic appear? (The phases wrap around modulo $2\pi$, which is exactly "mod $2^n$".) Which controlled rotations have angles that are multiples of $2\pi$? Why might the Draper adder be worse on a fault-tolerant machine even though it has fewer gates?

**Milestones.** (1) The constant adder. (2) The quantum–quantum adder. (3) Gate counts. (4) Approximation study.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from qc import Circuit


def qft_ops(n, m0=None):
    ops = []
    for j in range(n):
        ops.append(("h", j))
        for k in range(j + 1, n):
            m = k - j + 1
            if m0 is None or m <= m0:
                ops.append(("cp", 2 * np.pi / 2 ** m, k, j))
    for j in range(n // 2):
        ops.append(("swap", j, n - 1 - j))
    return ops


def apply_ops(c, ops, qs, inverse=False):
    for o in (reversed(ops) if inverse else ops):
        if o[0] == "h":
            c.h(qs[o[1]])
        elif o[0] == "swap":
            c.swap(qs[o[1]], qs[o[2]])
        else:
            c.cp(-o[1] if inverse else o[1], qs[o[2]], qs[o[3]])


def add_constant(n, a, m0=None):
    c = Circuit(n)
    qs = list(range(n))
    apply_ops(c, qft_ops(n, m0), qs)
    for l in range(n):
        c.p(2 * np.pi * a / 2 ** (l + 1), l)
    apply_ops(c, qft_ops(n, m0), qs, inverse=True)
    return c


def add_quantum(n, m0=None):
    c = Circuit(2 * n)
    A, B = list(range(n)), list(range(n, 2 * n))
    apply_ops(c, qft_ops(n, m0), B)
    for l in range(n):
        for i in range(n):
            frac = (2 ** (n - 1 - i) / 2 ** (l + 1)) % 1          # angle / 2 pi, reduced mod 1
            if frac > 1e-12:
                c.cp(2 * np.pi * frac, A[i], B[l])
    apply_ops(c, qft_ops(n, m0), B, inverse=True)
    return c


# 1. constant adder, all a and b for n = 4
n = 4
ok = all(abs(add_constant(n, a).unitary()[(a + b) % 16, b]) > 1 - 1e-9 for a in range(16) for b in range(16))
print("add_constant correct on all 256 cases:", ok)

# 2. quantum-quantum adder, n = 3
n = 3
U = add_quantum(n).unitary()
ok = all(abs(U[a * 8 + (a + b) % 8, a * 8 + b]) > 1 - 1e-9 for a in range(8) for b in range(8))
print("add_quantum correct on all 64 cases:", ok)

# 3. gate counts versus the Cuccaro adder (2n Toffolis + 4n + 1 CNOTs, plus 2 ancillas)
print(" n  Draper: H, CP, SWAP     Cuccaro: CCX, CX")
for n in range(2, 9):
    ops = add_quantum(n).count_ops()
    print(f"{n:2d}  {ops.get('h', 0):6d} {ops.get('cp', 0):5d} {ops.get('swap', 0):5d}        {2 * n:4d} {4 * n + 1:4d}")

# 4. approximate QFT inside the constant adder, n = 8, add a = 91 to b = 37
n, a, b = 8, 91, 37
init = np.zeros(2 ** n, dtype=complex); init[b] = 1
for m0 in [2, 3, 4, 5, 6, None]:
    psi = add_constant(n, a, m0).state(init)
    print(f"cutoff m0 = {str(m0):4s}: P(correct sum) = {abs(psi[(a + b) % 2 ** n]) ** 2:.4f}")
```

**`qft_ops` and `apply_ops`.** The QFT is stored as a list of operations so it can be replayed forwards or backwards (for $\text{QFT}^\dagger$: reverse order, negated angles), on any list of qubits, and with an optional cutoff `m0`.

**`add_constant`.** After the QFT, qubit $l$ holds $\tfrac1{\sqrt2}(\ket0 + e^{2\pi i\,b/2^{l+1}}\ket1)$. The phase gate $P(2\pi a/2^{l+1})$ changes the phase to $2\pi(a+b)/2^{l+1}$, so the register now holds $\text{QFT}\ket{a+b}$, and $\text{QFT}^\dagger$ returns $\ket{a+b}$. The modulus is automatic: phases are only defined modulo $2\pi$, which means $a+b$ is only defined modulo $2^n$. **No carries are needed**, because the Fourier basis turns addition into rotation.

**`add_quantum`.** Write $a = \sum_ia_i2^{n-1-i}$. The phase $2\pi a/2^{l+1}$ on qubit $l$ splits into one rotation per bit of $a$, $2\pi a_i 2^{n-1-i}/2^{l+1}$, implemented as a phase controlled by $a_i$. When $2^{n-1-i}/2^{l+1}$ is an integer the rotation is a multiple of $2\pi$, the identity, and is skipped. `% 1` reduces the angle and detects those cases.

**Results.** Both adders are correct on every input. Gate counts for the quantum–quantum adder: $2n$ Hadamards (two QFTs), $n(n-1)$ controlled phases for the two QFTs plus $n(n+1)/2$ for the addition, and SWAPs, with **no ancillas**. Cuccaro needs $2n$ Toffolis, $4n+1$ CNOTs and 2 extra qubits. On NISQ hardware Draper is attractive: no ancillas and only two-qubit gates. On a fault-tolerant machine each arbitrary-angle rotation costs about $3\log_2(1/\epsilon)$ T gates (Module 09), while a Toffoli costs 4–7, so Cuccaro-style adders (or Gidney's) win.

**Approximation.** With the cutoff $m_0 = 2$ the sum is wrong about half the time (0.48); $m_0 = 4$ gives 0.97 and $m_0 = 5$ already exceeds 0.99 for $n = 8$, because the dropped rotations are smaller than $2\pi/2^{m_0}$ and their errors only partly add up. Tiny rotations are unnecessary, which is why the approximate QFT is used in practice.
:::

## The research frontier

- **Quantum Fourier transforms over non-abelian groups** (symmetric, dihedral) can be computed efficiently in many cases, but that is not enough to solve the corresponding hidden subgroup problems: measuring the Fourier "representation labels" loses too much information. Whether better measurements exist is open, with consequences for graph isomorphism and lattice cryptography.
- **Fourier-space arithmetic** and its cost on fault-tolerant machines compete with Toffoli-based arithmetic in resource estimates. Which is better depends on how rotations are synthesised and on the layout.
- **QFT on qudits and continuous variables**: on harmonic-oscillator modes the Fourier transform is a free 90° rotation in phase space, one reason bosonic codes (GKP) are attractive.

**Read next.** Nielsen and Chuang, Chapter 5.1–5.2. Coppersmith, "An approximate Fourier transform useful in quantum factoring", IBM report RC19642 (1994). Draper, "Addition on a quantum computer" (2000). Griffiths and Niu, "Semiclassical Fourier transform for quantum computation", *Phys. Rev. Lett.* 76 (1996).

## Five books, one chapter

:::merge
all: A product formula turns an exponential sum into a short circuit, and periodicity becomes visible.
nc | derives the circuit from the product formula in the classic way.
gentle | builds it recursively and generalises it to other groups in an appendix.
wong | starts with sound and musical chords.
hidary | treats it as one item of the "canon", with code.
survey | lists where it's used today and what it costs on a fault-tolerant machine.
differ: Signs, bit order and the final swaps differ between books and libraries. That's the most common reason for a wrong QFT program.
:::

**Further reading on this topic**

:::books
mermin | Chapter 3 | The QFT with great attention to detail
dewolf | Chapter 4 | The Fourier transform, classical and quantum
:::
