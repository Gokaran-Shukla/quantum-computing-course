---
title: "Quantum Cryptography: BB84, E91 and Beyond"
part: Part II · Quantum Information
focus: ★★☆ Important
time: 7 h
summary: Secure communication from the laws of physics. Why measuring an unknown qubit disturbs it; the BB84 protocol step by step (preparation, sifting, parameter estimation, error correction, privacy amplification); the intercept–resend attack and its 25 % error signature; the binary entropy and the Shor–Preskill key rate 1 − 2h(Q) with its 11 % threshold; entanglement-based QKD (E91, BBM92) and its link to Bell tests; real-world attacks on devices (photon-number splitting, detector blinding) and their fixes (decoy states, measurement-device-independent and device-independent QKD); quantum random number generators; and how QKD compares with post-quantum cryptography. Project - a complete BB84 pipeline: channel, sifting, error estimation, a Cascade-style error correction, and Toeplitz-hash privacy amplification.
tag: Keys whose secrecy rests on physics instead of on hard sums.
first: 1,2,3
---

Classical cryptography rests on mathematical problems believed to be hard. Shor's algorithm (Module 16) breaks the most widely used ones. **Quantum key distribution** (QKD) offers a different foundation: two parties can grow a shared secret key, and any eavesdropper who learns something about it necessarily disturbs the qubits, which the parties can detect. Security follows from quantum mechanics itself, specifically from the impossibility of measuring or copying unknown states without disturbing them.

:::start
plain: Send a secret in soap bubbles: whoever touches one leaves a trace. Quantum key distribution can't stop a spy from listening. But it shows that somebody has listened, before you've used the key.
can: run BB84 by hand
can: say how much of the key is safe at a given error rate
can: compare it with post-quantum cryptography
words: BB84, quantum key distribution, eavesdropper, error rate, privacy amplification, one-time pad, post-quantum cryptography
:::

## 12.1 Why eavesdropping leaves traces

Alice encodes each bit in one of two **conjugate bases**: $Z$ ($\ket0,\ket1$) or $X$ ($\ket+,\ket-$). Eve doesn't know which basis was used.

- If Eve measures in the right basis, she learns the bit and doesn't disturb it.
- If she measures in the wrong basis, her result is random, and the state she resends is wrong for Alice's basis. Bob, measuring in Alice's basis, then gets the wrong bit half the time.

