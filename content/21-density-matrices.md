---
title: "Density Matrices and Open Systems"
part: Part IV · Noise, Errors and Fault Tolerance
focus: ★★★ Core
time: 8 h
summary: The language for real quantum devices. Why state vectors aren't enough; density operators and their properties; the Bloch ball; ensemble ambiguity and the unitary freedom in ensembles; partial trace, reduced states and purification; entropy, trace distance and fidelity; quantum state tomography and classical shadows; and entanglement of mixed states (PPT criterion, Werner states, negativity). Project - two-qubit state tomography from simulated measurement counts, with a physical-state projection, fidelity versus shot count, and an honest entanglement test with error bars.
tag: States you don't know completely, and parts of a larger whole.
first: 1,2,3,4
---

So far, every state has been a vector $\ket\psi$. Real devices force a more general description. A qubit prepared by a noisy process is in $\ket0$ "with probability 0.98"; half of an entangled pair has no state vector of its own; a qubit that has leaked information to its environment behaves like a random mixture. **Density matrices** describe all of these with one object, and they are the language of noise (Module 22), error correction (Modules 23–24) and experiments.

:::start
plain: "It's either heads or tails, I just didn't look" is a different situation from a superposition. The density matrix describes both kinds of not knowing with one object, and it's the only correct description of *one half* of an entangled pair.
can: write the density matrix of a mixture
can: take a partial trace
can: measure how close two states are
words: density matrix, mixed state, purity, partial trace, fidelity, trace distance, purification, tomography
:::

## 21.1 Density operators

A system prepared in state $\ket{\psi_k}$ with probability $p_k$ (an **ensemble**) has density operator

$$\rho = \sum_kp_k\ketbra{\psi_k}{\psi_k}.$$

Every prediction follows from $\rho$ alone:

- measurement probabilities: $p(m) = \Tr(\Pi_m\rho)$;
- expectation values: $\expval{A} = \Tr(A\rho)$;
- evolution: $\rho\mapsto U\rho U^\dagger$;
- the post-measurement state: $\rho\mapsto\Pi_m\rho\,\Pi_m/p(m)$.

**Characterisation.** An operator is a valid density matrix if and only if it is Hermitian, positive semidefinite ($\rho\succeq0$) and has $\Tr\rho = 1$. It describes a **pure** state $\ketbra\psi\psi$ if and only if $\Tr\rho^2 = 1$; otherwise it is **mixed**, with **purity** $\Tr\rho^2\ge 1/d$ (equality for the maximally mixed state $I/d$).

:::quiz multi
Which of these are valid density matrices?
- [x] $\begin{pmatrix}1/2 & 1/2\\ 1/2 & 1/2\end{pmatrix}$
- [x] $\begin{pmatrix}3/4 & 0\\ 0 & 1/4\end{pmatrix}$
- [ ] $\begin{pmatrix}1/2 & 1\\ 1 & 1/2\end{pmatrix}$
- [ ] $\begin{pmatrix}1 & 0\\ 0 & 1\end{pmatrix}$
- [x] $\begin{pmatrix}1/2 & -i/2\\ i/2 & 1/2\end{pmatrix}$
> The first is $\ketbra++$ and the last is $\ketbra{-i}{-i}$, both pure. The second is a mixture. The third has eigenvalues $\tfrac32$ and $-\tfrac12$: not positive. The fourth has trace 2. For a $2\times2$ Hermitian matrix with trace 1, positivity is equivalent to $|\rho_{01}|^2\le\rho_{00}\rho_{11}$.
:::

## 21.2 The Bloch ball

Every single-qubit density matrix can be written

$$\rho = \frac12\big(I + r_xX + r_yY + r_zZ\big),\qquad \vec r = \big(\Tr\rho X,\ \Tr\rho Y,\ \Tr\rho Z\big),\qquad |\vec r|\le1.$$

Pure states lie on the sphere ($|\vec r| = 1$), mixed states inside it, and $I/2$ at the centre. The eigenvalues are $\frac{1\pm|\vec r|}{2}$, so the purity is $\frac{1+|\vec r|^2}{2}$. Unitaries rotate the ball; noise shrinks and shifts it (Module 22).

