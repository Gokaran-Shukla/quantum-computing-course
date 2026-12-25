---
title: "Grover's Search, Amplitude Amplification and Amplitude Estimation"
part: Part III · Quantum Algorithms
focus: ★★★ Core
time: 9 h
summary: The quadratic speed-up that applies almost everywhere. Unstructured search and its oracle; the Grover iteration as two reflections and a rotation in a two-dimensional plane; the optimal number of iterations, the success probability, and the danger of overshooting; why √N is optimal (the BBBV lower bound); searching with an unknown number of solutions; amplitude amplification of any algorithm; amplitude estimation and quantum counting via phase estimation, with their quadratic advantage over Monte Carlo sampling; and an honest look at when quadratic speed-ups pay off in practice. Project - Grover search for a 3-SAT instance with a reversible oracle built from gates, with clean ancillas, and the iteration curve.
tag: Search anything quadratically faster, and know when that's worth it.
first: 1,2,3,6,8
---

Shor's algorithm needs very special structure. Grover's algorithm (1996) needs almost none: given any way to *recognise* a solution, it *finds* one with quadratically fewer recognitions than classical brute force. The generalisations, amplitude amplification and amplitude estimation, give the same quadratic speed-up to any probabilistic algorithm and to Monte Carlo estimation. Quadratic speed-ups are modest but broad, and understanding exactly how they work, and when they don't help, is essential.

:::start
plain: Push a swing at the right moments and it goes higher each time. Grover's algorithm pushes the amplitude of the right answer in the same way. Push too often and it swings back.
can: derive Grover's algorithm as a rotation
can: choose the number of iterations
can: estimate whether the speed-up pays off
words: Grover's algorithm, amplitude amplification, diffusion operator, oracle, quadratic speed-up, amplitude estimation, quantum counting
:::

## 17.1 Unstructured search

A function $f:\{0,\ldots,N-1\}\to\{0,1\}$ marks $M$ "good" items. We can only learn about $f$ by querying it, here through the phase oracle $O\ket x = (-1)^{f(x)}\ket x$ (Module 13). Classically, finding a marked item needs about $N/M$ queries on average and $\Omega(N/M)$ in the worst case: with no structure, nothing beats trying items. Grover's algorithm needs only $O(\sqrt{N/M})$ queries.

## 17.2 The algorithm as a rotation

Start in the uniform superposition $\ket s = H^{\otimes n}\ket{0^n}$, $N = 2^n$. Split it into its good and bad parts:

$$\ket s = \sin\theta\,\ket{G} + \cos\theta\,\ket{B},\qquad \sin\theta = \sqrt{M/N},$$

where $\ket G$ and $\ket B$ are the normalised uniform superpositions of good and bad items. Each **Grover iteration** $\mathcal G = D\,O$ has two steps:

1. **Oracle** $O$: flip the sign of good items, $O = I - 2\ketbra GG$. In the $\{\ket B,\ket G\}$ plane this is a **reflection** about $\ket B$.
2. **Diffusion** $D = 2\ketbra ss - I = H^{\otimes n}\big(2\ketbra{0}{0} - I\big)H^{\otimes n}$: a **reflection** about $\ket s$. On amplitudes it maps each $a_x$ to $2\bar a - a_x$ (where $\bar a$ is the mean): an **inversion about the mean**.

Two reflections make a **rotation** by twice the angle between their axes, here $2\theta$. After $k$ iterations the state is

$$\mathcal G^k\ket s = \sin\big((2k+1)\theta\big)\ket G + \cos\big((2k+1)\theta\big)\ket B,$$

and the probability of measuring a good item is $\sin^2((2k+1)\theta)$. Choose $k\approx\frac{\pi}{4\theta}-\frac12\approx\frac\pi4\sqrt{N/M}$ to get close to 1.

:::widget grover
:::

**Overshooting.** Grover is not "the more iterations the better". Past the optimum, the state rotates *away* from $\ket G$. Step past it in the widget and watch the success probability fall again. This makes the algorithm sensitive to the number of solutions $M$, which Section 17.5 deals with.

:::quiz single
With $N = 2^{20}$ items and one marked item, about how many Grover iterations are optimal?
- [ ] 20
- [x] about 804
- [ ] about $5\times10^5$
- [ ] $2^{20}$
> $\theta = \arcsin(2^{-10})\approx 2^{-10}$, so $k\approx\frac\pi4\cdot2^{10}\approx804$. A classical search needs about $5\times10^5$ queries on average.
:::

