---
title: "Toolchains, Resource Estimation and Capstone"
part: Part VII · Hardware, Complexity and Practice
focus: ★★★ Core
time: 10 h + capstone
summary: From course code to real tools and real decisions. The software stack (OpenQASM 3, Qiskit, Cirq, PennyLane, Stim and PyMatching, OpenFermion, Qualtran, CUDA-Q) and how this course's conventions map onto them, including qubit ordering; transpilation for real devices (basis gates, layout, routing, optimisation) and its costs; fault-tolerant resource estimation, from Hamiltonian to physical qubits and run time; good practice for reproducible, honest quantum computing research; and a capstone that ties the course together. Capstone - an end-to-end resource estimate for the ground-state energy of a 2D quantum magnet with qubitized phase estimation on a surface-code machine, validated against exact diagonalisation on small lattices, plus a menu of research-style capstone projects.
tag: From the idea to a program that runs, and to a number you can defend.
first: 1,2,4
---

You now know the theory, the algorithms, the noise and its correction, and the hardware. This last module is about practice: the tools people use, the conventions that trip everyone up, how to estimate what a computation will really cost, and how to do work that holds up. It ends with a capstone that uses almost every part of the course.

:::start
plain: You now know the notes. This module is about playing in an orchestra: with the instruments other people use, in the right key, and so that somebody can check whether you played correctly.
can: move between Qiskit, Cirq and PennyLane
can: estimate the resources of an algorithm
can: plan a small research project
words: transpilation, quantum SDK, logical qubit, resource estimate, reproducibility, benchmark, random seed
:::

## 34.1 The software landscape

| Tool | What it is for |
|---|---|
| **OpenQASM 3** | the common circuit language: gates, classical control, mid-circuit measurement, timing |
| **Qiskit** (IBM) | circuits, transpiler, simulators (Aer), runtime primitives for IBM hardware |
| **Cirq** (Google) | circuits with explicit moments and device constraints, for Google hardware and research |
| **PennyLane** (Xanadu) | differentiable programming of quantum circuits; VQE and QML with autodiff |
| **Stim** + **PyMatching** | stabilizer simulation of error-correction circuits at millions of qubits, and fast matching decoders |
| **OpenFermion**, **PySCF** | molecular integrals and fermionic Hamiltonians mapped to qubits |
| **Qualtran**, **Azure QRE** | fault-tolerant algorithm building blocks and resource estimation |
| **CUDA-Q**, **qsim**, **tensor-network libraries** | GPU state-vector and tensor-network simulation |
| **tket** | an optimising compiler that targets many back ends |

This course's `qc.py` and JavaScript simulator are deliberately small and transparent, so you can read every line. For research, move to these tools: the concepts carry over unchanged.

**Qubit ordering.** In this course, as in Nielsen and Chuang, qubit 0 is the **leftmost** (most significant) qubit: $\ket{q_0q_1\cdots q_{n-1}}$. Qiskit uses the **opposite** convention: qubit 0 is the least significant bit, printed rightmost. The same circuit therefore produces state vectors that are bit-reversed permutations of each other, and measurement strings printed in reverse order. Cirq follows the left-to-right order of its qubit list.

:::exercise Convert between qubit-ordering conventions
Write `reverse_qubits(psi, n)` that permutes a state vector from big-endian (this course: qubit 0 is the most significant bit) to little-endian (Qiskit) or back, and `reverse_counts(counts)` that reverses every bitstring key in a dictionary of measurement counts.

```python starter
import numpy as np

def reverse_qubits(psi, n):
    return psi

def reverse_counts(counts):
    return counts
```

```python solution
import numpy as np

def reverse_qubits(psi, n):
    return np.asarray(psi).reshape([2] * n).transpose(list(range(n))[::-1]).reshape(-1)

def reverse_counts(counts):
    return {k[::-1]: v for k, v in counts.items()}
```