:::widget mixed
:::

**Ensemble ambiguity.** In mode 1, move the two pure states while keeping their mixture fixed: completely different ensembles produce the same $\rho$, and no experiment can tell them apart. The general statement (Schrödinger 1936; Hughston, Jozsa and Wootters 1993): $\{\sqrt{p_i}\ket{\psi_i}\}$ and $\{\sqrt{q_j}\ket{\phi_j}\}$ give the same $\rho$ if and only if $\sqrt{p_i}\ket{\psi_i} = \sum_ju_{ij}\sqrt{q_j}\ket{\phi_j}$ for a unitary matrix $u$ (padding the shorter list with zeros).

:::exercise Bloch vectors and density matrices
Write `rho_from_bloch(r)` and `bloch_from_rho(rho)` for one qubit, and `is_density_matrix(rho, tol=1e-9)` that checks Hermiticity, trace 1 and positivity for any dimension.

```python starter
import numpy as np

def rho_from_bloch(r):
    return np.eye(2) / 2

def bloch_from_rho(rho):
    return np.zeros(3)

def is_density_matrix(rho, tol=1e-9):
    return True
```

```python solution
import numpy as np
X = np.array([[0, 1], [1, 0]], dtype=complex)
Y = np.array([[0, -1j], [1j, 0]])
Z = np.diag([1.0, -1.0]).astype(complex)

def rho_from_bloch(r):
    return (np.eye(2) + r[0] * X + r[1] * Y + r[2] * Z) / 2

def bloch_from_rho(rho):
    return np.real([np.trace(rho @ P) for P in (X, Y, Z)])

def is_density_matrix(rho, tol=1e-9):
    rho = np.asarray(rho, dtype=complex)
    if not np.allclose(rho, rho.conj().T, atol=tol):
        return False
    if abs(np.trace(rho) - 1) > tol:
        return False
    return np.linalg.eigvalsh(rho).min() >= -tol
```

```python tests
import numpy as np
r = np.array([0.3, -0.4, 0.5])
check_close(bloch_from_rho(rho_from_bloch(r)), r, "round trip")
check_close(rho_from_bloch([0, 0, 1]), np.diag([1, 0]), "north pole is |0><0|")
check(is_density_matrix(rho_from_bloch(r)), "inside the ball: valid")
check(not is_density_matrix(rho_from_bloch([0.8, 0.8, 0])), "outside the ball (|r| > 1): not positive")
check(not is_density_matrix(np.eye(2)), "trace 2: invalid")
check(not is_density_matrix(np.array([[0.5, 1], [0, 0.5]])), "not Hermitian: invalid")
check(is_density_matrix(np.eye(8) / 8), "maximally mixed 3-qubit state is valid")
```

**Line by line.** The Pauli matrices together with $I$ form an orthogonal basis of $2\times2$ matrices, with $\Tr(P_iP_j) = 2\delta_{ij}$, which gives both directions of the conversion. `is_density_matrix` checks the three defining properties; `eigvalsh` assumes a Hermitian input, so Hermiticity is checked first. A Bloch vector longer than 1 gives eigenvalue $\frac{1-|\vec r|}{2} < 0$.
:::

## 21.3 Subsystems: the partial trace

For a state $\rho_{AB}$ of two systems, everything measurable on $A$ alone is captured by the **reduced density matrix**

$$\rho_A = \Tr_B\,\rho_{AB} = \sum_j(I_A\otimes\bra j_B)\,\rho_{AB}\,(I_A\otimes\ket j_B),$$

because $\Tr(\rho_{AB}(M_A\otimes I_B)) = \Tr(\rho_AM_A)$ for every observable $M_A$. For the Bell state $\frac{1}{\sqrt2}(\ket{00}+\ket{11})$, $\rho_A = I/2$: a maximally entangled pure state has maximally mixed parts. Mode 2 of the widget shows the general case: for a pure $\ket\psi_{AB}$ with Schmidt coefficients $\sqrt{\lambda_k}$ (Module 07), both reduced states have eigenvalues $\lambda_k$, and the **entanglement entropy** is