:::quiz multi
Which statements about the Grover iteration are true?
- [x] The diffusion operator equals $H^{\otimes n}(2\ketbra00 - I)H^{\otimes n}$
- [x] The diffusion operator maps each amplitude $a_x$ to $2\bar a - a_x$
- [x] The state always stays in the two-dimensional plane spanned by $\ket G$ and $\ket B$
- [ ] Each iteration increases the success probability, whatever the number of iterations so far
- [ ] The oracle has to know which items are marked in advance, so the algorithm is useless
> The oracle only needs to *recognise* solutions: a circuit computing $f$, such as checking whether an assignment satisfies a formula. Recognising is often easy when finding is hard, which is exactly the NP situation.
:::

:::challenge Two-qubit Grover search for 01
target: state:|01>
gates: h,x,cz
max: 15
n: 2

Build one full Grover iteration on two qubits that finds the marked item $\ket{01}$: the uniform superposition, the oracle (a phase $-1$ on $\ket{01}$ only), and the diffusion operator. For $N = 4$ and $M = 1$, one iteration succeeds with certainty.

```qasm solution
h q[0];
h q[1];
x q[0];
cz q[0],q[1];
x q[0];
h q[0];
h q[1];
x q[0];
x q[1];
cz q[0],q[1];
x q[0];
x q[1];
h q[0];
h q[1];
```
Oracle: CZ flips the sign of $\ket{11}$; conjugating qubit 0 by $X$ moves the flip to $\ket{01}$. Diffusion: $H^{\otimes2}$, then the reflection $2\ketbra{00}{00} - I$ (up to a global sign, a CZ conjugated by $X$ on both qubits puts $-1$ on $\ket{00}$), then $H^{\otimes 2}$. With $\sin\theta = \tfrac12$, $\theta = 30°$, and one iteration rotates to $3\theta = 90°$: exactly $\ket G$. The result is $-\ket{01}$, and the global sign is invisible.
:::

## 17.3 Simulating Grover

```python
import numpy as np

def grover(n, marked, k):
    N = 2 ** n
    psi = np.ones(N) / np.sqrt(N)
    sign = np.ones(N); sign[list(marked)] = -1
    for _ in range(k):
        psi = sign * psi                    # oracle
        psi = 2 * psi.mean() - psi          # diffusion: inversion about the mean
    return psi

n, marked = 10, {123}
theta = np.arcsin(np.sqrt(len(marked) / 2 ** n))
for k in [0, 5, 10, 20, 24, 25, 30, 40, 50]:
    p = sum(grover(n, marked, k)[m] ** 2 for m in marked)
    print(f"k = {k:2d}: P(success) = {p:.4f}   formula sin^2((2k+1) theta) = {np.sin((2 * k + 1) * theta) ** 2:.4f}")
print("optimal k ≈", round(np.pi / (4 * theta) - 0.5))
```

:::exercise The optimal number of iterations
Write `optimal_iterations(N, M)` returning the integer $k$ in $\{\lfloor x\rfloor,\lceil x\rceil\}$ (with $x = \frac{\pi}{4\theta}-\frac12$, $\sin\theta = \sqrt{M/N}$, and $k\ge0$) that gives the larger success probability $\sin^2((2k+1)\theta)$, and `success(N, M, k)` returning that probability.

```python starter
import math

def success(N, M, k):
    return 0.0

def optimal_iterations(N, M):
    return 0
```

```python solution
import math

def success(N, M, k):
    theta = math.asin(math.sqrt(M / N))
    return math.sin((2 * k + 1) * theta) ** 2

def optimal_iterations(N, M):
    theta = math.asin(math.sqrt(M / N))
    x = math.pi / (4 * theta) - 0.5
    cands = {max(0, math.floor(x)), max(0, math.ceil(x))}
    return max(cands, key=lambda k: success(N, M, k))
```

```python tests
import math
check(optimal_iterations(4, 1) == 1 and abs(success(4, 1, 1) - 1) < 1e-12, "N = 4, M = 1: one iteration, certain success")
check(optimal_iterations(2 ** 20, 1) == 804, "N = 2^20, M = 1: 804 iterations")
check(success(2 ** 20, 1, 804) > 0.999, "success probability above 0.999")
check(optimal_iterations(1024, 256) == 1, "a quarter of the items marked: one iteration")
check(optimal_iterations(8, 4) == 0, "half the items marked: don't iterate (guess directly)")
check(all(success(1000, M, optimal_iterations(1000, M)) >= 0.5 for M in range(1, 1000)), "the chosen k always succeeds with probability at least 1/2")
```

