---
title: "No-Cloning, Superdense Coding and Teleportation"
part: Part II · Quantum Information
focus: ★★★ Core
time: 8 h
summary: The first protocols of quantum information, and the rules they obey. The no-cloning theorem, from linearity and from inner products, and what can be copied; optimal approximate cloning; why entanglement can't send signals; superdense coding (two bits for one qubit, paid for with an ebit); quantum teleportation derived step by step, with mid-circuit measurement and feed-forward, and in deferred form; entanglement swapping and the idea of a quantum repeater; and gate teleportation, the trick behind fault-tolerant T gates. Project - teleportation in practice: shot-by-shot simulation, noisy shared entanglement and the 2/3 classical limit, and a repeater chain with entanglement swapping and purification.
tag: What you can't do with quantum information, and the elegant ways around it.
first: 1,2,3,4
---

Quantum information cannot be copied, yet it can be moved without travelling: teleportation sends an unknown qubit using one shared Bell pair and two classical bits. And one qubit can carry two classical bits, if the sender and receiver share entanglement first. These protocols are the first places where entanglement acts as a **resource** that is consumed, and they obey strict accounting rules that rule out faster-than-light signalling.

:::start
plain: You can't photocopy a quantum state. But you can move it to another place, if you've prepared an entangled pair and make a phone call. The original disappears, so there's still only one.
can: prove that copying is impossible
can: teleport a qubit and explain each step
can: send two bits with one qubit
words: no-cloning theorem, teleportation, superdense coding, Bell measurement, no-signalling, entanglement swapping
:::

## 10.1 The no-cloning theorem

**Theorem.** No unitary $U$ and fixed blank state $\ket e$ satisfy $U\ket\psi\ket e = \ket\psi\ket\psi$ for all states $\ket\psi$.

*Proof by inner products.* If $U$ clones $\ket\psi$ and $\ket\phi$, take the inner product of the two equations: $\braket{\psi}{\phi}\braket ee = (\braket\psi\phi)^2$, so $\braket\psi\phi = (\braket\psi\phi)^2$, which means $\braket\psi\phi\in\{0,1\}$. A cloner can only copy states that are identical or orthogonal.

*Proof by linearity.* If $U\ket0\ket e = \ket{00}$ and $U\ket1\ket e = \ket{11}$, then by linearity $U\ket+\ket e = \tfrac1{\sqrt2}(\ket{00}+\ket{11})$, a Bell state, not the required $\ket{++} = \tfrac12(\ket{00}+\ket{01}+\ket{10}+\ket{11})$.

So **known orthogonal states can be copied** (a CNOT copies $\ket0$ and $\ket1$ into a blank $\ket0$), and classical information can be copied freely. **Unknown superpositions cannot.** Measuring and re-preparing doesn't help either, because one measurement cannot determine an unknown state (Module 05).

Approximate cloning is possible. The best **universal** $1\to2$ cloner produces two copies each with fidelity $\tfrac56$ (Bužek and Hillery 1996), compared with $\tfrac23$ for "measure in a random basis, prepare two copies".

:::composer n=2 panels=state,bloch panel=bloch
h q[0];
cx q[0],q[1];
:::

The circuit above tries to "copy" $\ket+$ with a CNOT. The result is a Bell state, not $\ket{++}$: both Bloch arrows shrink to the centre. Each "copy" is maximally mixed.

:::quiz single
A CNOT with target $\ket0$ copies the computational-basis states. What does it do to $\alpha\ket0+\beta\ket1$ (with both $\alpha$ and $\beta$ non-zero)?
- [ ] It produces $(\alpha\ket0+\beta\ket1)(\alpha\ket0+\beta\ket1)$
- [x] It produces the entangled state $\alpha\ket{00}+\beta\ket{11}$
- [ ] It leaves the target in $\ket0$
- [ ] It produces $\alpha^2\ket{00}+\beta^2\ket{11}$
> Linearity: the CNOT copies each branch separately. The result has no product form, so neither qubit holds a copy. Expanding the product state would need the cross terms $\alpha\beta\ket{01}$ and $\alpha\beta\ket{10}$, which the CNOT never creates.
:::

:::quiz multi
Which follow from the no-cloning theorem?
- [x] An eavesdropper cannot copy qubits in transit and keep perfect copies
- [x] Quantum error correction cannot work by simply making backup copies of qubits
- [ ] Classical bits stored in a quantum computer cannot be copied
- [x] You cannot determine an unknown state by making many copies of a single one
- [ ] Teleportation is impossible
> Classical (orthogonal) states can be copied. Error correction instead spreads information into entangled codes without copying (Module 23). Teleportation doesn't copy: the original is destroyed by Alice's measurement, so at no time do two copies exist.
:::

## 10.2 No signalling

