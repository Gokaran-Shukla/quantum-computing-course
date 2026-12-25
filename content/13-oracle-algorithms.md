---
title: "Oracles and Query Algorithms: Deutsch–Jozsa, Bernstein–Vazirani and Simon"
part: Part III · Quantum Algorithms
focus: ★★★ Core
time: 8 h
summary: The first quantum speed-ups, in their cleanest setting. The query model and its oracles; phase kickback as the universal trick; Deutsch's algorithm (one query instead of two); Deutsch–Jozsa (constant versus balanced, deterministically, with one query) and an honest look at randomised classical algorithms; Bernstein–Vazirani (a hidden string from one query); Simon's algorithm, the first exponential separation, with its sampling step and linear algebra over GF(2); and the hidden subgroup framework that leads to Shor's algorithm. Project - Simon's algorithm end to end with random oracles, compared against the classical collision search.
tag: The first algorithms that beat every classical one, and the trick that they share.
first: 1,2,3,4
---

How do you prove that a quantum computer is faster? For real problems like factoring, nobody can prove that classical algorithms are slow. But in the **query model**, where an algorithm learns about a function only by calling it, quantum advantages can be **proven**. These oracle problems are artificial, but they introduced every key idea: superposition of inputs, phase kickback, interference through Hadamards, and extracting global properties of functions. Simon's algorithm directly inspired Shor's.

:::start
plain: You have a sealed box that answers questions about a function. How many questions do you need? By asking in superposition and letting the answers interfere, you sometimes need one instead of thousands.
can: use phase kickback
can: solve the problems of Deutsch–Jozsa, Bernstein–Vazirani and Simon
can: say when a query speed-up is a real one
words: oracle, query complexity, phase kickback, Hadamard transform, promise problem, hidden subgroup problem, interference
:::

## 13.1 The query model

A function $f:\{0,1\}^n\to\{0,1\}^m$ is hidden in a black box. A classical algorithm submits inputs $x$ and receives $f(x)$; its cost is the number of **queries**. A quantum algorithm may query in superposition through the **bit oracle** $U_f\ket x\ket y = \ket x\ket{y\oplus f(x)}$ (Module 08). For one-bit outputs, preparing the output qubit in $\ket-$ turns it into a **phase oracle**:

$$U_f\ket x\ket- = (-1)^{f(x)}\ket x\ket-, \qquad O_f\ket x = (-1)^{f(x)}\ket x .$$

The function's value is **kicked back** into the phase of the input register. Then Hadamards make the phases of different inputs **interfere**, and the interference pattern encodes global properties of $f$.

## 13.2 Deutsch's algorithm

**Problem.** $f:\{0,1\}\to\{0,1\}$. Is $f$ constant ($f(0) = f(1)$) or balanced ($f(0)\ne f(1)$)? Classically you need to evaluate both $f(0)$ and $f(1)$: **two queries**.

**Quantum, one query:**

$$\ket0\xrightarrow{H}\frac{\ket0+\ket1}{\sqrt2}\xrightarrow{O_f}\frac{(-1)^{f(0)}\ket0 + (-1)^{f(1)}\ket1}{\sqrt2} = \pm\begin{cases}\ket+ & f\text{ constant}\\ \ket- & f\text{ balanced}\end{cases}\xrightarrow{H}\pm\begin{cases}\ket0\\ \ket1.\end{cases}$$

The answer, $f(0)\oplus f(1)$, is a property of **both** values, obtained from one evaluation in superposition. Here it is with the balanced function $f(x) = x$, whose bit oracle is a CNOT:

:::composer n=2 panels=state,probs panel=probs
x q[1];
h q[0];
h q[1];
barrier q;
cx q[0],q[1];
barrier q;
h q[0];
:::

Qubit 0 ends in $\ket1$: balanced. Delete the CNOT (making $f\equiv0$) and it ends in $\ket0$.

:::quiz single
In Deutsch's algorithm, what is measured on the first qubit if $f(0) = f(1) = 1$?
- [x] 0
- [ ] 1
- [ ] 0 or 1 with equal probability
- [ ] It depends on the ancilla
> Both inputs get the phase $-1$, which is a global phase: the state is $-\ket+$, and $H$ gives $-\ket0$. Constant functions give 0, balanced give 1.
:::

## 13.3 Deutsch–Jozsa

