---
title: "QAOA, Annealing and Quantum Optimisation"
part: Part V · Near-Term and Hybrid Algorithms
focus: ★★ Important
time: 8 h
summary: Can quantum computers solve hard optimisation problems better? Combinatorial optimisation as finding ground states of Ising Hamiltonians (QUBO to Ising); the adiabatic theorem and quantum annealing, and the role of the spectral gap; the quantum approximate optimisation algorithm, its depth-1 analysis on MaxCut, parameter concentration, transfer and interpolation; limits from locality and symmetry; the Goemans–Williamson benchmark; and the state of evidence for quantum advantage in optimisation. Project - QAOA for MaxCut on random 3-regular graphs up to depth 6, with interpolation initialisation, parameter transfer between graphs, and comparison against classical local search.
tag: Hard puzzles of choice (who with whom, which route first) as a search for the lowest energy.
first: 1,2,3,5
---

Many problems in logistics, finance, chip design and science ask for the best of exponentially many configurations. Most interesting cases are NP-hard, so no quantum algorithm is expected to solve them efficiently in the worst case (Module 33), and Grover gives only a quadratic speed-up for brute force (Module 17). The question is whether quantum heuristics find better solutions, or good solutions faster, on the instances people care about. This module covers the two main approaches, quantum annealing and QAOA, and what is known about how well they work.

:::start
plain: Seat your guests so that as few enemies as possible sit at the same table. Such a puzzle can be written as an energy: every quarrel costs one unit. Then you ask nature, or a quantum circuit, for a state of low energy.
can: write MaxCut and similar problems as an Ising model
can: run QAOA
can: say what's known about its advantage, honestly
words: combinatorial optimisation, Ising model, MaxCut, QUBO, quantum annealing, adiabatic theorem, mixer, approximation ratio
:::

## 27.1 Optimisation as a ground-state problem

A **QUBO** (quadratic unconstrained binary optimisation) minimises $f(\vec x) = \sum_{ij}Q_{ij}x_ix_j$ over $x_i\in\{0,1\}$. Substituting $x_i = \frac{1-z_i}{2}$ with $z_i\in\{\pm1\}$ turns it into an **Ising** energy $\sum_{i<j}J_{ij}z_iz_j + \sum_ih_iz_i + \text{const}$, and replacing $z_i$ by $Z_i$ gives a diagonal Hamiltonian whose ground state is the optimal solution. MaxCut, graph colouring, scheduling, portfolio selection and many more problems map to this form (Lucas, *Frontiers in Physics* 2, 5, 2014).

**MaxCut**: split the vertices of a graph into two sets to cut as many edges as possible. The cost operator is

$$C = \sum_{(i,j)\in E}\frac{1 - Z_iZ_j}{2},$$

which counts the cut edges of each bitstring.

:::exercise QUBO to Ising
Write `qubo_to_ising(Q)` returning `(J, h, offset)` such that for every $\vec x\in\{0,1\}^n$ and $z_i = 1 - 2x_i$: $\vec x^TQ\vec x = \sum_{i<j}J_{ij}z_iz_j + \sum_ih_iz_i + \text{offset}$. `J` is an upper-triangular matrix.

```python starter
import numpy as np

def qubo_to_ising(Q):
    n = len(Q)
    return np.zeros((n, n)), np.zeros(n), 0.0
```

```python solution
import numpy as np

def qubo_to_ising(Q):
    Q = np.asarray(Q, dtype=float)
    n = len(Q)
    S = (Q + Q.T) / 2                         # symmetrise: x^T Q x = x^T S x
    J = np.zeros((n, n)); h = np.zeros(n); offset = 0.0
    for i in range(n):
        # S_ii x_i^2 = S_ii x_i = S_ii (1 - z_i)/2
        offset += S[i, i] / 2
        h[i] -= S[i, i] / 2
        for j in range(i + 1, n):
            # 2 S_ij x_i x_j = 2 S_ij (1 - z_i)(1 - z_j)/4
            c = 2 * S[i, j] / 4
            offset += c; h[i] -= c; h[j] -= c; J[i, j] += c
    return J, h, offset
```

