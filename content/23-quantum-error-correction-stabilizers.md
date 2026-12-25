---
title: "Quantum Error Correction I: Stabilizer Codes"
part: Part IV · Noise, Errors and Fault Tolerance
focus: ★★★ Core
time: 10 h
summary: How to protect quantum information that can't be copied or looked at. Why quantum error correction seemed impossible and why it isn't; the repetition code, syndrome measurement and the discretisation of errors; Shor's nine-qubit code; the stabilizer formalism (Pauli group, code space, logical operators, distance, [[n,k,d]]); the Knill–Laflamme conditions; CSS codes and the Steane code; the five-qubit perfect code; degeneracy and decoding; and the Gottesman–Knill theorem. Project - exact logical error rates of the five-qubit and Steane codes under depolarising noise with a minimum-weight lookup decoder, and their pseudo-thresholds.
tag: Protect a state you aren't allowed to look at.
first: 1,2,3
---

Classical error correction is simple: copy the bit three times and take a majority vote. Quantum information seems to forbid every step of that recipe. You can't copy an unknown state (no-cloning), you can't look at it to check for errors (measurement collapses it), and errors are continuous (a qubit can be rotated by any small angle, not just flipped). In 1995 Peter Shor showed that quantum error correction is possible anyway, and by 1997 the theory of stabilizer codes (Gottesman; Calderbank, Rains, Shor and Sloane) had made it systematic. This module is that theory.

:::start
plain: To protect a message, you repeat it. But a qubit can't be copied, and you may not look at it. The way out: spread it over several qubits, and ask only questions such as "do these two agree?", which say nothing about the content.
can: explain how errors are found without destroying the state
can: work with stabilizers
can: say what the distance of a code means
words: quantum error correction, syndrome, stabilizer, logical qubit, code distance, parity check, CSS code, Steane code
:::

## 23.1 The repetition code, quantum style

Encode one qubit into three:

$$\alpha\ket0+\beta\ket1\ \mapsto\ \alpha\ket{000}+\beta\ket{111}.$$

This is not cloning: we get an entangled state, not three copies of $\alpha\ket0+\beta\ket1$. Suppose an $X$ error hits one qubit. To find it without learning $\alpha$ and $\beta$, measure the **parities** $Z_0Z_1$ and $Z_1Z_2$. Both $\ket{000}$ and $\ket{111}$ have even parity, so the outcomes reveal *where* the error is, and nothing about the encoded amplitudes:

| Error | $Z_0Z_1$ | $Z_1Z_2$ | Correction |
|---|---|---|---|
| none | $+1$ | $+1$ | none |
| $X_0$ | $-1$ | $+1$ | $X_0$ |
| $X_1$ | $-1$ | $-1$ | $X_1$ |
| $X_2$ | $+1$ | $-1$ | $X_2$ |

These outcomes form the **syndrome**. The code fails only if two or more qubits flip, so with independent flips of probability $p$, the logical error rate is $3p^2 - 2p^3$, which is smaller than $p$ when $p < \frac12$.

**Continuous errors become discrete.** Suppose qubit 0 is rotated by a small angle: $R_x(\epsilon) = \cos\frac\epsilon2 I - i\sin\frac\epsilon2X$. The state becomes a superposition of "no error" and "$X_0$ error". Measuring the syndrome collapses it: with probability $\cos^2\frac\epsilon2$ onto "no error", and with probability $\sin^2\frac\epsilon2$ onto "$X_0$", which we then fix. Correcting a discrete set of errors corrects every linear combination of them. This **discretisation of errors** is the key that makes quantum error correction possible.

:::challenge Encode into the bit-flip code
target: qasm:qreg q[3]; cx q[0],q[1]; cx q[0],q[2];
gates: cx,h,x
max: 2
n: 3

Build the encoder $\ket{\psi}\ket{00}\mapsto\alpha\ket{000}+\beta\ket{111}$ for any input state $\ket\psi = \alpha\ket0+\beta\ket1$ on qubit 0. The checker compares the whole unitary.

```qasm solution
cx q[0],q[1];
cx q[0],q[2];
```
Each CNOT copies the *basis label* of qubit 0 into a fresh qubit: $\ket{0}\ket{00}\mapsto\ket{000}$ and $\ket1\ket{00}\mapsto\ket{111}$. By linearity, a superposition goes to the entangled codeword. No-cloning is respected because the output is not $\ket\psi^{\otimes3}$.
:::

