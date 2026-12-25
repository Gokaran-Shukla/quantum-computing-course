---
title: "Quantum Information Theory: Entropy, Compression and Channels"
part: Part VIII · The Complete Picture
focus: ★★★ In depth
time: 11 h
summary: How much information is there, and how much gets through? Shannon's entropy and data compression; von Neumann's entropy and its surprises; Holevo's bound on what a qubit can carry; Schumacher's quantum compression; capacities of noisy channels, classical and quantum; and the inequality on which all proofs rest. Project - compress qubits below one qubit per qubit
tag: Measure information, squeeze it to its smallest size, and send it through noise.
first: 1,2,3
---

Claude Shannon asked two questions in 1948: how far can a message be compressed, and how much can be sent through a noisy line? He answered both with one quantity, the entropy. This module asks the same questions about qubits.

:::start
plain: The word "the" can be shortened to a stroke, a rare word can't. Entropy measures how much shortening is possible in principle. For qubits there's an entropy as well, and it can do something impossible for ordinary messages: the whole can be better known than its parts.
can: calculate Shannon and von Neumann entropies
can: say how many bits a qubit can carry
can: explain compression by typical sequences
can: tell the different capacities of a channel apart
words: entropy, information theory, data compression, von Neumann entropy, Holevo bound, typical subspace, channel capacity, mutual information, coherent information
:::

## 36.1 Shannon's entropy

A source sends symbols with probabilities $p_1, p_2, \dots$ The **entropy**

$$H = -\sum_ip_i\log_2p_i$$

is measured in bits. It tells how uncertain you are before you look, or how much you learn on average by looking. A fair coin has $H = 1$. A coin that shows heads in 90 % of all throws has only $H = 0.47$.

**Why this formula?** Throw the 90 % coin a thousand times. Practically every sequence that occurs has about 100 tails. There are roughly $2^{0.47\cdot1000}$ of these **typical sequences**, out of $2^{1000}$ possible ones. So number them: 470 bits are enough instead of 1000. With fewer bits you'd have to drop most typical sequences and fail nearly always. That's Shannon's source coding theorem, together with its proof.

:::quiz single
A source sends A, B, C, D with probabilities ½, ¼, ⅛, ⅛. What's its entropy?
- [ ] 2 bits
- [x] 1.75 bits
- [ ] 1.5 bits
- [ ] 4 bits
> $\tfrac12\cdot1+\tfrac14\cdot2+2\cdot\tfrac18\cdot3 = 1.75$. The code 0, 10, 110, 111 reaches it exactly.
:::

## 36.2 Von Neumann's entropy, and what's strange about it

For a quantum source, $\rho$ takes the place of the probabilities:

$$S(\rho) = -\Tr\rho\log_2\rho = -\sum_i\lambda_i\log_2\lambda_i ,$$

with the eigenvalues $\lambda_i$. A pure state has $S = 0$, the maximally mixed state of $n$ qubits has $S = n$.

Now the surprise. Two classical variables always satisfy $H(A,B)\ge H(A)$: together there's at least as much uncertainty as in one part alone. For a Bell pair,

$$S(AB) = 0,\qquad S(A) = S(B) = 1 .$$

**You know everything about the whole and nothing about the parts.** The *conditional entropy* $S(B|A) = S(AB)-S(A)$ is then $-1$. A negative uncertainty! It has a precise meaning (Horodecki, Oppenheim and Winter, 2005): $S(B|A)$ is the number of qubits that Bob must send so that Alice has the complete state. If it's negative, they can do it without sending any qubits, and are left with entanglement in stock for later.

| | Classical | Quantum |
|---|---|---|
| Entropy | $0\le H\le\log d$ | $0\le S\le\log d$ |
| Conditional entropy | $\ge0$ | can be negative |
| Mutual information $I(A{:}B)$ | $\le\min(H_A,H_B)$ | $\le2\min(S_A,S_B)$ |

:::exercise Entropies of a pair
Write `info(rho, dA, dB)` for a density matrix on $A\otimes B$. Return a dictionary with the keys `"A"`, `"B"`, `"AB"` (entropies in bits), `"cond"` $= S(AB)-S(A)$ and `"mutual"` $= S(A)+S(B)-S(AB)$.

