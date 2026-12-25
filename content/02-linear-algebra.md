---
title: "Complex Numbers and Linear Algebra for Quantum Computing"
part: Part I · Foundations
focus: ★★★ Core
time: 12 h
summary: All the mathematics the rest of the course stands on. Complex numbers in Cartesian and polar form, Euler's formula and roots of unity; complex vector spaces, the inner product, norms, orthonormal bases, the Cauchy–Schwarz inequality and Gram–Schmidt; matrices as linear maps, the conjugate transpose, trace and determinant; Hermitian, unitary, normal and projection matrices; eigenvalues, the spectral theorem and diagonalisation; functions of matrices and the matrix exponential; commutators, and changes of basis. Project - a linear-algebra toolkit for quantum mechanics, used to simulate Rabi oscillations of a driven two-level atom.
tag: The small toolbox of complex numbers and matrices that everything else uses.
first: 1,2,3,4,5
---

Quantum mechanics is linear algebra over the complex numbers. A state is a unit vector, a gate is a unitary matrix, a measurable quantity is a Hermitian matrix, and a measurement is a projection. This module builds those objects from scratch. If you have taken a linear-algebra course, the new parts are the complex inner product (with its conjugate), the conjugate transpose, and the unitary and Hermitian matrices; work through the quizzes to find your gaps.

:::start
plain: A quantum state is a list of numbers, and a gate is a table that turns one list into another. This module teaches the arithmetic of such lists and tables, step by step.
can: calculate with complex numbers in both forms
can: multiply matrices and recognise unitary and Hermitian ones
can: find eigenvalues and say what they mean
words: complex number, inner product, unitary, Hermitian, eigenvalue, eigenvector, basis, orthonormal
:::

## 2.1 Complex numbers

A complex number is $z = a + bi$ with real $a, b$ and $i^2 = -1$. Its **real part** is $a$, its **imaginary part** is $b$, its **complex conjugate** is $\bar z = z^* = a - bi$, and its **modulus** is $|z| = \sqrt{a^2+b^2}$. Two identities you will use constantly:

$$z\bar z = |z|^2, \qquad \frac{1}{z} = \frac{\bar z}{|z|^2}.$$

**Polar form.** Every non-zero complex number can be written as $z = r e^{i\theta}$ with $r = |z|$ and the **argument** (or phase) $\theta = \arg z$, thanks to **Euler's formula**

$$e^{i\theta} = \cos\theta + i\sin\theta .$$

In polar form multiplication is easy: $r_1e^{i\theta_1}\cdot r_2e^{i\theta_2} = r_1r_2\,e^{i(\theta_1+\theta_2)}$. **Multiplying by $e^{i\theta}$ rotates by $\theta$**, and multiplying by $i = e^{i\pi/2}$ rotates by 90°. Numbers with $|z|=1$ lie on the unit circle and are called **phases**.

:::widget complexplane
:::

**Roots of unity.** The $N$ solutions of $z^N = 1$ are $\omega^k$ for $k = 0,\dots,N-1$, where $\omega = e^{2\pi i/N}$. They are equally spaced around the unit circle, and for $N \ge 2$

$$\sum_{k=0}^{N-1} \omega^{jk} = \begin{cases} N & \text{if } j \equiv 0 \pmod N\\ 0 & \text{otherwise.}\end{cases}$$

(For $j \not\equiv 0$ this is a geometric series: $\frac{\omega^{jN}-1}{\omega^j - 1} = 0$.) This single identity powers the quantum Fourier transform, phase estimation and Shor's algorithm.

:::quiz single
What is $\dfrac{1+i}{1-i}$?
- [ ] $1$
- [x] $i$
- [ ] $-i$
- [ ] $\tfrac{1}{2}(1+i)$
> Multiply top and bottom by the conjugate of the denominator: $\frac{(1+i)(1+i)}{(1-i)(1+i)} = \frac{1+2i+i^2}{1-i^2} = \frac{2i}{2} = i$. In polar form: $1+i = \sqrt2 e^{i\pi/4}$ and $1-i = \sqrt2e^{-i\pi/4}$, so the ratio is $e^{i\pi/2} = i$.
:::

:::quiz multi
Which of these equal $-1$?
- [x] $e^{i\pi}$
- [x] $i^2$
- [ ] $|{-1}|$
- [x] $e^{i\pi/2}\,e^{i\pi/2}$
- [ ] $\overline{e^{i\pi/3}}\, e^{i\pi/3}$
> $e^{i\pi} = \cos\pi + i\sin\pi = -1$, and $e^{i\pi/2}\cdot e^{i\pi/2} = e^{i\pi}$. $|{-1}| = 1$. $\bar z z = |z|^2 = 1$ for a phase.
:::

:::quiz single
What is $\sum_{k=0}^{7} e^{2\pi i\, 3k/8}$?
- [ ] 8
- [x] 0
- [ ] $e^{3\pi i/4}$
- [ ] 1
> These are the 8th roots of unity raised to the power $j = 3$. Since $3 \not\equiv 0 \pmod 8$, the terms are again spread evenly around the circle and sum to zero.
:::

## 2.2 Complex vectors and the inner product

A state of $n$ qubits is a vector in $\C^N$ with $N = 2^n$. Vectors add entry by entry and can be multiplied by complex scalars. The **inner product** of $u, v\in\C^N$ is

$$\langle u, v\rangle = \sum_{k} \bar u_k\, v_k \qquad (\text{written } \braket{u}{v} \text{ in Dirac notation, Module 03}).$$

