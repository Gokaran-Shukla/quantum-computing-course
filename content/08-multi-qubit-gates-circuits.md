---
title: "Multi-Qubit Gates and the Circuit Model"
part: Part I · Foundations
focus: ★★★ Core
time: 10 h
summary: How qubits interact. The CNOT gate, its truth table, phase kickback, and how it propagates Pauli operators; reversing a CNOT with Hadamards; controlled-U gates, why a controlled "global" phase is not global, and building any controlled-U from two CNOTs; CZ and controlled phases; SWAP from three CNOTs; the Toffoli gate and its seven-T decomposition; multi-controlled gates with ancillas; reversible classical computing, bit oracles, phase oracles and uncomputation; and the cost measures of circuits (width, depth, gate counts). Project - a reversible ripple-carry adder (Cuccaro) built from Toffolis and CNOTs, verified on every input and run on superpositions.
tag: Gates that let qubits talk to each other, and circuits built from them.
first: 1,2,3,5,6
---

One-qubit gates can only rotate each qubit on its own sphere; nothing interesting happens until qubits interact. This module introduces the two-qubit and three-qubit gates, the identities that compilers use to rewrite them, and the key idea that connects quantum circuits to ordinary computation: **any classical function can be computed reversibly**, and then run on a superposition of inputs.

:::start
plain: One-qubit gates are soloists. The CNOT gate is the first duet: the second qubit flips only if the first one is 1. With this duet and the soloists you can play every piece there is.
can: use CNOT, CZ, SWAP and Toffoli
can: turn a classical function into a reversible circuit
can: count width, depth and gates
words: CNOT gate, controlled gate, Toffoli gate, oracle, uncomputation, circuit depth, ancilla, phase kickback
:::

## 8.1 The CNOT gate

The controlled-NOT flips the **target** when the **control** is 1: $\text{CNOT}\ket{c}\ket{t} = \ket c\ket{t\oplus c}$.

| in $c\,t$ | out |
|---|---|
| 00 | 00 |
| 01 | 01 |
| 10 | 11 |
| 11 | 10 |

$$\text{CNOT} = \ketbra00\otimes I + \ketbra11\otimes X = \begin{pmatrix}1&0&0&0\\0&1&0&0\\0&0&0&1\\0&0&1&0\end{pmatrix}.$$

It computes the XOR (parity) of two bits into the target. On superpositions it **entangles** (Module 07). But "control" and "target" are basis-dependent words:

- **Phase kickback.** If the target is in $\ket-$ (an eigenvector of $X$ with eigenvalue $-1$), the CNOT leaves the target alone and puts a phase $(-1)^c$ on the control: $\text{CNOT}\ket c\ket- = (-1)^c\ket c\ket-$. The "target" changed the "control". Phase kickback is the engine of almost every quantum algorithm (Module 13).
- **Reversal.** $(H\otimes H)\,\text{CNOT}_{0\to1}\,(H\otimes H) = \text{CNOT}_{1\to0}$. In the Hadamard basis, control and target swap roles.

:::composer n=2 panels=state,probs panel=state
x q[1];
h q[0];
h q[1];
cx q[0],q[1];
h q[0];
:::

Step through the kickback circuit above: the target is prepared in $\ket-$, the control in $\ket+$. After the CNOT the control is $\ket-$ (the kicked-back phase), and the final $H$ turns it into $\ket1$, which is a deterministic outcome produced only by phases.

:::quiz single
What does $\text{CNOT}_{0\to1}$ do to $\ket{+}\ket{-}$?
- [ ] Nothing
- [x] It produces $\ket-\ket-$
- [ ] It produces $\ket+\ket+$
- [ ] It entangles the qubits
> Each branch picks up $(-1)^c$: $\tfrac1{\sqrt2}(\ket0 - \ket1)\ket- = \ket-\ket-$. A CNOT doesn't always entangle: here the target is an eigenvector of $X$, so the "flip" becomes a phase on the control.
:::

:::challenge Turn a CNOT around
target: qasm:qreg q[2]; cx q[1],q[0];
gates: h,cx
max: 5
n: 2

Your hardware only allows CNOTs with qubit 0 as control. Build $\text{CNOT}_{1\to0}$ (control qubit 1, target qubit 0) from Hadamards and one $\text{CNOT}_{0\to1}$.

```qasm solution
h q[0];
h q[1];
cx q[0],q[1];
h q[0];
h q[1];
```
$H$ swaps $X$ and $Z$. A CNOT is "$Z$ on the control controls $X$ on the target": $\text{CNOT} = \tfrac12(I\otimes I + Z\otimes I + I\otimes X - Z\otimes X)$. Conjugating by $H\otimes H$ gives $\tfrac12(I + X\otimes I + I\otimes Z - X\otimes Z)$, which is the CNOT with the roles exchanged. Compilers use this constantly when the hardware's coupling is directional.
:::

**How CNOT moves Paulis.** Conjugation by CNOT maps $X_c\to X_cX_t$, $Z_t\to Z_cZ_t$, and leaves $Z_c$ and $X_t$ unchanged. **Bit flips spread forward** (from control to target) and **phase flips spread backward** (from target to control). Error correction must account for this, because one fault on a control can become two errors.