```python starter
import numpy as np

def info(rho, dA, dB):
    s = -np.sum(np.diag(rho).real * np.log2(np.diag(rho).real + 1e-15))
    return {"A": s / 2, "B": s / 2, "AB": s, "cond": s / 2, "mutual": 0.0}
```

```python solution
import numpy as np

def entropy(r):
    lam = np.linalg.eigvalsh(r)
    lam = lam[lam > 1e-12]
    return float(-np.sum(lam * np.log2(lam)))

def info(rho, dA, dB):
    t = np.asarray(rho).reshape(dA, dB, dA, dB)
    a, b, ab = entropy(np.einsum("ikjk->ij", t)), entropy(np.einsum("kikj->ij", t)), entropy(rho)
    return {"A": a, "B": b, "AB": ab, "cond": ab - a, "mutual": a + b - ab}
```

```python tests
import numpy as np
from qc import bell, density
r = info(density(bell(0)), 2, 2)
check_close([r["A"], r["B"], r["AB"], r["cond"], r["mutual"]], [1, 1, 0, -1, 2], "Bell pair")
r = info(np.diag([0.5, 0, 0, 0.5]), 2, 2)
check_close([r["cond"], r["mutual"]], [0, 1], "two coins glued together: classical correlation")
r = info(np.eye(4) / 4, 2, 2)
check_close([r["cond"], r["mutual"]], [1, 0], "two independent random bits")
rng = np.random.default_rng(1); g = rng.normal(size=(6, 6)) + 1j * rng.normal(size=(6, 6)); q = g @ g.conj().T; q /= np.trace(q)
r = info(q, 2, 3)
check(-1e-9 <= r["mutual"] <= 2 * min(r["A"], r["B"]) + 1e-9, "a random state on 2 x 3 levels obeys the bounds")
```

**Line by line.** The reshape gives four indices (row A, row B, column A, column B). Setting two of them equal and summing is the partial trace. Eigenvalues that are numerically zero are dropped, since $0\log0 = 0$.
:::

## 36.3 Holevo's bound: a qubit carries one bit

A qubit has two real parameters, infinitely many digits. Can Alice hide a library in it? She can, but Bob can't get it out. If she sends $\rho_x$ with probability $p_x$, whatever he measures, he learns at most

$$\chi = S\Big(\sum_xp_x\rho_x\Big)-\sum_xp_xS(\rho_x)\ \le\ \log_2d .$$

**One qubit, at most one bit** (Holevo, 1973). It takes nothing away from quantum computing: the state space is huge *inside* the computation, but the door to the outside is narrow.

Superdense coding (Module 10) seems to break the bound, since it brings two bits per qubit. It doesn't: Bob's entangled partner qubit is used as well, so two qubits reach him altogether.

:::quiz single
Alice sends $\ket0$ or $\ket+$, each with probability ½. How much can Bob learn at most, by Holevo?
- [ ] 1 bit
- [x] About 0.60 bits
- [ ] 0 bits
- [ ] 2 bits
> Both states are pure, so $\chi = S(\rho)$ with eigenvalues $\cos^2(\pi/8) = 0.854$ and 0.146: 0.60. A single measurement on one signal even reaches only about 0.40 bits; the bound is approached with joint measurements on many signals.
:::

## 36.4 Schumacher: compressing qubits

Alice has a long row of qubits, each $\ket0$ or $\ket+$ at random, but she *doesn't know which is which*. Can she pack them into fewer qubits so that Bob restores them almost perfectly? Benjamin Schumacher showed in 1995 that she can, down to $S(\rho)$ qubits per signal, and no further. (In this work the word *qubit* appeared for the first time.)

The idea is Shannon's, one level higher. $\rho^{\otimes n}$ has $2^n$ eigenvectors, but nearly all the weight lies on a **typical subspace** of dimension about $2^{nS}$. Alice measures only one question: "is the state in this subspace?" The answer is almost always yes, and then the state is hardly disturbed. She rotates the subspace into $nS$ qubits and sends those.

It works only because the signals **aren't orthogonal**. Two overlapping states are partly the same, and what's the same needn't be sent twice. The label ("0 or +?") has an entropy of one full bit, the state only 0.60.

