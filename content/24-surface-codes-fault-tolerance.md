---
title: "Quantum Error Correction II: Surface Codes and Fault Tolerance"
part: Part IV · Noise, Errors and Fault Tolerance
focus: ★★★ Core
time: 12 h
summary: From codes that correct errors to computers that compute reliably with faulty parts. Fault-tolerant syndrome extraction, repeated measurement rounds and space-time decoding; the threshold theorem and concatenation; the surface code (layout, boundaries, logical operators, threshold, scaling Λ); decoders (matching, union-find, neural networks) and real-time decoding; logical gates (transversal gates and the Eastin–Knill theorem, lattice surgery); non-Clifford gates by magic state distillation and cultivation; experimental milestones to 2026; and resource estimates for useful algorithms. Project - the surface code's threshold: Monte Carlo simulation with a minimum-weight perfect matching decoder for distances 3 to 9.
tag: From faulty parts to a reliable machine: how the numbers work out.
first: 1,2,3
---

Module 23 assumed perfect syndrome measurements. In a real device, the circuits that measure stabilizers are built from the same faulty gates as everything else: a CNOT can fail and spread one error to two qubits, an ancilla can be misread, and a qubit can decay while waiting. **Fault tolerance** is the art of designing every step so that a small number of faults never becomes an uncorrectable error. Its central result, the **threshold theorem**, says that arbitrarily long quantum computations are possible if physical error rates are below a constant threshold. The **surface code** is the leading way to get there, and in 2024–2026 experiments crossed into the regime where it works as theory predicts.

:::start
plain: Build a wall of ordinary bricks, some of them cracked. If only a few are cracked, a thicker wall is safer. If too many are, a thicker wall just has more cracks. The surface code is such a wall, and the "too many" is its threshold.
can: explain the threshold
can: estimate how many physical qubits a logical one needs
can: say why T gates are expensive
words: surface code, error threshold, fault tolerance, decoder, magic state, lattice surgery, logical error rate, physical qubit
:::

## 24.1 Faulty measurements and space-time decoding

Three new problems arise when syndrome extraction is noisy:

1. **Measurement errors.** A single misread ancilla gives a wrong syndrome. The fix is to measure the stabilizers repeatedly, $d$ rounds or more, and decode **changes** in the syndrome (called *detection events*). A data error creates a pair of detection events separated in space; a measurement error creates a pair separated in time. Decoding becomes matching on a 3D space-time graph.
2. **Error propagation.** A CNOT copies $X$ errors from control to target and $Z$ errors from target to control. A fault on an ancilla in the middle of a weight-4 check can spread to two data qubits (a **hook error**). Surface-code circuits order their CNOTs so that hook errors run *perpendicular* to the logical operators, where they can't reduce the effective distance.
3. **Errors during correction and computation**, including leakage and idle errors.

A procedure is **fault tolerant** (to first order) if any single fault leads to at most one error in each code block, which the code can then correct.

## 24.2 The threshold theorem

**Theorem** (Aharonov and Ben-Or 1997; Knill, Laflamme and Zurek 1998; Kitaev 1997). For local stochastic noise with physical error rate $p$ below a threshold $p_{\mathrm{th}}$, any quantum circuit of size $N$ can be simulated with error $\epsilon$ using $O\big(N\,\mathrm{polylog}(N/\epsilon)\big)$ physical gates.

The simplest proof uses **concatenation**: encode each qubit in a code, encode each of those qubits again, and so on. If a fault-tolerant level-1 gadget fails only when two faults happen, its failure rate is $cp^2$. Defining $p_{\mathrm{th}} = 1/c$, after $k$ levels

$$p^{(k)} = p_{\mathrm{th}}\Big(\frac{p}{p_{\mathrm{th}}}\Big)^{2^k}:$$

**doubly exponential** suppression, at the cost of an exponential ($n^k$) blow-up in qubits, which is only polylogarithmic in $1/\epsilon$. Early thresholds from concatenated codes were around $10^{-5}$ to $10^{-4}$; the surface code raised this to about $1\,\%$.

