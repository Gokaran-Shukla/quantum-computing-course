---
title: "Shor's Algorithm: Order Finding and Factoring"
part: Part III · Quantum Algorithms
focus: ★★★ Core
time: 10 h
summary: The algorithm that made quantum computing famous. Reducing factoring to finding the order of a number modulo N, and why a random base works with probability at least 1/2; order finding as phase estimation of modular multiplication, its eigenvectors, and why the input |1⟩ is enough; recovering r from a measured fraction with continued fractions; the modular exponentiation circuit and its cost; the discrete-logarithm algorithm and the end of RSA and elliptic-curve cryptography; how many qubits and how much time breaking RSA-2048 is estimated to need today; and how to read claims of "record factorisations" critically. Project - Shor's algorithm simulated end to end (state vector, continued fractions, classical post-processing) for N up to 55.
tag: The algorithm that made the world take quantum computers seriously.
first: 1,2,3,6
---

In 1994 Peter Shor showed that a quantum computer can factor an $n$-bit integer in time polynomial in $n$, while the best known classical algorithm, the number field sieve, takes $\exp\big(O(n^{1/3}\log^{2/3}n)\big)$. The security of RSA, and (through the discrete-logarithm version) of Diffie–Hellman and elliptic-curve cryptography, rests on these problems being hard. This module assembles the pieces you already have, phase estimation and the QFT, into the complete algorithm, and then looks soberly at what it would take to run it.

:::start
plain: Factoring a number is hard, but finding the rhythm in its powers would be enough. Listening for rhythms is precisely what the quantum Fourier transform does well.
can: reduce factoring to finding a period
can: follow the algorithm for N = 15 and 21
can: judge how far away RSA-2048 is
words: factoring, order finding, modular exponentiation, continued fraction, RSA, period, greatest common divisor
:::

## 16.1 From factoring to order finding

Let $N$ be odd and not a prime power (both cases are easy to detect classically). Pick a random $a$ with $1<a<N$. If $\gcd(a,N)>1$, you have found a factor by luck. Otherwise $a$ has an **order** modulo $N$: the smallest $r>0$ with

$$a^r\equiv1\pmod N .$$

If $r$ is even, then $a^r - 1 = (a^{r/2}-1)(a^{r/2}+1)\equiv0\pmod N$, so $N$ divides the product. If moreover $a^{r/2}\not\equiv-1\pmod N$, then $N$ divides neither factor (the minimality of $r$ also rules out $a^{r/2}\equiv1$), so **$\gcd(a^{r/2}\pm1, N)$ are non-trivial factors**. For $N$ with at least two distinct odd prime factors, a random $a$ satisfies both conditions with probability at least $\tfrac12$ (Nielsen and Chuang, Theorem A4.13). A few repetitions suffice.

**Example**, $N = 15$, $a = 7$: the powers are $7, 4, 13, 1$, so $r = 4$, $7^2 = 49\equiv4$, and $\gcd(3, 15) = 3$, $\gcd(5, 15) = 5$.

Everything except finding $r$ is fast classical number theory. **Order finding is the only quantum step.**

:::quiz single
For $N = 21$ and $a = 2$, the powers of 2 modulo 21 are $2, 4, 8, 16, 11, 1$. What factors does the reduction give?
- [ ] none, because $r$ is odd
- [x] $\gcd(2^3-1, 21) = 7$ and $\gcd(2^3+1, 21) = 3$
- [ ] $\gcd(2^6 - 1, 21) = 21$
- [ ] $\gcd(4, 21)$ and $\gcd(2, 21)$
> $r = 6$ is even and $2^3 = 8\not\equiv -1 \pmod{21}$, so $\gcd(7, 21) = 7$ and $\gcd(9, 21) = 3$.
:::

:::exercise From an order to the factors
Write `factor_from_order(a, r, N)` returning the pair of non-trivial factors `(p, q)` with `p * q == N` if the order $r$ gives them, and `None` if $r$ is odd or $a^{r/2}\equiv-1\pmod N$. Use `pow(a, r // 2, N)` and `math.gcd`.

```python starter
import math

def factor_from_order(a, r, N):
    return None
```

```python solution
import math

def factor_from_order(a, r, N):
    if r % 2:
        return None
    x = pow(a, r // 2, N)
    if x == N - 1:
        return None
    p = math.gcd(x - 1, N)
    if p in (1, N):
        return None
    return p, N // p
```