```python tests
import numpy as np
from qc import Circuit
c = Circuit(3); c.x(0)                     # this course: |100>, index 4
psi = c.state()
check(np.argmax(np.abs(psi)) == 4, "course convention: X on qubit 0 gives index 4")
check(np.argmax(np.abs(reverse_qubits(psi, 3))) == 1, "Qiskit convention: the same state has index 1")
rng = np.random.default_rng(0); v = rng.normal(size=16)
check(np.allclose(reverse_qubits(reverse_qubits(v, 4), 4), v), "reversing twice is the identity")
check(reverse_counts({"001": 7, "110": 3}) == {"100": 7, "011": 3}, "counts keys are reversed")
```

**Line by line.** Reshaping to $2\times\cdots\times2$ gives one axis per qubit, in this course's order; transposing the axes in reverse order and flattening renumbers the qubits from the other end. Bitstring keys just need reversing. Forgetting this conversion is the most common source of "wrong" results when comparing tools.
:::

## 34.2 Transpilation

A transpiler turns an abstract circuit into one the hardware can run (Module 09):

1. **Basis translation**: rewrite gates into the native set, such as $\{\sqrt X, R_z, \mathrm{CZ}\}$ or $\{R_x, R_y, R_{XX}\}$ (Module 32).
2. **Layout**: choose which physical qubit hosts each logical qubit, preferring good qubits and short distances.
3. **Routing**: insert SWAPs (three CNOTs each) so that every two-qubit gate acts on coupled qubits; minimal routing is NP-hard, and heuristics such as SABRE are standard.
4. **Optimisation**: cancel inverse pairs, merge rotations, resynthesise blocks, commute gates.
5. **Scheduling**: assign times, add dynamical decoupling to idle qubits.

Routing overhead often dominates: a circuit with all-to-all interactions on a line or grid can grow severalfold in two-qubit gates. Choose algorithms and ansätze that match the hardware's connectivity when you can.

:::challenge GHZ state on a line of qubits
target: state:|0000>+|1111>
gates: h,cx
max: 4
n: 4
coupling: 0-1,1-2,2-3

The device's qubits are coupled in a line 0–1–2–3. Prepare the 4-qubit GHZ state $\frac{1}{\sqrt2}(\ket{0000}+\ket{1111})$ using only CNOTs between coupled neighbours. The usual fan-out (CNOTs from qubit 0 to every other qubit) is not allowed here.

```qasm solution
h q[0];
cx q[0],q[1];
cx q[1],q[2];
cx q[2],q[3];
```
A CNOT chain passes the "copy" along the line: after $H$ and the first CNOT, qubits 0 and 1 are $\ket{00}+\ket{11}$; each further CNOT copies the (shared) value of the previous qubit into the next. This takes depth $n$; on a 2D grid, a tree of CNOTs spreading from the centre reaches depth $O(\sqrt n)$, and with mid-circuit measurement and feed-forward, constant depth is possible.
:::

:::exercise The cost of routing on a line
On a line of qubits, a CNOT between qubits at distance $k$ can be done by SWAPping one of them next to the other ($k-1$ SWAPs), applying the CNOT, and SWAPping back. Write `line_routing_cnots(gates)` returning the total number of CNOTs (3 per SWAP) for a list of `(control, target)` pairs, using this naive strategy without keeping qubits moved.

```python starter
def line_routing_cnots(gates):
    return len(gates)
```

```python solution
def line_routing_cnots(gates):
    total = 0
    for c, t in gates:
        k = abs(c - t)
        total += 1 + 2 * 3 * (k - 1)          # the CNOT, plus k - 1 SWAPs there and back
    return total
```

```python tests
check(line_routing_cnots([(0, 1), (2, 3)]) == 2, "neighbours need no routing")
check(line_routing_cnots([(0, 2)]) == 7, "distance 2: one SWAP there and back, 6 + 1")
qft_pairs = [(i, j) for i in range(8) for j in range(i + 1, 8)]
check(line_routing_cnots(qft_pairs) == 28 + 6 * sum(j - i - 1 for i, j in qft_pairs), "all pairs of 8 qubits")
check(line_routing_cnots(qft_pairs) > 10 * len(qft_pairs), "all-to-all interactions on a line cost more than 10 times as many CNOTs")
```