```python tests
import numpy as np, itertools
rng = np.random.default_rng(4)
for _ in range(3):
    Q = rng.normal(size=(5, 5))
    J, h, off = qubo_to_ising(Q)
    ok = True
    for x in itertools.product([0, 1], repeat=5):
        x = np.array(x); z = 1 - 2 * x
        ok &= np.isclose(x @ Q @ x, z @ np.triu(J, 1) @ z + h @ z + off)
    check(ok, "same energy for all 32 assignments")
J, h, off = qubo_to_ising([[0, 2], [0, 0]])
check(np.isclose(J[0, 1], 0.5) and np.allclose(h, [-0.5, -0.5]) and np.isclose(off, 0.5), "2 x0 x1 = (1 - z0 - z1 + z0 z1)/2")
```

**Line by line.** Symmetrising $Q$ doesn't change $\vec x^TQ\vec x$. Diagonal terms use $x_i^2 = x_i = \frac{1-z_i}{2}$, a constant plus a field. Off-diagonal pairs appear twice in $\vec x^TS\vec x$, and $x_ix_j = \frac{(1-z_i)(1-z_j)}4$ expands to a constant, two fields and one coupling. The brute-force test over all assignments checks every coefficient at once.
:::

## 27.2 Adiabatic quantum computing and annealing

**Adiabatic theorem.** If a Hamiltonian $H(s)$ changes slowly from $H_B$ (whose ground state is easy to prepare) to $H_C$ (the problem), a system starting in the ground state stays in the instantaneous ground state, provided the total time satisfies roughly $T\gg\max_s\frac{\norm{\partial_sH}}{\Delta(s)^2}$, where $\Delta$ is the gap to the first excited state (Farhi, Goldstone, Gutmann and Sipser 2000). With $H(s) = (1-s)\,(-\sum_iX_i) + s\,H_C$, the start is $\ket+^{\otimes n}$.

Everything depends on the **minimum gap**. For hard instances it can close exponentially (often at first-order phase transitions or "perturbative crossings" near the end of the anneal), making the run time exponential. Adiabatic quantum computation with general Hamiltonians is universal (Aharonov et al. 2007), but stoquastic annealing with only $X$ drivers is believed not to be.

**Quantum annealers** (D-Wave) implement this physically with thousands of superconducting flux qubits at finite temperature, without error correction. Benchmarks have found speed-ups over specific classical algorithms on crafted instances and coherent dynamics in large spin glasses (King et al., *Nature* 2023), while general-purpose classical heuristics such as simulated annealing, parallel tempering and specialised solvers remain highly competitive on practical problems.

## 27.3 The quantum approximate optimisation algorithm

QAOA (Farhi, Goldstone and Gutmann 2014) is a Trotterised, variationally optimised anneal:

$$\ket{\vec\gamma,\vec\beta} = e^{-i\beta_pB}e^{-i\gamma_pC}\cdots e^{-i\beta_1B}e^{-i\gamma_1C}\ket+^{\otimes n},\qquad B = \sum_iX_i,$$

with the $2p$ angles chosen to maximise $\expval{C}$. As $p\to\infty$ it can reproduce the adiabatic path, so it finds the optimum; at small $p$ it is a shallow heuristic. Each $e^{-i\gamma C}$ for MaxCut is one $R_{ZZ}$ per edge, and $e^{-i\beta B}$ is one $R_x$ per qubit.

:::widget qaoa
:::

**Depth 1, analysed.** For MaxCut on 3-regular graphs without triangles, $p = 1$ guarantees an approximation ratio of at least $0.6924$ (Farhi et al. 2014). The classical Goemans–Williamson algorithm guarantees $0.878$, and assuming the Unique Games Conjecture no polynomial algorithm guarantees more. On 2-regular rings, depth $p$ achieves $\frac{2p+1}{2p+2}$.

:::challenge Depth-1 QAOA on a single edge
target: probs:0,0.5,0.5,0
gates: h,rzz,rx
max: 5
n: 2

Build the $p = 1$ QAOA state for MaxCut on one edge: start in $\ket{++}$, apply the cost layer $e^{-i\gamma C}$ (an $R_{ZZ}$ gate) with $\gamma = \pi/2$ and the mixer $e^{-i\beta(X_0+X_1)}$ (an $R_x(2\beta)$ on each qubit) with $\beta = \pi/8$. The result should always cut the edge: outcomes 01 and 10 only.