:::challenge Measure the syndrome and correct coherently
target: state:0.852524|00011>+0.522687|11111>
locked: ry(1.1) q[0]; cx q[0],q[1]; cx q[0],q[2]; x q[1];
gates: cx,ccx,x
max: 12
n: 5

The grey gates prepare an encoded state on qubits 0–2 and then hit it with an $X_1$ error. Copy the parity $Z_0Z_1$ into ancilla $q_3$ and $Z_1Z_2$ into ancilla $q_4$ with CNOTs, then correct using Toffoli gates controlled by the ancillas, so that the decoder would work for an error on any single qubit, not just this one. The target is the corrected codeword with the syndrome $\ket{11}$ left in the ancillas.

```qasm solution
cx q[0],q[3];
cx q[1],q[3];
cx q[1],q[4];
cx q[2],q[4];
x q[4];
ccx q[3],q[4],q[0];
x q[4];
x q[3];
ccx q[3],q[4],q[2];
x q[3];
ccx q[3],q[4],q[1];
```
Two CNOTs XOR the bits of qubits 0 and 1 into $q_3$, so $q_3$ holds their parity (1 means $Z_0Z_1 = -1$); likewise for $q_4$. The correction follows the table: syndrome $(1,0)$ flips $q_0$, $(0,1)$ flips $q_2$, $(1,1)$ flips $q_1$. Each case is a Toffoli with $X$ gates around the controls that must be 0. Here the syndrome is $(1,1)$, so only the last Toffoli fires, and the data return to $\cos(0.55)\ket{000}+\sin(0.55)\ket{111}$. The ancillas keep the syndrome; in a real device they are measured and reset for the next round.
:::

## 23.2 Phase flips and Shor's code

The repetition code is blind to $Z$ errors: $Z_0$ maps $\alpha\ket{000}+\beta\ket{111}$ to $\alpha\ket{000}-\beta\ket{111}$, another valid codeword. In the Hadamard basis, $Z$ acts like $X$, so the **phase-flip code** $\ket{+++},\ket{---}$ with checks $X_0X_1$, $X_1X_2$ corrects one $Z$ error. **Shor's code** (1995) concatenates the two: encode against phase flips, then protect each of the three qubits against bit flips,

$$\ket{0_L} = \tfrac{1}{2\sqrt2}(\ket{000}+\ket{111})^{\otimes3},\qquad \ket{1_L} = \tfrac{1}{2\sqrt2}(\ket{000}-\ket{111})^{\otimes3}.$$

It corrects an arbitrary error on any one of its nine qubits: $X$ errors through the inner checks, $Z$ errors through the outer ones, and $Y = iXZ$ through both. Since $\{I,X,Y,Z\}$ span all single-qubit operators, correcting these four corrects *every* single-qubit error.

## 23.3 The stabilizer formalism

The codes above share a structure. The **Pauli group** $\mathcal P_n$ consists of tensor products of $I,X,Y,Z$ with phases $\pm1,\pm i$. Two Pauli operators either commute or anticommute.

A **stabilizer code** is defined by an abelian subgroup $\mathcal S\subset\mathcal P_n$ with $-I\notin\mathcal S$, generated by $n-k$ independent generators $S_1,\dots,S_{n-k}$:

- **code space**: the states with $S_i\ket\psi = \ket\psi$ for all $i$; it has dimension $2^k$, so it encodes $k$ qubits;
- **syndrome** of an error $E$: the list of $\pm1$ values telling whether $E$ commutes or anticommutes with each $S_i$;
- **logical operators**: Paulis that commute with every stabilizer but are not in $\mathcal S$. They map the code space to itself non-trivially;
- **distance** $d$: the minimum weight of a logical operator. An $[[n,k,d]]$ code corrects any error of weight up to $\lfloor(d-1)/2\rfloor$.

For the bit-flip code, $\mathcal S = \langle Z_0Z_1, Z_1Z_2\rangle$, $\bar X = X_0X_1X_2$, $\bar Z = Z_0$: distance 1 against general errors, because the weight-1 $Z_0$ is a logical operator. That is the blind spot in stabilizer language.