**Problem.** $f:\{0,1\}^n\to\{0,1\}$ is promised to be either **constant** or **balanced** (0 on exactly half of the inputs). Decide which.

**Algorithm.** Apply $H^{\otimes n}$ to $\ket{0^n}$, the phase oracle, and $H^{\otimes n}$ again, then measure. Using $H^{\otimes n}\ket x = 2^{-n/2}\sum_y(-1)^{x\cdot y}\ket y$ (Module 03):

$$\ket{0^n}\to\frac1{\sqrt{2^n}}\sum_x\ket x\to\frac1{\sqrt{2^n}}\sum_x(-1)^{f(x)}\ket x\to\sum_y\Big[\frac{1}{2^n}\sum_x(-1)^{f(x)+x\cdot y}\Big]\ket y .$$

The amplitude of $\ket{0^n}$ is $\frac1{2^n}\sum_x(-1)^{f(x)}$: it is $\pm1$ if $f$ is constant, and exactly **0** if $f$ is balanced. So **measure: all zeros means constant, anything else means balanced**, with certainty, after **one** query.

A deterministic classical algorithm may need $2^{n-1}+1$ queries in the worst case (it could see the same value $2^{n-1}$ times by bad luck). **But be honest:** a *randomised* classical algorithm that queries $k$ random inputs and answers "constant" if they all agree errs with probability at most $2^{1-k}$, so ten queries give 99.9 % confidence. Deutsch–Jozsa separates quantum from deterministic classical computation, not from randomised computation. Simon's problem does better.

:::widget oraclelab
:::

:::exercise Deutsch–Jozsa with a state-vector simulator
Write `deutsch_jozsa(f, n)` that simulates the algorithm: build the uniform superposition, apply the phase oracle $(-1)^{f(x)}$, apply $H^{\otimes n}$ (use `qc.apply` on each qubit), and return `"constant"` if the probability of $\ket{0^n}$ is above $\tfrac12$, otherwise `"balanced"`. Call `f` exactly $2^n$ times when building the oracle (that is the *classical description* of the black box, not the number of quantum queries).

```python starter
import numpy as np
from qc import H, apply

def deutsch_jozsa(f, n):
    return "constant"
```

```python solution
import numpy as np
from qc import H, apply

def deutsch_jozsa(f, n):
    N = 2 ** n
    psi = np.ones(N, dtype=complex) / np.sqrt(N)                   # H^n |0...0>
    psi = psi * np.array([(-1) ** f(x) for x in range(N)])         # one phase-oracle query
    for q in range(n):
        psi = apply(psi, H, q)                                     # H^n again
    return "constant" if abs(psi[0]) ** 2 > 0.5 else "balanced"
```

```python tests
import numpy as np
check(deutsch_jozsa(lambda x: 0, 4) == "constant", "f = 0 is constant")
check(deutsch_jozsa(lambda x: 1, 5) == "constant", "f = 1 is constant")
check(deutsch_jozsa(lambda x: x & 1, 4) == "balanced", "the lowest bit is balanced")
check(deutsch_jozsa(lambda x: bin(x).count("1") % 2, 6) == "balanced", "parity is balanced")
rng = np.random.default_rng(0)
for _ in range(5):
    vals = np.array([0] * 16 + [1] * 16); rng.shuffle(vals)
    check(deutsch_jozsa(lambda x: int(vals[x]), 5) == "balanced", "a random balanced function on 5 bits")
```

**Line by line.** The phase oracle multiplies amplitude $x$ by $(-1)^{f(x)}$; with a real quantum oracle this is one query on all inputs at once. After $H^{\otimes n}$, the amplitude of index 0 is the average of the signs, $\pm1$ or 0, so a threshold of $\tfrac12$ separates the cases with no error. Our classical simulation evaluates $f$ on all $2^n$ inputs to *build* the oracle; that cost is exactly what a quantum computer avoids, and exactly why simulating it classically is exponential.
:::

## 13.4 Bernstein–Vazirani

**Problem.** $f(x) = s\cdot x \bmod 2$ for a hidden string $s\in\{0,1\}^n$. Find $s$.

Classically each query reveals one bit of information about $s$ (query $e_i$ to read $s_i$), so you need $n$ queries. Quantumly, the same circuit as Deutsch–Jozsa gives

$$\frac{1}{2^n}\sum_x(-1)^{s\cdot x + x\cdot y} = \begin{cases}1 & y = s\\ 0&\text{otherwise,}\end{cases}$$