**Line by line.** The formula $x = \pi/(4\theta) - \tfrac12$ makes $(2x+1)\theta = \pi/2$ exactly, but $k$ must be an integer, so we compare its floor and ceiling. With $M = N/2$, $\theta = 45°$, and zero iterations already give $\tfrac12$, while one iteration reaches $135°$ and also gives $\tfrac12$: when half the items are good, just guess. The last test confirms that rounding never costs more than a factor of 2.
:::

## 17.4 Why √N is optimal

**Theorem (Bennett, Bernstein, Brassard and Vazirani 1997).** Any quantum algorithm that finds a single marked item among $N$ with probability at least $\tfrac12$ makes $\Omega(\sqrt N)$ oracle queries.

*Idea of the proof (the hybrid argument).* Run the algorithm with an oracle that marks nothing. After $T$ queries, the total "query weight" (the squared amplitude on each item $x$ summed over the queries) adds up to $T$, so some item has weight at most $T/N$. If that item had been the marked one, each query could have changed the state only in proportion to the square root of that weight; summing over $T$ queries, the final states with and without the mark differ by at most $O(T/\sqrt N)$. To tell them apart, that difference must be a constant, so $T = \Omega(\sqrt N)$. Zalka (1999) showed Grover's algorithm is optimal even in the constant.

**Consequence:** a quantum computer cannot solve NP-complete problems by brute-force search faster than $\sqrt{2^n} = 2^{n/2}$. Exponential speed-ups need structure.

## 17.5 An unknown number of solutions

If $M$ is unknown, the optimal $k$ is unknown, and overshooting can ruin the run. Two fixes:

- **Randomised iteration counts** (Boyer, Brassard, Høyer and Tapp 1998): choose $k$ uniformly at random from $\{0,\ldots,m-1\}$, try, and if it fails multiply $m$ by a factor like $\tfrac65$ and repeat. When $m$ exceeds $\sqrt{N/M}$, a random $k$ succeeds with probability about $\tfrac12$ (the $\sin^2$ averages out), so the expected total number of queries is $O(\sqrt{N/M})$.
- **Quantum counting**: estimate $M$ first, with amplitude estimation (Section 17.7).

## 17.6 Amplitude amplification

Grover's algorithm boosts the amplitude of good states created by $H^{\otimes n}$. **Any** algorithm can replace $H^{\otimes n}$. Let $\mathcal A$ be a quantum algorithm (without measurements) with $\mathcal A\ket{0} = \sqrt p\,\ket{G} + \sqrt{1-p}\,\ket{B}$, where good outcomes are recognised by a projector. Then

$$Q = -\mathcal A\,S_0\,\mathcal A^\dagger\,S_\chi$$

with $S_\chi$ flipping the sign of good states and $S_0$ flipping the sign of $\ket0$, rotates by $2\theta$ with $\sin\theta = \sqrt p$. After $O(1/\sqrt p)$ applications of $Q$ the success probability is close to 1, against $O(1/p)$ classical repetitions of $\mathcal A$ (Brassard, Høyer, Mosca and Tapp 2002). Amplitude amplification gives quadratic speed-ups for many tasks: element distinctness (with quantum walks, Module 18), minimum finding, collision finding, and many subroutines in later modules.

:::quiz single
An algorithm $\mathcal A$ succeeds with probability $p = 10^{-6}$ per run. Roughly how many runs (classical repetition) and how many applications of $\mathcal A$ and $\mathcal A^\dagger$ (amplitude amplification) are needed for constant success?
- [ ] $10^6$ and $10^6$
- [x] $10^6$ and $10^3$
- [ ] $10^3$ and $10^3$
- [ ] $10^6$ and 20
> Repetition needs about $1/p$ runs; amplification needs about $\frac\pi4/\sqrt p\approx 785$ applications of $Q$, each using $\mathcal A$ and $\mathcal A^\dagger$ once. Amplification requires running $\mathcal A$ coherently, so $\mathcal A$ must contain no intermediate measurements (or must have them deferred).
:::

## 17.7 Amplitude estimation and quantum counting

The rotation $Q$ has eigenvalues $e^{\pm 2i\theta}$ on the good/bad plane. **Phase estimation on $Q$** (Module 15) therefore estimates $\theta$, and with it $p = \sin^2\theta$. With $T$ applications of $Q$,

$$|\tilde p - p|\le\frac{2\pi\sqrt{p(1-p)}}{T} + \frac{\pi^2}{T^2},$$