**Line by line.** Each CNOT between qubits $k$ apart costs itself plus $2(k-1)$ SWAPs, each three CNOTs. For all 28 pairs of 8 qubits (the interaction pattern of the QFT), this gives 364 CNOTs instead of 28. Smarter routing keeps qubits where they were moved and reorders gates; for the QFT on a line, a linear-depth "swap network" does everything with $O(n^2)$ gates and no extra overhead factor (Module 14).
:::

## 34.3 Fault-tolerant resource estimation

Before building or buying a quantum computer for a task, you estimate what it would cost. The pipeline connects nearly every module:

1. **Problem → logical algorithm**: for an energy, qubitized phase estimation (Modules 15, 19, 20). Cost: about $\frac{\pi\lambda}{2\epsilon}$ block-encoding queries.
2. **Block encoding → Toffoli count**: PREPARE and SELECT circuits, with QROM, unary iteration and arithmetic (Babbush et al. 2018). For $M$ Pauli terms, both cost $O(M)$ Toffolis.
3. **Logical qubits**: system register plus ancillas for selection, phase estimation and arithmetic.
4. **Surface code**: choose the distance that keeps the total logical failure below target (Module 24); add magic-state factories or cultivation for the Toffolis; add routing space.
5. **Output**: physical qubits and wall-clock time, which can be compared across algorithms and hardware.

:::widget resources
:::

:::exercise A minimal resource estimator
Write `estimate(logical_qubits, toffolis, p=1e-3, factories=4, target=0.01, cycle=1e-6)` returning `(d, physical_qubits, seconds)` with the same model as the widget: choose the smallest odd $d\ge3$ with $1.5\,Q\cdot\frac{T}{F}d\cdot0.1\,(p/0.01)^{(d+1)/2}\le$ target; physical qubits $= 1.5\cdot2d^2Q + 8d^2F$ (rounded down); time $= \frac{T}{F}\,d\cdot$ cycle.

```python starter
def estimate(logical_qubits, toffolis, p=1e-3, factories=4, target=0.01, cycle=1e-6):
    return 3, 0, 0.0
```

```python solution
def estimate(logical_qubits, toffolis, p=1e-3, factories=4, target=0.01, cycle=1e-6):
    if p >= 0.01:
        return None
    d = 3
    while True:
        cycles = toffolis / factories * d
        failure = 1.5 * logical_qubits * cycles * 0.1 * (p / 0.01) ** ((d + 1) / 2)
        if failure <= target:
            break
        d += 2
    physical = int(1.5 * 2 * d * d * logical_qubits + 8 * d * d * factories)
    return d, physical, cycles * cycle
```

```python tests
d, phys, secs = estimate(100, 1e8)
check(d % 2 == 1 and d >= 3, "odd distance")
check(estimate(100, 1e8, p=5e-4)[0] < d, "better hardware needs a smaller code")
check(estimate(100, 1e8, factories=8)[2] < secs, "more factories, shorter run")
check(estimate(1400, 6.5e9, factories=6)[0] == 29, "RSA-scale problem at p = 0.1 %: d = 29 in this model")
check(estimate(10, 1e6, p=0.02) is None, "above threshold")
```

**Line by line.** The number of code cycles is the number of Toffoli "rounds" ($T/F$, with $F$ factories working in parallel) times $d$ cycles per round. The failure probability is the logical error per qubit per cycle times the space-time volume (with the routing overhead). Distance grows until the volume times the error rate is below the target. Physical qubits combine data patches ($2d^2$ each, times the routing factor) and factories.
:::

## 34.4 Doing research that holds up

- **Baselines first.** Compare against the best classical method, not a convenient one: exact diagonalisation, DMRG, coupled cluster, QMC, tensor networks, simulated annealing, well-tuned neural networks.
- **Error bars.** Report shot counts, confidence intervals and the variance overheads of mitigation (Module 25); bootstrap when in doubt.
- **Reproducibility.** Fix random seeds, record device calibration data and transpiler settings, publish circuits in OpenQASM, and keep raw counts.
- **Scaling, not points.** A single size proves little; show how cost and accuracy scale, and where the crossover with classical methods would be.
- **Honest language.** "Utility", "advantage" and "supremacy" have specific meanings; say which resource (time, energy, samples) is compared, against which classical algorithm, with which assumptions.

