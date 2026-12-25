---
title: "Multi-Qubit States and Entanglement"
part: Part I · Foundations
focus: ★★★ Core
time: 9 h
summary: The resource that makes quantum computing quantum. Entangled versus product states; the four Bell states and the two-gate circuit that makes them; correlations that look identical in every basis; the Schmidt decomposition (computed with the SVD), Schmidt rank and the reduced state of a subsystem; entanglement entropy and concurrence; three-qubit entanglement and why GHZ and W states are fundamentally different; monogamy; what local operations and classical communication can and cannot do; and whether entanglement is necessary for quantum speed-ups. Project - an entanglement analyser: the Page curve of random states, Wootters' concurrence for mixed states, and monogamy in GHZ and W states.
tag: Particles that share one state: what entanglement is, how much of it there is, and what it's good for.
first: 1,2,3,5
---

Entanglement is the property Schrödinger called "*the* characteristic trait of quantum mechanics". Two entangled qubits have no states of their own, only a joint state, and measurements on them show correlations that no classical mechanism can produce (Module 11). For computing, entanglement is what lets $n$ qubits explore a $2^n$-dimensional space: a computation that never entangles its qubits can be simulated efficiently on a classical computer.

:::start
plain: Take two dice that always show the same number, wherever they are. You could arrange that with a trick beforehand. Entangled qubits agree even when both players decide at the last moment *which question* to ask. No trick prepared beforehand can do that.
can: recognise and create the Bell states
can: measure how entangled a pair is
can: say what entanglement can't do
words: entanglement, Bell state, Schmidt decomposition, entanglement entropy, GHZ state, W state, monogamy, LOCC
:::

## 7.1 Entangled states and the Bell basis

A state of a system made of parts $A$ and $B$ is a **product state** if $\ket\psi = \ket a_A\otimes\ket b_B$, and **entangled** otherwise. Module 03 gave the test for two qubits: arrange the amplitudes in a $2\times2$ matrix; the state is a product iff the determinant vanishes.

The four **Bell states** form an orthonormal basis of two qubits that is maximally entangled:

$$\ket{\Phi^\pm} = \frac{\ket{00}\pm\ket{11}}{\sqrt2}, \qquad \ket{\Psi^\pm} = \frac{\ket{01}\pm\ket{10}}{\sqrt2}.$$

They are made by a Hadamard followed by a CNOT: $\text{CNOT}_{0\to1}(H\otimes I)\ket{xy}$ gives $\ket{\Phi^+},\ket{\Psi^+},\ket{\Phi^-},\ket{\Psi^-}$ for $xy = 00,01,10,11$. Step through it:

:::composer n=2 panels=state,bloch,probs panel=state
h q[0];
cx q[0],q[1];
:::

$\ket{00}\xrightarrow{H\otimes I}\tfrac1{\sqrt2}(\ket{00}+\ket{10})\xrightarrow{\text{CNOT}}\tfrac1{\sqrt2}(\ket{00}+\ket{11})$. The CNOT copies the control's *basis value* into the target. Applied to a superposition, that doesn't copy the superposition (cloning is impossible, Module 10); it **correlates** the two qubits.

:::quiz single
Which input to $\text{CNOT}_{0\to1}(H\otimes I)$ produces the singlet $\ket{\Psi^-} = \tfrac{1}{\sqrt2}(\ket{01}-\ket{10})$?
- [ ] $\ket{00}$
- [ ] $\ket{01}$
- [ ] $\ket{10}$
- [x] $\ket{11}$
> $H\ket1 = \tfrac{1}{\sqrt2}(\ket0-\ket1)$, so $\ket{11}\to\tfrac1{\sqrt2}(\ket{01}-\ket{11})\xrightarrow{\text{CNOT}}\tfrac1{\sqrt2}(\ket{01}-\ket{10})$. The first input bit sets the sign, the second the parity.
:::

:::quiz multi
Which states are entangled?
- [x] $\tfrac1{\sqrt2}(\ket{01}+\ket{10})$
- [ ] $\tfrac12(\ket{00}+\ket{01}+\ket{10}+\ket{11})$
- [x] $\tfrac12(\ket{00}+\ket{01}+\ket{10}-\ket{11})$
- [ ] $\tfrac1{\sqrt2}(\ket{00}+\ket{01})$
- [x] $\tfrac{\sqrt3}2\ket{00} + \tfrac12\ket{11}$
> Determinant test, $c_{00}c_{11}-c_{01}c_{10}$: $0-\tfrac12\ne0$ (entangled); $\tfrac14-\tfrac14 = 0$ (product, $\ket{++}$); $-\tfrac14-\tfrac14\ne0$ (entangled: this is CZ applied to $\ket{++}$); $0 - 0 = 0$ (product, $\ket0\ket+$); $\tfrac{\sqrt3}4\ne0$ (entangled, though not maximally).
:::

:::challenge Make the singlet
target: state:|01>-|10>
gates: h,x,z,cx
max: 4
n: 2

Prepare $\ket{\Psi^-} = \tfrac1{\sqrt2}(\ket{01}-\ket{10})$, the state with total spin zero that appears throughout physics.

```qasm solution
x q[0];
h q[0];
x q[1];
cx q[0],q[1];
```
Prepare the input $\ket{11}$ with two $X$ gates, then apply the Bell circuit $H$, CNOT (the quiz above). The order of the $X$ on qubit 1 relative to the $H$ on qubit 0 doesn't matter: they act on different qubits.
:::