```qasm solution
h q[0];
h q[1];
rzz(-pi/2) q[0],q[1];
rx(pi/4) q[0];
rx(pi/4) q[1];
```
$C = \frac{1 - Z_0Z_1}{2}$, so $e^{-i\gamma C} = e^{-i\gamma/2}\,e^{+i\gamma Z_0Z_1/2} = R_{ZZ}(-\gamma)$ up to a global phase. The mixer $e^{-i\beta X}$ is $R_x(2\beta)$ on each qubit. At $\gamma = \pi/2$, $\beta = \pi/8$, the amplitudes of $\ket{00}$ and $\ket{11}$ interfere away completely, so $\expval C = 1$: depth 1 solves this tiny problem exactly. The mirror choice $R_{ZZ}(+\pi/2)$ with $R_x(-\pi/4)$ works too, since flipping both angles gives the complex-conjugate state with the same probabilities.
:::

:::exercise Simulate QAOA
Write `cost_vector(n, edges)` giving the cut value of every bitstring (bit $i$ of the integer is vertex $i$), and `qaoa_expectation(gammas, betas, n, edges)` giving $\expval C$ for the QAOA state. Apply the cost layer as a diagonal phase and the mixer as an $R_x$ on each qubit using a reshaped state tensor.

```python starter
import numpy as np

def cost_vector(n, edges):
    return np.zeros(2 ** n)

def qaoa_expectation(gammas, betas, n, edges):
    return 0.0
```

```python solution
import numpy as np

def cost_vector(n, edges):
    z = np.arange(2 ** n)
    bits = (z[:, None] >> np.arange(n)) & 1          # bits[z, i] = bit i of z
    return sum(bits[:, i] ^ bits[:, j] for i, j in edges).astype(float)

def qaoa_state(gammas, betas, n, C):
    psi = np.ones(2 ** n, complex) / np.sqrt(2 ** n)
    for g, b in zip(gammas, betas):
        psi = psi * np.exp(-1j * g * C)                  # cost layer
        t = psi.reshape([2] * n)
        c, s = np.cos(b), -1j * np.sin(b)                # e^{-i b X} = cos b I - i sin b X
        for q in range(n):
            a0, a1 = np.take(t, 0, axis=q), np.take(t, 1, axis=q)
            t = np.stack([c * a0 + s * a1, s * a0 + c * a1], axis=q)
        psi = t.reshape(-1)
    return psi

def qaoa_expectation(gammas, betas, n, edges):
    C = cost_vector(n, edges)
    return float(np.abs(qaoa_state(gammas, betas, n, C)) ** 2 @ C)
```

```python tests
import numpy as np
ring = [(i, (i + 1) % 6) for i in range(6)]
C = cost_vector(6, ring)
check(C.max() == 6 and C[0] == 0 and C[0b010101] == 6, "even ring: alternating colouring cuts every edge")
check(abs(qaoa_expectation([0.0], [0.0], 6, ring) - 3) < 1e-12, "angles zero: uniform superposition, half the edges")
check(abs(qaoa_expectation([np.pi / 2], [np.pi / 8], 2, [(0, 1)]) - 1) < 1e-9, "single edge: depth 1 is exact")
from scipy.optimize import minimize
best = max(-minimize(lambda x: -qaoa_expectation([x[0]], [x[1]], 6, ring), x0, method="Nelder-Mead").fun
           for x0 in ([0.5, 0.3], [1.0, 0.5], [2.5, 1.2]))
check(abs(best / 6 - 0.75) < 1e-3, "ring, p = 1: ratio (2p+1)/(2p+2) = 0.75")
```

**Line by line.** The cost is diagonal in the computational basis, so $e^{-i\gamma C}$ multiplies each amplitude by a phase. The mixer factorises into single-qubit rotations: viewing the state as an $n$-dimensional $2\times\cdots\times2$ tensor, each rotation mixes the two slices along one axis. That costs $O(n2^n)$ per layer, without any matrices. The ring test reproduces the exact $p = 1$ ratio $\frac34$ for 2-regular graphs.
:::

## 27.4 Parameters: concentration, transfer and interpolation

Optimising $2p$ angles from scratch is costly and noisy. Three facts help:

- **Concentration**: for random graphs of fixed degree, the optimal angles and the resulting ratio concentrate as $n$ grows, because QAOA at depth $p$ only "sees" each vertex's neighbourhood of radius $p$ (Brandão et al. 2018).
- **Transfer**: angles optimised on small graphs work well on large ones of the same type (Galda et al. 2021).
- **Schedules**: optimal angles look like a discretised anneal, with $\gamma$ increasing and $\beta$ decreasing. **INTERP** initialisation (Zhou et al., *PRX* 10, 021067, 2020) linearly interpolates the depth-$p$ optimum to start depth $p+1$, avoiding the exponential number of local optima that random restarts face.

## 27.5 Limits and evidence

- **Locality**: at depth $p$, each $\expval{Z_iZ_j}$ depends only on a radius-$p$ neighbourhood. Bravyi, Kliesch, Koenig and Tang (2020) showed that for some bipartite expander graphs, QAOA needs $p$ growing at least logarithmically in $n$ to beat a ratio bounded below 1 (a $\mathbb Z_2$-symmetry obstruction); Farhi, Gamarnik and Gutmann (2020) showed limits from the overlap-gap property for typical instances.
- **Large depth**: for the Sherrington–Kirkpatrick spin glass, QAOA's energy at depth up to about 20 has been computed in the infinite-size limit (Basso et al. 2022), and it improves steadily, approaching the Parisi value at large $p$.
- **Scaling evidence**: for the low-autocorrelation binary sequences (LABS) problem, QAOA combined with amplitude amplification showed a better time-to-solution scaling in simulations than the best known classical branch-and-bound solver (Shaydulin et al., *Science Advances* 2024): $1.21^N$ versus $1.34^N$. This is a polynomial (quadratic-type) improvement under fault-tolerant execution, not an exponential one.
- **Practice**: on noisy hardware, QAOA has not outperformed good classical solvers on any practical problem. Noise reduces the effective depth, and problems must be mapped onto limited connectivity with SWAP gates.

:::quiz multi
Which statements are supported by current theory and evidence?
- [x] QAOA at depth $p$ only depends on graph neighbourhoods of radius $p$
- [x] The Goemans–Williamson algorithm guarantees a ratio of 0.878 for MaxCut
- [ ] QAOA is expected to solve NP-hard problems in polynomial time
- [x] Adiabatic algorithms can need exponential time when the minimum gap closes exponentially
- [ ] Quantum annealers have shown a large advantage on general industrial optimisation problems
> Optimisation is one of the most hyped application areas. The defensible claims are a polynomial (often quadratic) speed-up for some problem families under fault-tolerant execution, and open questions about heuristics on structured instances.
:::

## 27.6 Finding the minimum with Grover: a guaranteed speed-up

QAOA and annealing are heuristics. There's also a method with a **proven** quadratic advantage, by Dürr and Høyer (1996):

1. Choose a random solution $x$ and note its cost $c$.
2. Use Grover's search to find any solution with cost **smaller than** $c$. (The oracle compares costs. The number of solutions is unknown, so use the version of section 17.5.)
3. Replace $x$ and $c$, and repeat until nothing better is found.

How often do you repeat? Each success lands at a *random* place among the better ones, so on average the rank halves. After about $\ln N$ rounds you're at the minimum. And because the last rounds are by far the most expensive, the total is only about $\sqrt N$ again, not $\sqrt N\ln N$: the proven bound is $\tfrac{45}4\sqrt N$ calls.

**Is that useful?** For a problem with $n$ yes/no decisions, $\sqrt{2^n} = 2^{n/2}$ is still exponential. And good classical solvers don't try all $2^n$ cases. For some problems they already need far less than $2^{n/2}$. An honest comparison is with the *best* classical method, and there are quantum versions of branch-and-bound that speed those up in turn (Montanaro).

:::quiz single
For an optimisation problem with $n = 60$, the best classical solver takes about $2^{0.4n}$ steps. Does Dürr–Høyer win, counting steps only?
- [ ] Yes, $2^{0.5n}$ is smaller
- [x] No, $2^{0.5n}$ is larger
- [ ] They're equal
- [ ] Yes, quadratically
> $2^{30}$ against $2^{24}$. "Quadratic speed-up" always means: compared with *that* classical method.
:::