so the error falls as $1/T$, against $1/\sqrt T$ for estimating $p$ by sampling (Monte Carlo). That is a **quadratic speed-up for estimation**: precision $\epsilon$ in $O(1/\epsilon)$ instead of $O(1/\epsilon^2)$.

- **Quantum counting**: with $\mathcal A = H^{\otimes n}$, amplitude estimation estimates $M = Np$, the number of solutions.
- **Monte Carlo**: expected values of functions computed by quantum circuits (option prices, risk measures, integrals) can be estimated quadratically faster (Montanaro 2015). Variants without phase estimation (maximum-likelihood and iterative amplitude estimation) use shallower circuits and classical post-processing.

:::exercise Amplitude estimation's quadratic advantage
Simulate the two estimators for $p = 0.3$. `mc_error(p, T, trials, rng)`: average absolute error of the sample mean of $T$ Bernoulli($p$) draws. `ae_error(p, t, trials, rng)`: average absolute error of amplitude estimation with $t$ counting qubits ($T = 2^t$): sample the phase-estimation outcome $m$ from the distribution for the eigenphase $\theta/\pi$ (use the formula from Module 15, `qpe_probs(theta / pi, t)`, choosing $+\theta$ or $-\theta$ with probability ½ each), and estimate $\tilde p = \sin^2(\pi m/2^t)$.

```python starter
import numpy as np

def mc_error(p, T, trials, rng):
    return 1.0

def ae_error(p, t, trials, rng):
    return 1.0
```

```python solution
import numpy as np

def qpe_probs(phi, t):
    M = 2 ** t; k = np.arange(M); m = np.arange(M)[:, None]
    return np.abs(np.exp(2j * np.pi * k * (phi - m / M)).sum(axis=1) / M) ** 2

def mc_error(p, T, trials, rng):
    est = rng.binomial(T, p, size=trials) / T
    return float(np.mean(np.abs(est - p)))

def ae_error(p, t, trials, rng):
    theta = np.arcsin(np.sqrt(p))
    errs = []
    P_plus, P_minus = qpe_probs(theta / np.pi, t), qpe_probs((-theta / np.pi) % 1, t)
    for _ in range(trials):
        P = P_plus if rng.random() < 0.5 else P_minus
        m = rng.choice(2 ** t, p=P / P.sum())
        errs.append(abs(np.sin(np.pi * m / 2 ** t) ** 2 - p))
    return float(np.mean(errs))
```

```python tests
import numpy as np
rng = np.random.default_rng(0)
mc = [mc_error(0.3, 2 ** t, 2000, rng) for t in (6, 10)]
ae = [ae_error(0.3, t, 400, rng) for t in (6, 10)]
check(mc[0] / mc[1] > 2.5 and mc[0] / mc[1] < 6, "Monte Carlo: 16x more samples gives about 4x smaller error (1/sqrt T)")
check(ae[0] / ae[1] > 8, "amplitude estimation: 16x more queries gives more than 8x smaller error (about 1/T)")
check(ae[1] < mc[1], "with 1024 queries, amplitude estimation beats Monte Carlo")
```

**Line by line.**

- `rng.binomial(T, p)` simulates $T$ independent runs of $\mathcal A$ at once; dividing by $T$ gives the Monte Carlo estimate.
- For amplitude estimation, $Q$'s eigenphases are $\pm\theta$ (written as $\pm\theta/\pi$ in units of $2\pi$, since $e^{\pm2i\theta} = e^{2\pi i(\pm\theta/\pi)}$), and the initial state has equal weight on both eigenvectors. Each run samples one branch, then a phase-estimation outcome $m$.
- $\sin^2(\pi m/2^t)$ gives the same value for both branches ($\sin^2$ is even), which is why the sign ambiguity doesn't matter.
- The checks confirm the scaling: Monte Carlo error falls by about $\sqrt{16} = 4$; amplitude estimation's by about 16.
:::

## 17.8 When does a quadratic speed-up pay off?

Grover's speed-up is real but small, and it has to survive three costs:

1. **The oracle.** Every query runs a reversible circuit for $f$, often with many Toffolis and ancillas, as in the project below.
2. **Error correction overhead.** A logical gate on a fault-tolerant machine is roughly $10^3$–$10^5$ times slower than a classical operation, and the Grover iterations are inherently sequential: they can't be parallelised without losing the speed-up (Zalka). Splitting the search over $P$ machines gains only $\sqrt P$.
3. **Classical parallelism.** Classical brute force parallelises perfectly over millions of cores.