```python tests
check(factor_from_order(7, 4, 15) in [(3, 5), (5, 3)], "N = 15, a = 7, r = 4 gives 3 x 5")
check(factor_from_order(2, 6, 21) in [(7, 3), (3, 7)], "N = 21, a = 2, r = 6 gives 3 x 7")
check(factor_from_order(4, 3, 21) is None, "an odd order fails")
check(factor_from_order(14, 2, 15) is None, "14^1 = -1 mod 15 fails")
p, q = factor_from_order(2, 30, 77) or (None, None)
check(p is not None and p * q == 77, "N = 77 = 7 x 11 with a = 2 (order 30)")
```

**Line by line.** `pow(a, r // 2, N)` computes $a^{r/2}\bmod N$ by repeated squaring, efficient even for 2048-bit numbers. The two failure modes are an odd $r$ and $x = a^{r/2}\equiv-1$. The extra check `p in (1, N)` is defensive; for a correct order and $x\ne\pm1$ it never triggers. The other factor is `N // p`, which equals $\gcd(x+1, N)$.
:::

## 16.2 Order finding as phase estimation

Define the **modular multiplication** unitary on $n = \lceil\log_2N\rceil$ qubits:

$$U_a\ket y = \ket{ay\bmod N}\quad(0\le y<N), \qquad U_a\ket y = \ket y\quad(y\ge N).$$

It is a permutation (since $\gcd(a,N) = 1$, multiplication by $a$ is invertible modulo $N$), hence unitary. Its eigenvectors on the orbit of 1 are

$$\ket{u_s} = \frac1{\sqrt r}\sum_{k=0}^{r-1}e^{-2\pi i\,sk/r}\ket{a^k\bmod N},\qquad U_a\ket{u_s} = e^{2\pi i\,s/r}\ket{u_s},\quad s = 0,\dots,r-1 .$$

(Applying $U_a$ shifts $k\to k+1$, which multiplies each term by $e^{2\pi is/r}$.) So the eigenphases are $s/r$: **phase estimation on $U_a$ reveals $r$**. We can't prepare a specific $\ket{u_s}$ without knowing $r$, but we don't need to:

$$\frac{1}{\sqrt r}\sum_{s=0}^{r-1}\ket{u_s} = \ket1 .$$

Feeding $\ket1$ into the target register makes phase estimation return an estimate of $s/r$ for a **uniformly random** $s$ (Module 15, Section 3). That is the whole quantum algorithm:

1. $t\approx2n$ counting qubits in $\ket+$; work register in $\ket1$.
2. Controlled-$U_a^{2^k}$ for each counting qubit: **modular exponentiation**, $\ket k\ket1\to\ket k\ket{a^k\bmod N}$.
3. Inverse QFT on the counting register; measure $m$, with $m/2^t\approx s/r$.

The same circuit can be read as **period finding**: after step 2, measuring the work register leaves the counting register in a superposition of all $k$ with the same $a^k\bmod N$, a periodic state with period $r$, and the QFT turns it into peaks at multiples of $2^t/r$ (Module 14).

:::widget shor
:::

:::exercise The eigenvectors of modular multiplication
Write `mult_matrix(a, N, n)` returning the $2^n\times 2^n$ permutation matrix of $U_a$ (acting as identity on $y\ge N$), and `eigvec(a, N, n, s, r)` returning $\ket{u_s}$. The tests check $U_a\ket{u_s} = e^{2\pi is/r}\ket{u_s}$ and $\sum_s\ket{u_s} = \sqrt r\ket1$.

```python starter
import numpy as np

def mult_matrix(a, N, n):
    return np.eye(2 ** n)

def eigvec(a, N, n, s, r):
    return np.zeros(2 ** n, dtype=complex)
```

```python solution
import numpy as np

def mult_matrix(a, N, n):
    D = 2 ** n
    U = np.zeros((D, D))
    for y in range(D):
        U[(a * y) % N if y < N else y, y] = 1
    return U

def eigvec(a, N, n, s, r):
    v = np.zeros(2 ** n, dtype=complex)
    for k in range(r):
        v[pow(a, k, N)] += np.exp(-2j * np.pi * s * k / r) / np.sqrt(r)
    return v
```

```python tests
import numpy as np
U = mult_matrix(7, 15, 4)
check_close(U.T @ U, np.eye(16), "U_7 is a permutation matrix (unitary)")
for s in range(4):
    v = eigvec(7, 15, 4, s, 4)
    check_close(U @ v, np.exp(2j * np.pi * s / 4) * v, f"U |u_{s}> = e^(2 pi i {s}/4) |u_{s}>")
total = sum(eigvec(7, 15, 4, s, 4) for s in range(4))
e1 = np.zeros(16); e1[1] = 2
check_close(total, e1, "the sum of the four eigenvectors is sqrt(r) |1> = 2|1>")
U2 = mult_matrix(2, 21, 5)
check_close(U2 @ eigvec(2, 21, 5, 5, 6), np.exp(2j * np.pi * 5 / 6) * eigvec(2, 21, 5, 5, 6), "N = 21, a = 2, s = 5 of r = 6")
```

