---
title: "Nonlocality: Bell Inequalities and the CHSH Game"
part: Part II · Quantum Information
focus: ★★☆ Important
time: 7 h
summary: The experiment that rules out a classical explanation of quantum correlations. The EPR argument and local hidden variables; the CHSH inequality derived from scratch; the quantum violation 2√2 with the optimal measurement angles, and Tsirelson's bound proved with operator algebra; the CHSH game, where entangled players win 85.4 % against the classical 75 %; the GHZ–Mermin game, won with certainty; experiments, loopholes and the 2015 loophole-free tests; and what nonlocality buys you: device-independent randomness and cryptography, and self-testing. Project - certified randomness from CHSH data with finite statistics and noisy entanglement.
tag: The experiment that shows: the world can't be both local and predetermined.
first: 1,2,3,4
---

In 1935 Einstein, Podolsky and Rosen argued that quantum mechanics must be incomplete: the perfect correlations of an entangled pair, they said, must come from hidden properties carried by each particle. In 1964 John Bell showed that this idea makes a **testable prediction**: an inequality that every local hidden-variable theory obeys and quantum mechanics violates. Experiments since 1972, and decisively in 2015, side with quantum mechanics. For quantum computing this is not just philosophy. Bell violations certify that a device is truly quantum without trusting its inner workings, which is the basis of device-independent cryptography and certified randomness.

:::start
plain: Two players in separate rooms get random questions and win if their answers fit together. With any plan made beforehand they win at most three times out of four. With entangled qubits they win about 85 times out of 100. That has been tested.
can: derive the classical limit
can: play the CHSH game with quantum strategy
can: say what the experiments rule out
words: Bell inequality, CHSH game, local hidden variables, nonlocality, loophole, contextuality, entanglement
:::

## 11.1 Local hidden variables

A **local hidden-variable** (LHV) model says: the source gives the two particles a shared random variable $\lambda$ (the "instructions"). Alice's outcome depends only on her setting and $\lambda$, $A(a,\lambda) = \pm1$, and Bob's only on his, $B(b,\lambda) = \pm1$. The correlation is

$$E(a,b) = \int p(\lambda)\,A(a,\lambda)B(b,\lambda)\,d\lambda .$$