so the measurement returns $s$ with certainty after **one** query: $n$ versus 1. With a bit oracle, $f(x) = s\cdot x$ is just a CNOT from each qubit $i$ with $s_i = 1$ to the ancilla.

:::challenge Bernstein–Vazirani for s = 110
target: state:|1100>-|1101>
gates: h,x,cx
max: 10
n: 4

Qubits 0–2 are the input register and qubit 3 is the ancilla. Build the whole algorithm, including the oracle for $f(x) = s\cdot x$ with $s = 110$, so that the input register ends in $\ket{110}$ and the ancilla in $\ket-$.

```qasm solution
x q[3];
h q[0];
h q[1];
h q[2];
h q[3];
cx q[0],q[3];
cx q[1],q[3];
h q[0];
h q[1];
h q[2];
```
$X$ then $H$ prepares the ancilla in $\ket-$. The oracle for $s = 110$ is a CNOT from qubit 0 and one from qubit 1 into the ancilla: it computes $x_0\oplus x_1 = s\cdot x$. With the ancilla in $\ket-$, each CNOT kicks the phase $(-1)^{x_i}$ back to its control, so the input register becomes $\ket-\ket-\ket+$, and the final Hadamards read it out as $\ket{110}$. Seen this way, BV is "phase kickback onto exactly the qubits where $s_i = 1$".
:::

:::challenge A parity phase oracle without an ancilla
target: qasm:qreg q[3]; z q[0]; z q[2];
gates: z,cz,cx,h
max: 2
n: 3

Build the phase oracle $O_f\ket x = (-1)^{x_0\oplus x_2}\ket x$ directly, with no ancilla.

```qasm solution
z q[0];
z q[2];
```
$(-1)^{x_0\oplus x_2} = (-1)^{x_0}(-1)^{x_2}$, and $Z$ on qubit $i$ multiplies by $(-1)^{x_i}$. A linear (parity) phase oracle is just a product of $Z$ gates. Quadratic phases like $(-1)^{x_0x_1}$ need CZ gates, and cubic ones need CCZ, which is where the non-Clifford cost enters.
:::

:::exercise Bernstein–Vazirani
Write `bernstein_vazirani(f, n)` that runs the one-query algorithm in simulation and returns $s$ as an integer.

```python starter
def bernstein_vazirani(f, n):
    return 0
```

```python solution
import numpy as np
from qc import H, apply

def bernstein_vazirani(f, n):
    N = 2 ** n
    psi = np.array([(-1) ** f(x) for x in range(N)], dtype=complex) / np.sqrt(N)
    for q in range(n):
        psi = apply(psi, H, q)
    return int(np.argmax(np.abs(psi)))
```

```python tests
import numpy as np
rng = np.random.default_rng(1)
for n in (1, 4, 8):
    s = int(rng.integers(2 ** n))
    f = lambda x, s=s: bin(x & s).count("1") % 2
    check(bernstein_vazirani(f, n) == s, f"n = {n}: recovers the hidden string s = {s:0{n}b}")
check(bernstein_vazirani(lambda x: 0, 5) == 0, "s = 0 (the constant function)")
```

**Line by line.** The phase vector $(-1)^{s\cdot x}$, divided by $\sqrt N$, is itself one column of $H^{\otimes n}$, namely $H^{\otimes n}\ket s$. Applying $H^{\otimes n}$ again gives exactly $\ket s$, so `argmax` reads it off. Since $s\cdot x$ is computed with bitwise AND, the bit ordering of $s$ and of the qubits agree automatically (qubit 0 is the most significant bit of the index).
:::

## 13.5 Simon's algorithm: an exponential separation

**Problem.** $f:\{0,1\}^n\to\{0,1\}^n$ is promised to satisfy $f(x) = f(y)\iff y\in\{x, x\oplus s\}$ for a hidden non-zero $s$: a 2-to-1 function whose collisions all differ by $s$. Find $s$.

**Classically**, you must find a collision $f(x) = f(y)$, and by the birthday bound that takes $\Theta(2^{n/2})$ queries even for randomised algorithms. This is an exponential lower bound.

**Quantumly**, each run of this circuit (with two $n$-qubit registers) gives a random $y$ with $y\cdot s = 0$:

1. $\ket{0^n}\ket{0^n}\xrightarrow{H^{\otimes n}\otimes I}\frac1{\sqrt{2^n}}\sum_x\ket x\ket0\xrightarrow{U_f}\frac1{\sqrt{2^n}}\sum_x\ket x\ket{f(x)}$.
2. (Measuring the second register, or just ignoring it, leaves $\tfrac1{\sqrt2}(\ket{x_0}+\ket{x_0\oplus s})$ for a random $x_0$.)
3. $H^{\otimes n}$ on the first register: the amplitude of $\ket y$ is proportional to $(-1)^{x_0\cdot y}\big(1 + (-1)^{s\cdot y}\big)$, which is zero unless $s\cdot y = 0$.
4. Measure: a uniformly random $y$ orthogonal to $s$ (mod 2).

After about $n$ runs (in expectation fewer than $n + 2$), the $y$'s span the $(n-1)$-dimensional space orthogonal to $s$, and **Gaussian elimination over GF(2)** finds $s$. That is $O(n)$ quantum queries against $\Theta(2^{n/2})$ classical: an exponential separation, even against randomised algorithms (Simon 1994). Shor read Simon's paper and generalised the idea from $\mathbb Z_2^n$ to $\mathbb Z_N$: the result was the factoring algorithm.

:::exercise Solve the linear system over GF(2)
Write `solve_simon(ys, n)` that takes a list of integers $y$ (each an $n$-bit string with $y\cdot s = 0$) spanning an $(n-1)$-dimensional space, and returns the unique non-zero $s$ with $y\cdot s = 0$ for all of them. Use Gaussian elimination with XOR, or (for small $n$) check all candidates, but the elimination is the real method: aim for it.

```python starter
def solve_simon(ys, n):
    return 1
```

```python solution
def solve_simon(ys, n):
    # reduce the rows to echelon form over GF(2), indexed by their leading bit
    pivots = {}                                    # leading bit position -> row
    for y in ys:
        for bit in reversed(range(n)):
            if not (y >> bit) & 1:
                continue
            if bit in pivots:
                y ^= pivots[bit]
            else:
                pivots[bit] = y
                break
    # back-substitute: make each pivot row the only row with its leading bit
    for bit in sorted(pivots):
        for other in pivots:
            if other != bit and (pivots[other] >> bit) & 1:
                pivots[other] ^= pivots[bit]
    free = [b for b in range(n) if b not in pivots]
    assert len(free) == 1, "the y's do not span an (n-1)-dimensional space yet"
    s = 1 << free[0]                               # set the free variable to 1
    for bit, row in pivots.items():
        if (row >> free[0]) & 1:                   # pivot variable = sum of free variables in its row
            s |= 1 << bit
    return s
```

```python tests
import itertools
dot = lambda a, b: bin(a & b).count("1") % 2
for n, s in [(3, 0b110), (5, 0b10011), (6, 0b000001), (8, 0b10110101)]:
    ys = [y for y in range(2 ** n) if dot(y, s) == 0]
    import random; random.seed(n); random.shuffle(ys)
    check(solve_simon(ys[: 3 * n], n) == s, f"n = {n}: recovers s = {s:0{n}b} from random orthogonal y's")
check(solve_simon([0b011, 0b101], 3) == 0b111, "a minimal spanning set: 011 and 101 are both orthogonal to s = 111")
```

**Line by line.**

- **Elimination.** Each $y$ is reduced against the existing pivot rows, from the highest bit down. If its leading 1 is already a pivot, XOR the pivot row in (row subtraction over GF(2)); if not, the reduced $y$ becomes a new pivot row for that bit. Dependent $y$'s reduce to 0 and are dropped.
- **Back-substitution** clears each pivot bit from all other rows, giving reduced row echelon form.
- With $n-1$ independent rows there is exactly one **free** bit. Setting it to 1 and each pivot variable to the free variable's coefficient in its row (each equation reads $s_{\text{pivot}}\oplus s_{\text{free}}\cdot\text{coef} = 0$) gives the unique non-zero solution. Every operation is a XOR of integers, so even $n = 1000$ is instant: the classical post-processing is polynomial.
:::

:::quiz multi
Which statements about Simon's algorithm are correct?
- [x] Each run outputs a uniformly random $y$ with $y\cdot s = 0$
- [x] About $n$ runs suffice to determine $s$ with high probability
- [ ] One run reveals $s$ directly
- [x] Any classical algorithm, even randomised, needs exponentially many queries
- [x] The second register never has to be measured
> One run gives one linear equation; $n-1$ independent equations determine $s$. Measuring the second register is optional: by the deferred-measurement principle, ignoring it gives the same statistics on the first register.
:::