Careful estimates (Babbush et al., "Focus beyond quadratic speedups for error-corrected quantum advantage", *PRX Quantum* 2021) conclude that quadratic speed-ups are unlikely to give practical advantages on early fault-tolerant machines for problems that take days, unless the oracle is very cheap. Quadratic speed-ups matter more as subroutines, and for problems with no good classical heuristic.

:::quiz multi
Which statements are justified?
- [x] Grover cannot solve NP-complete problems in polynomial time by brute force
- [x] Grover's iterations can't be parallelised without losing most of the speed-up
- [ ] Grover breaks AES-128 in practice today
- [x] Doubling a symmetric key length (AES-128 to AES-256) restores security against Grover
- [ ] Amplitude estimation gives an exponential speed-up for Monte Carlo
> Grover reduces brute-force key search on a $k$-bit key to about $2^{k/2}$ sequential evaluations of AES in a reversible circuit, which is still astronomically many for $k = 256$, and impractical even for $k = 128$ with realistic hardware. Amplitude estimation's speed-up is quadratic.
:::

## 17.9 Grover without failure

Grover's rotation goes in steps of $2\theta$ with $\sin\theta = \sqrt{M/N}$, and usually doesn't hit 90° exactly. For large $N$ the remaining error is tiny. But for $N = 8$, $M = 1$, the best try (two iterations) succeeds only in 94.5 % of the runs. If you know $M$, you can reach **100 %**.

**The trick: make the start a little worse.** After $k$ iterations the angle is $(2k+1)\theta$. You'd like it to be exactly $\pi/2$, which needs

$$\theta' = \frac{\pi}{2(2k+1)}\quad\text{with}\quad k = \Big\lceil\frac\pi{4\theta}-\frac12\Big\rceil .$$

This angle is a bit smaller than $\theta$. So reduce the initial amplitude of the good states: add one ancilla, rotated so that it's in $\ket1$ with probability $q = \sin^2\theta'/\sin^2\theta$, and call only "good *and* ancilla = 1" good. Now the rotation ends exactly on the target.

```python
import numpy as np

def iterations_and_q(M, N):
    th = np.arcsin(np.sqrt(M / N))
    k = int(np.ceil(np.pi / (4 * th) - 0.5 - 1e-12))
    return k, np.sin(np.pi / (2 * (2 * k + 1))) ** 2 / np.sin(th) ** 2

for M, N in ((1, 4), (1, 8), (3, 64), (1, 1024)):
    th = np.arcsin(np.sqrt(M / N)); best = max(np.sin((2 * j + 1) * th) ** 2 for j in range(int(np.pi / (4 * th)) + 1))
    k, q = iterations_and_q(M, N)
    print(f"M={M}, N={N:4d}: plain Grover {best:.5f}   exact version: {k} iterations, ancilla q = {q:.4f}")
```

This procedure (called *derandomisation* in the book of Rieffel and Polak) works for amplitude amplification in general, provided the success probability is **known**. For an unknown number of solutions there's no certainty at this price.

:::quiz single
Why can't you simply add half an iteration at the end?
- [ ] You can't stop the program at the right time
- [x] The oracle and the diffusion are fixed reflections; a smaller last step needs reflections with other phases, or a changed starting angle
- [ ] Half an iteration would be a measurement
- [ ] Because $N$ isn't a square number
> Indeed, a second solution is to use phases other than $-1$ in the last iteration. Both ways are exact.
:::