**Binary representation.** Writing a Pauli (up to phase) as a vector $(\vec x|\vec z)\in\mathbb F_2^{2n}$, two Paulis commute exactly when the symplectic product $\vec x\cdot\vec z' + \vec z\cdot\vec x' \bmod 2$ is 0. Error correction becomes linear algebra over $\mathbb F_2$.

:::widget stabcode
:::

**Degeneracy.** In the widget, put $Z$ errors on qubits 3, 4, 5 and 6 of the Steane code: that is the stabilizer $Z_3Z_4Z_5Z_6$, the syndrome is trivial and nothing needs fixing, because the error acts as the identity on the code space. Then try a weight-2 error such as $X$ on qubits 0 and 1: the decoder misreads it as a single error and completes a logical operator. Different errors with the same effect on code states make quantum codes **degenerate**, which classical codes have no analogue of.

:::exercise Syndromes from the symplectic product
Write `commutes(a, b)` for Pauli strings such as `"XZIY"` (True if they commute) and `syndrome(stabilizers, error)` returning the list of 0/1 values (1 when the error anticommutes with that stabilizer).

```python starter
def commutes(a, b):
    return True

def syndrome(stabilizers, error):
    return [0] * len(stabilizers)
```

```python solution
def commutes(a, b):
    anti = 0
    for p, q in zip(a, b):
        if p != "I" and q != "I" and p != q:
            anti ^= 1                     # different non-identity Paulis anticommute
    return anti == 0

def syndrome(stabilizers, error):
    return [0 if commutes(s, error) else 1 for s in stabilizers]
```

```python tests
check(commutes("XX", "ZZ"), "XX and ZZ commute (two anticommuting positions)")
check(not commutes("XI", "ZI"), "X and Z anticommute")
check(commutes("XYZ", "XYZ"), "everything commutes with itself")
steane = ["IIIXXXX", "IXXIIXX", "XIXIXIX", "IIIZZZZ", "IZZIIZZ", "ZIZIZIZ"]
check(all(commutes(a, b) for a in steane for b in steane), "Steane stabilizers commute pairwise")
check(syndrome(steane, "IIIIIIX") == [0, 0, 0, 1, 1, 1], "X on qubit 6: Z checks read 111 = binary 7")
check(syndrome(steane, "IIZIIII") == [0, 1, 1, 0, 0, 0], "Z on qubit 2: X checks read 011 = binary 3")
check(syndrome(steane, "IIIZZZZ") == [0] * 6, "a stabilizer has trivial syndrome")
```

**Line by line.** At each position, two Pauli matrices anticommute exactly when both are non-identity and different. A tensor product picks up a factor $-1$ for each such position, so the operators commute when the count is even, tracked by XOR. The Steane tests show its beautiful structure: the qubits are numbered so that the syndrome of a single error, read as a binary number, names the faulty qubit (plus one).
:::

## 23.4 When can errors be corrected?

**Knill–Laflamme conditions** (1997). A code with projector $P$ onto the code space can correct a set of errors $\{E_a\}$ if and only if

$$PE_a^\dagger E_bP = c_{ab}\,P$$

for some Hermitian matrix $(c_{ab})$. In words: errors either map the code space to orthogonal subspaces (distinguishable by measurement), or act identically on it (degenerate), and in neither case does the error reveal information about the encoded state. For stabilizer codes this becomes: for every pair, $E_a^\dagger E_b$ is either in $\mathcal S$ (harmless) or anticommutes with some stabilizer (detectable). Hence an $[[n,k,d]]$ code corrects all errors of weight $\le t$ when $2t < d$.

**The quantum Singleton bound** $n - k\ge2(d-1)$ and the **quantum Hamming bound** (for non-degenerate codes correcting $t$ errors, $\sum_{j\le t}\binom nj3^j\le2^{n-k}$) limit what codes can do. The **five-qubit code** $[[5,1,3]]$ (Laflamme, Miquel, Paz and Zurek; Bennett, DiVincenzo, Smolin and Wootters, 1996) saturates the Hamming bound: its $2^4 = 16$ syndromes match exactly the $1 + 5\times3$ correctable errors. It is the smallest code that corrects any single-qubit error.