:::quiz multi
Which practices make a quantum computing result more credible?
- [x] Comparing with the strongest available classical method at the same problem size
- [x] Reporting how results scale with system size
- [x] Publishing circuits, seeds and raw measurement counts
- [ ] Reporting only the best run out of many
- [ ] Using error mitigation without reporting its shot overhead
> Selecting the best run is a form of post-selection that inflates performance; mitigation without its overhead hides the real cost. Both are common pitfalls in published claims.
:::

## 34.5 Testing quantum programs

An ordinary test says "input 2, expect 4". A quantum program gives a different result each time, you can't look into it while it's running, and the right answer is often unknown. Nevertheless there are good tests:

1. **Small cases exactly.** For up to about 12 qubits, compute the whole unitary and compare it, up to a global phase, with what it should be.
2. **Properties instead of values.** $U^\dagger U = I$. The ancillas return to $\ket0$. The number of particles is conserved. The inverse circuit undoes the circuit.
3. **Two independent ways.** The same quantity by phase estimation and by exact diagonalisation; the same circuit in two libraries.
4. **Clifford versions of large circuits.** Replace every rotation by the nearest multiple of $\pi/2$. Then a stabilizer simulator can check even hundreds of qubits.
5. **Statistics instead of equality.** Compare counts with expected probabilities by the $\chi^2$ test.

The $\chi^2$ test sums up the squared deviations, each in units of what's expected:

$$\chi^2 = \sum_k\frac{(\text{observed}_k-\text{expected}_k)^2}{\text{expected}_k} .$$

If the program is right, $\chi^2$ is about the number of outcomes minus one. A value several times as large means: the difference isn't chance.

:::quiz single
A test compares counts from 1000 shots with exact probabilities and demands agreement within 0.1 %. It fails now and then. What's wrong?
- [ ] The program
- [ ] The random number generator
- [x] The test: 1000 shots scatter by about 1.6 %
- [ ] Nothing, one should repeat until it passes
> The standard error is about $\sqrt{0.25/1000}$. A test must allow for the scatter, or use a fixed seed. Repeating until it passes is the worst solution.
:::

:::exercise A test that knows statistics
Write `chi2_ok(counts, probs, limit=8.0)`: `counts` is a dictionary bit string → number, `probs` another one with the expected probabilities. Outcomes with probability 0 must not occur at all. Otherwise calculate $\chi^2$ and the number of degrees of freedom $k-1$ ($k$ = number of outcomes with positive probability), and return True if $\chi^2\le k-1+\texttt{limit}\cdot\sqrt{2(k-1)}$. (If $k = 1$, return True when nothing impossible occurred.)

```python starter
import math

def chi2_ok(counts, probs, limit=8.0):
    shots = sum(counts.values())
    return all(abs(counts.get(k, 0) / shots - p) < 0.001 for k, p in probs.items())
```

```python solution
import math

def chi2_ok(counts, probs, limit=8.0):
    shots = sum(counts.values())
    if any(n > 0 and probs.get(k, 0) <= 0 for k, n in counts.items()):
        return False
    possible = {k: p for k, p in probs.items() if p > 0}
    dof = len(possible) - 1
    if dof == 0:
        return True
    chi2 = sum((counts.get(k, 0) - shots * p) ** 2 / (shots * p) for k, p in possible.items())
    return chi2 <= dof + limit * math.sqrt(2 * dof)
```

```python tests
from qc import Circuit
import numpy as np
bell = {"00": 0.5, "11": 0.5}
check(all(chi2_ok(Circuit(2).h(0).cx(0, 1).run(1000, seed=s), bell) for s in range(40)), "a correct Bell circuit passes, whatever the seed")
check(not chi2_ok(Circuit(2).h(0).run(1000, seed=1), bell), "a forgotten CNOT is found")
check(not chi2_ok(Circuit(2).ry(np.pi / 2 + 0.3, 0).cx(0, 1).run(1000, seed=2), bell), "a wrong angle is found")
check(not chi2_ok({"00": 499, "11": 500, "01": 1}, bell), "an impossible outcome is found")
check(chi2_ok({"0": 100}, {"0": 1.0}), "a certain outcome")
```