:::widget paulitrack
:::

:::quiz multi
Conjugating by $\text{CNOT}_{0\to1}$, which mappings are correct?
- [x] $X\otimes I\to X\otimes X$
- [x] $I\otimes Z\to Z\otimes Z$
- [ ] $Z\otimes I\to Z\otimes Z$
- [x] $I\otimes X\to I\otimes X$
- [x] $Y\otimes I\to Y\otimes X$
> $Y_c = iX_cZ_c$, and $X_c\to X_cX_t$, $Z_c\to Z_c$, so $Y_c\to iX_cX_tZ_c = Y_cX_t$. A $Z$ on the control commutes with CNOT (CNOT is diagonal on the control), so it stays put.
:::

## 8.2 Controlled-U gates

For any single-qubit $U$, the controlled-$U$ applies $U$ to the target when the control is 1:

$$C(U) = \ketbra00\otimes I + \ketbra11\otimes U .$$

**A controlled global phase is not global.** $U$ and $e^{i\alpha}U$ are the same gate, but $C(e^{i\alpha}U) = (P(\alpha)\otimes I)\,C(U)$: the phase lands on the control's $\ket1$ branch and becomes a **relative** phase. For example, $C(-I)$ is $Z$ on the control. This is why $R_z(\lambda)$ and $P(\lambda)$, equal up to phase, give different controlled gates, and why phase estimation (Module 15) works.

**Controlled-Z is symmetric.** $CZ = \mathrm{diag}(1,1,1,-1)$: it puts $-1$ on $\ket{11}$ and doesn't care which qubit is the "control". Likewise the controlled phase $CP(\lambda) = \mathrm{diag}(1,1,1,e^{i\lambda})$. And $CZ = (I\otimes H)\,\text{CNOT}\,(I\otimes H)$.

**Any controlled-U from two CNOTs.** Write $U = e^{i\alpha}AXBXC$ with $ABC = I$ (Module 06). Then

$$C(U) = \big(P(\alpha)\otimes A\big)\;\text{CNOT}\;\big(I\otimes B\big)\;\text{CNOT}\;\big(I\otimes C\big)$$

(as a circuit: $C$ on the target, CNOT, $B$, CNOT, $A$, and $P(\alpha)$ on the control). Control 0: the target sees $ABC = I$. Control 1: it sees $AXBXC = e^{-i\alpha}U$, and $P(\alpha)$ restores the phase. Two examples:

- $C(R_z(\theta)) = \big(I\otimes R_z(\tfrac\theta2)\big)\,\text{CNOT}\,\big(I\otimes R_z(-\tfrac\theta2)\big)\,\text{CNOT}$.
- $CP(\lambda) = P(\tfrac\lambda2)\otimes P(\tfrac\lambda2)$ followed by $\text{CNOT}\,(I\otimes P(-\tfrac\lambda2))\,\text{CNOT}$.

```python
import numpy as np
from qc import Circuit, controlled, Rz, P, equal_up_to_phase

theta = 0.9
built = Circuit(2).cx(0, 1).rz(-theta / 2, 1).cx(0, 1).rz(theta / 2, 1).unitary()   # time order = the formula read right to left
print("C(Rz) from two CNOTs:", np.allclose(built, controlled(Rz(theta))))
print("C(e^{ia} U) = (P(a) (x) I) C(U):",
      np.allclose(controlled(np.exp(0.4j) * Rz(theta)), np.kron(P(0.4), np.eye(2)) @ controlled(Rz(theta))))
print("C(P(l)) and C(Rz(l)) differ (not just by a phase):", not equal_up_to_phase(controlled(P(theta)), controlled(Rz(theta))))
```

:::quiz single
Which gate is $C(-I)$, the identity times $-1$ controlled on qubit 0?
- [ ] the identity
- [x] $Z$ on qubit 0
- [ ] $Z$ on qubit 1
- [ ] $CZ$
> $C(-I) = \ketbra00\otimes I - \ketbra11\otimes I = Z\otimes I$. A "global" phase on the target becomes a relative phase on the control.
:::

:::challenge CZ from a CNOT
target: qasm:qreg q[2]; cz q[0],q[1];
gates: h,cx
max: 3
n: 2

Build the controlled-$Z$ from Hadamards and one CNOT.

```qasm solution
h q[1];
cx q[0],q[1];
h q[1];
```
$HXH = Z$, so conjugating the target of a controlled-$X$ by $H$ gives a controlled-$Z$: $(I\otimes H)(\ketbra00\otimes I+\ketbra11\otimes X)(I\otimes H) = \ketbra00\otimes I+\ketbra11\otimes Z$.
:::

:::exercise Controlled gates on any pair of qubits
Write `controlled_on(U, c, t, n)` returning the $2^n\times2^n$ matrix of the single-qubit gate $U$ on qubit `t`, controlled by qubit `c` (either may be the larger index). Use $C(U) = \ketbra00_c\otimes I + \ketbra11_c\otimes U_t$, building each term with Kronecker products over all $n$ qubits.