:::quiz multi
Which statements about Schumacher compression are true?
- [x] Alice needn't know the individual states
- [ ] It works perfectly even for a single qubit
- [x] For orthogonal signals it becomes Shannon's compression
- [x] The error goes to zero for long blocks if the rate is larger than $S$
> For $n = 1$ the only choices are "send the qubit" or "send nothing". The gain appears for long blocks, as in Shannon's theorem.
:::

## 36.5 Noisy channels and their capacities

A classical channel has *one* capacity: the largest number of bits per use that arrive reliably. For a line that flips each bit with probability $p$ it's $1-H(p)$. A quantum channel has several, depending on what you want to send and what help you have:

| Capacity | Sends | Formula |
|---|---|---|
| $C$ | classical bits | Holevo information (maximised, over many uses) |
| $C_E$ | classical bits, with free entanglement | quantum mutual information. The only simple one |
| $P$ | secret bits | private information |
| $Q$ | qubits | coherent information $S(B)-S(E)$ |

For a channel that **loses** each qubit with probability $\epsilon$ and says so (the erasure channel), all is known: $C = 1-\epsilon$, but $Q = 1-2\epsilon$. If half of the qubits are lost, *no* quantum information can be sent, although classical messages still get through at rate ½. Why? With $\epsilon = \tfrac12$ the environment receives exactly as much as Bob. If Bob could reconstruct the state, so could the environment, and the state would have been cloned.

And there are effects without any classical counterpart: two channels that are both useless for qubits ($Q = 0$) can be useful **together** (superactivation, Smith and Yard, 2008).

:::exercise Coherent information of a dephasing line
A qubit loses its phase with probability $p$: $\mathcal E(\rho) = (1-p)\rho+pZ\rho Z$. Its quantum capacity is known: $Q = 1-H(p)$. Check it numerically. Write `coherent_info(p)`: send one half of a Bell pair through the channel and return $S(B)-S(AB)$, where $AB$ is the resulting pair. ($S(AB)$ equals the entropy of the environment.)

```python starter
import numpy as np
from qc import bell, density, partial_trace, von_neumann_entropy

def coherent_info(p):
    return 1 - 2 * p
```

```python solution
import numpy as np
from qc import bell, density, partial_trace, von_neumann_entropy

def coherent_info(p):
    rho = density(bell(0))
    ZB = np.kron(np.eye(2), np.diag([1, -1]))
    out = (1 - p) * rho + p * ZB @ rho @ ZB
    return von_neumann_entropy(partial_trace(out, keep=[1])) - von_neumann_entropy(out)
```

```python tests
import numpy as np
h = lambda p: 0 if p in (0, 1) else -p * np.log2(p) - (1 - p) * np.log2(1 - p)
check_close(coherent_info(0), 1, "a perfect line carries one qubit", tol=1e-6)
check_close(coherent_info(0.5), 0, "with p = 1/2 no quantum information gets through", tol=1e-6)
check_close([coherent_info(p) for p in (0.05, 0.11, 0.3, 0.9)], [1 - h(p) for p in (0.05, 0.11, 0.3, 0.9)], "1 - H(p) in between; and p = 0.9 is as good as 0.1", tol=1e-6)
```

**Line by line.** Bob's half alone is maximally mixed, so $S(B) = 1$. The pair is a mixture of two Bell states with weights $1-p$ and $p$, so $S(AB) = H(p)$. If the phase is flipped nearly always, Bob simply flips it back. That's why the curve is symmetric about ½.
:::

## 36.6 The inequality that carries it all: strong subadditivity

For any three systems,

$$S(ABC)+S(B)\ \le\ S(AB)+S(BC) .$$

It looks harmless, but for quantum states it's a deep theorem (Lieb and Ruskai, 1973). In words: **losing a part never gives you information.** $I(A{:}B)\le I(A{:}BC)$. From it follow Holevo's bound, the data-processing inequality, the security proofs of Module 12, and the limits of quantum codes. In condensed matter, combinations of these entropies detect topological order (Module 31), and in the theory of gravity it became a statement about surfaces in curved space.

:::quiz single
For the GHZ state of $A$, $B$, $C$, what is $S(AB)+S(BC)-S(ABC)-S(B)$?
- [ ] 0
- [x] 1
- [ ] 2
- [ ] −1
> $1+1-0-1 = 1\ge0$. Each part and each pair of a GHZ state has entropy 1, the whole has 0.
:::