:::exercise Exact search
Write `exact_grover(good, N)`: `good` is a list of marked items among $0,\dots,N-1$ ($N$ needn't be a power of two; simulate vectors directly). Use an ancilla as described. Return the total probability of measuring a marked item together with ancilla = 1. It must be 1.
:::hint Hint
Work with a vector of length $2N$: entry $2x+b$. The start is $\ket s = \tfrac1{\sqrt N}\sum_x\ket x\otimes(\sqrt{1-q}\ket0+\sqrt q\ket1)$. The diffusion is $2\ketbra ss-I$ with this new $s$.
:::

```python starter
import numpy as np

def exact_grover(good, N):
    s = np.ones(N) / np.sqrt(N)
    psi = s.copy()
    for _ in range(int(np.pi / 4 * np.sqrt(N / len(good)))):
        psi[good] *= -1
        psi = 2 * s * (s @ psi) - psi
    return np.sum(psi[good] ** 2)
```

```python solution
import numpy as np

def exact_grover(good, N):
    th = np.arcsin(np.sqrt(len(good) / N))
    k = int(np.ceil(np.pi / (4 * th) - 0.5 - 1e-12))
    q = np.sin(np.pi / (2 * (2 * k + 1))) ** 2 / np.sin(th) ** 2
    s = np.kron(np.ones(N) / np.sqrt(N), [np.sqrt(1 - q), np.sqrt(q)])
    marked = 2 * np.array(good) + 1
    psi = s.copy()
    for _ in range(k):
        psi[marked] *= -1
        psi = 2 * s * (s @ psi) - psi
    return np.sum(psi[marked] ** 2)
```

```python tests
check_close(exact_grover([5], 8), 1, "N = 8, one item")
check_close(exact_grover([0, 7, 11], 50), 1, "N = 50, three items")
check_close(exact_grover([3], 4), 1, "N = 4 (plain Grover is exact here, too)")
check_close(exact_grover([1, 2, 3], 5), 1, "more than half of the items are marked")
```

**Line by line.** $q\le1$ because $\theta'\le\theta$ by the choice of $k$ (rounded up). The oracle flips only entries with a marked item *and* ancilla 1. After $k$ steps the angle is $(2k+1)\theta' = \pi/2$, so the whole amplitude is on them. The small $10^{-12}$ protects against rounding when $\pi/4\theta-\tfrac12$ is already an integer, as for $N = 4$.
:::

## This module on one page

- About $\tfrac\pi4\sqrt{N/M}$ iterations. Not more!
- One iteration: flip the sign of the good states, then reflect about the mean.
- $\sqrt N$ is optimal: no quantum algorithm does better without structure.
- Amplitude amplification turns a success probability $p$ into about $1/\sqrt p$ repetitions.
- Amplitude estimation: error $1/M$ instead of $1/\sqrt M$.

**Common mistakes**

| Mistake | Better |
|---|---|
| "Search in a database" | the data must first be loaded, which costs $N$ |
| Quadratic is always useful | slow gates and error correction eat much of it |
| More iterations are safer | the probability goes down again |

## Challenge questions

**1.** Show that the diffusion operator $D = 2\ketbra ss - I$ maps each amplitude $a_x$ to $2\bar a - a_x$.

:::answer Answer
$\ket s = \frac1{\sqrt N}\sum_x\ket x$, so $\braket s\psi = \frac{1}{\sqrt N}\sum_xa_x = \sqrt N\bar a$. Then $2\ket s\braket s\psi = 2\sqrt N\bar a\cdot\frac{1}{\sqrt N}\sum_x\ket x = \sum_x2\bar a\ket x$, and subtracting $\ket\psi$ gives $\sum_x(2\bar a - a_x)\ket x$. Geometrically, every amplitude is reflected about the mean. After the oracle makes the marked amplitude negative, the mean drops slightly below the others, and reflecting about it pushes the marked amplitude up by about $2/\sqrt N$ per iteration.
:::

**2.** For $N = 4$ and $M = 1$, show that one Grover iteration finds the marked item with certainty. For which other $(N, M)$ is Grover exact?

:::answer Answer
$\sin\theta = \tfrac12$ gives $\theta = 30°$, and after one iteration $(2\cdot1+1)\theta = 90°$: probability 1. In general Grover is exact when $\frac{\pi}{2\theta}$ is an odd integer, which for $M = 1$ happens only for $N = 1$ and $N = 4$. For other cases an exact variant exists: modify the last iteration so that it rotates by a smaller angle, using generalised reflections with phases $e^{i\phi}$ instead of $-1$ (Høyer 2000; Long 2001). Exact search with certainty in $O(\sqrt N)$ queries is therefore possible for any known $M$.
:::

**3.** Why does amplitude amplification need $\mathcal A^\dagger$, and what does that imply for algorithms that include measurements?

:::answer Answer
$Q$ contains the reflection about $\mathcal A\ket0$, namely $\mathcal A S_0\mathcal A^\dagger$, which requires running $\mathcal A$ backwards, and coherently. An algorithm with intermediate measurements is not unitary; you must first replace its measurements by deferred ones (keeping the would-be outcomes in ancilla qubits), which costs qubits. Random choices must likewise be made with quantum coins. Amplitude amplification therefore applies to coherent versions of randomised algorithms, which is usually possible but costs extra space.
:::

## Plan your project: Grover search for a satisfying assignment

You will find the unique satisfying assignment of a small 3-SAT formula with Grover's algorithm, using an oracle built from reversible gates, as a real fault-tolerant implementation would.

**The formula** (5 variables $x_0..x_4$, 9 clauses, exactly one satisfying assignment):

$$(x_0\vee x_3\vee x_4)\wedge(x_0\vee x_2\vee x_4)\wedge(\bar x_0\vee\bar x_3\vee x_4)\wedge(\bar x_0\vee\bar x_2\vee x_3)\wedge(\bar x_1\vee\bar x_3\vee\bar x_4)\wedge(\bar x_0\vee x_1\vee\bar x_3)\wedge(\bar x_0\vee x_2\vee x_3)\wedge(x_0\vee x_3\vee\bar x_4)\wedge(x_0\vee x_1\vee\bar x_3)$$

**What to build.**

1. Brute-force the formula classically to find the solution(s).
2. **Clause gadget**: compute clause $i$ into an ancilla $c_i$. Since $\ell_1\vee\ell_2\vee\ell_3 = \neg(\bar\ell_1\wedge\bar\ell_2\wedge\bar\ell_3)$, apply $X$ to the variables that appear un-negated (so each qubit holds $\bar\ell$), a 3-control Toffoli into $c_i$, $X$ on $c_i$, and undo the $X$s on the variables.
3. **Oracle**: all clause gadgets; a multi-controlled $Z$ on the 9 clause ancillas (phase $-1$ iff every clause is true); then the clause gadgets again in reverse order to **uncompute** the ancillas.
4. **Diffusion** on the 5 variable qubits: $H$, $X$, a 4-control $Z$, $X$, $H$.
5. Run $k = 0..8$ iterations with `qc.Circuit` (14 qubits; use `Circuit.gate` with `qc.controlled(X, 3)` and `qc.controlled(Z, k)` for the multi-controlled gates). Record the success probability, check that the ancillas are always back in $\ket0$, and count the gates.

**Plan before you code.** Why must the ancillas be uncomputed before the diffusion step? (Module 08: garbage prevents interference.) How many iterations do you expect for $N = 32$, $M = 1$? How would the gate count change if the multi-controlled gates were decomposed into Toffolis?

**Milestones.** (1) Classical solution. (2) The oracle, tested on basis states: the phase is $-1$ exactly on the solution. (3) The Grover loop and the success curve. (4) Ancilla check and gate counts.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from qc import Circuit, controlled, X, Z, basis

CLAUSES = [((0, False), (3, False), (4, False)), ((0, False), (2, False), (4, False)), ((0, True), (3, True), (4, False)),
           ((0, True), (2, True), (3, False)), ((1, True), (3, True), (4, True)), ((0, True), (1, False), (3, True)),
           ((0, True), (2, False), (3, False)), ((0, False), (3, False), (4, True)), ((0, False), (1, False), (3, True))]
NV, NC = 5, len(CLAUSES)                       # (variable, negated?) per literal


def satisfied(bits):
    return all(any(bits[v] != neg for v, neg in cl) for cl in CLAUSES)


solutions = [x for x in range(2 ** NV) if satisfied([(x >> (NV - 1 - v)) & 1 for v in range(NV)])]
print("classical brute force:", [format(x, f"0{NV}b") for x in solutions])

C3X = controlled(X, 3)


def clause_gadget(c, i):
    anc = NV + i
    lits = CLAUSES[i]
    for v, neg in lits:
        if not neg:
            c.x(v)                              # qubit v now holds NOT(literal)
    c.gate(C3X, *[v for v, _ in lits], anc, name="c3x")   # anc ^= AND of the negated literals
    c.x(anc)                                    # anc = OR of the literals (if anc started at 0)
    for v, neg in lits:
        if not neg:
            c.x(v)


def oracle(c):
    for i in range(NC):
        clause_gadget(c, i)
    c.gate(controlled(Z, NC - 1), *range(NV, NV + NC), name="c8z")   # -1 iff all 9 clauses hold
    for i in reversed(range(NC)):
        clause_gadget(c, i)                     # each gadget is its own inverse: uncompute


def diffusion(c):
    for v in range(NV):
        c.h(v); c.x(v)
    c.gate(controlled(Z, NV - 1), *range(NV), name="c4z")
    for v in range(NV):
        c.x(v); c.h(v)


# test the oracle on basis states: phase -1 exactly on the solution, ancillas restored
c = Circuit(NV + NC); oracle(c)
ok = True
for x in range(2 ** NV):
    psi = c.state(basis(x << NC, NV + NC))       # variables = x, ancillas = 0
    ok &= np.isclose(psi[x << NC], -1 if x in solutions else 1)
print("oracle marks exactly the solution and cleans its ancillas:", ok)

for k in range(9):
    c = Circuit(NV + NC)
    for v in range(NV):
        c.h(v)
    for _ in range(k):
        oracle(c); diffusion(c)
    p = (np.abs(c.state()) ** 2).reshape(2 ** NV, 2 ** NC)
    p_sol = sum(p[s, 0] for s in solutions)
    print(f"k = {k}: P(solution) = {p_sol:.4f}   ancilla leakage = {p[:, 1:].sum():.1e}   gates = {len(c)}")
theta = np.arcsin(np.sqrt(len(solutions) / 2 ** NV))
print("formula sin^2((2k+1) theta) at k = 4:", round(np.sin(9 * theta) ** 2, 4))
```

**Classical solution.** Only $x = 01110$ ($x_1 = x_2 = x_3 = 1$, $x_0 = x_4 = 0$) satisfies all nine clauses: $M = 1$ out of $N = 32$.

**`clause_gadget`.** A clause is true unless all its literals are false. Flipping the un-negated variables makes each qubit hold $\bar\ell$; a 3-control Toffoli writes $\bar\ell_1\wedge\bar\ell_2\wedge\bar\ell_3$ (the clause is *false*) into the ancilla, and $X$ inverts it to the clause value. The $X$s on the variables are then undone, so the variables are unchanged. Running the gadget a second time restores the ancilla to 0, since every step is self-inverse and the variable flips cancel. That is why the uncompute loop can just call it again in reverse order.

**`oracle`.** After computing all nine clauses, a $Z$ controlled by eight of the ancillas and targeting the ninth gives phase $-1$ exactly when all nine are 1 (a multi-controlled $Z$ is symmetric in its qubits). Uncomputing returns the ancillas to $\ket0$, so the net effect on the variables is the pure phase oracle $(-1)^{f(x)}$. The basis-state test confirms the phase and the clean ancillas.

**`diffusion`.** $H$ and $X$ on every variable turn the reflection about $\ket s$ into a reflection about $\ket{11111}$, which is a multi-controlled $Z$ (up to a global sign). This is the textbook $H^{\otimes n}(2\ketbra00-I)H^{\otimes n}$.

**Results.** The success probability follows $\sin^2((2k+1)\theta)$ with $\sin\theta = 1/\sqrt{32}$: $0.03, 0.26, 0.60, 0.90, \mathbf{0.999}$ at $k = 4$, then falls again through $0.86, 0.55, 0.21, 0.01$ (overshooting). The ancilla leakage is zero at every step. Each iteration costs about 118 gates here, mostly $X$ gates and multi-controlled gates; decomposed into Toffolis and then into Clifford+T, each 3-control Toffoli becomes about 3 Toffolis with an ancilla, and the 9-qubit controlled-$Z$ about 15. A classical computer checks the formula on all 32 inputs in microseconds. The point of the project is the *structure* of a real Grover oracle, not a speed-up at this size.
:::

## The research frontier

- **Quantum algorithms for SAT and combinatorial search** beyond Grover: quantum speed-ups for backtracking (Montanaro 2018) and branch-and-bound keep the quadratic advantage over the *tree size* of the best classical algorithm, which matters because practical solvers explore tiny fractions of the search space.
- **Fixed-point and robust amplitude amplification** (Yoder, Low and Chuang 2014) avoid overshooting without knowing $p$, using quantum signal processing phases (Module 20).
- **Quantum Monte Carlo for finance and physics** with amplitude estimation is studied in detail; resource estimates for option pricing put the first advantages at many thousands of logical qubits and $10^{9}$-plus T gates.

**Read next.** Grover, "A fast quantum mechanical algorithm for database search", STOC 1996. Nielsen and Chuang, Chapter 6. Brassard, Høyer, Mosca and Tapp, "Quantum amplitude amplification and estimation", *Contemp. Math.* 305 (2002). Bennett, Bernstein, Brassard and Vazirani, "Strengths and weaknesses of quantum computing", *SIAM J. Comput.* 26 (1997).

## Five books, one chapter

:::merge
all: A rotation in a plane, $\sqrt N$ steps, and that's optimal.
nc | shows it also as a simulated motion, and proves the lower bound in two ways.
gentle | generalises to amplitude amplification, removes the last bit of chance (section 17.9 here), and asks what it's worth in practice.
wong | draws the amplitudes as bars: the easiest picture.
hidary | gives the program.
survey | treats amplification and estimation as tools inside other algorithms, with honest costs.
differ: Popular texts praise the search of a telephone book. The survey counts gates and clock speeds, and comes to the conclusion that a quadratic speed-up needs very long computations before it pays.
:::

**Further reading on this topic**

:::books
dewolf | Chapters 7 and 8 | Grover, and its lower bound by several methods
mermin | Chapter 4 | Searching with explicit circuits
:::