## 7.2 Perfect correlations in every basis

Measure both qubits of $\ket{\Phi^+}$ in the computational basis: the results are random but always **equal**. Now measure both in the $X$ basis. Since $(H\otimes H)\ket{\Phi^+} = \ket{\Phi^+}$, the results are again random but equal. In fact, for **any** single-qubit unitary $U$,

$$(U\otimes\bar U)\ket{\Phi^+} = \ket{\Phi^+},$$

so measuring qubit 0 in any basis $\{\ket{b_k}\}$ and qubit 1 in the conjugate basis $\{\ket{\bar b_k}\}$ always gives matching outcomes. A classical pair of coins can be perfectly correlated in one "basis", but quantum mechanics produces the perfect correlation in *every* basis at once, with no definite individual values. Module 11 turns this into the Bell–CHSH test, which rules out every local hidden-variable explanation.

In terms of observables: $\expval{ZZ} = \expval{XX} = 1$ and $\expval{YY} = -1$, while every single-qubit expectation vanishes. The state is the unique joint $+1$ eigenstate of $XX$ and $ZZ$, a **stabilizer** description that Module 23 generalises.

```python
import numpy as np
from qc import bell, expect, H, S, kron, sample

phi = bell(0)
print({P: round(expect(phi, P), 6) for P in ["ZZ", "XX", "YY", "ZI", "IZ", "XI", "ZX"]})
rng = np.random.default_rng(0)
U = np.linalg.qr(rng.normal(size=(2, 2)) + 1j * rng.normal(size=(2, 2)))[0]
print("(U (x) conj(U)) |Phi+> = |Phi+> for a random U:", np.allclose(kron(U, U.conj()) @ phi, phi))
print("measured in the X basis on both sides:", sample(kron(H, H) @ phi, 1000, seed=1))
```

:::quiz single
Two qubits are in $\ket{\Psi^-}$. Both are measured in the $X$ basis. What is observed?
- [ ] always the same outcome
- [x] always opposite outcomes
- [ ] independent random outcomes
- [ ] always $\ket{++}$
> The singlet is anti-correlated in **every** basis, because $(U\otimes U)\ket{\Psi^-} = \det(U)\ket{\Psi^-}$ for every $U$: it is rotationally invariant. Directly: $\expval{XX} = \expval{YY} = \expval{ZZ} = -1$.
:::

## 7.3 The Schmidt decomposition

**Theorem.** Every pure state of a bipartite system $AB$ can be written as

$$\ket\psi = \sum_{k=1}^{r} \lambda_k\,\ket{a_k}\ket{b_k}, \qquad \lambda_k > 0,\quad \sum_k\lambda_k^2 = 1,$$

with orthonormal sets $\{\ket{a_k}\}$ in $A$ and $\{\ket{b_k}\}$ in $B$. The $\lambda_k$ are the **Schmidt coefficients** and $r$ is the **Schmidt rank**; $\ket\psi$ is a product state iff $r = 1$.

*Proof.* Write $\ket\psi = \sum_{ij}C_{ij}\ket i\ket j$ and take the singular value decomposition $C = U\Lambda V^\dagger$. Then $C_{ij} = \sum_k U_{ik}\lambda_kV^*_{jk}$. Set $\ket{a_k} = \sum_iU_{ik}\ket i$ and $\ket{b_k} = \sum_jV^*_{jk}\ket j$. Both sets are orthonormal because $U$ and $V$ are unitary. ∎

So **entanglement across a cut is the SVD of the amplitude matrix**. In NumPy this is `np.linalg.svd(psi.reshape(dA, dB))`. The same reshape-and-SVD is the basic operation of matrix-product-state simulations (Module 33).

**The reduced state.** If you only have access to $A$, all your measurement statistics are described by the **reduced density matrix** (Module 21 develops this fully)

$$\rho_A = \Tr_B\ketbra\psi\psi = \sum_k\lambda_k^2\ketbra{a_k}{a_k} = CC^\dagger.$$

For a product state $\rho_A$ is a pure projector. For $\ket{\Phi^+}$, $\rho_A = I/2$: qubit $A$ alone is a **perfectly random** bit, and nothing you do to $A$ alone can tell which Bell state the pair is in.

:::exercise The Schmidt decomposition by SVD
Write `schmidt(psi, dA)` for a state of a system $A\otimes B$ with $\dim A = d_A$ (so $\dim B = $ `psi.size // dA`). Return `(lams, avecs, bvecs)`: the non-zero Schmidt coefficients in decreasing order (larger than $10^{-12}$), and lists of the corresponding vectors $\ket{a_k}$ and $\ket{b_k}$, so that $\ket\psi = \sum_k\lambda_k\ket{a_k}\otimes\ket{b_k}$.

```python starter
import numpy as np

def schmidt(psi, dA):
    return np.array([1.0]), [], []
```

```python solution
import numpy as np

def schmidt(psi, dA):
    C = np.asarray(psi, dtype=complex).reshape(dA, -1)
    U, lam, Vh = np.linalg.svd(C)
    keep = lam > 1e-12
    avecs = [U[:, k] for k in range(len(lam)) if keep[k]]
    bvecs = [Vh[k, :] for k in range(len(lam)) if keep[k]]
    return lam[keep], avecs, bvecs
```