$$S(\rho_A) = -\Tr\rho_A\log_2\rho_A = -\sum_k\lambda_k\log_2\lambda_k = S(\rho_B).$$

**Purification.** Conversely, every mixed state $\rho_A = \sum_k\lambda_k\ketbra{k}{k}$ is the reduced state of a pure state on a larger system: $\ket\psi_{AR} = \sum_k\sqrt{\lambda_k}\ket k_A\ket k_R$. "Mixedness" can always be understood as entanglement with something you don't have, which is the **church of the larger Hilbert space**.

:::challenge Purify a mixed qubit
target: state:[[0.8660254037844386,0],[0,0],[0,0],[0.5,0]]
gates: ry,cx,h,x
max: 2
n: 2

Prepare a two-qubit pure state whose qubit 0 has the reduced state $\rho = \mathrm{diag}(\tfrac34,\tfrac14)$: specifically $\frac{\sqrt3}{2}\ket{00} + \frac12\ket{11}$. Angles can be typed as expressions, such as `pi/3`.

```qasm solution
ry(pi/3) q[0];
cx q[0],q[1];
```
$R_y(\theta)\ket0 = \cos\frac\theta2\ket0 + \sin\frac\theta2\ket1$, and $\cos\frac\theta2 = \frac{\sqrt3}{2}$ gives $\theta = \pi/3$. The CNOT copies the basis label into qubit 1, giving the Schmidt form $\sum_k\sqrt{\lambda_k}\ket k\ket k$ with $\lambda = (\tfrac34,\tfrac14)$. Tracing out qubit 1 removes the coherences between $\ket{00}$ and $\ket{11}$ and leaves $\mathrm{diag}(\tfrac34,\tfrac14)$.
:::

:::exercise Partial trace for any number of qubits
Write `ptrace(rho, keep, n)` returning the reduced density matrix of the qubits in the list `keep` (in increasing order) of an $n$-qubit density matrix, with qubit 0 the most significant. Use `reshape` to $2\times\cdots\times2$ with $2n$ indices and `np.einsum` or `np.trace` to contract the traced-out pairs.

```python starter
import numpy as np

def ptrace(rho, keep, n):
    return rho
```

```python solution
import numpy as np

def ptrace(rho, keep, n):
    t = np.asarray(rho).reshape([2] * (2 * n))      # indices: row q0..q(n-1), then column q0..q(n-1)
    drop = [q for q in range(n) if q not in keep]
    for k, q in enumerate(sorted(drop, reverse=True)):
        m = n - k                                    # current number of qubits in t
        t = np.trace(t, axis1=q, axis2=q + m)        # contract row index q with column index q
    d = 2 ** len(keep)
    return t.reshape(d, d)
```

```python tests
import numpy as np
from qc import partial_trace, ket
bell = (ket("00") + ket("11")) / np.sqrt(2)
check_close(ptrace(np.outer(bell, bell.conj()), [0], 2), np.eye(2) / 2, "Bell state: maximally mixed half")
rng = np.random.default_rng(2)
psi = rng.normal(size=16) + 1j * rng.normal(size=16); psi /= np.linalg.norm(psi)
rho = np.outer(psi, psi.conj())
for keep in ([0], [1, 3], [0, 2, 3], [2]):
    check_close(ptrace(rho, keep, 4), partial_trace(rho, keep), f"keep {keep} agrees with qc.partial_trace")
check(np.isclose(np.trace(ptrace(rho, [1, 2], 4)), 1), "trace 1")
```

**Line by line.** After reshaping, axis $q$ is qubit $q$'s row index and axis $q + n$ its column index. Tracing out qubit $q$ contracts these two axes. We trace qubits out from the highest index down, so the positions of the lower qubits don't shift; after removing $k$ qubits, the tensor has $m = n - k$ qubits and the column index of qubit $q$ sits at $q + m$. The remaining axes are already in the order (kept rows, kept columns).
:::

## 21.4 Distances between states