## 13.6 The hidden subgroup problem

Deutsch–Jozsa, Bernstein–Vazirani, Simon, Shor's period finding and discrete logarithms are all instances of one problem:

**Hidden subgroup problem (HSP).** A function $f$ on a group $G$ is constant on the cosets of an unknown subgroup $H$ and distinct on different cosets. Find $H$.

| Problem | Group $G$ | Hidden subgroup | Quantum tool |
|---|---|---|---|
| Simon | $\mathbb Z_2^n$ | $\{0, s\}$ | Hadamard transform (Fourier over $\mathbb Z_2^n$) |
| Period finding / factoring | $\mathbb Z$ (or $\mathbb Z_N$) | multiples of the period $r$ | quantum Fourier transform (Module 14) |
| Discrete logarithm | $\mathbb Z_N\times\mathbb Z_N$ | a line $\{(a, -a\log_gh)\}$ | QFT over the group |
| Graph isomorphism | symmetric group $S_n$ | automorphisms | **non-abelian**: no efficient algorithm known |
| Shortest vector (lattices) | dihedral group | | **non-abelian**: no efficient algorithm known |

For **abelian** groups, the Fourier transform over $G$ solves the HSP efficiently: that is the common skeleton of Simon and Shor. The non-abelian cases, which include graph isomorphism and the lattice problems behind post-quantum cryptography, remain open, which is part of why lattice cryptography is believed quantum-safe.

:::quiz single
What do Simon's algorithm and Shor's algorithm have in common?
- [ ] Both give quadratic speed-ups
- [x] Both solve an abelian hidden subgroup problem using a quantum Fourier transform over the group
- [ ] Both search an unstructured list
- [ ] Both require a quantum computer with error correction to beat classical computers on today's sizes
> Simon uses the Fourier transform over $\mathbb Z_2^n$, which is just $H^{\otimes n}$; Shor uses the Fourier transform over $\mathbb Z_{2^m}$ to find a period. Both give exponential separations.
:::

## 13.7 Where the speed-up ends: parity

Oracle algorithms look like magic, so it's healthy to see a problem where they help very little. Given a hidden string $x_1x_2\dots x_N$, is the number of ones even or odd? Classically you must look at all $N$ bits. A quantum computer needs exactly $\lceil N/2\rceil$ queries: half as many, and never fewer.

**How to get two bits with one question.** Deutsch's algorithm finds $x_1\oplus x_2$ with one query. Pair the bits, and add up the results.

**Why not better? The polynomial method** (Beals and others, 1998). After $T$ queries, each amplitude is a polynomial of degree at most $T$ in the variables $x_1,\dots,x_N$: every query multiplies by a sign that depends on one $x_i$, and all the gates between are linear. So the *probability* of any output has degree at most $2T$. But parity needs degree $N$: its value changes whenever any single bit changes. Hence $2T\ge N$.

| Problem on $N$ bits | Classical | Quantum |
|---|---|---|
| Is there a 1 at all? (search, Module 17) | $N$ | $\sim\sqrt N$ |
| Parity | $N$ | $N/2$ |
| Simon's problem (with a promise) | $\sim\sqrt N$ | $\sim\log N$ |

The lesson: **exponential speed-ups need structure.** For functions without a promise, the quantum advantage in queries is never more than a power (at most the fourth).

:::quiz single
Why does the probability have degree $2T$ when the amplitudes have degree $T$?
- [ ] Each query is made twice
- [x] The probability is the squared magnitude of an amplitude
- [ ] There are two registers
- [ ] Because of the uncertainty principle
> A product of two polynomials of degree $T$ has degree up to $2T$. That's where the factor ½ in $N/2$ comes from.
:::

:::exercise Parity with half the questions
Write `parity(oracle, N)`. `oracle(i, j)` stands for **one** quantum query: it returns the final state of Deutsch's circuit for the bits $x_i$ and $x_j$, namely $\ket0$ (as a vector) if they're equal and $\ket1$ if not, up to a sign. If `j` is `None`, the state tells $x_i$ itself. Return the parity of all $N$ bits with at most $\lceil N/2\rceil$ calls. $N$ may be odd.