:::exercise Concatenation and the threshold
Write `concatenated_rate(p, p_th, k)` from the formula above, and `levels_needed(p, p_th, target)` returning the smallest $k$ with $p^{(k)}\le$ `target` (or `None` if $p\ge p_{\mathrm{th}}$).

```python starter
def concatenated_rate(p, p_th, k):
    return p

def levels_needed(p, p_th, target):
    return 0
```

```python solution
def concatenated_rate(p, p_th, k):
    return p_th * (p / p_th) ** (2 ** k)

def levels_needed(p, p_th, target):
    if p >= p_th:
        return None
    k = 0
    while concatenated_rate(p, p_th, k) > target:
        k += 1
    return k
```

```python tests
check(abs(concatenated_rate(1e-3, 1e-2, 0) - 1e-3) < 1e-15, "level 0 is the physical rate")
check(abs(concatenated_rate(1e-3, 1e-2, 3) - 1e-10) < 1e-22, "three levels at p = p_th/10: 1e-2 * 1e-8")
check(levels_needed(1e-3, 1e-2, 1e-15) == 4, "four levels reach 1e-15 from p = p_th/10")
check(levels_needed(5e-3, 1e-2, 1e-15) == 6, "closer to threshold, more levels")
check(levels_needed(2e-2, 1e-2, 1e-6) is None, "above threshold, concatenation makes things worse")
```

**Line by line.** Each level squares the ratio $p/p_{\mathrm{th}}$, so after $k$ levels the exponent is $2^k$. Starting a factor of 10 below threshold, level 3 gives $10^{-2}\cdot10^{-8} = 10^{-10}$ and level 4 gives $10^{-18}$. At half the threshold, $(\frac12)^{2^k}$ needs $2^k\ge43$, so $k = 6$. Above threshold the ratio exceeds 1 and each level makes things worse: that is what "threshold" means.
:::

## 24.3 The surface code

The surface code (Kitaev 1997; Bravyi and Kitaev 1998; Dennis, Kitaev, Landahl and Preskill 2002) lays qubits on a 2D grid where every check acts on at most four **neighbouring** qubits. In the **rotated** layout used by experiments:

- $d^2$ data qubits on a $d\times d$ grid, and $d^2-1$ measure qubits, one per check: $2d^2-1$ physical qubits per logical qubit;
- $Z$-type and $X$-type weight-4 checks in a checkerboard, with weight-2 checks on the boundaries: $X$-type on two opposite edges and $Z$-type on the other two;
- logical $\bar X$ is a string of $X$s running between the two $X$-type boundaries, and $\bar Z$ a string of $Z$s between the $Z$-type boundaries; the shortest such strings have length $d$, so the distance is $d$.

Errors form strings; the syndrome lights up only at their **endpoints**. Decoding pairs up endpoints (or links them to a boundary) with the shortest plausible strings. Failure happens when error plus correction forms a string from one boundary to the opposite one, a logical operator.

:::widget surface
:::

**Things to try.** Place a single $X$ error: two checks light up (or one, at a boundary), and the decoder fixes it. Place $X$ errors on a vertical line of $\lceil d/2\rceil$ qubits from the top: the decoder takes the shorter way out, completing a top-to-bottom string, and fails. Run the Monte Carlo below and above about $p = 0.1$ to see the threshold.

**Below threshold**, the logical error rate per round behaves as

$$\epsilon_d\approx A\Big(\frac{p}{p_{\mathrm{th}}}\Big)^{(d+1)/2} = A\,\Lambda^{-(d+1)/2},\qquad \Lambda = \frac{p_{\mathrm{th}}}{p}.$$

Each increase of $d$ by 2 divides the error by $\Lambda$. With circuit-level noise, $p_{\mathrm{th}}\approx1\,\%$; with the code-capacity noise of the widget, about $10\,\%$.

