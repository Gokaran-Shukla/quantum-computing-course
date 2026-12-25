---
title: "Other Ways to Compute: Measurement, Anyons and Slow Change"
part: Part VIII · The Complete Picture
focus: ★★ In depth
time: 10 h
summary: The circuit isn't the only way. One-way computing, which only measures a prepared entangled state; adiabatic computing as a full equal of circuits; anyons, whose braiding computes and protects at the same time; light that computes without interaction; and why all these models have the same power. Project - find braids of Fibonacci anyons that make a quantum gate
tag: Four machines that look nothing like a circuit, and why they can all do the same.
first: 1,2,3
---

Up to now, a quantum program was a sequence of gates. Here are machines without gates: one only measures, one changes a magnetic field slowly, one ties knots. They all solve the same problems with comparable effort. But each suggests different hardware, and each explains a different part of why quantum computing works.

:::start
plain: You can write the same music for piano, for choir or for a street organ. The melody stays the same, but each instrument suggests something else. This module plays quantum computing on four instruments.
can: teleport a gate through a cluster state
can: explain adiabatic computing and its gap
can: say what an anyon is and why braiding protects
words: cluster state, graph state, measurement-based computation, feedforward, adiabatic computation, spectral gap, anyon, braiding, topological qubit, boson sampling
:::

## 37.1 Computing by measuring

**The idea** (Raussendorf and Briegel, 2001). First prepare a large entangled state that has nothing to do with the problem: qubits in $\ket+$, with a CZ on each link of a grid. This **cluster state** is the raw material. The whole program consists of **single-qubit measurements** on it. Each measured qubit is used up, so it's also called the *one-way computer*.

**How can a measurement compute?** Take one link. Qubit 1 holds $\ket\psi$, qubit 2 is $\ket+$. Apply CZ, then measure qubit 1 in the basis $\{\ket0\pm e^{i\theta}\ket1\}/\sqrt2$, with result $s$. Afterwards qubit 2 is in the state

$$X^s\,H\,P(-\theta)\ket\psi ,\qquad P(-\theta) = \begin{pmatrix}1&0\\0&e^{-i\theta}\end{pmatrix}.$$

So the information has moved on, *and* a gate has been applied, whose angle was chosen by the measurement. Three links in a row give any single-qubit gate.

**The result $s$ is random.** It leaves an unwanted $X$. But you know $s$, so you can adapt the angle of the *next* measurement: $\theta\to(-1)^s\theta$. This **feedforward** makes a deterministic computation out of random events. It also fixes the order of time: independent measurements can all be made at once, dependent ones can't.

```python
import numpy as np
from qc import H, X, P, CZ, kron, ket, apply_gate, equal_up_to_phase

def one_way_step(psi, theta, s):
    """Entangle with a fresh |+>, measure the old qubit at angle theta, get result s."""
    both = apply_gate(kron(psi, ket("+")), CZ, [0, 1]).reshape(2, 2)
    b = np.array([1, (-1) ** s * np.exp(1j * theta)]) / np.sqrt(2)
    new = b.conj() @ both
    return new / np.linalg.norm(new)

psi = np.array([0.6, 0.8j])
for s in (0, 1):
    want = (X if s else np.eye(2)) @ H @ P(-0.9) @ psi
    print(f"result {s}: as predicted? {equal_up_to_phase(one_way_step(psi, 0.9, s), want)}")
```

:::quiz single
In a one-way computer, where is the program?
- [ ] In the cluster state
- [x] In the angles and the order of the measurements
- [ ] In the CZ gates
- [ ] In the random results
> The cluster is the same for all programs of a given size. What you calculate is decided only by how you measure.
:::