```python tests
import numpy as np
from qc import bell, ket, kron, Circuit
lam, a, b = schmidt(bell(0), 2)
check_close(lam, [1 / np.sqrt(2)] * 2, "a Bell state has two equal Schmidt coefficients 1/sqrt2")
lam, a, b = schmidt(ket("+1"), 2)
check(len(lam) == 1, "a product state has Schmidt rank 1")
rng = np.random.default_rng(4)
psi = rng.normal(size=24) + 1j * rng.normal(size=24); psi /= np.linalg.norm(psi)
lam, a, b = schmidt(psi, 4)
check_close(sum(l * kron(x, y) for l, x, y in zip(lam, a, b)), psi, "the decomposition rebuilds a random 4 x 6 state exactly")
check_close([[np.vdot(x, y) for y in a] for x in a], np.eye(len(a)), "the A vectors are orthonormal")
check_close([[np.vdot(x, y) for y in b] for x in b], np.eye(len(b)), "the B vectors are orthonormal")
check(np.all(np.diff(lam) <= 1e-12), "coefficients are in decreasing order")
psi3 = Circuit(3).h(0).cx(0, 1).cx(1, 2).state()
check_close(schmidt(psi3, 2)[0], [1 / np.sqrt(2)] * 2, "GHZ across the cut q0 | q1q2: two coefficients")
```

**Line by line.**

- `reshape(dA, -1)` puts the $A$ index on the rows and the $B$ index on the columns. That is correct because $A$'s qubits are the most significant bits of the index; for a cut that isn't "first qubits versus the rest", permute the axes first.
- `np.linalg.svd` returns $C = U\,\mathrm{diag}(\lambda)\,V_h$ with singular values sorted in decreasing order. NumPy's `Vh` already is $V^\dagger$, so **row** $k$ of `Vh` is $\ket{b_k}$, already conjugated as the proof requires. Using `Vh[k].conj()` would be wrong.
- Singular values below $10^{-12}$ are numerical zeros; dropping them gives the true Schmidt rank.
:::

## 7.4 Quantifying entanglement

For pure states the right measure is the **entanglement entropy**, the von Neumann entropy of the reduced state:

$$S(\rho_A) = -\Tr\rho_A\log_2\rho_A = -\sum_k\lambda_k^2\log_2\lambda_k^2 .$$

It is 0 for product states and $\log_2 d$ for a maximally entangled state of two $d$-level systems; a Bell pair carries **1 ebit**. It is symmetric ($S(\rho_A) = S(\rho_B)$, since both have eigenvalues $\lambda_k^2$), it cannot increase under local operations and classical communication (LOCC), and asymptotically it is exactly the number of Bell pairs that can be distilled from many copies (Bennett et al. 1996).

For two qubits another convenient measure is the **concurrence** $C = 2|c_{00}c_{11}-c_{01}c_{10}| = 2\lambda_1\lambda_2$, from 0 (product) to 1 (maximally entangled). Each qubit's Bloch vector has length $\sqrt{1-C^2}$: the more entangled the pair, the closer each single-qubit state is to the centre of its sphere.

:::widget schmidt
:::

:::exercise Entanglement entropy
Write `entanglement_entropy(psi, nA)` returning the entropy (in bits) of the first `nA` qubits of an $n$-qubit pure state.

```python starter
import numpy as np

def entanglement_entropy(psi, nA):
    return 0.0
```

```python solution
import numpy as np

def entanglement_entropy(psi, nA):
    psi = np.asarray(psi, dtype=complex)
    lam = np.linalg.svd(psi.reshape(2 ** nA, -1), compute_uv=False)
    p = lam ** 2
    p = p[p > 1e-15]
    return float(-np.sum(p * np.log2(p)))
```

```python tests
import numpy as np
from qc import bell, ket, Circuit
check_close(entanglement_entropy(bell(0), 1), 1, "a Bell pair carries 1 ebit")
check_close(entanglement_entropy(ket("+0"), 1), 0, "a product state has zero entanglement")
psi = Circuit(4).h(0).cx(0, 2).h(1).cx(1, 3).state()
check_close(entanglement_entropy(psi, 2), 2, "two Bell pairs across the cut give 2 ebits")
t = 0.8; psi = np.cos(t / 2) * ket("00") + np.sin(t / 2) * ket("11")
p = np.array([np.cos(t / 2) ** 2, np.sin(t / 2) ** 2])
check_close(entanglement_entropy(psi, 1), -np.sum(p * np.log2(p)), "cos|00> + sin|11>: the binary entropy of cos^2")
rng = np.random.default_rng(1); r = rng.normal(size=64) + 1j * rng.normal(size=64); r /= np.linalg.norm(r)
check_close(entanglement_entropy(r, 2), entanglement_entropy(r.reshape([2] * 6).transpose(2, 3, 4, 5, 0, 1).reshape(-1), 4), "S(A) = S(B) for a pure state")
```

**Line by line.**

- `compute_uv=False` skips the singular vectors, which we don't need.
- The probabilities $\lambda_k^2$ sum to 1. Zero entries are removed because $0\log0$ is defined as 0, but `np.log2(0)` would give `-inf` and the product `nan`.
- The second test circuit makes Bell pairs between qubits (0,2) and (1,3), so the cut $\{0,1\}|\{2,3\}$ crosses two pairs: 2 ebits. Entanglement entropy counts the Bell pairs across a cut.
- The last test moves the last 4 qubits to the front (axis transpose) to compute $S(B)$ and checks the symmetry $S(A) = S(B)$.
:::