- **Trace distance** $T(\rho,\sigma) = \frac12\norm{\rho-\sigma}_1$ (half the sum of the absolute eigenvalues of $\rho - \sigma$). It is the maximum, over all measurements, of the difference in outcome probabilities, so the best probability of telling $\rho$ from $\sigma$ in one shot is $\frac12(1 + T)$ (Helstrom, Module 05). For qubits, $T = \frac12|\vec r - \vec s|$.
- **Fidelity** $F(\rho,\sigma) = \big(\Tr\sqrt{\sqrt\rho\,\sigma\sqrt\rho}\big)^2$, which reduces to $\bra\psi\sigma\ket\psi$ when $\rho = \ketbra\psi\psi$. Uhlmann's theorem: $F$ is the maximum overlap $|\braket{\psi_\rho}{\psi_\sigma}|^2$ over purifications.
- They are related by the **Fuchs–van de Graaf inequalities**: $1-\sqrt F\le T\le\sqrt{1-F}$.
- Both are **contractive**: no quantum operation (Module 22) increases the trace distance or decreases the fidelity. Information can only be lost.

:::quiz single
Two qubit states have Bloch vectors $(0,0,0.6)$ and $(0,0,-0.6)$. What is the best single-shot probability of identifying which one you were given?
- [ ] 0.6
- [x] 0.8
- [ ] 0.9
- [ ] 1.0
> $T = \frac12|\vec r-\vec s| = \frac12\cdot1.2 = 0.6$, so the Helstrom probability is $\frac12(1 + 0.6) = 0.8$, achieved by measuring $Z$.
:::

## 21.5 Learning a state: tomography

A density matrix on $n$ qubits has $4^n - 1$ real parameters, all of the form $\Tr(\rho P)$ for Pauli strings $P$:

$$\rho = \frac{1}{2^n}\sum_{P\in\{I,X,Y,Z\}^{\otimes n}}\Tr(\rho P)\,P.$$

**Linear-inversion tomography** estimates each $\Tr(\rho P)$ from measurement counts in the $3^n$ local Pauli bases, and assembles $\hat\rho$. With finite shots $\hat\rho$ can have small negative eigenvalues, so it is projected back to the nearest physical state (maximum-likelihood estimation, or the fast eigenvalue projection of Smolin, Gambetta and Smith 2012). The cost grows exponentially, which is unavoidable for learning *all* of $\rho$.

**Classical shadows** (Huang, Kueng and Preskill, *Nature Physics* 16, 1050, 2020) avoid this when you only need many *properties*: measure each copy in a random Pauli basis, store the outcomes, and estimate $M$ observables of locality $k$ from $O(3^k\log M/\epsilon^2)$ copies, independent of $n$.

## 21.6 Entanglement of mixed states

A mixed state is **separable** if it is a mixture of product states, $\rho_{AB} = \sum_kp_k\,\rho_A^{(k)}\otimes\rho_B^{(k)}$, and **entangled** otherwise. For mixed states, $S(\rho_A)$ is no longer an entanglement measure: $\rho_A$ can be mixed for classical reasons.