:::exercise Minimum finding, simulated
Simulate the logic, not the circuit. Write `minimum(cost, rng)`: `cost` is an array. Start with a random index. In each round choose uniformly among all indices with *strictly smaller* cost (that's what Grover returns). Count $\sqrt{N/k}$ calls for a round in which $k$ better ones exist, and $\sqrt N$ for the last, unsuccessful search. Return `(index, calls)`.

```python starter
import numpy as np

def minimum(cost, rng):
    i = rng.integers(len(cost))
    return i, np.sqrt(len(cost))
```

```python solution
import numpy as np

def minimum(cost, rng):
    N = len(cost)
    i, calls = int(rng.integers(N)), 0.0
    while True:
        better = np.flatnonzero(cost < cost[i])
        if len(better) == 0:
            return i, calls + np.sqrt(N)
        calls += np.sqrt(N / len(better))
        i = int(rng.choice(better))
```

```python tests
import numpy as np
rng = np.random.default_rng(7)
ok, calls = True, {}
for N in (256, 4096):
    runs = []
    for _ in range(120):
        c = rng.permutation(N).astype(float)
        i, k = minimum(c, rng); ok &= c[i] == 0; runs.append(k)
    calls[N] = np.mean(runs)
check(ok, "it always ends at the minimum")
check(3.2 < calls[4096] / calls[256] < 4.8, "16 times more items: about 4 times more calls")
check(calls[4096] < 45 / 4 * np.sqrt(4096), "below the proven bound")
```

**Line by line.** `flatnonzero` gives the indices of all better solutions. The expected cost of a round is $\sqrt{N/k}$ with $k$ better ones, so early rounds are cheap and the last ones, with $k = 1, 2, \dots$, dominate. The chance that rank $k$ is visited at all is only $\tfrac1{k+1}$, and $\sum_k\tfrac1{k+1}\sqrt{N/k}$ converges to a constant times $\sqrt N$. That's why no logarithm appears.
:::

## This module on one page

- Cost function → diagonal Hamiltonian → low-energy state.
- Annealing: change slowly from an easy Hamiltonian to the hard one. The gap decides how slowly.
- QAOA: alternate cost and mixer. $p\to\infty$ would be exact.
- On 3-regular graphs one layer guarantees a cut of 0.6924 of the maximum.
- No proof of an advantage for practical problems so far.

**Common mistakes**

| Mistake | Better |
|---|---|
| "Quantum computers solve NP-complete problems fast" | nobody expects that |
| Comparing with random guessing | compare with Goemans–Williamson or a modern solver |
| Penalty terms without checking them | too weak: invalid solutions; too strong: a rugged landscape |

## Challenge questions

**1.** Show that QAOA at depth $p$ with $\gamma_k = k\,\delta t/T$ and $\beta_k = (1 - k/p)\,\delta t$ approximates the adiabatic evolution, and explain why it should converge to the optimum as $p\to\infty$.

:::answer Answer
The adiabatic path $H(s) = (1-s)B' + sC$ (with $B' = -B$ so that $\ket+^{\otimes n}$ is the ground state) evolved for time $T$ in $p$ steps of $\delta t = T/p$ is approximated by the first-order product formula $\prod_ke^{-i\delta t(1-s_k)B'}e^{-i\delta ts_kC}$ with $s_k = k/p$ (Module 19). Each factor has the QAOA form with $\gamma_k = s_k\delta t$ and $\beta_k\propto(1-s_k)\delta t$ (the sign of $B'$ absorbed into $\beta$). As $p\to\infty$ with $T$ large enough for the adiabatic theorem, the Trotter error vanishes and the final state approaches the ground state of $C$, the optimum. Optimised angles can only do better than this particular choice, so $\lim_{p\to\infty}\max\expval C = C_{\max}$.
:::

**2.** Why does a ring of $n$ vertices give approximation ratio exactly $\frac{2p+1}{2p+2}$ at depth $p$ (for $n > 2p+1$)?

:::answer Answer
On a ring, the expectation of each edge term depends only on the radius-$p$ neighbourhood of that edge, which is a path of $2p+2$ vertices, the same for every edge when the ring is longer than that. So $\expval C = n\cdot c_p$, where $c_p$ is the best value achievable on that path, and the QAOA state on a path of $2p+2$ vertices can't distinguish a ring from a long line. Farhi et al. computed $c_p = \frac{2p+1}{2p+2}$ (for $p = 1$, $\frac34$); since the even ring's maximum cut is $n$, the ratio is $\frac{2p+1}{2p+2}$. The ring illustrates locality: no fixed depth reaches ratio 1 on large rings, even though the problem is trivial classically.
:::