:::quiz multi
Which statements about entanglement entropy are correct?
- [x] It is the same whether computed from $\rho_A$ or $\rho_B$ (for a pure global state)
- [x] For $n$ qubits split as $k|(n-k)$, it is at most $\min(k, n-k)$ bits
- [ ] Applying a CNOT between two qubits on the **same** side of the cut can change it
- [x] Local unitaries $U_A\otimes U_B$ leave it unchanged
- [ ] A state with $S = 0$ across every cut can still be entangled
> Gates acting within $A$ (or within $B$) are local unitaries and don't change the Schmidt coefficients. The dimension of the smaller side bounds the Schmidt rank, hence the entropy. If every bipartition has zero entropy, the state is a full product state.
:::

## 7.5 Three qubits: GHZ and W

With three or more qubits, entanglement comes in inequivalent kinds. The two most famous states are

$$\ket{\text{GHZ}} = \frac{\ket{000}+\ket{111}}{\sqrt2}, \qquad \ket{W} = \frac{\ket{001}+\ket{010}+\ket{100}}{\sqrt3}.$$

Both are symmetric and entangled across every cut, but:

- **Losing one qubit.** Trace out one qubit of GHZ and the remaining two are in $\tfrac12(\ketbra{00}{00}+\ketbra{11}{11})$, a classical mixture with **no entanglement** left. Do the same to W and the remaining pair is still entangled (concurrence $\tfrac23$). GHZ is fragile; W is robust.
- **Measuring one qubit.** Measuring one qubit of GHZ in the $Z$ basis collapses the other two completely; measuring it in the $X$ basis leaves a Bell pair. For W, the outcome 0 (probability $\tfrac23$) leaves a Bell pair $\ket{\Psi^+}$.
- **No conversion.** Even with local operations, classical communication and some probability of failure (SLOCC), GHZ cannot be turned into W or vice versa (Dür, Vidal and Cirac 2000). They are two distinct classes of three-qubit entanglement.

:::challenge A four-qubit GHZ state
target: state:|0000>+|1111>
gates: h,cx
max: 4
n: 4

Prepare $\tfrac1{\sqrt2}(\ket{0000}+\ket{1111})$ with four gates.

```qasm solution
h q[0];
cx q[0],q[1];
cx q[1],q[2];
cx q[2],q[3];
```
$H$ makes $\ket+\ket{000}$, and each CNOT extends the correlation by one qubit: $\ket{00}+\ket{11}$ becomes $\ket{000}+\ket{111}$, and so on. A chain of CNOTs has depth $n$; a tree (q0→q1, then q0→q2 and q1→q3 in parallel) reaches depth $\lceil\log_2n\rceil + 1$, which matters on noisy hardware.
:::

:::challenge The W state
target: state:|001>+|010>+|100>
gates: ry,ch,cx,x,ccx
max: 5
n: 3

Prepare $\ket W = \tfrac{1}{\sqrt3}(\ket{001}+\ket{010}+\ket{100})$. Hint: first put qubit 0 in $\tfrac1{\sqrt3}\ket0 + \sqrt{\tfrac23}\ket1$ with $R_y(2\arccos(1/\sqrt3))$ (type `2*acos(1/sqrt(3))` as the angle); then use a controlled-Hadamard to split the "$\ket1$" branch in two.

```qasm solution
ry(2*acos(1/sqrt(3))) q[0];
ch q[0],q[1];
cx q[1],q[2];
cx q[0],q[1];
x q[0];
```
Track the branches (qubits $q_0q_1q_2$):

1. $R_y$: $\tfrac1{\sqrt3}\ket{000} + \sqrt{\tfrac23}\ket{100}$.
2. Controlled-$H$ splits the second branch: $\tfrac1{\sqrt3}(\ket{000}+\ket{100}+\ket{110})$.
3. CNOT$_{1\to2}$ changes $\ket{110}\to\ket{111}$.
4. CNOT$_{0\to1}$ changes $\ket{100}\to\ket{110}$ and $\ket{111}\to\ket{101}$: now $\tfrac1{\sqrt3}(\ket{000}+\ket{110}+\ket{101})$.
5. $X$ on qubit 0 gives $\tfrac1{\sqrt3}(\ket{100}+\ket{010}+\ket{001})$.

Equal amplitudes on three branches need an unequal first split ($\tfrac13$ versus $\tfrac23$), which is why the angle isn't $\pi/2$.
:::

```python
import numpy as np
from qc import ket, partial_trace, purity, von_neumann_entropy

ghz = (ket("000") + ket("111")) / np.sqrt(2)
w = (ket("001") + ket("010") + ket("100")) / np.sqrt(3)
for name, psi in [("GHZ", ghz), ("W", w)]:
    rho_pair = partial_trace(psi, keep=[1, 2])            # lose qubit 0
    print(f"{name}: S(q0) = {von_neumann_entropy(partial_trace(psi, keep=[0])):.4f} bits, "
          f"purity of the remaining pair = {purity(rho_pair):.4f}")
    print(np.round(rho_pair.real, 3))
```