This is exactly how classical correlations work: two envelopes containing matching cards, opened far apart. The key assumptions are **locality** (Alice's result doesn't depend on Bob's setting) and **measurement independence** (the settings are chosen independently of $\lambda$).

## 11.2 The CHSH inequality

Take two settings per side, $a, a'$ and $b, b'$. For each $\lambda$, with outcomes $A, A', B, B'\in\{\pm1\}$,

$$AB + AB' + A'B - A'B' = A(B+B') + A'(B - B') .$$

One of $B+B'$ and $B-B'$ is 0 and the other is $\pm2$, so the expression is always $\pm2$. Averaging over $\lambda$ gives the **CHSH inequality** (Clauser, Horne, Shimony and Holt 1969):

$$\boxed{\,S = E(a,b) + E(a,b') + E(a',b) - E(a',b')\,,\qquad |S|\le 2\,}$$

## 11.3 The quantum violation

Share $\ket{\Phi^+}$ and measure the observable $A(\theta) = \cos\theta\,Z + \sin\theta\,X$ (spin along an angle $\theta$ in the $xz$ plane) on each side. Then

$$E(\theta_a, \theta_b) = \bra{\Phi^+}A(\theta_a)\otimes A(\theta_b)\ket{\Phi^+} = \cos(\theta_a-\theta_b).$$

With $\theta_a = 0$, $\theta_{a'} = \tfrac\pi2$, $\theta_b = \tfrac\pi4$, $\theta_{b'} = -\tfrac\pi4$ every term has magnitude $\tfrac{1}{\sqrt2}$ with the right sign:

$$S = \cos\tfrac\pi4 + \cos\tfrac\pi4 + \cos\tfrac\pi4 - \cos\tfrac{3\pi}4 = 2\sqrt2 \approx 2.83 > 2 .$$

**Tsirelson's bound.** No quantum strategy does better. Let $A, A', B, B'$ be observables with eigenvalues $\pm1$, so $A^2 = A'^2 = B^2 = B'^2 = I$, with Alice's commuting with Bob's. The **Bell operator** $\mathcal B = AB + AB' + A'B - A'B'$ satisfies

$$\mathcal B^2 = 4I - [A,A'][B,B'],$$

and $\lVert[A,A']\rVert\le 2$, $\lVert[B,B']\rVert\le2$, so $\lVert\mathcal B^2\rVert\le 8$ and $|S|\le\lVert\mathcal B\rVert\le2\sqrt2$. Equality needs Alice's observables to anticommute, and likewise Bob's: complementary measurements are essential.

:::widget chsh
:::

:::quiz single
With $\ket{\Phi^+}$ and measurements along angles in the $xz$ plane, what is $E(\theta_a,\theta_b)$ when Alice measures $Z$ ($\theta_a = 0$) and Bob measures $X$ ($\theta_b = \pi/2$)?
- [ ] 1
- [x] 0
- [ ] $-1$
- [ ] $\tfrac1{\sqrt2}$
> $E = \cos(0 - \pi/2) = 0$: a $Z$ result on one side says nothing about an $X$ result on the other. Directly: $\expval{ZX} = 0$ for $\ket{\Phi^+}$.
:::

:::quiz multi
Which statements about CHSH are true?
- [x] Every local hidden-variable model satisfies $|S|\le2$
- [x] Quantum mechanics can reach $|S| = 2\sqrt2$ and no more
- [ ] Any entangled state with any measurements violates the inequality
- [x] Reaching $2\sqrt2$ requires each party's two observables to anticommute
- [ ] A violation allows Alice to send a message to Bob faster than light
> Measuring all observables in the $Z$ basis (or using a weakly entangled or noisy state) can give $|S|\le2$. Tsirelson's bound follows from $\mathcal B^2 = 4I - [A,A'][B,B']$. The correlations are no-signalling: Bob's marginal statistics never depend on Alice's setting.
:::

:::challenge Rotate into the CHSH measurement bases
target: state:[[0.653281482438,0],[0.270598050073,0],[0.270598050073,0],[-0.653281482438,0]]
gates: h,ry,s,sdg
max: 2
n: 2
locked: h q[0]; cx q[0],q[1];

The pair $\ket{\Phi^+}$ is prepared (locked). On input $x = 1$ Alice measures $X$ ($\theta = \pi/2$); on input $y = 0$ Bob measures along $\theta = \pi/4$. Add one rotation per qubit that turns these into ordinary $Z$ measurements: use $H$ for Alice's $X$ measurement, and for Bob remember that measuring $A(\theta) = \cos\theta Z + \sin\theta X$ means rotating with $R_y(-\theta)$ first.

```qasm solution
h q[0];
ry(-pi/4) q[1];
```
$R_y(-\theta)$ rotates the measurement axis $(\sin\theta, 0, \cos\theta)$ back onto $z$, so Bob needs $R_y(-\tfrac\pi4)$. For Alice, $H$ swaps the $x$ and $z$ axes, so a $Z$ measurement after $H$ is an $X$ measurement ($R_y(-\tfrac\pi2)$ would also do it, with the outcome labels swapped). Measuring both qubits now gives outcomes with $P(a = b) = \tfrac{1+\cos(\pi/4)}2\approx 0.854$.
:::

## 11.4 The CHSH game

Recast as a game: a referee sends random bits $x$ to Alice and $y$ to Bob; without communicating, they return bits $a$ and $b$. They **win** if $a\oplus b = x\wedge y$: answers should agree unless both inputs are 1, in which case they should differ.

- **Classically**, the best strategy wins **75 %** of the time (always answer 0: win unless $x = y = 1$). No deterministic strategy wins all four cases (that would mean $a_0\oplus b_0 = a_0\oplus b_1 = a_1\oplus b_0 = 0$ but $a_1\oplus b_1 = 1$, and summing gives $0 = 1$), and shared randomness only mixes deterministic strategies.
- **Quantumly**, with $\ket{\Phi^+}$ and the angles above, every input pair is won with probability $\cos^2\tfrac\pi8 = \tfrac12+\tfrac{\sqrt2}4\approx\mathbf{85.4\%}$. In general the win probability is $\tfrac12 + \tfrac S8$.

The players can't communicate and gain no information about each other's inputs; they simply produce correlations stronger than any shared classical randomness can.

:::exercise The best classical strategy
Write `best_classical_win()` that enumerates all 16 deterministic strategies (Alice's answers $a_0, a_1$ and Bob's $b_0, b_1$) and returns the highest winning probability over uniform inputs.

```python starter
def best_classical_win():
    return 1.0
```

```python solution
from itertools import product

def best_classical_win():
    best = 0.0
    for a0, a1, b0, b1 in product((0, 1), repeat=4):
        A, B = (a0, a1), (b0, b1)
        wins = sum((A[x] ^ B[y]) == (x & y) for x in (0, 1) for y in (0, 1))
        best = max(best, wins / 4)
    return best
```

```python tests
check(abs(best_classical_win() - 0.75) < 1e-12, "the best deterministic strategy wins 3/4 of the time")
```

**Line by line.** A deterministic strategy is a pair of lookup tables: Alice's answer for each $x$, Bob's for each $y$. `product((0, 1), repeat=4)` enumerates all $2^4$ of them. For each, we count the input pairs where $a\oplus b = x\wedge y$ (with `^` as XOR and `&` as AND) and divide by 4. The maximum is $\tfrac34$. Randomised classical strategies are mixtures of these, so they can't do better: averaging never exceeds the maximum.
:::

:::exercise The quantum CHSH value
Write `chsh_value(theta_a0, theta_a1, theta_b0, theta_b1)` that builds the observables $A(\theta) = \cos\theta Z+\sin\theta X$, computes the four correlators $\bra{\Phi^+}A\otimes B\ket{\Phi^+}$ numerically, and returns $S$.

```python starter
import numpy as np

def chsh_value(ta0, ta1, tb0, tb1):
    return 2.0
```

```python solution
import numpy as np
from qc import X, Z, bell

def chsh_value(ta0, ta1, tb0, tb1):
    obs = lambda t: np.cos(t) * Z + np.sin(t) * X
    phi = bell(0)
    E = lambda ta, tb: np.real(np.vdot(phi, np.kron(obs(ta), obs(tb)) @ phi))
    return float(E(ta0, tb0) + E(ta0, tb1) + E(ta1, tb0) - E(ta1, tb1))
```

```python tests
import numpy as np
check_close(chsh_value(0, np.pi / 2, np.pi / 4, -np.pi / 4), 2 * np.sqrt(2), "the optimal angles give 2 sqrt2")
check_close(chsh_value(0, 0, 0, 0), 2, "all measurements in Z: S = 2, no violation")
rng = np.random.default_rng(0)
check(max(abs(chsh_value(*rng.uniform(-np.pi, np.pi, 4))) for _ in range(3000)) <= 2 * np.sqrt(2) + 1e-9, "3000 random angle choices never exceed Tsirelson's bound")
check_close(chsh_value(0.3, 0.3 + np.pi / 2, 0.3 + np.pi / 4, 0.3 - np.pi / 4), 2 * np.sqrt(2), "rotating all four angles together keeps 2 sqrt2")
```

**Line by line.** `obs(t)` is the spin observable along angle $t$; it has eigenvalues $\pm1$ because $(\cos t\,Z+\sin t\,X)^2 = I$ (the anticommutator of $Z$ and $X$ vanishes). `np.kron(obs(ta), obs(tb))` acts with Alice's observable on qubit 0 and Bob's on qubit 1, and the correlator is its expectation value. Only the angle **differences** matter, because $\cos(\theta_a-\theta_b)$ is what the state produces; the last test rotates everything by 0.3 and gets the same $S$.
:::

## 11.5 The GHZ–Mermin game: winning with certainty

Three players receive bits $x, y, z$ with $x\oplus y\oplus z = 0$ (so the input is one of 000, 011, 101, 110), and must answer bits $a,b,c$ with

$$a\oplus b\oplus c = x\vee y\vee z .$$

- **Classically** the best success probability is $\tfrac34$. Writing the four constraints and adding them gives $0 = 1$ modulo 2, so no deterministic strategy wins all four.
- **Quantumly**, share $\ket{\text{GHZ}} = \tfrac1{\sqrt2}(\ket{000}+\ket{111})$, and on input 0 measure $X$, on input 1 measure $Y$ (outcome $\pm1\to$ bit 0/1). Since $XXX\ket{\text{GHZ}} = +\ket{\text{GHZ}}$ and $XYY\ket{\text{GHZ}} = YXY\ket{\text{GHZ}} = YYX\ket{\text{GHZ}} = -\ket{\text{GHZ}}$, the product of outcomes is always right: **win with probability 1**.

The GHZ argument is an "all-versus-nothing" contradiction with local realism: every run is a counterexample, not just the statistics.

:::challenge The Mermin game measurement for inputs 011
target: state:|001>+|010>+|100>+|111>
gates: h,s,sdg
max: 5
n: 3
locked: h q[0]; cx q[0],q[1]; cx q[1],q[2];

The GHZ state is prepared (locked). On input $(x,y,z) = (0,1,1)$ the players measure $X$, $Y$, $Y$. Add the rotations that turn these into $Z$ measurements: $H$ for $X$, and $S^\dagger$ followed by $H$ for $Y$. Afterwards every outcome has **odd** parity, as the game requires ($0\vee1\vee1 = 1$).

```qasm solution
h q[0];
sdg q[1];
h q[1];
sdg q[2];
h q[2];
```
After the rotations, measuring $Z$ on each qubit is measuring $X\otimes Y\otimes Y$ on the GHZ state, whose eigenvalue is $-1$. So the three $\pm1$ outcomes always multiply to $-1$: an odd number of 1s. The target state is the equal superposition of the four odd-parity strings.
:::

:::exercise The Mermin game, quantum strategy
Write `mermin_win_probability()` that computes, for the GHZ state and the "X on 0, Y on 1" strategy, the average over the four allowed inputs of the probability that $a\oplus b\oplus c = x\vee y\vee z$. Use the fact that the parity of the bits is 0 with probability $\tfrac{1+\expval{P}}2$, where $P$ is the measured Pauli string.

```python starter
def mermin_win_probability():
    return 0.75
```

```python solution
import numpy as np
from qc import ket, expect

def mermin_win_probability():
    ghz = (ket("000") + ket("111")) / np.sqrt(2)
    total = 0.0
    for x, y, z in [(0, 0, 0), (0, 1, 1), (1, 0, 1), (1, 1, 0)]:
        P = "".join("Y" if bit else "X" for bit in (x, y, z))
        p_even = (1 + expect(ghz, P)) / 2          # probability that a ^ b ^ c = 0
        want_odd = x | y | z
        total += (1 - p_even) if want_odd else p_even
    return total / 4
```

```python tests
check(abs(mermin_win_probability() - 1) < 1e-12, "the GHZ strategy wins every round")
```

**Line by line.** For each input the string `P` is the product of the measured Paulis. Since each outcome bit $o$ corresponds to the eigenvalue $(-1)^o$, the product of the three eigenvalues is $(-1)^{a\oplus b\oplus c}$, and its average is $\expval P$, so $P(\text{even}) = \tfrac{1+\expval P}2$. The GHZ state gives $\expval{XXX} = +1$ (always even, as required for input 000) and $\expval{XYY} = \expval{YXY} = \expval{YYX} = -1$ (always odd, as required). Win probability 1.
:::

## 11.6 Experiments and loopholes

Bell tests started with Freedman and Clauser (1972) and Aspect (1982, with fast-switching settings). Three **loopholes** remained for decades:

- **Locality**: the settings must be chosen and the outcomes recorded fast enough that no light-speed signal could connect the two sides.
- **Detection**: if many particles go undetected, the detected subset can fake a violation, so detection efficiency must exceed a threshold (about 83 % for CHSH with maximally entangled states).
- **Freedom of choice**: the settings must be independent of the hidden variables (random number generators, or even light from distant quasars, have been used).

In **2015** three experiments (Delft with electron spins 1.3 km apart; Vienna and NIST with photons) closed the locality and detection loopholes simultaneously. The 2022 Nobel Prize in Physics went to Aspect, Clauser and Zeilinger for this line of work. Local hidden-variable theories, of the kind Einstein hoped for, are ruled out.

:::quiz multi
Which statements about Bell experiments are correct?
- [x] Closing the locality loophole needs spacelike separation between the setting choice on one side and the measurement on the other
- [x] Low detection efficiency can let a local model fake a violation
- [ ] A Bell violation proves that quantum mechanics allows faster-than-light signalling
- [x] Loophole-free violations were reported in 2015
- [ ] Bell's theorem assumes quantum mechanics is correct
> Bell's theorem constrains *any* local hidden-variable theory, without assuming quantum mechanics; experiments then show that nature violates the bound. The correlations remain no-signalling.
:::

## 11.7 What nonlocality is good for

- **Device-independent randomness.** If two separated devices violate CHSH, their outputs **cannot** be fully predictable to anyone, even to the manufacturer, because a predetermined output is a local hidden variable. The certified min-entropy per round is at least $1 - \log_2\!\big(1 + \sqrt{2 - S^2/4}\big)$ bits (Pironio et al. 2010): 1 bit at $S = 2\sqrt2$, 0 at $S = 2$. This gives randomness you don't have to trust.
- **Device-independent QKD.** Security of the key follows from the observed Bell violation alone, without modelling the devices (Module 12).
- **Self-testing.** Achieving $S = 2\sqrt2$ forces the state to be (equivalent to) a Bell pair and the measurements to be complementary Paulis. Near-maximal violation certifies near-ideal devices, a tool for benchmarking quantum hardware from the outside.
- **Complexity.** The quantum value of nonlocal games connects to the deepest results in complexity theory: $\mathsf{MIP}^* = \mathsf{RE}$ (2020) shows that entangled provers can convince a verifier of the answer to the halting problem.

:::quiz single
Two black-box devices produce a CHSH value $S = 2.5$ over many rounds. What can you certify?
- [ ] Nothing: black boxes could be programmed classically
- [x] Their outputs contain genuine randomness, at least $1 - \log_2(1+\sqrt{2 - 2.5^2/4})\approx 0.33$ bits per round
- [ ] They contain exactly one Bell pair each round
- [ ] They violate no-signalling
> Classical programs (local hidden variables) cannot exceed $S = 2$. The Pironio bound turns the observed violation into min-entropy. Only $S = 2\sqrt2$ certifies a perfect Bell pair; $S = 2.5$ certifies a partially entangled or noisy one.
:::

## 11.8 The magic square: a puzzle that can't be filled in

Bell's argument needs statistics. This one needs only counting (Mermin and Peres, 1990). Look at nine observables of two qubits:

| | | | product of the row |
|---|---|---|---|
| $X\otimes I$ | $I\otimes X$ | $X\otimes X$ | $+I$ |
| $I\otimes Z$ | $Z\otimes I$ | $Z\otimes Z$ | $+I$ |
| $X\otimes Z$ | $Z\otimes X$ | $Y\otimes Y$ | $+I$ |
| **product of the column:** $+I$ | $+I$ | $-I$ | |

The three observables in each row and each column commute, so they can be measured together, and their product is as shown.

Suppose each observable **had** a definite value, $+1$ or $-1$, before you look. Then write the values into the square. The product of all nine numbers, calculated by rows, is $(+1)(+1)(+1) = +1$. Calculated by columns, it's $(+1)(+1)(-1) = -1$. **The same nine numbers can't have two different products.** So such values don't exist.

This holds for *every* state, even for unentangled ones. The property behind it is called **contextuality**: the result of a measurement can't be thought of as a value that exists independently of what else is measured with it. It may be one of the sources of quantum speed-up: for systems with an odd number of levels, contextuality is exactly what magic states add to circuits that are otherwise easy to simulate (Howard and others, 2014). For qubits the picture is subtler, since the Pauli measurements of this square already show it.

**As a game.** A referee asks Alice for a row (three signs with product $+1$) and Bob for a column (product $+1$, $+1$ or $-1$). They win if they agree on the square where row and column cross. Classically they win at most 8 out of 9 times. With two Bell pairs they win always.

:::quiz single
What exactly does the magic square contradict?
- [ ] That measurements disturb a system
- [x] That every observable has a value which doesn't depend on what's measured along with it
- [ ] That commuting observables can be measured together
- [ ] That the qubits are entangled
> The argument uses only products of commuting operators. No state appears in it.
:::

:::exercise Verify the square, and the classical limit
Write `square_ok(sq)`: `sq` is a 3×3 list of Pauli strings. Return True if all entries within each row and column commute, the row products are $+I$, and the column products are $+I, +I, -I$. Then write `classical_best()`: the largest number of the nine (row, column) questions that a deterministic strategy can win. (Alice fixes three signs for each row, Bob for each column.)
:::hint Hint
For the second part: Alice's nine signs and Bob's nine signs, with the product rules. For each row there are 4 allowed answers, so 64 strategies each: 4096 pairs.
:::

```python starter
import numpy as np
from itertools import product
from qc import pauli

def square_ok(sq):
    return len(sq) == 3

def classical_best():
    return 9
```

```python solution
import numpy as np
from itertools import product
from qc import pauli

def square_ok(sq):
    M = [[pauli(s) for s in row] for row in sq]
    lines = [(M[i], 1) for i in range(3)] + [([M[i][j] for i in range(3)], -1 if j == 2 else 1) for j in range(3)]
    for (a, b, c), sign in lines:
        if not all(np.allclose(p @ q, q @ p) for p, q in ((a, b), (a, c), (b, c))):
            return False
        if not np.allclose(a @ b @ c, sign * np.eye(4)):
            return False
    return True

def classical_best():
    plus = [s for s in product((1, -1), repeat=3) if np.prod(s) == 1]
    minus = [s for s in product((1, -1), repeat=3) if np.prod(s) == -1]
    best = 0
    for rows in product(plus, repeat=3):
        for cols in product(plus, plus, minus):
            best = max(best, sum(rows[i][j] == cols[j][i] for i in range(3) for j in range(3)))
    return best
```

```python tests
good = [["XI", "IX", "XX"], ["IZ", "ZI", "ZZ"], ["XZ", "ZX", "YY"]]
check(square_ok(good), "the square of Mermin and Peres")
check(not square_ok([["XI", "IX", "XX"], ["IZ", "ZI", "ZZ"], ["XZ", "ZX", "II"]]), "a changed square is rejected")
check(classical_best() == 8, "no classical plan wins more than 8 of the 9 questions")
```

**Line by line.** `lines` lists the three rows and three columns with the sign that their product should have. Commuting is checked pair by pair. In the second function, `rows[i][j]` is Alice's sign for square $(i,j)$ and `cols[j][i]` is Bob's. If all nine agreed, both would describe the same filled square, which is impossible, so 8 is the maximum.
:::

## This module on one page

- Local hidden variables imply $|S|\le2$. Quantum mechanics reaches $2\sqrt2$.
- CHSH game: 75 % classically, $\cos^2(\pi/8)\approx85.4\,\%$ with entanglement.
- The GHZ game is won with certainty.
- The loopholes have been closed since 2015.
- No signal can be sent: each side alone sees randomness.

**Common mistakes**

| Mistake | Better |
|---|---|
| "Bell proved that quantum mechanics is right" | he found a limit for local theories; experiments decide |
| "Any entangled state violates it with any measurement" | the angles must be chosen well |
| "85 % means that Alice knows Bob's question" | she doesn't: only the comparison shows the correlation |

## Challenge questions

**1.** Verify $\mathcal B^2 = 4I - [A,A'][B,B']$ for $\mathcal B = AB + AB' + A'B - A'B'$ (with Alice's operators commuting with Bob's and all squaring to $I$).

:::answer Answer
Expand $\mathcal B^2 = (A(B+B') + A'(B-B'))^2$. The squares give $A^2(B+B')^2 + A'^2(B-B')^2 = (2I + BB' + B'B) + (2I - BB' - B'B) = 4I$. The cross terms give $AA'(B+B')(B-B') + A'A(B-B')(B+B')$. Now $(B+B')(B-B') = B'B - BB' = -[B,B']$ and $(B-B')(B+B') = BB' - B'B = [B,B']$. So the cross terms are $-AA'[B,B'] + A'A[B,B'] = -[A,A'][B,B']$. Hence $\mathcal B^2 = 4I - [A,A'][B,B']$. Each commutator has norm at most 2, so $\lVert\mathcal B\rVert^2\le 8$.
:::

**2.** For a Werner state with visibility $v$ (that is, $v\ketbra{\Phi^+}{\Phi^+} + (1-v)I/4$), find the visibility above which CHSH is violated. Is every entangled Werner state CHSH-violating?

:::answer Answer
Correlators scale by $v$, so $S_{\max} = 2\sqrt2\,v$, which exceeds 2 iff $v > 1/\sqrt2\approx 0.707$. Werner states are entangled for $v>\tfrac13$, so those with $\tfrac13 < v\le\tfrac1{\sqrt2}$ are entangled but violate no CHSH inequality. Werner (1989) even built a local hidden-variable model for all projective measurements for $v\le\tfrac12$. **Entanglement and nonlocality are different resources.**
:::

**3.** Show that the CHSH correlations are no-signalling: Bob's outcome distribution doesn't depend on Alice's setting.

:::answer Answer
Bob's marginal is $p(b\,|\,\theta_a,\theta_b) = \sum_a p(a,b\,|\,\theta_a,\theta_b) = \bra\psi(I\otimes P_b^{\theta_b})\ket\psi$, using $\sum_aP_a^{\theta_a} = I$. That expression has no $\theta_a$ in it. For $\ket{\Phi^+}$ it is $\tfrac12$ for every setting. Quantum correlations are a strict subset of all no-signalling correlations: the "PR box" wins the CHSH game with probability 1 while remaining no-signalling, but quantum mechanics cannot produce it (Tsirelson).
:::

## Plan your project: certified randomness from a Bell test

You will simulate a device-independent randomness experiment end to end, including noise and finite statistics.

**What to build.**

1. `run_chsh(n_rounds, v, rng)`: in each round pick $x, y$ uniformly, and sample outcomes $a,b$ from a Werner state of visibility $v$ measured at the optimal angles: $P(a = b) = \tfrac{1+v\cos(\theta_x-\theta_y)}{2}$ with uniformly random marginals. Return arrays $x, y, a, b$.
2. `estimate_S(x, y, a, b)`: estimate each $E(x,y)$ from the rounds with those inputs, combine into $\hat S$, and give its standard error.
3. Plot $\hat S$ and the certified min-entropy $H_{\min}(\hat S) = 1-\log_2(1+\sqrt{2-\hat S^2/4})$ against $v$, and find the critical visibility.
4. **Finite statistics.** For $v = 0.9$, how many rounds do you need before $\hat S - 3\sigma > 2$ (a convincing violation)? Use a **lower confidence bound** $S_{\text{low}} = \hat S - 3\sigma$ for the entropy; compute the total certified randomness $n\cdot H_{\min}(S_{\text{low}})$ for $n = 10^4, 10^5, 10^6$.

**Plan before you code.** Why use $\hat S - 3\sigma$ and not $\hat S$? What is the standard error of each $\hat E(x,y)$ in terms of the number of rounds with those inputs? Why does certifying randomness need the *inputs* themselves to be random? (Hint: otherwise the device could know them in advance.)

**Milestones.** (1) The simulator, with $E(x,y)$ matching $v\cos(\theta_x-\theta_y)$. (2) $\hat S$ with error bars. (3) The entropy curve and critical visibility. (4) The finite-statistics table.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import matplotlib.pyplot as plt

THETA_A, THETA_B = (0.0, np.pi / 2), (np.pi / 4, -np.pi / 4)


def run_chsh(n, v, rng):
    x, y = rng.integers(0, 2, n), rng.integers(0, 2, n)
    E = v * np.cos(np.array(THETA_A)[x] - np.array(THETA_B)[y])
    same = rng.random(n) < (1 + E) / 2
    a = rng.integers(0, 2, n)
    b = np.where(same, a, 1 - a)
    return x, y, a, b


def estimate_S(x, y, a, b):
    S, var = 0.0, 0.0
    for xi in (0, 1):
        for yi in (0, 1):
            m = (x == xi) & (y == yi)
            s = 1 - 2 * (a[m] ^ b[m])                      # +1 if equal, -1 if different
            E, n = s.mean(), m.sum()
            sign = -1 if (xi, yi) == (1, 1) else 1
            S += sign * E
            var += (1 - E ** 2) / n
    return S, np.sqrt(var)


def h_min(S):
    S = np.clip(S, 2, 2 * np.sqrt(2))
    return 1 - np.log2(1 + np.sqrt(2 - S ** 2 / 4))


rng = np.random.default_rng(1)
x, y, a, b = run_chsh(200000, 1.0, rng)
for xi in (0, 1):
    for yi in (0, 1):
        m = (x == xi) & (y == yi)
        print(f"E({xi},{yi}) = {np.mean(1 - 2 * (a[m] ^ b[m])):+.4f}   theory {np.cos(THETA_A[xi] - THETA_B[yi]):+.4f}")

vs = np.linspace(0.5, 1, 26)
Ss = [estimate_S(*run_chsh(100000, v, rng))[0] for v in vs]
print("critical visibility 1/sqrt2 =", round(1 / np.sqrt(2), 4))
fig, ax = plt.subplots(1, 2, figsize=(9, 3.4))
ax[0].plot(vs, Ss, "o", ms=3, label="simulated S"); ax[0].plot(vs, 2 * np.sqrt(2) * vs, label="2√2 v")
ax[0].axhline(2, c="k", ls=":"); ax[0].set_xlabel("visibility v"); ax[0].set_ylabel("S"); ax[0].legend()
ax[1].plot(vs, h_min(2 * np.sqrt(2) * vs)); ax[1].axvline(1 / np.sqrt(2), c="k", ls=":")
ax[1].set_xlabel("visibility v"); ax[1].set_ylabel("certified bits per round")
plt.tight_layout(); plt.show()

print("\nv = 0.9:")
for n in [1000, 10000, 100000, 1000000]:
    S, sig = estimate_S(*run_chsh(n, 0.9, rng))
    low = S - 3 * sig
    print(f"n = {n:8d}: S = {S:.4f} ± {sig:.4f}  lower bound {low:.4f}  violation {'yes' if low > 2 else 'no '}"
          f"  certified bits = {n * h_min(low) if low > 2 else 0:10.0f}")
```

**`run_chsh`.** The inputs are uniform random bits. For a Werner state measured at angles $\theta_x$, $\theta_y$, the outcomes are individually uniform, and they agree with probability $\tfrac{1+E}2$ with $E = v\cos(\theta_x-\theta_y)$. We sample Alice's bit uniformly and set Bob's equal or opposite accordingly. This reproduces the exact joint distribution of the quantum model.

**`estimate_S`.** For each input pair, the $\pm1$ product $s = (-1)^{a\oplus b}$ averages to $\hat E(x,y)$ with variance $(1-E^2)/n_{xy}$. The four estimates are independent (disjoint rounds), so their variances add, with $E(1,1)$ entering with a minus sign.

**`h_min`.** The Pironio et al. bound, clipped to the physically meaningful range $[2, 2\sqrt2]$: no certified randomness below 2, at most 1 bit per round at Tsirelson's bound.

**Results.** The four simulated correlators match $\pm0.7071$. $\hat S$ follows $2\sqrt2\,v$ and crosses 2 at $v = 1/\sqrt2\approx 0.707$; certified randomness appears only above that visibility. With $v = 0.9$, $S\approx2.546$, and the standard error is about $3.1/\sqrt n$ (each correlator uses only a quarter of the rounds). At $n = 1000$, $3\sigma\approx0.29$, and the violation is already clear ($S_{\text{low}}\approx 2.28$), but it certifies only about 120 bits. Certified randomness grows to about $3\times10^5$ bits at $10^6$ rounds, close to 0.3 bits per round, as $S_{\text{low}}$ approaches $\hat S$ and the per-round entropy approaches its asymptotic value $H_{\min}(2.546)\approx 0.31$.

**Why random inputs and a confidence bound.** If the inputs were predictable, a classical device could pre-program answers that fake the violation for those inputs. Using $\hat S$ instead of a lower confidence bound would over-claim randomness whenever statistical fluctuations push $\hat S$ up. Real experiments (Pironio et al. 2010; Liu et al. 2018 with loophole-free tests) use rigorous finite-size bounds such as entropy accumulation, but the structure is the same.
:::

## The research frontier

- **Device-independent cryptography in practice.** Device-independent QKD was demonstrated in 2022 (with trapped ions and with atoms over 400 m), but at very low rates. Improving rates and distances is an active experimental and theoretical problem.
- **Self-testing of quantum computers.** Using nonlocal games to certify that untrusted quantum devices perform the intended computation (verifiable delegated computation) connects Bell inequalities to cloud quantum computing.
- **Quantum correlations and complexity.** $\mathsf{MIP}^* = \mathsf{RE}$ also resolved Connes' embedding problem (negatively) and Tsirelson's problem about commuting versus tensor-product models of correlations, linking quantum information to operator algebras.

**Read next.** Brunner et al., "Bell nonlocality", *Rev. Mod. Phys.* 86 (2014). Hensen et al., "Loophole-free Bell inequality violation using electron spins separated by 1.3 kilometres", *Nature* 526 (2015). Pironio et al., "Random numbers certified by Bell's theorem", *Nature* 464 (2010). Mermin, "Quantum mysteries revisited", *Am. J. Phys.* 58 (1990).

## Five books, one chapter

:::merge
all: No theory with local, predetermined values can reproduce the correlations of entangled particles.
nc | derives the inequality in the calm style of a mathematics text.
gentle | tells the story of the EPR paradox and Bell's answer, and discusses possible objections.
wong | calculates one game completely, with all angles.
hidary | runs the test as a program.
differ: Physicists speak of inequalities, computer scientists of games. The game version is easier to remember, the inequality is what the laboratory measures. They're the same statement.
:::

**Further reading on this topic**

:::books
bernhardt | Chapter 5 | Bell's inequality in simple words
preskill | Chapter 4 | Nonlocality, with full derivations
:::