```python starter
import numpy as np

def controlled_on(U, c, t, n):
    return np.kron(np.diag([1, 0]), np.eye(2)) + np.kron(np.diag([0, 1]), U)
```

```python solution
import numpy as np

def controlled_on(U, c, t, n):
    P0, P1, I = np.diag([1, 0]).astype(complex), np.diag([0, 1]).astype(complex), np.eye(2)
    term0 = term1 = np.array([[1]], dtype=complex)
    for q in range(n):
        term0 = np.kron(term0, P0 if q == c else I)
        term1 = np.kron(term1, P1 if q == c else (U if q == t else I))
    return term0 + term1
```

```python tests
import numpy as np
from qc import X, Z, H, Rz, Circuit, CX
check_close(controlled_on(X, 0, 1, 2), CX, "CNOT(0 -> 1) on 2 qubits")
check_close(controlled_on(X, 1, 0, 2), Circuit(2).cx(1, 0).unitary(), "CNOT(1 -> 0): the control has the larger index")
check_close(controlled_on(Z, 2, 0, 3), Circuit(3).cz(2, 0).unitary(), "CZ between qubits 2 and 0 of 3")
check_close(controlled_on(Rz(0.6), 0, 2, 3), Circuit(3).crz(0.6, 0, 2).unitary(), "CRz(0.6) from qubit 0 to qubit 2, skipping qubit 1")
check_close(controlled_on(H, 3, 1, 4) @ controlled_on(H, 3, 1, 4), np.eye(16), "C(H) squared is the identity")
```

**Line by line.**

- `term0` is $\ketbra00$ on the control and $I$ everywhere else: when the control is 0, nothing happens.
- `term1` is $\ketbra11$ on the control, $U$ on the target, and $I$ elsewhere: when the control is 1, apply $U$.
- Building both terms with a loop over **all** $n$ qubits, in order, handles any positions, including a control below the target and qubits in between. The starter only works for $n = 2$ with control 0.
- The sum works because the two terms act on orthogonal subspaces of the control.
:::

## 8.3 SWAP and other two-qubit gates

$$\text{SWAP}\ket{a}\ket{b} = \ket b\ket a, \qquad \text{SWAP} = \text{CNOT}_{0\to1}\,\text{CNOT}_{1\to0}\,\text{CNOT}_{0\to1}.$$

The three-CNOT identity is the reversible version of the XOR-swap trick: $a\leftarrow a\oplus b$, $b\leftarrow b\oplus a$, $a\leftarrow a\oplus b$. On hardware where qubits only couple to their neighbours, SWAPs move quantum information around, and **routing** (choosing where to put SWAPs) is a major part of compilation (Module 09).

Other native two-qubit gates: $\text{iSWAP}$ (swap with a phase $i$ on the swapped terms), $\sqrt{\text{iSWAP}}$, the Mølmer–Sørensen gate $XX(\theta) = e^{-i\theta X\otimes X/2}$ of trapped ions, and $R_{ZZ}(\theta) = e^{-i\theta Z\otimes Z/2}$. **Every** two-qubit gate is equivalent, up to single-qubit gates, to $e^{-i(aXX+bYY+cZZ)}$ (the KAK or Cartan decomposition), and needs at most **three** CNOTs.

:::challenge SWAP from three CNOTs
target: qasm:qreg q[2]; swap q[0],q[1];
gates: cx
max: 3
n: 2

Swap two qubits using only CNOTs.

```qasm solution
cx q[0],q[1];
cx q[1],q[0];
cx q[0],q[1];
```
On basis states: $(a,b)\to(a, a\oplus b)\to(a\oplus(a\oplus b), a\oplus b) = (b, a\oplus b)\to(b, (a\oplus b)\oplus b) = (b,a)$. Since the circuit is linear and swaps every basis state correctly, it swaps every superposition too.
:::

:::quiz single
A circuit needs a two-qubit gate between qubits 0 and 3 on a chip where qubits are connected in a line $0-1-2-3$. What is the cheapest standard fix?
- [ ] It is impossible
- [x] Two SWAPs to bring the states next to each other (six CNOTs), the gate, and optionally two SWAPs back
- [ ] One SWAP
- [ ] Teleport the whole register
> Move qubit 0's state to position 2 with SWAPs on (0,1) and (1,2), do the gate on (2,3), and either swap back or remember the new layout. Routers keep track of the moving layout to avoid swapping back.
:::

## 8.4 The Toffoli gate and multi-controlled gates

The **Toffoli** (CCNOT) flips the target when both controls are 1: $\ket a\ket b\ket c\mapsto\ket a\ket b\ket{c\oplus ab}$. With the target initialised to $\ket0$ it computes AND; with constant inputs it computes NOT and FANOUT. So **Toffoli alone is universal for reversible classical computation**: every classical circuit can be made of Toffolis.

On a quantum computer, Toffoli is built from Clifford+T gates. The standard circuit uses **6 CNOTs and 7 T/T† gates** (plus 2 Hadamards):