Alice and Bob share $\ket{\Phi^+}$. Alice measures her qubit in some basis. Bob's qubit collapses, instantly, whatever the distance. Can Alice signal by choosing the basis? No. Bob's **reduced state** before Alice measures is $\rho_B = I/2$. After Alice measures in any basis, Bob's qubit is in one of two orthogonal states with probability $\tfrac12$ each, which averages to $I/2$ again. Nothing Bob can measure depends on Alice's choice: **local operations on one side never change the reduced state on the other**. Collapse produces correlations, not signals. Teleportation will need a classical message precisely because of this.

## 10.3 Superdense coding

**Goal:** send two classical bits by transmitting one qubit.

1. Alice and Bob share $\ket{\Phi^+} = \tfrac1{\sqrt2}(\ket{00}+\ket{11})$ in advance (Alice holds qubit 0).
2. To send $b_1b_2$, Alice applies $Z^{b_1}X^{b_2}$ to her qubit, producing one of the four Bell states: $00\to\ket{\Phi^+}$, $01\to\ket{\Psi^+}$, $10\to\ket{\Phi^-}$, $11\to\ket{\Psi^-}$ (up to sign).
3. She sends her qubit to Bob.
4. Bob performs a Bell measurement (CNOT, then $H$ on qubit 0, then measure both qubits) and reads $b_1b_2$.

:::composer n=2 panels=probs,state panel=probs
h q[0];
cx q[0],q[1];
barrier q;
z q[0];
x q[0];
barrier q;
cx q[0],q[1];
h q[0];
:::

The circuit sends the bits 11 (both the $Z$ and the $X$ are on). Delete either of them to send 01 or 10.