:::quiz multi
Which statements are correct?
- [x] An $[[n,k,d]]$ stabilizer code has $n-k$ independent stabilizer generators
- [x] The five-qubit code is the smallest code correcting an arbitrary single-qubit error
- [ ] A distance-3 code corrects any two errors
- [x] Measuring stabilizers doesn't disturb code states
- [ ] Degenerate codes are worse than non-degenerate ones
> A distance-$d$ code corrects $\lfloor(d-1)/2\rfloor$ errors: one for $d = 3$. Code states are $+1$ eigenstates of every stabilizer, so measuring a stabilizer returns $+1$ with certainty and leaves them unchanged. Degeneracy can help: it can let a code correct more error patterns than its syndromes alone would suggest, and degenerate codes like the surface code are the best we have.
:::

## 23.5 CSS codes and the Steane code

**Calderbank–Shor–Steane** (CSS) codes (1996) build quantum codes from two classical linear codes $C_2\subset C_1$: $X$ errors are corrected with the parity checks of $C_1$ (as $Z$-type stabilizers) and $Z$ errors with those of $C_2^\perp$ (as $X$-type stabilizers). The commutation requirement becomes $C_2\subset C_1$.

The **Steane code** $[[7,1,3]]$ uses the classical $[7,4,3]$ Hamming code for both. Its parity-check matrix has the binary numbers 1 to 7 as columns:

$$H = \begin{pmatrix}0&0&0&1&1&1&1\\0&1&1&0&0&1&1\\1&0&1&0&1&0&1\end{pmatrix},$$

and its stabilizers are the rows of $H$ with $X$s and with $Z$s. Because the Hamming code contains its dual, the $X$- and $Z$-type checks commute. Steane's code has a special property: every Clifford gate ($H$, $S$, CNOT) can be applied **transversally**, qubit by qubit, which makes it attractive for fault tolerance (Module 24).

:::exercise Find the distance of a stabilizer code
Write `code_distance(stabilizers, max_weight=4)`: the smallest weight $w$ of a Pauli string that commutes with all stabilizers but is not in the stabilizer group (use GF(2) rank to test membership). Search weights $1, 2, \dots$ up to `max_weight`.

```python starter
import numpy as np

def code_distance(stabilizers, max_weight=4):
    return 0
```

```python solution
import numpy as np, itertools

def to_vec(p):
    n = len(p)
    v = np.zeros(2 * n, dtype=np.uint8)
    for i, c in enumerate(p):
        v[i] = c in "XY"; v[n + i] = c in "ZY"
    return v

def gf2_rank(M):
    M = M.copy() % 2; r = 0
    for c in range(M.shape[1]):
        piv = next((i for i in range(r, M.shape[0]) if M[i, c]), None)
        if piv is None:
            continue
        M[[r, piv]] = M[[piv, r]]
        for i in range(M.shape[0]):
            if i != r and M[i, c]:
                M[i] ^= M[r]
        r += 1
    return r

def code_distance(stabilizers, max_weight=4):
    n = len(stabilizers[0])
    S = np.array([to_vec(s) for s in stabilizers])
    rS = gf2_rank(S)
    def commutes_all(v):
        return all(((s[:n] @ v[n:] + s[n:] @ v[:n]) % 2) == 0 for s in S)
    for w in range(1, max_weight + 1):
        for support in itertools.combinations(range(n), w):
            for paulis in itertools.product("XYZ", repeat=w):
                p = ["I"] * n
                for q, c in zip(support, paulis):
                    p[q] = c
                v = to_vec("".join(p))
                if commutes_all(v) and gf2_rank(np.vstack([S, v])) > rS:
                    return w
    return None
```

```python tests
check(code_distance(["ZZI", "IZZ"]) == 1, "bit-flip code: distance 1 (Z_0 is logical)")
check(code_distance(["XZZXI", "IXZZX", "XIXZZ", "ZXIXZ"]) == 3, "five-qubit code: distance 3")
check(code_distance(["IIIXXXX", "IXXIIXX", "XIXIXIX", "IIIZZZZ", "IZZIIZZ", "ZIZIZIZ"]) == 3, "Steane code: distance 3")
check(code_distance(["ZZIIIIIII", "IZZIIIIII", "IIIZZIIII", "IIIIZZIII", "IIIIIIZZI", "IIIIIIIZZ", "XXXXXXIII", "IIIXXXXXX"]) == 3, "Shor code: distance 3")
check(code_distance(["XXXX", "ZZZZ"]) == 2, "[[4,2,2]] code: distance 2 (detects one error)")
```

