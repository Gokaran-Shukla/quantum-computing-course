---
title: "Quantum Complexity and Classical Simulation"
part: Part VII · Hardware, Complexity and Practice
focus: ★★ Important
time: 9 h
summary: What quantum computers can and cannot do, in principle and against real classical competition. Complexity classes (P, BPP, NP, BQP, QMA, PostBQP) and what is known about their relations; oracle separations; the local Hamiltonian problem and QMA-completeness; why NP-complete problems probably stay hard; sampling-based quantum advantage (boson sampling, IQP, random circuit sampling), cross-entropy benchmarking and the Porter–Thomas distribution; the classical simulation toolbox (state vectors, tensor networks and matrix product states, stabilizer methods and the T count, Pauli propagation) and its successes against advantage claims; noise as a route to classical simulability; and verifiable advantage. Project - random circuit sampling on 12 qubits: Porter–Thomas statistics, anti-concentration, linear cross-entropy as a fidelity estimator, entanglement saturation, and a stabilizer (CHP) simulator for the Clifford part.
tag: What quantum computers can do in principle, what they can't, and how far ordinary computers get.
first: 1,2,3
---

Every claim about "quantum advantage" is a claim about two things at once: what a quantum computer can do efficiently, and what no classical algorithm can. Complexity theory gives the language and the strongest evidence we have; classical simulation algorithms keep the claims honest. This module covers both.

:::start
plain: Some puzzles are hard to solve but easy to check, like a jigsaw. Complexity theory sorts puzzles by such properties. Quantum computers get a drawer of their own: larger than the classical one, but far from containing everything.
can: place BQP among P, NP and PSPACE
can: explain random circuit sampling
can: choose a classical simulation method
words: complexity class, BQP, NP-complete, sampling problem, tensor network, stabilizer simulation, quantum advantage
:::

## 33.1 Complexity classes

| Class | Informal meaning |
|---|---|
| **P** | solvable in polynomial time by a deterministic classical computer |
| **BPP** | solvable in polynomial time by a randomised classical computer with error ≤ 1/3 |
| **NP** | yes-answers have certificates checkable in polynomial time |
| **BQP** | solvable in polynomial time by a quantum computer with error ≤ 1/3 |
| **QMA** | yes-answers have *quantum* certificates (states) checkable by a quantum computer |
| **PostBQP** | BQP with post-selection; equal to **PP** (Aaronson 2005) |
| **PSPACE** | solvable with polynomial memory, any time |