:::quiz single
One qubit of a GHZ state is lost (traced out). What remains?
- [ ] a Bell state
- [x] a classical mixture of $\ket{00}$ and $\ket{11}$, with no entanglement
- [ ] the state $\ket{00}$
- [ ] a W state on two qubits
> $\Tr_0\ketbra{\text{GHZ}}{\text{GHZ}} = \tfrac12(\ketbra{00}{00}+\ketbra{11}{11})$, perfectly correlated in $Z$ but with no coherence between the branches, so it is separable. For W, the remaining pair is $\tfrac23\ketbra{\Psi^+}{\Psi^+}+\tfrac13\ketbra{00}{00}$, which is still entangled.
:::

## 7.6 Entanglement as a resource

- **It cannot be created locally.** Local operations and classical communication (LOCC) cannot increase entanglement: two distant labs that share no entangled state cannot produce one by phoning each other. Entanglement must be distributed, by sending qubits or through an entangling interaction.
- **It is monogamous.** If $A$ is maximally entangled with $B$, it cannot be entangled with $C$ at all. Quantitatively, for qubits $C_{AB}^2 + C_{AC}^2\le 4\det\rho_A$ (Coffman, Kundu and Wootters 2000). Monogamy is why entanglement-based cryptography is secure (Module 12): an eavesdropper cannot be entangled with a pair that is already maximally entangled.
- **It is used up.** Teleportation consumes one ebit per qubit sent; superdense coding consumes one ebit to send two classical bits (Module 10).
- **It is needed for speed-ups.** A pure-state quantum computation whose entanglement stays bounded (each step's state is a product of small blocks, or has low Schmidt rank across every cut) can be simulated efficiently classically (Jozsa and Linden 2003; Vidal 2003). Entanglement is *necessary* for exponential speed-up, but not *sufficient*: Clifford circuits create highly entangled stabilizer states and are still easy to simulate (Gottesman–Knill, Module 23).

:::quiz multi
Which statements are true?
- [x] Alice and Bob cannot create a Bell pair using only local gates and a classical phone line
- [x] If qubits A and B form a Bell pair, a third qubit C is completely uncorrelated with them
- [ ] Every highly entangled circuit is hard to simulate classically
- [x] Bounded entanglement across every cut implies efficient classical simulation of a pure-state computation
- [ ] Measuring one qubit of a Bell pair instantly sends a usable message to the other side
> LOCC cannot increase entanglement; monogamy forces C to be in a product with a maximally entangled pair; Clifford circuits are a counterexample to "entangled means hard". Measurements on one side change only the *conditional* state on the other; without the classical result, Bob's statistics don't change (no-signalling, Module 10).
:::

:::exercise GHZ and W states for any number of qubits
Write `ghz(n)` and `w_state(n)` returning the normalised state vectors $\tfrac1{\sqrt2}(\ket{0\cdots0}+\ket{1\cdots1})$ and $\tfrac{1}{\sqrt n}\sum_k\ket{0\cdots1_k\cdots0}$ (one 1 at position $k$).

```python starter
import numpy as np

def ghz(n):
    return np.zeros(2 ** n)

def w_state(n):
    return np.zeros(2 ** n)
```

```python solution
import numpy as np

def ghz(n):
    v = np.zeros(2 ** n, dtype=complex)
    v[0] = v[-1] = 1 / np.sqrt(2)
    return v

def w_state(n):
    v = np.zeros(2 ** n, dtype=complex)
    for k in range(n):
        v[1 << (n - 1 - k)] = 1 / np.sqrt(n)
    return v
```

```python tests
import numpy as np
from qc import ket, Circuit, partial_trace, purity
check_close(ghz(3), (ket("000") + ket("111")) / np.sqrt(2), "ghz(3)")
check_close(w_state(3), (ket("001") + ket("010") + ket("100")) / np.sqrt(3), "w_state(3)")
check_close(ghz(5), Circuit(5).h(0).cx(0, 1).cx(1, 2).cx(2, 3).cx(3, 4).state(), "ghz(5) matches the CNOT-chain circuit")
check(all(abs(np.linalg.norm(f(n)) - 1) < 1e-12 for f in (ghz, w_state) for n in (2, 4, 7)), "both are normalised for n = 2, 4, 7")
check_close(purity(partial_trace(w_state(4), keep=[0])), 1 - 2 * 3 / 16, "a qubit of W_4: purity 1 - 2(n-1)/n^2 = 5/8")
```

**Line by line.**

- GHZ has amplitude $\tfrac1{\sqrt2}$ on the first index ($0\cdots0$) and the last ($1\cdots1 = 2^n-1$); `v[-1]` is the last entry.
- The W state's $k$-th term has a single 1 at qubit $k$, which is index bit $n-1-k$, so its index is `1 << (n - 1 - k)`. The positions don't need to be in any order; what matters is that all $n$ of them appear with equal weight.
- For the reduced purity test: a qubit of $W_n$ is in $\ket1$ with probability $p = 1/n$ and is diagonal, so its purity is $(1-p)^2 + p^2 = 1 - 2(n-1)/n^2$.
:::

## 7.7 Which entangled state can become which? Majorisation

Alice and Bob share $\ket\psi$, and would rather have $\ket\phi$. They may do anything in their own laboratories and talk on the phone (LOCC). When is it possible with certainty? Michael Nielsen found a surprisingly simple answer in 1999, and it depends only on the squared Schmidt coefficients.

Sort them from large to small, $\lambda_1\ge\lambda_2\ge\dots$ for $\psi$ and $\mu_1\ge\mu_2\ge\dots$ for $\phi$. Then

$$\ket\psi\to\ket\phi\ \text{is possible}\iff \lambda_1+\dots+\lambda_k\ \le\ \mu_1+\dots+\mu_k\quad\text{for every }k .$$

One says that $\mu$ **majorises** $\lambda$. In words: the coefficients may become *more unequal*, never more equal. Equal coefficients mean maximal entanglement, so a Bell pair can be turned into any two-qubit state, and never the other way round.

With more than two levels something new happens: there are pairs of states where **neither** can be turned into the other. So entanglement isn't a single number. The entropy is the right measure only for many copies at once.

:::quiz single
Squared Schmidt coefficients $\lambda = (0.5, 0.25, 0.25)$ and $\mu = (0.4, 0.4, 0.2)$. Which transformation is possible with certainty?
- [ ] $\lambda\to\mu$
- [ ] $\mu\to\lambda$
- [ ] Both
- [x] Neither
> The partial sums are 0.5, 0.75, 1 and 0.4, 0.8, 1. The first is larger for $\lambda$, the second for $\mu$.
:::

:::exercise Can it be done?
Write `convertible(psi, phi, dA, dB)`: True if $\ket\psi$ can be turned into $\ket\phi$ by LOCC with certainty. Both are vectors on a system of dimension $d_A\cdot d_B$. Allow a tolerance of $10^{-9}$.

```python starter
import numpy as np

def convertible(psi, phi, dA, dB):
    ent = lambda v: -sum(p * np.log2(p) for p in np.linalg.svd(v.reshape(dA, dB))[1] ** 2 if p > 1e-12)
    return bool(ent(psi) >= ent(phi) - 1e-9)
```

```python solution
import numpy as np

def convertible(psi, phi, dA, dB):
    def sums(v):
        p = np.linalg.svd(np.asarray(v).reshape(dA, dB), compute_uv=False) ** 2
        return np.cumsum(np.sort(p)[::-1])
    return bool(np.all(sums(psi) <= sums(phi) + 1e-9))
```

```python tests
import numpy as np
from qc import bell, ket
def st(*p):
    return np.diag(np.sqrt(np.array(p))).reshape(-1)
check(convertible(bell(0), ket("00"), 2, 2), "a Bell pair can become a product state")
check(not convertible(ket("00"), bell(0), 2, 2), "but not the other way round")
check(convertible(bell(0), st(0.9, 0.1), 2, 2), "a Bell pair can become any two-qubit state")
a, b = st(0.5, 0.25, 0.25), st(0.4, 0.4, 0.2)
check(not convertible(a, b, 3, 3) and not convertible(b, a, 3, 3), "an incomparable pair")
check(convertible(st(0.4, 0.3, 0.3), a, 3, 3), "a comparable pair")
```

**Line by line.** The SVD of the coefficient matrix gives the Schmidt coefficients, and squaring gives probabilities. `cumsum` of the sorted list makes the partial sums. The starter compares entropies, which is right for many copies but wrong for one: it claims that the incomparable pair can be converted.
:::

## This module on one page

- Entangled: the state can't be written as $\ket a\otimes\ket b$.
- H and CNOT make a Bell pair.
- Each half of a Bell pair alone looks completely random.
- The Schmidt decomposition shows how entangled two parts are. The entropy measures it in ebits.
- GHZ is all-or-nothing and fragile, W is robust.

**Common mistakes**

| Mistake | Better |
|---|---|
| "Measuring here sends a signal there" | the far side sees the same statistics |
| "Correlated, so entangled" | classical correlation exists as well |
| "Entanglement is shared by three as strongly as by two" | monogamy limits it |

## Challenge questions

**1.** Show that $(U\otimes\bar U)\ket{\Phi^+} = \ket{\Phi^+}$ for every unitary $U$, using $\ket{\Phi^+} = \tfrac1{\sqrt2}\sum_i\ket i\ket i$ and the "transpose trick" $(A\otimes I)\ket{\Phi^+} = (I\otimes A^T)\ket{\Phi^+}$.

:::answer Answer
Transpose trick: $(A\otimes I)\sum_i\ket{ii} = \sum_{ij}A_{ji}\ket{j}\ket{i} = \sum_{ij}\ket j(A^T)_{ij}\ket i = (I\otimes A^T)\sum_j\ket{jj}$. Then $(U\otimes\bar U)\ket{\Phi^+} = (I\otimes\bar U)(U\otimes I)\ket{\Phi^+} = (I\otimes \bar U U^T)\ket{\Phi^+} = (I\otimes\overline{UU^\dagger})\ket{\Phi^+} = \ket{\Phi^+}$. The transpose trick is the algebra behind teleportation and gate teleportation (Module 10), and behind the Choi–Jamiołkowski isomorphism (Module 22).
:::

**2.** Prove that a state with Schmidt coefficients $\lambda_k$ can be transformed by LOCC into a maximally entangled pair of qubits with certainty only if $\lambda_1^2\le\tfrac12$ (for two qubits), and explain the role of majorization.

:::answer Answer
Nielsen's theorem (1999): $\ket\psi\to\ket\phi$ by LOCC with certainty iff the vector of squared Schmidt coefficients of $\psi$ is **majorized** by that of $\phi$, i.e. $\lambda^{\psi\,2}\prec\lambda^{\phi\,2}$: the partial sums of the sorted coefficients of $\psi$ are at most those of $\phi$. For a target Bell pair, $(\tfrac12,\tfrac12)$ is majorized by every distribution, so the condition $\lambda^{\psi2}\prec(\tfrac12,\tfrac12)$ requires $\lambda_1^2\le\tfrac12$, which means $\psi$ is already maximally entangled. A less entangled pair cannot be deterministically concentrated into a Bell pair. It can be with some probability (Vidal 1999: optimal probability $2(1-\lambda_1^2)$), or asymptotically with many copies at rate $S(\rho_A)$ (entanglement concentration).
:::

**3.** Compute the entanglement entropy of the cluster state on a line of 4 qubits ($H^{\otimes4}$, then CZ on neighbouring pairs) across the middle cut.

:::answer Answer
1 ebit. Each CZ creates at most one ebit across a cut, and only the CZ between qubits 1 and 2 crosses the middle. A direct calculation (or the entanglement-entropy exercise) confirms that the state has Schmidt rank 2 across $\{0,1\}|\{2,3\}$ with equal coefficients. One-dimensional cluster states have exactly 1 ebit across every cut, the property that lets matrix product states describe them exactly with bond dimension 2 (Module 33).
:::

## Plan your project: an entanglement analyser

**What to build.**

1. **The Page curve.** For random states of $n = 12$ qubits (complex Gaussian vectors, normalised), compute the entanglement entropy of the first $k$ qubits for $k = 0,\dots,12$, averaged over 20 samples, and compare with Page's formula $S\approx k - \tfrac{2^{2k-n}}{2\ln2}$ for $k\le n/2$. Random states are almost maximally entangled.
2. **Mixed-state entanglement of two qubits**: Wootters' concurrence $C(\rho) = \max(0,\mu_1-\mu_2-\mu_3-\mu_4)$, where the $\mu_i$ are the decreasing square roots of the eigenvalues of $\rho\tilde\rho$ and $\tilde\rho = (Y\otimes Y)\bar\rho(Y\otimes Y)$. Check that it equals $2|c_{00}c_{11}-c_{01}c_{10}|$ on pure states.
3. **Monogamy.** For GHZ, W and random three-qubit states compute $C_{AB}^2$, $C_{AC}^2$ and $\tau_{A(BC)} = 4\det\rho_A$, verify CKW, $C_{AB}^2+C_{AC}^2\le\tau_{A(BC)}$, and report the **three-tangle** $\tau_3 = \tau_{A(BC)} - C_{AB}^2 - C_{AC}^2$.
4. **Robustness.** For GHZ and W on $n = 3..8$ qubits, trace out one qubit and compute the concurrence of a remaining pair.

**Plan before you code.** Which function from `qc` gives you reduced density matrices? Why does $\rho\tilde\rho$ have real non-negative eigenvalues? What do you expect $\tau_3$ to be for GHZ and for W?

**Milestones.** (1) The Page curve and plot. (2) Wootters' formula with the pure-state check. (3) The monogamy table. (4) The robustness table.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import matplotlib.pyplot as plt
from qc import Y, kron, partial_trace

YY = kron(Y, Y)


def entropy_cut(psi, k):
    if k == 0 or 2 ** k == psi.size:
        return 0.0
    p = np.linalg.svd(psi.reshape(2 ** k, -1), compute_uv=False) ** 2
    p = p[p > 1e-15]
    return float(-np.sum(p * np.log2(p)))


def wootters(rho):
    rt = YY @ rho.conj() @ YY
    ev = np.linalg.eigvals(rho @ rt)
    mu = np.sort(np.sqrt(np.abs(ev.real)))[::-1]
    return max(0.0, mu[0] - mu[1] - mu[2] - mu[3])


def ghz(n):
    v = np.zeros(2 ** n, complex); v[0] = v[-1] = 2 ** -0.5; return v


def w_state(n):
    v = np.zeros(2 ** n, complex)
    for k in range(n):
        v[1 << k] = n ** -0.5
    return v


# 1. Page curve
rng = np.random.default_rng(0)
n = 12
ks = np.arange(n + 1)
avg = np.zeros(n + 1)
for _ in range(20):
    psi = rng.normal(size=2 ** n) + 1j * rng.normal(size=2 ** n)
    psi /= np.linalg.norm(psi)
    avg += [entropy_cut(psi, k) for k in ks]
avg /= 20
page = [min(k, n - k) - 2.0 ** (2 * min(k, n - k) - n) / (2 * np.log(2)) for k in ks]
print("k  measured  Page")
for k in ks:
    print(f"{k:2d}  {avg[k]:7.4f}  {page[k]:7.4f}")
plt.plot(ks, avg, "o-", label="random states (average of 20)")
plt.plot(ks, page, "--", label="Page's formula")
plt.plot(ks, np.minimum(ks, n - ks), ":", label="maximum min(k, n-k)")
plt.xlabel("qubits in subsystem A"); plt.ylabel("entanglement entropy (bits)"); plt.legend(); plt.title("The Page curve, n = 12")
plt.show()

# 2. Wootters on pure states
for _ in range(100):
    c = rng.normal(size=4) + 1j * rng.normal(size=4); c /= np.linalg.norm(c)
    assert np.isclose(wootters(np.outer(c, c.conj())), 2 * abs(c[0] * c[3] - c[1] * c[2]), atol=1e-7)
print("Wootters' concurrence equals 2|c00 c11 - c01 c10| on 100 random pure states")

# 3. monogamy (CKW) and the three-tangle
def three_qubit_report(name, psi):
    rho = np.outer(psi, psi.conj())
    CAB = wootters(partial_trace(rho, keep=[0, 1]))
    CAC = wootters(partial_trace(rho, keep=[0, 2]))
    tau = 4 * np.real(np.linalg.det(partial_trace(rho, keep=[0])))
    print(f"{name:8s} C_AB^2 = {CAB**2:.4f}  C_AC^2 = {CAC**2:.4f}  tau_A(BC) = {tau:.4f}  "
          f"three-tangle = {tau - CAB**2 - CAC**2:.4f}  CKW holds: {CAB**2 + CAC**2 <= tau + 1e-9}")

three_qubit_report("GHZ", ghz(3))
three_qubit_report("W", w_state(3))
for i in range(3):
    r = rng.normal(size=8) + 1j * rng.normal(size=8)
    three_qubit_report(f"random{i}", r / np.linalg.norm(r))

# 4. robustness to losing one qubit
print("n   C(pair) after losing one qubit: GHZ   W")
for n in range(3, 9):
    out = []
    for psi in (ghz(n), w_state(n)):
        out.append(wootters(partial_trace(np.outer(psi, psi.conj()), keep=[0, 1])))
    print(f"{n}   {out[0]:.4f}   {out[1]:.4f}   (2/n = {2 / n:.4f})")
```

**`entropy_cut`.** Reshape and SVD, as in the exercise. The squared singular values are the eigenvalues of $\rho_A$.

**The Page curve.** Random states sit within a fraction of a bit of the maximum $\min(k,n-k)$. Page's correction, $2^{2k-n}/(2\ln 2)$, is largest in the middle ($\approx 0.72$ bits at $k = 6$), and the measured averages match it to about $10^{-3}$. The lesson is that **typical** states are maximally entangled. That is why random states are useless as resources for classical simulation, and why a quantum computer's interesting states are special, low-entanglement corners of Hilbert space.

**`wootters`.** $\tilde\rho = (Y\otimes Y)\bar\rho(Y\otimes Y)$ is the "spin-flipped" state. $\rho\tilde\rho$ is similar to the positive matrix $\sqrt\rho\,\tilde\rho\sqrt\rho$, so its eigenvalues are real and non-negative; `np.abs(ev.real)` removes rounding noise. The concurrence subtracts the three smaller square roots from the largest. On pure states it reduces to $2|c_{00}c_{11}-c_{01}c_{10}|$, which the assertion checks.

**`partial_trace`.** `qc.partial_trace(rho, keep=[0, 1])` keeps qubits A and B and traces out C (Module 21 shows how it works).

**Monogamy results.**

- **GHZ**: $C_{AB} = C_{AC} = 0$ but $\tau_{A(BC)} = 1$. All of its entanglement is genuinely three-way: three-tangle 1.
- **W**: $C_{AB}^2 = C_{AC}^2 = \tfrac49$ and $\tau_{A(BC)} = 4\cdot\tfrac23\cdot\tfrac13 = \tfrac89$. CKW is saturated and the three-tangle is 0: all of its entanglement is pairwise.

This is the quantitative version of "GHZ and W are different kinds of entanglement". Random states have both kinds.

**Robustness.** GHZ pairs have zero concurrence for every $n$ after a loss. W pairs keep $C = 2/n$: the entanglement spreads thinner as $n$ grows but survives the loss of particles. Note that the `w_state` here puts the 1s at `1 << k` (qubit $n-1-k$), a different but equivalent ordering of the same symmetric state.
:::

## The research frontier

- **Entanglement in many-body physics.** Ground states of local gapped Hamiltonians obey an **area law** (the entropy grows with the boundary of a region, not its volume), proven in 1D by Hastings (2007). Area laws are why tensor networks work, and their violations at critical points ($\tfrac c3\log\ell$ in 1D conformal field theories) reveal universal data. Measuring entanglement on quantum hardware (via randomised measurements and Rényi entropies) is now routine.
- **Measurement-induced phase transitions.** Random circuits interleaved with measurements show a transition from volume-law to area-law entanglement as the measurement rate increases, a new kind of non-equilibrium phase that exists only in quantum trajectories (Li, Chen and Fisher; Skinner, Ruhman and Nahum, 2018–2019).
- **Multipartite entanglement classification** for four or more qubits has infinitely many SLOCC classes; useful invariants, witnesses and resource theories are still being developed.

**Read next.** Nielsen and Chuang, Section 2.5 and Chapter 12.5. Horodecki, Horodecki, Horodecki and Horodecki, "Quantum entanglement", *Rev. Mod. Phys.* 81 (2009). Page, "Average entropy of a subsystem", *Phys. Rev. Lett.* 71 (1993).

## Five books, one chapter

:::merge
all: Entanglement is a resource that you can create, measure, use up, but not create from a distance.
gentle | classifies entangled states carefully, also for more than two qubits, and separates entanglement from mere correlation.
nc | gives the Schmidt decomposition early and returns in its last chapter with majorisation and distillation (section 7.7 here).
wong | explains monogamy in a short section that is worth reading by itself.
hidary | introduces it on the first pages, together with superposition, as one of the two pillars.
differ: Beginners' texts say "entangled or not". The advanced ones ask "how much, and for what purpose". From three parties on, no single number is enough.
:::

**Further reading on this topic**

:::books
wilde | Chapters 3 and 19 | Entanglement as a resource, with proofs
preskill | Chapters 2 and 4 | Lecture notes, free and deep
:::
