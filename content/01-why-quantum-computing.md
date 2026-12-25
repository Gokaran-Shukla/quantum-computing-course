---
title: "Why Quantum Computing? A First Look"
part: Part I · Foundations
focus: ★★★ Core
time: 6 h
summary: What a quantum computer is and what it is not. Amplitudes instead of probabilities, and interference as the real source of quantum speed-ups; a single-photon interferometer you can play with; which problems quantum computers are expected to speed up (and by how much), which they are not, and where the hardware stands; a tour of the course's tools; and the Python and NumPy you need for the rest of the course. Project - write a quantum state-vector simulator from scratch and test it against the course library.
tag: What a quantum computer is, what it isn't, and your first experiment with interference.
first: 1,2,3,5,6,7
---

A quantum computer is a machine whose memory holds a **quantum state** and whose instructions are **physical operations on that state**. That sentence hides everything interesting, so this module unpacks it carefully, without hype. By the end you will know the one idea that separates a quantum computer from a fast random-number generator (**interference of amplitudes**), you will have run your first circuits, and you will be able to write a small quantum simulator in Python.

:::start
plain: Drop two stones into a pond. Where two wave crests meet, the water rises; where a crest meets a trough, it stays flat. A quantum computer steers waves of possibility so that the wrong answers cancel and the right one remains.
can: explain superposition and interference without mysticism
can: say which problems a quantum computer helps with, and which it doesn't
can: run your first circuit
words: qubit, amplitude, superposition, interference, measurement, quantum circuit
:::

## 1.1 Bits, probabilities and amplitudes

A classical bit is 0 or 1. A **probabilistic** bit is a coin: it is 0 with probability $p_0$ and 1 with probability $p_1$, with $p_0, p_1 \ge 0$ and $p_0 + p_1 = 1$. We could describe a coin by the vector $(p_0, p_1)$, and every randomised algorithm manipulates such vectors with stochastic matrices.

A **qubit** is described by a vector of two **complex amplitudes**

$$\ket{\psi} = \alpha\ket{0} + \beta\ket{1}, \qquad \alpha, \beta \in \C, \qquad |\alpha|^2 + |\beta|^2 = 1.$$

When you **measure** the qubit you get 0 with probability $|\alpha|^2$ and 1 with probability $|\beta|^2$ (the **Born rule**), and the qubit is left in the state you observed. So far this looks like a coin with extra decoration. The difference is that amplitudes can be **negative or complex**, and when two computational paths lead to the same outcome their amplitudes **add before you square them**:

| | Probabilities (classical randomness) | Amplitudes (quantum) |
|---|---|---|
| Two paths to the same outcome with weights $a$ and $b$ | total probability $a + b$ (both $\ge 0$) | total amplitude $a + b$; probability $\lvert a+b\rvert^2$ |
| Can two paths cancel? | Never | Yes: $a = \tfrac12$, $b = -\tfrac12$ gives probability 0 |
| Normalisation | $\sum p_i = 1$ | $\sum \lvert a_i\rvert^2 = 1$ |

Cancellation is called **destructive interference**, reinforcement **constructive interference**. Every quantum algorithm in this course is, at heart, a way of arranging the computation so that the amplitudes of wrong answers cancel and those of right answers reinforce.

:::widget bornsampler
:::

:::quiz single
A qubit is in the state $\ket{\psi} = \tfrac{3}{5}\ket{0} - \tfrac{4}{5}i\ket{1}$. What is the probability of measuring 1?
- [ ] $-\tfrac45$
- [ ] $\tfrac45$
- [x] $\tfrac{16}{25}$
- [ ] $\tfrac{9}{25}$
> The probability is the squared magnitude of the amplitude: $\left|-\tfrac45 i\right|^2 = \tfrac{16}{25}$. Amplitudes may be negative or complex; probabilities never are. Check: $\tfrac{9}{25} + \tfrac{16}{25} = 1$, so the state is normalised.
:::

