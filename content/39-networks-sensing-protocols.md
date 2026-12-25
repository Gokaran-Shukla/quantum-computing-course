---
title: "Quantum Networks, Sensing and Clocks"
part: Part VIII · The Complete Picture
focus: ★★ In depth
time: 10 h
summary: Entanglement as a product that's made, improved, stored and used. Why fibres need repeaters; distilling good pairs from bad ones; measuring with entangled probes beyond the classical limit; atomic clocks; computing on somebody else's machine without telling him what; and the steps towards a quantum internet. Project - simulate a quantum repeater over a thousand kilometres
tag: Send entanglement across a country, and use it to measure better than any classical instrument.
first: 1,2,3
---

Quantum computers get most of the attention. But two other quantum technologies are closer to everyday use: **sensors**, which work with a single qubit or a few, and **networks**, which need only qubits that can be sent and stored.

:::start
plain: You want to stretch a thread across a whole country, but every piece you spin breaks after a hundred kilometres. So you spin short pieces and knot them together. A quantum repeater knots pieces of entanglement.
can: calculate how fast light is lost in a fibre
can: improve entangled pairs by distillation
can: explain why entangled sensors are more precise
words: quantum repeater, entanglement swapping, entanglement distillation, Werner state, quantum memory, Heisenberg limit, atomic clock, blind quantum computing, quantum internet
:::

## 39.1 Loss, and why amplifiers don't help

A good glass fibre loses 0.2 dB per kilometre. That sounds harmless, but it's exponential:

$$\eta = 10^{-0.02\,L/\text{km}} .$$

| Length | A photon arrives with probability |
|---|---|
| 50 km | 10 % |
| 100 km | 1 % |
| 500 km | $10^{-10}$ |
| 1000 km | $10^{-20}$ |

At a billion photons per second, one arrives over 1000 km every three thousand years. Ordinary telecommunication uses amplifiers. For a qubit that's impossible, because an amplifier would be a copying machine (no-cloning, Module 10). There's even a theorem for direct transmission: without intermediate stations, not more than about $1.44\,\eta$ secret bits per use are possible (Pirandola and others, 2017).

**Two ways out:** satellites, since most of the way leads through empty space (the Chinese satellite Micius distributed entanglement over 1200 km in 2017), and **repeaters**.

:::quiz single
Why doesn't no-cloning forbid ordinary optical communication with amplifiers?
- [ ] It does, but nobody checks
- [x] Classical signals are orthogonal, or practically so: known, distinguishable states may be copied
- [ ] Amplifiers contain no quantum mechanics
- [ ] Because they use many photons of different colours
> A bright pulse against no pulse can be recognised and sent afresh. An unknown superposition can't.
:::

## 39.2 Repeaters: divide, wait, connect

Divide the distance into short links. Create an entangled pair on each, and **store** it until the neighbour is ready as well. Then connect them by entanglement swapping (Module 10): a Bell measurement in the middle, and two bits by phone.

**Why is that better?** Without memories nothing would be won: all links would have to succeed at the same moment, with probability $\eta_1\eta_2\cdots = \eta$. The *memory* makes the difference: a successful link waits for the others. The time then grows like that of the *slowest link*, not like the product.

**The price: swapping adds up errors.** If every pair has fidelity $F$ (as a Werner state, that is a Bell state with white noise), then after connecting two of them

$$F' = F_1F_2+\frac{(1-F_1)(1-F_2)}3 .$$