**Line by line.** Column $y$ of the permutation matrix has a single 1 in row $ay\bmod N$. Values $y\ge N$ aren't residues, so they map to themselves to keep the matrix a permutation. In `eigvec`, `pow(a, k, N)` walks around the orbit $1, a, a^2,\ldots$; the phases $e^{-2\pi isk/r}$ make the state a Fourier mode on that cycle. The last test confirms the key identity that lets the algorithm start from $\ket1$.
:::

## 16.3 Continued fractions: from m to r

The measurement gives $m$ with $\left|\frac{m}{2^t}-\frac sr\right|\le\frac{1}{2^{t+1}}$ with good probability. If $t\ge 2n+1$, so that $2^t\ge2N^2 > 2r^2$, then $s/r$ is the unique fraction with denominator below $N$ that close to $m/2^t$, and the **continued-fraction expansion** of $m/2^t$ finds it: $s/r$ appears among the **convergents** (a classical theorem of Legendre).

**Example** ($N = 15$, $t = 9$): $m = 384$, $384/512 = 0.75 = [0; 1, 3]$, with convergents $0, 1, \tfrac34$. The denominator $4$ satisfies $7^4\equiv1$: $r = 4$.

**Pitfall:** if $\gcd(s, r) > 1$, the convergent is the reduced fraction and its denominator is a **divisor** of $r$. (When $s = 0$ you learn nothing at all.) Remedies: check $a^{r'}\equiv1$; take the least common multiple of the denominators from two or three runs; or try small multiples of $r'$. The probability that $s$ is coprime to $r$ is at least $\Omega(1/\log\log r)$, so $O(\log\log N)$ repetitions suffice; in practice two or three.

:::exercise Continued fractions
Write `convergents(num, den)` returning the list of convergents $(p, q)$ of $\text{num}/\text{den}$, and `recover_order(m, t, a, N)` returning the smallest denominator $q<N$ among the convergents of $m/2^t$ with $a^q\equiv 1\pmod N$, or `None`.

```python starter
def convergents(num, den):
    return []

def recover_order(m, t, a, N):
    return None
```

```python solution
def convergents(num, den):
    out = []
    h0, h1, k0, k1 = 0, 1, 1, 0
    while den:
        q = num // den
        num, den = den, num - q * den
        h0, h1 = h1, q * h1 + h0
        k0, k1 = k1, q * k1 + k0
        out.append((h1, k1))
    return out

def recover_order(m, t, a, N):
    for p, q in convergents(m, 2 ** t):
        if 0 < q < N and pow(a, q, N) == 1:
            return q
    return None
```

```python tests
from fractions import Fraction
check(convergents(384, 512) == [(0, 1), (1, 1), (3, 4)], "384/512 = 3/4 has convergents 0, 1, 3/4")
check(convergents(649, 200)[-1] == (649, 200), "the last convergent is the fraction itself (in lowest terms)")
check(all(Fraction(p, q) for p, q in convergents(355, 113)), "convergents of 355/113 are valid fractions")
check(recover_order(384, 9, 7, 15) == 4, "N = 15: m = 384, t = 9 gives r = 4")
check(recover_order(1707, 11, 2, 21) == 6, "N = 21, a = 2: m = 1707 = 2048 * 5/6 (rounded) gives r = 6")
check(recover_order(0, 9, 7, 15) is None, "m = 0 (s = 0) reveals nothing")
```

**Line by line.** This is Euclid's algorithm: each step takes the integer part $q$ of `num/den` and continues with the reciprocal of the remainder. The convergents follow the standard recurrences $h_k = q_kh_{k-1}+h_{k-2}$ and $k_k = q_kk_{k-1}+k_{k-2}$, started from $(h_{-2}, h_{-1}) = (0, 1)$ and $(k_{-2}, k_{-1}) = (1, 0)$. `recover_order` checks each denominator classically with fast modular exponentiation, which also rejects divisors of $r$ that came from $\gcd(s,r)>1$.
:::

## 16.4 The modular exponentiation circuit

The quantum cost is dominated by computing $\ket k\ket1\to\ket k\ket{a^k\bmod N}$. Writing $k = \sum_jk_j2^{t-1-j}$, it is a sequence of controlled multiplications by the classically precomputed constants $a^{2^{t-1-j}}\bmod N$. Each controlled multiplication is built from controlled modular additions, each from adders (Modules 08 and 14).

| Resource | Textbook construction | Notes |
|---|---|---|
| Logical qubits | about $2n$ to $3n$ (Beauregard: $2n+3$ with a semiclassical QFT) | the QFT register can be a single recycled qubit |
| Gates | $O(n^3)$ with schoolbook arithmetic | $O(n^2\log n\log\log n)$ with fast multiplication |
| Depth | $O(n^3)$, or $O(n^2)$ with parallel adders | trade qubits for depth |

For $N$ = 15 the multiplications are cute permutations. Multiplying by 2 modulo 15 is a cyclic shift of the 4 bits, and multiplying by 7 is a cyclic shift followed by flipping all bits (since $7\equiv-8$ and $-z\equiv 15 - z$ is the bitwise complement for $0<z<15$):

:::challenge Multiplication by 2 modulo 15
target: qasm:qreg q[4]; swap q[0],q[1]; swap q[1],q[2]; swap q[2],q[3];
gates: swap,cx,x
max: 3
n: 4

On 4 qubits holding $y$ (qubit 0 is the most significant bit), build $U_2\ket y = \ket{2y\bmod 15}$ for $1\le y\le14$. Hint: write $2y$ in binary and see what happens to the bit that falls off the top.

```qasm solution
swap q[0],q[1];
swap q[1],q[2];
swap q[2],q[3];
```
$2y\bmod 15$ moves every bit one place up, and the overflowing top bit $2^4 = 16\equiv1$ re-enters at the bottom: a **cyclic left rotation** of the bits. Three SWAPs rotate the four wires: the bit on wire 1 moves to wire 0, and so on, while wire 0's bit travels down to wire 3. The circuit also maps $0\to0$ and $15\to15$, which is harmless because Shor's algorithm only ever feeds it the orbit of 1.
:::

:::challenge Multiplication by 7 modulo 15
target: qasm:qreg q[4]; swap q[2],q[3]; swap q[1],q[2]; swap q[0],q[1]; x q[0]; x q[1]; x q[2]; x q[3];
gates: swap,x,cx
max: 7
n: 4

Build $U_7\ket y = \ket{7y\bmod15}$ for $1\le y\le 14$. Hint: $7\equiv-8\pmod{15}$, multiplying by 8 is three left rotations (or one right rotation), and $-z\bmod 15$ is the complement of the four bits of $z$ when $0<z<15$.

```qasm solution
swap q[2],q[3];
swap q[1],q[2];
swap q[0],q[1];
x q[0];
x q[1];
x q[2];
x q[3];
```
$8y\equiv 2^{-1}y$, a cyclic **right** rotation (three SWAPs in the opposite order), and then $7y\equiv -8y$ is $15 - 8y$, which flips every bit. Check $y = 1$: rotate right $0001\to1000 = 8$, flip, giving $0111 = 7$. ✓ Such hand-made circuits only exist because $N = 15$ is special; general $N$ needs the full arithmetic.
:::

## 16.5 Discrete logarithms and elliptic curves

Given a generator $g$ of a cyclic group of order $r$ and $h = g^x$, find $x$. Shor's second algorithm finds the hidden period of $f(a, b) = g^ah^{-b}$, which is constant on the line $\{(a, b): a\equiv bx \bmod r\}$, using a two-register QFT (a hidden subgroup of $\mathbb Z_r\times\mathbb Z_r$, Module 13). The same algorithm works in **any** group where the group operation can be computed by a circuit, including the points of an elliptic curve. This breaks Diffie–Hellman, DSA and elliptic-curve cryptography (ECDSA, ECDH, the backbone of TLS and cryptocurrencies). For elliptic curves the quantum cost is actually *lower* than for RSA of equivalent classical security, because the numbers involved are shorter (about 256 bits versus 2048 to 3072).

:::quiz multi
Which cryptosystems does Shor's algorithm break, given a large enough fault-tolerant quantum computer?
- [x] RSA
- [x] Diffie–Hellman key exchange over finite fields
- [x] Elliptic-curve signatures (ECDSA, Ed25519)
- [ ] AES-256
- [ ] Lattice-based ML-KEM (Kyber)
> RSA relies on factoring; Diffie–Hellman and ECC on discrete logarithms, all abelian hidden subgroup problems. AES only suffers Grover's quadratic speed-up. Lattice problems correspond to non-abelian hidden subgroup problems (or no HSP at all), for which no efficient quantum algorithm is known.
:::

## 16.6 What breaking RSA-2048 would take

A 2048-bit RSA key needs a **fault-tolerant** quantum computer: thousands of logical qubits and billions of logical operations, each logical qubit encoded in hundreds to thousands of physical qubits (Module 24). Published estimates have fallen steadily as algorithms improved:

| Year | Estimate (surface code, $10^{-3}$ physical error rate) |
|---|---|
| 2012 | of order $10^8$–$10^9$ physical qubits (Fowler et al.) |
| 2019 | about $2\times10^7$ physical qubits, 8 hours (Gidney and Ekerå) |
| 2025 | fewer than $10^6$ physical qubits, under a week (Gidney) |

The improvements came from smarter arithmetic (windowing, approximate residue arithmetic), better magic-state factories and denser layouts, not from better hardware. Today's largest machines have about a thousand physical qubits and only a handful of logical qubits. The gap is large but shrinking from both sides, and data encrypted today may be stored and decrypted later ("harvest now, decrypt later"). That is why the migration to post-quantum cryptography is under way now (Module 12).

**Reading claims critically.** Experiments that "factor" 15, 21 or larger numbers usually **compile the circuit using knowledge of the answer** (for example, hard-coding the period), which removes the hard part. Smolin, Smith and Vargo ("Oversimplifying quantum factoring", *Nature* 2013) showed that such shortcuts can "factor" arbitrarily large numbers with two qubits. A genuine demonstration must implement modular exponentiation without knowing the factors. Claims of factoring large numbers with annealers or variational algorithms rely on heuristics with no known scaling advantage.

:::quiz single
A paper claims to factor a 48-bit number on a 10-qubit device using Shor's algorithm. What is the most important question to ask?
- [ ] How long did the classical pre-processing take?
- [x] Was the modular exponentiation implemented without using knowledge of the factors or of the order?
- [ ] Was the QFT exact or approximate?
- [ ] How many measurement shots were taken?
> With $n = 48$, Shor's algorithm needs at least about $2n$ logical qubits. Ten physical qubits means the circuit must have been simplified, typically using the answer. The approximate QFT and the shot count are minor details.
:::

## 16.7 Before the quantum computer starts: the easy cases, and the luck of the draw

Shor's algorithm is mostly classical. A complete program first does what's easy:

1. **Is $N$ even?** Then 2 is a factor.
2. **Is $N$ a prime?** Check it with the Miller–Rabin test, which is fast. (Primes have no factors to look for.)
3. **Is $N = a^b$?** Try each $b$ from 2 to $\log_2N$, and take the integer root.
4. **Choose $a$ at random.** If $\gcd(a, N) > 1$ you've already found a factor.
5. Only now: find the order $r$ of $a$ with the quantum computer.
6. If $r$ is odd, or $a^{r/2}\equiv-1$, choose another $a$.

**How often does step 6 send you back?** If $N$ has $k$ different odd prime factors, a random $a$ fails with probability at most $2^{1-k}$. For a product of two primes, then, at least half of all choices work, and two attempts are enough on average.

Why must prime powers be removed? For $N = p^b$ the only square roots of 1 are $\pm1$, so *every* $a$ would fail in step 6, for ever.

:::quiz single
$N = 27$. What does the algorithm do?
- [ ] It runs the quantum part, which finds the factor 3
- [x] It finds $27 = 3^3$ in the classical part and never starts the quantum computer
- [ ] It fails, because 27 is odd
- [ ] It says that 27 is a prime
> For a prime power, the quantum part could run for ever without success.
:::

:::exercise How good is a random choice?
Write `good_fraction(N)`: among all $a$ with $1<a<N$ and $\gcd(a,N)=1$, the fraction for which the order $r$ is even **and** $a^{r/2}\not\equiv-1\pmod N$. Then write `classical_checks(N)`, which returns a factor for even numbers and perfect powers, and `None` otherwise.

```python starter
from math import gcd

def good_fraction(N):
    return 0.5

def classical_checks(N):
    return 2 if N % 2 == 0 else None
```

```python solution
from math import gcd

def good_fraction(N):
    good = total = 0
    for a in range(2, N):
        if gcd(a, N) != 1:
            continue
        total += 1
        x, r = a, 1
        while x != 1:
            x, r = x * a % N, r + 1
        good += r % 2 == 0 and pow(a, r // 2, N) != N - 1
    return good / total

def classical_checks(N):
    if N % 2 == 0:
        return 2
    for b in range(2, N.bit_length() + 1):
        root = round(N ** (1 / b))
        for c in (root - 1, root, root + 1):
            if c > 1 and c ** b == N:
                return c
    return None
```

```python tests
check_close(good_fraction(15), 6 / 7, "N = 15: six of the seven choices work")
check(good_fraction(9) == 0 and good_fraction(25) == 0, "prime powers: no choice ever works")
check(all(good_fraction(N) >= 0.5 for N in (21, 33, 35, 77, 91)), "products of two primes: at least half")
check(classical_checks(22) == 2 and classical_checks(3 ** 7) in (3, 27) and classical_checks(49) == 7, "the easy cases")
check(classical_checks(15) is None and classical_checks(10403) is None, "15 and 101 x 103 need the quantum part")
```

**Line by line.** Finding the order by repeated multiplication is what a quantum computer would do exponentially faster. `pow(a, r//2, N)` is modular exponentiation. The root is rounded and its neighbours are tried, because floating-point roots can be off by one. For very large $N$ use an integer root by bisection.
:::

## This module on one page

- $a^r\equiv1$ with $r$ even gives factors $\gcd(a^{r/2}\pm1, N)$.
- Phase estimation of "multiply by $a$" delivers $s/r$.
- Continued fractions turn a measured decimal into the fraction $s/r$.
- Modular exponentiation costs nearly everything.
- RSA and elliptic curves fall, hash functions and AES-256 don't.

**Common mistakes**

| Mistake | Better |
|---|---|
| "It tries all factors at the same time" | it finds a period |
| Demonstrations with 15 show that RSA is in danger | they use knowledge of the answer; look at resource estimates |
| Forgetting that $s$ and $r$ may share a factor | then you get a divisor of $r$: repeat |

## Challenge questions

**1.** Why must $N$ be odd and not a prime power, and how do you handle those cases classically?

:::answer Answer
If $N$ is even, 2 is a factor. If $N = p^k$ (a prime power), the reduction fails: the multiplicative group modulo $p^k$ is cyclic, so $a^{r/2}\equiv-1$ for every $a$ of even order, which means the reduction always lands in the bad case. Prime powers are detected classically by computing $N^{1/k}$ for $k = 2, \ldots, \log_2N$ and checking whether it is an integer, in polynomial time. For $N$ with at least two distinct odd prime factors, the Chinese remainder theorem makes the orders modulo each prime independent, which gives the success probability of at least $\tfrac12$.
:::

**2.** Why does Shor's algorithm use $t\approx2n$ counting qubits rather than $n$?

:::answer Answer
The algorithm must distinguish fractions $s/r$ with denominators up to $N$. Two distinct fractions with denominators below $N$ differ by at least $1/N^2$. To pin $s/r$ down uniquely with continued fractions, the measured approximation must be within $1/(2r^2)$, which needs a resolution of about $1/N^2$, that is $2^t\gtrsim N^2$ and $t\approx 2n$. With the semiclassical QFT these $2n$ counting qubits become $2n$ rounds on one recycled qubit.
:::

**3.** Estimate how the number of logical operations of textbook Shor scales with $n$, and why the classical number field sieve still matters for choosing key sizes.

:::answer Answer
Modular exponentiation is $2n$ controlled modular multiplications, each $O(n)$ controlled modular additions of $O(n)$ gates: $O(n^3)$, about $10^{10}$ Toffoli-level operations for $n = 2048$ with simple methods, less with optimisations. The number field sieve runs in $\exp\big((64/9)^{1/3}(\ln N)^{1/3}(\ln\ln N)^{2/3}\big)$, which sets **classical** security levels (RSA-2048 is about 112-bit classical security). Against quantum attackers key size doesn't help much, since doubling $n$ only multiplies the quantum cost by about 8. That is why the answer to Shor is to replace RSA, not to enlarge it.
:::

## Plan your project: Shor's algorithm, simulated end to end

**What to build.**

1. `order_finding_distribution(a, N, t)`: a state-vector simulation of the quantum part. Keep the state as a $2^t\times2^n$ array (counting register × work register), start with the counting register uniform and the work register $\ket1$, apply each controlled-$U_a^{2^{t-1-j}}$ as a **permutation** of the work register on the rows where counting bit $j$ is 1, then the inverse QFT along the first axis (an FFT), and return the counting-register probabilities.
2. Check it for $N = 15$, $a = 7$: peaks at multiples of $2^t/4$.
3. `shor(N, rng)`: the full algorithm. Random $a$; lucky gcd; quantum sample; continued fractions (`fractions.Fraction(m, 2**t).limit_denominator(N - 1)`); verify $a^r\equiv1$; the reduction; repeat on failure. Return the factors and a log.
4. Run it on $N\in\{15, 21, 33, 35, 39, 51, 55\}$, and estimate for $N = 21$ the fraction of quantum runs (for $a$ coprime to $N$) that directly yield factors.
5. Bonus: compare the simulation's memory with what a real device needs: $2^{t+n}$ amplitudes versus $t + n$ qubits.

**Plan before you code.** Why does `np.fft.fft` (with the minus sign) implement the *inverse* QFT? How do you apply a permutation to the columns of an array in NumPy? What fraction of runs should fail because $\gcd(s, r) > 1$?

**Milestones.** (1) The distribution for $N = 15$. (2) Continued fractions recovering $r$. (3) The full loop. (4) Statistics for $N = 21$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from fractions import Fraction
from math import gcd


def order_finding_distribution(a, N, t):
    n = int(np.ceil(np.log2(N)))
    M, D = 2 ** t, 2 ** n
    state = np.zeros((M, D), dtype=complex)
    state[:, 1] = 1 / np.sqrt(M)                       # H^t on the counting register, work register |1>
    for j in range(t):                                  # counting qubit j controls U_a^(2^(t-1-j))
        mult = pow(a, 2 ** (t - 1 - j), N)
        perm = np.arange(D)
        perm[:N] = (np.arange(N) * mult) % N            # y -> mult*y mod N for y < N, identity above
        rows = [k for k in range(M) if (k >> (t - 1 - j)) & 1]
        new = np.zeros_like(state[rows])
        new[:, perm] = state[rows]                       # amplitude of |y> moves to |perm[y]>
        state[rows] = new
    state = np.fft.fft(state, axis=0) / np.sqrt(M)      # inverse QFT on the counting register
    return (np.abs(state) ** 2).sum(axis=1)


def shor(N, rng, max_tries=20):
    n = int(np.ceil(np.log2(N))); t = 2 * n + 1
    log = []
    for attempt in range(max_tries):
        a = int(rng.integers(2, N - 1))
        g = gcd(a, N)
        if g > 1:
            log.append(f"lucky: gcd({a}, {N}) = {g}"); return g, N // g, log
        P = order_finding_distribution(a, N, t)
        m = int(rng.choice(2 ** t, p=P / P.sum()))
        r = Fraction(m, 2 ** t).limit_denominator(N - 1).denominator
        if pow(a, r, N) != 1:
            log.append(f"a = {a}: m = {m} gave r = {r}, but a^r != 1 mod N; retry"); continue
        if r % 2:
            log.append(f"a = {a}: r = {r} is odd; retry"); continue
        x = pow(a, r // 2, N)
        if x == N - 1:
            log.append(f"a = {a}: a^(r/2) = -1 mod N; retry"); continue
        f = gcd(x - 1, N)
        log.append(f"a = {a}: m = {m}, r = {r}, a^(r/2) = {x}, gcd = {f}")
        return f, N // f, log
    return None, None, log


rng = np.random.default_rng(1)
P = order_finding_distribution(7, 15, 9)
print("N = 15, a = 7, t = 9: outcomes", {k: round(float(v), 4) for k, v in enumerate(P) if v > 1e-9})

for N in [15, 21, 33, 35, 39, 51, 55]:
    f1, f2, log = shor(N, rng)
    print(f"N = {N}: {f1} x {f2} after {len(log)} attempt(s); last step: {log[-1]}")

# statistics for N = 21 over every a coprime to 21
N, t = 21, 11
direct, total = 0, 0
for a in range(2, N - 1):
    if gcd(a, N) > 1:
        continue
    P = order_finding_distribution(a, N, t)
    for m in rng.choice(2 ** t, size=200, p=P / P.sum()):
        r = Fraction(int(m), 2 ** t).limit_denominator(N - 1).denominator
        ok = pow(a, r, N) == 1 and r % 2 == 0 and pow(a, r // 2, N) != N - 1
        direct += ok; total += 1
print(f"N = 21: {direct / total:.1%} of quantum runs (a coprime to 21) give the factors directly")
n = 5
print(f"simulation memory for N = 21: 2^(t+n) = {2 ** (t + n):,} amplitudes ({16 * 2 ** (t + n) / 2**20:.1f} MiB); a device needs {t + n} qubits")
```

**The state layout.** Rows index the counting register ($2^t$ values) and columns the work register ($2^n$ values), so the state of $t + n$ qubits is a $2^t\times2^n$ array. The Hadamards make the first column uniform: amplitude $2^{-t/2}$ on every $\ket k\ket1$.

**Controlled multiplications.** For counting qubit $j$ (weight $2^{t-1-j}$), the constant $a^{2^{t-1-j}}\bmod N$ is computed classically by repeated squaring (`pow`). The rows with bit $j$ set get the permutation $y\to\text{mult}\cdot y\bmod N$ applied to their columns: `new[:, perm] = state[rows]` writes the amplitude of column $y$ into column `perm[y]`. After all $t$ steps, row $k$ holds $\ket{a^k\bmod N}$: that is modular exponentiation.

**Inverse QFT.** Our QFT has $e^{+2\pi ijk/M}$, so its inverse has $e^{-2\pi ijk/M}$, which is exactly what `np.fft.fft` computes, up to the normalisation $1/\sqrt M$. Summing $|{\cdot}|^2$ over the work register gives the counting distribution.

**N = 15.** With $t = 9$ the outcomes are exactly 0, 128, 256 and 384, each with probability $\tfrac14$: multiples of $512/4$, because $r = 4$ divides $2^t$.

**`shor`.** `Fraction(m, 2**t).limit_denominator(N - 1)` returns the best rational approximation with denominator below $N$, which is the continued-fraction step. If $\gcd(s, r) > 1$ it yields a divisor of $r$, caught by the check $a^r\equiv1$ (or later by the reduction). Every composite in the list is factored within a few attempts; for small $N$ a random $a$ often shares a factor with $N$ by luck, which is impossible to rely on for 2048-bit $N$.

**Statistics.** For $N = 21$, about 23 % of the quantum runs with a coprime $a$ give the factors directly. Some bases are bad outright: $a = 4$ and $16$ have odd order 3, and $a = 20\equiv-1$ has $a^{r/2}\equiv-1$. For the others (orders 2 and 6), the run fails when $s = 0$ or when $\gcd(s, r) > 1$ and continued fractions return only a divisor of $r$; with $r = 6$ only $s = 1$ and $s = 5$ are coprime to $r$. Taking the least common multiple of the denominators from two runs, or simply retrying with a new $a$, is cheap, so the expected number of quantum runs stays small.

**Memory.** The simulation stores $2^{16} = 65{,}536$ amplitudes (1 MiB) for 16 qubits. For RSA-2048, $t + n\approx 6000$ logical qubits correspond to $2^{6000}$ amplitudes, a number with 1800 digits, which is why no classical computer can run this simulation, and why a quantum computer could.
:::

## The research frontier

- **Cheaper factoring circuits.** Regev's 2023 algorithm uses multi-dimensional lattice post-processing to cut the gate count per run to about $O(n^{1.5})$, at the cost of more runs and more qubits; follow-ups reduce its space. Whether it beats optimised Shor in practice is an active question.
- **Resource estimation as a discipline.** Turning algorithms into qubit counts and run times needs detailed models of error correction, magic-state factories and layout (Module 24). Estimates for RSA and ECC are tracked carefully because they set the deadline for post-quantum migration.
- **Post-quantum cryptanalysis.** Whether quantum algorithms give more than Grover-type speed-ups against lattice, code-based and hash-based schemes is studied intensively; a 2024 claimed quantum algorithm for lattice problems was withdrawn after a bug was found, showing how delicate these questions are.

**Read next.** Shor, "Polynomial-time algorithms for prime factorization and discrete logarithms on a quantum computer", *SIAM J. Comput.* 26 (1997). Nielsen and Chuang, Sections 5.3–5.4 and Appendix 4. Gidney and Ekerå, "How to factor 2048 bit RSA integers in 8 hours using 20 million noisy qubits", *Quantum* 5 (2021). Gidney, "How to factor 2048 bit RSA integers with less than a million noisy qubits" (2025).

## Five books, one chapter

:::merge
all: Factoring becomes order finding, order finding becomes phase estimation.
gentle | has a whole chapter on it, with an example calculated to the end and a discussion of its efficiency.
nc | proves the success probability, and adds what number theory you need in an appendix.
wong | does all steps with small numbers, including the modular exponentiation.
hidary | explains a program that factors small numbers.
survey | gives the numbers for real keys: logical qubits and Toffoli gates.
differ: Cost estimates in books grow old quickly. In 2012 one spoke of a billion physical qubits, in 2019 of twenty million, in 2025 of less than one million for RSA-2048. Look for the newest estimate and for its assumptions.
:::

**Further reading on this topic**

:::books
mermin | Chapter 3 | Breaking RSA, step by step
dewolf | Chapter 5 | Shor's algorithm in ten pages
:::