**Line by line.** `to_vec` builds the binary $(\vec x|\vec z)$ form. A Pauli commutes with every stabilizer exactly when all symplectic products vanish. Among those, it is a stabilizer (up to phase) exactly when adding it to the generator matrix doesn't raise the GF(2) rank; otherwise it is a non-trivial logical operator, and the first weight at which one appears is the distance. Searching by increasing weight makes this fast for small distances, even though the full Pauli group is exponentially large.
:::

## 23.6 Encoding, decoding and Gottesman–Knill

- **Encoding** circuits for stabilizer codes use only Clifford gates ($H$, $S$, CNOT).
- **Syndrome extraction** measures each generator with an ancilla: CNOTs (or CZs) from the data into the ancilla for each $Z$ ($X$) factor, as in the challenge above.
- **Decoding** maps syndromes to corrections. Lookup tables work for small codes; large codes need efficient decoders (minimum-weight perfect matching, union-find, belief propagation, neural networks; Module 24). Under degeneracy, the optimal decoder picks the most likely *equivalence class* of errors, not the most likely single error.
- In practice, corrections are often not applied at all: the decoder tracks a **Pauli frame** classically and adjusts later measurement outcomes.

**Gottesman–Knill theorem.** Circuits made of Clifford gates, Pauli measurements and preparation of computational basis states can be simulated efficiently on a classical computer by tracking stabilizer generators ($O(n^2)$ bits; Aaronson and Gottesman's tableau method). This is why stabilizer simulators like Stim simulate error-correction circuits with millions of qubits, and also why Clifford gates alone give no quantum advantage: a non-Clifford gate, such as $T$, is needed (Module 24).

:::quiz single
A circuit on 1000 qubits uses only H, S, CNOT and Pauli measurements. What does the Gottesman–Knill theorem say?
- [ ] It needs $2^{1000}$ amplitudes to simulate
- [x] It can be simulated classically in polynomial time by tracking stabilizers
- [ ] It can't create entanglement
- [ ] It is universal for quantum computing if enough qubits are used
> Clifford circuits create plenty of entanglement (GHZ states, cluster states, every stabilizer code state), yet a classical computer can follow them by updating a table of $n$ stabilizer generators. Universality needs a non-Clifford gate such as $T$ or a Toffoli.
:::

## 23.7 Errors that announce themselves: erasures

A code of distance $d$ corrects any $\lfloor\frac{d-1}2\rfloor$ errors at *unknown* places. If you know **where** the damage is, it corrects twice as many: any $d-1$. Such a known loss is called an **erasure**: a lost atom, a photon that never arrived.

**Why twice?** For an unknown error you have to tell it from every other possible one. For an erasure you only need to know that the environment holds no information: the code words must look the same on the lost qubits.

**The smallest example** has four qubits and distance 2. Its stabilizers are $XXXX$ and $ZZZZ$, and it stores two logical qubits. It corrects no unknown error at all, since $\lfloor\tfrac12\rfloor = 0$. But if *one known* qubit disappears, the state can be recovered completely: replace it by a fresh one, measure the two stabilizers, and correct on that qubit according to the four possible results.

:::quiz single
A code has distance 5. What can it correct?
- [ ] 5 errors at unknown places
- [ ] 4 errors at unknown places
- [x] 2 errors at unknown places, or 4 erasures at known places
- [ ] 2 erasures at most
> $\lfloor(5-1)/2\rfloor = 2$ and $5-1 = 4$. Mixtures work too, as long as $2\cdot\text{errors}+\text{erasures}\le4$.
:::

Hardware makes use of it: in some designs with neutral atoms or superconducting "dual-rail" qubits, most errors are turned into detectable erasures. The thresholds are then several times higher than for ordinary errors.

:::exercise Is the loss harmless?
A set of qubits can be lost without damage exactly if **no logical operator** lives on it alone: every Pauli string that acts only on the lost qubits and commutes with all stabilizers must itself be a product of stabilizers. Write `correctable(stabs, lost)` for a list of Pauli strings such as `["XXXX","ZZZZ"]` and a list of positions.
:::hint Hint
Go through all $4^{|\text{lost}|}$ Pauli strings on the lost positions. Build the set of all products of stabilizers (ignore signs) and compare.
:::

```python starter
from itertools import product

def correctable(stabs, lost):
    return len(lost) < 2
```

```python solution
from itertools import product

BITS = {"I": (0, 0), "X": (1, 0), "Y": (1, 1), "Z": (0, 1)}

def vec(s):
    return tuple(b for c in s for b in BITS[c])

def commute(a, b):
    return sum(a[i] * b[i + 1] + a[i + 1] * b[i] for i in range(0, len(a), 2)) % 2 == 0

def correctable(stabs, lost):
    S = [vec(s) for s in stabs]
    group = {tuple([0] * len(S[0]))}
    for g in S:
        group |= {tuple(x ^ y for x, y in zip(g, h)) for h in group}
    n = len(stabs[0])
    for letters in product("IXYZ", repeat=len(lost)):
        s = ["I"] * n
        for pos, c in zip(lost, letters):
            s[pos] = c
        v = vec(s)
        if all(commute(v, g) for g in S) and v not in group:
            return False
    return True
```

```python tests
from itertools import combinations
four = ["XXXX", "ZZZZ"]
check(all(correctable(four, [k]) for k in range(4)), "[[4,2,2]]: any single known loss is harmless")
check(not correctable(four, [0, 1]), "but not two")
five = ["XZZXI", "IXZZX", "XIXZZ", "ZXIXZ"]
check(all(correctable(five, list(c)) for c in combinations(range(5), 2)), "the five-qubit code (distance 3) survives any two losses")
check(not any(correctable(five, list(c)) for c in combinations(range(5), 3)), "and no three")
check(correctable(["ZZI", "IZZ"], []) and not correctable(["ZZI", "IZZ"], [0]), "the repetition code can't even lose one qubit")
```

**Line by line.** A Pauli string becomes a list of bits ($x$ and $z$ for each qubit), a product is an XOR, and two strings commute if the symplectic product is even. A string that commutes with all stabilizers but isn't one of their products is a logical operator. If it fits on the lost qubits, the environment holds logical information. The last test: $Z$ on one qubit is a logical operator of the repetition code, because that code doesn't protect the phase.
:::

## This module on one page

- Measuring parities reveals the error, not the state.
- $X$ and $Z$ errors are enough: every error is a combination.
- Stabilizers: commuting Pauli strings whose value is $+1$ on the code.
- $[[n,k,d]]$: $n$ physical, $k$ logical qubits, distance $d$.
- Stabilizer circuits are easy to simulate classically.

**Common mistakes**

| Mistake | Better |
|---|---|
| "Error correction copies the qubit" | it entangles it with others |
| A continuous error needs infinitely many corrections | the syndrome measurement turns it into a discrete one |
| More qubits always help | only below the threshold |

## Challenge questions

**1.** Verify the Knill–Laflamme conditions for the bit-flip code and the error set $\{I, X_0, X_1, X_2\}$, and show they fail for $\{I, Z_0\}$.

:::answer Answer
$P = \ketbra{000}{000}+\ketbra{111}{111}$. For $a\ne b$, $E_a^\dagger E_b$ is a weight-1 or weight-2 $X$ operator ($X_i$ or $X_iX_j$), which maps $\ket{000}$ and $\ket{111}$ to states with mixed bits, orthogonal to the code space: $PE_a^\dagger E_bP = 0$. For $a = b$, $E_a^\dagger E_a = I$ and $PIP = P$. So $c_{ab} = \delta_{ab}$, and the conditions hold. For $\{I,Z_0\}$: $PZ_0P = \ketbra{000}{000}-\ketbra{111}{111}$, which is not a multiple of $P$. The error $Z_0$ acts differently on $\ket{0_L}$ and $\ket{1_L}$, so detecting it would require learning the logical state, and correcting it is impossible.
:::

**2.** Show that the five-qubit code saturates the quantum Hamming bound, and explain why no $[[4,1,3]]$ code exists.

:::answer Answer
Correcting $t = 1$ arbitrary error on $n$ qubits non-degenerately requires distinct syndromes for the identity and all $3n$ single-qubit Paulis: $1 + 3n\le2^{n-k}$. For $n = 5$, $k = 1$: $16\le16$, equality. For $n = 4$, $k = 1$: $13 > 8$, so a non-degenerate $[[4,1,3]]$ code is impossible, and the quantum Singleton bound $n-k\ge2(d-1)$, i.e. $3\ge4$, rules out degenerate ones too. Five qubits is the minimum.
:::

**3.** Why can't we simply measure each qubit of a code to find errors, and what do stabilizer measurements reveal instead?

:::answer Answer
Measuring the qubits individually would collapse the encoded superposition $\alpha\ket{0_L}+\beta\ket{1_L}$, destroying the information we want to protect. Stabilizer measurements ask only questions whose answers are the same for every code state: their outcome depends on the error, not on $\alpha$ and $\beta$. Formally, $\mathcal S$ commutes with all logical operators, so measuring stabilizers commutes with the encoded information. The information gained (the syndrome) is about the environment's action, which is exactly what we need and nothing more.
:::

## Plan your project: logical error rates and pseudo-thresholds

You will compute, exactly, how well the five-qubit and Steane codes protect a qubit against depolarising noise, as a function of the physical error rate $p$, and find each code's **pseudo-threshold**, the value of $p$ below which encoding helps.

**The noise model** ("code capacity"): each data qubit independently suffers $X$, $Y$ or $Z$ with probability $p/3$ each. Syndrome measurement and correction are perfect.

**What to build.**

1. A minimum-weight lookup decoder: enumerate Paulis by increasing weight, and keep the first Pauli found for each syndrome.
2. For every one of the $4^n$ error patterns, compute the syndrome, the correction, and whether correction × error is a logical operator (failure) or a stabilizer (success). Record the error's weight.
3. $p_L(p) = \sum_{E\ \mathrm{fails}}(p/3)^{|E|}(1-p)^{n-|E|}$, as a polynomial evaluated at many $p$.
4. Pseudo-thresholds from $p_L(p) = p$ (use `scipy.optimize.brentq`), and the leading coefficient $p_L\approx cp^2$.

**Plan before you code.** How many error patterns are there for each code? Why is the leading behaviour $p^2$? Which weight-2 errors can each decoder still fix, and why?

**Milestones.** (1) Decoder tables (16 and 64 syndromes). (2) Failure flags for all patterns. (3) $p_L(p)$ and pseudo-thresholds.

:::answer Full solution with line-by-line explanation
```python
import numpy as np, itertools
from scipy.optimize import brentq


def vec(s):
    n = len(s); v = np.zeros(2 * n, np.uint8)
    for i, c in enumerate(s):
        v[i] = c in "XY"; v[n + i] = c in "ZY"
    return v


def symp(a, b):
    n = len(a) // 2
    return int((a[:n] @ b[n:] + a[n:] @ b[:n]) % 2)


def gf2_rank(M):
    M = M.copy() % 2; r = 0
    for c in range(M.shape[1]):
        k = next((i for i in range(r, M.shape[0]) if M[i, c]), None)
        if k is None:
            continue
        M[[r, k]] = M[[k, r]]
        for i in range(M.shape[0]):
            if i != r and M[i, c]:
                M[i] ^= M[r]
        r += 1
    return r


def logical_error_polynomial(stabs):
    n = len(stabs[0]); S = np.array([vec(s) for s in stabs]); rS = gf2_rank(S)
    paulis = sorted(itertools.product("IXYZ", repeat=n), key=lambda p: sum(c != "I" for c in p))
    table = {}
    for p in paulis:                                        # increasing weight: first = minimum weight
        v = vec("".join(p))
        table.setdefault(tuple(symp(s, v) for s in S), v)
    weights, fails = [], []
    for p in paulis:
        v = vec("".join(p))
        R = (v + table[tuple(symp(s, v) for s in S)]) % 2   # correction x error (up to phase)
        fails.append(gf2_rank(np.vstack([S, R])) > rS)      # not a stabilizer -> logical error
        weights.append(sum(c != "I" for c in p))
    weights, fails = np.array(weights), np.array(fails)
    return lambda p: float(np.sum(fails * (p / 3) ** weights * (1 - p) ** (n - weights))), len(table), weights, fails


codes = {"five-qubit [[5,1,3]]": ["XZZXI", "IXZZX", "XIXZZ", "ZXIXZ"],
         "Steane [[7,1,3]]": ["IIIXXXX", "IXXIIXX", "XIXIXIX", "IIIZZZZ", "IZZIIZZ", "ZIZIZIZ"]}
for name, stabs in codes.items():
    pL, nsyn, w, f = logical_error_polynomial(stabs)
    pth = brentq(lambda p: pL(p) - p, 1e-3, 0.4)
    n2 = np.sum(w == 2); f2 = np.sum(f & (w == 2))
    print(f"{name}: {nsyn} syndromes; p_L at p = 1e-3, 1e-2, 1e-1: {pL(1e-3):.2e}, {pL(1e-2):.2e}, {pL(1e-1):.2e}; "
          f"p_L/p^2 -> {pL(1e-5) / 1e-10:.1f}; pseudo-threshold {pth:.4f}; weight-2 errors corrected: {n2 - f2} of {n2}")
```

**`logical_error_polynomial`.** Sorting all $4^n$ Paulis by weight and keeping the first one seen for each syndrome gives a minimum-weight decoder: 16 syndromes for the five-qubit code and 64 for Steane's. For each error, `R` is the residual after correction; it always commutes with the stabilizers (same syndrome twice cancels), so the only question is whether it lies in the stabilizer group (rank test) or is a non-trivial logical operator. The probability of a specific error of weight $w$ is $(p/3)^w(1-p)^{n-w}$, and summing over failures gives $p_L(p)$ exactly.

**Results.**

| Code | $p_L(10^{-3})$ | $p_L(10^{-2})$ | $p_L\approx cp^2$ | pseudo-threshold |
|---|---|---|---|---|
| five-qubit | $1.0\times10^{-5}$ | $9.8\times10^{-4}$ | $c\approx10$ | $\approx0.138$ |
| Steane | $1.6\times10^{-5}$ | $1.6\times10^{-3}$ | $c\approx16$ | $\approx0.081$ |

Both codes turn an error rate $p$ into about $cp^2$: at $p = 10^{-3}$ the logical qubit is about 60–100 times better than a bare qubit. The five-qubit code does better here because it has fewer qubits to fail and uses all its syndromes; the Steane code is preferred in practice for its transversal Clifford gates and simple CSS syndrome extraction. The weight-2 counts show the difference in how the codes use their syndromes. The five-qubit code is perfect: all 16 syndromes are taken by the identity and the 15 single-qubit errors, so every one of its 90 weight-2 errors is misread and fails. The Steane code has 64 syndromes but only 22 are used by weight-0 and weight-1 errors; the other 42 belong to errors $X_iZ_j$ on two different qubits, which the joint lookup table identifies and corrects exactly. That is why its $c$ is 16 rather than the 30 you might expect from counting all weight-2 errors.

**What this ignores.** Real syndrome extraction is itself noisy: ancilla errors, faulty CNOTs that spread one error to two data qubits, and measurement errors. With **circuit-level noise**, pseudo-thresholds fall by one to two orders of magnitude, and fault-tolerant extraction (Module 24) becomes essential.
:::

## The research frontier

- **Quantum LDPC codes**: families with constant rate and growing distance (Panteleev and Kalachev 2022; good quantum LDPC codes), and practical bivariate-bicycle codes (Bravyi et al., *Nature* 2024) that store 12 logical qubits in 144 data qubits at distance 12.
- **Bosonic codes**: cat, GKP and binomial codes encode a qubit in an oscillator; GKP and cat-qubit experiments have reached and passed break-even.
- **Machine-learning decoders**: AlphaQubit (Bausch et al., *Nature* 2024) decodes surface-code data from Google's hardware more accurately than matching-based decoders.

**Read next.** Gottesman, "Stabilizer codes and quantum error correction", PhD thesis, quant-ph/9705052. Nielsen and Chuang, Chapter 10. Terhal, "Quantum error correction for quantum memories", *Rev. Mod. Phys.* 87, 307 (2015). Gidney, "Stim: a fast stabilizer circuit simulator", *Quantum* 5, 497 (2021).

## Five books, one chapter

:::merge
all: Spread, check parities, correct. Stabilizers are the language in which it's done.
gentle | begins with three small codes and builds the general framework from them, in two chapters.
nc | gives the full theory with the conditions for correctability, code constructions and the stabilizer formalism.
wong | explains the bit-flip, phase-flip and Shor codes with explicit states.
hidary | gives an overview and points to the current experiments.
differ: Rieffel and Polak develop the theory from subspaces, Nielsen and Chuang from operators, and today's researchers think almost only in stabilizers. This module starts with the third view and mentions the others.
:::

**Further reading on this topic**

:::books
gottesman | the thesis | Stabilizer codes by their inventor, free
mermin | Chapter 5 | The five-qubit and seven-qubit codes with circuits
:::