:::composer n=3 panels=matrix,state panel=matrix
h q[2];
cx q[1],q[2];
tdg q[2];
cx q[0],q[2];
t q[2];
cx q[1],q[2];
tdg q[2];
cx q[0],q[2];
t q[1];
t q[2];
h q[2];
cx q[0],q[1];
t q[0];
tdg q[1];
cx q[0],q[1];
:::

The matrix tab shows the permutation $\ket{110}\leftrightarrow\ket{111}$ with every other basis state fixed. A T-count of 7 is optimal for an exact Toffoli without ancillas; this cost is why fault-tolerant resource estimates count Toffolis.

**More controls.** A gate with $k$ controls, $C^k(X)$, can be built from $2(k-1)$ Toffolis using $k-1$ ancilla qubits in a "V-chain": compute the AND of the controls step by step into the ancillas, apply the gate controlled on the last ancilla, then **uncompute** the ancillas in reverse order so they return to $\ket0$. Without ancillas it takes $O(k)$ gates with cleverer constructions, or $O(k^2)$ with simple ones.

:::quiz multi
Which statements about the Toffoli gate are true?
- [x] It computes AND reversibly into a target initialised to 0
- [x] It is its own inverse
- [ ] It can be built from single-qubit gates and CNOTs only with non-Clifford gates absent
- [x] Its standard Clifford+T decomposition uses 7 T-type gates
- [x] It is universal for reversible classical computation
> Toffoli is not a Clifford gate, so any exact decomposition into one- and two-qubit gates needs non-Clifford gates such as $T$. Applying it twice restores the target, $c\oplus ab\oplus ab = c$.
:::

:::challenge The Toffoli gate from Clifford+T
target: qasm:qreg q[3]; ccx q[0],q[1],q[2];
gates: h,t,tdg,cx
max: 15
n: 3

Build the Toffoli gate (controls 0 and 1, target 2) from $H$, $T$, $T^\dagger$ and CNOT, using at most 15 gates. Hint: the target sees $H\,(\ldots)\,H$, so the middle has to implement a controlled-controlled-$Z$, which is a phase $-1 = e^{i\pi}$ on $\ket{111}$ only. Write $(-1)^{abc} = \omega^{4abc}$ with $\omega = e^{i\pi/4}$ and use the identity $4abc = a + b + c - (a\oplus b) - (a\oplus c) - (b\oplus c) + (a\oplus b\oplus c)$.

```qasm solution
h q[2];
cx q[1],q[2];
tdg q[2];
cx q[0],q[2];
t q[2];
cx q[1],q[2];
tdg q[2];
cx q[0],q[2];
t q[1];
t q[2];
h q[2];
cx q[0],q[1];
t q[0];
tdg q[1];
cx q[0],q[1];
```
Between the two Hadamards, the circuit applies the phase $\omega^{4abc}$, the CCZ gate, by phasing the seven parities in the hint. Each $T$ or $T^\dagger$ multiplies by $\omega^{\pm1}$ when the parity currently held by its qubit is 1, and the CNOTs move the needed parities ($a\oplus c$, $b\oplus c$, $a\oplus b\oplus c$, …) into place and back. The phase-polynomial view of circuits like this one underlies modern T-count optimisers.
:::

## 8.5 Reversible computing, oracles and uncomputation

Quantum gates are unitary, hence **reversible**, but most classical functions $f:\{0,1\}^n\to\{0,1\}^m$ are not (AND loses information). The standard fix is to keep the input:

$$U_f\ket x\ket y = \ket x\ket{y\oplus f(x)} .$$

This **bit oracle** is a permutation of basis states, hence unitary, for *every* $f$. And it acts on all inputs in superposition at once: $U_f\sum_x\alpha_x\ket x\ket0 = \sum_x\alpha_x\ket x\ket{f(x)}$.

**Phase oracles.** With the output qubit in $\ket-$, phase kickback turns a bit oracle into a phase oracle:

$$U_f\ket x\ket- = (-1)^{f(x)}\ket x\ket-, \qquad O_f\ket x = (-1)^{f(x)}\ket x.$$

Deutsch–Jozsa, Bernstein–Vazirani and Grover all use the phase form (Modules 13 and 17).