**3.** A problem has $10^4$ binary variables with a dense QUBO matrix. Outline the resources a QAOA run would need on a nearest-neighbour superconducting chip, and why this is challenging.

:::answer Answer
A dense QUBO has about $n^2/2 = 5\times10^7$ couplings, so one cost layer needs that many $R_{ZZ}$ gates. Implementing all-to-all interactions on a 2D grid requires SWAP networks of depth $O(n)$ per layer, about $10^4$ layers of SWAPs, so a single QAOA layer would have depth around $10^4$ and over $10^8$ two-qubit gates. With error rates of $10^{-3}$ the output would be pure noise; even with error correction, the run time would be long compared with classical heuristics that handle such problems in seconds. Useful quantum optimisation will need sparse problems, hardware-native connectivity (or long-range connectivity as in ion and atom platforms), and fault tolerance.
:::

## Plan your project: QAOA for MaxCut on 3-regular graphs

You will run QAOA up to depth 6 on random 3-regular graphs with 12 vertices, using exact simulation, and study approximation ratios, success probabilities, parameter schedules and transferability.

**What to build.**

1. A random 3-regular graph (`networkx.random_regular_graph(3, 12, seed=5)`), its cost vector, and its maximum cut by brute force.
2. QAOA optimisation for $p = 1..6$: BFGS on $-\expval C$, starting $p = 1$ at $(\gamma, \beta) = (0.6, 0.4)$ and each later depth from the INTERP extension of the previous optimum.
3. For each $p$: approximation ratio $\expval C/C_{\max}$, probability of sampling an optimal cut, and the angle schedule.
4. **Transfer**: apply the depth-3 angles, unchanged, to 20 other random 3-regular graphs with 12 vertices, and compare with re-optimised values.
5. **Classical baseline**: one-flip local search from 100 random starts (flip any vertex that improves the cut until none does).

**Plan before you code.** How many bitstrings must be stored, and how much memory is that? Why should INTERP beat random restarts? What does a "probability of an optimal cut" of $P$ mean for the number of samples you need?

**Milestones.** (1) Brute-force optimum. (2) The depth table. (3) Transfer statistics. (4) Classical comparison.

:::answer Full solution with line-by-line explanation
```python
import numpy as np, networkx as nx
from scipy.optimize import minimize


def cost_vector(n, edges):
    z = np.arange(2 ** n)
    bits = (z[:, None] >> np.arange(n)) & 1
    return sum(bits[:, i] ^ bits[:, j] for i, j in edges).astype(float)


def qaoa_state(gammas, betas, n, C):
    psi = np.ones(2 ** n, complex) / np.sqrt(2 ** n)
    for g, b in zip(gammas, betas):
        psi = psi * np.exp(-1j * g * C)
        t = psi.reshape([2] * n)
        c, s = np.cos(b), -1j * np.sin(b)
        for q in range(n):
            a0, a1 = np.take(t, 0, axis=q), np.take(t, 1, axis=q)
            t = np.stack([c * a0 + s * a1, s * a0 + c * a1], axis=q)
        psi = t.reshape(-1)
    return psi


def expectation(x, n, C):
    p = len(x) // 2
    return float(np.abs(qaoa_state(x[:p], x[p:], n, C)) ** 2 @ C)


def interp(v):                                     # depth p -> p + 1 (Zhou et al. 2020)
    p = len(v)
    return np.interp(np.linspace(0, 1, p + 1), np.linspace(0, 1, p), v)


n = 12
G = nx.random_regular_graph(3, n, seed=5)
edges = list(G.edges()); C = cost_vector(n, edges); cmax = C.max()
print(f"{len(edges)} edges, maximum cut {cmax:.0f}")

x = np.array([0.6, 0.4]); best_x = {}
for p in range(1, 7):
    if p > 1:
        x = np.concatenate([interp(x[:p - 1]), interp(x[p - 1:])])
    res = minimize(lambda v: -expectation(v, n, C), x, method="BFGS")
    x = res.x; best_x[p] = x.copy()
    P = np.abs(qaoa_state(x[:p], x[p:], n, C)) ** 2
    print(f"p = {p}: ratio {-res.fun / cmax:.4f}, P(optimal cut) {P[C == cmax].sum():.3f}, "
          f"gamma {np.round(x[:p], 2)}, beta {np.round(x[p:], 2)}")

ratios_transfer, ratios_opt = [], []
for seed in range(100, 120):
    Gs = nx.random_regular_graph(3, n, seed=seed); Cs = cost_vector(n, list(Gs.edges()))
    ratios_transfer.append(expectation(best_x[3], n, Cs) / Cs.max())
    ratios_opt.append(-minimize(lambda v: -expectation(v, n, Cs), best_x[3], method="BFGS").fun / Cs.max())
print(f"\ndepth-3 angles transferred to 20 new graphs: ratio {np.mean(ratios_transfer):.4f} ± {np.std(ratios_transfer):.4f}; "
      f"re-optimised: {np.mean(ratios_opt):.4f}")

rng = np.random.default_rng(0)
adj = [list(G.neighbors(v)) for v in range(n)]
found = []
for _ in range(100):
    s = rng.integers(0, 2, n)
    improved = True
    while improved:
        improved = False
        for v in range(n):
            gain = sum(1 if s[u] == s[v] else -1 for u in adj[v])   # flipping v cuts same-side edges
            if gain > 0:
                s[v] ^= 1; improved = True
    found.append(sum(s[i] != s[j] for i, j in edges))
print(f"one-flip local search, 100 starts: mean ratio {np.mean(found) / cmax:.4f}, best {max(found):.0f} of {cmax:.0f}")
```