Eve guesses the wrong basis half the time, so intercepting every qubit causes an error rate of $\tfrac12\cdot\tfrac12 = 25\%$ in the bits where Alice and Bob used the same basis. More generally, **information gain implies disturbance**: any measurement that extracts information about states from two non-orthogonal sets disturbs at least one of them (Module 05's complementarity, and the no-cloning theorem of Module 10).

:::quiz single
Eve intercepts a fraction $f$ of the qubits, measures each in a random basis and resends what she found. What error rate does she cause in Alice and Bob's sifted key?
- [ ] $f/2$
- [x] $f/4$
- [ ] $f$
- [ ] 0, if she resends quickly
> For an intercepted qubit, Eve uses the wrong basis with probability ½, and then Bob (measuring in Alice's basis) gets a random result: wrong with probability ½. So each intercepted qubit causes an error with probability ¼.
:::

## 12.2 The BB84 protocol

Bennett and Brassard (1984):

1. **Preparation.** For each round Alice picks a random bit $k$ and a random basis $b\in\{Z, X\}$ and sends the corresponding state: $\ket k$ or $H\ket k$.
2. **Measurement.** Bob picks a random basis and measures.
3. **Sifting.** Over a public (authenticated, but not secret) channel, they announce their *bases*, never their bits, and keep only the rounds where the bases agree (about half). This is the **sifted key**.
4. **Parameter estimation.** They reveal a random sample of sifted bits to estimate the **quantum bit error rate** (QBER) $Q$. If $Q$ is too high, they abort.
5. **Error correction** (information reconciliation). They exchange parities to make their keys identical, leaking some information to Eve.
6. **Privacy amplification.** They compress the key with a randomly chosen hash function to remove Eve's partial information.

The public channel must be **authenticated** (otherwise Eve impersonates Bob), which requires a short pre-shared key, so QKD is really *key growing*.

:::widget bb84
:::

:::exercise Sifting
Write `sift(alice_bits, alice_bases, bob_bases, bob_bits)` returning the pair `(alice_key, bob_key)` of lists containing the bits from the rounds where the bases agree, in order.

```python starter
def sift(alice_bits, alice_bases, bob_bases, bob_bits):
    return list(alice_bits), list(bob_bits)
```

```python solution
def sift(alice_bits, alice_bases, bob_bases, bob_bits):
    keep = [i for i in range(len(alice_bits)) if alice_bases[i] == bob_bases[i]]
    return [alice_bits[i] for i in keep], [bob_bits[i] for i in keep]
```

```python tests
a_bits  = [0, 1, 1, 0, 1, 0, 0, 1]
a_bases = ["Z", "X", "X", "Z", "Z", "X", "Z", "X"]
b_bases = ["Z", "Z", "X", "X", "Z", "X", "Z", "Z"]
b_bits  = [0, 0, 1, 1, 1, 0, 1, 0]
ka, kb = sift(a_bits, a_bases, b_bases, b_bits)
check(ka == [0, 1, 1, 0, 0], "Alice keeps the rounds 0, 2, 4, 5, 6")
check(kb == [0, 1, 1, 0, 1], "Bob keeps the same rounds; round 6 is an error")
check(sift([], [], [], []) == ([], []), "empty input")
```

**Line by line.** The index list `keep` contains the rounds with matching bases; both keys are built from it, so they stay aligned. Only bases are compared, never bits, because the bases are what Alice and Bob announce publicly. In this example round 6 has matching bases but different bits: an error from noise or from Eve, to be caught in parameter estimation.
:::

## 12.3 How much key is secret?

The **binary entropy** $h(p) = -p\log_2p - (1-p)\log_2(1-p)$ measures the information in a biased coin. Two costs are subtracted from each sifted bit:

- **Error correction** must reveal at least $h(Q)$ bits per key bit (Shannon's limit for correcting errors at rate $Q$). Practical codes leak about $1.1$ to $1.5$ times that.
- **Privacy amplification** must remove Eve's information. The phase errors bound what Eve can know, and in BB84 the phase error rate equals the bit error rate in the other basis, so it removes another $h(Q)$.

This gives the asymptotic key rate (Shor and Preskill 2000):

$$\boxed{\,r = 1 - 2h(Q)\,}$$

which is positive for $Q < 11.0\%$. Above that, Alice and Bob must abort. Shor and Preskill's proof shows that BB84 is equivalent to an entanglement-distillation protocol using CSS error-correcting codes (Module 23).

:::exercise The key rate and its threshold
Write `binary_entropy(p)` (with $h(0) = h(1) = 0$) and `key_rate(Q)` returning $\max(0, 1-2h(Q))$. Then write `threshold()` that finds the QBER at which the rate becomes zero, by bisection on $[0, 0.5]$ to $10^{-9}$.

```python starter
import math

def binary_entropy(p):
    return 0.0

def key_rate(Q):
    return 1.0

def threshold():
    return 0.25
```

```python solution
import math

def binary_entropy(p):
    if p <= 0 or p >= 1:
        return 0.0
    return -p * math.log2(p) - (1 - p) * math.log2(1 - p)

def key_rate(Q):
    return max(0.0, 1 - 2 * binary_entropy(Q))

def threshold():
    lo, hi = 0.0, 0.5
    while hi - lo > 1e-9:
        mid = (lo + hi) / 2
        if 1 - 2 * binary_entropy(mid) > 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2
```

```python tests
check(abs(binary_entropy(0.5) - 1) < 1e-12, "h(1/2) = 1 bit")
check(binary_entropy(0) == 0 and binary_entropy(1) == 0, "h(0) = h(1) = 0")
check(abs(key_rate(0.0) - 1) < 1e-12, "no errors: every sifted bit is secret")
check(key_rate(0.25) == 0, "full intercept-resend (25 %): no key")
check(abs(threshold() - 0.110028) < 1e-5, "the threshold is about 11.0 %")
check(abs(key_rate(0.05) - (1 - 2 * binary_entropy(0.05))) < 1e-12, "Q = 5 % gives r = 0.427")
```

**Line by line.** The entropy's edge cases are defined by continuity ($p\log p\to0$). Bisection works because $1-2h(Q)$ decreases on $[0, \tfrac12]$: we keep the half-interval where the sign changes. The threshold, about 11.0 %, is a number every QKD engineer knows. At 5 % QBER, 43 % of the sifted bits survive as secret key.
:::

:::quiz multi
Which statements about BB84 are true?
- [x] About half of the sent qubits survive sifting
- [x] The bases are announced publicly, the bits are not
- [ ] A QBER of 15 % still allows a secure key with the Shor–Preskill rate
- [x] The public channel must be authenticated
- [x] Error correction leaks information, which privacy amplification must account for
> The Shor–Preskill rate vanishes at 11 %; better protocols (two-way post-processing, added noise) push the threshold to 12–20 %, but not with $1-2h(Q)$. Without authentication, Eve can simply pretend to be Bob.
:::

## 12.4 Entanglement-based QKD: E91 and BBM92

In **E91** (Ekert 1991), a source sends one half of each $\ket{\Phi^+}$ pair to Alice and the other to Bob. Measuring in matching bases gives identical random bits. The parties also use some rounds to run a **Bell test** (Module 11). A CHSH value close to $2\sqrt2$ certifies that the pairs are close to maximally entangled, and by **monogamy** (Module 07) nobody else can be correlated with them. **BBM92** is the simplified version that uses only the BB84 bases and is equivalent to BB84 with the source moved to the middle.

The entanglement picture also gives the cleanest security proofs: if Alice and Bob could distil perfect Bell pairs, their measurement outcomes would be secret by monogamy, and CSS codes do this distillation virtually (Shor–Preskill).

:::challenge The Breidbart state
target: state:[[0.9238795325112867,0],[0.3826834323650898,0]]
gates: ry,h,s
max: 1
n: 1

Eve's best single-qubit measurement against BB84 (when she wants to guess the bit, not to stay hidden) uses the **Breidbart basis**, halfway between the $Z$ and $X$ bases. Prepare its first vector $\cos\tfrac\pi8\ket0 + \sin\tfrac\pi8\ket1$ with one gate.

```qasm solution
ry(pi/4) q[0];
```
$R_y(\theta)\ket0 = \cos\tfrac\theta2\ket0+\sin\tfrac\theta2\ket1$, so $\theta = \tfrac\pi4$: the Bloch vector sits at 45° between $+z$ and $+x$. Measuring in this basis guesses the bit correctly with probability $\cos^2\tfrac\pi8\approx 85\%$ whichever of the two bases Alice used. That is the same number as the CHSH game, because it is the same geometry.
:::

## 12.5 Attacks on real devices

Real QKD uses photons, and real devices are imperfect. Eve attacks the hardware, not the theory:

- **Photon-number splitting.** Lasers emit weak coherent pulses that sometimes contain two photons. Eve can keep one and forward the other, learning the bit without causing errors. **Fix: decoy states** (Hwang 2003; Lo, Ma and Chen 2005). Alice randomly varies the pulse intensity, and the statistics reveal whether multi-photon pulses are being treated differently.
- **Detector blinding.** Bright light can turn single-photon detectors into classical detectors that Eve controls (Lydersen et al. 2010). **Fix: measurement-device-independent QKD** (MDI-QKD; Lo, Curty and Qi 2012). Alice and Bob both send photons to an untrusted relay that performs a Bell measurement, so the detectors no longer need to be trusted.
- **Everything else.** **Device-independent QKD** bases security only on an observed Bell violation (Module 11), at the cost of very demanding hardware and low rates.

**Distance.** Photon loss in fibre grows exponentially with distance, and quantum states can't be amplified (no-cloning), so the key rate of direct QKD falls exponentially. Twin-field QKD reaches beyond 1000 km of fibre by interfering single photons from the two ends at a central station; the 2017 Micius satellite distributed keys over about 1200 km. Arbitrary distances need quantum repeaters (Module 10).

:::quiz single
What problem do decoy states solve?
- [ ] Detector blinding
- [x] Photon-number-splitting attacks on multi-photon laser pulses
- [ ] The need for an authenticated channel
- [ ] Photon loss in long fibres
> By randomly varying the intensity, Alice lets the parties estimate how many detected signals came from single-photon pulses, which are the ones that carry secure key. Eve's photon-number splitting would show up as a mismatch between decoy and signal statistics.
:::

## 12.6 Quantum random number generators

Cryptographic keys need genuine randomness. Measuring $\ket+$ in the $Z$ basis gives a fair coin whose outcome no hidden variable determines (Module 11). Commercial **QRNGs** use beam splitters, vacuum fluctuations or laser phase noise, followed by **randomness extraction** (the same hashing as privacy amplification) to remove device bias. Device-independent QRNGs certify randomness through Bell violations (Module 11's project).

## 12.7 QKD versus post-quantum cryptography

Two responses to the quantum threat:

| | Post-quantum cryptography (PQC) | Quantum key distribution (QKD) |
|---|---|---|
| Security basis | Mathematical problems believed hard even for quantum computers (lattices, hash functions) | Laws of physics, plus correct implementation |
| Infrastructure | Software update on existing networks | Dedicated optical links, trusted nodes or repeaters |
| Range | Global | Limited distance without repeaters |
| Authentication | Built in (signatures) | Needs an initial shared key or PQC signatures |
| Status | NIST standards published in 2024 (ML-KEM, ML-DSA, SLH-DSA); global migration under way | Commercial links and metropolitan networks; satellite demonstrations |

Many security agencies currently recommend PQC as the main defence and regard QKD as a complement for special settings. The two can be combined: QKD key material with PQC authentication.

:::quiz multi
Which statements are accurate?
- [x] PQC can be deployed in software on today's internet
- [x] QKD's security also depends on the devices behaving as modelled
- [ ] QKD needs no authentication
- [x] "Harvest now, decrypt later" is a reason to migrate away from RSA and elliptic curves before large quantum computers exist
- [ ] QKD works over arbitrary distances in today's fibre networks
> Recorded traffic encrypted today with RSA could be decrypted once a fault-tolerant quantum computer exists, so long-lived secrets need quantum-safe protection now.
:::

## 12.8 What quantum mechanics can't secure, and money it could

Key distribution works because Alice and Bob **trust each other** and fear a third person. What if they don't trust each other?

**Tossing a coin by phone.** Alice and Bob want a fair coin toss, but each suspects the other of cheating. **Bit commitment** would solve it: Alice puts a bit into a locked box, gives it to Bob, and later hands over the key. A natural quantum idea is to encode the bit in a state: for 0 a random state from $\{\ket0,\ket1\}$, for 1 from $\{\ket+,\ket-\}$. For Bob both look the same, $\rho = I/2$, so the box is closed.

But Alice can cheat perfectly. She prepares a Bell pair and sends one half. When the box should be opened, she measures *her* half in the $Z$ or the $X$ basis, depending on which bit she'd **now** like to have committed to, and announces the matching state. Mayers, and Lo and Chau, showed in 1997 that this defeats *every* such protocol: if the two states look the same to Bob, Alice can turn one into the other from her side. That's a theorem, not a weakness of one design.

**Money that can't be forged.** Stephen Wiesner's idea from about 1970, older than all of quantum computing: a banknote carries a serial number and $n$ qubits, each at random in $\ket0,\ket1,\ket+$ or $\ket-$. The bank knows which. A forger doesn't know the bases and can't copy the qubits. The best counterfeiter passes the test for *both* notes with probability $\tfrac34$ per qubit, so $(\tfrac34)^n$ in all. With 100 qubits that's about $3\cdot10^{-13}$. The only obstacle is a wallet that keeps qubits alive.

:::quiz single
Why doesn't the attack on bit commitment break BB84?
- [ ] BB84 uses more qubits
- [x] In BB84 Alice has no reason to cheat Bob: they're on the same side
- [ ] BB84 uses only two states
- [ ] It does break it
> Security always means security *against somebody*. Name the attacker first.
:::

:::exercise A simple forger
A simple forger measures each qubit of the note in a random basis ($Z$ or $X$) and prepares two new qubits in the state found. Write `pass_probability()`: the exact probability that **both** copies of one qubit pass the bank's test, averaged over the four states and the forger's two bases. Then `note_passes(n)`: the probability for a note with $n$ qubits.

```python starter
def pass_probability():
    return 0.25

def note_passes(n):
    return pass_probability()
```

```python solution
import numpy as np
from qc import ket

def pass_probability():
    states = [ket(s) for s in "01+-"]
    bases = [(ket("0"), ket("1")), (ket("+"), ket("-"))]
    total = 0
    for psi in states:
        for basis in bases:
            for found in basis:
                p_found = abs(np.vdot(found, psi)) ** 2
                p_pass = abs(np.vdot(psi, found)) ** 2
                total += p_found * p_pass ** 2
    return total / (len(states) * len(bases))

def note_passes(n):
    return pass_probability() ** n
```

```python tests
check_close(pass_probability(), 5 / 8, "measure and prepare: 5/8 per qubit")
check(pass_probability() < 3 / 4, "worse than the best possible forger (3/4)")
check_close(note_passes(20), (5 / 8) ** 20, "independent qubits multiply")
```

**Line by line.** With the right basis (probability ½) the forger learns the state and both copies are perfect. With the wrong one, the state found overlaps by ½ with the true one, and each copy passes with probability ½, so both with ¼. Together: $\tfrac12\cdot1+\tfrac12\cdot\tfrac14 = \tfrac58$. An optimal cloning machine reaches ¾, and it's proven that nothing does better.
:::

## This module on one page

- BB84: random bases, compare them publicly, keep the matching ones.
- Listening in causes errors. An intercept–resend attack causes 25 %.
- Up to about 11 % errors a secret key can still be distilled.
- An authenticated classical channel is always needed.
- Post-quantum cryptography is software for ordinary computers. The two solve different problems.

**Common mistakes**

| Mistake | Better |
|---|---|
| "QKD encrypts the message" | it creates a key; a one-time pad or a cipher encrypts |
| "Unbreakable" | the theory is; devices have side channels |
| "It replaces signatures" | it needs authentication itself |

## Challenge questions

**1.** Show that if Eve measures in the Breidbart basis on every qubit and resends what she finds, she causes a QBER of 25 % (no better than random-basis intercept–resend), although she guesses each bit with probability 85 %.

:::answer Answer
Eve measures in the basis $\{\ket{\beta_0},\ket{\beta_1}\}$ at 22.5° from $\ket0$ towards $\ket+$ and resends $\ket{\beta_j}$. Take Alice's state $\ket0$ (Bob measures $Z$). With probability $\cos^2\tfrac\pi8$ Eve sends $\ket{\beta_0}$, which Bob reads as 1 with probability $\sin^2\tfrac\pi8$; with probability $\sin^2\tfrac\pi8$ she sends $\ket{\beta_1}$, read as 1 with probability $\cos^2\tfrac\pi8$. The error is $2\cos^2\tfrac\pi8\sin^2\tfrac\pi8 = \tfrac12\sin^2\tfrac\pi4 = \tfrac14$. The same holds for the $X$ basis by symmetry. So Eve learns more per qubit (85 % versus 75 % correct guesses) for the same 25 % disturbance. The information–disturbance trade-off is what security proofs optimise over all attacks.
:::

**2.** Why does privacy amplification work? Suppose Eve knows $t$ bits of information about an $n$-bit key. Argue that hashing to $m < n - t$ bits with a random two-universal hash leaves Eve almost no information.

:::answer Answer
By the **leftover hash lemma**, if Eve's min-entropy about the key is at least $n - t$, then applying a randomly chosen two-universal hash $f:\{0,1\}^n\to\{0,1\}^m$ gives an output whose distance from uniform (even given Eve's information and the choice of $f$) is at most $2^{-(n - t - m)/2}$. So shortening by a security margin $s$ beyond Eve's knowledge drives her advantage down exponentially in $s$. Random Toeplitz matrices are two-universal and need only $n + m - 1$ random seed bits. With quantum side information the same statement holds, with the quantum min-entropy (Renner 2005).
:::

**3.** In BB84, Alice and Bob use $Z$ and $X$ with equal probability, so half the rounds are discarded. How could they lose fewer?

:::answer Answer
Use the $Z$ basis with probability $p\to1$ and $X$ only rarely (Lo, Chau and Ardehali 2005). The sifting rate becomes $p^2 + (1-p)^2\to1$, and the rare $X$ rounds still suffice to estimate the phase error rate, provided they are tested separately. In the finite-key regime $p$ must stay large enough for the $X$ statistics to be reliable, but asymmetric bases nearly double the key rate in practice.
:::

## Plan your project: a complete BB84 pipeline

**What to build.**

1. `quantum_phase(n, eve_frac, noise, rng)`: simulate $n$ rounds with intercept–resend on a fraction of qubits and a bit-flip channel. Return Alice's sifted bits, Bob's sifted bits, and Eve's bits for those rounds (or $-1$ where she has none).
2. `estimate(a, b, frac, rng)`: reveal a random sample to estimate $Q$, and return the remaining (unrevealed) positions.
3. `cascade(a, b, Q, rng)`: error correction by public parity comparisons. Split the key into blocks of size about $0.73/Q$, compare parities, and binary-search each odd block for one error. Repeat with random permutations and larger blocks until two passes find nothing. Count the leaked parity bits.
4. `toeplitz_hash(bits, seed)`: privacy amplification with a random binary Toeplitz matrix, computed as a convolution.
5. Final key length $m = n_{\text{key}}(1 - h(Q)) - \text{leak} - 64$ (the 64-bit safety margin is a simple stand-in for finite-key corrections). Verify that the final keys are equal, and that Eve's best guess of the final key is no better than chance.
6. Run four scenarios: no Eve with 2 % noise, Eve on 20 %, Eve on 50 %, Eve on everything.

**Plan before you code.** Why does privacy amplification subtract $h(Q)$ again on top of the error-correction leakage? Why must the hash seed be chosen *after* the quantum phase? How will you compute Eve's guess of the final key? (Apply the same hash to her best guess of the raw key.)

**Milestones.** (1) Sifting and QBER estimation, with QBER ≈ noise + Eve/4. (2) Cascade with zero residual errors. (3) Toeplitz hashing. (4) The four scenarios.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from scipy.signal import fftconvolve


def h(p):
    return 0.0 if p <= 0 or p >= 1 else float(-p * np.log2(p) - (1 - p) * np.log2(1 - p))


def quantum_phase(n, eve_frac, noise, rng):
    a_bits, a_bases = rng.integers(0, 2, n), rng.integers(0, 2, n)          # basis 0 = Z, 1 = X
    bits, bases = a_bits.copy(), a_bases.copy()
    eve = rng.random(n) < eve_frac
    e_bases = rng.integers(0, 2, n)
    e_bits = np.where(e_bases == bases, bits, rng.integers(0, 2, n))
    bits, bases = np.where(eve, e_bits, bits), np.where(eve, e_bases, bases)
    eve_bits = np.where(eve, e_bits, -1)
    bits = bits ^ (rng.random(n) < noise)
    b_bases = rng.integers(0, 2, n)
    b_bits = np.where(b_bases == bases, bits, rng.integers(0, 2, n))
    keep = b_bases == a_bases
    return a_bits[keep], b_bits[keep], eve_bits[keep]


def estimate(a, b, frac, rng):
    idx = rng.permutation(len(a)); k = int(frac * len(a))
    return float(np.mean(a[idx[:k]] != b[idx[:k]])), idx[k:]


def cascade(a, b, q, rng, max_passes=30):
    b = b.copy(); n = len(a); leak = 0
    k1 = max(4, int(0.73 / max(q, 1e-3)))
    quiet = 0
    for p in range(max_passes):
        k = k1 if p == 0 else 2 * k1
        perm = np.arange(n) if p == 0 else rng.permutation(n)
        fixed = 0
        for start in range(0, n, k):
            blk = perm[start:start + k]
            leak += 1
            if (a[blk].sum() + b[blk].sum()) % 2 == 0:
                continue
            lo, hi = 0, len(blk)
            while hi - lo > 1:
                mid = (lo + hi) // 2
                leak += 1
                if (a[blk[lo:mid]].sum() + b[blk[lo:mid]].sum()) % 2:
                    hi = mid
                else:
                    lo = mid
            b[blk[lo]] ^= 1; fixed += 1
        quiet = quiet + 1 if fixed == 0 else 0
        if quiet == 2:
            break
    return b, leak


def toeplitz_hash(bits, d):
    n = len(bits); m = len(d) - n + 1
    conv = np.rint(fftconvolve(d, bits)).astype(np.int64)
    return conv[n - 1:n - 1 + m] % 2


rng = np.random.default_rng(5)
for eve_frac, noise in [(0.0, 0.02), (0.2, 0.02), (0.5, 0.0), (1.0, 0.0)]:
    a, b, e = quantum_phase(20000, eve_frac, noise, rng)
    Q, rest = estimate(a, b, 0.1, rng)
    a, b, e = a[rest], b[rest], e[rest]
    msg = f"Eve {eve_frac:.1f}, noise {noise:.2f}: sifted {len(a)}, QBER {Q:.4f}"
    if 1 - 2 * h(Q) <= 0:
        print(msg, "-> abort (QBER above 11 %)"); continue
    bc, leak = cascade(a, b, Q, rng)
    m = int(len(a) * (1 - h(Q)) - leak - 64)
    if m <= 0:
        print(msg, f"| error correction leaked {leak} bits: nothing left after privacy amplification"); continue
    d = rng.integers(0, 2, len(a) + m - 1)
    ka, kb = toeplitz_hash(a, d), toeplitz_hash(bc, d)
    eve_guess = toeplitz_hash(np.where(e >= 0, e, rng.integers(0, 2, len(e))), d)
    print(msg, f"| leaked {leak}, residual errors {int(np.sum(bc != a))} | final key {m} bits,"
               f" keys equal {np.array_equal(ka, kb)}, Eve guesses {np.mean(eve_guess == ka):.3f} of the final bits")
```

**`quantum_phase`.** Bases and bits are random arrays. For intercepted rounds (`eve`), Eve's result equals Alice's bit when she guesses the basis and is random otherwise; she resends in *her* basis, so the travelling bit and basis are replaced by hers. The channel then flips bits with probability `noise`. Bob's result is correct if his basis matches the travelling basis and random otherwise. Sifting keeps rounds where Bob's basis equals **Alice's**. `eve_bits` records Eve's knowledge in the sifted rounds; she knows Alice's bit exactly when she guessed the basis.

**`estimate`.** A random 10 % of the sifted bits is revealed and discarded. Its error rate estimates $Q$ (noise plus a quarter of Eve's fraction).

**`cascade`.** Comparing the parity of a block reveals whether it contains an odd number of errors. If so, binary search (each step revealing one more parity) finds one error in $\log_2 k$ steps. Blocks of about $0.73/Q$ bits contain roughly one error on average. Errors that come in pairs within a block are invisible in that pass, so later passes **permute** the key randomly and use larger blocks, until two consecutive passes find nothing. Every revealed parity is counted in `leak`, because Eve hears it. (Real Cascade also backtracks into earlier passes, which reduces leakage; this simplified version is less efficient but correct.)

**`toeplitz_hash`.** A Toeplitz matrix is constant along diagonals, so it is defined by $n + m - 1$ random bits `d`, and $(Tx)_i = \sum_j d_{i-j+n-1}x_j$ is a slice of the convolution $d * x$. `fftconvolve` computes it in $O(n\log n)$ instead of building an $m\times n$ matrix (which would need gigabytes for realistic keys). The result is reduced modulo 2.

**The final length.** $n(1 - h(Q))$ removes Eve's possible phase-error information, `leak` removes what error correction revealed, and 64 bits is a safety margin. The **seed** `d` is drawn after the quantum phase and announced publicly; if Eve knew it in advance she could tailor her attack.

**Results.**

- No Eve, 2 % noise: QBER about 1.6–2 %, error correction leaks around 1900 bits, and about 5900 identical secret bits remain. Eve's guesses of the final bits are correct 50 % of the time: pure chance.
- Eve on 20 % of qubits (QBER about 7–9 %): the Shor–Preskill rate is still positive, but this simple error correction leaks too much, so no key survives. Efficient codes matter in practice.
- Eve on 50 % (QBER around 12–15 %) and on everything (25 %): Alice and Bob abort.

Eavesdropping is always detected; it can deny the key but never read it.
:::

## The research frontier

- **Finite-key security** with realistic block sizes, composable security definitions and imperfect devices is where modern QKD theory lives; tight bounds directly increase deployable key rates.
- **Twin-field and MDI-QKD networks**, satellite links and integration into telecom infrastructure (wavelength multiplexing with classical traffic) are moving from demonstrations to services, with active standardisation efforts.
- **Quantum networks beyond QKD**: blind quantum computing (a client delegates a computation without revealing it), position verification and distributed quantum sensing all use the same tools.

**Read next.** Scarani et al., "The security of practical quantum key distribution", *Rev. Mod. Phys.* 81 (2009). Shor and Preskill, "Simple proof of security of the BB84 quantum key distribution protocol", *Phys. Rev. Lett.* 85 (2000). Pirandola et al., "Advances in quantum cryptography", *Adv. Opt. Photon.* 12 (2020). NIST FIPS 203, 204 and 205 (2024).

## Five books, one chapter

:::merge
all: Information gained means disturbance caused, and that can be turned into a secret key.
gentle | introduces BB84 in its very first technical chapter, because one qubit is enough for it.
nc | ends with it, and proves the security step by step.
wong | explains the practical procedure at the end of his chapter on protocols.
survey | looks from the other side: what quantum computers do to today's cryptography.
differ: Older texts treat the attacker as a physicist with a beam splitter. Newer ones ask about composability and device flaws. Section 12.5 here covers the attacks that really happened.
:::

**Further reading on this topic**

:::books
wilde | Chapter 23 | Private communication as information theory
bernhardt | Chapter 3 | BB84 on two pages
:::