**Line by line.** Even one count of an impossible outcome is a proof of an error (on a perfect simulator; on real hardware use the noisy probabilities). $\chi^2$ has the mean $k-1$ and the variance $2(k-1)$, so the limit lies eight standard deviations above the mean. That's generous on purpose: with few outcomes $\chi^2$ has a long tail, and a test that raises a false alarm every week is soon ignored. For small expected counts (below about 5) one should put outcomes together.
:::

## This module on one page

- The libraries differ in style, not in physics. Watch the order of qubits.
- Transpiling changes the circuit, not its meaning. Verify that.
- An estimate needs assumptions: error rate, cycle time, code, budget.
- Fix seeds, save versions, publish the code.
- State what the result *doesn't* show.

**Common mistakes**

| Mistake | Better |
|---|---|
| Bit strings read backwards | test with an asymmetric state such as $\ket{01}$ |
| Copying old example code | libraries change: note the version |
| Only the best run is reported | report all, or the median |

## Challenge questions

**1.** A collaborator's Qiskit simulation of your circuit gives probabilities that look scrambled compared with this course's simulator. What's the likely cause, and how do you check it?

:::answer Answer
Almost certainly qubit ordering. Qiskit treats qubit 0 as the least significant bit, so its state vector is a bit-reversed permutation of the course's, and its bitstrings print in reverse. Check with a one-gate circuit: $X$ on qubit 0 gives index 4 here (for 3 qubits) and index 1 in Qiskit. Then convert with `reverse_qubits` and `reverse_counts`, or reverse the qubit order when exporting the circuit.
:::

**2.** For a 2D transverse-field Ising model, why would a fault-tolerant ground-state calculation be a poor first target for quantum advantage, even though the resource estimate is modest?

:::answer Answer
The transverse-field Ising model on bipartite lattices is "stoquastic" (all off-diagonal elements in the computational basis are non-positive), so quantum Monte Carlo has no sign problem and computes its ground-state properties classically for thousands of spins. A quantum computer would offer no advantage there. Good targets are models where classical methods fail: frustrated magnets (J1–J2 Heisenberg, kagome), doped Hubbard models, or real-time dynamics, whose resource estimates are larger. The capstone uses the Ising model because it is easy to validate, and asks you to redo the estimate for a frustrated model.
:::

**3.** In the resource model, which knob reduces the physical qubit count most: halving the physical error rate, doubling the number of factories, or halving the Toffoli count?

:::answer Answer
The physical qubit count is dominated by $2d^2$ per logical qubit, and $d$ depends logarithmically on the space-time volume divided by the target, with a base set by $p/p_{\mathrm{th}}$. Halving $p$ from $10^{-3}$ to $5\times10^{-4}$ changes the suppression factor per $d\to d+2$ step from 10 to 20, which reduces $d$ by roughly 25–30 %, and the qubit count by about half. Halving the Toffoli count reduces the volume by 2, which typically lowers $d$ by at most one step. Doubling factories adds qubits (but shortens the run). So improving the physical error rate is by far the strongest lever, which is why hardware groups focus on it.
:::

## Capstone: an end-to-end resource estimate for a 2D quantum magnet

You will estimate the fault-tolerant cost of computing the ground-state energy per site of the 2D transverse-field Ising model, $H = -J\sum_{\langle ij\rangle}Z_iZ_j - h\sum_iX_i$ on an $L\times L$ torus with $J = 1$, $h = 3$ (the paramagnetic phase, close to the critical point $h_c\approx3.04$), to precision $10^{-3}J$ per site, and validate the inputs on small lattices.

**What to build.**

1. `tfim_terms(L)`: the list of $(c_j, P_j)$ Pauli terms ($2L^2$ $ZZ$ terms and $L^2$ $X$ terms).
2. **Validation**: for $L = 3$ and $L = 4$, the sparse Hamiltonian, the ground energy per site and the gap (with `eigsh`), to check that the model is set up correctly and that the gap is not tiny (which matters for state preparation).
3. **Logical cost** for $L = 4, 6, 8, 10, 16$: $\lambda = \sum_j|c_j|$; $\epsilon = 10^{-3}N$; queries $\frac{\pi\lambda}{2\epsilon}$; Toffolis per query $\approx2M + 4\log_2M$ for $M$ terms; logical qubits $\approx N + \lceil\log_2M\rceil + \lceil\log_2(10^3)\rceil + 20$.
4. **Physical cost** with the estimator above ($p = 10^{-3}$, 4 factories, 1 % failure, 1 μs cycles).
5. A short assessment: how would the numbers change for a frustrated model, and why would that be a better target?