:::exercise A chain of links
Write `chain_fidelity(F, n)`: the fidelity after connecting $n$ pairs of fidelity $F$ one after the other. Then `max_links(F, target)`: the largest number of links for which the result is still at least `target` (0 if even one isn't good enough). Assume $\tfrac12<\texttt{target}$ and $F<1$.

```python starter
def chain_fidelity(F, n):
    return F

def max_links(F, target):
    return 1
```

```python solution
def chain_fidelity(F, n):
    out = F
    for _ in range(n - 1):
        out = out * F + (1 - out) * (1 - F) / 3
    return out

def max_links(F, target):
    n = 0
    while chain_fidelity(F, n + 1) >= target:
        n += 1
    return n
```

```python tests
check_close(chain_fidelity(0.98, 1), 0.98, "one link")
check_close(chain_fidelity(0.98, 16), 0.25 + 0.75 * ((4 * 0.98 - 1) / 3) ** 16, "closed formula for 16 links")
check(max_links(0.98, 0.9) == 5 and max_links(0.99, 0.9) == 10, "twice as good pairs: twice as many links")
check(max_links(0.8, 0.9) == 0, "not even one link is good enough")
check_close(chain_fidelity(0.9, 400), 0.25, "a very long chain: pure noise")
```

**Line by line.** With $w = (4F-1)/3$, the fraction of the pure Bell state, the formula becomes simply $w' = w_1w_2$. So the quality falls exponentially with the number of links, down to $F = \tfrac14$, complete noise. That's why you need the next section.
:::

## 39.3 Distillation: one good pair from two bad ones

Alice and Bob share two mediocre pairs, and can only work locally and make phone calls. Can they make a better one? Yes (Bennett and others, 1996):

1. Each applies a CNOT from the first to the second of their own qubits.
2. Both measure the second qubit in the $Z$ basis, and compare the results.
3. **Equal:** keep the first pair, it's now better. **Different:** throw both away.

It works like a parity check. An error in one of the two pairs shows up as a difference. What gets through are mostly the cases without errors. For two Werner pairs of the same fidelity $F$,

$$F' = \frac{F^2+\frac{(1-F)^2}9}{F^2+\frac{2F(1-F)}3+\frac{5(1-F)^2}9} .$$

For $F>\tfrac12$, $F'>F$. Below ½ the method doesn't work: such pairs of qubits aren't entangled at all.

:::composer n=4 panels=probs,state,code panel=probs
qreg q[4];
h q[0]; cx q[0],q[1];
h q[2]; cx q[2],q[3];
x q[1];
cx q[0],q[2]; cx q[1],q[3];
:::

*Alice has qubits 0 and 2, Bob 1 and 3. The first pair has a bit-flip error (the single X). After the two CNOTs, qubits 2 and 3 always differ, so the damaged pair is discovered and thrown away. Remove the X, and they always agree.*

:::exercise Distil until it's good
Write `distil(F)`, returning (new fidelity, success probability) by the formula above; the denominator is the success probability. Then `rounds_and_cost(F, target)`: repeat with pairs of equal quality until $F\ge$ target. Return (number of rounds, average number of raw pairs per final pair). Each round needs two pairs of the previous level, divided by its success probability.

```python starter
def distil(F):
    return F, 1.0

def rounds_and_cost(F, target):
    return 0, 1.0
```

```python solution
def distil(F):
    e = 1 - F
    p = F ** 2 + 2 * F * e / 3 + 5 * e ** 2 / 9
    return (F ** 2 + e ** 2 / 9) / p, p

def rounds_and_cost(F, target):
    rounds, cost = 0, 1.0
    while F < target:
        F, p = distil(F)
        cost *= 2 / p
        rounds += 1
    return rounds, cost
```

```python tests
import numpy as np
from qc import bell, density, CX, kron
check_close(distil(1.0), (1, 1), "perfect pairs stay perfect")
check_close(distil(0.5)[0], 0.5, "F = 1/2 is a fixed point")
def werner(F): return F * density(bell(0)) + (1 - F) / 3 * sum(density(bell(k)) for k in (1, 2, 3))
rho = np.kron(werner(0.8), werner(0.8)).reshape([2] * 8).transpose(0, 2, 1, 3, 4, 6, 5, 7).reshape(16, 16)
U = np.kron(CX, CX); r = (U @ rho @ U.conj().T).reshape([2] * 8)
keep = sum(r[:, s, :, s, :, s, :, s] for s in (0, 1)).reshape(4, 4); p = np.trace(keep).real
check_close(distil(0.8), ((bell(0).conj() @ keep @ bell(0)).real / p, p), "agrees with a full simulation of the circuit")
n, c = rounds_and_cost(0.8, 0.95)
check(n > 3 and c > 2 ** n, "several rounds; each more than doubles the cost")
```

**Line by line.** The test simulates the circuit with density matrices and confirms both numbers. The costs grow quickly, because every round needs two pairs and sometimes fails. The method is simple but slow; better protocols keep the *type* of the remaining errors in mind (DEJMPS), or are based directly on error-correcting codes.
:::

## 39.4 Measuring beyond the classical limit

A qubit in $\ket+$ that feels a field $\omega$ for the time $t$ collects the phase $\phi = \omega t$. Measure it in the $X$ basis: $P = \cos^2(\phi/2)$. With $n$ independent qubits, the error of the phase is

$$\delta\phi = \frac1{\sqrt n}\qquad\text{(standard quantum limit)} .$$

If the $n$ qubits are in a **GHZ state** instead, the phase collects $n$ times as fast: $\tfrac1{\sqrt2}(\ket{0\dots0}+e^{in\phi}\ket{1\dots1})$, and

$$\delta\phi = \frac1n\qquad\text{(Heisenberg limit)} .$$

With 100 qubits that's ten times more precise.

**The fine print again.** The GHZ state also loses its coherence $n$ times as fast. With independent dephasing noise, the gain in precision shrinks to a constant factor (Huelga and others, 1997). Therefore one uses more robust states. **Squeezed states** reduce the uncertainty in the direction that matters and increase it in the other. The gravitational-wave detector LIGO has been measuring with squeezed light since 2019, and hears considerably more black holes for it.

:::quiz single
GHZ states of $n$ qubits show the phase $n\phi$. What new problem does this cause for large $n$?
- [ ] None
- [x] The fringe repeats every $2\pi/n$: you can't tell $\phi$ from $\phi+2\pi/n$
- [ ] The probability is larger than 1
- [ ] You need $n^2$ measurements
> High resolution, but ambiguous. The solution is the one from phase estimation (Module 15): measure with $1, 2, 4, 8, \dots$ qubits and fix one digit after the other.
:::

:::exercise Independent or entangled?
Write `error_product(n, gamma_t)` and `error_ghz(n, gamma_t)`: the error of $\phi$ from one round with $n$ qubits, at the best working point, where each qubit's contrast has fallen to $V = e^{-\gamma t}$. For independent qubits $\delta\phi = 1/(V\sqrt n)$, for GHZ $\delta\phi = 1/(V^nn)$. Then `best_size(gamma_t, nmax)`: the $n\le n_{\max}$ with the smallest GHZ error.

```python starter
import numpy as np

def error_product(n, gamma_t):
    return 1 / np.sqrt(n)

def error_ghz(n, gamma_t):
    return 1 / n

def best_size(gamma_t, nmax):
    return nmax
```

```python solution
import numpy as np

def error_product(n, gamma_t):
    return np.exp(gamma_t) / np.sqrt(n)

def error_ghz(n, gamma_t):
    return np.exp(n * gamma_t) / n

def best_size(gamma_t, nmax):
    return min(range(1, nmax + 1), key=lambda n: error_ghz(n, gamma_t))
```

```python tests
import numpy as np
check_close([error_product(100, 0), error_ghz(100, 0)], [0.1, 0.01], "without noise: 1/sqrt(n) against 1/n")
check(best_size(0.05, 1000) == 20, "with noise 0.05 per qubit the best GHZ state has 20 qubits")
check(best_size(0.0, 50) == 50, "without noise: as large as possible")
check(error_ghz(200, 0.05) > error_product(200, 0.05), "a GHZ state that is too large is worse than no entanglement")
```

**Line by line.** $e^{n\gamma t}/n$ has its minimum at $n = 1/\gamma t$. A larger GHZ state loses more contrast than it gains in phase. In practice the time $t$ is adapted as well, and that uses up the rest of the advantage for this kind of noise. For noise in a different direction than the signal, or with error correction, part of it can be saved.
:::

## 39.5 Clocks, and why they matter

An **atomic clock** is a qubit whose energy difference is the standard. A laser is compared with the atom by the Ramsey method (Module 4) and corrected again and again. The second is defined by caesium at about 9.2 GHz. **Optical clocks** with strontium, ytterbium or aluminium ions "tick" at some $10^{14}$ to $10^{15}$ Hz and reach relative errors of $10^{-18}$ and below: less than a second in the age of the universe.

At that level a clock feels *height*: by general relativity time runs more slowly further down, by $10^{-18}$ per centimetre. So clocks become instruments for measuring the Earth. And entanglement helps here too: clocks with spin-squeezed atoms have shown an improvement beyond the standard quantum limit.

:::quiz single
Two identical optical clocks stand on two tables, one 30 cm higher. By how much do their rates differ?
- [ ] Not at all
- [x] By about $3\cdot10^{-17}$; the higher one runs faster
- [ ] By about $3\cdot10^{-9}$
- [ ] By $3\cdot10^{-17}$; the lower one runs faster
> $gh/c^2 = 9.8\cdot0.3/(9\cdot10^{16})\approx3.3\cdot10^{-17}$. This experiment was done at NIST in 2010.
:::

## 39.6 What a quantum internet would be for

1. **Keys** whose secrecy doesn't depend on trusting the stations in between.
2. **Blind quantum computing** (Broadbent, Fitzsimons and Kashefi, 2009). A client who can only prepare single qubits has a computation carried out on a distant quantum computer, and the owner learns neither the input nor the program nor the result, only its size. It works with the one-way model of Module 37: the client rotates each qubit by a secret angle, so all the measurement instructions look random.
3. **Connected computers.** A gate between two distant machines costs one entangled pair and two bits. Many small processors become one large one.
4. **Telescopes** that are joined by entanglement instead of by light paths, and so achieve the resolution of a telescope as large as their distance.

Stages on the way there: trusted stations (built, for example, over 2000 km between Beijing and Shanghai) → entanglement without trust → memories → a few error-corrected qubits per node → real networks of quantum computers. In the laboratory and between buildings, two and three nodes with stored entanglement have been shown.

:::quiz multi
What does blind quantum computing hide from the owner of the machine?
- [x] The input
- [x] The algorithm
- [x] The result
- [ ] An upper bound on the size of the computation
> The owner must know how many qubits he has to entangle. Everything else is hidden by random angles and random flips of the results.
:::

## This module on one page

- Loss is exponential and can't be amplified away.
- Repeater = short links + memory + swapping.
- Swapping multiplies errors, distillation reduces them, at the price of pairs.
- Entangled probes: $1/n$ instead of $1/\sqrt n$, as long as noise permits.
- The first uses of quantum networks: keys, clocks, private computing.

**Common mistakes**

| Mistake | Better |
|---|---|
| "Entanglement makes communication faster than light" | classical messages remain necessary |
| "A quantum internet replaces the internet" | it's an addition for special tasks |
| "Heisenberg limit reached" for a few qubits without noise | ask about the total time and the total resources |

## Challenge questions

1. Show that an attacker who controls a repeater station can't read a key that Alice and Bob make from its entangled pairs, if they test the pairs.

:::answer Answer
Whatever the station does, Alice and Bob end up with some state $\rho_{ABE}$. They compare random samples in the $Z$ and $X$ bases. If the results agree perfectly in both, their pair is the Bell state $\ket{\Phi^+}$, which is *pure*, and therefore $\rho_{ABE} = \ketbra{\Phi^+}{\Phi^+}\otimes\rho_E$: the attacker is uncorrelated with it (monogamy, Module 7). With small error rates the attacker's information is small, and privacy amplification removes it. This is a great advantage over trusted stations, which know the key.
:::

2. Why isn't it enough to distil only at the end of a long chain?

:::answer Answer
The Bell-state fraction $w$ falls exponentially with the number of links. If $F$ gets below ½, distillation doesn't work any more. And even just above, each round improves only a little, while the costs double. So distil *in between*: swap a few links, improve them, swap further. With such nesting, the costs grow only polynomially with the distance (Briegel, Dür, Cirac and Zoller, 1998).
:::

## Plan your project: a repeater across a country

**The brief.** Simulate how long it takes on average until Alice and Bob share one entangled pair over distances up to 1000 km: directly by fibre, and with 4 and 16 links with memories. Then calculate the fidelity at the end of the chain, and find out what purification at the end is worth.

**Plan before you code.**

- One attempt on a link of length $L$ takes at least $L/c$, because the news of success must travel. How is the number of attempts distributed?
- Two halves of the chain work at the same time. When can they be connected?
- What simplifications do you make? List them.

**Milestones.** Loss → time for one link → recursion "make two halves, wait for the slower one, connect" → averages → fidelity → purification.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

LOSS = 0.2          # dB per km in a good optical fibre
C = 2.0e5           # km per second in glass

def link_probability(km, efficiency=0.5):
    return efficiency * 10 ** (-LOSS * km / 10)

def swap(f1, f2):
    """Fidelity after connecting two Werner pairs by a perfect Bell measurement."""
    return f1 * f2 + (1 - f1) * (1 - f2) / 3

def purify(f1, f2):
    """BBPSSW: two pairs in, one better pair out. Returns (new fidelity, success probability)."""
    a, b = f1 * f2, (1 - f1) * (1 - f2) / 9
    p = f1 * f2 + f1 * (1 - f2) / 3 + f2 * (1 - f1) / 3 + 5 * (1 - f1) * (1 - f2) / 9
    return (a + b) / p, p

def chain(total_km, levels, f0=0.98, rounds=0, runs=400, seed=0):
    """Average time and fidelity for one pair over 2^levels links, with perfect memories."""
    rng = np.random.default_rng(seed)
    L = total_km / 2 ** levels
    tick = L / C
    p = link_probability(L)

    def make(level):
        if level == 0:
            t, f = rng.geometric(p) * tick, f0
        else:
            (t1, f1), (t2, f2) = make(level - 1), make(level - 1)
            t, f = max(t1, t2) + L * 2 ** (level - 1) / C, swap(f1, f2)
        for _ in range(rounds if level == levels else 0):
            while True:
                t2, f2 = 0.0, f                       # a second pair of the same kind, made in parallel
                g, ok = purify(f, f2)
                t += total_km / C
                if rng.random() < ok:
                    f = g
                    break
        return t, f

    res = [make(levels) for _ in range(runs)]
    return np.mean([r[0] for r in res]), np.mean([r[1] for r in res])

print("distance   direct fibre       4 links          16 links")
for km in (100, 300, 600, 1000):
    row = []
    for levels in (0, 2, 4):
        if levels == 0:
            row.append((km / C) / link_probability(km))
        else:
            row.append(chain(km, levels)[0])
    print(f"{km:6d} km  " + "   ".join(f"{t:10.3g} s" for t in row))

print("\nfidelity over 1000 km with 16 links (each link 0.98):")
for rounds in (0, 1, 2, 3):
    f = chain(1000, 4, rounds=rounds, runs=1)[1]
    print(f"  {rounds} rounds of purification at the end: {f:.4f}")
```

Output:

```text
distance   direct fibre       4 links          16 links
   100 km         0.1 s      0.00198 s     0.000711 s
   300 km       3e+03 s       0.0513 s      0.00281 s
   600 km       6e+09 s         3.19 s      0.00982 s
  1000 km       1e+18 s          531 s       0.0425 s

fidelity over 1000 km with 16 links (each link 0.98):
  0 rounds of purification at the end: 0.7367
  1 rounds of purification at the end: 0.7746
  2 rounds of purification at the end: 0.8134
  3 rounds of purification at the end: 0.8508
```

**Line by line.**

- `link_probability`: transmission of the fibre times 50 % for source and detector.
- `swap` and `purify` are the formulas of sections 39.2 and 39.3; `purify` allows two different fidelities.
- `make(level)` is recursive. Level 0: a geometric number of attempts, each as long as the light takes over the link. Higher levels: both halves in parallel, so the *maximum* of the two times, plus the time for the message about the Bell measurement.
- The table: at 100 km the direct way is still fine. At 1000 km it would take $10^{18}$ s, longer than the age of the universe ($4\cdot10^{17}$ s). With 16 links it's a twentieth of a second.
- The fidelity after 16 links is only 0.74, although each link has 0.98. Three rounds at the end bring it to 0.85: little gain for much effort, as challenge question 2 predicts.

**What's simplified:** memories don't forget, Bell measurements always succeed, one attempt at a time on each link, and for purification a second chain of the same quality is always ready. Each of these makes the result too good. With a coherence time of the memory of 0.1 s, for example, the version with 4 links would be useless at 600 km.

**Extensions.** Give the memory a coherence time and let the fidelity fall while waiting. Purify after every second level instead of at the end. Allow 100 attempts in parallel ("multiplexing").
:::

## The research frontier

- **Memories and interfaces.** What's missing most is a link faster than the memory's decay. Demonstrations with diamond centres, atoms and ions have reached entanglement between nodes tens of kilometres apart in city fibres.
- **All-photonic repeaters** replace memories by large entangled states of photons with built-in error correction.
- **Sensing with error correction.** When can a code protect the probe without erasing the signal? There's a precise criterion: the signal must not lie in the span of the noise (Zhou, Zhang, Preskill and Jiang, 2018).
- **Verified blind computing** also lets the client check that the machine did calculate correctly, a kind of notary for quantum computers.

**Read next.** Wehner, Elkouss and Hanson, "Quantum internet: A vision for the road ahead", *Science* 362 (2018). Degen, Reinhard and Cappellaro, "Quantum sensing", *Rev. Mod. Phys.* 89 (2017).

## Five books, one chapter

:::merge
all: Entanglement can be produced, stored, improved and used up, like a fuel.
nc | gives the theory: entanglement distillation and dilution, and cryptography, in its last chapter.
gentle | lists protocols beyond key distribution in its last chapter, and explains how entanglement is transformed.
wong | covers the three basic protocols on which every network rests.
differ: None of the five treats sensing or networks in detail, since they're books about computing. That's a gap in the market, not a judgement about their importance.
:::

**Further reading on this topic**

:::books
vanmeter | the whole book | Quantum Networking: repeaters and protocols from an engineer's point of view
wilde | Chapters 19 and 22 to 24 | Entanglement manipulation and capacities
:::