## This module on one page

- $H$: bits per symbol after ideal compression.
- $S(\rho)$: qubits per signal after ideal compression.
- Entangled states can have negative conditional entropy.
- One qubit brings at most one classical bit.
- A quantum channel has several capacities. If the environment learns more than Bob, $Q = 0$ (for the channels treated here).

**Common mistakes**

| Mistake | Better |
|---|---|
| Entropy of the diagonal elements | entropy of the *eigenvalues* |
| "A qubit contains infinite information" | you can put it in, but you can't get it out |
| Natural logarithms mixed with bits | state the base |

## Challenge questions

1. Show that $S(AB) = |S(A)-S(B)|$ is possible, and that $S(AB)$ can't be smaller.

:::answer Answer
Add a purifying system $R$ so that $ABR$ is pure. Then $S(AB) = S(R)$ and $S(AR) = S(B)$. Subadditivity says $S(AR)\le S(A)+S(R)$, so $S(B)\le S(A)+S(AB)$. The same with $A$ and $B$ exchanged gives $S(AB)\ge|S(A)-S(B)|$ (the Araki–Lieb inequality). Equality holds for every pure state of $AB$, where both sides are 0.
:::

2. Why can the quantum capacity of the erasure channel not be larger than $1-2\epsilon$ for $\epsilon<\tfrac12$?

:::answer Answer
Think of an erasure channel with $\epsilon<\tfrac12$ as a mixture: with probability $1-2\epsilon$ it's perfect, and with probability $2\epsilon$ it's an erasure channel with parameter ½ (total loss: $2\epsilon\cdot\tfrac12 = \epsilon$). The second has capacity 0, by no-cloning. A mixture in which Bob even *knows* which case applies carries at most $(1-2\epsilon)\cdot1+2\epsilon\cdot0$. (The convexity used here holds because the second channel is "degradable" and "antidegradable" at once. A random code reaches the value.)
:::

## Plan your project: fewer qubits than qubits

**The brief.** A source sends $\ket0$ or $\ket+$ with equal probability. Show that blocks of $n$ signals fit into fewer than $n$ qubits. Calculate the probability that a block survives, for different rates and block lengths, and watch how the entropy appears as a sharp limit. Check one case with real state vectors.

**Plan before you code.**

- $\rho^{\otimes n}$ has $2^n$ eigenvalues, but only $n+1$ *different* ones. How many times does each occur?
- Which eigenvectors should you keep if there's room for $2^{m}$?
- What's the average fidelity if the answer to "inside the subspace?" is yes with probability $P$?

**Milestones.** Entropy of the source → eigenvalues and multiplicities → probability kept → table for growing $n$ → test with vectors for $n = 6$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from math import comb, log2

ket0, plus = np.array([1.0, 0.0]), np.array([1.0, 1.0]) / np.sqrt(2)
rho = (np.outer(ket0, ket0) + np.outer(plus, plus)) / 2
lam, vec = np.linalg.eigh(rho)
p = lam[1]                                           # the large eigenvalue
S = -sum(x * log2(x) for x in lam)
print(f"eigenvalues {lam[1]:.4f}, {lam[0]:.4f};  entropy S = {S:.4f} qubits per signal")
print(f"(a Shannon code for the two labels would need 1 bit per signal)")

def compress(n, rate):
    """Keep the 2^(rate n) most probable eigenvectors of rho^n. Returns (qubits, probability kept)."""
    room = 2 ** int(np.floor(rate * n + 1e-9))
    qubits, kept = int(np.floor(rate * n + 1e-9)), 0.0
    for k in range(n + 1):                           # k = number of unlikely factors
        take = min(room, comb(n, k))
        kept += take * p ** (n - k) * (1 - p) ** k
        room -= take
        if room == 0:
            break
    return qubits, kept

print("\nprobability that a block survives the compression")
print("   n   " + "".join(f"rate {r:4.2f}  " for r in (0.50, 0.60, 0.70, 0.80)))
for n in (10, 40, 160, 640):
    print(f"{n:4d}   " + "".join(f"{compress(n, r)[1]:9.4f}  " for r in (0.50, 0.60, 0.70, 0.80)))