```python starter
import numpy as np

def parity(oracle, N):
    return sum(int(abs(oracle(i, None)[1]) > 0.5) for i in range(N)) % 2
```

```python solution
import numpy as np

def parity(oracle, N):
    total = 0
    for i in range(0, N, 2):
        state = oracle(i, i + 1 if i + 1 < N else None)
        total ^= int(abs(state[1]) ** 2 > 0.5)
    return total
```

```python tests
import numpy as np
from qc import H, ket
def make(x):
    calls = []
    def oracle(i, j):
        calls.append(1)
        b = 0 if j is None else x[j]
        first, second = (b, x[i]) if j is None else (x[i], b)
        return H @ np.diag([(-1.0) ** first, (-1.0) ** second]) @ H @ ket("0")
    return oracle, calls
rng = np.random.default_rng(2)
right, few = True, True
for N in (1, 2, 5, 8, 13):
    for _ in range(6):
        x = rng.integers(0, 2, N); o, calls = make(x)
        right &= parity(o, N) == x.sum() % 2; few &= len(calls) <= (N + 1) // 2
check(right, "the parity is right")
check(few, "with at most ceil(N/2) queries")
```

**Line by line.** Step through the bits two at a time. One query gives $x_i\oplus x_{i+1}$ with certainty, because the state is $\pm\ket0$ or $\pm\ket1$. XOR is associative, so the XOR of the pairs is the parity of everything. If one bit is left over, it gets a query of its own.
:::

## This module on one page

- An oracle for $f$ becomes a phase: $\ket x\to(-1)^{f(x)}\ket x$.
- Hadamard, oracle, Hadamard: that sandwich is the core of all these algorithms.
- Deutsch–Jozsa and Bernstein–Vazirani: one query is enough.
- Simon: exponentially fewer queries, even against randomised classical algorithms.
- All of them find a hidden structure of a group.

**Common mistakes**

| Mistake | Better |
|---|---|
| "One query reads all values" | it reads one global property |
| Deutsch–Jozsa is exponentially better in practice | a few random samples are enough classically |
| Forgetting the cost of the oracle | every query is a circuit |

## Challenge questions

**1.** Show that the Deutsch–Jozsa algorithm applied to a function that is *neither* constant nor balanced gives outcome $0^n$ with probability $(1 - 2w/2^n)^2$, where $w$ is the number of inputs with $f(x) = 1$.

:::answer Answer
The amplitude of $\ket{0^n}$ is $\frac1{2^n}\sum_x(-1)^{f(x)} = \frac{(2^n - w) - w}{2^n} = 1 - \frac{2w}{2^n}$. Its square is the probability. It is 1 for $w\in\{0, 2^n\}$ (constant) and 0 for $w = 2^{n-1}$ (balanced). So the algorithm actually estimates the **bias** of $f$; amplitude estimation (Module 17) turns this into a quadratically faster way of estimating such averages.
:::

**2.** Bernstein–Vazirani uses one query versus $n$. Why is this *not* considered an exponential speed-up, and what did Bernstein and Vazirani do to get a super-polynomial one?

:::answer Answer
$n$ versus 1 is only a linear gap. Bernstein and Vazirani (1993) obtained a super-polynomial separation with **recursive Fourier sampling**: a tree of BV problems nested $\log n$ levels deep, where the answer at each level defines the oracle at the next. Quantum needs $n^{O(1)}\cdot 2^{O(\log n)}$ queries, polynomial overall, while classical needs $n^{\Omega(\log n)}$. Simon then found a fully exponential separation with a simpler problem.
:::

**3.** In Simon's algorithm, what is the probability that $n - 1$ random $y$'s (uniform on the $(n-1)$-dimensional space $s^\perp$) are linearly independent? What is the expected number of runs needed?

:::answer Answer
Picking vectors one at a time from a space of size $2^{n-1}$, the $k$-th new vector is independent of the previous ones with probability $1 - 2^{k-1}/2^{n-1}$. The product $\prod_{k=1}^{n-1}(1 - 2^{k-n})$ is at least $\prod_{j\ge1}(1-2^{-j})\approx 0.289$. The expected number of runs to reach full rank is $\sum_{k=1}^{n-1}\frac{1}{1 - 2^{k-n}} < n + 1$, so about $n$ runs suffice on average, with exponentially small failure probability after $O(n)$ more.
:::

## Plan your project: Simon's algorithm versus classical collision search

**What to build.**