**Known relations**: $\mathrm{BPP}\subseteq\mathrm{BQP}\subseteq\mathrm{PP}\subseteq\mathrm{PSPACE}$ (Bernstein and Vazirani 1993; Adleman, DeMarrais and Huang 1997). Factoring and discrete logarithm are in BQP (Module 16) but not known to be in BPP. Unconditional separations of BQP from BPP would imply $\mathrm P\ne\mathrm{PSPACE}$, which is far beyond current techniques; so all evidence is either **relative to oracles** (Simon's problem, Module 13; Raz and Tal 2019 showed an oracle relative to which BQP is not even in the polynomial hierarchy) or **conditional** on conjectures.

**NP-complete problems.** There is no evidence that $\mathrm{NP}\subseteq\mathrm{BQP}$. Brute-force search gains only a square root (BBBV, Module 17), and structure-exploiting quantum algorithms for SAT give polynomial improvements at best. Quantum computers are not expected to solve NP-complete problems efficiently.

**The local Hamiltonian problem** (deciding whether the ground energy of a $k$-local Hamiltonian is below $a$ or above $b$, with $b - a\ge1/\mathrm{poly}$) is **QMA-complete** (Kitaev 2002; for 2-local and even physically motivated lattice models later). So finding ground states is hard *even for quantum computers* in the worst case: quantum chemistry and materials algorithms (Modules 30–31) rely on good initial states and problem structure.

:::quiz multi
Which statements reflect current knowledge?
- [x] BQP is contained in PSPACE
- [x] Relative to some oracle, BQP is not contained in the polynomial hierarchy
- [ ] Quantum computers are known to solve NP-complete problems in polynomial time
- [x] Estimating ground-state energies of local Hamiltonians to inverse-polynomial precision is QMA-complete
- [ ] It has been proven unconditionally that BQP ≠ BPP
> An unconditional proof that BQP ≠ BPP would separate P from PSPACE, a major open problem. The strongest evidence for quantum speed-ups is oracle separations, conditional results (factoring is believed hard classically), and the failure of decades of classical algorithm design.
:::

## 33.2 Sampling and quantum advantage

**Why sampling.** Some distributions are easy to sample with a quantum computer but hard classically, assuming plausible conjectures: if a classical algorithm could sample them exactly (or to small multiplicative error), the polynomial hierarchy would collapse (Bremner, Jozsa and Shepherd 2010; Aaronson and Arkhipov 2011). Examples:

- **Boson sampling**: photons through a random linear-optical network; output probabilities are permanents of complex matrices, which are #P-hard to compute.
- **IQP circuits**: commuting diagonal gates between Hadamard layers.
- **Random circuit sampling (RCS)**: random single-qubit gates and entangling layers on a 2D grid.

**Verifying with cross-entropy.** For random circuits, the output probabilities follow the **Porter–Thomas** distribution $P(p) = 2^ne^{-2^np}$ once the circuit is deep enough. The **linear cross-entropy benchmark**

$$F_{\mathrm{XEB}} = 2^n\langle p_{\mathrm{ideal}}(x)\rangle_{x\sim\text{device}} - 1$$

is about 1 for ideal sampling, 0 for uniformly random bitstrings, and approximately the circuit fidelity for noisy devices. It needs the ideal probabilities of the sampled strings, which is classically expensive for large circuits, so it can be checked only on smaller or simplified versions.

**Experiments and responses.** Google's 2019 Sycamore experiment (53 qubits, depth 20) estimated 10 000 years for classical simulation; improved tensor-network contraction methods reduced classical simulation to hours or less on large GPU clusters by 2022 (Pan, Chen and Zhang). Later experiments raised the bar: USTC's Zuchongzhi processors, Google's 67- and 70-qubit runs (Morvan et al., *Nature* 634, 328, 2024), and photonic Gaussian boson sampling (Jiuzhang). Morvan et al. identified a "phase transition" in noise strength beyond which the output is spoofable classically, and stayed below it.

**Noise matters.** With a constant error rate per gate, the output approaches the uniform distribution exponentially in the number of gates, and Aharonov, Gao, Landau, Liu and Vazirani (2023) gave a polynomial-time classical algorithm for noisy random circuit sampling once the depth is large enough. Sampling advantage is therefore a window at intermediate depth with low noise, not a scalable route.

**Verifiable advantage.** Useful advantage should be checkable. Options include Shor's algorithm (trivially verifiable), **certified randomness** (a 2025 experiment on Quantinuum hardware generated randomness certified by classical supercomputer verification of RCS outputs), and interactive **proofs of quantumness** based on cryptographic trapdoors.

## 33.3 The classical simulation toolbox

:::widget simcost
:::

- **State vectors**: $2^n$ complex numbers, 16 bytes each: 16 GB for 30 qubits, 16 PB for 50. Fully general, hopeless beyond about 50 qubits.
- **Tensor networks**: contract the circuit as a network; the cost grows exponentially with its **treewidth**. **Matrix product states** handle states with limited entanglement (bond dimension $\chi\sim2^S$); 1D systems with area-law entanglement and shallow circuits are easy. Optimised contraction orders and slicing broke the early supremacy estimates.
- **Stabilizer methods**: Clifford circuits are simulable in polynomial time (Gottesman–Knill, Module 23); adding $t$ $T$ gates costs $2^{O(t)}$ through **stabilizer rank** decompositions (about $2^{0.23t}$ for approximate methods; Bravyi and Gosset 2016). So circuits with few non-Clifford gates are easy.
- **Pauli propagation and Feynman paths**: evolve observables in the Heisenberg picture and truncate high-weight Pauli terms; very effective for noisy circuits, where noise damps high-weight terms, and for the expectation values that utility experiments measure.
- **Free fermions and matchgates**, **Clifford perturbation**, **neural-network states** and **belief propagation on tensor networks** each cover further structured families.

A circuit is hard to simulate classically only if it is wide, deep, highly entangled, rich in non-Clifford gates and low in noise, all at the same time.

:::exercise A stabilizer simulator
Implement the core of the Aaronson–Gottesman (CHP) algorithm. A state is described by $n$ stabilizer generators, each stored as bits $x_i, z_i$ (the Pauli on qubit $i$ is $X^{x_i}Z^{z_i}$) and a sign bit $r$. Write `apply_h(S, q)`, `apply_s(S, q)` and `apply_cx(S, c, t)` that update a list of generators `[[x, z, r], ...]` in place, and `stabilizers_of(n, gates)` that starts from $\ket{0^n}$ (generators $Z_i$) and returns the generators as strings like `"+XXX"`.

```python starter
def apply_h(S, q): pass
def apply_s(S, q): pass
def apply_cx(S, c, t): pass

def stabilizers_of(n, gates):
    return []
```

```python solution
def apply_h(S, q):
    for g in S:
        x, z = g[0], g[1]
        g[2] ^= x[q] & z[q]                      # H Y H = -Y
        x[q], z[q] = z[q], x[q]                  # X <-> Z

def apply_s(S, q):
    for g in S:
        x, z = g[0], g[1]
        g[2] ^= x[q] & z[q]                      # S Y S^dag = -X
        z[q] ^= x[q]                             # X -> Y, Y -> -X

def apply_cx(S, c, t):
    for g in S:
        x, z = g[0], g[1]
        g[2] ^= x[c] & z[t] & (x[t] ^ z[c] ^ 1)
        x[t] ^= x[c]                             # X on control spreads to target
        z[c] ^= z[t]                             # Z on target spreads to control

def stabilizers_of(n, gates):
    S = [[[0] * n, [1 if i == j else 0 for j in range(n)], 0] for i in range(n)]   # Z_i
    for g in gates:
        {"h": apply_h, "s": apply_s, "cx": apply_cx}[g[0]](S, *g[1:])
    out = []
    for x, z, r in S:
        p = "".join("I" if not a and not b else "X" if a and not b else "Z" if b and not a else "Y" for a, b in zip(x, z))
        out.append(("-" if r else "+") + p)
    return out
```

```python tests
import numpy as np
from functools import reduce
ghz = stabilizers_of(3, [("h", 0), ("cx", 0, 1), ("cx", 1, 2)])
check(ghz == ["+XXX", "+ZZI", "+IZZ"], f"GHZ stabilizers: {ghz}")
check(stabilizers_of(1, [("h", 0), ("s", 0)]) == ["+Y"], "S H |0> = |+i>, stabilised by +Y")
check(stabilizers_of(1, [("h", 0), ("s", 0), ("s", 0)]) == ["-X"], "S S H |0> = |->, stabilised by -X")
# check against state vectors on a random Clifford circuit
P = {"I": np.eye(2), "X": np.array([[0, 1], [1, 0]]), "Y": np.array([[0, -1j], [1j, 0]]), "Z": np.diag([1, -1])}
G = {"h": np.array([[1, 1], [1, -1]]) / np.sqrt(2), "s": np.diag([1, 1j])}
rng = np.random.default_rng(1); n = 4; gates = []; psi = np.zeros(16, complex); psi[0] = 1
def op(U, q): return reduce(np.kron, [U if i == q else np.eye(2) for i in range(n)])
def cx(c, t):
    M = np.zeros((16, 16))
    for b in range(16):
        bits = [(b >> (n - 1 - i)) & 1 for i in range(n)]
        if bits[c]: bits[t] ^= 1
        M[sum(v << (n - 1 - i) for i, v in enumerate(bits)), b] = 1
    return M
for _ in range(25):
    k = rng.integers(3)
    if k < 2:
        q = int(rng.integers(n)); gates.append((["h", "s"][k], q)); psi = op(G[["h", "s"][k]], q) @ psi
    else:
        c, t = rng.choice(n, 2, replace=False); gates.append(("cx", int(c), int(t))); psi = cx(int(c), int(t)) @ psi
ok = all(np.allclose(reduce(np.kron, [P[ch] for ch in s[1:]]) @ psi * (1 if s[0] == "+" else -1), psi) for s in stabilizers_of(n, gates))
check(ok, "every generator stabilises the state vector of a random 25-gate Clifford circuit")
```

**Line by line.** Conjugation by Clifford gates maps Pauli strings to Pauli strings, so each generator stays a single Pauli with a sign. $H$ swaps $X$ and $Z$ and flips the sign of $Y$; $S$ maps $X\to Y$ and $Y\to-X$. CNOT copies $X$ from control to target and $Z$ from target to control; its sign rule (from Aaronson and Gottesman 2004) accounts for the products of $Y$s that can appear. The final test checks every generator against an explicit state vector. Each gate costs $O(n)$ bit operations, so a million-qubit Clifford circuit is easy, which is how tools like Stim simulate error correction (Module 24). Measurements need a little more bookkeeping (the destabilizers), omitted here.
:::

## 33.4 Adding up all paths: little memory, a lot of time

Storing the state of $n$ qubits takes $2^n$ numbers. But one single amplitude can be calculated with hardly any memory at all. Feynman's picture says: *the amplitude is the sum over all paths*.

$$\bra yU_m\cdots U_1\ket x = \sum_{z_1,\dots,z_{m-1}}\bra yU_m\ket{z_{m-1}}\cdots\bra{z_1}U_1\ket x .$$

Go through the circuit recursively. A gate such as $H$ splits the path in two; $T$ or CNOT continues it without a split. If there are $h$ splitting gates, there are at most $2^h$ paths, and you only have to remember where you are.

| Method | Time | Memory |
|---|---|---|
| State vector | $m\,2^n$ | $2^n$ |
| Path sum | $2^h$ | $n + m$ |
| Tensor network | exponential in the "width" of the circuit | the same |

**What does it teach?** First, $\text{BQP}\subseteq\text{PSPACE}$: whatever a quantum computer does, a classical one can do with little *memory*, though perhaps with astronomical time. Second, where does the power of quantum computing come from? Not from the number of paths: a random classical algorithm has just as many. The difference is that the contributions have **signs and phases** and can cancel. If they're all positive, you can sample paths at random and estimate the sum. With cancellation, the sample is useless: it's the *sign problem* of quantum Monte Carlo.

:::quiz single
A circuit on 100 qubits has a million CNOT, $S$ and $T$ gates, but only 20 Hadamard gates. How hard is it to calculate one amplitude by path sum?
- [ ] Impossible, $2^{100}$
- [x] Easy: at most $2^{20}$ paths, a million steps each
- [ ] Impossible, because of the T gates
- [ ] It needs a quantum computer
> $T$ gates only multiply by a phase. For stabilizer methods they're the expensive ones, for path sums the Hadamards are. Each method has its own idea of "hard".
:::

:::exercise One amplitude, almost no memory
Write `amplitude(circuit, x, y, n)`: `circuit` is a list of `("h", q)`, `("t", q)`, `("cx", c, t)`. `x` and `y` are tuples of $n$ bits. Compute $\bra yU\ket x$ recursively, without ever creating a vector of length $2^n$.
:::hint Hint
Go backwards from the end, or forwards from $x$: at an $H$ on qubit $q$ with bit $b$, continue with bit 0 (factor $\tfrac1{\sqrt2}$) and with bit 1 (factor $\tfrac{(-1)^b}{\sqrt2}$).
:::

```python starter
import numpy as np

def amplitude(circuit, x, y, n):
    return 1.0 if tuple(x) == tuple(y) else 0.0
```

```python solution
import numpy as np

def amplitude(circuit, x, y, n):
    if not circuit:
        return 1.0 if tuple(x) == tuple(y) else 0.0
    (name, *q), rest = circuit[0], circuit[1:]
    x = list(x)
    if name == "t":
        phase = np.exp(1j * np.pi / 4) if x[q[0]] else 1.0
        return phase * amplitude(rest, x, y, n)
    if name == "cx":
        x[q[1]] ^= x[q[0]]
        return amplitude(rest, x, y, n)
    b, total = x[q[0]], 0
    for new in (0, 1):
        x[q[0]] = new
        total += (-1) ** (b & new) * amplitude(rest, x, y, n)
    return total / np.sqrt(2)
```

```python tests
import numpy as np
from qc import Circuit
def full(circuit, x, y, n):
    c = Circuit(n)
    for g, *q in circuit: getattr(c, g)(*q)
    idx = lambda b: int("".join(map(str, b)), 2)
    return c.unitary()[idx(y), idx(x)]
bell = [("h", 0), ("cx", 0, 1)]
check_close(amplitude(bell, (0, 0), (1, 1), 2), 1 / np.sqrt(2), "a Bell pair")
rng = np.random.default_rng(6); circ = []
for _ in range(22):
    k = rng.integers(3); a, b = rng.choice(4, 2, replace=False)
    circ.append(("h", int(a)) if k == 0 else ("t", int(a)) if k == 1 else ("cx", int(a), int(b)))
ys = [(0, 0, 0, 0), (1, 0, 1, 1), (0, 1, 1, 0)]
check_close([amplitude(circ, (0, 1, 0, 0), y, 4) for y in ys], [full(circ, (0, 1, 0, 0), y, 4) for y in ys], "a random circuit on 4 qubits")
big = [("h", 0)] + [("cx", i, i + 1) for i in range(59)]
check_close(amplitude(big, (0,) * 60, (1,) * 60, 60), 1 / np.sqrt(2), "a GHZ state on 60 qubits: impossible as a vector, easy as a path sum")
```

**Line by line.** The recursion follows the circuit gate by gate. Only $H$ calls itself twice. The current bits and the call stack are all that's stored, thus $n+m$ numbers. For the 60-qubit circuit there are two paths. A state vector would need $2^{60}$ entries, sixteen million terabytes.
:::

## This module on one page

- $\text P\subseteq\text{BPP}\subseteq\text{BQP}\subseteq\text{PSPACE}$.
- NP-complete problems are probably *not* in BQP.
- Sampling from random circuits is hard classically, but not useful by itself.
- Simulate: small → state vector; Clifford → stabilizers; little entanglement → tensor networks.
- An advantage is a moving target, since classical methods improve too.

**Common mistakes**

| Mistake | Better |
|---|---|
| "Quantum computers can compute the uncomputable" | they can't: a classical one can simulate them, slowly |
| Factoring is NP-complete | it's not known to be, and probably isn't |
| 50 qubits can never be simulated | it depends on circuit and depth |

## Challenge questions

**1.** Why does post-selection make quantum computers so powerful (PostBQP = PP), and why is this relevant to sampling hardness arguments?

:::answer Answer
Post-selection lets you condition on exponentially unlikely outcomes as if they were certain, which turns small amplitude differences into decisive ones; Aaronson showed this captures exactly PP, the class of problems decided by majority over exponentially many computation paths. Classically, post-selected randomised computation gives only PostBPP $\subseteq$ BPP$^{\mathrm{NP}}$, inside the polynomial hierarchy. If an efficient classical sampler matched a quantum circuit's output distribution to within multiplicative error, post-selecting it would put PP inside the polynomial hierarchy, collapsing the hierarchy by Toda's theorem. That is the core of the hardness arguments for IQP and boson sampling.
:::

**2.** Show that $F_{\mathrm{XEB}} = 2^n\sum_xq(x)p(x) - 1$ is 0 when the device outputs uniformly random strings and about 1 when it samples $p$ exactly from a Porter–Thomas distribution.

:::answer Answer
Uniform sampling: $\sum_x2^{-n}p(x) = 2^{-n}$, so $F = 2^n\cdot2^{-n} - 1 = 0$. Exact sampling: $F = 2^n\sum_xp(x)^2 - 1$. For Porter–Thomas, each $p(x)$ is distributed approximately as $2^{-n}$ times an exponential random variable with mean 1, whose second moment is 2, so $\sum_xp(x)^2\approx2^n\cdot2\cdot2^{-2n} = 2^{1-n}$ and $F\approx2 - 1 = 1$. For a noisy device whose output is $f\,p + (1-f)2^{-n}$, $F\approx f$: the XEB estimates the circuit fidelity, as the project confirms.
:::

**3.** A paper claims that a 100-qubit, depth-10 circuit on a superconducting chip is "beyond classical simulation". What questions would you check?

:::answer Answer
Which classical methods were tried, and with what resources? Shallow 2D circuits have a treewidth of about $\sqrt n\times d$, so tensor-network contraction may be feasible; how many non-Clifford gates are there; what is the noise level (Pauli propagation thrives on noise); what quantity is computed (sampling, or a few expectation values, which are often much easier); and can the output be verified? Many claims of this kind (including IBM's 2023 utility experiment) were followed within weeks by classical simulations that exploited exactly these features.
:::

## Plan your project: random circuit sampling on 12 qubits

You will reproduce the key statistics behind quantum-advantage experiments on a size you can simulate exactly.

**What to build.**

1. A random circuit generator on $n = 12$ qubits in a line: each layer applies a random single-qubit gate from $\{\sqrt X, \sqrt Y, \sqrt W\}$ to every qubit (never the same as in the previous layer on that qubit, as in Google's experiments), then CZ gates on alternating pairs of neighbours.
2. For depths 2–20: the output distribution, the entanglement entropy of the middle cut (in bits), and the second moment $2^n\sum_xp(x)^2 - 1$ (which is 1 for Porter–Thomas).
3. Sampling: draw 5000 bitstrings from the ideal distribution and 5000 uniformly; compute $F_{\mathrm{XEB}}$ for each.
4. Noise: for depth 20, sample from $f\,p + (1-f)2^{-n}$ with $f = 1, 0.5, 0.1, 0.01$ and show that $F_{\mathrm{XEB}}\approx f$.

**Plan before you code.** What should the maximum entanglement of the middle cut be (Page's formula for a random pure state)? Why is the second moment larger than 1 at small depth? How many samples do you need to estimate $F = 0.01$ to within 50 %?

**Milestones.** (1) Circuit generator and state. (2) Depth scan. (3) XEB for ideal and uniform samples. (4) XEB as a fidelity estimator.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

s2 = 1 / np.sqrt(2)
SQRT_X = s2 * np.array([[1, -1j], [-1j, 1]])
SQRT_Y = s2 * np.array([[1, -1], [1, 1]])
SQRT_W = s2 * np.array([[1, -np.sqrt(1j)], [np.sqrt(-1j), 1]])      # W = (X + Y)/sqrt 2
GATES = [SQRT_X, SQRT_Y, SQRT_W]


def apply1(psi, U, q, n):
    t = np.tensordot(U, psi.reshape([2] * n), axes=([1], [q]))
    return np.moveaxis(t, 0, q).reshape(-1)

def cz(psi, a, b, n):
    idx = np.arange(2 ** n)
    both = ((idx >> (n - 1 - a)) & 1) & ((idx >> (n - 1 - b)) & 1)
    return psi * np.where(both, -1, 1)

def random_circuit_state(n, depth, rng):
    psi = np.zeros(2 ** n, complex); psi[0] = 1
    last = [None] * n
    for d in range(depth):
        for q in range(n):
            g = rng.choice([k for k in range(3) if k != last[q]]); last[q] = g
            psi = apply1(psi, GATES[g], q, n)
        for q in range(d % 2, n - 1, 2):
            psi = cz(psi, q, q + 1, n)
    return psi

def middle_entropy(psi, n):
    s = np.linalg.svd(psi.reshape(2 ** (n // 2), -1), compute_uv=False)
    p = s ** 2; p = p[p > 1e-15]
    return float(-np.sum(p * np.log2(p)))


rng = np.random.default_rng(0); n = 12; N = 2 ** n
page = n / 2 - 1 / (2 * np.log(2))
print(f"Page value for a random state, 6|6 cut: {page:.2f} bits")
print("depth  S_mid(bits)  2^n sum p^2 - 1   XEB(ideal samples)  XEB(uniform samples)")
for depth in (2, 4, 6, 8, 12, 16, 20):
    psi = random_circuit_state(n, depth, rng)
    p = np.abs(psi) ** 2
    ideal = rng.choice(N, size=5000, p=p)
    uniform = rng.integers(0, N, 5000)
    print(f"{depth:5d}  {middle_entropy(psi, n):10.2f}  {N * np.sum(p ** 2) - 1:12.3f}"
          f"   {N * p[ideal].mean() - 1:14.3f}   {N * p[uniform].mean() - 1:16.3f}")

p = np.abs(random_circuit_state(n, 20, rng)) ** 2
for f in (1.0, 0.5, 0.1, 0.01):
    noisy = f * p + (1 - f) / N
    xs = rng.choice(N, size=100_000, p=noisy)
    print(f"device fidelity f = {f:4}: XEB = {N * p[xs].mean() - 1:.4f}")
```

**Circuit.** The three square-root gates are the single-qubit gates of Google's experiments; never repeating a gate on the same qubit avoids trivial cancellations. Alternating CZ layers on a line give a 1D brickwork (Google's used a 2D grid with four coupler patterns).

**Depth scan.** At depth 2–6 the state is not yet random: the entanglement grows by about one bit per layer, and the second moment exceeds 1 (the distribution is more "peaked" than Porter–Thomas, i.e. not anti-concentrated). From depth about 12 on, the middle-cut entropy saturates near Page's value of $5.28$ bits, and the second moment approaches 1: the Porter–Thomas regime.

**XEB.** Ideal samples give $F_{\mathrm{XEB}}\approx$ the second moment (so about 1 once anti-concentrated), and uniform samples give about 0 (within $\pm0.02$ for 5000 samples). For mixtures with fidelity $f$, the XEB reproduces $f$ to within about $0.005$ (two or three statistical standard deviations at $10^5$ samples), down to $f = 0.01$. Google's 2019 experiment measured $F_{\mathrm{XEB}}\approx0.002$ from millions of samples, which is why such tiny fidelities can still certify that the device did something non-trivial, and why classical spoofers only need to reach a similar tiny correlation with the ideal distribution.
:::

## The research frontier

- **Complexity of noisy and near-term devices**: the class NISQ (Chen, Cotler, Huang and Li 2022), and where noisy shallow circuits retain any advantage.
- **Pauli-path and tensor-network simulation**: continuing improvements that set the bar for every advantage claim, and rigorous results on when noisy circuits are classically simulable.
- **Useful, verifiable advantage**: certified randomness, quantum simulation tasks with checkable outputs, and the first fault-tolerant algorithms that are hard for any classical method.

**Read next.** Aaronson, *Quantum Computing since Democritus* (Cambridge, 2013). Hangleiter and Eisert, "Computational advantage of quantum random sampling", *Rev. Mod. Phys.* 95, 035001 (2023). Arute et al., "Quantum supremacy using a programmable superconducting processor", *Nature* 574, 505 (2019). Aaronson and Gottesman, "Improved simulation of stabilizer circuits", *PRA* 70, 052328 (2004).

## Five books, one chapter

:::merge
all: Quantum computers are probably stronger than classical ones, but not all-powerful.
nc | has a whole chapter on computer science, from Turing machines to complexity classes and the energy of computation.
wong | begins with classical complexity, so that the quantum classes have something to be compared with.
hidary | connects complexity with the thesis of Church and Turing and with random circuit sampling.
gentle | asks in its last chapter where the power of quantum computing comes from, and what doesn't explain it (section 33.4 here).
survey | contributes tensor networks, both as rivals and as an application.
differ: "Quantum parallelism" is a popular explanation that several of the books warn about. Entanglement, interference and contextuality are better candidates, but none of them alone is a sufficient explanation.
:::

**Further reading on this topic**

:::books
aaronson | the whole book | Quantum Computing since Democritus: complexity with wit
dewolf | Chapters 11 to 13 | Lower bounds and complexity classes
:::