**PPT criterion** (Peres 1996; Horodecki 1996). Take the **partial transpose** $\rho^{T_B}$ (transpose only $B$'s indices). For separable states, $\rho^{T_B}$ is still positive. So a negative eigenvalue of $\rho^{T_B}$ proves entanglement. For two qubits, and for a qubit with a qutrit, the converse also holds. The **negativity** $\mathcal N(\rho) = \sum_{\lambda<0}|\lambda(\rho^{T_B})|$ quantifies it.

**Werner states** mix a Bell state with white noise: $\rho_p = p\,\ketbra{\Phi^+}{\Phi^+} + (1-p)\,I/4$. The partial transpose has smallest eigenvalue $\frac{1-3p}{4}$, so $\rho_p$ is entangled exactly when $p > \frac13$. Werner states with $\frac13 < p\le\frac{1}{\sqrt2}$ are entangled but violate no CHSH inequality (Module 11): entanglement and nonlocality differ.

:::quiz multi
Which statements are true?
- [x] A separable state never has a negative partial transpose
- [x] The Werner state with $p = 0.5$ is entangled
- [ ] Every entangled two-qubit state violates the CHSH inequality
- [ ] If $\rho_A$ is mixed, $\rho_{AB}$ must be entangled
- [x] For pure states $\ket\psi_{AB}$, $S(\rho_A) > 0$ if and only if the state is entangled
> A mixed $\rho_A$ can come from a classically correlated mixture such as $\frac12(\ketbra{00}{00}+\ketbra{11}{11})$, which is separable. Only for pure global states does mixedness of the parts signal entanglement.
:::

## 21.7 Purification: every mixture is half of a pure state

The partial trace of an entangled pure state is a mixed state. The reverse is true as well: **every** mixed state $\rho_A$ is the reduced state of some pure state on a larger system. Take the eigenvalues and eigenvectors, $\rho_A = \sum_kp_k\ketbra kk$, and write

$$\ket\Psi = \sum_k\sqrt{p_k}\,\ket{k}_A\ket{k}_B .$$

Tracing out $B$ gives back $\rho_A$. So you may always imagine that a mixture comes from entanglement with something you don't see. This is called the "church of the larger Hilbert space".

**The freedom that remains.** All purifications of the same $\rho_A$ on the same space differ only by a unitary on $B$. Three consequences you already know from other modules:

- **Bit commitment is impossible** (Module 12): if Bob's $\rho$ is the same for both values, Alice can switch between them by a unitary on her side.
- **Steering:** by choosing her measurement, Alice decides *which* ensemble Bob's state is a mixture of, but she can't change his $\rho$.
- **Uhlmann's theorem:** the fidelity of two mixed states is the largest overlap that any of their purifications can have. So a fidelity between mixtures has a clear meaning.

```python
import numpy as np
from qc import partial_trace, density, purity

rho = np.array([[0.7, 0.2], [0.2, 0.3]])
p, v = np.linalg.eigh(rho)
Psi = sum(np.sqrt(p[k]) * np.kron(v[:, k], np.eye(2)[k]) for k in range(2))
print("reduced state:\n", np.round(partial_trace(density(Psi), keep=[0]).real, 6))
print("purity of the whole:", round(purity(density(Psi)), 6), "  of the part:", round(purity(rho), 6))
```

:::quiz single
How many qubits must system $B$ have at least to purify a mixed state of 3 qubits with rank 2?
- [x] 1
- [ ] 2
- [ ] 3
- [ ] 6
> $B$ needs as many levels as there are non-zero eigenvalues. Two levels fit into one qubit.
:::

:::exercise Purify, and check Uhlmann
Write `purify(rho)` for a $d\times d$ density matrix, returning a pure state on $d\cdot d$ dimensions with $\mathrm{Tr}_B = \rho$. Then `best_overlap(rho, sigma)`: the maximum over unitaries on $B$ of $|\bra{\Psi_\rho}I\otimes U\ket{\Psi_\sigma}|^2$, *without* a search.
:::hint Hint
As a matrix (rows A, columns B), $\ket{\Psi_\rho}$ is $M_\rho$ with $M_\rho M_\rho^\dagger = \rho$. The overlap is $|\mathrm{Tr}(M_\rho^\dagger M_\sigma U^T)|$, whose maximum over $U$ is the sum of the singular values of $M_\rho^\dagger M_\sigma$.
:::

```python starter
import numpy as np

def purify(rho):
    return np.eye(len(rho)).reshape(-1) / np.sqrt(len(rho))

def best_overlap(rho, sigma):
    return abs(np.vdot(purify(rho), purify(sigma))) ** 2
```

```python solution
import numpy as np

def purify(rho):
    p, v = np.linalg.eigh(rho)
    return (v * np.sqrt(np.clip(p, 0, None))).reshape(-1)

def best_overlap(rho, sigma):
    d = len(rho)
    A, B = purify(rho).reshape(d, d), purify(sigma).reshape(d, d)
    return np.linalg.svd(A.conj().T @ B, compute_uv=False).sum() ** 2
```

```python tests
import numpy as np
from qc import fidelity
rng = np.random.default_rng(4)
def rand(d):
    g = rng.normal(size=(d, d)) + 1j * rng.normal(size=(d, d)); r = g @ g.conj().T; return r / np.trace(r)
r, s = rand(3), rand(3)
m = purify(r).reshape(3, 3)
check_close(m @ m.conj().T, r, "tracing out B gives rho back")
check_close(np.linalg.norm(purify(r)), 1, "the purification is normalised")
a, b = rand(2), rand(2)
f = fidelity(a, b)
check(min(abs(best_overlap(a, b) - f), abs(best_overlap(a, b) - f ** 2)) < 1e-6, "equals the fidelity of the mixed states (Uhlmann)")
check_close(best_overlap(r, r), 1, "a state with itself")
```

**Line by line.** `v * np.sqrt(p)` multiplies column $k$ by $\sqrt{p_k}$: the coefficient matrix of $\sum_k\sqrt{p_k}\ket k\ket k$. The sum of the singular values is the "nuclear norm", and the best $U$ is the unitary part of the polar decomposition from Module 2. The test accepts both conventions of the fidelity, with and without the square.
:::

## This module on one page

- $\rho = \sum_ip_i\ketbra{\psi_i}{\psi_i}$, with trace 1 and no negative eigenvalues.
- Different mixtures can have the same $\rho$, and then no experiment can tell them apart.
- Pure: $\Tr\rho^2 = 1$. Mixed: smaller.
- The partial trace describes a part. Half of a Bell pair is $I/2$.
- Trace distance: how well can two states be distinguished? Fidelity: how similar are they?

**Common mistakes**

| Mistake | Better |
|---|---|
| $\tfrac12(\ketbra00+\ketbra11)$ is the same as $\ket+$ | the off-diagonal entries are missing |
| The fidelity with or without the square | state your convention |
| Averaging state vectors | average density matrices |

## Challenge questions

**1.** Show that $\Tr\rho^2\le1$ with equality only for pure states, and that $\Tr\rho^2\ge1/d$.

:::answer Answer
With eigenvalues $\lambda_k\ge0$ and $\sum_k\lambda_k = 1$: $\Tr\rho^2 = \sum_k\lambda_k^2\le(\max_k\lambda_k)\sum_k\lambda_k\le1$, with equality only if one $\lambda_k = 1$ (a pure state). By Cauchy–Schwarz, $1 = \big(\sum_k\lambda_k\big)^2\le d\sum_k\lambda_k^2$, so $\Tr\rho^2\ge1/d$, with equality only when all $\lambda_k = 1/d$.
:::

**2.** Alice and Bob share a Bell state. Alice measures in the $Z$ basis but doesn't tell Bob the result. Show that Bob's state is $I/2$ both before and after her measurement, and explain why this means Alice can't signal.

:::answer Answer
Before: $\rho_B = \Tr_A\ketbra{\Phi^+}{\Phi^+} = I/2$. After a $Z$ measurement with unknown outcome, the joint state is $\frac12(\ketbra{00}{00} + \ketbra{11}{11})$, whose reduced state on $B$ is again $\frac12(\ketbra00+\ketbra11) = I/2$. The same holds for any measurement Alice makes, because $\sum_m\Tr_A\big((\Pi_m\otimes I)\rho_{AB}\big) = \Tr_A\rho_{AB}$ (no-signalling). Bob's statistics never depend on Alice's choice of measurement, so entanglement can't send messages; only the classical bits of teleportation can (Module 10).
:::

**3.** Find the partial transpose of the Werner state $\rho_p$ and its eigenvalues.

:::answer Answer
$\ketbra{\Phi^+}{\Phi^+} = \frac12(\ketbra{00}{00} + \ketbra{00}{11} + \ketbra{11}{00} + \ketbra{11}{11})$. The partial transpose on $B$ swaps $B$'s ket and bra labels: $\ketbra{00}{11}\mapsto\ketbra{01}{10}$ and $\ketbra{11}{00}\mapsto\ketbra{10}{01}$. So $\ketbra{\Phi^+}{\Phi^+}^{T_B} = \frac12\,\mathrm{SWAP}$, with eigenvalues $+\frac12$ (three times, the symmetric subspace) and $-\frac12$ (once, the singlet). Then $\rho_p^{T_B} = \frac p2\,\mathrm{SWAP} + \frac{1-p}{4}I$ has eigenvalues $\frac{1+p}{4}$ (three times) and $\frac{1-3p}{4}$. That is negative exactly when $p > \frac13$.
:::

## Plan your project: tomography and an honest entanglement test

You will reconstruct two-qubit Werner states from simulated measurement counts, as an experimental group does, and decide whether they are entangled, with error bars.

**What to build.**

1. `werner(p)` and a measurement simulator: for a setting such as `("X","Y")`, rotate each qubit so that the chosen Pauli becomes $Z$ ($H$ for $X$, $HS^\dagger$ for $Y$), and sample the four outcome counts with `rng.multinomial`.
2. `linear_inversion(counts)`: estimate all 16 expectation values $\expval{P_a\otimes P_b}$ from the 9 settings (for $I$ factors, ignore that qubit's outcome) and assemble $\hat\rho$.
3. `physical(rho)`: the Smolin–Gambetta–Smith projection: sort the eigenvalues, zero the negative ones from the bottom up while spreading their weight over the rest, and rebuild $\hat\rho$.
4. Fidelity with the true state and negativity of the estimate, averaged over 50 repetitions, for $p = 0.9, 0.5, 0.3$ and 100, 1000 and 10 000 shots per setting.

**Plan before you code.** Which expectation values can you estimate from more than one setting? Why does a separable state sometimes come out with a positive negativity? How would you turn the negativity into a statistically sound entanglement claim?

**Milestones.** (1) Counts. (2) Linear inversion that is exact in the infinite-shot limit. (3) Physical projection. (4) The table and the false-positive rate.

:::answer Full solution with line-by-line explanation
```python
import numpy as np, itertools
from scipy.linalg import sqrtm

P = {"I": np.eye(2), "X": np.array([[0, 1], [1, 0]], complex),
     "Y": np.array([[0, -1j], [1j, 0]]), "Z": np.diag([1.0, -1]).astype(complex)}
ROT = {"Z": np.eye(2), "X": np.array([[1, 1], [1, -1]]) / np.sqrt(2),
       "Y": np.array([[1, -1j], [1, 1j]]) / np.sqrt(2)}           # H, and H S^dagger


def werner(p):
    bell = np.array([1, 0, 0, 1]) / np.sqrt(2)
    return p * np.outer(bell, bell) + (1 - p) * np.eye(4) / 4


def measure_counts(rho, setting, shots, rng):
    U = np.kron(ROT[setting[0]], ROT[setting[1]])
    probs = np.real(np.diag(U @ rho @ U.conj().T)).clip(0)
    return rng.multinomial(shots, probs / probs.sum())


def linear_inversion(counts):
    rho = np.zeros((4, 4), complex)
    ev = {True: np.array([1, 1]), False: np.array([1, -1])}         # outcome signs: identity / Pauli
    for a, b in itertools.product("IXYZ", repeat=2):
        c = counts[(a if a != "I" else "Z", b if b != "I" else "Z")]
        signs = np.kron(ev[a == "I"], ev[b == "I"])
        rho += (c @ signs / c.sum()) * np.kron(P[a], P[b]) / 4
    return rho


def physical(rho):
    w, V = np.linalg.eigh(rho)
    w, V = w[::-1].copy(), V[:, ::-1]                               # descending
    acc = 0.0
    for i in range(len(w) - 1, -1, -1):
        if w[i] + acc / (i + 1) < 0:
            acc += w[i]; w[i] = 0
        else:
            w[:i + 1] += acc / (i + 1)
            break
    return (V * w) @ V.conj().T


def fidelity(r, s):
    q = sqrtm(r)
    return np.real(np.trace(sqrtm(q @ s @ q))) ** 2


def negativity(rho):
    pt = rho.reshape(2, 2, 2, 2).transpose(0, 3, 2, 1).reshape(4, 4)
    return -np.linalg.eigvalsh(pt).clip(max=0).sum()


rng = np.random.default_rng(3)
for p in [0.9, 0.5, 0.3]:
    true = werner(p)
    for shots in [100, 1000, 10_000]:
        F, N = [], []
        for _ in range(50):
            counts = {(a, b): measure_counts(true, (a, b), shots, rng) for a in "XYZ" for b in "XYZ"}
            est = physical(linear_inversion(counts))
            F.append(fidelity(true, est)); N.append(negativity(est))
        N = np.array(N)
        print(f"p = {p}, {shots:5d} shots/setting: fidelity {np.mean(F):.4f}, negativity {N.mean():.3f} ± {N.std():.3f} "
              f"(true {max(0, negativity(true)):.3f}), fraction with negativity > 0: {np.mean(N > 1e-9):.2f}")
```

**Measurement.** Measuring $X$ means rotating with $H$ and then measuring $Z$; measuring $Y$ uses $HS^\dagger$, which maps $\ket{\pm i}$ to $\ket{0}$ and $\ket1$. The diagonal of the rotated $\rho$ gives the four outcome probabilities, and `multinomial` samples the counts of a finite run.

**Linear inversion.** For a Pauli pair, the estimator of $\expval{P_a\otimes P_b}$ is the average of the product of the $\pm1$ outcomes. For $I$ on one qubit we take its outcome sign as $+1$ (ignore it), using the setting where that qubit was measured in $Z$. Single-qubit expectations like $\expval{X\otimes I}$ could also be averaged over the three settings with $X$ on qubit 0, which reduces their variance. With exact probabilities the formula reproduces $\rho$ exactly.

**Physical projection.** Finite statistics give eigenvalues slightly below zero. The algorithm removes them in order from the smallest, distributing their (negative) weight evenly over the remaining eigenvalues, which gives the physical state closest in the 2-norm.

**Results.** Fidelity approaches 1 as the shots grow: about 0.93–0.95 at 100 shots per setting and above 0.998 at 10 000. The negativity converges to its true value ($0.425$ for $p = 0.9$, $0.125$ for $p = 0.5$). The separable state $p = 0.3$ is the cautionary tale: with 100 shots, about 40 % of reconstructions show a small positive negativity, purely from noise. A sound claim therefore needs error bars: bootstrap the counts (resample them with `multinomial` from the estimated probabilities), recompute the negativity, and claim entanglement only if, say, the 99 % confidence interval excludes zero. An **entanglement witness** (here $W = \frac12 I - \ketbra{\Phi^+}{\Phi^+}$, with $\Tr W\rho < 0$ for entangled Werner states) needs far fewer measurements than full tomography and is the usual experimental choice.
:::

## The research frontier

- **Scalable verification**: classical shadows, direct fidelity estimation and certification protocols verify states on hundreds of qubits without tomography.
- **Entanglement in many-body experiments**: Rényi entropies measured with randomised measurements (Brydges et al., *Science* 2019) and entanglement Hamiltonian tomography reveal area laws and thermalisation.
- **Learning theory**: tight sample-complexity bounds for tomography ($\Theta(d^2/\epsilon)$ copies with entangled measurements, Haah et al. and O'Donnell and Wright 2016), and exponential advantages of quantum memory for learning (Huang et al., *Science* 2022).

**Read next.** Nielsen and Chuang, Sections 2.4 and 9.2. Preskill, *Lecture notes for Physics 219*, Chapter 2. Horodecki, Horodecki, Horodecki and Horodecki, "Quantum entanglement", *Rev. Mod. Phys.* 81, 865 (2009). Huang, Kueng and Preskill, "Predicting many properties of a quantum system from very few measurements", *Nature Physics* 16, 1050 (2020).

## Five books, one chapter

:::merge
all: Density matrices describe ignorance and entanglement in the same language.
nc | introduces them early, together with Schmidt decomposition and purification, and gives the distance measures a chapter of their own.
gentle | arrives there late and slowly, starting from the question "what's the state of one half?"
survey | asks the practical question: how many copies does it take to learn a state?
differ: Both conventions for fidelity are in use: Nielsen and Chuang take the square root version, many experimental papers the squared one. A "fidelity of 0.99" can therefore mean an error of 1 % or of 2 %.
:::

**Further reading on this topic**

:::books
preskill | Chapters 2 and 3 | Density operators and measurements
wilde | Chapters 4, 5 and 9 | Noisy states, purification and distances
:::