Note the conjugate on the **first** argument (physicists' convention; many mathematics books conjugate the second). It is what makes $\langle v, v\rangle = \sum_k |v_k|^2$ real and non-negative. The properties:

- **Conjugate symmetry:** $\langle u, v\rangle = \overline{\langle v, u\rangle}$.
- **Linearity in the second argument:** $\langle u, a v + b w\rangle = a\langle u,v\rangle + b\langle u, w\rangle$, and therefore **conjugate-linearity in the first**: $\langle a u, v\rangle = \bar a\langle u, v\rangle$.
- **Positivity:** $\langle v, v\rangle \ge 0$, with equality only for $v=0$.

The **norm** is $\lVert v\rVert = \sqrt{\langle v,v\rangle}$. Quantum states are **unit vectors**, $\lVert v\rVert=1$. Two vectors are **orthogonal** if $\langle u,v\rangle = 0$. A **basis** $e_1,\dots,e_N$ is **orthonormal** if $\langle e_j, e_k\rangle = \delta_{jk}$ (1 if $j=k$, otherwise 0). In an orthonormal basis every vector expands as

$$v = \sum_k \langle e_k, v\rangle\, e_k ,$$

so the coefficients are just inner products. The **computational basis** is the standard basis $e_k$ with a single 1 at position $k$.

**Cauchy–Schwarz inequality.** $|\langle u, v\rangle| \le \lVert u\rVert\,\lVert v\rVert$, with equality exactly when $u$ and $v$ are parallel. For unit vectors this says $|\langle u,v\rangle|^2 \le 1$, which is why $|\langle u, v\rangle|^2$ can be a probability (Module 05).

:::deep Proof of Cauchy–Schwarz
If $u = 0$ there is nothing to prove. Otherwise write $v = \lambda u + w$ with $\lambda = \langle u,v\rangle/\lVert u\rVert^2$, so that $\langle u, w\rangle = 0$. Then $\lVert v\rVert^2 = |\lambda|^2\lVert u\rVert^2 + \lVert w\rVert^2 \ge |\lambda|^2\lVert u\rVert^2 = |\langle u,v\rangle|^2/\lVert u\rVert^2$. Multiply by $\lVert u\rVert^2$. Equality holds exactly when $w = 0$, that is when $v$ is a multiple of $u$.
:::

**Gram–Schmidt.** Any set of linearly independent vectors can be turned into an orthonormal set spanning the same space: take each vector in turn, subtract its components along the vectors already produced, and normalise:

$$w_k = v_k - \sum_{j<k} \langle e_j, v_k\rangle\, e_j, \qquad e_k = \frac{w_k}{\lVert w_k\rVert}.$$

```python
import numpy as np

u = np.array([1, 1j]) / np.sqrt(2)
v = np.array([1, -1j]) / np.sqrt(2)
print("<u|v> =", np.vdot(u, v))                    # 0: orthogonal
print("<u|u> =", np.vdot(u, u))                    # 1: normalised
w = np.array([3, 2 + 1j])
coeffs = [np.vdot(u, w), np.vdot(v, w)]           # expand w in the basis {u, v}
print("w rebuilt from its coefficients:", coeffs[0] * u + coeffs[1] * v)
print("Cauchy-Schwarz:", abs(np.vdot(u, w)), "<=", np.linalg.norm(u) * np.linalg.norm(w))
```

:::quiz single
Let $u = (1, i)$ and $v = (i, 1)$. What is $\langle u, v\rangle = \sum_k \bar u_k v_k$?
- [ ] $2i$
- [x] $0$
- [ ] $2$
- [ ] $-2i$
> $\bar u = (1, -i)$, so $\langle u,v\rangle = 1\cdot i + (-i)\cdot 1 = 0$. The vectors are orthogonal even though neither has a zero entry. Without the conjugate you would get $i + i = 2i$, a wrong answer.
:::

:::quiz multi
For complex vectors $u, v$ and a complex number $a$, which are true?
- [x] $\langle a u, v\rangle = \bar a\, \langle u, v\rangle$
- [ ] $\langle u, a v\rangle = \bar a\,\langle u, v\rangle$
- [x] $\langle u, v\rangle = \overline{\langle v, u\rangle}$
- [x] $\lVert e^{i\theta} v\rVert = \lVert v\rVert$ for every real $\theta$
- [ ] $\langle u, v\rangle$ is always real
> The inner product is linear in its second argument and conjugate-linear in its first. Swapping the arguments conjugates the result, so $\langle u,v\rangle$ is real only in special cases. Multiplying by a phase doesn't change lengths, which is why a global phase is physically meaningless.
:::

:::exercise Gram–Schmidt
Write `gram_schmidt(vectors)` that takes a list of linearly independent complex vectors and returns a list of orthonormal vectors spanning the same space, computed with the formula above (use `np.vdot` for inner products).

```python starter
import numpy as np

def gram_schmidt(vectors):
    basis = []
    for v in vectors:
        w = np.asarray(v, dtype=complex)
        basis.append(w)
    return basis
```

```python solution
import numpy as np

def gram_schmidt(vectors):
    basis = []
    for v in vectors:
        w = np.asarray(v, dtype=complex).copy()
        for e in basis:
            w = w - np.vdot(e, w) * e
        norm = np.linalg.norm(w)
        if norm < 1e-12:
            raise ValueError("the vectors are linearly dependent")
        basis.append(w / norm)
    return basis
```

```python tests
import numpy as np
rng = np.random.default_rng(5)
vs = [rng.normal(size=4) + 1j * rng.normal(size=4) for _ in range(4)]
B = np.array(gram_schmidt(vs))
check_close(B.conj() @ B.T, np.eye(4), "the output vectors are orthonormal: <e_j|e_k> = delta_jk", tol=1e-9)
check(len(B) == 4, "four vectors in, four out")
e = gram_schmidt([[1, 1j], [1, 0]])
check_close(e[0], np.array([1, 1j]) / np.sqrt(2), "the first output is the first input, normalised")
check(abs(np.vdot(e[0], e[1])) < 1e-12, "complex case: the second vector is orthogonal to the first (needs vdot, not dot)")
M = np.array(vs[:2]).T
proj = M @ np.linalg.pinv(M)
check(np.allclose(proj @ B[1], B[1]), "the second output lies in the span of the first two inputs")
```

**Line by line.**

- `w = ... .copy()` starts from the input vector; the copy protects the caller's array, because we subtract from `w`.
- `for e in basis: w = w - np.vdot(e, w) * e` removes the component of `w` along every orthonormal vector found so far. `np.vdot(e, w)` is $\langle e, w\rangle$, conjugating `e`. With `np.dot` the complex test fails, because the "projection" coefficient would be wrong.
- Subtracting from the updated `w` each time (not from the original `v`) is the **modified** Gram–Schmidt algorithm. It gives the same answer in exact arithmetic but is numerically more stable.
- If nothing is left (`norm` ≈ 0), the input vector was a combination of the earlier ones; we report it instead of dividing by zero.
- `w / norm` normalises. The test `B.conj() @ B.T` builds the matrix of all inner products $\langle e_j, e_k\rangle$ at once and compares it with the identity.
:::

## 2.3 Matrices and their operations

An $N\times N$ complex matrix $A$ is a **linear map** $\C^N\to\C^N$: $A(au+bv) = aAu + bAv$. Column $k$ of $A$ is the image $Ae_k$ of the $k$-th basis vector, and the entry $A_{jk} = \langle e_j, A e_k\rangle$. Matrices compose by multiplication, $(AB)v = A(Bv)$, and **order matters**: in general $AB \ne BA$. When a circuit applies $B$ first and then $A$, the total matrix is $AB$.

| Operation | Definition | Notes |
|---|---|---|
| Transpose $A^T$ | $(A^T)_{jk} = A_{kj}$ | $(AB)^T = B^TA^T$ |
| Conjugate $\bar A$ | entry-wise conjugate | |
| **Conjugate transpose** $A^\dagger$ ("A dagger") | $(A^\dagger)_{jk} = \overline{A_{kj}}$ | $(AB)^\dagger = B^\dagger A^\dagger$, $(A^\dagger)^\dagger = A$ |
| Inverse $A^{-1}$ | $AA^{-1} = A^{-1}A = I$ | exists iff $\det A \ne 0$ |
| Trace $\Tr A$ | $\sum_k A_{kk}$ | $\Tr(AB) = \Tr(BA)$ (cyclic) |
| Determinant $\det A$ | product of the eigenvalues | $\det(AB) = \det A\det B$ |

The defining property of the dagger is that it moves a matrix across the inner product:

$$\langle u, Av\rangle = \langle A^\dagger u, v\rangle .$$

:::quiz single
In a circuit, gate $U_1$ is applied first, then $U_2$, then $U_3$. Which matrix describes the whole circuit?
- [ ] $U_1U_2U_3$
- [x] $U_3U_2U_1$
- [ ] $U_1 + U_2 + U_3$
- [ ] $U_1 \otimes U_2\otimes U_3$
> The state is $U_3(U_2(U_1\ket\psi)) = U_3U_2U_1\ket\psi$. Circuit diagrams read left to right, but matrix products are written right to left. The tensor product $\otimes$ is for gates acting **in parallel** on different qubits (Module 03).
:::

:::quiz multi
Which identities hold for all square complex matrices $A$, $B$, $C$?
- [x] $(AB)^\dagger = B^\dagger A^\dagger$
- [ ] $AB = BA$
- [x] $\Tr(ABC) = \Tr(CAB)$
- [ ] $\Tr(ABC) = \Tr(BAC)$
- [x] $\langle u, Av\rangle = \langle A^\dagger u, v\rangle$
> The trace is invariant under **cyclic** shifts but not under arbitrary reorderings. Matrices don't commute in general: the non-commutativity of operators is at the root of the uncertainty principle.
:::

## 2.4 The matrices of quantum mechanics

**Unitary** matrices satisfy $U^\dagger U = UU^\dagger = I$, so $U^{-1} = U^\dagger$. They preserve inner products, $\langle Uu, Uv\rangle = \langle u,v\rangle$, and hence lengths: they map unit vectors to unit vectors. **Every quantum gate is unitary**, and every unitary is a possible gate. The columns (and the rows) of a unitary form an orthonormal basis.

**Hermitian** (self-adjoint) matrices satisfy $A^\dagger = A$. They represent **observables**, the measurable quantities such as energy, spin and magnetisation. Their eigenvalues are real, and those eigenvalues are the possible measurement results.

**Projectors** satisfy $P^2 = P = P^\dagger$. They project onto a subspace, and they describe measurement outcomes.

**Normal** matrices satisfy $AA^\dagger = A^\dagger A$. Unitary, Hermitian and projector matrices are all normal, and normal matrices are exactly the ones the spectral theorem (2.5) applies to.

The four **Pauli matrices** are simultaneously Hermitian and unitary, and you will meet them in every module:

$$I = \begin{pmatrix}1&0\\0&1\end{pmatrix},\quad X = \begin{pmatrix}0&1\\1&0\end{pmatrix},\quad Y = \begin{pmatrix}0&-i\\i&0\end{pmatrix},\quad Z = \begin{pmatrix}1&0\\0&-1\end{pmatrix}.$$

They satisfy $X^2 = Y^2 = Z^2 = I$, $XY = iZ$, $YZ = iX$, $ZX = iY$, and they **anticommute** in pairs: $XY = -YX$. Every $2\times2$ matrix is a unique combination $aI + bX + cY + dZ$ with $a = \tfrac12\Tr A$, $b = \tfrac12\Tr(XA)$, and so on; it is Hermitian exactly when $a,b,c,d$ are real.

```python
import numpy as np
from qc import X, Y, Z, I, is_unitary, is_hermitian

for name, M in [("X", X), ("Y", Y), ("Z", Z)]:
    print(name, "unitary:", is_unitary(M), " Hermitian:", is_hermitian(M), " square = I:", np.allclose(M @ M, I))
print("XY = iZ:", np.allclose(X @ Y, 1j * Z), "   XY = -YX:", np.allclose(X @ Y, -Y @ X))

A = np.array([[2, 1 - 1j], [1 + 1j, -1]])      # a Hermitian matrix
coef = {n: np.trace(P @ A) / 2 for n, P in [("I", I), ("X", X), ("Y", Y), ("Z", Z)]}
print("Pauli coefficients of A:", {k: np.round(v, 6) for k, v in coef.items()})
```

:::widget eigen2d
:::

:::quiz multi
Which matrices are unitary?
- [x] $\frac{1}{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}$
- [ ] $\begin{pmatrix}1&1\\0&1\end{pmatrix}$
- [x] $\begin{pmatrix}0&i\\i&0\end{pmatrix}$
- [x] $\begin{pmatrix}e^{i\alpha}&0\\0&e^{i\beta}\end{pmatrix}$ for any real $\alpha,\beta$
- [ ] $\begin{pmatrix}1&0\\0&0\end{pmatrix}$
> A matrix is unitary when its columns are orthonormal. The Hadamard matrix and $iX$ pass the test, and so does any diagonal matrix of phases. The shear $\begin{pmatrix}1&1\\0&1\end{pmatrix}$ has non-orthogonal columns of length 1 and $\sqrt2$. The projector $\ket0\bra0$ is not invertible.
:::

:::quiz single
Which matrix is Hermitian but **not** unitary?
- [ ] $Y$
- [x] $\begin{pmatrix}2 & i\\ -i & 0\end{pmatrix}$
- [ ] $\begin{pmatrix}0 & i\\ i & 0\end{pmatrix}$
- [ ] $H$ (Hadamard)
> $\begin{pmatrix}2&i\\-i&0\end{pmatrix}$ equals its conjugate transpose, but its first column has length $\sqrt5$. $Y$ and $H$ are both Hermitian and unitary. $iX$ is unitary but anti-Hermitian: $(iX)^\dagger = -iX$.
:::

:::exercise Recognise the special matrices
Write `classify(M)` returning a set containing any of the strings `"unitary"`, `"hermitian"`, `"projector"`, `"normal"` that apply to the square matrix `M`, using a tolerance of `1e-9` (`np.allclose(..., atol=1e-9)`).

```python starter
import numpy as np

def classify(M):
    M = np.asarray(M, dtype=complex)
    return set()
```

```python solution
import numpy as np

def classify(M):
    M = np.asarray(M, dtype=complex)
    Md = M.conj().T
    I = np.eye(M.shape[0])
    close = lambda A, B: np.allclose(A, B, atol=1e-9)
    kinds = set()
    if close(Md @ M, I):
        kinds.add("unitary")
    if close(M, Md):
        kinds.add("hermitian")
    if close(M @ M, M) and close(M, Md):
        kinds.add("projector")
    if close(M @ Md, Md @ M):
        kinds.add("normal")
    return kinds
```

```python tests
import numpy as np
X = np.array([[0, 1], [1, 0]]); Y = np.array([[0, -1j], [1j, 0]])
check(classify(X) == {"unitary", "hermitian", "normal"}, "Pauli X is unitary, Hermitian and normal")
check(classify(np.diag([1, 0])) == {"hermitian", "projector", "normal"}, "|0><0| is a projector")
check(classify([[1, 1], [0, 1]]) == set(), "the shear matrix is none of them")
check(classify(1j * X) == {"unitary", "normal"}, "iX is unitary but not Hermitian")
check(classify(np.eye(3)) == {"unitary", "hermitian", "projector", "normal"}, "the identity is everything")
check(classify([[2, 1j], [-1j, 0]]) == {"hermitian", "normal"}, "a Hermitian, non-unitary matrix")
check(classify(np.array([[1, 1], [1, 1]]) / 2) == {"hermitian", "projector", "normal"}, "|+><+| is a projector")
```

**Line by line.**

- `Md = M.conj().T` computes $M^\dagger$ once.
- Unitary means $M^\dagger M = I$. For a square matrix this implies $MM^\dagger = I$ too, so one test suffices.
- Hermitian means $M = M^\dagger$.
- An (orthogonal) projector must be idempotent **and** Hermitian. Idempotent alone is not enough: $\begin{pmatrix}1&1\\0&0\end{pmatrix}$ squares to itself but projects obliquely, and is not a quantum measurement operator.
- Normal means $M$ commutes with its dagger, which every unitary and every Hermitian matrix does.
- The tolerance matters: matrices built from $1/\sqrt2$ are never exactly unitary in floating point.
:::

## 2.5 Eigenvalues and the spectral theorem

A non-zero vector $v$ is an **eigenvector** of $A$ with **eigenvalue** $\lambda$ if $Av = \lambda v$: the matrix only rescales it. The eigenvalues are the roots of the characteristic polynomial $\det(A - \lambda I) = 0$. For a $2\times 2$ matrix, $\lambda^2 - (\Tr A)\lambda + \det A = 0$.

**Spectral theorem.** A matrix is **normal** if and only if it has an orthonormal basis of eigenvectors. Then

$$A = \sum_k \lambda_k\, v_k v_k^\dagger \qquad (\text{in Dirac notation } A = \sum_k \lambda_k \ketbra{v_k}{v_k}),$$

or equivalently $A = V\Lambda V^\dagger$ with $V$ unitary (eigenvectors as columns) and $\Lambda$ diagonal. Two important special cases:

- **Hermitian matrices have real eigenvalues.** Proof: if $Av = \lambda v$ with $\lVert v\rVert = 1$, then $\lambda = \langle v, Av\rangle = \langle Av, v\rangle = \bar\lambda$.
- **Unitary matrices have eigenvalues of modulus 1**, $\lambda = e^{i\theta}$, because they preserve lengths: $\lVert v\rVert = \lVert Uv\rVert = |\lambda|\,\lVert v\rVert$.

Eigenvectors of a Hermitian matrix for **different** eigenvalues are automatically orthogonal: $\lambda_1\langle v_1, v_2\rangle = \langle Av_1, v_2\rangle = \langle v_1, Av_2\rangle = \lambda_2 \langle v_1,v_2\rangle$, so $\langle v_1,v_2\rangle = 0$ when $\lambda_1\ne\lambda_2$.

In NumPy, use `np.linalg.eigh` for Hermitian matrices. It returns real eigenvalues in ascending order and orthonormal eigenvectors as the **columns** of a matrix. Use `np.linalg.eig` for general matrices.

```python
import numpy as np

A = np.array([[2, 1 - 1j], [1 + 1j, -1]])
w, V = np.linalg.eigh(A)
print("eigenvalues:", w)                                  # real, ascending
print("V is unitary:", np.allclose(V.conj().T @ V, np.eye(2)))
print("A = V diag(w) V^dagger:", np.allclose(V @ np.diag(w) @ V.conj().T, A))
print("trace = sum of eigenvalues:", np.trace(A).real, w.sum())
print("det = product of eigenvalues:", np.linalg.det(A).real, w.prod())
```

:::quiz single
What are the eigenvalues of the Pauli matrix $Y = \begin{pmatrix}0&-i\\i&0\end{pmatrix}$?
- [ ] $\pm i$
- [x] $\pm 1$
- [ ] $0$ and $1$
- [ ] $1$ (twice)
> $\det(Y-\lambda I) = \lambda^2 - (-i)(i) = \lambda^2 - 1$, so $\lambda = \pm1$, as it must be for a Hermitian matrix whose square is $I$. The eigenvectors are $\tfrac1{\sqrt2}(1, \pm i)$, the states $\ket{\pm i}$ of Module 04.
:::

:::quiz multi
Which statements are true?
- [x] Every Hermitian matrix has real eigenvalues
- [x] Every unitary matrix has eigenvalues on the unit circle
- [ ] Every matrix has an orthonormal basis of eigenvectors
- [x] The trace of a matrix equals the sum of its eigenvalues (counted with multiplicity)
- [ ] A matrix with real eigenvalues must be Hermitian
> The shear $\begin{pmatrix}1&1\\0&1\end{pmatrix}$ has the single eigenvalue 1 and just one eigenvector direction, so the spectral theorem needs normality. The same shear has real eigenvalues without being Hermitian.
:::

## 2.6 Functions of matrices and the exponential

For a normal matrix $A = \sum_k \lambda_k v_kv_k^\dagger$, any function $f$ is defined by applying it to the eigenvalues:

$$f(A) = \sum_k f(\lambda_k)\, v_k v_k^\dagger .$$

The most important function is the exponential. The time evolution of a quantum system with Hamiltonian $H$ (a Hermitian energy matrix) is $U(t) = e^{-iHt}$ (in units with $\hbar = 1$), and because $H$ is Hermitian, $e^{-iHt}$ is **unitary**: its eigenvalues are $e^{-i\lambda_kt}$, all of modulus 1. Every gate is generated this way by some Hamiltonian.

A shortcut used everywhere: if $A^2 = I$ (such as any Pauli matrix or Pauli string), the power series collapses to

$$e^{i\theta A} = \cos\theta\, I + i\sin\theta\, A .$$

So the rotation gates of Module 06 are $R_x(\theta) = e^{-i\theta X/2} = \cos\tfrac\theta2 I - i\sin\tfrac\theta2 X$.

**Commutators.** $[A,B] = AB - BA$ measures how far $A$ and $B$ are from commuting, and $\{A,B\} = AB + BA$ is the anticommutator. For the Paulis, $[X,Y] = 2iZ$ and cyclically, and $\{X,Y\} = 0$. When $[A,B]=0$, $e^{A+B} = e^Ae^B$; when they don't commute this fails. The error in splitting $e^{-i(A+B)t}$ into $e^{-iAt}e^{-iBt}$ is controlled by the commutator, and that is the whole theory of **Trotterisation** (Module 19).

```python
import numpy as np
from scipy.linalg import expm
from qc import X, Y, Z, I

theta = 0.7
print("e^{i theta X} = cos I + i sin X:", np.allclose(expm(1j * theta * X), np.cos(theta) * I + 1j * np.sin(theta) * X))
print("[X, Y] = 2iZ:", np.allclose(X @ Y - Y @ X, 2j * Z))
A, B = 0.4 * X, 0.9 * Z
print("e^(A+B) == e^A e^B ?", np.allclose(expm(A + B), expm(A) @ expm(B)), " (no: X and Z do not commute)")
```

:::quiz single
What is $e^{i\pi Z/2}$?
- [ ] $I$
- [ ] $Z$
- [x] $iZ$
- [ ] $-I$
> With $A = Z$ (so $A^2 = I$): $e^{i\theta Z} = \cos\theta I + i\sin\theta Z$, and $\theta = \pi/2$ gives $iZ$. Up to the global phase $i$, this is the gate $Z$.
:::

:::exercise The exponential of a Hermitian matrix
Write `expmi(H, t)` returning the unitary $e^{-iHt}$ for a Hermitian matrix $H$, using its eigen-decomposition (`np.linalg.eigh`): $e^{-iHt} = V\,\mathrm{diag}(e^{-i\lambda_kt})\,V^\dagger$. Don't use `scipy`.

```python starter
import numpy as np

def expmi(H, t):
    H = np.asarray(H, dtype=complex)
    return np.eye(H.shape[0], dtype=complex)
```

```python solution
import numpy as np

def expmi(H, t):
    H = np.asarray(H, dtype=complex)
    w, V = np.linalg.eigh(H)
    return V @ np.diag(np.exp(-1j * w * t)) @ V.conj().T
```

```python tests
import numpy as np
X = np.array([[0, 1], [1, 0]], dtype=complex); Z = np.diag([1, -1]).astype(complex)
check_close(expmi(X, np.pi / 2), -1j * X, "e^{-i (pi/2) X} = -iX")
check_close(expmi(Z, 0.3), np.diag([np.exp(-0.3j), np.exp(0.3j)]), "the exponential of a diagonal matrix is diagonal")
rng = np.random.default_rng(1)
A = rng.normal(size=(4, 4)) + 1j * rng.normal(size=(4, 4)); Hh = A + A.conj().T
U = expmi(Hh, 0.8)
check_close(U.conj().T @ U, np.eye(4), "the result is unitary for a random 4x4 Hermitian H", tol=1e-9)
check_close(expmi(Hh, 0.3) @ expmi(Hh, 0.5), U, "U(0.3) U(0.5) = U(0.8): evolution composes", tol=1e-9)
check_close(expmi(Hh, 0), np.eye(4), "U(0) = I", tol=1e-12)
```

**Line by line.**

- `w, V = np.linalg.eigh(H)` gives real eigenvalues `w` and a unitary `V` whose **columns** are the eigenvectors, so $H = V\,\mathrm{diag}(w)\,V^\dagger$.
- `np.exp(-1j * w * t)` applies the function to each eigenvalue: these are phases, because the eigenvalues are real.
- `V @ diag(...) @ V.conj().T` changes into the eigenbasis, multiplies each component by its phase, and changes back. The result is unitary because it is a product of unitaries.
- `eigh` (rather than `eig`) guarantees orthonormal eigenvectors even when eigenvalues repeat; `eig` doesn't, and then $V^\dagger$ would not be $V^{-1}$.
:::

## 2.7 Change of basis

If the columns of a unitary $V$ form an orthonormal basis $\{v_k\}$, the coordinates of a vector $\psi$ in that basis are $V^\dagger\psi$ (the inner products $\langle v_k,\psi\rangle$), and a matrix $A$ looks like $V^\dagger A V$ in that basis. Changing basis changes the numbers but not the physics: traces, eigenvalues and inner products are unchanged.

The most common change of basis in quantum computing is the Hadamard transform between the **computational basis** $\{\ket0,\ket1\}$ and the **Hadamard basis** $\{\ket+,\ket-\}$, where $\ket\pm = \tfrac1{\sqrt2}(\ket0\pm\ket1)$. Since $HZH = X$, the Pauli $Z$ in the computational basis becomes $X$ in the Hadamard basis. That identity is why "measure in the X basis" means "apply $H$, then measure normally".

:::challenge Phase on the second amplitude
target: state:|0>+i|1>
gates: h,s,z,x
max: 2
n: 1

The state $\tfrac{1}{\sqrt2}(\ket0 + i\ket1)$ has a **relative phase** of $i = e^{i\pi/2}$ between its amplitudes. Prepare it from $\ket0$ with at most two gates. ($S = \mathrm{diag}(1, i)$ multiplies the $\ket1$ amplitude by $i$.)

```qasm solution
h q[0];
s q[0];
```
$H$ makes the equal superposition $\tfrac1{\sqrt2}(\ket0+\ket1)$; $S$ multiplies the second amplitude by $i$. On the Bloch sphere (Module 04) $H$ moves the state from the north pole to $+x$, and $S$ rotates it by 90° about the $z$-axis to $+y$.
:::

:::challenge Undo a relative phase
target: state:|1>
gates: h,s,sdg,t
max: 3
n: 1
locked: h q[0]; s q[0];

The circuit starts with $H$ and $S$ already placed (grey, locked), preparing $\tfrac1{\sqrt2}(\ket0+i\ket1)$. Add gates **after** them so that the final state is $\ket1$ (up to a global phase). Hint: which phase must the $\ket1$ amplitude have before a final $H$ sends everything to $\ket1$?

```qasm solution
s q[0];
h q[0];
```
A final $H$ maps $\ket{-} = \tfrac1{\sqrt2}(\ket0-\ket1)$ to $\ket1$. We have $\tfrac1{\sqrt2}(\ket0+i\ket1)$, so we must multiply the $\ket1$ amplitude by another $i$: one more $S$ gives $i\cdot i = -1$. So the added gates are $S$ then $H$, and the whole circuit is $HSSH = HZH = X$. ($S^\dagger$ instead would give $\ket+$ and then $\ket0$.)
:::

## 2.8 Two factorisations worth knowing: singular values and the polar form

Every complex number is a length times a phase, $z = r\,e^{i\varphi}$. Matrices have the same structure. Any square matrix can be written as

$$A = W\,P,\qquad W\text{ unitary},\quad P = \sqrt{A^\dagger A}\ \text{positive},$$

the **polar decomposition**: a pure rotation times a pure stretching. It comes from the **singular value decomposition** (SVD), which exists for *every* matrix, square or not:

$$A = U\,\Sigma\,V^\dagger,\qquad \Sigma = \mathrm{diag}(\sigma_1\ge\sigma_2\ge\dots\ge0).$$

Then $W = UV^\dagger$ and $P = V\Sigma V^\dagger$. The singular values say how much $A$ can stretch: the largest one is the operator norm $\|A\|$.

You'll meet these three times: the Schmidt decomposition of an entangled state (Module 7) is an SVD, the quantum singular value transformation (Module 20) works on singular values, and in the laboratory a measured gate is never perfectly unitary, so you ask which unitary is *nearest*. The answer is the $W$ of the polar form.

```python
import numpy as np

A = np.array([[0.7, 0.69], [0.72, -0.68]])          # a measured Hadamard gate
U, S, Vh = np.linalg.svd(A)
W, P = U @ Vh, Vh.conj().T @ np.diag(S) @ Vh
print("singular values:", np.round(S, 4))
print("nearest unitary:\n", np.round(W, 4))
print("A = W P:", np.allclose(W @ P, A), "  W unitary:", np.allclose(W @ W.conj().T, np.eye(2)))
```

:::quiz single
All singular values of a square matrix are 1. What follows?
- [ ] It's the identity
- [x] It's unitary
- [ ] It's Hermitian
- [ ] Its eigenvalues are all 1
> Then $P = I$ and $A = W$. The eigenvalues of a unitary have length 1, but they can have any phase.
:::

:::exercise The nearest unitary
Write `nearest_unitary(A)` for any invertible square complex matrix. The tests compare your answer with thousands of random unitaries.

```python starter
import numpy as np

def nearest_unitary(A):
    return A / np.linalg.norm(A)
```

```python solution
import numpy as np

def nearest_unitary(A):
    U, _, Vh = np.linalg.svd(A)
    return U @ Vh
```

```python tests
import numpy as np
from qc import H, is_unitary
check_close(nearest_unitary(3 * H), H, "a stretched Hadamard gives back H")
rng = np.random.default_rng(1)
A = rng.normal(size=(3, 3)) + 1j * rng.normal(size=(3, 3))
W = nearest_unitary(A)
check(is_unitary(W), "the result is unitary")
def rand_u():
    q, r = np.linalg.qr(rng.normal(size=(3, 3)) + 1j * rng.normal(size=(3, 3)))
    return q * (np.diag(r) / abs(np.diag(r)))
d = np.linalg.norm(A - W)
check(all(np.linalg.norm(A - rand_u()) >= d for _ in range(3000)), "no random unitary is closer")
```

**Line by line.** The SVD separates rotation, stretching, rotation. Leaving out the stretching ($\Sigma\to I$) keeps the two rotations, and their product is the closest unitary in the Frobenius norm. Dividing by the norm, as in the starter, only changes the overall size.
:::

## This module on one page

- $\braket{a}{b}$: conjugate the first vector, multiply, add.
- Unitary: $U^\dagger U = I$. It keeps lengths, so probabilities still add up to 1.
- Hermitian: $A = A^\dagger$. Real eigenvalues, so it can describe a measured quantity.
- A Hermitian matrix is the sum of its eigenvalues times projectors.
- $e^{-iHt}$ is unitary whenever $H$ is Hermitian.

**Common mistakes**

| Mistake | Better |
|---|---|
| Forgetting the conjugation in an inner product | `np.vdot(a, b)`, not `np.dot` |
| $AB = BA$ | true only if they commute |
| `A * B` for a matrix product in NumPy | `A @ B` |

## Challenge questions

**1.** Show that a matrix that preserves the norm of every vector, $\lVert Uv\rVert = \lVert v\rVert$, also preserves inner products, and is therefore unitary.

:::answer Answer
Use the **polarisation identity**: $\langle u,v\rangle = \tfrac14\sum_{k=0}^{3} i^{-k}\,\lVert u + i^k v\rVert^2$, which recovers an inner product from four norms. If $U$ preserves norms, it preserves each $\lVert u + i^kv\rVert$ (because $U(u + i^kv) = Uu + i^kUv$), hence every inner product. Applied to the basis vectors, $\langle Ue_j, Ue_k\rangle = \delta_{jk}$, so the columns of $U$ are orthonormal: $U^\dagger U = I$. So "evolution that conserves probability" and "unitary evolution" are the same thing.
:::

**2.** Prove that $\Tr(AB) = \Tr(BA)$, and use it to show that the trace doesn't depend on the basis.

:::answer Answer
$\Tr(AB) = \sum_j (AB)_{jj} = \sum_j\sum_k A_{jk}B_{kj} = \sum_k\sum_j B_{kj}A_{jk} = \sum_k (BA)_{kk} = \Tr(BA)$. In a new basis the matrix is $V^\dagger AV$, and $\Tr(V^\dagger A V) = \Tr(A V V^\dagger) = \Tr(A)$. For normal matrices this also follows from $\Tr A = \sum_k\lambda_k$, since eigenvalues don't depend on the basis.
:::

**3.** Every $2\times2$ unitary can be written as $U = e^{i\alpha}\begin{pmatrix} a & -\bar b\\ b & \bar a\end{pmatrix}$ with $|a|^2+|b|^2 = 1$. Count its real parameters. How many does a general $N\times N$ unitary have?

:::answer Answer
$a$ and $b$ are complex (4 real numbers) with one constraint, which leaves 3, plus the global phase $\alpha$: **4 real parameters**. In general an $N\times N$ unitary has $N^2$ real parameters ($2N^2$ real numbers in the entries, minus $N^2$ real constraints from $U^\dagger U = I$). Ignoring the global phase leaves $N^2 - 1$, which for $n$ qubits is $4^n - 1$. Module 09 uses this count to show that almost all unitaries need exponentially many gates.
:::

**4.** Show that if $[A,B] = 0$ and both are Hermitian, they have a common orthonormal eigenbasis. Why does this matter for measurement?

:::answer Answer
Let $v$ be an eigenvector of $A$ with eigenvalue $\lambda$. Then $A(Bv) = BAv = \lambda Bv$, so $B$ maps the $\lambda$-eigenspace of $A$ into itself. $B$ restricted to that subspace is still Hermitian, so it can be diagonalised there by an orthonormal basis, whose vectors are eigenvectors of both. Doing this in every eigenspace of $A$ gives a common eigenbasis. Physically, **commuting observables can be measured simultaneously** with no uncertainty trade-off. Measuring several commuting Pauli strings in one shot (Module 26) relies on this.
:::

## Plan your project: a linear-algebra toolkit and Rabi oscillations

You will build the numerical tools that the rest of the course uses, then apply them to the simplest real quantum system: a two-level atom driven by a laser.

**What to build.**

1. `pauli_decompose(A)`: the coefficients $c_P = \tfrac12\Tr(PA)$ of a $2\times2$ matrix on $\{I,X,Y,Z\}$, and the reverse map.
2. `matrix_function(A, f)`: $f(A)$ for a normal matrix via its eigen-decomposition. Test it on $\exp$, $\sqrt{\cdot}$ and $\log$.
3. `evolve(H, psi0, times)`: the states $e^{-iHt}\psi_0$ at many times.
4. **Rabi oscillations.** A two-level atom with transition frequency $\omega_0$ driven at frequency $\omega$ with strength $\Omega$ has, in the rotating frame, the Hamiltonian $H = \tfrac{\Delta}{2}Z + \tfrac{\Omega}{2}X$ with detuning $\Delta = \omega_0-\omega$. Starting in $\ket0$, compute $P_1(t) = |\langle 1|e^{-iHt}|0\rangle|^2$, compare it with the Rabi formula $P_1(t) = \frac{\Omega^2}{\Omega^2+\Delta^2}\sin^2\!\big(\tfrac{\sqrt{\Omega^2+\Delta^2}}{2}t\big)$, and plot $P_1(t)$ for several detunings.

**Plan before you code.**

- Why does $e^{-iHt}$ only need one eigen-decomposition for all times?
- What does the Rabi formula predict for the maximum of $P_1$ when $\Delta = \Omega$?
- On resonance ($\Delta=0$), how long must you drive to flip $\ket0\to\ket1$ (a "π pulse")? This is how an $X$ gate is physically made (Module 32).

**Milestones.** (1) Pauli decomposition with a round-trip test on random matrices. (2) `matrix_function`, with $\sqrt{A}^2 = A$ for a positive matrix and $e^{\log U} = U$ for a unitary. (3) Evolution. (4) Rabi curves matching the formula to $10^{-10}$. (5) A plot.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import matplotlib.pyplot as plt

I2 = np.eye(2, dtype=complex)
X = np.array([[0, 1], [1, 0]], dtype=complex)
Y = np.array([[0, -1j], [1j, 0]], dtype=complex)
Z = np.array([[1, 0], [0, -1]], dtype=complex)
PAULIS = {"I": I2, "X": X, "Y": Y, "Z": Z}


def pauli_decompose(A):
    return {k: np.trace(P @ A) / 2 for k, P in PAULIS.items()}


def pauli_compose(c):
    return sum(c[k] * P for k, P in PAULIS.items())


def matrix_function(A, f):
    A = np.asarray(A, dtype=complex)
    if not np.allclose(A @ A.conj().T, A.conj().T @ A, atol=1e-10):
        raise ValueError("matrix_function needs a normal matrix")
    w, V = np.linalg.eig(A)
    V, _ = np.linalg.qr(V)              # orthonormalise inside degenerate eigenspaces
    w = np.diag(V.conj().T @ A @ V)     # eigenvalues in the orthonormal basis
    return V @ np.diag(f(w)) @ V.conj().T


def evolve(H, psi0, times):
    w, V = np.linalg.eigh(H)
    c = V.conj().T @ psi0               # coordinates of psi0 in the eigenbasis
    return np.array([V @ (np.exp(-1j * w * t) * c) for t in times])


# 1. Pauli decomposition round trip
rng = np.random.default_rng(0)
A = rng.normal(size=(2, 2)) + 1j * rng.normal(size=(2, 2))
assert np.allclose(pauli_compose(pauli_decompose(A)), A)
print("Pauli coefficients of the Hadamard:", {k: np.round(v, 4) for k, v in pauli_decompose(np.array([[1, 1], [1, -1]]) / np.sqrt(2)).items()})

# 2. matrix functions
B = rng.normal(size=(3, 3)) + 1j * rng.normal(size=(3, 3)); Pos = B @ B.conj().T
S = matrix_function(Pos, np.sqrt)
print("sqrt(P)^2 == P:", np.allclose(S @ S, Pos))
U = matrix_function(1j * (Pos + Pos.conj().T), np.exp)
L = matrix_function(U, np.log)
print("exp(log U) == U:", np.allclose(matrix_function(L, np.exp), U))

# 3-4. Rabi oscillations
Omega = 1.0
t = np.linspace(0, 20, 400)
psi0 = np.array([1, 0], dtype=complex)
plt.figure(figsize=(7, 3.6))
for Delta in [0.0, 0.5, 1.0, 2.0]:
    H = Delta / 2 * Z + Omega / 2 * X
    P1 = np.abs(evolve(H, psi0, t)[:, 1]) ** 2
    W = np.hypot(Omega, Delta)
    formula = Omega ** 2 / W ** 2 * np.sin(W * t / 2) ** 2
    print(f"Delta = {Delta}: max |numeric - formula| = {np.max(np.abs(P1 - formula)):.1e},  max P1 = {P1.max():.3f}")
    plt.plot(t, P1, label=f"Δ = {Delta}")
plt.xlabel("time t (units of 1/Ω)"); plt.ylabel("P(|1⟩)"); plt.title("Rabi oscillations"); plt.legend(); plt.tight_layout()
plt.show()
print("pi pulse on resonance: t =", np.pi / Omega)
```

**`pauli_decompose`.** The Pauli matrices are orthogonal under the **Hilbert–Schmidt inner product** $\langle A,B\rangle = \Tr(A^\dagger B)$: $\Tr(P_jP_k) = 2\delta_{jk}$. So the coefficient of $P$ in $A$ is $\tfrac12\Tr(PA)$, the same "coefficient = inner product with a basis element" rule as for vectors. `pauli_compose` rebuilds the matrix, and the assertion checks the round trip on a random complex matrix.

**`matrix_function`.** For a normal matrix we need an **orthonormal** eigenbasis. `np.linalg.eig` returns eigenvectors that may not be orthogonal when eigenvalues repeat, so `np.linalg.qr(V)` orthonormalises them. For a normal matrix this keeps each eigenspace intact, because eigenvectors of distinct eigenvalues are already orthogonal. The eigenvalues are then read off as the diagonal of $V^\dagger AV$. Finally $f$ is applied entry-wise to the eigenvalues, and we change back to the original basis.

**The tests.** `Pos = B B^\dagger` is positive semidefinite, so its square root is well defined; squaring it must give `Pos` back. `1j * (Pos + Pos^\dagger)` is anti-Hermitian, so its exponential is unitary; then `log` followed by `exp` must return the same unitary. (The logarithm is multivalued, but $e^{\log U} = U$ holds for any branch.)

**`evolve`.** We diagonalise $H$ **once**. In the eigenbasis, evolution is a phase on each coordinate: $c_k \mapsto e^{-i\lambda_kt}c_k$. `np.exp(-1j * w * t) * c` multiplies element-wise, and `V @` converts back. Each time step then costs $O(N^2)$ instead of computing a new matrix exponential.

**Rabi physics.** $H = \tfrac\Delta2Z+\tfrac\Omega2X$ is $\tfrac W2\,\hat n\cdot\vec\sigma$ with $W = \sqrt{\Omega^2+\Delta^2}$ and a unit axis $\hat n \propto (\Omega, 0, \Delta)$. The state precesses around $\hat n$ on the Bloch sphere at angular frequency $W$. On resonance the axis is $x$, the precession passes through the south pole, and $P_1$ reaches 1. Off resonance the axis tilts and $P_1$ peaks at $\Omega^2/W^2$: 0.8 for $\Delta = 0.5$, 0.5 for $\Delta=1$, 0.2 for $\Delta = 2$. The printed maximum differences of about $10^{-15}$ confirm the formula. On resonance, a full flip needs $\Omega t = \pi$: a **π pulse**, which is how real hardware implements an $X$ gate (Module 32).
:::

## The research frontier

- **Randomised numerical linear algebra** (sketching, randomised SVD) gives classical algorithms that rival claimed quantum speed-ups for low-rank problems. Understanding exactly when quantum linear algebra beats them is open (Modules 20 and 28).
- **Matrix functions of huge sparse Hamiltonians** — $e^{-iHt}$, $f(H)$ via Chebyshev or Krylov methods — are the classical baseline that quantum simulation must beat; they are also what **quantum signal processing** implements on a quantum computer (Module 20).
- **Tensor-network decompositions** replace $2^n$-dimensional vectors by networks of small tensors. They are the strongest classical competitors for simulating weakly entangled quantum systems (Module 33).

**Read next.** Nielsen and Chuang, Section 2.1. Axler, *Linear Algebra Done Right* (Chapters 6–7, on inner-product spaces and the spectral theorem). Horn and Johnson, *Matrix Analysis*, for unitary similarity and normal matrices.

## Five books, one chapter

:::merge
all: Vectors, inner products, unitary and Hermitian matrices, eigenvalues. Learn these well and the rest is application.
wong | introduces each idea only when a qubit needs it.
hidary | puts the mathematics in three chapters of its own at the end of the book, with a self-test at the beginning.
nc | compresses all of it into one section, up to singular values and the polar decomposition (section 2.8 here).
gentle | builds up linear transformations together with Dirac's notation, and compares them with ordinary probability in an appendix.
differ: Some books teach mathematics first, others along the way. This module does it first, but every example is already a quantum one. If you know linear algebra, take the exercises and move on.
:::

**Further reading on this topic**

:::books
mermin | Appendix A | Vector spaces in a few pages
axler | Chapters 5 to 7 | Linear algebra for its own sake, very clearly
:::