1. `random_simon_function(n, s, rng)`: a random 2-to-1 function with hidden period $s$: pair each $x$ with $x\oplus s$ and give each pair a distinct random output label.
2. `simon_sample(f, n, rng)`: simulate one run *efficiently*, without building $2n$-qubit state vectors. The outcome distribution is $P(y) = \frac{1}{4^n}\sum_v\big|\sum_{x: f(x) = v}(-1)^{x\cdot y}\big|^2$. Compute it from $f$ alone (never from $s$, which a real algorithm doesn't know), using the fast Walsh–Hadamard transform of each output value's indicator vector, then sample from it.
3. Run the full algorithm (sample until the $y$'s have rank $n-1$, then solve) for $n = 2..10$ and record the number of quantum queries.
4. Classical search: query random distinct $x$'s until two outputs collide, and count queries. Average over many trials and fit both curves.

**Plan before you code.** Why may your sampler use $f$ but not $s$? How does the fast Walsh–Hadamard transform of the vector $\mathbb 1[f(x) = v]$ give $\sum_{x:f(x)=v}(-1)^{x\cdot y}$ for all $y$ at once? What scaling do you expect for each method?

**Milestones.** (1) The random oracle with a property check. (2) The sampler, verified to only output $y\perp s$. (3) The quantum query counts. (4) The classical counts and the comparison plot.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import matplotlib.pyplot as plt


def fwht(v):
    a = np.array(v, dtype=float); h = 1
    while h < a.size:
        a = a.reshape(-1, 2, h)
        a = np.stack([a[:, 0] + a[:, 1], a[:, 0] - a[:, 1]], axis=1).reshape(-1)
        h *= 2
    return a


def random_simon_function(n, s, rng):
    N = 2 ** n
    labels = rng.permutation(N)                # distinct output labels
    f = np.empty(N, dtype=int)
    seen = {}
    for x in range(N):
        rep = min(x, x ^ s)                    # one representative per pair {x, x^s}
        if rep not in seen:
            seen[rep] = labels[len(seen)]
        f[x] = seen[rep]
    return f


def simon_distribution(f, n):
    N = 2 ** n
    P = np.zeros(N)
    for v in np.unique(f):
        P += fwht((f == v).astype(float)) ** 2  # |sum_{x: f(x)=v} (-1)^{x.y}|^2 for every y at once
    return P / N ** 2


def rank_gf2(rows):
    pivots = {}
    for y in rows:
        y = int(y)
        while y:
            top = y.bit_length() - 1
            if top in pivots:
                y ^= pivots[top]
            else:
                pivots[top] = y
                break
    return pivots


def solve(pivots, n):
    for bit in sorted(pivots):
        for o in pivots:
            if o != bit and (pivots[o] >> bit) & 1:
                pivots[o] ^= pivots[bit]
    free = [b for b in range(n) if b not in pivots][0]
    s = 1 << free
    for bit, row in pivots.items():
        if (row >> free) & 1:
            s |= 1 << bit
    return s


def quantum_queries(f, n, rng):
    P = simon_distribution(f, n)
    ys, q = [], 0
    while True:
        ys.append(rng.choice(2 ** n, p=P)); q += 1
        piv = rank_gf2(ys)
        if len(piv) == n - 1:
            return q, solve(piv, n)


def classical_queries(f, n, rng):
    seen = {}
    for q, x in enumerate(rng.permutation(2 ** n), start=1):
        if f[x] in seen:
            return q, seen[f[x]] ^ x               # the collision reveals s
        seen[f[x]] = x


rng = np.random.default_rng(0)
dot = lambda a, b: bin(a & b).count("1") % 2
ns, qq, cq = range(2, 11), [], []
for n in ns:
    s = int(rng.integers(1, 2 ** n))
    f = random_simon_function(n, s, rng)
    assert all(f[x] == f[x ^ s] for x in range(2 ** n)) and len(np.unique(f)) == 2 ** (n - 1)
    P = simon_distribution(f, n)
    assert all(P[y] < 1e-12 for y in range(2 ** n) if dot(y, s))      # only y with y.s = 0 occur
    qs, cs = [], []
    for _ in range(300):
        q, s_found = quantum_queries(f, n, rng); assert s_found == s; qs.append(q)
        c, s_found = classical_queries(f, n, rng); assert s_found == s; cs.append(c)
    qq.append(np.mean(qs)); cq.append(np.mean(cs))
    print(f"n = {n:2d}: quantum {qq[-1]:6.2f} queries   classical {cq[-1]:7.2f} queries   (sqrt(pi 2^n / 2) = {np.sqrt(np.pi * 2 ** n / 2):6.1f})")
plt.semilogy(list(ns), qq, "o-", label="Simon (quantum)")
plt.semilogy(list(ns), cq, "s-", label="classical collision search")
plt.xlabel("n"); plt.ylabel("average number of queries"); plt.legend(); plt.title("Simon's problem")
plt.show()
```

**`random_simon_function`.** Each pair $\{x, x\oplus s\}$ is represented by its smaller element; the first time a pair appears it gets a fresh label from a random permutation, so different pairs get different values. The assertion checks the promise: $f(x) = f(x\oplus s)$, with exactly $2^{n-1}$ distinct values.

**`simon_distribution`.** After the circuit, the probability of $y$ is $\frac1{4^n}\sum_v|\sum_{x:f(x)=v}(-1)^{x\cdot y}|^2$: each output value $v$ contributes the interference of its preimages. The Walsh–Hadamard transform of the indicator vector of $\{x: f(x) = v\}$ computes $\sum_{x:f(x)=v}(-1)^{x\cdot y}$ for **all** $y$ in $O(N\log N)$. The sampler uses only $f$, as a quantum computer would; using $s$ would be cheating. The assertion confirms the theory: every $y$ with $y\cdot s = 1$ has probability exactly 0, because the two preimages $x$ and $x\oplus s$ interfere destructively.

**`quantum_queries`.** Sample $y$'s until the GF(2) rank reaches $n-1$, then solve as in the exercise. `rank_gf2` keeps a dictionary from leading bit to reduced row; a new $y$ either adds a pivot or reduces to 0 (dependent).

**`classical_queries`.** Query distinct random inputs until two share an output. The collision $f(x) = f(x')$ reveals $s = x\oplus x'$.

**Results.** The quantum query count is about $n + 0.6$, growing linearly (each query is one $y$; a few are wasted on dependent rows). The classical count follows the birthday bound $\approx\sqrt{\pi2^n/2}$: about 40 queries at $n = 10$ and doubling every two bits of $n$. On the log plot the classical curve is a straight line with slope $\tfrac{\ln 2}{2}$ per bit, while the quantum one flattens. At $n = 100$ that would be about 100 queries versus about $10^{15}$.
:::

## The research frontier

- **Quantum query complexity** has powerful lower-bound methods (polynomial method, adversary method); the general adversary bound is tight for every function (Reichardt 2009), connecting query algorithms to span programs and semidefinite programming.
- **Simon-type attacks on symmetric cryptography.** Kuwakado and Morii and later Kaplan et al. showed that some classical constructions (Even–Mansour, CBC-MAC) are broken in polynomial time by Simon's algorithm **if** the attacker can query the cipher in superposition. Whether such "quantum query" models are realistic shapes post-quantum symmetric design.
- **Non-abelian hidden subgroups.** Kuperberg's subexponential algorithm for the dihedral HSP ($2^{O(\sqrt{\log N})}$) bears on lattice problems and isogeny-based cryptography; better algorithms would have major cryptographic consequences.

**Read next.** Nielsen and Chuang, Sections 1.4 and 5.4. Simon, "On the power of quantum computation", *SIAM J. Comput.* 26 (1997). Childs and van Dam, "Quantum algorithms for algebraic problems", *Rev. Mod. Phys.* 82 (2010).

## Five books, one chapter

:::merge
all: Phase kickback, Hadamard sandwiches, and Simon as the bridge to Shor.
gentle | separates query, communication and circuit complexity cleanly, and warns about the limits of quantum parallelism.
wong | gives the problems descriptive names (constant or balanced, secret string, secret mask), and has parity as an example of a small gain (section 13.7 here).
hidary | walks through the code line by line.
nc | tells only Deutsch–Jozsa early on, and keeps the general theory for the hidden subgroup problem.
differ: Names vary: Wong's "secret XOR mask" is Simon's problem. If you search for a topic in several books, look for the structure and not for the name.
:::

**Further reading on this topic**

:::books
dewolf | Chapters 2, 3 and 11 | Query algorithms and the polynomial method, free
mermin | Chapter 2 | Bernstein–Vazirani explained in two ways
:::