:::quiz multi
Which statements about the rotated surface code are true?
- [x] It uses $2d^2-1$ physical qubits per logical qubit
- [x] All checks act on at most four nearest-neighbour qubits
- [x] Its threshold for realistic circuit noise is about 1 %
- [ ] Increasing $d$ always reduces the logical error rate
- [ ] An error is detected at every check it touches
> Larger codes help only below threshold; above it, more qubits mean more ways to fail. A string of errors flips the outcomes only of checks at its endpoints: each check in the middle of the string meets two errors, and their effects cancel.
:::

## 24.4 Decoders

A decoder must turn every round of detection events into a correction faster than the events arrive: about 1 μs per round for superconducting qubits. Otherwise a backlog grows without limit.

- **Minimum-weight perfect matching** (Edmonds' blossom algorithm; Dennis et al. 2002). The workhorse; PyMatching's sparse-blossom implementation (Higgott and Gidney 2023) handles millions of detection events per second.
- **Union-find** (Delfosse and Nickerson 2021): almost-linear time, slightly lower threshold, easy to put in hardware.
- **Belief propagation + ordered statistics** for quantum LDPC codes, and **correlated matching** that uses $Y$-error correlations.
- **Neural-network decoders**: AlphaQubit (Bausch et al., *Nature* 2024) learned from real Google data and beat matching decoders in accuracy; making such decoders fast enough for real time is active work.

## 24.5 Computing on encoded qubits

**Transversal gates** apply a gate qubit by qubit across code blocks, so a fault can't spread within a block. The Steane code has transversal $H$, $S$ and CNOT; the surface code has transversal CNOT between patches but not $H$ or $S$ in its usual form. The **Eastin–Knill theorem** (2009): no code that detects arbitrary single-qubit errors has a universal set of transversal gates. Some gate must be done another way.

**Lattice surgery** (Horsman, Fowler, Devitt and Van Meter 2012) performs logical operations by merging and splitting surface-code patches: measuring the joint operator $\bar Z_1\bar Z_2$ or $\bar X_1\bar X_2$ along a shared boundary. A logical CNOT is a merge and split in each basis, plus Pauli corrections. Clifford operations can also be tracked in software by updating the Pauli frame.

**Non-Clifford gates: magic states.** Clifford gates plus Pauli measurements are classically simulable (Gottesman–Knill), so a $T$ gate is essential. Fault-tolerant architectures prepare **magic states** $\ket A = T\ket+$ and consume them by **gate teleportation**: a CNOT, a measurement, and a classically controlled $S$ correction apply $T$ to the data.

:::challenge Teleport a T gate with a magic state
target: state:[[0.620545,0],[0.438793,0.438793],[0.239713,0.239713],[0,0.339005]]
locked: ry(1.0) q[0]; h q[1]; t q[1];
gates: cx,cp,h,s
max: 2
n: 2

The grey gates prepare a data state $\ket\psi = R_y(1)\ket0$ on $q_0$ and a magic state $\ket A = T\ket+$ on $q_1$. Without using a $T$ gate, apply $T$ to the data. In hardware you would measure $q_1$ and apply $S$ to the data when the outcome is 1; here, use the deferred-measurement form: a controlled-$S$ from $q_1$ onto $q_0$ (the gate `cp(pi/2)`). The target is $T\ket\psi\otimes\ket A$.

```qasm solution
cx q[0],q[1];
cp(pi/2) q[1],q[0];
```
After the CNOT (data → magic), the state is $\frac1{\sqrt2}\big[(a\ket0+\omega b\ket1)\ket0 + (\omega a\ket0+b\ket1)\ket1\big]$ with $\omega = e^{i\pi/4}$. The first branch is $T\ket\psi$. The second is $\omega\,T^\dagger\ket\psi$ up to normalisation, and $S T^\dagger = T$, so the controlled-$S$ fixes it. Afterwards both branches carry $T\ket\psi$, with ancilla amplitudes $1$ and $\omega$: the magic state reappears on $q_1$ in this deferred form, while in the measured version it is consumed.
:::

**Magic state distillation** (Bravyi and Kitaev 2005) turns many noisy magic states into fewer, better ones using a code with transversal $T$. The **15-to-1** protocol takes 15 states with error $p$ and outputs one with error about $35p^3$. **Magic state cultivation** (Gidney, Shutty and Jones 2024) grows a high-fidelity $T$ state inside a single surface-code patch, at a cost comparable to a CNOT, which cut the space devoted to "magic-state factories" dramatically in recent resource estimates.

:::exercise Magic state distillation
Write `distill(p, target)` for the 15-to-1 protocol ($p\mapsto35p^3$ per round): return the number of rounds needed to reach `target` and the number of raw magic states consumed per output state ($15^{\text{rounds}}$), ignoring failures. Return `None` if distillation doesn't improve $p$.

```python starter
def distill(p, target):
    return 0, 1
```

```python solution
def distill(p, target):
    if 35 * p ** 3 >= p:
        return None                      # above the distillation threshold, p = 1/sqrt(35)
    rounds = 0
    while p > target:
        p = 35 * p ** 3
        rounds += 1
    return rounds, 15 ** rounds
```

```python tests
check(distill(1e-3, 1e-7) == (1, 15), "from 1e-3, one round gives 3.5e-8 <= 1e-7")
check(distill(1e-3, 1e-15) == (2, 225), "two rounds give 35*(3.5e-8)^3 = 1.5e-21")
check(distill(1e-2, 1e-15) == (3, 3375), "from 1e-2: 3.5e-5, then 1.5e-12, then 1.2e-34")
check(distill(0.2, 1e-6) is None, "above 1/sqrt(35) = 0.169 distillation makes things worse")
```

**Line by line.** The loop applies the error map until the target is met; each round consumes 15 inputs per output, so $r$ rounds consume $15^r$ raw states. The threshold of the protocol is where $35p^3 = p$, i.e. $p = 1/\sqrt{35}\approx0.17$. In practice, raw magic states are first prepared with error close to the physical error rate, and the first round of distillation is often replaced by cultivation.
:::

## 24.6 Where experiments stand (2026)

- **Google Willow** (Acharya et al., *Nature* 638, 920, 2025): surface-code memories at distance 3, 5 and 7, with the logical error per cycle suppressed by $\Lambda = 2.14$ for each increase of $d$ by 2, reaching $0.143\,\%$ per cycle at distance 7 with 101 qubits, and a real-time decoder at distance 5. The distance-7 logical qubit outlived its best physical qubit by more than a factor of 2. Repetition codes up to distance 29 revealed rare correlated error bursts, about once per hour.
- **Trapped ions** (Quantinuum Helios, 98 qubits): 48 error-corrected and 94 error-detected logical qubits (March 2026), and in October 2026 a reported color-code memory at about $5\times10^{-6}$ error per round with $\Lambda\approx10$, though at round times about five orders of magnitude slower than superconducting circuits.
- **Neutral atoms** (Harvard/QuEra, Caltech, Atom Computing): tens of logical qubits with transversal gates and reconfigurable connectivity (Bluvstein et al., *Nature* 2024), and continuous operation of arrays with thousands of atoms.
- **Magic states and non-Clifford gates**: logical magic-state distillation and fault-tolerant non-Clifford gates above break-even have been reported on ions and neutral atoms in 2025.

**Resource estimates.** Factoring a 2048-bit RSA number is estimated at under a million physical qubits for under a week, assuming $0.1\,\%$ gate errors and a 1 μs surface-code cycle (Gidney 2025), down from 20 million qubits in 2019. Chemistry targets such as FeMoco need a few thousand logical qubits and billions of Toffoli gates (Module 19).

:::exercise Size a surface code
Using $\epsilon_d = A\,(p/p_{\mathrm{th}})^{(d+1)/2}$ with $A = 0.1$ and $p_{\mathrm{th}} = 0.01$, write `surface_code_size(p, target)` returning the smallest odd $d\ge3$ with $\epsilon_d\le$ `target` and the number of physical qubits $2d^2 - 1$.

```python starter
def surface_code_size(p, target):
    return 3, 17
```

```python solution
def surface_code_size(p, target, A=0.1, p_th=0.01):
    if p >= p_th:
        return None
    d = 3
    while A * (p / p_th) ** ((d + 1) / 2) > target * (1 + 1e-9):   # tolerance for rounding
        d += 2
    return d, 2 * d * d - 1
```

```python tests
check(surface_code_size(1e-3, 1e-6) == (9, 161), "p = 0.1%, target 1e-6: d = 9")
check(surface_code_size(1e-3, 1e-12) == (21, 881), "target 1e-12: d = 21")
check(surface_code_size(5e-3, 1e-12) == (73, 10657), "at p = 0.5% the code must be far bigger")
check(surface_code_size(2e-3, 1e-12)[0] < surface_code_size(4e-3, 1e-12)[0], "halving p shrinks the code a lot")
check(surface_code_size(0.02, 1e-6) is None, "no code helps above threshold")
```

**Line by line.** Each step $d\to d+2$ multiplies $\epsilon_d$ by $p/p_{\mathrm{th}}$. At $p = 10^{-3}$ ($\Lambda = 10$), $\epsilon_d = 0.1\cdot10^{-(d+1)/2}$, so $d = 9$ gives $10^{-6}$ and $d = 21$ gives $10^{-12}$. At $p = 5\times10^{-3}$ ($\Lambda = 2$), the same target needs $d = 73$ and about 10 700 qubits per logical qubit. This is why every factor of improvement in physical error rates matters so much: the overhead scales as $\log^2(1/\epsilon)/\log^2\Lambda$.
:::

## 24.7 How long does it take? Clock, reaction time, and time against space

Resource estimates give two numbers: qubits **and** hours. The time follows from three clocks:

1. **The code cycle**: one round of syndrome measurements. About 1 µs for superconducting qubits, about 1 ms for atoms and ions.
2. **The logical step**: $d$ code cycles, because measurements are faulty as well and must be repeated. With $d = 25$ and 1 µs, that's 25 µs.
3. **The reaction time**: a $T$ gate by magic state needs a measurement, the *decoded* result, and a correction that depends on it. Decoder and electronics need about 10 µs for this. $T$ gates that depend on each other can't be faster than one per reaction time.

So the fastest possible running time of an algorithm is

$$t_{\min}\approx(\text{T depth})\times t_{\text{reaction}},$$

and you reach it only with enough magic-state factories. With fewer factories, the running time is instead

$$t\approx\frac{\text{number of } T\text{ gates}}{\text{production rate of the factories}} .$$

**You can trade space for time**, up to that limit: twice the factories, half the time. This is why published estimates for the same algorithm can look so different.

:::quiz single
An algorithm has $10^{10}$ $T$ gates and a $T$ depth of $10^9$. The reaction time is 10 µs. What's the shortest possible running time?
- [ ] 10 seconds
- [x] About 3 hours
- [ ] About 28 hours
- [ ] There's no lower limit
> $10^9\times10\,\mu\text s = 10^4$ s. The total number of $T$ gates determines how many factories you need for it.
:::

:::exercise Space against time
Write `plan(t_count, t_depth, factories, d, cycle=1e-6, reaction=1e-5, rounds=6)`. One factory delivers one magic state every `rounds * d` cycles. Return the running time in seconds: the larger of "production time" and "reaction-limited time". Then `factories_needed(...)` with the same arguments (without `factories`): the smallest number for which the reaction time is the bottleneck.

```python starter
import math

def plan(t_count, t_depth, factories, d, cycle=1e-6, reaction=1e-5, rounds=6):
    return t_count * d * cycle

def factories_needed(t_count, t_depth, d, cycle=1e-6, reaction=1e-5, rounds=6):
    return 1
```

```python solution
import math

def plan(t_count, t_depth, factories, d, cycle=1e-6, reaction=1e-5, rounds=6):
    production = t_count * rounds * d * cycle / factories
    return max(production, t_depth * reaction)

def factories_needed(t_count, t_depth, d, cycle=1e-6, reaction=1e-5, rounds=6):
    return math.ceil(t_count * rounds * d * cycle / (t_depth * reaction) - 1e-9)
```

```python tests
check_close(plan(1e10, 1e9, 1, 25), 1.5e6, "one factory: 17 days", tol=1)
check_close(plan(1e10, 1e9, 1000, 25), 1e4, "very many factories: limited by the reaction time", tol=1e-3)
check(factories_needed(1e10, 1e9, 25) == 150, "150 factories reach the limit")
n = factories_needed(3e9, 1e8, 21)
check(plan(3e9, 1e8, n, 21) <= 1e8 * 1e-5 * (1 + 1e-9) < plan(3e9, 1e8, n - 1, 21), "one factory fewer is too few")
```

**Line by line.** `rounds * d * cycle` is the time per magic state. $k$ factories work in parallel. The maximum of the two times decides. With a slow platform (cycle 1 ms) everything takes a thousand times longer: try it. This trade-off is why the comparison of platforms in Module 32 isn't settled by the number of qubits alone.
:::

## This module on one page

- Below the threshold, more qubits mean fewer errors, exponentially.
- Surface code: threshold about 1 %, only neighbours interact, about $2d^2$ qubits per logical one.
- $p_L\approx0.1\,(p/p_{th})^{(d+1)/2}$.
- Clifford gates are cheap, $T$ gates need magic states.
- The decoder must be as fast as the machine.

**Common mistakes**

| Mistake | Better |
|---|---|
| "At the threshold it works" | you want to be ten times below it |
| Counting only memory | gates and magic states need space as well |
| "No gate set is transversal, so it's impossible" | magic states are the way round Eastin–Knill |

## Challenge questions

**1.** Explain why repeated syndrome measurement turns surface-code decoding into a 3D matching problem, and how many rounds are needed.

:::answer Answer
A data error persists, so it changes the syndrome once: the two adjacent checks flip and stay flipped. Comparing consecutive rounds, it creates two detection events at the same time, separated in space. A measurement error flips one outcome in one round only, so it creates two detection events at the same place in consecutive rounds, separated in time. Detection events are the endpoints of error strings in space-time, and the decoder matches them in a 3D graph with time as the third axis. To protect against strings of measurement errors running in the time direction, which would fake data errors, the number of rounds should be about $d$ before a logical measurement relies on the history; in a long computation the decoder runs continuously over a sliding window.
:::

**2.** Why can't the surface code have a transversal $T$ gate, and why doesn't this prevent universality?

:::answer Answer
The Eastin–Knill theorem forbids a universal transversal gate set for any code that detects all single-qubit errors, and for 2D topological stabilizer codes such as the surface code, the Bravyi–König theorem restricts locality-preserving (constant-depth) logical gates to the Clifford group. Universality comes from outside the transversal set: magic states are prepared, purified (by distillation or cultivation) and consumed by gate teleportation, which needs only Clifford operations, measurement and classical feed-forward, all of which the surface code supports fault tolerantly.
:::

**3.** Google measured $\Lambda\approx2$ on Willow. Estimate the distance and the number of physical qubits per logical qubit needed to reach $10^{-12}$ logical error per cycle, starting from $\epsilon_7 = 1.4\times10^{-3}$. How would $\Lambda = 4$ change this?

:::answer Answer
Each $d\to d+2$ divides the error by $\Lambda$. From $1.4\times10^{-3}$ to $10^{-12}$ is a factor of $1.4\times10^{9}$, which needs $\log_2(1.4\times10^9)\approx30.4$, i.e. 31 steps: $d = 7 + 62 = 69$, about $2\cdot69^2\approx9500$ physical qubits per logical qubit. With $\Lambda = 4$: $\log_4(1.4\times10^9)\approx15.2$, i.e. 16 steps, $d = 39$, about 3000 qubits. Doubling $\Lambda$ cuts the overhead by about a factor of 3 here, which is why improving physical error rates is the most powerful lever.
:::

## Plan your project: the surface code threshold

You will estimate the threshold of the rotated surface code under bit-flip noise by Monte Carlo simulation, with an exact minimum-weight perfect-matching decoder.

**What to build.**

1. `rotated_surface_code(d)`: the $Z$-type checks (they detect $X$ errors) as lists of data qubits, using the same layout as the widget: face $(i,j)$, $0\le i,j\le d$, is $Z$-type when $i+j$ is even; keep bulk faces and the weight-2 faces on the left and right edges.
2. The matching graph: one node per check plus one boundary node; each data qubit is an edge between the (one or two) checks it touches, or between a check and the boundary.
3. The decoder: shortest paths by BFS from each defect; a complete graph on the defects plus one boundary copy per defect (copies joined by zero-weight edges); `networkx.min_weight_matching`; flip the qubits on the matched paths.
4. Monte Carlo: for $d = 3,5,7,9$ and $p$ from 0.03 to 0.13, sample errors, decode, and count logical failures (odd parity of the residual on the top row, which anticommutes with $\bar Z$).

**Plan before you code.** Why does each defect need its own boundary copy? What does the crossing point of the curves tell you? Why is the crossing for this noise model much higher than the 1 % circuit-level threshold?

**Milestones.** (1) Code construction ($\frac{d^2-1}{2}$ $Z$ checks). (2) Decoder that always clears the syndrome. (3) Failure curves and the crossing.

:::answer Full solution with line-by-line explanation
```python
import numpy as np, networkx as nx
from collections import deque


def rotated_surface_code(d):
    checks = []
    for i in range(d + 1):
        for j in range(d + 1):
            if (i + j) % 2:
                continue                                   # Z-type faces only
            bulk = 1 <= i <= d - 1 and 1 <= j <= d - 1
            side = j in (0, d) and 1 <= i <= d - 1
            if bulk or side:
                checks.append([r * d + c for r, c in ((i - 1, j - 1), (i - 1, j), (i, j - 1), (i, j))
                               if 0 <= r < d and 0 <= c < d])
    return checks


def matching_graph(d, checks):
    B = len(checks)
    adj = [[] for _ in range(B + 1)]
    for q in range(d * d):
        fs = [k for k, c in enumerate(checks) if q in c]
        a, b = (fs[0], fs[1]) if len(fs) == 2 else (fs[0], B)
        adj[a].append((b, q)); adj[b].append((a, q))
    return adj, B


def bfs(adj, B, s):
    dist, par, Q = {s: 0}, {s: None}, deque([s])
    while Q:
        u = Q.popleft()
        if u == B and u != s:
            continue                                       # don't walk through the boundary
        for v, q in adj[u]:
            if v not in dist:
                dist[v] = dist[u] + 1; par[v] = (u, q); Q.append(v)
    return dist, par


def decode(adj, B, defects, n):
    trees = {s: bfs(adj, B, s) for s in defects}
    G = nx.Graph()
    for a in defects:
        G.add_edge(("d", a), ("b", a), weight=trees[a][0][B])
        for b in defects:
            if a < b:
                G.add_edge(("d", a), ("d", b), weight=trees[a][0][b])
                G.add_edge(("b", a), ("b", b), weight=0)
    flips = np.zeros(n, np.uint8)
    for u, v in nx.min_weight_matching(G):
        if u[0] == "b" and v[0] == "b":
            continue                                       # two unused boundary copies
        if u[0] == "b":
            u, v = v, u
        a, target = u[1], (B if v[0] == "b" else v[1])
        x = target
        while x != a:                                      # walk the BFS tree back to the defect
            x, q = trees[a][1][x]
            flips[q] ^= 1
    return flips


rng = np.random.default_rng(11)
ps = [0.03, 0.05, 0.07, 0.09, 0.11, 0.13]
results = {}
for d in (3, 5, 7, 9):
    checks = rotated_surface_code(d)
    adj, B = matching_graph(d, checks)
    H = np.zeros((len(checks), d * d), np.uint8)
    for k, c in enumerate(checks):
        H[k, c] = 1
    rates = []
    for p in ps:
        N, fail = 2000, 0
        for _ in range(N):
            e = (rng.random(d * d) < p).astype(np.uint8)
            defects = list(np.flatnonzero(H @ e % 2))
            if defects:
                e ^= decode(adj, B, defects, d * d)
            fail += e[:d].sum() % 2                        # residual crosses Z-bar (top row)?
        rates.append(fail / N)
    results[d] = rates
    print(f"d = {d}: " + "  ".join(f"p={p:.2f}: {r:.4f}" for p, r in zip(ps, rates)))
```

**Code and graph.** With faces indexed $(i,j)$ on a $(d+1)\times(d+1)$ grid of plaquette corners, $Z$ faces are those with $i+j$ even. Every data qubit in the bulk touches exactly two $Z$ faces; qubits on the top and bottom rows touch only one, because those edges carry $X$-type boundary checks. Those qubits become edges to the boundary node: an $X$ error there produces a single defect.

**Decoder.** Matching each defect either to another defect or to the boundary is a minimum-weight perfect matching problem once we add a private boundary copy for each defect: matching $a$ to its copy means "send $a$ to the boundary", and unused copies pair up among themselves at zero cost. Then each matched pair is converted into a correction by walking back along the BFS tree. The residual $e\oplus\mathrm{correction}$ always has an empty syndrome (a useful assertion while developing).

**Failure test.** $\bar Z$ is $Z$ on the top row; a residual $X$ string from the top to the bottom boundary crosses it an odd number of times, flipping the logical qubit.

**Results.** Below $p\approx0.09$, larger distances win: at $p = 0.03$ the failure rates fall from about 1 % ($d = 3$) to about $10^{-3}$ ($d = 9$). Above about $0.10$, larger codes lose. The curves cross near $p\approx0.09$–$0.10$, close to the known code-capacity threshold of about $10.3\,\%$ for matching decoders on the surface code (Wang, Harrington and Preskill 2003). Circuit-level noise (faulty measurements, gate errors spreading through syndrome circuits, and $d$ rounds of repeated measurement) lowers the threshold to about 1 %, which is where hardware operates. To go further, simulate circuit-level noise with Stim and decode with PyMatching on your own computer.
:::

## The research frontier

- **Beyond the surface code**: bivariate-bicycle and other quantum LDPC codes need long-range connectivity but can cut qubit overheads by 10× (Bravyi et al., *Nature* 627, 778, 2024); neutral atoms and ions can move qubits to provide it.
- **Real-time decoding at scale**: FPGA and ASIC matching and union-find decoders, and fast neural decoders, must keep up with million-qubit machines at microsecond cycle times.
- **Algorithmic fault tolerance and yoked codes**: reducing the number of syndrome rounds per logical operation, and protecting idle qubits more cheaply, lower the time and space costs of fault-tolerant algorithms.

**Read next.** Fowler, Mariantoni, Martinis and Cleland, "Surface codes: towards practical large-scale quantum computation", *PRA* 86, 032324 (2012). Dennis, Kitaev, Landahl and Preskill, "Topological quantum memory", *J. Math. Phys.* 43, 4452 (2002). Litinski, "A game of surface codes", *Quantum* 3, 128 (2019). Google Quantum AI, "Quantum error correction below the surface code threshold", *Nature* 638, 920 (2025).

## Five books, one chapter

:::merge
all: If physical errors are rare enough, computations of any length become possible at moderate extra cost.
nc | proves the threshold theorem with concatenated codes.
gentle | explains step by step how every operation must be built so that errors don't spread, using Steane's code.
survey | contains the present state: surface code, lattice surgery, logical gates and their costs.
hidary | reports on the first experiments.
differ: The two older books don't contain the surface code, or only as an outlook, although it now dominates. Learn the *principle* of fault tolerance from them, and today's method from the survey.
:::

**Further reading on this topic**

:::books
fowler | the whole paper | Surface codes: towards practical large-scale quantum computation, free
preskill | Chapter 7 | Error correction and fault tolerance
:::