**Milestones.** (1) Terms and validation. (2) The cost table. (3) The assessment.

:::answer Full solution with line-by-line explanation
```python
import numpy as np, scipy.sparse as sp, scipy.sparse.linalg as sla
from functools import reduce


def tfim_terms(L, J=1.0, h=3.0):
    N = L * L; idx = lambda r, c: (r % L) * L + (c % L)
    terms = []
    for r in range(L):
        for c in range(L):
            for dr, dc in ((0, 1), (1, 0)):                     # right and down neighbours (torus)
                p = ["I"] * N; p[idx(r, c)] = "Z"; p[idx(r + dr, c + dc)] = "Z"
                terms.append((-J, "".join(p)))
            p = ["I"] * N; p[idx(r, c)] = "X"
            terms.append((-h, "".join(p)))
    return terms


def sparse_hamiltonian(terms):
    P = {"I": sp.identity(2, format="csr"), "X": sp.csr_matrix([[0.0, 1.0], [1.0, 0.0]]),
         "Z": sp.csr_matrix([[1.0, 0.0], [0.0, -1.0]])}
    return sum(c * reduce(lambda a, b: sp.kron(a, b, format="csr"), [P[ch] for ch in s]) for c, s in terms)


def estimate(Q, T, p=1e-3, F=4, target=0.01, cycle=1e-6):
    d = 3
    while 1.5 * Q * (T / F * d) * 0.1 * (p / 0.01) ** ((d + 1) / 2) > target:
        d += 2
    return d, int(1.5 * 2 * d * d * Q + 8 * d * d * F), T / F * d * cycle


for L in (3, 4):
    terms = tfim_terms(L)
    E = sla.eigsh(sparse_hamiltonian(terms), k=2, which="SA")[0]
    print(f"L = {L}: {len(terms)} terms, E0/N = {E.min() / L ** 2:.5f}, gap = {abs(E[1] - E[0]):.3f}")

print("\n  L    N    lambda   queries    Toffolis   logical  d   physical qubits   run time")
for L in (4, 6, 8, 10, 16):
    N = L * L; terms = tfim_terms(L); M = len(terms)
    lam = sum(abs(c) for c, _ in terms)
    eps = 1e-3 * N                                            # 1e-3 J per site
    queries = np.pi * lam / (2 * eps)
    toffolis = queries * (2 * M + 4 * np.log2(M))
    logical = N + int(np.ceil(np.log2(M))) + int(np.ceil(np.log2(1e3))) + 20
    d, phys, secs = estimate(logical, toffolis)
    print(f"{L:3d}  {N:4d}  {lam:7.0f}   {queries:8.2e}   {toffolis:8.2e}   {logical:5d}  {d:2d}   {phys:12,d}      {secs:6.0f} s")
```

**Terms.** On a torus each site has a right and a down bond, giving $2L^2$ $ZZ$ terms, and one $X$ term: $M = 3N$ terms with $\lambda = 2N + 3N = 5N$.

**Validation.** For $L = 3$ and $4$, the energies per site ($-3.246$ and $-3.216$) and gaps ($1.4$ and $1.0$) confirm the Hamiltonian is built correctly and that, near but not at the critical point, the gap shrinks with size. Small gaps make the initial-state preparation harder (adiabatic preparation time scales as $1/\Delta^2$), a cost not included in the table.

**Cost table.** Because the target precision scales with $N$ (precision per site), the number of queries $\frac{\pi\cdot5N}{2\cdot10^{-3}N}\approx7.9\times10^3$ is the same for every size, and the Toffoli count grows linearly with $M$. Even the $16\times16$ case (256 spins) needs only about $10^7$ Toffolis, about 300 logical qubits, distance around 23 and roughly half a million physical qubits, running for about a minute. Modest, because the per-site precision target is forgiving and the Hamiltonian has few, simple terms.