n = 6                                                # an explicit check with vectors
rng = np.random.default_rng(1)
big = [vec[:, 1], vec[:, 0]]
basis = []
for idx in sorted(range(2 ** n), key=lambda i: bin(i).count("1"))[: 2 ** 5]:
    v = np.ones(1)
    for b in f"{idx:0{n}b}":
        v = np.kron(v, big[int(b)])
    basis.append(v)
P = sum(np.outer(v, v) for v in basis)
fid = []
for _ in range(400):
    psi = np.ones(1)
    for s in rng.integers(0, 2, n):
        psi = np.kron(psi, ket0 if s == 0 else plus)
    fid.append(psi @ P @ psi)
print(f"\n6 signals in 5 qubits, simulated: {np.mean(fid):.4f}   formula: {compress(6, 5 / 6)[1]:.4f}")
```

Output:

```text
eigenvalues 0.8536, 0.1464;  entropy S = 0.6009 qubits per signal
(a Shannon code for the two labels would need 1 bit per signal)

probability that a block survives the compression
   n   rate 0.50  rate 0.60  rate 0.70  rate 0.80
  10      0.6843     0.8376     0.9040     0.9680
  40      0.4706     0.7260     0.9172     0.9909
 160      0.1588     0.6430     0.9719     0.9999
 640      0.0065     0.5868     0.9994     1.0000

6 signals in 5 qubits, simulated: 0.9751   formula: 0.9751
```

**Line by line.**

- The density matrix is the average of the two projectors, and its eigenvalues are $\cos^2\tfrac\pi8$ and $\sin^2\tfrac\pi8$. The entropy is 0.60 although the label is one full bit.
- `compress` goes through $k$, the number of factors with the small eigenvalue. There are $\binom nk$ eigenvectors with weight $p^{n-k}(1-p)^k$. We take the most probable ones first until the room is used up.
- The table shows the phase transition of information theory: above $S = 0.6009$ (rates 0.70 and 0.80) the probability tends to 1, below it (0.50) to 0. The rate 0.60 lies almost exactly on the limit and changes slowly.
- In the check we build the 32 best product eigenvectors for $n = 6$, and project random signal blocks. $\bra\psi P\ket\psi$ is the probability of passing. The average agrees with the formula, because averaging over the signals gives $\Tr(P\rho^{\otimes n})$.
- After a "yes", the state is $P\ket\psi/\sqrt{\bra\psi P\ket\psi}$, and its overlap with the original is $\bra\psi P\ket\psi$ once more. So the average fidelity is about the square of the numbers in the table.

**Extensions.** Take three signal states at 120° on the sphere. Compare with *classical* knowledge of the labels: why does Alice need more qubits if she is to send the label as well?
:::

## The research frontier

- **Capacities are still mostly unknown.** For the depolarising channel, one of the simplest there is, nobody knows the quantum capacity exactly. Classical capacities aren't additive in general (Hastings, 2009).
- **One-shot information theory** replaces the limit of infinitely many uses by statements for a single one, with smooth min- and max-entropies. The security proofs of real QKD devices use it.
- **Entropy in many-body physics**: entanglement entropies, area laws, and the entanglement spectrum as fingerprints of phases.
- **Resource theories** apply the same pattern (free operations, monotones, conversion rates) to coherence, magic states and heat engines.

**Read next.** Schumacher, "Quantum coding" (1995). Horodecki, Oppenheim and Winter, "Partial quantum information", *Nature* 436 (2005). Wilde's textbook, free on arXiv.

## Five books, one chapter

:::merge
all: Entropy counts what's really there. Compression and transmission can't cheat it.
nc | is the source for this module: two chapters on entropy, compression, Holevo's bound, capacities and entanglement as a resource, with all proofs.
gentle | uses the density operator to measure entanglement, and stays there.
differ: Three of the five books, those on computing in the narrow sense, leave information theory out. But it's the older half of the field, and cryptography, networks and error correction rest on it.
:::

**Further reading on this topic**

:::books
wilde | the whole book | Quantum Information Theory (From Classical to Quantum Shannon Theory), free on arXiv
cover | Chapters 2, 5 and 7 | Elements of Information Theory: the classical theory, beautifully explained
:::