:::exercise A deterministic rotation from random results
Write `rotate(psi, a, b, rng)`: with two steps of the one-way computer apply $H\,P(b)\,H\,P(a)$ to $\ket\psi$, whatever the random results are. In each step the result $s$ is drawn with the right probability (it's always ½). Correct the angle of the second step, and the left-over Paulis at the end.
:::hint Hint
After step 1 the state is $X^{s_1}HP(a)\ket\psi$ if you measured at $\theta = -a$. Use $P(b)X = e^{ib}XP(-b)$, and $HX = ZH$. So measure step 2 at $\theta = -(-1)^{s_1}b$, and at the end undo $X^{s_2}Z^{s_1}$.
:::

```python starter
import numpy as np
from qc import H, X, Z, CZ, kron, ket, apply_gate

def step(psi, theta, s):
    both = apply_gate(kron(psi, ket("+")), CZ, [0, 1]).reshape(2, 2)
    b = np.array([1, (-1) ** s * np.exp(1j * theta)]) / np.sqrt(2)
    new = b.conj() @ both
    return new / np.linalg.norm(new)

def rotate(psi, a, b, rng):
    s1, s2 = rng.integers(0, 2, 2)
    return step(step(psi, -a, s1), -b, s2)
```

```python solution
import numpy as np
from qc import H, X, Z, CZ, kron, ket, apply_gate

def step(psi, theta, s):
    both = apply_gate(kron(psi, ket("+")), CZ, [0, 1]).reshape(2, 2)
    b = np.array([1, (-1) ** s * np.exp(1j * theta)]) / np.sqrt(2)
    new = b.conj() @ both
    return new / np.linalg.norm(new)

def rotate(psi, a, b, rng):
    s1, s2 = rng.integers(0, 2, 2)
    out = step(psi, -a, s1)
    out = step(out, -(-1) ** s1 * b, s2)
    if s2:
        out = X @ out
    if s1:
        out = Z @ out
    return out
```

```python tests
import numpy as np
from qc import H, P, equal_up_to_phase
rng = np.random.default_rng(0)
psi = np.array([0.6, 0.8 * np.exp(0.4j)])
want = H @ P(1.1) @ H @ P(0.7) @ psi
check(all(equal_up_to_phase(rotate(psi, 0.7, 1.1, rng), want) for _ in range(40)), "the same gate in all 40 runs, whatever the results")
check(equal_up_to_phase(rotate(psi, 0, 0, rng), psi), "with angles 0 the state only travels")
```

**Line by line.** The $X^{s_1}$ from step 1 would reverse the sign of the second rotation, so we reverse it in advance. Behind the second $H$ it has turned into a $Z$. Both corrections at the end needn't be real gates: it's enough to re-interpret the final measurement results.
:::

## 37.2 Computing by slow change

**The adiabatic theorem** says: a system in its ground state stays in the ground state if the Hamiltonian changes slowly enough. So begin with a Hamiltonian whose ground state is trivial, and end with one whose ground state is the answer:

$$H(s) = (1-s)H_{\text{start}}+s\,H_{\text{end}},\qquad s = t/T .$$

How slow is slow? It depends on the **gap** $\Delta$ between the ground state and the next level at its narrowest place: roughly $T\sim1/\Delta_{\min}^2$. If the gap closes exponentially with the size of the problem, the time explodes.

You know this from Module 27 as a method for optimisation. Here the point is another one: with general Hamiltonians, adiabatic computing is **exactly as powerful as circuits** (Aharonov and others, 2004). The proof is beautiful. For a circuit $U_m\cdots U_1$, build a Hamiltonian whose ground state is the *whole history* of the computation,

$$\ket\eta = \frac1{\sqrt{m+1}}\sum_{t=0}^m U_t\cdots U_1\ket{0\dots0}\otimes\ket t_{\text{clock}} .$$

Its gap shrinks only like $1/m^2$, so the time is polynomial. Feynman had the clock idea, and Kitaev used the same Hamiltonian to show that finding ground-state energies is hard even for quantum computers (Module 33).

:::quiz single
An annealing machine with only $ZZ$ couplings and an $X$ field solves an optimisation problem. Does the theorem above say that it's as powerful as a circuit computer?
- [ ] Yes, all adiabatic machines are
- [x] No: the theorem needs more general Hamiltonians. This restricted ("stoquastic") type is believed to be weaker
- [ ] Yes, if it's cold enough
- [ ] Only for more than 5000 qubits
> For these Hamiltonians there's no sign problem, and classical Monte Carlo methods often work well. That's a sign of less quantum power.
:::

:::exercise The smallest gap
For Grover's problem let $H(s) = (1-s)(I-\ketbra ss)+s(I-\ketbra ww)$ with the uniform superposition $\ket s$ over $N$ items and the marked item $\ket w$. Write `min_gap(N)`: the smallest difference between the two lowest eigenvalues for $s$ on a grid from 0 to 1 with 401 points. All happens in the plane spanned by $\ket w$ and $\ket s$, so a $2\times2$ matrix is enough.
:::hint Hint
In that plane use $\ket w = (1,0)$ and $\ket s = (1/\sqrt N, \sqrt{1-1/N})$.
:::

```python starter
import numpy as np

def min_gap(N):
    return 1.0
```

```python solution
import numpy as np

def min_gap(N):
    w = np.array([1.0, 0.0])
    s = np.array([1 / np.sqrt(N), np.sqrt(1 - 1 / N)])
    I = np.eye(2)
    gaps = []
    for x in np.linspace(0, 1, 401):
        H = (1 - x) * (I - np.outer(s, s)) + x * (I - np.outer(w, w))
        e = np.linalg.eigvalsh(H)
        gaps.append(e[1] - e[0])
    return min(gaps)
```

```python tests
import numpy as np
check_close(min_gap(4), 0.5, "N = 4: gap 1/2")
check_close([min_gap(N) for N in (100, 10 ** 4, 10 ** 6)], [0.1, 0.01, 0.001], "in general 1/sqrt(N)", tol=1e-9)
```

**Line by line.** The narrowest point is at $s = \tfrac12$, with the gap $1/\sqrt N$. At constant speed you'd need $T\sim1/\Delta^2 = N$: no gain at all! If you hurry where the gap is wide and are careful only in the middle, you get $T\sim\sqrt N$, Grover's result (Roland and Cerf, 2002).
:::

## 37.3 Computing with knots

In our three-dimensional world, if you exchange two identical particles twice, you've done nothing: the path can be pulled tight. In **two** dimensions it can't. The two world lines wind round each other like strands of a braid. Particles in two dimensions may therefore be neither bosons nor fermions, but **anyons**.

For *non-Abelian* anyons the state doesn't only get a phase, it's **rotated** in a space that belongs to all of them together. This space is the quantum memory, and braiding is the gate. Two advantages come with it:

- **Memory without a place.** The information is in none of the particles, only in how pairs of them would combine. Local noise can't read it or change it.
- **Gates without precision.** A braid is right or wrong. A small shake of the path doesn't change it.

**Fibonacci anyons** are the simplest universal kind. Two of them can combine to "nothing" or to one anyon: $\tau\times\tau = 1+\tau$. The number of states of $n$ anyons follows the Fibonacci sequence and grows like $\varphi^n$, with the golden ratio $\varphi = 1.618$. Each anyon thus carries $\log_2\varphi\approx0.69$ qubits.

**Majorana zero modes**, which are searched for in superconducting wires and in the fractional quantum Hall state at filling 5/2, are simpler: they give only Clifford gates by braiding, so they need magic states in addition. After several withdrawn or disputed claims, reports of topological qubits deserve a careful look at the raw data. On the other hand, in 2023 and 2024 non-Abelian anyons were *simulated* on superconducting and trapped-ion processors as excitations of prepared states, and braided there.

:::quiz single
Three Fibonacci anyons whose total charge is $\tau$ have how many states?
- [ ] 1
- [x] 2: a qubit
- [ ] 3
- [ ] 8
> The first two give 1 or $\tau$. In both cases the third can complete it to a total of $\tau$. So there are two ways: one qubit in three anyons.
:::

## 37.4 Computing with light

Photons hardly notice each other. Two-photon gates are therefore difficult. But there's a remarkable way out.

**The Hong–Ou–Mandel effect.** Two *identical* photons that arrive together at a half-silvered mirror from different sides always leave it on the **same** side. The two ways of ending on different sides (both reflected, both transmitted) have opposite amplitudes and cancel. So photons do influence each other, by interference, without any force.

- **Knill, Laflamme and Milburn (2001)** showed that beam splitters, single photons and *detectors* suffice for universal computing. Gates succeed only with some probability, and the detector says when. Together with the one-way computer of section 37.1, this is the plan of today's photonic companies.
- **Boson sampling** (Aaronson and Arkhipov, 2011) leaves even the gates out: send photons through a big network of beam splitters and note where they arrive. The probabilities are given by **permanents** of matrices, which are extremely hard to calculate. The machine isn't universal, but probably can't be imitated.

$$p = |\mathrm{per}(A)|^2,\qquad \mathrm{per}(A) = \sum_{\sigma}\prod_iA_{i,\sigma(i)} .$$

It's the determinant without the minus signs. For fermions one gets the determinant, which is easy: non-interacting electrons can be simulated efficiently (Module 29), non-interacting photons presumably can't.

:::exercise Permanents and the mirror
Write `permanent(A)` by the definition. Then `coincidence(U)`: for a $2\times2$ unitary beam splitter with one photon in each input, the probability that one photon leaves at each output.

```python starter
import numpy as np

def permanent(A):
    return np.linalg.det(A)

def coincidence(U):
    return abs(permanent(U)) ** 2
```

```python solution
import numpy as np
from itertools import permutations

def permanent(A):
    n = len(A)
    return sum(np.prod([A[i][s[i]] for i in range(n)]) for s in permutations(range(n)))

def coincidence(U):
    return abs(permanent(U)) ** 2
```

```python tests
import numpy as np
check_close(permanent(np.ones((4, 4))), 24, "the permanent of a matrix of ones is n!")
half = np.array([[1, 1j], [1j, 1]]) / np.sqrt(2)
check_close(coincidence(half), 0, "a half-silvered mirror: never one on each side")
check_close(coincidence(np.eye(2)), 1, "no mirror: always")
th = 0.3; bs = np.array([[np.cos(th), 1j * np.sin(th)], [1j * np.sin(th), np.cos(th)]])
check_close(coincidence(bs), np.cos(2 * th) ** 2, "any other mirror: cos^2(2 theta)")
```

**Line by line.** For the half-silvered mirror, $\mathrm{per} = \tfrac12(1\cdot1+i\cdot i) = 0$. With the determinant you get $\tfrac12(1-i\cdot i) = 1$: two *electrons* would always leave on different sides, as the Pauli principle demands. The sum has $n!$ terms. Better formulas exist, but all need a time that's exponential in $n$.
:::

## 37.5 Why it all comes to the same thing

Any of these models can imitate any other with at most polynomial extra effort:

| Model | Resource | How a circuit is translated into it |
|---|---|---|
| Circuit | gates | – |
| One-way | cluster state + measurements | each gate becomes a pattern of measurements |
| Adiabatic | slow Hamiltonian | the history state |
| Topological | anyons + braiding | Solovay–Kitaev with braids |
| Quantum walk | graph | wires and scattering centres (Childs, 2009) |
| Linear optics | photons + detectors | KLM, or fusion of small clusters |

So the class BQP is a property of nature and not of a certain construction, just as every classical computer computes the same as Turing's machine. The practical differences remain: error thresholds, speed, and what a laboratory can build.

:::quiz single
Which of these is probably **not** universal for quantum computing?
- [ ] One-way computing on a square cluster state
- [ ] Braiding Fibonacci anyons
- [x] Boson sampling
- [ ] Adiabatic computing with general local Hamiltonians
> Without feedforward and detectors in the middle, boson sampling can't carry out arbitrary programs. It seems hard to imitate nevertheless: hardness and universality are two different things.
:::

## This module on one page

- Cluster state + adaptive measurements = universal computing.
- Adiabatic: time about $1/\text{gap}^2$. With general Hamiltonians it's universal.
- Non-Abelian anyons: information in the braid, protected against local noise.
- Photons interfere, and permanents are hard.
- All reasonable models have the same power, up to polynomial factors.

**Common mistakes**

| Mistake | Better |
|---|---|
| "The random results make one-way computing random" | feedforward corrects them |
| "Annealers are universal quantum computers" | the restricted ones on the market aren't believed to be |
| "Topological qubits have no errors" | the rate falls exponentially with distance and temperature, but isn't zero |

## Challenge questions

1. A cluster state on a line, measured qubit by qubit, can be simulated classically with little effort. One on a square grid probably can't. Why?

:::answer Answer
On a line, every cut separates the qubits into two halves connected by a single CZ, so the Schmidt rank is at most 2. A state with bounded Schmidt rank is a matrix product state with small matrices, and measuring it is easy (Module 31). On an $L\times L$ grid a cut goes through $L$ links, and the rank can be $2^L$. A line is enough for one logical qubit; two dimensions are needed for many qubits that interact.
:::

2. Show that the exchange matrices of Abelian anyons can't be used for computing.

:::answer Answer
Each exchange multiplies the state by a phase $e^{i\theta}$. Phases commute, and an overall phase isn't observable. Whatever braid you make, the state only gets a global phase, so no two different computations could be distinguished. For gates you need a space with at least two states and exchange matrices that *don't* commute: non-Abelian anyons.
:::

## Plan your project: compile a gate into a braid

**The brief.** Three Fibonacci anyons form a qubit. Exchanging anyons 1 and 2, or 2 and 3, applies two fixed matrices. Check that they fulfil the braid relation. Then search all short braids for the best approximation of an $X$ gate, and extend the search to length 16 by "meeting in the middle". How does the error fall with the length?

**Plan before you code.**

- The matrix $F$ changes between "combine 1 and 2 first" and "combine 2 and 3 first". How do you get the second exchange from the first?
- How do you compare two gates if a global phase doesn't matter?
- There are $4\cdot3^{L-1}$ braids of length $L$ without immediate cancellation. How can you search $L = 16$ with only 8748 matrices?

**Milestones.** $F$ and $R$ → Yang–Baxter test → list of braids → best one up to 8 → products of two halves.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

phi = (1 + np.sqrt(5)) / 2
F = np.array([[1 / phi, 1 / np.sqrt(phi)], [1 / np.sqrt(phi), -1 / phi]])
R = np.diag([np.exp(-4j * np.pi / 5), np.exp(3j * np.pi / 5)])
s1, s2 = R, F @ R @ F                                # exchange anyons 1,2 and anyons 2,3
print("Yang-Baxter equation holds:", np.allclose(s1 @ s2 @ s1, s2 @ s1 @ s2))

GEN = {"a": s1, "A": s1.conj().T, "b": s2, "B": s2.conj().T}
INV = {"a": "A", "A": "a", "b": "B", "B": "b"}

def distance(U, V):
    """Operator-norm distance up to a global phase (for 2x2 unitaries)."""
    t = min(1.0, abs(np.trace(U.conj().T @ V)) / 2)
    return np.sqrt(2 - 2 * t)

def braids(length):
    """All products of the given length without a move followed by its inverse, up to a phase."""
    level = {"": np.eye(2, dtype=complex)}
    for _ in range(length):
        level = {w + g: GEN[g] @ U for w, U in level.items() for g in GEN if not w or w[-1] != INV[g]}
    return level

target = np.array([[0, 1], [1, 0]], dtype=complex)   # an X gate
print("length   braids   best distance to X   braid")
half = {}
for L in (2, 4, 6, 8):
    level = braids(L)
    half[L] = level
    w, U = min(level.items(), key=lambda kv: distance(kv[1], target))
    print(f"{L:4d}   {len(level):7d}   {distance(U, target):14.4f}       {w}")

# meet in the middle: a braid of length 16 = second half * first half
words = list(half[8])
M = np.array([half[8][w] for w in words])
wanted = M.conj().transpose(0, 2, 1) @ target        # what the first half would have to be
best = (9.0, None)
flat = M.reshape(len(M), 4)
for i in range(0, len(M), 500):
    overlap = np.abs(wanted[i:i + 500].reshape(-1, 4).conj() @ flat.T) / 2
    k = np.unravel_index(np.argmax(overlap), overlap.shape)
    d = np.sqrt(max(0, 2 - 2 * overlap[k]))
    if d < best[0]:
        best = (d, words[k[1]] + words[i + k[0]])
U = np.eye(2)
for g in best[1]:
    U = GEN[g] @ U
print(f"  16   {len(M) ** 2:7.0e}   {distance(U, target):14.4f}       {best[1]}")
print(np.round(U / (U[0, 1] / abs(U[0, 1])), 3))
```

Output:

```text
Yang-Baxter equation holds: True
length   braids   best distance to X   braid
   2        12           0.3894       bb
   4       108           0.3894       abba
   6       972           0.2614       bbAbAb
   8      8748           0.1297       BaaaBBBB
  16     8e+07           0.0682       BaaBaaBaBBaabAbA
[[ 0.004-0.007j  1.   -0.j   ]
 [ 0.991-0.135j -0.005-0.006j]]
```

**Line by line.**

- `F` and `R` are the data of the Fibonacci theory. They follow from the fusion rule by consistency equations; the golden ratio is in $F$.
- `s2 = F R F`: change the basis, exchange, change back ($F$ is its own inverse).
- The Yang–Baxter equation says that two ways of drawing the same braid give the same matrix. It would fail for wrong angles.
- `distance` ignores the global phase by taking the absolute value of the trace. For $2\times2$ unitaries this formula is exact.
- `braids` extends every word by one move and leaves out those that undo the previous one. Capital letters stand for the opposite direction.
- In the second part we look for $V_2V_1\approx X$, so $V_2\approx XV_1^\dagger$, up to the order of the factors: `wanted` lists what's needed for each second half, and the matrix product compares it with all first halves at once. With 8748 matrices we cover 77 million braids.
- The best braid of 16 moves misses $X$ by 0.07. Each further digit of accuracy costs a constant number of moves, as the Solovay–Kitaev theorem promises.

**Extensions.** Take the Hadamard gate as the target. Plot the error against the length up to 16, and estimate how long a braid must be for $10^{-4}$. Read about "weaving", where only one anyon moves.
:::

## The research frontier

- **Fusion-based computing** joins the ideas of 37.1 and 37.4: small photonic clusters are connected by measurements that may fail, and error correction is built in from the beginning.
- **Majorana qubits.** Whether the experiments show topological states or ordinary ones that look alike is debated. The decisive test is a braiding (or equivalent) experiment with the expected non-Abelian result.
- **Floquet codes** (Hastings and Haah, 2021) create a topological memory by a periodic sequence of simple two-qubit measurements: a model between codes and one-way computing.
- **Measurement-based preparation** with feedforward creates long-range entangled states in constant depth, which no circuit without measurements could do.

**Read next.** Briegel, Browne, Dür, Raussendorf and Van den Nest, "Measurement-based quantum computation", *Nature Physics* 5 (2009). Nayak and others, "Non-Abelian anyons and topological quantum computation", *Rev. Mod. Phys.* 80 (2008).

## Five books, one chapter

:::merge
all: The circuit is one language among several. What can be computed efficiently doesn't depend on the language.
gentle | is the best starting point: its last chapter compares cluster states, adiabatic computing, holonomic and topological methods.
hidary | describes photonic and topological machines from the side of hardware.
survey | treats the adiabatic algorithm as a building block with precise costs.
nc | was written before most of these models, but contains the physics of optical and other implementations.
differ: In 2011 the alternatives stood in a chapter "further topics". Since then, two of them (photonic one-way computing and annealing) have become industries. If you read an older book, don't take the short space given to them as a judgement.
:::

**Further reading on this topic**

:::books
preskill | Chapter 9 | Topological quantum computation: an excellent introduction to anyons
aaronson | Chapters on quantum computing | Why so different models have equal power
:::