**Accounting.** One qubit plus one ebit carries two bits. Without the shared entanglement, one qubit carries at most **one** bit (Holevo's bound, Module 21). With it, the qubit effectively unlocks the second bit stored in the correlations. No free lunch: the ebit had to be distributed earlier, by sending a qubit.

:::challenge Encode the bits 11
target: state:|01>-|10>
gates: x,z,h
max: 2
n: 2
locked: h q[0]; cx q[0],q[1];

The Bell pair $\ket{\Phi^+}$ is already prepared (locked). Using gates **on Alice's qubit (qubit 0) only**, encode the message 11, which is the Bell state $\ket{\Psi^-} = \tfrac1{\sqrt2}(\ket{01}-\ket{10})$ (up to a global phase).

```qasm solution
z q[0];
x q[0];
```
$Z$ on qubit 0 maps $\ket{\Phi^+}\to\ket{\Phi^-} = \tfrac1{\sqrt2}(\ket{00}-\ket{11})$; then $X$ on qubit 0 gives $\tfrac1{\sqrt2}(\ket{10}-\ket{01}) = -\ket{\Psi^-}$. The other order gives $+\ket{\Psi^-}$; both pass. Alice can reach all four Bell states with local Paulis: the Bell basis is "one Pauli away" from any of its members.
:::

:::exercise Superdense coding end to end
Write `encode(b1, b2)` returning the two-qubit state after Alice applies $Z^{b_1}X^{b_2}$ (X first) to qubit 0 of $\ket{\Phi^+}$, and `decode(state)` returning the pair of bits Bob reads after applying CNOT(0→1) then $H$ on qubit 0 and measuring (the state will be a basis state, so return the bits of the largest-magnitude amplitude).

```python starter
import numpy as np
from qc import Circuit

def encode(b1, b2):
    return Circuit(2).h(0).cx(0, 1).state()

def decode(state):
    return (0, 0)
```

```python solution
import numpy as np
from qc import Circuit, CX, H, I, kron, X, Z, bell

def encode(b1, b2):
    psi = bell(0)
    if b2:
        psi = kron(X, I) @ psi
    if b1:
        psi = kron(Z, I) @ psi
    return psi

def decode(state):
    out = kron(H, I) @ CX @ np.asarray(state)
    k = int(np.argmax(np.abs(out)))
    return (k >> 1) & 1, k & 1
```

```python tests
import numpy as np
from qc import bell
for b1 in (0, 1):
    for b2 in (0, 1):
        check(decode(encode(b1, b2)) == (b1, b2), f"the message {b1}{b2} arrives intact")
check_close(abs(np.vdot(encode(1, 1), bell(3))), 1, "the message 11 is the singlet (up to phase)")
check_close(abs(np.vdot(encode(0, 1), bell(1))), 1, "the message 01 is Psi+")
states = [encode(a, b) for a in (0, 1) for b in (0, 1)]
check_close(np.array([[abs(np.vdot(x, y)) for y in states] for x in states]), np.eye(4), "the four encoded states are orthogonal, which is why Bob can tell them apart")
```

**Line by line.**

- `kron(X, I)` acts on qubit 0 only: Alice touches only her half. Applying $X$ first and then $Z$ follows the protocol's $Z^{b_1}X^{b_2}$ (rightmost first).
- `decode` applies the Bell-measurement circuit as matrices: `CX` first, then `kron(H, I)`. The result is a computational basis state (up to sign), so `argmax` finds it.
- Index $k$ encodes qubit 0 in bit 1 (`k >> 1`) and qubit 1 in bit 0 (`k & 1`). With this protocol qubit 0 carries $b_1$ (the sign) and qubit 1 carries $b_2$ (the parity).
- The orthogonality test is the heart of the matter: four orthogonal states can be distinguished perfectly, so two bits get through.
:::

## 10.4 Quantum teleportation

**Goal:** Alice holds an unknown qubit $\ket\psi = \alpha\ket0+\beta\ket1$ (qubit 0) and wants Bob to end up with it. They share $\ket{\Phi^+}$ on qubits 1 (Alice) and 2 (Bob), and can only talk on the phone.

**Derivation.** Write the three-qubit state and regroup Alice's two qubits in the Bell basis:

$$\ket\psi\ket{\Phi^+} = \frac12\Big[\ket{\Phi^+}(\alpha\ket0+\beta\ket1) + \ket{\Psi^+}(\alpha\ket1+\beta\ket0) + \ket{\Phi^-}(\alpha\ket0-\beta\ket1) + \ket{\Psi^-}(\alpha\ket1-\beta\ket0)\Big].$$

(Check it by expanding each Bell state.) Bob's qubit is already $\ket\psi$ up to one of four Pauli operators: $I$, $X$, $Z$ or $XZ$. So:

1. Alice measures qubits 0 and 1 in the Bell basis (CNOT 0→1, $H$ on 0, measure), obtaining bits $m_1m_2$, each of the four outcomes with probability $\tfrac14$.
2. She phones Bob the two bits.
3. Bob applies $X^{m_2}$, then $Z^{m_1}$. His qubit is now exactly $\ket\psi$.

:::widget teleport
:::

Here is the full protocol as a dynamic circuit, with mid-circuit measurements and classically controlled corrections. Run 1024 shots: the third bit (Bob's measurement) has the statistics of $R_y(1.1)\ket0$, $P(1) = \sin^2(0.55)\approx0.27$, regardless of Alice's outcomes.

:::composer n=3 panels=probs,code panel=probs
creg a[1];
creg b[1];
creg r[1];
ry(1.1) q[0];
barrier q;
h q[1];
cx q[1],q[2];
barrier q;
cx q[0],q[1];
h q[0];
measure q[0] -> a[0];
measure q[1] -> b[0];
if(b==1) x q[2];
if(a==1) z q[2];
measure q[2] -> r[0];
:::

**What teleportation does not do.**

- It doesn't copy: Alice's qubit ends in $\ket{m_1}$, with no trace of $\alpha$ and $\beta$.
- It isn't faster than light: until the bits arrive, Bob's qubit is an equal mixture of the four rotated states, which is $I/2$ for every $\ket\psi$.
- It doesn't transmit matter: only the *state* moves.

**Resources.** One ebit plus two classical bits teleport one qubit, and this is optimal: by superdense coding, one qubit plus an ebit could carry two bits, so teleporting with fewer than two bits would let you send classical bits faster than light, or more bits than Holevo allows.

**Deferred form.** Replace the classically controlled corrections by quantum-controlled ones, CNOT(1→2) and CZ(0→2), and drop the measurements. The output is $\ket{+}\ket{+}\ket\psi$: Alice's qubits are left in a fixed state, and Bob holds $\ket\psi$.

:::challenge Teleportation without measurements
target: state:[[0.42626226103,0],[0.261343614465,0],[0.42626226103,0],[0.261343614465,0],[0.42626226103,0],[0.261343614465,0],[0.42626226103,0],[0.261343614465,0]]
gates: h,cx,cz,x,z
max: 6
n: 3
locked: ry(1.1) q[0];

Qubit 0 holds $\ket\psi = R_y(1.1)\ket0$ (locked). Teleport it to qubit 2 using the deferred-measurement version of the protocol: make the Bell pair on qubits 1 and 2, do Alice's Bell-measurement rotation, and replace the classical corrections with controlled gates. The target is $\ket+\ket+\ket\psi$.

```qasm solution
h q[1];
cx q[1],q[2];
cx q[0],q[1];
h q[0];
cx q[1],q[2];
cz q[0],q[2];
```
Lines 1–2 make $\ket{\Phi^+}$ on qubits 1 and 2. Lines 3–4 rotate the Bell basis on qubits 0 and 1 into the computational basis. Line 5 is "if $m_2 = 1$ apply $X$ to Bob" and line 6 is "if $m_1 = 1$ apply $Z$", with the classical control replaced by a quantum one (the deferred-measurement principle, Module 05). Afterwards Alice's qubits are $\ket{+}\ket{+}$, unentangled from Bob, whose qubit is exactly $\ket\psi$.
:::

:::exercise Teleport a random state, shot by shot
Write `teleport(psi, rng)` that simulates the protocol on three qubits with **real mid-circuit measurements**: build $\ket\psi\ket{\Phi^+}$, apply CNOT(0→1) and $H$(0), measure qubit 0 and then qubit 1 with `qc.measure(state, q, rng)`, apply Bob's corrections with `qc.apply`, and return `(m1, m2, bob)` where `bob` is Bob's qubit as a normalised 2-vector (extract it from the final state).

```python starter
import numpy as np
from qc import Circuit, measure, apply, X, Z

def teleport(psi, rng):
    return 0, 0, np.array([1, 0], dtype=complex)
```

```python solution
import numpy as np
from qc import kron, bell, apply, measure, CX, H, X, Z

def teleport(psi, rng):
    state = kron(np.asarray(psi, dtype=complex), bell(0))     # qubits: 0 = psi, (1, 2) = Bell pair
    state = apply(state, CX, 0, 1)
    state = apply(state, H, 0)
    m1, state = measure(state, 0, rng)
    m2, state = measure(state, 1, rng)
    if m2:
        state = apply(state, X, 2)
    if m1:
        state = apply(state, Z, 2)
    bob = state.reshape(2, 2, 2)[m1, m2, :]
    return m1, m2, bob / np.linalg.norm(bob)
```

```python tests
import numpy as np
rng = np.random.default_rng(11)
seen, worst = set(), 1.0
for _ in range(200):
    v = rng.normal(size=2) + 1j * rng.normal(size=2); v /= np.linalg.norm(v)
    m1, m2, bob = teleport(v, rng)
    seen.add((m1, m2)); worst = min(worst, abs(np.vdot(v, bob)) ** 2)
check(worst > 1 - 1e-12, "200 random states all arrive with fidelity 1")
check(seen == {(0, 0), (0, 1), (1, 0), (1, 1)}, "all four measurement outcomes occur")
m1, m2, bob = teleport([1, 0], np.random.default_rng(0))
check(abs(abs(bob[0]) - 1) < 1e-12, "|0> is teleported to |0>")
```

**Line by line.**

- `kron(psi, bell(0))` puts $\ket\psi$ on qubit 0 and the Bell pair on qubits 1 and 2.
- `apply(state, CX, 0, 1)` and `apply(state, H, 0)` are Alice's Bell-basis rotation.
- `measure(state, q, rng)` returns the outcome and the collapsed state; measuring qubit 0 and then qubit 1 is a full measurement of Alice's pair.
- Bob's corrections follow the derivation: $X$ if $m_2 = 1$, then $Z$ if $m_1 = 1$. Doing them in the other order changes the result only by a global sign.
- After the measurements, qubits 0 and 1 are in the definite basis state $\ket{m_1m_2}$, so Bob's qubit is the slice `reshape(2, 2, 2)[m1, m2, :]`: the state factorises.
- Fidelity $|\braket{\psi}{\text{bob}}|^2 = 1$ for every random state and every outcome confirms the protocol.
:::

:::quiz single
Bob receives Alice's two bits only after a delay. What is the state of his qubit just before the bits arrive, from his point of view?
- [ ] $\ket\psi$
- [ ] $\ket0$
- [x] the maximally mixed state $I/2$, whatever $\ket\psi$ is
- [ ] one of the four rotated states, and he can tell which by measuring
> Averaging the four equally likely states $\ket\psi, X\ket\psi, Z\ket\psi, XZ\ket\psi$ gives $\tfrac14\sum_P P\ketbra\psi\psi P^\dagger = I/2$ (the Paulis "twirl" any state to the identity). With no information about $\ket\psi$, nothing travelled faster than light.
:::

:::quiz multi
Which statements about teleportation are true?
- [x] It consumes one Bell pair per teleported qubit
- [x] It requires two bits of classical communication
- [ ] Alice's qubit keeps a copy of the state
- [x] Bob can apply his corrections later, or fold them into later gates (Pauli frame tracking)
- [ ] It works only for states Alice knows
> Alice never learns $\ket\psi$: the Bell measurement's outcome is uniformly random, independent of $\alpha$ and $\beta$. Since the corrections are Paulis, they can be tracked classically and absorbed into later operations, which fault-tolerant computers do all the time.
:::

## 10.5 Entanglement swapping and repeaters

Teleportation works on half of an entangled pair too. If Alice–Charlie share one Bell pair and Charlie–Bob share another, Charlie can Bell-measure his two qubits: after Bob's correction, **Alice and Bob share a Bell pair**, though their qubits never interacted. This is **entanglement swapping**, the basic operation of a **quantum repeater**: to distribute entanglement over 1000 km, make Bell pairs over short links (where photon loss is low) and swap them together. Because each link is noisy, repeaters also need **entanglement purification**: turning several noisy pairs into fewer, better ones with local operations and classical communication.

:::challenge Entanglement swapping
target: state:|0000>+|0010>+|0100>+|0110>+|1001>+|1011>+|1101>+|1111>
gates: h,cx,cz,x,z
max: 4
n: 4
locked: h q[0]; cx q[0],q[1]; h q[2]; cx q[2],q[3];

Qubits (0, 1) and (2, 3) each hold $\ket{\Phi^+}$ (locked). Perform the deferred Bell measurement on qubits 1 and 2 and the controlled corrections on qubit 3, so that qubits 0 and 3, which never interacted, end in $\ket{\Phi^+}$. The target is $\ket{\Phi^+}_{03}\otimes\ket+_1\ket+_2$.

```qasm solution
cx q[1],q[2];
h q[1];
cx q[2],q[3];
cz q[1],q[3];
```
This is teleportation of qubit 1's state to qubit 3. Qubit 1 is half of a Bell pair with qubit 0, so what arrives at qubit 3 is the *entanglement* with qubit 0. The CNOT and $H$ on (1, 2) are Charlie's Bell-measurement rotation; CNOT(2→3) and CZ(1→3) are Bob's corrections in deferred form.
:::

## 10.6 Gate teleportation

Teleportation can apply a gate "in flight". If the shared resource is $(I\otimes U)\ket{\Phi^+}$ instead of $\ket{\Phi^+}$, Bob ends up with $U\ket\psi$ after corrections $UPU^\dagger$ in place of $P$. When $U$ is a **Clifford** gate, the corrections are still Paulis-and-Cliffords. When $U = T$, the correction $TXT^\dagger \propto SX$ is Clifford. So a $T$ gate can be applied by consuming a prepared resource state, the **magic state** $\ket{A} = T\ket+$, plus Clifford gates and a measurement. In fault-tolerant machines, $T$ gates are made exactly this way: distil high-fidelity magic states offline, then teleport them into the computation (Module 24).

:::quiz single
In magic-state injection, what does the circuit consume to apply a T gate?
- [ ] a Bell pair
- [x] one copy of the magic state $T\ket+$
- [ ] two classical bits only
- [ ] a Toffoli gate
> A CNOT between the data qubit and the magic state $T\ket+$, a measurement, and a classically controlled $S$ correction apply $T$ to the data, using only Clifford operations plus the resource state. Preparing that state is the expensive part.
:::

## 10.7 Quantum secret sharing

Alice wants to give a secret to Bob and Charlie so that **neither can read it alone, but both together can**. She uses a GHZ state $\tfrac1{\sqrt2}(\ket{000}+\ket{111})$, one qubit for each of the three (Hillery, Bužek and Berthiaume, 1999).

**For a classical bit.** Each of them measures in the $X$ or $Y$ basis, chosen at random, and announces the basis, not the result. The GHZ state is an eigenstate of $XXX$ (value $+1$) and of $XYY$, $YXY$, $YYX$ (value $-1$). So in half of the runs (those with an even number of $Y$s) Alice's result is fixed by the *product* of Bob's and Charlie's. Either of them alone sees a fair coin.

**For a qubit.** Alice teleports $\ket\psi$ into the GHZ state. Then the state is spread over Bob's and Charlie's qubits. If Charlie measures in the $X$ basis and tells Bob the result, Bob can restore $\ket\psi$ with at most a $Z$ gate. Without Charlie's help he has only a useless mixture.

This protocol is more than a game: a quantum error-correcting code does exactly the same thing. It spreads a state so that no small part knows anything about it, and so losing a small part does no harm (Module 23).

:::quiz multi
Alice, Bob and Charlie share GHZ states and measure in $X$ or $Y$. In which runs can Bob and Charlie together find Alice's result?
- [x] All three measured $X$
- [ ] Alice $X$, Bob $X$, Charlie $Y$
- [x] Alice $X$, Bob $Y$, Charlie $Y$
- [ ] All three measured $Y$
> The number of $Y$s must be even. For $XXY$ and $YYY$ the expectation value is 0, so the results are uncorrelated.
:::

:::exercise Share a bit
Write `alice_bit(bases, b, c)`. `bases` is a string such as `"XYY"` (Alice, Bob, Charlie), and `b`, `c` are Bob's and Charlie's results as bits (0 for $+1$, 1 for $-1$). Return Alice's bit, or `None` if this combination of bases tells nothing.

```python starter
def alice_bit(bases, b, c):
    return b ^ c
```

```python solution
def alice_bit(bases, b, c):
    ys = bases.count("Y")
    if ys % 2:
        return None
    sign = 0 if ys == 0 else 1
    return b ^ c ^ sign
```

```python tests
import numpy as np
from itertools import product
from qc import ket, kron
ghz = (ket("000") + ket("111")) / np.sqrt(2)
vec = {("X", 0): ket("+"), ("X", 1): ket("-"), ("Y", 1): np.array([1, -1j]) / np.sqrt(2)}
vec[("Y", 0)] = np.array([1, 1j]) / np.sqrt(2)
ok = True; useless = True
for bases in map("".join, product("XY", repeat=3)):
    for a, b, c in product((0, 1), repeat=3):
        p = abs(np.vdot(kron(vec[(bases[0], a)], vec[(bases[1], b)], vec[(bases[2], c)]), ghz)) ** 2
        g = alice_bit(bases, b, c)
        if g is None: useless &= abs(p - 1 / 8) < 1e-9
        else: ok &= (abs(p - 1 / 4) < 1e-9) == (a == g)
check(ok, "whenever a bit is returned, it is exactly the one the GHZ state allows")
check(useless, "None is returned only when all results are equally likely")
check(alice_bit("XXX", 1, 0) == 1 and alice_bit("XYY", 1, 0) == 0, "two examples")
```

**Line by line.** The product of the three signs is $+1$ for $XXX$ and $-1$ for two $Y$s. In bits: $a\oplus b\oplus c = 0$ or $1$, so $a = b\oplus c$ with or without an extra flip. The starter forgot the minus sign, and gave an answer where there's none.
:::

## This module on one page

- No machine copies unknown states: cloning isn't linear.
- Entanglement alone transmits nothing.
- Superdense coding: 1 qubit + 1 ebit → 2 bits.
- Teleportation: 2 bits + 1 ebit → 1 qubit. The original is destroyed.
- Swapping entangles particles that have never met.

**Common mistakes**

| Mistake | Better |
|---|---|
| "Teleportation is faster than light" | Bob needs the two classical bits |
| "Teleportation copies" | Alice's qubit is left without the state |
| "No-cloning forbids preparing many copies" | known states can be made as often as you like |

## Challenge questions

**1.** Show that the optimal "measure and prepare" strategy for transmitting an unknown qubit (no entanglement) reaches average fidelity $\tfrac23$, and that teleportation with a Werner resource $\rho_F = F\ketbra{\Phi^+}{\Phi^+} + \tfrac{1-F}3(I - \ketbra{\Phi^+}{\Phi^+})$ reaches $\tfrac{2F+1}3$.

:::answer Answer
Measure in the $Z$ basis and prepare the outcome. For an input with Bloch vector $\vec r$, outcome $\pm$ has probability $\tfrac{1\pm r_z}2$ and the prepared state has fidelity $\tfrac{1\pm r_z}2$, so the fidelity is $\tfrac{(1+r_z)^2 + (1-r_z)^2}4 = \tfrac{1+r_z^2}2$. Averaging over the sphere, where $\langle r_z^2\rangle = \tfrac13$, gives $\tfrac23$; no measurement does better (Massar and Popescu 1995). With a Werner resource, teleportation outputs $F\,\ketbra\psi\psi$ plus the three Pauli-flipped versions each with weight $\tfrac{1-F}3$. The flipped states have average fidelity $\tfrac13$ with $\ket\psi$, so $f = F + (1-F)\tfrac13 = \tfrac{2F+1}3$. This beats $\tfrac23$ exactly when $F>\tfrac12$, the threshold above which Werner states are entangled.
:::

**2.** Prove that no-cloning implies no-signalling fails if cloning were possible: show how a cloner would let Alice signal faster than light using a shared Bell pair.

:::answer Answer
Alice measures her half of $\ket{\Phi^+}$ either in $Z$ (Bob's qubit becomes $\ket0$ or $\ket1$) or in $X$ (Bob's becomes $\ket+$ or $\ket-$). With a cloner, Bob makes many copies of his qubit and measures them all in $Z$. If Alice chose $Z$, all his results agree; if she chose $X$, they are random. Bob learns Alice's choice instantly: a faster-than-light signal. Linearity of quantum mechanics forbids the cloner, and with it the signal (Herbert's 1982 proposal and its refutation led to the no-cloning theorem).
:::

**3.** Why does teleportation need exactly two classical bits, not one?

:::answer Answer
If one bit sufficed, combining teleportation with superdense coding would create a loop. Superdense coding sends 2 bits using 1 qubit and 1 ebit; teleportation would send that qubit using 1 bit and 1 ebit. In total 2 bits would be transmitted with 1 classical bit and 2 ebits. Iterating, arbitrary classical information could be sent with less classical communication than its size, using pre-shared entanglement, which would violate Holevo's bound (entanglement alone cannot increase classical capacity beyond what the classical channel carries, times 2 at most). More directly, the four outcomes are equally likely and Bob needs to know which of four corrections to apply: $\log_24 = 2$ bits.
:::

## Plan your project: teleportation in practice

**What to build.**

1. **Shot-by-shot teleportation** of 1000 random states with `qc`, recording the outcome statistics (expect 25 % each) and the fidelity (expect 1).
2. **Noisy entanglement.** Real Bell pairs are imperfect. Model the shared pair as a Werner state $\rho_F$ (challenge question 1). Teleport with **density matrices**: start from $\ketbra\psi\psi\otimes\rho_F$, apply Alice's rotation, project onto each outcome, apply Bob's correction, and sum. Compute the average fidelity over random inputs for $F = 0.25, 0.5, 0.75, 1$, and compare with $\tfrac{2F+1}3$ and the classical limit $\tfrac23$.
3. **A repeater chain.** Swapping two Werner pairs of fidelities $F_1, F_2$ gives a Werner pair with $F = F_1F_2 + \tfrac{(1-F_1)(1-F_2)}3$. Starting from links with $F_0 = 0.95$, compute the end-to-end fidelity after swapping $2^k$ links ($k = 0..6$). Then insert **purification** (BBPSSW): two pairs of fidelity $F$ become one pair of fidelity
$$F' = \frac{F^2 + \left(\frac{1-F}3\right)^2}{F^2 + \frac{2F(1-F)}{3} + 5\left(\frac{1-F}3\right)^2}$$
with success probability equal to the denominator. Apply a round of purification after each level of swapping and compare.

**Plan before you code.** How do you build $\rho_F$ as a $4\times4$ matrix? Which qubits carry $\ketbra\psi\psi$ and which carry $\rho_F$? Why does the repeater chain without purification converge to $F = \tfrac14$? Count how many raw pairs each final pair costs with purification.

**Milestones.** (1) Shot statistics. (2) The density-matrix teleportation and the fidelity table. (3) The swapping curve. (4) Swapping with purification, and the cost in pairs.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import matplotlib.pyplot as plt
from qc import bell, kron, apply, measure, CX, H, X, Z, I, operator_on, density

rng = np.random.default_rng(0)


def random_state():
    v = rng.normal(size=2) + 1j * rng.normal(size=2)
    return v / np.linalg.norm(v)


# 1. shot-by-shot teleportation
counts, fids = {}, []
for _ in range(1000):
    psi = random_state()
    s = apply(apply(kron(psi, bell(0)), CX, 0, 1), H, 0)
    m1, s = measure(s, 0, rng); m2, s = measure(s, 1, rng)
    if m2: s = apply(s, X, 2)
    if m1: s = apply(s, Z, 2)
    bob = s.reshape(2, 2, 2)[m1, m2]; bob = bob / np.linalg.norm(bob)
    counts[(m1, m2)] = counts.get((m1, m2), 0) + 1
    fids.append(abs(np.vdot(psi, bob)) ** 2)
print("outcome counts:", dict(sorted(counts.items())), " minimum fidelity:", round(min(fids), 12))


# 2. teleportation with a Werner resource, using density matrices
def werner(F):
    P = density(bell(0))
    return F * P + (1 - F) / 3 * (np.eye(4) - P)


U_alice = operator_on(H, [0], 3) @ operator_on(CX, [0, 1], 3)
proj = {m: np.kron(np.kron(np.diag([1 - m[0], m[0]]), np.diag([1 - m[1], m[1]])), I) for m in [(0, 0), (0, 1), (1, 0), (1, 1)]}


def teleport_dm(psi, rho_pair):
    rho = np.kron(density(psi), rho_pair)
    rho = U_alice @ rho @ U_alice.conj().T
    out = np.zeros((2, 2), dtype=complex)
    for (m1, m2), Pm in proj.items():
        r = Pm @ rho @ Pm                                   # unnormalised branch
        C = (Z if m1 else I) @ (X if m2 else I)            # Bob's correction: X first, then Z
        r = operator_on(C, [2], 3) @ r @ operator_on(C, [2], 3).conj().T
        out += np.trace(r.reshape(2, 2, 2, 2, 2, 2), axis1=0, axis2=3).trace(axis1=0, axis2=2)  # trace out qubits 0, 1
    return out


for F in [0.25, 0.5, 0.75, 1.0]:
    f = np.mean([np.real(np.vdot(p, teleport_dm(p, werner(F)) @ p)) for p in (random_state() for _ in range(400))])
    print(f"F = {F:4.2f}: average fidelity {f:.4f}   (2F+1)/3 = {(2 * F + 1) / 3:.4f}   classical limit 0.6667")


# 3-4. repeater chains
swap = lambda F1, F2: F1 * F2 + (1 - F1) * (1 - F2) / 3

def purify(F):
    a, b = F ** 2 + ((1 - F) / 3) ** 2, F ** 2 + 2 * F * (1 - F) / 3 + 5 * ((1 - F) / 3) ** 2
    return a / b, b                                            # new fidelity, success probability

F0, levels = 0.95, range(7)
plain, purified, cost = [], [], []
Fp, pairs = F0, 1.0
Fs = F0
for k in levels:
    plain.append(Fs); purified.append(Fp); cost.append(pairs)
    Fs = swap(Fs, Fs)                                          # nested swapping doubles the distance
    Fp = swap(Fp, Fp); pairs *= 2
    Fp, p = purify(Fp); pairs *= 2 / p                         # two pairs in, one out with probability p
print("links  F(swap only)  F(swap + purify)  raw pairs per final pair")
for k in levels:
    print(f"{2 ** k:5d}  {plain[k]:12.4f}  {purified[k]:16.4f}  {cost[k]:12.1f}")
plt.semilogx([2 ** k for k in levels], plain, "o-", base=2, label="swapping only")
plt.semilogx([2 ** k for k in levels], purified, "s-", base=2, label="swapping + one purification round per level")
plt.axhline(0.5, ls=":", c="k", label="entanglement threshold F = 1/2")
plt.xlabel("number of elementary links"); plt.ylabel("end-to-end fidelity"); plt.legend(); plt.title("A nested quantum repeater, F0 = 0.95")
plt.show()
```

**Part 1.** The protocol of the exercise, repeated 1000 times. The four outcomes come out close to 250 each, and the minimum fidelity is 1 to machine precision: teleportation is exact for every state and every outcome.

**`werner`.** $\rho_F$ is $\ket{\Phi^+}$ with probability $F$, and otherwise one of the three other Bell states with probability $\tfrac{1-F}{3}$ each. Since the four Bell projectors sum to $I$, the second term is $\tfrac{1-F}3(I - \ketbra{\Phi^+}{\Phi^+})$.

**`teleport_dm`.** The three-qubit density matrix $\ketbra\psi\psi\otimes\rho_F$ evolves as $U\rho U^\dagger$ under Alice's rotation. For each outcome, projecting with $P_m$ (on qubits 0 and 1) gives the unnormalised branch $P_m\rho P_m$, whose trace is the outcome's probability. Bob's correction acts on qubit 2. Adding the corrected branches and tracing out Alice's qubits gives Bob's final state, averaged over outcomes. The reshape-and-trace line takes the partial trace over qubits 0 and 1 (Module 21 explains it; `qc.partial_trace` does the same).

**The fidelity table.** The numerical averages match $\tfrac{2F+1}3$: 0.5 at $F = \tfrac14$ (a useless, maximally mixed resource), $\tfrac23$ at $F = \tfrac12$ (no better than measure-and-prepare), 0.833 at $F = \tfrac34$, and 1 at $F = 1$. Shared entanglement beats the classical limit exactly when $F>\tfrac12$.

**The repeater.** Swapping is teleportation of half a pair, so the output's fidelity is "both pairs good" ($F_1F_2$), plus the case where both are wrong in the same way and the errors cancel ($\tfrac{(1-F_1)(1-F_2)}3$). Iterating it, the fidelity decays to the fixed point $\tfrac14$ (no entanglement): after 8 links of $F_0 = 0.95$ the pair is at 0.68, after 16 links it has crossed the entanglement threshold $\tfrac12$, and after 64 links it is useless (0.26). One round of BBPSSW purification per level slows the decay a lot (0.85 instead of 0.68 after 8 links, 0.62 instead of 0.33 after 32), but does not stop it: BBPSSW gains little per round, and swapping loses more as the chain grows. Holding the fidelity fixed needs several purification rounds per level (or the more efficient DEJMPS protocol), and each round multiplies the cost: the table already shows over 100 raw pairs per final pair at 8 links. Because the number of levels grows only like $\log_2 L$, the total cost with enough purification grows **polynomially** in the distance $L$, not exponentially as for direct transmission through lossy fibre. That polynomial scaling is what makes long-distance quantum communication possible (Briegel, Dür, Cirac and Zoller 1998).
:::

## The research frontier

- **Long-distance teleportation and quantum networks.** Teleportation has been shown over 1400 km (ground to the Micius satellite, 2017), and multi-node networks with memory qubits (NV centres, trapped ions, neutral atoms) now perform entanglement swapping on demand. Building a repeater that beats direct transmission with practical rates is the central open engineering goal.
- **Measurement-based and fusion-based quantum computing** replace gates with teleportation: a large entangled resource state is consumed by measurements. Photonic architectures (fusion-based quantum computing) are designed around this idea.
- **Port-based teleportation** removes Bob's correction step, at the price of many more ebits. It is a tool for programmable processors and for proofs about non-local computation and position-based cryptography.

**Read next.** Nielsen and Chuang, Sections 1.3.7, 2.3 and 12.1. Bennett et al., "Teleporting an unknown quantum state via dual classical and Einstein–Podolsky–Rosen channels", *Phys. Rev. Lett.* 70 (1993). Wootters and Zurek, "A single quantum cannot be cloned", *Nature* 299 (1982). Briegel, Dür, Cirac and Zoller, "Quantum repeaters", *Phys. Rev. Lett.* 81 (1998).

## Five books, one chapter

:::merge
all: Copying is impossible, moving is possible, and entanglement plus classical bits is a currency.
nc | uses teleportation on its first pages as the best example of how surprising quantum information is.
gentle | derives both protocols from Bell states, and lists further protocols, secret sharing among them, in its last chapter.
wong | goes through each step with explicit states.
hidary | gives complete programs for both.
differ: Some books draw teleportation with a measurement in the middle, others postpone it to the end. By the principle of deferred measurement the two are equivalent, though only the first is useful at a distance.
:::

**Further reading on this topic**

:::books
wilde | Chapters 3 and 6 | The three basic protocols and their optimality
mermin | Chapter 6 | Teleportation and dense coding
:::