**Assessment.** For this model the estimate is cheap, but so is the classical solution: the TFIM on a bipartite lattice is sign-free, and quantum Monte Carlo gives its energies to high precision at much larger sizes. A meaningful target would be, for example, the $J_1$–$J_2$ Heisenberg model on the square lattice near $J_2/J_1 = 0.5$, or the kagome Heisenberg antiferromagnet: three Pauli terms per bond instead of one ($\lambda$ about 3–4 times larger), the same number of logical qubits, a much harder initial-state problem (small gaps, possibly a spin liquid), and no sign-free QMC to compete with. Redoing this capstone for such a model, with a careful state-preparation strategy, is a research-level project in its own right.
:::

## More capstone projects (choose one)

Each builds on several modules; each has enough depth for a report or a workshop paper.

1. **Noisy versus mitigated versus error-corrected.** Take the Trotterised Ising dynamics of Module 19. Run it (a) noiselessly, (b) with depolarising noise, (c) with readout mitigation and ZNE (Module 25), and (d) encoded in a repetition or [[4,2,2]] code with post-selection (Module 23). Compare accuracy and total shot cost.
2. **Phase estimation for H₂ along the dissociation curve.** Combine Module 30's integrals with Module 15's iterative phase estimation, using the Hartree–Fock state at equilibrium and a better initial state at stretched geometries. How does the success probability change, and how would you choose initial states?
3. **Threshold of the surface code with measurement errors.** Extend Module 24's project to $d$ rounds of noisy syndrome measurement (a 3D matching graph), and estimate the phenomenological threshold (about 3 %).
4. **QAOA versus simulated annealing at scale.** Use Module 27's code with tensor-network or GPU state-vector simulation up to 24–28 qubits and compare time-to-solution against simulated annealing on random 3-regular MaxCut.
5. **Neutron spectra from quantum dynamics.** Extend Module 31's project to a 2D frustrated magnet on a $3\times4$ or $4\times4$ cluster, compute $S(q,\omega)$, and estimate the circuit depth a quantum computer would need to reach the same frequency resolution.
6. **A materials question of your own.** Choose a model relevant to your research (for example, an XXZ model with Dzyaloshinskii–Moriya interactions for a chiral magnet, or a kagome Hubbard model), build its qubit Hamiltonian, validate it by exact diagonalisation, and produce a full resource estimate.

## What next?

- **Textbooks**: Nielsen and Chuang, *Quantum Computation and Quantum Information*; Preskill's Physics 219 lecture notes; Wilde, *Quantum Information Theory*; Lin Lin's lecture notes on quantum algorithms for scientific computation.
- **Run on hardware**: IBM Quantum, Amazon Braket and Azure Quantum give access to superconducting, ion and atom devices; start with the small experiments from Modules 7, 11, 22 and 25.
- **Follow the field**: the arXiv quant-ph listing, *PRX Quantum*, *Quantum*, and the major collaborations' blogs and roadmaps.

Thank you for working through the course. Pick a capstone, start small, check everything against an exact answer, and then go beyond what the exact answer can reach.

**Read next.** Babbush et al., "Encoding electronic spectra in quantum circuits with linear T complexity", *PRX* 8, 041015 (2018). Beverland et al., "Assessing requirements to scale to practical quantum advantage", arXiv:2211.07629. Gidney, "How to factor 2048 bit RSA integers with less than a million noisy qubits" (2025). Harrigan et al., "Expressing and analyzing quantum algorithms with Qualtran", arXiv:2409.04643.

## Five books, one chapter

:::merge
all: You learn quantum computing by writing programs and by checking them.
hidary | compares the libraries and shows the same circuit in several of them.
wong | gives a practical introduction to programming, and advice about careers and next steps.
survey | teaches the most important professional skill: complete cost estimates from beginning to end.
differ: Code in printed books is often outdated. Learn the ideas there, and take the syntax from the current documentation.
:::

**Further reading on this topic**

:::books
qiskit | the documentation | IBM Quantum Learning: courses with current code, free
aaronson | the last chapters | How a researcher thinks about claims
:::