**Garbage and uncomputation.** Computing $f$ from elementary reversible gates usually leaves intermediate results ("garbage") $g(x)$ in ancillas: $\ket x\ket0\ket0\to\ket x\ket{g(x)}\ket{f(x)}$. Garbage is **entangled** with $x$, and it ruins interference: two branches $\ket x$ and $\ket{x'}$ with different garbage cannot interfere. The cure, due to Bennett (1973), is to **compute, copy and uncompute**: compute $f$ with garbage, CNOT the answer into a clean output register, then run the computation backwards to return the ancillas to $\ket0$:

$$\ket x\ket0\ket0\ket0\to\ket x\ket{g}\ket{f}\ket0\to\ket x\ket{g}\ket{f}\ket{f}\to\ket x\ket0\ket0\ket{f(x)} .$$

This doubles the gate count, and it is the price of making every classical subroutine "quantum-safe".

:::exercise Build a bit oracle
Write `oracle_matrix(f, n, m)` returning the $2^{n+m}\times2^{n+m}$ permutation matrix of $U_f\ket x\ket y = \ket x\ket{y\oplus f(x)}$, where `f` maps integers $0\le x<2^n$ to integers $0\le f(x)<2^m$. The input register comes first (most significant bits).

```python starter
import numpy as np

def oracle_matrix(f, n, m):
    return np.eye(2 ** (n + m))
```

```python solution
import numpy as np

def oracle_matrix(f, n, m):
    N = 2 ** (n + m)
    U = np.zeros((N, N))
    for x in range(2 ** n):
        for y in range(2 ** m):
            col = (x << m) | y
            row = (x << m) | (y ^ f(x))
            U[row, col] = 1
    return U
```

```python tests
import numpy as np
from qc import CX, CCX, ket, kron, minus
check_close(oracle_matrix(lambda x: x, 1, 1), CX, "f(x) = x is the CNOT")
check_close(oracle_matrix(lambda x: int(x == 3), 2, 1), CCX, "f = AND of two bits is the Toffoli")
U = oracle_matrix(lambda x: (3 * x + 1) % 4, 2, 2)
check_close(U.T @ U, np.eye(16), "any f gives a permutation matrix (unitary)")
f = lambda x: int(x in (1, 2))
U = oracle_matrix(f, 2, 1)
for x in range(4):
    v = kron(ket(format(x, "02b")), minus)
    check_close(U @ v, (-1) ** f(x) * v, f"phase kickback: U_f |{x:02b}>|-> = (-1)^f(x) |{x:02b}>|->")
```

**Line by line.**

- The basis state $\ket x\ket y$ has index $x\cdot2^m + y$ (input register most significant), written `(x << m) | y`.
- Column `col` of a matrix is the image of basis state `col`, so we put a single 1 in row $(x, y\oplus f(x))$. `^` is bitwise XOR, which adds $f(x)$ to $y$ bit by bit modulo 2.
- Every column has exactly one 1, and every row too, because $y\mapsto y\oplus f(x)$ is a bijection for fixed $x$. So $U$ is a permutation matrix and therefore unitary, for any function $f$, even a non-invertible one.
- The kickback tests confirm that with the output in $\ket-$ the oracle only multiplies by $(-1)^{f(x)}$.
:::

:::quiz single
You compute $f(x)$ into an output qubit but leave a garbage register holding $g(x)$, which depends on $x$. You then try to use the output in an interference-based algorithm. What goes wrong?
- [ ] Nothing: garbage is never measured, so it doesn't matter
- [x] Different $x$ branches are tagged with different garbage, so they can no longer interfere
- [ ] The circuit is no longer unitary
- [ ] The output qubit holds the wrong value
> Interference needs indistinguishable paths (Module 01). Garbage acts like a which-path detector: the branches $\ket x\ket{g(x)}$ are orthogonal for different garbage values, so their amplitudes never combine. Uncomputing the garbage restores interference.
:::

## 8.6 Measuring circuits: width, depth and gate counts

| Measure | Meaning | Why it matters |
|---|---|---|
| **Width** | number of qubits (data plus ancillas) | limited by hardware size |
| **Depth** | number of layers of gates that can run in parallel | limited by coherence time |
| **Two-qubit gate count** | number of CNOTs or CZs | they dominate errors on NISQ hardware |
| **T-count, T-depth** | number of non-Clifford gates | they dominate cost on fault-tolerant hardware |
| **Toffoli count** | for arithmetic-heavy algorithms | the standard unit in resource estimates |

Different goals trade these against each other: ancillas reduce depth (the V-chain versus the ancilla-free Toffoli ladder), and more depth can save qubits.

## 8.7 The swap test: comparing two unknown states

You have two unknown states, $\ket a$ and $\ket b$, and want to know how similar they are. You can't read their amplitudes. But one extra qubit and a controlled SWAP will answer:

1. Prepare the ancilla in $\ket+$ with a Hadamard gate.
2. SWAP the two registers, controlled by the ancilla.
3. Apply a Hadamard gate to the ancilla and measure it.

$$P(0) = \frac{1 + |\braket ab|^2}2 .$$

Before the last Hadamard the state is $\tfrac1{\sqrt2}(\ket0\ket a\ket b + \ket1\ket b\ket a)$. The last Hadamard lets the two branches interfere. If $a = b$ they're identical, and the ancilla always shows 0. If $a\perp b$ they can't interfere at all, and the result is a coin toss.

```python
import numpy as np
from qc import Circuit, controlled, SWAP, kron, ket, H, apply_gate

def swap_test_p0(a, b):
    psi = kron(ket("0"), a, b)
    psi = apply_gate(psi, H, [0])
    psi = apply_gate(psi, controlled(SWAP), [0, 1, 2])
    psi = apply_gate(psi, H, [0])
    return np.sum(np.abs(psi[:4]) ** 2)

for name in ("0", "+", "1"):
    print(f"|0> against |{name}>: P(0) = {swap_test_p0(ket('0'), ket(name)):.3f},  overlap^2 = {abs(np.vdot(ket('0'), ket(name)))**2:.3f}")
```

**What it's good for:** comparing results of two quantum programs, measuring the purity of a mixed state (compare it with a second copy of itself), and quantum fingerprints, which decide whether two very long texts are equal by exchanging exponentially short quantum messages. **What it costs:** to know the overlap with accuracy $\epsilon$, about $1/\epsilon^2$ runs, each with fresh copies.

:::quiz single
A single swap test gives the result 1. What do you know?
- [ ] The states are orthogonal
- [x] The states aren't identical
- [ ] The overlap is ½
- [ ] Nothing at all
> For identical states $P(1) = 0$, so a single 1 rules that out. A single 0 proves nothing: even orthogonal states give it half of the time.
:::

:::exercise The cheap version
For two *single-qubit* registers no ancilla is needed: apply CNOT (first qubit controls), then H on the first qubit, and measure both. The overlap is $P(00)+P(01)+P(10)-P(11)$. Write `overlap2(a, b)`, which calculates $|\braket ab|^2$ from the probabilities of that circuit.

```python starter
import numpy as np
from qc import kron, apply_gate, CX, H

def overlap2(a, b):
    p = np.abs(kron(a, b)) ** 2
    return p[0] + p[3]
```

```python solution
import numpy as np
from qc import kron, apply_gate, CX, H

def overlap2(a, b):
    psi = apply_gate(kron(a, b), CX, [0, 1])
    psi = apply_gate(psi, H, [0])
    p = np.abs(psi) ** 2
    return p[0] + p[1] + p[2] - p[3]
```

```python tests
import numpy as np
from qc import ket
check_close(overlap2(ket("0"), ket("0")), 1, "equal states")
check_close(overlap2(ket("+"), ket("-")), 0, "orthogonal states")
rng = np.random.default_rng(3)
def rand():
    v = rng.normal(size=2) + 1j * rng.normal(size=2); return v / np.linalg.norm(v)
pairs = [(rand(), rand()) for _ in range(5)]
check_close([overlap2(a, b) for a, b in pairs], [abs(np.vdot(a, b)) ** 2 for a, b in pairs], "random complex states")
```

**Line by line.** CNOT and H turn the four Bell states into the four basis states: it's the Bell measurement of Module 10. SWAP has the eigenvalue $-1$ on exactly one of them, the singlet, which arrives at $\ket{11}$. So the sum with one minus sign is $\expval{\mathrm{SWAP}} = |\braket ab|^2$. For $n$-qubit registers, do this for each pair and multiply the signs.
:::

## This module on one page

- CNOT flips the target if the control is 1. In the $\pm$ basis the roles are exchanged.
- CZ is symmetric. SWAP is three CNOTs.
- A function $f$ becomes the reversible map $\ket x\ket y\to\ket x\ket{y\oplus f(x)}$.
- Clean up your scratch qubits, or they destroy the interference.
- Count depth and two-qubit gates: they decide what a real machine can do.

**Common mistakes**

| Mistake | Better |
|---|---|
| "The control is never changed" | phase kickback changes it |
| Copying a state with CNOT | it copies basis states and entangles the others |
| Leaving garbage in ancillas | uncompute |

## Challenge questions

**1.** Show that no circuit of CNOTs alone can create the state $\ket+$ from $\ket0$, and that CNOT circuits only ever permute basis states.

:::answer Answer
A CNOT maps each basis state to a basis state ($\ket{c,t}\to\ket{c, t\oplus c}$), so it is a permutation matrix, and products of permutation matrices are permutation matrices. A CNOT circuit therefore sends $\ket{0\cdots0}$ to a single basis state, never to a superposition. CNOT circuits implement exactly the **invertible linear maps** over $\mathbb F_2^n$ ($x\mapsto Ax$ with $A$ invertible), a group of size about $0.29\cdot2^{n^2}$. Any CNOT circuit can be synthesised with $O(n^2/\log n)$ CNOTs (Patel, Markov and Hayes 2008).
:::

**2.** Derive the identity $C(R_z(\theta)) = (I\otimes R_z(\tfrac\theta2))\,\text{CNOT}\,(I\otimes R_z(-\tfrac\theta2))\,\text{CNOT}$ (a matrix product: the rightmost factor acts first).

:::answer Answer
As a matrix product (rightmost first): CNOT, then $R_z(-\tfrac\theta2)$ on the target, then CNOT, then $R_z(\tfrac\theta2)$. On control 0 the CNOTs do nothing and the rotations cancel: $I$. On control 1 the target sees $R_z(\tfrac\theta2)\,X\,R_z(-\tfrac\theta2)\,X = R_z(\tfrac\theta2)R_z(\tfrac\theta2) = R_z(\theta)$, using $XR_z(\phi)X = R_z(-\phi)$.
:::

**3.** Show that $C(U)$ is an **entangling** gate whenever $U$ is not a multiple of the identity, and find how many CNOTs it needs in general.

:::answer Answer
$C(U)$ applied to $\ket+\ket\psi$ with $\psi$ chosen so that $U\ket\psi\ne e^{i\phi}\ket\psi$ (possible whenever $U$ is not a multiple of $I$) gives $\tfrac1{\sqrt2}(\ket0\ket\psi+\ket1U\ket\psi)$, whose $2\times2$ amplitude matrix has rank 2: it is entangled. So every non-trivial controlled-$U$ is an entangling gate. Two CNOTs always suffice (Section 8.2), and one suffices exactly when $U$ is equivalent (up to phase and single-qubit gates) to $X$, which holds iff $U$ has eigenvalues $\pm e^{i\alpha}$, as for $Z$, $H$ or $Y$. For example $C(Z)$, $C(H)$ and $C(Y)$ need one CNOT; $C(R_z(\theta))$ for generic $\theta$ needs two.
:::

## Plan your project: a reversible quantum adder

Arithmetic is the bulk of Shor's algorithm (Module 16) and of many oracles. You will implement the **Cuccaro ripple-carry adder** (2004), which computes $\ket a\ket b\to\ket a\ket{a+b}$ in place with a single ancilla.

**What to build.**

1. The two building blocks on three qubits $(x, y, w)$:
   - **MAJ**: `cx w,y; cx w,x; ccx x,y,w`, which leaves $w$ holding the majority (the carry) of $x, y, w$;
   - **UMA** ("UnMajority and Add"): `ccx x,y,w; cx w,x; cx x,y`.
2. `adder(n)`: qubits $c_0, a_0, b_0, a_1, b_1, \dots, a_{n-1}, b_{n-1}, z$ (little-endian numbers). Apply MAJ$(c_0, b_0, a_0)$ and MAJ$(a_{i-1}, b_i, a_i)$ for $i = 1..n-1$; copy the final carry with CNOT$(a_{n-1}, z)$; then apply the UMAs in reverse order.
3. Verify on **all** $2^{2n}$ input pairs for $n = 1, 2, 3, 4$: $b$ becomes $(a+b)\bmod 2^n$, $a$ is unchanged, $z$ holds the carry-out, and $c_0$ is back to 0.
4. Count gates: Toffolis, CNOTs and depth as functions of $n$.
5. Run it on a **superposition**: $a = \tfrac1{\sqrt2}(\ket{1}+\ket{2})$, $b = \ket3$. What do you get?

**Plan before you code.** Work MAJ out by hand on all 8 inputs. Why must the carry wire $c_0$ end at 0, and why does that matter for the superposition run (garbage again)? How many qubits does an $n$-bit adder use?

**Milestones.** (1) MAJ truth table. (2) `adder(n)` with the exhaustive test. (3) Gate counts. (4) The superposition run.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from qc import Circuit, basis, show


def adder(n):
    c0 = 0
    a = [1 + 2 * i for i in range(n)]
    b = [2 + 2 * i for i in range(n)]
    z = 2 * n + 1
    C = Circuit(2 * n + 2)

    def MAJ(x, y, w):
        C.cx(w, y); C.cx(w, x); C.ccx(x, y, w)

    def UMA(x, y, w):
        C.ccx(x, y, w); C.cx(w, x); C.cx(x, y)

    MAJ(c0, b[0], a[0])
    for i in range(1, n):
        MAJ(a[i - 1], b[i], a[i])
    C.cx(a[n - 1], z)
    for i in reversed(range(1, n)):
        UMA(a[i - 1], b[i], a[i])
    UMA(c0, b[0], a[0])
    return C, (c0, a, b, z)


def encode(n, A, B, layout):
    c0, a, b, z = layout
    bits = [0] * (2 * n + 2)
    for i in range(n):
        bits[a[i]], bits[b[i]] = (A >> i) & 1, (B >> i) & 1
    return int("".join(map(str, bits)), 2)


def decode(n, index, layout):
    c0, a, b, z = layout
    bits = format(index, f"0{2 * n + 2}b")
    num = lambda reg: sum(int(bits[q]) << i for i, q in enumerate(reg))
    return num(a), num(b), int(bits[z]), int(bits[c0])


# MAJ truth table on (x, y, w) = qubits (0, 1, 2)
M = Circuit(3); M.cx(2, 1); M.cx(2, 0); M.ccx(0, 1, 2)
U = M.unitary()
for i in range(8):
    j = int(np.argmax(abs(U[:, i])))
    x, y, w = (int(ch) for ch in format(i, "03b"))
    print(f"x y w = {x}{y}{w} -> {format(j, '03b')}   majority = {int(x + y + w >= 2)}")

for n in range(1, 5):
    C, L = adder(n)
    U = C.unitary()
    ok = True
    for A in range(2 ** n):
        for B in range(2 ** n):
            j = int(np.argmax(abs(U[:, encode(n, A, B, L)])))
            a_out, b_out, z, c0 = decode(n, j, L)
            ok &= (a_out, b_out, z, c0) == (A, (A + B) % 2 ** n, (A + B) >> n, 0)
    ops = C.count_ops()
    print(f"n = {n}: all {4 ** n} inputs correct = {ok};  Toffolis {ops['ccx']}, CNOTs {ops['cx']}, depth {C.depth()}, qubits {C.n}")

# superposition of inputs: a = (|1> + |2>)/sqrt2, b = |3>, n = 2
n = 2
C, L = adder(n)
psi = (basis(encode(n, 1, 3, L), C.n) + basis(encode(n, 2, 3, L), C.n)) / np.sqrt(2)
out = C.state(psi)
for j in np.nonzero(abs(out) > 1e-9)[0]:
    a_out, b_out, z, c0 = decode(n, int(j), L)
    print(f"amplitude {out[j].real:+.4f}: a = {a_out}, b = {b_out}, carry = {z}, c0 = {c0}")
```

**Layout.** Interleaving $a_i$ and $b_i$ keeps each MAJ and UMA acting on neighbouring wires, which matters on hardware with local connectivity. Numbers are little-endian ($a_0$ is the least significant bit), and the qubit indices are just labels.

**MAJ.** After `cx w,y` and `cx w,x` the wires hold $x\oplus w$ and $y\oplus w$. The Toffoli then sets $w\leftarrow w\oplus (x\oplus w)(y\oplus w)$, which equals the majority of $(x, y, w)$; you can check all 8 cases, and the printed table confirms it. In the adder, $w$ is $a_i$ and $x$ is the incoming carry, so after MAJ the wire $a_i$ holds the **carry out of bit $i$**, ready to be the next MAJ's incoming carry. The carries ripple up the chain.

**The carry-out.** After the last MAJ, $a_{n-1}$ holds the final carry, and `cx a[n-1], z` copies it into $z$: **compute, copy, uncompute**, exactly as in Section 8.5.

**UMA.** Run in reverse order, each UMA undoes its MAJ, restoring $a_i$ and the carry wire, and leaves the sum bit $a_i\oplus b_i\oplus c_i$ in the $b$ wire. Because everything except the sum is uncomputed, $c_0$ returns to 0 and the $a$ register is unchanged.

**`encode` and `decode`.** They convert between numbers and basis-state indices under this layout (qubit 0 is the leftmost bit of the index). `np.argmax(abs(U[:, i]))` finds where basis state $i$ goes; for a permutation circuit that is a single entry.

**Results.** All $4^n$ input pairs are correct for $n = 1..4$. The counts are $2n$ Toffolis and $4n+1$ CNOTs (13 for $n = 3$), depth linear in $n$, on $2n+2$ qubits. Linear depth is the weakness of ripple-carry adders; carry-lookahead adders reach $O(\log n)$ depth at the cost of more ancillas.

**The superposition run.** The output has two branches with amplitude $1/\sqrt2$: $(a, b) = (1, 0)$ with carry 1 (since $1 + 3 = 4 = 0 + 4$) and $(2, 1)$ with carry 1 ($2 + 3 = 5 = 1 + 4$). Both have $c_0 = 0$. **One run of the circuit added both numbers.** But measuring returns only one of the sums at random: this "quantum parallelism" is useful only when followed by interference, as in Shor's algorithm, where the arithmetic feeds a quantum Fourier transform. Because there is no leftover garbage, the two branches differ only in the registers that should differ, and they can still interfere later.
:::

## The research frontier

- **Cheaper arithmetic.** Gidney's temporary-AND trick ("Halving the cost of quantum addition", 2018) uses measurement-based uncomputation to halve the Toffoli cost of addition. Arithmetic optimisations of this kind cut RSA-factoring estimates by orders of magnitude (Module 16).
- **Optimal two-qubit synthesis and routing** for real coupling maps is NP-hard in general. Heuristic routers (SABRE and successors) and exact solvers for small sizes are active research, and directly affect what NISQ hardware can run.
- **Phase-polynomial and ZX-calculus optimisation** of CNOT+T circuits reduces T-counts and CNOT-counts substantially; the best methods combine algebraic rewriting with search.

**Read next.** Nielsen and Chuang, Sections 4.3 and 3.2.5. Barenco et al., "Elementary gates for quantum computation", *Phys. Rev. A* 52 (1995). Cuccaro et al., "A new quantum ripple-carry addition circuit" (2004). Bennett, "Logical reversibility of computation", *IBM J. Res. Dev.* 17 (1973).

## Five books, one chapter

:::merge
all: CNOT plus one-qubit gates, reversible logic, and clean ancillas.
nc | builds controlled operations systematically, up to many controls.
gentle | gives reversible computing a whole chapter with a small language and complete arithmetic circuits.
wong | builds adders twice, classical and quantum, side by side.
hidary | collects the core circuits in a table and shows them in code.
differ: Rieffel and Polak write programs, Nielsen and Chuang draw circuits, Hidary writes Python. They describe the same operations, and it's good practice to translate between them.
:::

**Further reading on this topic**

:::books
mermin | Chapter 2 | Why garbage must be removed
barenco | the whole paper | Multi-controlled gates from two-qubit gates
:::