:::quiz multi
Which statements correctly contrast a qubit with a classical random bit?
- [x] A qubit's amplitudes can be negative or complex; a random bit's probabilities cannot
- [x] Two contributions to the same outcome can cancel for amplitudes but never for probabilities
- [ ] A qubit stores an infinite amount of readable information because α is a real number with infinitely many digits
- [x] Measuring a qubit gives one classical bit and disturbs the state
- [ ] A qubit is secretly 0 or 1 all along, and measurement just reveals which
> Cancellation of amplitudes is the key difference. You cannot read α and β from one qubit: a measurement returns one bit and collapses the state (Holevo's theorem, Module 21, says n qubits can carry at most n bits of retrievable classical information). The "secretly 0 or 1" picture (a local hidden variable) is ruled out by Bell experiments (Module 11).
:::

## 1.2 Your first interference experiment

The cleanest demonstration of interference uses one photon and a **Mach–Zehnder interferometer**. A beam splitter puts the photon into an equal superposition of two arms. One arm adds a phase $\varphi$. A second beam splitter recombines the arms, and two detectors count where the photon goes.

:::widget interferometer
:::

In the language of qubits, "which arm" is a qubit ($\ket0$ = lower, $\ket1$ = upper), each beam splitter is the **Hadamard gate** and the phase shifter is the **phase gate**:

$$H = \frac{1}{\sqrt2}\begin{pmatrix}1 & 1\\ 1 & -1\end{pmatrix}, \qquad P(\varphi) = \begin{pmatrix}1 & 0\\ 0 & e^{i\varphi}\end{pmatrix}.$$

Follow the state step by step:

$$\ket0 \xrightarrow{H} \frac{\ket0+\ket1}{\sqrt2} \xrightarrow{P(\varphi)} \frac{\ket0+e^{i\varphi}\ket1}{\sqrt2} \xrightarrow{H} \frac{1+e^{i\varphi}}{2}\ket0 + \frac{1-e^{i\varphi}}{2}\ket1 .$$

So $P(D_0) = \left|\tfrac{1+e^{i\varphi}}{2}\right|^2 = \cos^2\tfrac{\varphi}{2}$. With $\varphi = 0$ the photon **always** reaches $D_0$: the two routes to $D_1$ carry amplitudes $+\tfrac12$ and $-\tfrac12$ and cancel exactly. If you block one arm (or merely record which arm the photon took) the cancellation disappears and each detector fires half the time. **Interference needs indistinguishable paths.**

Here is the same experiment as a quantum circuit. Drag the slider under the circuit to watch the state after each gate, then click the `P` gate and change $\varphi$.

:::composer n=1 panels=state,probs,bloch panel=state
h q[0];
p(0) q[0];
h q[0];
:::

:::quiz single
In the circuit $H \to P(\varphi) \to H$ on $\ket0$, which phase sends the qubit to $\ket1$ with certainty?
- [ ] $\varphi = 0$
- [ ] $\varphi = \pi/2$
- [x] $\varphi = \pi$
- [ ] No phase can do it: the result is always 50/50
> $P(D_1) = \sin^2(\varphi/2)$, which is 1 at $\varphi = \pi$. Then $P(\pi) = Z$, and $HZH = X$: the circuit is a NOT gate built from interference. At $\varphi=\pi/2$ the outcome is 50/50.
:::

:::quiz multi
In the interferometer with $\varphi = 0$, you add a detector that records which arm each photon took (without absorbing it). What happens?
- [x] The photon now reaches each output detector with probability ½
- [ ] The photon still always reaches $D_0$
- [x] The which-path record makes the two paths distinguishable, so their amplitudes no longer add
- [ ] The photon is destroyed in every run
> Recording the path entangles the photon with the detector. The two paths now lead to *different* final states of photon+detector, so they cannot interfere and the probabilities simply add: ½ each. This is the essence of **decoherence** (Module 21): information leaking to the environment destroys interference.
:::

:::challenge Build a NOT gate out of interference
target: state:|1>
gates: h,z
max: 3
n: 1

Starting from $\ket0$, produce $\ket1$ using only the Hadamard gate $H$ and the phase-flip gate $Z = P(\pi)$. Use at most three gates.

```qasm solution
h q[0];
z q[0];
h q[0];
```
$H$ splits $\ket0$ into $\tfrac{1}{\sqrt2}(\ket0+\ket1)$. $Z$ flips the sign of the $\ket1$ amplitude: $\tfrac1{\sqrt2}(\ket0-\ket1) = \ket{-}$. The second $H$ maps $\ket{-}$ to $\ket1$, because the two contributions to $\ket0$ are $+\tfrac12$ and $-\tfrac12$ and cancel. This is the identity $HZH = X$, which you will prove in Module 06.
:::

:::challenge The minus state
target: state:|0>-|1>
gates: h,x
max: 2
n: 1

Prepare $\ket{-} = \tfrac1{\sqrt2}(\ket0 - \ket1)$ from $\ket0$ with at most two gates from $\{H, X\}$.

```qasm solution
x q[0];
h q[0];
```
$X$ turns $\ket0$ into $\ket1$, and $H\ket1 = \tfrac1{\sqrt2}(\ket0-\ket1)$: the minus sign comes from the bottom-right entry $-1$ of the Hadamard matrix. The other order, $H$ then $X$, gives $X\ket+ = \ket+$, which is wrong.
:::

## 1.3 What quantum computers are good for

Interference only helps if a problem has **structure** that lets wrong answers cancel. The known speed-ups, as of today:

| Problem | Best classical | Quantum | Speed-up | Module |
|---|---|---|---|---|
| Factoring $N$, discrete logarithms (breaks RSA, elliptic-curve cryptography) | $\exp\!\big(O(n^{1/3}\log^{2/3} n)\big)$ for $n$-bit $N$ (number field sieve) | $O(n^2 \log n)$ to $O(n^3)$ gates (Shor) | superpolynomial | 16 |
| Simulating quantum systems: chemistry, materials, high-energy physics | exponential in general | polynomial (Lloyd 1996; Trotter, qubitization) | exponential for dynamics | 19, 29–31 |
| Unstructured search over $N$ items | $N$ queries | $\sqrt N$ queries (Grover), and this is optimal | quadratic | 17 |
| Structured oracle problems (Simon, Bernstein–Vazirani) | exponential / linear queries | linear / one query | exponential in query complexity | 13 |
| Linear systems $A\vec x = \vec b$ (HHL, QSVT) | $\operatorname{poly}(N)$ | $\operatorname{poly}(\log N, \kappa, 1/\epsilon)$ with strong caveats on input and output | exponential *only* under those caveats | 20 |
| Combinatorial optimisation (QAOA, annealing) | problem-dependent | heuristic | unknown; no proven general advantage | 27 |
| Machine learning | — | various | mostly unproven; many claimed speed-ups were "dequantized" | 28 |

Three honest remarks:

1. **Quantum computers are not universally faster.** For most everyday tasks, such as sorting, databases, graphics and most of machine learning, there is no known quantum advantage, and quantum gates are slower and noisier than transistor operations.
2. **The killer application is quantum simulation.** Richard Feynman's 1981 observation, that simulating quantum mechanics with classical computers takes exponential resources while a quantum machine does it naturally, remains the most solid case. It is also the reason this course spends three modules on chemistry and materials.
3. **"Breaks all encryption" is false.** Shor's algorithm breaks public-key schemes built on factoring and discrete logarithms (RSA, Diffie–Hellman, elliptic curves). Symmetric ciphers such as AES lose at most a quadratic factor to Grover (use 256-bit keys). NIST published the first post-quantum public-key standards in 2024 (ML-KEM, ML-DSA, SLH-DSA), designed to resist quantum attacks.

:::quiz multi
Which of these have a *proven* or strongly supported quantum speed-up?
- [x] Factoring large integers
- [x] Searching an unsorted list of $N$ items (a quadratic speed-up)
- [ ] Sorting a list of $N$ numbers
- [x] Simulating the time evolution of a quantum many-body system
- [ ] Training any neural network exponentially faster
> Factoring (Shor) and quantum simulation have superpolynomial advantages over the best known classical algorithms; Grover's quadratic speed-up for unstructured search is proven optimal in the query model. Comparison sorting needs $\Theta(N \log N)$ comparisons even on a quantum computer. There is no known general exponential speed-up for training neural networks.
:::

:::quiz single
A 2019 estimate put factoring a 2048-bit RSA key at about 20 million noisy qubits running for 8 hours; a 2025 estimate by the same author lowered this to under a million noisy qubits running for under a week. What do such estimates tell you?
- [ ] RSA-2048 can be broken on today's machines
- [x] Breaking RSA needs a large fault-tolerant machine, far beyond today's devices, but the required resources keep falling as algorithms and error correction improve
- [ ] The estimates prove that Shor's algorithm doesn't work in practice
- [ ] They show that symmetric ciphers like AES are broken too
> Today's devices have hundreds to around a thousand physical qubits with error rates around $10^{-3}$, and only a handful of logical qubits. Better circuits and error-correction schemes (Modules 16 and 24) have cut the estimates by more than an order of magnitude, which is why migrating to post-quantum cryptography is under way now.
:::

## 1.4 A short history and the state of the field

| Year | Milestone |
|---|---|
| 1980–82 | Benioff, Manin and Feynman propose computers that run on quantum mechanics; Feynman argues they could simulate physics efficiently |
| 1985 | Deutsch defines the universal quantum computer |
| 1992–94 | Deutsch–Jozsa, Bernstein–Vazirani and Simon find the first oracle separations |
| 1994 | Shor's factoring algorithm |
| 1995–96 | Shor and Steane invent quantum error-correcting codes; Grover's search; Lloyd's universal quantum simulator |
| 1995 | Cirac and Zoller propose a trapped-ion quantum computer; the first two-qubit gate is demonstrated |
| 1999 | Coherent control of a superconducting qubit (Nakamura, Pashkin and Tsai) |
| 2016 | Small quantum computers become available over the cloud |
| 2019 | A 53-qubit superconducting processor performs random-circuit sampling that was argued to be beyond classical supercomputers |
| 2020 | Photonic Gaussian boson-sampling experiments claim quantum advantage |
| 2023 | Experiments on more than 100 qubits probe physics at "utility scale"; neutral-atom arrays run algorithms on dozens of logical qubits |
| 2024 | A superconducting surface-code memory operates **below threshold**: logical errors fall as the code grows (Module 24) |

Today's machines are called **NISQ** devices ("noisy intermediate-scale quantum", Preskill 2018): tens to about a thousand physical qubits, two-qubit gate error rates of roughly $10^{-3}$ to $10^{-2}$, and no full error correction. The field's central engineering goal is **fault tolerance**: encoding each logical qubit in many physical qubits so that arbitrarily long computations become possible (Modules 23–24). Hardware platforms (superconducting circuits, trapped ions, neutral atoms, photons and spins) are compared in Module 32.

:::quiz single
What does "below threshold" mean for a quantum error-correcting code?
- [ ] The device has fewer qubits than a classical computer has bits
- [ ] Every physical gate is perfect
- [x] Physical error rates are low enough that making the code larger *reduces* the logical error rate
- [ ] The code uses fewer physical qubits than logical qubits
> Error correction adds more qubits and therefore more places for errors to occur. Only when the physical error rate is below the code's **threshold** does adding qubits suppress logical errors, exponentially in the code distance for the surface code. Module 24 derives this.
:::

## 1.5 The one paragraph to remember

A quantum computer with $n$ qubits has a state with $2^n$ complex amplitudes, and every gate updates all of them at once. But you cannot read them: a measurement returns just $n$ bits, sampled with the Born rule. A quantum algorithm is useful only when it uses **interference** to concentrate the amplitude on answers you want *before* you measure. "It tries every answer in parallel" is wrong: it would then give you a random answer. "It uses interference to make wrong answers cancel" is right.

:::quiz single
Why can't a 50-qubit quantum computer simply "output all $2^{50}$ answers it computed in parallel"?
- [ ] Because $2^{50}$ is too large to fit in a qubit register
- [x] Because a measurement returns only 50 bits, drawn at random according to the amplitudes, and destroys the superposition
- [ ] Because the gates can only act on one amplitude at a time
- [ ] Because quantum computers cannot represent superpositions of more than two states
> The register does hold $2^{50}$ amplitudes, and a gate does transform all of them. But readout yields one 50-bit string per run. Algorithms must therefore shape the amplitudes with interference so that a useful string comes out with high probability.
:::

## 1.6 Your tools in this course

Everything runs in your browser; there is nothing to install.

- **The circuit composer** (above, and in the [Quantum Lab](../lab.html)): click a gate, then click a wire. Two-qubit gates take two clicks (control, then target). Click a placed gate to change its angle or delete it; drag it to move it. The tabs show the **state vector** (amplitudes, with colour encoding the phase), **probabilities** and simulated **measurement shots**, **Bloch spheres** for each qubit, the circuit's **unitary matrix**, and the circuit as **OpenQASM, Python or Qiskit**. The slider replays the circuit gate by gate.
- **Python in the page**: every Python block has a ▶ Run button. The code runs locally in your browser with NumPy and the course library [`qc`](../assets/qc.py), a 500-line, fully commented library that you will understand completely by Module 08. The first run downloads Python (about 10 MB, then cached).
- **Exercises** are graded by tests that run next to your code; **challenges** are graded by the composer's simulator.
- The **Practice Arena** draws random quiz questions from the whole course and keeps a **review deck** of the ones you got wrong.

Here is the whole interferometer as Python, using the library's matrices:

```python
import numpy as np
from qc import H, P, ket, show

for phi in [0, np.pi / 2, np.pi]:
    psi = H @ P(phi) @ H @ ket("0")          # matrices act right to left: H first
    p0, p1 = np.abs(psi) ** 2
    print(f"phi = {phi:5.3f}:  state = {show(psi):28s}  P(0) = {p0:.3f}  P(1) = {p1:.3f}")
```

## 1.7 Python and NumPy for quantum computing

If you know Python already, skim this section; the exercises assume these idioms.

**Complex numbers** are built in: `1j` is $i$, and `abs(z)` is $|z|$.

```python
import cmath

z = 3 + 4j
print(z.real, z.imag, abs(z), z.conjugate())
print(cmath.exp(1j * cmath.pi))      # Euler: e^{i pi} = -1 (up to rounding)
print(cmath.polar(1j))               # (magnitude, angle): (1.0, pi/2)
```

**States are NumPy vectors and gates are NumPy matrices.** Always give them `dtype=complex`; `@` is matrix multiplication; `np.vdot(a, b)` is the inner product $\langle a|b\rangle$ (it conjugates the first argument); `.conj().T` is the conjugate transpose (the dagger, $^\dagger$).

```python
import numpy as np

ket0 = np.array([1, 0], dtype=complex)
X = np.array([[0, 1], [1, 0]], dtype=complex)
H = np.array([[1, 1], [1, -1]], dtype=complex) / np.sqrt(2)

plus = H @ ket0
print("H|0> =", plus)
print("norm =", np.linalg.norm(plus))               # sqrt(sum |a_i|^2)
print("<+|+> =", np.vdot(plus, plus))
print("H is unitary:", np.allclose(H.conj().T @ H, np.eye(2)))
print("X H|0> =", X @ plus, "  (X does nothing to |+>)")
```

**Several qubits** combine with the Kronecker (tensor) product `np.kron`; Module 03 explains why. The basis state $\ket{q_0 q_1 q_2}$ sits at index $q_0 q_1 q_2$ read as a binary number:

```python
import numpy as np

ket0 = np.array([1, 0], dtype=complex)
ket1 = np.array([0, 1], dtype=complex)
state = np.kron(np.kron(ket1, ket0), ket1)     # |101>
print(state.real)                              # a 1 at index 0b101 = 5
print("index of |101> =", int("101", 2))
```

**Random numbers** come from a generator object, which makes results reproducible:

```python
import numpy as np

rng = np.random.default_rng(seed=42)
probs = [0.36, 0.64]
outcomes = rng.choice(2, size=20, p=probs)     # 20 simulated measurements
print(outcomes, " fraction of 1s:", outcomes.mean())
```

:::quiz single
`psi = np.array([1, 1j]) / np.sqrt(2)`. What does `np.vdot(psi, psi)` return?
- [ ] `0j`
- [x] `(1+0j)`
- [ ] `(0.5+0.5j)`
- [ ] `2j`
> `np.vdot` conjugates its first argument: $\tfrac12(\bar 1\cdot 1 + \bar{i}\cdot i) = \tfrac12(1 + 1) = 1$. Without the conjugate, `np.dot(psi, psi)` would give $\tfrac12(1 + i^2) = 0$, a classic bug.
:::

:::quiz multi
Which NumPy expressions compute the conjugate transpose (the "dagger") of a matrix `U`?
- [x] `U.conj().T`
- [x] `np.conj(U).T`
- [ ] `U.T`
- [ ] `np.linalg.inv(U)` for any matrix `U`
- [x] `U.T.conj()`
> Transpose and complex conjugation commute, so any order works. `U.T` alone forgets to conjugate (it equals the dagger only for real matrices). The inverse equals the dagger only when `U` is unitary.
:::

:::exercise Normalise a state
Write `normalize(v)` that returns the vector $v / \lVert v\rVert$ as a complex NumPy array, where $\lVert v\rVert = \sqrt{\sum_i |v_i|^2}$. If $\lVert v\rVert = 0$ raise a `ValueError`, because the zero vector is not a quantum state.

```python starter
import numpy as np

def normalize(v):
    v = np.asarray(v, dtype=complex)
    return v
```

```python solution
import numpy as np

def normalize(v):
    v = np.asarray(v, dtype=complex)
    norm = np.sqrt(np.sum(np.abs(v) ** 2))
    if norm == 0:
        raise ValueError("the zero vector cannot be normalised")
    return v / norm
```

```python tests
import numpy as np
check_close(normalize([3, 4]), [0.6, 0.8], "normalize([3, 4]) = [0.6, 0.8]")
check_close(normalize([1, 1j]), np.array([1, 1j]) / np.sqrt(2), "complex entries: normalize([1, 1j])")
check(abs(np.linalg.norm(normalize([2, -1, 0.5j, 7])) - 1) < 1e-12, "the result always has norm 1")
check(np.iscomplexobj(normalize([1, 0])), "the result is a complex array")
check_raises(lambda: normalize([0, 0]), ValueError, "the zero vector raises ValueError")
```

**Line by line.**

- `v = np.asarray(v, dtype=complex)` turns a list, tuple or real array into a complex NumPy array, so the function accepts anything vector-like and always returns complex numbers.
- `np.abs(v) ** 2` computes $|v_i|^2$ for every entry: for complex numbers `abs` is the modulus, not the absolute value of the real part. Summing and taking the square root gives the Euclidean norm (`np.linalg.norm(v)` does the same).
- A zero norm means the zero vector, which has no direction and cannot be a state, so we raise `ValueError` instead of dividing by zero (which would give `nan`).
- `v / norm` divides every entry by the norm; the result has norm exactly 1 up to rounding.
:::

:::exercise The interferometer as matrices
Write `mz_probs(phi)` that returns the pair `(P0, P1)` of detection probabilities for the Mach–Zehnder interferometer: compute the state $H\,P(\varphi)\,H\ket0$ with NumPy matrices (do not use the closed formula) and return the squared magnitudes of its two amplitudes as Python floats.

```python starter
import numpy as np

def mz_probs(phi):
    H = np.array([[1, 1], [1, -1]], dtype=complex) / np.sqrt(2)
    # build P(phi), apply the three gates to |0>, return (P0, P1)
    return (0.5, 0.5)
```

```python solution
import numpy as np

def mz_probs(phi):
    H = np.array([[1, 1], [1, -1]], dtype=complex) / np.sqrt(2)
    P = np.array([[1, 0], [0, np.exp(1j * phi)]], dtype=complex)
    psi = H @ P @ H @ np.array([1, 0], dtype=complex)
    p = np.abs(psi) ** 2
    return float(p[0]), float(p[1])
```

```python tests
import numpy as np
check_close(mz_probs(0), (1, 0), "phi = 0: the photon always reaches D0")
check_close(mz_probs(np.pi), (0, 1), "phi = pi: the photon always reaches D1")
check_close(mz_probs(np.pi / 2), (0.5, 0.5), "phi = pi/2: 50/50")
check_close(mz_probs(1.234), (np.cos(0.617) ** 2, np.sin(0.617) ** 2), "phi = 1.234 matches cos^2(phi/2), sin^2(phi/2)")
check(all(isinstance(x, float) for x in mz_probs(0.3)), "returns Python floats")
```

**Line by line.**

- `H` is the beam splitter. `P` is the phase shifter: it multiplies the $\ket1$ (upper-arm) amplitude by $e^{i\varphi}$ and leaves $\ket0$ alone; `np.exp(1j * phi)` computes $e^{i\varphi}$.
- `H @ P @ H @ ket0` applies the gates **right to left**: the matrix nearest the vector acts first. Writing `ket0 @ H @ P @ H` would be wrong (that multiplies a row vector).
- `np.abs(psi) ** 2` turns amplitudes into probabilities (the Born rule). `float(...)` converts NumPy scalars into plain Python floats, as the specification asks.
:::

:::exercise Quantum versus classical addition of paths
Several computational paths lead to the same outcome, with complex amplitudes `amps`. Write `path_probabilities(amps)` returning a pair: the **quantum** probability $\left|\sum_k a_k\right|^2$ (amplitudes add first) and the **classical** probability $\sum_k |a_k|^2$ (what you would get if the paths were distinguishable).

```python starter
import numpy as np

def path_probabilities(amps):
    return 0.0, 0.0
```

```python solution
import numpy as np

def path_probabilities(amps):
    a = np.asarray(amps, dtype=complex)
    quantum = abs(a.sum()) ** 2
    classical = float(np.sum(np.abs(a) ** 2))
    return float(quantum), classical
```

```python tests
import numpy as np
check_close(path_probabilities([0.5, -0.5]), (0, 0.5), "two opposite paths cancel completely")
check_close(path_probabilities([0.5, 0.5]), (1, 0.5), "two equal paths reinforce: 1 instead of 1/2")
check_close(path_probabilities([0.5, 0.5j]), (0.5, 0.5), "paths 90 degrees out of phase do not interfere")
check_close(path_probabilities([0.3]), (0.09, 0.09), "one path: no difference")
q, c = path_probabilities(np.exp(2j * np.pi * np.arange(5) / 5) / 5)
check(q < 1e-12 and abs(c - 0.2) < 1e-12, "five equal-magnitude paths with phases spread round the circle cancel")
```

**Line by line.**

- `a.sum()` adds the complex amplitudes first; `abs(...) ** 2` then squares the magnitude of the total. This is interference: the cross terms $2\,\mathrm{Re}(\bar a_j a_k)$ can be negative.
- `np.sum(np.abs(a) ** 2)` squares each amplitude separately and adds the results: no cross terms, no interference.
- The last test uses the five fifth roots of unity, $e^{2\pi i k/5}$: they sum to zero, which is exactly the cancellation the quantum Fourier transform (Module 14) exploits.
:::

:::exercise Simulate measurements with the Born rule
Write `measure_counts(amps, shots, seed)` that simulates measuring the state with amplitudes `amps` (length $2^n$) `shots` times and returns a dictionary from bit strings to counts, e.g. `{'00': 498, '11': 502}`, including only outcomes that occurred. Use `np.random.default_rng(seed)` and `rng.choice`. Bit strings have length $n$, with qubit 0 first (`format(i, '02b')` writes 2-bit strings).

```python starter
import numpy as np

def measure_counts(amps, shots, seed=None):
    rng = np.random.default_rng(seed)
    return {}
```

```python solution
import numpy as np

def measure_counts(amps, shots, seed=None):
    a = np.asarray(amps, dtype=complex)
    n = int(np.log2(a.size))
    p = np.abs(a) ** 2
    p = p / p.sum()
    rng = np.random.default_rng(seed)
    outcomes = rng.choice(a.size, size=shots, p=p)
    counts = {}
    for i in outcomes:
        key = format(int(i), f"0{n}b")
        counts[key] = counts.get(key, 0) + 1
    return counts
```

```python tests
import numpy as np
bell = np.array([1, 0, 0, 1]) / np.sqrt(2)
c = measure_counts(bell, 4000, seed=1)
check(set(c) == {"00", "11"}, "a Bell state only ever gives 00 or 11")
check(sum(c.values()) == 4000, "the counts add up to the number of shots")
check(abs(c["00"] / 4000 - 0.5) < 0.04, "about half the shots give 00")
c2 = measure_counts([0.6, 0.8j], 10000, seed=2)
check(abs(c2.get("1", 0) / 10000 - 0.64) < 0.03, "P(1) = |0.8i|^2 = 0.64 for a complex amplitude")
c3 = measure_counts(np.eye(8)[5], 50, seed=3)
check(c3 == {"101": 50}, "a basis state |101> always gives 101 (3-bit strings, qubit 0 first)")
```

**Line by line.**

- `n = int(np.log2(a.size))`: $2^n$ amplitudes means $n$ qubits; we need $n$ to format bit strings of the right length.
- `p = np.abs(a) ** 2` is the Born rule. Dividing by `p.sum()` removes tiny rounding errors (and tolerates an unnormalised input), because `rng.choice` insists that the probabilities sum to 1.
- `rng.choice(a.size, size=shots, p=p)` draws `shots` basis-state **indices** at once, each with its probability: this is much faster than a Python loop of single draws.
- `format(int(i), f"0{n}b")` writes index 5 with $n=3$ as `'101'`. In this course qubit 0 is the leftmost character, matching the order of the Kronecker products.
- The dictionary counts each outcome once it has been seen, so impossible outcomes (probability 0) never appear as keys.
:::

## 1.8 An experiment you can hold in your hand: three polarising filters

You can see a quantum effect with sunglasses. A **polarising filter** lets light through if it vibrates in one direction. A single photon that meets the filter has two possible outcomes, passed or absorbed, so it behaves exactly like a measured qubit.

If the photon is polarised at an angle $\theta$ to the filter, it passes with probability $\cos^2\theta$. After passing, it's polarised **along the filter**: the measurement has changed its state.

1. **One filter**, horizontal, in unpolarised light: half of the light passes.
2. **Two filters**, horizontal and then vertical: nothing passes, because $\cos^2 90° = 0$.
3. **Add a third one between them**, at 45°. Now one eighth of the original light passes!

Adding an obstacle makes the light come back. With little balls that's impossible: a filter could only take some away. The photon explains it: the middle filter turns "horizontal" into "diagonal", and "diagonal" has an even chance at the last filter: $\tfrac12\cdot\tfrac12\cdot\tfrac12 = \tfrac18$.

```python
import numpy as np

def transmitted(angles_deg):
    """Fraction of unpolarised light that passes a row of filters at these angles."""
    p = 0.5                                                  # the first filter takes half
    for a, b in zip(angles_deg, angles_deg[1:]):
        p *= np.cos(np.radians(b - a)) ** 2
    return p

print("0, 90      :", round(transmitted([0, 90]), 4))
print("0, 45, 90  :", round(transmitted([0, 45, 90]), 4))
print("0, 30, 60, 90:", round(transmitted([0, 30, 60, 90]), 4))
```

In the language of this course: horizontal is $\ket0$, vertical is $\ket1$, 45° is $\ket+$, and each filter is a measurement in its own basis.

:::quiz single
Why does the filter at 45° *increase* the light behind the last filter?
- [ ] It adds energy to the photons
- [x] It measures in another basis and leaves the photon in a state that has a chance to pass the last filter
- [ ] It makes the photons slower
- [ ] It doesn't: this is an optical illusion
> After the first filter the state is $\ket0$, which never passes a vertical filter. After the middle one it's $\ket+$, which passes with probability $\tfrac12$.
:::

:::exercise Many small steps
Write `best_transmission(n)`: the fraction of light that passes $n\ge2$ filters whose angles are spread evenly from 0° to 90° (first at 0°, last at 90°). What happens for large $n$?
:::hint Hint
There are $n-1$ steps of equal size.
:::

```python starter
import numpy as np

def best_transmission(n):
    return 0.5 ** n
```

```python solution
import numpy as np

def best_transmission(n):
    step = np.pi / 2 / (n - 1)
    return 0.5 * np.cos(step) ** (2 * (n - 1))
```

```python tests
check_close(best_transmission(2), 0, "two crossed filters block everything")
check_close(best_transmission(3), 1 / 8, "one filter in between: 1/8")
check_close(best_transmission(4), 0.5 * 0.75 ** 3, "steps of 30 degrees")
check(best_transmission(1000) > 0.498, "with 1000 filters nearly all of the first half passes")
```

**Line by line.** Each of the $n-1$ steps passes with probability $\cos^2(\text{step})$, and the probabilities multiply. For large $n$ the loss per step shrinks like $1/n^2$, faster than the number of steps grows, so the light follows the filters almost without loss. Measuring often and gently can *steer* a quantum state. Module 5 meets this again as the Zeno effect.
:::

## This module on one page

- A qubit has two amplitudes. Their squared magnitudes are probabilities.
- Amplitudes can be negative or complex, so they can cancel. Probabilities can't.
- A quantum computer doesn't "try all answers at once" and read them out. It needs interference to make the right answer likely.
- Measuring gives one outcome and changes the state.
- Large speed-ups are known for special problems: factoring, simulating quantum systems, some algebra.

**Common mistakes**

| Mistake | Better |
|---|---|
| "$n$ qubits store $2^n$ numbers that I can read" | you can read at most $n$ bits |
| "A quantum computer is a faster computer" | it's a different one, better at a few things |
| Adding probabilities of paths that interfere | add the amplitudes, then square |

## Challenge questions

**1.** How much memory does a plain state-vector simulation of 30, 40 and 50 qubits need with complex double precision (16 bytes per amplitude)? What does this tell you about simulating quantum computers classically?

:::answer Answer
$2^{30} \times 16$ bytes $= 16$ GiB (a laptop can just about do it). $2^{40}\times16 = 16$ TiB (a large cluster). $2^{50}\times 16 = 16$ PiB, about 18 petabytes, more than the memory of any existing supercomputer. Every extra qubit doubles the cost. That exponential wall is why quantum computers might be useful, though Module 33 shows that many circuits can be simulated far more cleverly than by storing the whole vector (stabilizer circuits, low-entanglement states with tensor networks).
:::

**2.** A randomised classical algorithm also keeps a vector of $2^n$ numbers (a probability distribution) that a stochastic matrix updates. Why doesn't that give the same power as a quantum computer?

:::answer Answer
Probabilities are non-negative, so the probability of an outcome is a **sum of non-negative contributions** over all paths: paths can never cancel. A classical machine can also **sample** such a distribution efficiently by following one random path at a time, without ever storing the vector. Quantum amplitudes can cancel (interference), so you cannot sample the output by following single paths: you need all the paths at once. That is the source of potential speed-ups, and of the difficulty of classical simulation.
:::

**3.** Grover search needs about $\tfrac{\pi}{4}\sqrt N$ quantum queries, versus $N/2$ classical queries on average. Suppose one quantum query takes $10^{4}$ times longer than one classical query (slower gates plus error correction). Above which $N$ does the quantum computer win?

:::answer Answer
Quantum time $\approx 10^4 \cdot \tfrac\pi4\sqrt N$; classical time $\approx N/2$. They are equal when $\sqrt N = 2\cdot 10^4 \cdot \tfrac\pi4 \approx 1.57\times10^4$, so $N \approx 2.5\times 10^{8}$. Below that, the classical search is faster. This crossover argument (quadratic speed-ups need enormous problem sizes once overheads are included) is why researchers doubt that Grover-type speed-ups will be practical on early fault-tolerant machines (Babbush et al., *PRX Quantum* 2021).
:::

**4.** Is the global sign of a state observable? Compare $\ket\psi$ and $-\ket\psi$, and then $\tfrac{1}{\sqrt2}(\ket0+\ket1)$ with $\tfrac1{\sqrt2}(\ket0-\ket1)$.

:::answer Answer
Multiplying the whole state by $-1$ (or any $e^{i\theta}$) changes no probability, for any measurement, because every probability is $|\langle \phi|\psi\rangle|^2$ and $|e^{i\theta}| = 1$. **Global phase is unobservable.** But the *relative* sign between amplitudes is physical: $\ket+$ and $\ket-$ give the same Z-measurement statistics (50/50), yet a Hadamard followed by measurement distinguishes them perfectly ($H\ket+ = \ket0$, $H\ket- = \ket1$). Relative phases are exactly what interference uses.
:::

## Plan your project: a state-vector simulator from scratch

The best way to demystify a quantum computer is to simulate one. In this project you write a complete small simulator in about 60 lines of plain NumPy, without the course library, and test it against `qc`.

**What to build.** A module with:

1. `zero_state(n)`: the vector for $\ket{0\cdots0}$.
2. `apply_1q(state, U, q)`: apply a $2\times 2$ unitary to qubit `q` **without** building a $2^n\times2^n$ matrix.
3. `apply_cnot(state, c, t)`: the controlled-NOT gate.
4. `probabilities(state)` and `sample(state, shots, seed)`.
5. A demonstration that builds the 3-qubit GHZ state $\tfrac1{\sqrt2}(\ket{000}+\ket{111})$ and a test comparing your simulator with `qc.Circuit` on 200 random circuits.
6. A timing study: how does the time per gate grow with $n$ from 2 to 20?

**Plan before you code.** Answer these on paper first.

- Qubit `q` of $n$ corresponds to which bit of the basis index $i$? (In this course: bit $n-1-q$, so qubit 0 is the most significant bit.)
- Applying $U$ to qubit $q$ mixes pairs of amplitudes. Which pairs? (Those whose indices differ only in that bit.) How many pairs are there?
- For the CNOT, which amplitudes are swapped?
- How will you test correctness? (Compare final vectors with `np.allclose` against an independent implementation; check that norms stay 1.)

**Milestones.**

1. `zero_state`, `apply_1q` with an explicit loop over pairs; test $H$ on one qubit.
2. `apply_cnot`; build Bell and GHZ states.
3. Sampling; check the GHZ statistics.
4. Random-circuit comparison with `qc`.
5. Vectorise `apply_1q` with the reshape trick and measure the speed-up.

**Extensions.** Add measurement with collapse; add the Toffoli gate; add a general controlled-$U$; profile memory and find the largest $n$ your machine handles.

:::answer Full solution with line-by-line explanation
```python
import time
import numpy as np


def zero_state(n):
    psi = np.zeros(2 ** n, dtype=complex)
    psi[0] = 1.0
    return psi


def apply_1q(psi, U, q):
    """Apply a 2x2 unitary U to qubit q (qubit 0 = most significant bit)."""
    n = int(np.log2(psi.size))
    bit = 1 << (n - 1 - q)
    out = psi.copy()
    for i in range(psi.size):
        if i & bit:
            continue
        j = i | bit
        a0, a1 = psi[i], psi[j]
        out[i] = U[0, 0] * a0 + U[0, 1] * a1
        out[j] = U[1, 0] * a0 + U[1, 1] * a1
    return out


def apply_1q_fast(psi, U, q):
    n = int(np.log2(psi.size))
    t = psi.reshape(2 ** q, 2, 2 ** (n - q - 1))
    return np.einsum("ab,ibj->iaj", U, t).reshape(-1)


def apply_cnot(psi, c, t):
    n = int(np.log2(psi.size))
    cb, tb = 1 << (n - 1 - c), 1 << (n - 1 - t)
    out = psi.copy()
    for i in range(psi.size):
        if (i & cb) and not (i & tb):
            j = i | tb
            out[i], out[j] = psi[j], psi[i]
    return out


def probabilities(psi):
    return np.abs(psi) ** 2


def sample(psi, shots, seed=None):
    n = int(np.log2(psi.size))
    rng = np.random.default_rng(seed)
    p = probabilities(psi)
    idx = rng.choice(psi.size, size=shots, p=p / p.sum())
    keys, counts = np.unique(idx, return_counts=True)
    return {format(int(k), f"0{n}b"): int(v) for k, v in zip(keys, counts)}


H = np.array([[1, 1], [1, -1]], dtype=complex) / np.sqrt(2)

# GHZ state
psi = apply_1q(zero_state(3), H, 0)
psi = apply_cnot(psi, 0, 1)
psi = apply_cnot(psi, 1, 2)
print("GHZ amplitudes:", np.round(psi.real, 4))
print("GHZ samples:", sample(psi, 1000, seed=7))

# random-circuit comparison with the course library
import qc

rng = np.random.default_rng(0)
gates = {"h": qc.H, "x": qc.X, "s": qc.S, "t": qc.T}
for trial in range(200):
    n = int(rng.integers(1, 6))
    mine, ref = zero_state(n), qc.Circuit(n)
    for _ in range(25):
        if n > 1 and rng.random() < 0.3:
            c, t = (int(x) for x in rng.choice(n, 2, replace=False))
            mine = apply_cnot(mine, c, t)
            ref.cx(c, t)
        else:
            name = str(rng.choice(list(gates)))
            q = int(rng.integers(n))
            mine = apply_1q(mine, gates[name], q) if trial % 2 else apply_1q_fast(mine, gates[name], q)
            getattr(ref, name)(q)
    assert np.allclose(mine, ref.state()), trial
print("200 random circuits agree with qc.Circuit")

# timing: loop version versus the vectorised version
for n in (8, 12, 16):
    psi = zero_state(n)
    t0 = time.perf_counter(); apply_1q(psi, H, n // 2); t1 = time.perf_counter()
    apply_1q_fast(psi, H, n // 2); t2 = time.perf_counter()
    print(f"n = {n:2d}: loop {1e3 * (t1 - t0):8.2f} ms, vectorised {1e3 * (t2 - t1):6.3f} ms")
```

**`zero_state`.** $\ket{0\cdots0}$ is the first standard basis vector: all zeros except a 1 at index 0. `dtype=complex` matters: assigning a complex amplitude into a real array would silently drop the imaginary part.

**`apply_1q`, the core idea.** Qubit `q` is bit `n-1-q` of the index, so `bit = 1 << (n - 1 - q)`. A single-qubit gate acts on the pairs of indices `(i, j = i | bit)` that differ only in that bit: amplitude `i` has the qubit in $\ket0$, amplitude `j` has it in $\ket1$, and the other qubits are identical. For each such pair the new amplitudes are the $2\times2$ matrix applied to $(a_0, a_1)$. Skipping indices with the bit already set (`if i & bit: continue`) visits each pair exactly once; there are $2^{n-1}$ pairs. We write into a copy, `out`, so we never read an amplitude we have already overwritten. The cost is $O(2^n)$ per gate, compared with $O(4^n)$ for multiplying by a full $2^n\times2^n$ matrix.

**`apply_1q_fast`.** The same operation without a Python loop. Reshaping the vector to shape `(2**q, 2, 2**(n-q-1))` puts qubit `q`'s value on the middle axis (all more-significant qubits are folded into the first axis, all less-significant ones into the last). `np.einsum("ab,ibj->iaj", U, t)` multiplies `U` into that middle axis for every `i` and `j` at once. This is the reshape trick that `qc.apply_gate` uses for gates on any number of qubits.

**`apply_cnot`.** CNOT flips the target when the control is 1, so it **swaps** the amplitudes of each pair of indices that have the control bit set and differ only in the target bit. The condition `(i & cb) and not (i & tb)` picks the half of each pair with target 0, so every swap happens once.

**`sample`.** As in the exercise, but `np.unique(..., return_counts=True)` does the counting in one vectorised call.

**GHZ.** $H$ on qubit 0 gives $\tfrac1{\sqrt2}(\ket{000}+\ket{100})$. CNOT(0→1) turns $\ket{100}$ into $\ket{110}$; CNOT(1→2) turns it into $\ket{111}$. The printed vector has $0.7071$ at indices 0 and 7, and the samples are only `000` and `111`, about 500 each.

**The comparison test.** Two hundred random circuits of 25 gates on 1–5 qubits, built twice: once with our functions and once with `qc.Circuit`. `np.allclose` checks every amplitude. Alternating between `apply_1q` and `apply_1q_fast` (`trial % 2`) tests both versions against the reference. A test of this kind is how you validate any simulator, including the JavaScript one behind this site's composer, which is checked against `qc.py` and Qiskit on random circuits.

**Timing.** The loop version takes about $2^{n-1}$ Python iterations, roughly a second at $n = 20$; the vectorised version is 100 to 1000 times faster because the loop runs in compiled code. Both scale as $2^n$: each extra qubit doubles the time and the memory. That doubling is the exponential wall of challenge question 1.
:::

## The research frontier

- **Quantum advantage that is useful.** Random-circuit sampling and boson sampling demonstrated computations that are hard for classical computers, but they solve no practical problem, and improved classical simulations (tensor networks) keep narrowing the gap. Finding a *useful* task with a provable, verifiable advantage on near-term hardware is open. Verifiable approaches include certified randomness and "peaked" circuits.
- **Where is the first practical advantage?** Resource estimates (Module 30) point to chemistry and materials problems, such as catalysts, nitrogen fixation, battery materials and strongly correlated systems, as the most likely first applications of fault-tolerant machines. They need on the order of $10^6$ physical qubits, so sharper algorithms and estimates are an active area.
- **Dequantization.** Several quantum machine-learning speed-ups disappeared once classical algorithms with comparable access to the data were found (Tang 2019 and successors). Which advantages survive is an active question (Module 28).

**Read next.** Nielsen and Chuang, *Quantum Computation and Quantum Information* (Chapter 1). Preskill, "Quantum computing in the NISQ era and beyond", *Quantum* 2 (2018). Aaronson, *Quantum Computing Since Democritus* (Chapters 9–10). Feynman, "Simulating physics with computers", *Int. J. Theor. Phys.* 21 (1982).

## Five books, one chapter

:::merge
all: Quantum computing is linear algebra plus measurement. Its power is interference, not parallel reading.
wong | begins with ordinary bits and needs only trigonometry: the gentlest door into the field.
gentle | starts from polarised photons (section 1.8 here), so the first qubit is something you can see.
nc | gives the grand tour: history, bits, algorithms and experiments in one long first chapter.
hidary | puts the history of the machines beside the history of the ideas.
differ: Nielsen and Chuang assume that you'll read on for months. Wong and Rieffel–Polak make sure that you can. If mathematics worries you, read Wong's first three chapters beside Modules 1 to 4.
:::

**Further reading on this topic**

:::books
mermin | Chapter 1 | Classical bits written as vectors, with humour
bernhardt | the whole book | A short introduction that needs only school mathematics
:::