**Simulation.** $2^{12} = 4096$ amplitudes take a few kilobytes, so exact simulation is instantaneous. The functions are those of the exercise.

**Depth table.** The ratio climbs from about $0.77$ at $p = 1$ to about $0.95$ at $p = 6$, and the probability of sampling an optimal cut from about 2 % to about 65 %. The angles form a smooth anneal-like schedule: $\gamma$ increases and $\beta$ decreases with the layer index, which is exactly what INTERP exploits.

**Transfer.** Depth-3 angles from one graph give an average ratio of about $0.91$ on 20 new graphs, about one percentage point below re-optimising each graph ($0.92$): an instance of parameter concentration. Angles can be optimised once, classically, and reused, saving the noisy optimisation loop on hardware.

**Classical baseline.** One-flip local search from 100 random starts almost always finds the maximum cut of a 12-vertex graph; the average local optimum reaches about $0.92$ of the maximum, already better than depth-4 QAOA's expected value. Small instances are easy for classical heuristics, which is the general lesson: any claimed quantum advantage must be tested against strong classical solvers on instances large enough to be hard for them.
:::

## The research frontier

- **Fault-tolerant optimisation**: careful end-to-end resource estimates (for example for LABS and for Max-$k$-SAT) quantify when QAOA plus amplitude amplification could beat classical solvers, typically needing thousands of logical qubits.
- **Warm starts and hybrid methods**: QAOA initialised from classical relaxations (Egger et al. 2021), recursive QAOA, and quantum-enhanced Markov chain Monte Carlo (Layden et al., *Nature* 2023).
- **Analog optimisation with neutral atoms**: Rydberg arrays natively encode maximum independent set problems on unit-disk graphs (Ebadi et al., *Science* 2022).

**Read next.** Farhi, Goldstone and Gutmann, "A quantum approximate optimization algorithm", arXiv:1411.4028 (2014). Zhou, Wang, Choi, Pichler and Lukin, *PRX* 10, 021067 (2020). Albash and Lidar, "Adiabatic quantum computation", *Rev. Mod. Phys.* 90, 015002 (2018). Abbas et al., "Challenges and opportunities in quantum optimization", *Nature Reviews Physics* 6, 718 (2024).

## Five books, one chapter

:::merge
all: Optimisation problems can be written as energies, and quantum mechanics offers several ways to lower them.
hidary | presents QAOA with a code example.
survey | treats combinatorial and continuous optimisation separately, with the best classical competitors and the adiabatic algorithm as a building block.
nc | gives the background: speeding up NP-complete problems by Grover's search, and what's impossible.
gentle | describes the adiabatic model as an alternative to circuits.
differ: The optimism varies strongly. Ask every source two questions: compared with which classical algorithm? And is the advantage proven, measured, or hoped for?
:::

**Further reading on this topic**

:::books
dewolf | Chapter 7 | Grover's search and its applications
lucas | the whole paper | Ising formulations of many NP problems, free
:::
