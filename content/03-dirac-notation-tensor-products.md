---
title: "Dirac Notation and Tensor Products"
part: Part I · Foundations
focus: ★★★ Core
time: 8 h
summary: The language of quantum computing. Kets, bras and brakets; outer products, projectors and the resolution of the identity; writing operators as sums of ketbras; expectation values; the tensor product of vectors, spaces and operators and how a multi-qubit basis is indexed; the rules for computing with tensor products; applying a gate to one qubit of many; the Hadamard transform on n qubits; and a first test for whether a two-qubit state is a product or entangled. Project - the fast Walsh–Hadamard transform, the Fourier spectrum of Boolean functions, and how a quantum computer samples it.
tag: The shorthand of quantum mechanics, and how to describe several qubits at once.
first: 1,2,3,4,5
---

Paul Dirac's notation turns linear algebra into something you can do in your head. It is how every quantum computing paper is written, and once you are fluent, calculations that look like pages of matrices become two lines. The second half of the module covers the **tensor product**, the operation that combines qubits into a register and the mathematical home of entanglement.

:::start
plain: Dirac's notation is shorthand, as notes are for music. The tensor product is the rule for putting systems side by side: two coins have four joint results, three have eight. Quantum states follow the same counting.
can: read and write kets, bras and operators
can: build multi-qubit states and gates
can: tell a product state from an entangled one
words: ket, bra, tensor product, projector, product state, entanglement, expectation value, observable
:::

## 3.1 Kets, bras and brakets

A column vector is written as a **ket**, $\ket\psi$. Its conjugate transpose, a row vector, is the **bra** $\bra\psi = \ket\psi^\dagger$:

$$\ket\psi = \begin{pmatrix}\alpha\\ \beta\end{pmatrix}, \qquad \bra\psi = \begin{pmatrix}\bar\alpha & \bar\beta\end{pmatrix}.$$

A bra times a ket is a number, the inner product, written as a **braket**:

$$\braket{\phi}{\psi} = \bra\phi\cdot\ket\psi = \sum_k \bar\phi_k\psi_k .$$

The label inside the ket is just a name. $\ket0$ and $\ket1$ are the computational basis vectors $(1,0)^T$ and $(0,1)^T$; $\ket{+}$ and $\ket{-}$ are $\tfrac1{\sqrt2}(\ket0\pm\ket1)$; $\ket{\pm i} = \tfrac1{\sqrt2}(\ket0\pm i\ket1)$. Orthonormality of the computational basis reads $\braket{j}{k} = \delta_{jk}$.

Because the bra conjugates, **coefficients come out conjugated** when you take the bra of a combination:

$$\ket\psi = \alpha\ket0 + \beta\ket1 \quad\Longrightarrow\quad \bra\psi = \bar\alpha\bra0 + \bar\beta\bra1 .$$

:::quiz single
Let $\ket\psi = \tfrac1{\sqrt2}(\ket0 + i\ket1)$. What is $\bra\psi$?
- [ ] $\tfrac1{\sqrt2}(\bra0 + i\bra1)$
- [x] $\tfrac1{\sqrt2}(\bra0 - i\bra1)$
- [ ] $\tfrac1{\sqrt2}(\ket0 - i\ket1)$
- [ ] $\tfrac1{\sqrt2}\begin{pmatrix}1\\ -i\end{pmatrix}$
> A bra is the conjugate **transpose** of the ket: a row vector with conjugated coefficients. Option three conjugates without transposing, giving a different ket ($\ket{-i}$). Option four is that same column vector again.
:::

:::quiz single
What is $\braket{+}{-}$?
- [ ] $1$
- [x] $0$
- [ ] $\tfrac12$
- [ ] $-1$
> $\braket{+}{-} = \tfrac12(\bra0+\bra1)(\ket0-\ket1) = \tfrac12(\braket00 - \braket01 + \braket10 - \braket11) = \tfrac12(1 - 0 + 0 - 1) = 0$. So $\{\ket+,\ket-\}$ is another orthonormal basis.
:::

## 3.2 Outer products, projectors and operators

A ket times a bra is a **matrix**, the **outer product** $\ketbra{\psi}{\phi}$, which acts as

$$\big(\ketbra\psi\phi\big)\ket\chi = \ket\psi\,\braket{\phi}{\chi}.$$

Read it as "take the overlap with $\phi$, and output that much $\psi$". In particular $\ketbra{\psi}{\psi}$ for a unit vector is the **projector onto** $\ket\psi$, and the projectors onto an orthonormal basis add up to the identity, which is called the **resolution of the identity** (or completeness relation):

$$\sum_k \ketbra kk = I .$$

Inserting this identity anywhere is the most useful trick in quantum mechanics. For example, any operator can be expanded in a basis:

$$A = IAI = \sum_{j,k}\ket j\bra j A\ket k\bra k = \sum_{j,k} A_{jk}\,\ketbra jk, \qquad A_{jk} = \bra jA\ket k .$$

So the Pauli matrices are

$$X = \ketbra01 + \ketbra10, \quad Z = \ketbra00 - \ketbra11, \quad Y = -i\ketbra01 + i\ketbra10 .$$

Reading $X = \ketbra01+\ketbra10$ aloud explains what it does: "$\ket1$ goes to $\ket0$ and $\ket0$ goes to $\ket1$". The spectral theorem of Module 02 becomes $A = \sum_k\lambda_k\ketbra{v_k}{v_k}$, and functions of operators become $f(A) = \sum_k f(\lambda_k)\ketbra{v_k}{v_k}$.

The **expectation value** of an observable $A$ in state $\ket\psi$ is $\expval{A} = \bra\psi A\ket\psi$. Module 05 shows that it is the average of many measurements of $A$.

```python
import numpy as np
from qc import ket, X, Z

k0, k1, plus = ket("0"), ket("1"), ket("+")
outer = lambda a, b: np.outer(a, b.conj())          # |a><b|
print("X == |0><1| + |1><0|:", np.allclose(outer(k0, k1) + outer(k1, k0), X))
P = outer(plus, plus)
print("|+><+| =\n", P.real, "\nidempotent:", np.allclose(P @ P, P))
print("|0><0| + |1><1| = I:", np.allclose(outer(k0, k0) + outer(k1, k1), np.eye(2)))
print("<+|Z|+> =", np.vdot(plus, Z @ plus).real, "   <0|Z|0> =", np.vdot(k0, Z @ k0).real)
```

:::quiz multi
Which statements about $\ketbra{0}{1}$ are true?
- [x] It maps $\ket1$ to $\ket0$
- [x] It maps $\ket0$ to the zero vector
- [ ] It is a projector
- [ ] It is unitary
- [x] Its conjugate transpose is $\ketbra{1}{0}$
> $\ketbra01\ket1 = \ket0\braket11 = \ket0$ and $\ketbra01\ket0 = \ket0\braket10 = 0$. It is nilpotent ($(\ketbra01)^2 = 0$), so it is neither a projector nor unitary. In general $(\ketbra\psi\phi)^\dagger = \ketbra\phi\psi$. This operator is the qubit **lowering operator** $\sigma^- $ in some conventions; it reappears in amplitude damping (Module 22).
:::

:::quiz single
If $\{\ket{v_k}\}$ is an orthonormal basis, what is $\sum_k \braket{\phi}{v_k}\braket{v_k}{\psi}$?
- [ ] $0$
- [ ] $\sum_k |v_k|^2$
- [x] $\braket{\phi}{\psi}$
- [ ] $\braket{\psi}{\phi}$
> This is $\bra\phi\left(\sum_k\ketbra{v_k}{v_k}\right)\ket\psi = \bra\phi I\ket\psi = \braket\phi\psi$. Computing an inner product in any orthonormal basis gives the same answer.
:::

:::exercise Projectors from kets
Write `projector(v)` that returns the projector $\ketbra{\hat v}{\hat v}$ onto the direction of a (possibly unnormalised) vector $v$, where $\hat v = v/\lVert v\rVert$. Use `np.outer`, and remember that the bra is conjugated.

```python starter
import numpy as np

def projector(v):
    v = np.asarray(v, dtype=complex)
    return np.outer(v, v)
```

```python solution
import numpy as np

def projector(v):
    v = np.asarray(v, dtype=complex)
    v = v / np.linalg.norm(v)
    return np.outer(v, v.conj())
```

```python tests
import numpy as np
P = projector([1, 1j])
check_close(P, np.array([[1, -1j], [1j, 1]]) / 2, "projector onto |+i> = (|0> + i|1>)/sqrt2")
check_close(P @ P, P, "P^2 = P (idempotent)")
check_close(P, P.conj().T, "P is Hermitian")
check_close(np.trace(projector([3, 4, 0])), 1, "a projector onto one direction has trace 1 (input not normalised)")
v = np.array([1, 2j, -1]); w = np.array([2j, 1, 0])
check_close(projector(v) @ w, v * np.vdot(v, w) / np.vdot(v, v), "P w = v <v|w> / <v|v>")
```

**Line by line.**

- `v / np.linalg.norm(v)` normalises: without it $\ketbra vv$ is $\lVert v\rVert^2$ times a projector, and $P^2 = P$ fails.
- `np.outer(v, v.conj())` builds the matrix with entries $v_j\bar v_k$, that is $\ket v\bra v$. The starter's `np.outer(v, v)` forgets the conjugate. It happens to work for real vectors but fails for $\ket{+i}$: the result isn't Hermitian.
- The last test checks the defining action $\ketbra{\hat v}{\hat v}\ket w = \ket{\hat v}\braket{\hat v}{w}$.
:::

## 3.3 The tensor product of states

Two qubits live in the space $\C^2\otimes\C^2 = \C^4$. If qubit 0 is in $\ket a = a_0\ket0 + a_1\ket1$ and qubit 1 is in $\ket b = b_0\ket0+b_1\ket1$, and they were prepared independently, the joint state is the **tensor product**

$$\ket a\otimes\ket b = a_0b_0\ket{00} + a_0b_1\ket{01} + a_1b_0\ket{10} + a_1b_1\ket{11} = \begin{pmatrix}a_0b_0\\a_0b_1\\a_1b_0\\a_1b_1\end{pmatrix}.$$

Shorthands: $\ket a\otimes\ket b = \ket a\ket b = \ket{ab}$. The tensor product is **bilinear** ($(\alpha\ket a + \beta\ket{a'})\otimes\ket b = \alpha\ket{ab} + \beta\ket{a'b}$) and associative, but **not commutative**: $\ket a\otimes\ket b \ne \ket b\otimes\ket a$ in general, because the order says which qubit is which.

For $n$ qubits the space is $(\C^2)^{\otimes n} = \C^{2^n}$, with the **computational basis** $\ket{x_0x_1\cdots x_{n-1}}$ for bit strings $x$. In this course (as in Nielsen and Chuang) the basis state $\ket{x_0\cdots x_{n-1}}$ sits at index $x = x_0 2^{n-1} + x_1 2^{n-2} + \dots + x_{n-1}$: **qubit 0 is the most significant bit**. This is exactly what `np.kron` produces when you write the factors in qubit order. (Qiskit uses the reverse convention; Module 34 shows how to translate.)

:::widget tensor 3
:::

Inner products of product states factorise: $(\bra a\otimes\bra b)(\ket c\otimes\ket d) = \braket ac\braket bd$. A product of normalised states is normalised, and the **dimension multiplies**: $n$ qubits need $2^n$ amplitudes, but a product state is described by only $2n$ of them.

:::quiz single
What is $\ket{+}\otimes\ket{1}$ as a 4-vector (order $\ket{00},\ket{01},\ket{10},\ket{11}$)?
- [ ] $\tfrac1{\sqrt2}(1,1,0,0)$
- [x] $\tfrac1{\sqrt2}(0,1,0,1)$
- [ ] $\tfrac1{\sqrt2}(0,0,1,1)$
- [ ] $\tfrac1{\sqrt2}(1,0,0,1)$
> $\ket+\ket1 = \tfrac1{\sqrt2}(\ket0+\ket1)\ket1 = \tfrac1{\sqrt2}(\ket{01} + \ket{11})$: the amplitudes sit at indices 1 and 3. Option three is $\ket1\ket+$, which shows why the order of the factors matters.
:::

:::quiz multi
Which equalities hold for single-qubit states $\ket a,\ket b,\ket c,\ket d$?
- [x] $(\bra a\otimes\bra b)(\ket c\otimes\ket d) = \braket ac\,\braket bd$
- [ ] $\ket a\otimes\ket b = \ket b\otimes \ket a$
- [x] $\ket a \otimes(\ket b + \ket c) = \ket a\otimes\ket b + \ket a\otimes\ket c$
- [x] $(2\ket a)\otimes\ket b = \ket a\otimes(2\ket b)$
- [ ] $\ket a\otimes\ket b$ has 2 amplitudes
> The tensor product is bilinear, and scalars can move freely between the factors. It is not commutative. Two qubits have $2\times2 = 4$ amplitudes.
:::

## 3.4 The tensor product of operators

If $A$ acts on qubit 0 and $B$ on qubit 1 at the same time, the joint operator is $A\otimes B$, defined by $(A\otimes B)(\ket a\otimes\ket b) = A\ket a\otimes B\ket b$ and extended linearly. As a matrix it is the **Kronecker product**, in blocks:

$$A\otimes B = \begin{pmatrix} A_{00}B & A_{01}B\\ A_{10}B & A_{11}B\end{pmatrix}.$$

The rules that make tensor products easy:

| Rule | Statement |
|---|---|
| Mixed product | $(A\otimes B)(C\otimes D) = AC\otimes BD$ |
| Dagger | $(A\otimes B)^\dagger = A^\dagger\otimes B^\dagger$ |
| Inverse | $(A\otimes B)^{-1} = A^{-1}\otimes B^{-1}$ |
| Trace | $\Tr(A\otimes B) = \Tr A\cdot\Tr B$ |
| Eigenvalues | the products $\lambda_j(A)\mu_k(B)$ |
| Unitary ⊗ unitary | is unitary (by the mixed product and dagger rules) |

**One gate on one qubit of many.** A gate $U$ on qubit $k$ of $n$ is the operator $I^{\otimes k}\otimes U\otimes I^{\otimes(n-k-1)}$. A simulator never builds this $2^n\times2^n$ matrix; it uses the reshape trick from Module 01's project (`qc.apply_gate`). But writing it down is the right way to *reason* about the gate. Gates on different qubits commute, because $(U\otimes I)(I\otimes V) = U\otimes V = (I\otimes V)(U\otimes I)$.

**The Hadamard transform.** Applying $H$ to every one of $n$ qubits is $H^{\otimes n}$, and it has a beautiful closed form. Since $H\ket{x} = \tfrac1{\sqrt2}\sum_{y\in\{0,1\}}(-1)^{xy}\ket y$ for one bit,

$$H^{\otimes n}\ket{x} = \frac{1}{\sqrt{2^n}}\sum_{y\in\{0,1\}^n}(-1)^{x\cdot y}\ket y, \qquad x\cdot y = x_0y_0\oplus x_1y_1\oplus\cdots\oplus x_{n-1}y_{n-1}.$$

In particular $H^{\otimes n}\ket{0\cdots0}$ is the **uniform superposition** of all $2^n$ bit strings, the starting point of most algorithms in Part III. The sign pattern $(-1)^{x\cdot y}$ is the "Fourier transform over bit strings" that Deutsch–Jozsa, Bernstein–Vazirani and Simon exploit.

:::composer n=3 panels=state,probs,matrix panel=state
h q[0];
h q[1];
h q[2];
:::

```python
import numpy as np
from qc import H, I, X, kron, ket

H3 = kron(H, H, H)
print("H(x)H(x)H |000> =", np.round(H3 @ ket("000"), 4).real)
x = 0b101
col = np.array([(-1) ** bin(x & y).count("1") for y in range(8)]) / np.sqrt(8)
print("formula column for x = 101:", np.round(col, 4))
print("matches H^(x)3 |101>:", np.allclose(H3 @ ket("101"), col))
print("mixed product rule:", np.allclose(kron(H, X) @ kron(X, H), kron(H @ X, X @ H)))
print("X on qubit 1 of 3 = I(x)X(x)I flips the middle bit:", np.nonzero(kron(I, X, I) @ ket("000"))[0], "(index 2 = |010>)")
```

:::quiz single
Which operator applies $X$ to qubit 2 of a 3-qubit register (qubit 0 leftmost)?
- [ ] $X\otimes I\otimes I$
- [ ] $I\otimes X\otimes I$
- [x] $I\otimes I\otimes X$
- [ ] $X\otimes X\otimes X$
> In this course qubit $k$ is the $k$-th factor from the left. $I\otimes I\otimes X$ maps $\ket{000}\to\ket{001}$, flipping the least significant bit. In Qiskit's ordering the same gate would be written $X\otimes I\otimes I$.
:::

:::quiz multi
What can you conclude about $H^{\otimes n}\ket{x}$ for a bit string $x$?
- [x] Every one of the $2^n$ amplitudes has magnitude $2^{-n/2}$
- [x] The amplitude of $\ket y$ is negative exactly when $x\cdot y$ is odd
- [ ] It is the same state for every $x$
- [x] Applying $H^{\otimes n}$ again returns $\ket x$
- [ ] It is an entangled state
> All magnitudes are equal; only the signs depend on $x$, through the parity of $x\cdot y$. Since $H^2 = I$, $(H^{\otimes n})^2 = (H^2)^{\otimes n} = I$. It is a product state, $\bigotimes_k H\ket{x_k}$, so it is not entangled.
:::

:::exercise A gate on one qubit, as a big matrix
Write `gate_on(U, k, n)` that returns the $2^n\times2^n$ matrix of the single-qubit gate `U` acting on qubit `k` of `n` (qubit 0 leftmost): $I^{\otimes k}\otimes U\otimes I^{\otimes(n-k-1)}$.

```python starter
import numpy as np

def gate_on(U, k, n):
    return np.kron(U, np.eye(2 ** (n - 1)))
```

```python solution
import numpy as np

def gate_on(U, k, n):
    left = np.eye(2 ** k)
    right = np.eye(2 ** (n - k - 1))
    return np.kron(np.kron(left, U), right)
```

```python tests
import numpy as np
from qc import ket, X, H, Z, apply
check_close(gate_on(X, 2, 3) @ ket("000"), ket("001"), "X on qubit 2 of 3 maps |000> to |001>")
check_close(gate_on(X, 0, 3) @ ket("010"), ket("110"), "X on qubit 0 maps |010> to |110>")
rng = np.random.default_rng(3); psi = rng.normal(size=16) + 1j * rng.normal(size=16)
check_close(gate_on(H, 1, 4) @ psi, apply(psi, H, 1), "H on qubit 1 of 4 agrees with the reshape method qc.apply")
check_close(gate_on(Z, 0, 1), Z, "n = 1: the gate itself")
check(gate_on(X, 3, 5).shape == (32, 32), "the result is 2^n x 2^n")
```

**Line by line.**

- `np.eye(2 ** k)` is $I^{\otimes k}$: the tensor product of $k$ identities is the identity of dimension $2^k$. For $k=0$ it is the $1\times1$ matrix $[1]$, and `np.kron` with it changes nothing, so the edge cases need no special code.
- `np.kron(np.kron(left, U), right)` builds $I^{\otimes k}\otimes U\otimes I^{\otimes(n-k-1)}$ in qubit order. The starter always acts on qubit 0, which is the classic "wrong qubit" bug.
- The third test compares with `qc.apply`, which never builds the matrix. Both must agree on a random state. This big-matrix approach costs $O(4^n)$ memory, which is why simulators use reshaping instead.
:::

:::exercise The Hadamard transform from its formula
Write `hadamard_column(x, n)` that returns the state $H^{\otimes n}\ket{x}$ (for an integer $0\le x<2^n$) **directly from the formula** $\frac1{\sqrt{2^n}}\sum_y (-1)^{x\cdot y}\ket y$, without building any matrix. `bin(v).count("1")` counts the 1 bits of an integer, and `x & y` is bitwise AND.

```python starter
import numpy as np

def hadamard_column(x, n):
    N = 2 ** n
    return np.ones(N) / np.sqrt(N)
```

```python solution
import numpy as np

def hadamard_column(x, n):
    N = 2 ** n
    signs = [(-1) ** bin(x & y).count("1") for y in range(N)]
    return np.array(signs, dtype=complex) / np.sqrt(N)
```

```python tests
import numpy as np
from qc import H, kron, basis
for n in (1, 2, 4):
    Hn = kron(*([H] * n))
    ok = all(np.allclose(hadamard_column(x, n), Hn @ basis(x, n)) for x in range(2 ** n))
    check(ok, f"matches the Kronecker product H^(x){n} on every basis state")
check_close(hadamard_column(0, 3), np.ones(8) / np.sqrt(8), "x = 0 gives the uniform superposition")
check_close(np.vdot(hadamard_column(5, 3), hadamard_column(6, 3)), 0, "different x give orthogonal states")
```

**Line by line.**

- `x & y` keeps the bit positions where both $x$ and $y$ have a 1; counting those 1s gives $\sum_k x_ky_k$, and its parity is $x\cdot y$. Since bitwise AND doesn't care how we number positions, the qubit-ordering convention cannot go wrong here.
- `(-1) ** count` is $+1$ for an even count and $-1$ for an odd one.
- Dividing by $\sqrt{N}$ normalises. The orthogonality test reflects that $H^{\otimes n}$ is unitary: its columns are orthonormal.
:::

## 3.5 Product states and a first look at entanglement

A two-qubit state $\ket\psi = \sum_{ab}c_{ab}\ket{ab}$ is a **product state** if it can be written as $\ket a\otimes\ket b$. Arrange its amplitudes in a $2\times2$ matrix $C = \begin{pmatrix}c_{00}&c_{01}\\c_{10}&c_{11}\end{pmatrix}$. A product state has $c_{ab} = a_ab_b$, so $C = \vec a\,\vec b^{\,T}$ is an outer product of two vectors, a **rank-1** matrix. Therefore

$$\ket\psi \text{ is a product state} \iff \det C = c_{00}c_{11} - c_{01}c_{10} = 0 .$$

States that are not products are **entangled**. The Bell state $\tfrac1{\sqrt2}(\ket{00}+\ket{11})$ has $\det C = \tfrac12 \ne 0$: no choice of single-qubit states reproduces it. Its two qubits have no individual state of their own. Module 07 develops this (the Schmidt decomposition and the entanglement entropy); here, notice only that **most** states of many qubits are entangled. Products form a tiny, $2n$-dimensional corner of a $2^n$-dimensional space.

:::exercise Product or entangled?
Write `is_product(psi, tol=1e-9)` for a two-qubit state (a length-4 vector) that returns `True` if it is a product state and `False` if it is entangled, using the determinant test.

```python starter
import numpy as np

def is_product(psi, tol=1e-9):
    return True
```

```python solution
import numpy as np

def is_product(psi, tol=1e-9):
    C = np.asarray(psi, dtype=complex).reshape(2, 2)
    return bool(abs(C[0, 0] * C[1, 1] - C[0, 1] * C[1, 0]) < tol)
```

```python tests
import numpy as np
from qc import ket, bell, kron
check(is_product(ket("+1")), "|+>|1> is a product state")
check(not is_product(bell(0)), "the Bell state (|00> + |11>)/sqrt2 is entangled")
check(not is_product(bell(3)), "the singlet (|01> - |10>)/sqrt2 is entangled")
rng = np.random.default_rng(0); a = rng.normal(size=2) + 1j * rng.normal(size=2); b = rng.normal(size=2) + 1j * rng.normal(size=2)
check(is_product(kron(a, b) / np.linalg.norm(kron(a, b))), "a random product state is recognised")
check(not is_product(np.array([1, 1, 1, -1]) / 2), "(|00> + |01> + |10> - |11>)/2 is entangled")
check(is_product(np.array([1, 1, 1, 1]) / 2), "the uniform superposition |++> is a product state")
```

**Line by line.**

- `.reshape(2, 2)` turns the vector $(c_{00}, c_{01}, c_{10}, c_{11})$ into the matrix with rows indexed by qubit 0 and columns by qubit 1. This works because qubit 0 is the most significant index bit.
- The determinant $c_{00}c_{11} - c_{01}c_{10}$ vanishes exactly for rank-1 (product) matrices. We compare with a tolerance because floating-point products are never exactly zero.
- The state $\tfrac12(\ket{00}+\ket{01}+\ket{10}-\ket{11})$ looks "spread out" like $\ket{++}$, yet it is entangled ($\det = -\tfrac14-\tfrac14 = -\tfrac12$). It is what a CZ gate makes from $\ket{++}$ (Module 07).
:::

:::challenge A two-qubit product state
target: state:|10>-|11>
gates: h,x
max: 3
n: 2

Prepare $\ket1\otimes\ket- = \tfrac1{\sqrt2}(\ket{10}-\ket{11})$ from $\ket{00}$.

```qasm solution
x q[0];
x q[1];
h q[1];
```
A product state can be prepared one qubit at a time. Qubit 0 needs $\ket1$: one $X$. Qubit 1 needs $\ket- = H\ket1$: $X$ then $H$. The gates on different qubits commute, so their order across qubits doesn't matter, only the order on each wire.
:::

:::challenge All eight bit strings at once
target: state:|000>+|001>+|010>+|011>+|100>+|101>+|110>+|111>
gates: h,x
max: 3
n: 3

Prepare the uniform superposition of all eight 3-bit strings using at most three gates.

```qasm solution
h q[0];
h q[1];
h q[2];
```
$H^{\otimes3}\ket{000} = \ket{+}\ket+\ket+ = \tfrac1{\sqrt8}\sum_{y}\ket y$. Three gates create $2^3$ equal amplitudes; for $n$ qubits, $n$ gates create $2^n$. This is the opening move of most algorithms in Part III.
:::

:::challenge Relative phases on two qubits
target: state:|00>-|01>+i|10>-i|11>
gates: h,x,s,z
max: 4
n: 2

Prepare $\tfrac12(\ket{00} - \ket{01} + i\ket{10} - i\ket{11})$. First factor it as a tensor product of two single-qubit states.

```qasm solution
h q[0];
s q[0];
x q[1];
h q[1];
```
The amplitudes are $c_{ab} = \alpha_a\beta_b$ with $\vec\alpha \propto (1, i)$ and $\vec\beta\propto (1,-1)$, so the state is $\ket{+i}\otimes\ket{-}$. (Check: $C = \tfrac12\begin{pmatrix}1&-1\\ i&-i\end{pmatrix}$ has $\det C = \tfrac14\big(1\cdot(-i) - (-1)\cdot i\big) = 0$, so it is a product.) $\ket{+i} = SH\ket0$ and $\ket- = HX\ket0$.
:::

## 3.6 Expectation values of multi-qubit observables

Tensor products of Paulis, called **Pauli strings** such as $Z\otimes Z$ (written $ZZ$), are the standard observables on many qubits. Their expectation values are computed as $\bra\psi P\ket\psi$. For example, $\bra{\Phi^+}ZZ\ket{\Phi^+} = 1$ for the Bell state, because both its terms $\ket{00}$ and $\ket{11}$ have even parity, while $\bra{\Phi^+}ZI\ket{\Phi^+} = 0$. The qubits are perfectly correlated, but each one alone looks random. That correlation-without-individual-information is a fingerprint of entanglement.

:::exercise Expectation values of Pauli strings
Write `pauli_expectation(psi, s)` that returns the real number $\bra\psi P_s\ket\psi$, where `s` is a string such as `"ZZ"` or `"XIY"` and $P_s$ is the tensor product of the named Paulis (character $k$ acts on qubit $k$). Build $P_s$ with `np.kron`.

```python starter
import numpy as np

PAULI = {"I": np.eye(2), "X": np.array([[0, 1], [1, 0]]),
         "Y": np.array([[0, -1j], [1j, 0]]), "Z": np.diag([1, -1])}

def pauli_expectation(psi, s):
    return 0.0
```

```python solution
import numpy as np

PAULI = {"I": np.eye(2), "X": np.array([[0, 1], [1, 0]]),
         "Y": np.array([[0, -1j], [1j, 0]]), "Z": np.diag([1, -1])}

def pauli_expectation(psi, s):
    P = np.array([[1]], dtype=complex)
    for c in s:
        P = np.kron(P, PAULI[c])
    psi = np.asarray(psi, dtype=complex)
    return float(np.real(np.vdot(psi, P @ psi)))
```

```python tests
import numpy as np
from qc import bell, ket, Circuit
b = bell(0)
check_close(pauli_expectation(b, "ZZ"), 1, "<ZZ> = 1 for (|00>+|11>)/sqrt2")
check_close(pauli_expectation(b, "XX"), 1, "<XX> = 1 for (|00>+|11>)/sqrt2")
check_close(pauli_expectation(b, "YY"), -1, "<YY> = -1 for (|00>+|11>)/sqrt2")
check_close(pauli_expectation(b, "ZI"), 0, "<ZI> = 0: each qubit alone is random")
check_close(pauli_expectation(ket("+0"), "XZ"), 1, "<XZ> = 1 for |+0>")
psi = Circuit(3).h(0).cx(0, 1).ry(0.7, 2).state()
check_close(pauli_expectation(psi, "ZZZ"), np.cos(0.7), "<ZZZ> on a 3-qubit state")
check(isinstance(pauli_expectation(b, "XX"), float), "returns a float")
```

**Line by line.**

- `P = np.array([[1]])` is the $1\times1$ identity, the neutral element of the Kronecker product, so the loop needs no special first case.
- `np.kron(P, PAULI[c])` appends the next factor on the right, so character $k$ of the string ends up acting on qubit $k$.
- `np.vdot(psi, P @ psi)` computes $\bra\psi P\ket\psi$ (with the conjugate on the bra). For a Hermitian $P$ it is real; `np.real` removes the rounding-level imaginary part.
- For the Bell state, $\langle YY\rangle = -1$ because $Y\otimes Y\ket{00} = (i)(i)\ket{11} = -\ket{11}$: the phases of $Y$ matter.
:::

## 3.7 Probability theory in the same clothes

Much that looks strange about tensor products is not quantum at all. Compare an ordinary random bit with a qubit:

| | Random bits | Qubits |
|---|---|---|
| State | probabilities $(p_0, p_1)$, $p_i\ge0$, $\sum p_i = 1$ | amplitudes $(a_0, a_1)$, $\sum|a_i|^2 = 1$ |
| Two systems | $p\otimes q$, four entries | $a\otimes b$, four entries |
| Allowed changes | **stochastic** matrices: columns add up to 1 | **unitary** matrices |
| Change only the first system | $M\otimes I$ | $U\otimes I$ |
| Not a product | *correlated* | *entangled* |
| Cancelling possible? | no, all entries are positive | **yes** |

So "$n$ systems need $2^n$ numbers" holds for coins as well. Nobody would say that a hundred coins calculate with $2^{100}$ values at once. What's really new in the right column is the last row: amplitudes can cancel, and that allows interference and correlations that no coins can show (Module 11).

```python
import numpy as np

flip = np.array([[0.5, 0.5], [0.5, 0.5]])                   # toss the coin again
H = np.array([[1, 1], [1, -1]]) / np.sqrt(2)
start = np.array([1, 0])
print("coin tossed twice :", flip @ flip @ start)            # still random
print("Hadamard twice    :", np.round((H @ H @ start) ** 2, 12))   # certain again
```

:::quiz single
Two coins are glued together so that they always land on the same side: $p = (\tfrac12, 0, 0, \tfrac12)$. What does this show?
- [ ] They're entangled
- [x] Perfect correlation in *one* basis is possible without quantum mechanics
- [ ] $p$ is a product of two distributions
- [ ] It violates a Bell inequality
> The Bell state $\tfrac1{\sqrt2}(\ket{00}+\ket{11})$ gives the same results in the $Z$ basis. It differs because the correlation is still perfect after both sides change to another basis (Module 7).
:::

:::exercise Noise on one of several bits
Write `noisy(p, k, eps)`: $p$ is a probability vector for $n$ bits (bit 0 leftmost). Bit $k$ is flipped with probability `eps`, and the others stay as they are. Return the new vector.
:::hint Hint
Build $I\otimes\cdots\otimes M\otimes\cdots\otimes I$ with $M = \begin{pmatrix}1-\epsilon&\epsilon\\\epsilon&1-\epsilon\end{pmatrix}$, or reshape.
:::

```python starter
import numpy as np

def noisy(p, k, eps):
    p = np.asarray(p, dtype=float)
    return (1 - eps) * p + eps * p[::-1]
```

```python solution
import numpy as np

def noisy(p, k, eps):
    p = np.asarray(p, dtype=float)
    n = int(np.log2(p.size))
    M = np.array([[1 - eps, eps], [eps, 1 - eps]])
    t = p.reshape(2 ** k, 2, 2 ** (n - k - 1))
    return np.einsum("ab,xby->xay", M, t).reshape(-1)
```

```python tests
import numpy as np
check_close(noisy([1, 0], 0, 0.1), [0.9, 0.1], "one bit")
check_close(noisy([1, 0, 0, 0], 1, 0.25), [0.75, 0.25, 0, 0], "the second of two bits")
check_close(noisy([0.5, 0, 0, 0.5], 0, 0.5), [0.25] * 4, "full noise destroys the correlation")
rng = np.random.default_rng(0); q = rng.random(16); q /= q.sum()
check_close(noisy(q, 2, 0.3).sum(), 1, "probabilities still add up to 1")
check_close(noisy(noisy(q, 2, 0.2), 0, 0.1), noisy(noisy(q, 0, 0.1), 2, 0.2), "noise on different bits commutes")
```

**Line by line.** The reshape splits the index into "bits before $k$", "bit $k$" and "bits after $k$", because bit 0 is the most significant. `einsum` applies $M$ to the middle index only. It's the method you'd use for a gate on one qubit. The starter flipped *all* bits together.
:::

## This module on one page

- $\ket\psi$ is a column, $\bra\psi$ its conjugate row, $\braket\phi\psi$ a number, $\ketbra\phi\psi$ a matrix.
- $n$ qubits need $2^n$ amplitudes. Qubit 0 is the leftmost here.
- $(A\otimes B)(C\otimes D) = AC\otimes BD$.
- A state is entangled if it can't be written as a product.
- $\expval{A} = \bra\psi A\ket\psi$ is the average of many measurements.

**Common mistakes**

| Mistake | Better |
|---|---|
| Adding dimensions instead of multiplying them | $2\cdot2\cdot2 = 2^3$ |
| $\ket{01} = \ket{10}$ | the order matters |
| Normalising twice, or not at all | check $\braket\psi\psi = 1$ |

## Challenge questions

**1.** Show that $(A\otimes B)(C\otimes D) = AC\otimes BD$ by checking it on product vectors.

:::answer Answer
On a product vector, $(A\otimes B)(C\otimes D)(\ket u\otimes\ket v) = (A\otimes B)(C\ket u\otimes D\ket v) = AC\ket u\otimes BD\ket v = (AC\otimes BD)(\ket u\otimes\ket v)$. Product vectors $\ket{j}\otimes\ket k$ form a basis, and both sides are linear, so they agree everywhere. Consequences: tensor products of unitaries are unitary, $(U\otimes V)^\dagger(U\otimes V) = U^\dagger U\otimes V^\dagger V = I\otimes I$; and gates on different qubits commute.
:::

**2.** Count: how many real parameters describe a general state of $n$ qubits, and how many describe a product state? Use this to argue that almost all states are entangled.

:::answer Answer
A general state has $2^n$ complex amplitudes, $2^{n+1}$ real numbers, minus 1 for normalisation and 1 for the global phase: $2^{n+1}-2$. A single qubit needs 2 real parameters (its Bloch-sphere angles, Module 04), so a product state needs $2n$. For $n = 10$ that is 20 versus 2046. Product states form a lower-dimensional subset, which has measure zero: a randomly chosen state is entangled with probability 1. Most states are in fact *highly* entangled (Page's theorem: a random state's half-system entropy is close to maximal).
:::

**3.** Find all two-qubit states that are unchanged (up to global phase) by $H\otimes H$.

:::answer Answer
These are the eigenvectors of $H\otimes H$. $H$ has eigenvalues $\pm1$ with eigenvectors $\ket{h_\pm}$ (the states at angle $\pm$ halfway between the $z$ and $x$ axes of the Bloch sphere). So $H\otimes H$ has eigenvalue $+1$ on the span of $\ket{h_+h_+}$ and $\ket{h_-h_-}$, and $-1$ on the span of $\ket{h_+h_-}$ and $\ket{h_-h_+}$. "Unchanged up to global phase" means any eigenvector: any state in one of these two 2-dimensional eigenspaces. That includes entangled ones such as $\tfrac1{\sqrt2}(\ket{h_+h_+} + \ket{h_-h_-})$, which equals the Bell state $\ket{\Phi^+}$, because $H$ is real and symmetric and $\ket{\Phi^+}$ is invariant under $U\otimes \bar U$ for every unitary $U$.
:::

**4.** In Qiskit's convention qubit 0 is the *least* significant bit. If a NumPy vector `v` uses this course's convention, how do you convert it to Qiskit's?

:::answer Answer
Reverse the order of the qubits: `v.reshape([2]*n).transpose(range(n-1, -1, -1)).reshape(-1)`. For bit strings, reverse them: `'011'` here is `'110'` in Qiskit. For operators, $A_0\otimes A_1\otimes\cdots$ becomes $\cdots\otimes A_1\otimes A_0$. Qiskit's `Statevector.reverse_qargs()` does this; the course's test suite uses it to compare against Qiskit.
:::

## Plan your project: the Walsh–Hadamard transform and Boolean Fourier analysis

The matrix $H^{\otimes n}$ is the **Walsh–Hadamard transform**, the Fourier transform for functions on bit strings. Classically it can be applied in $O(N\log N)$ time, like the FFT; a quantum computer applies it with $n$ gates. You will implement the fast classical version, use it to analyse Boolean functions, and see how a quantum computer **samples** the same spectrum, which is the heart of the Deutsch–Jozsa and Bernstein–Vazirani algorithms (Module 13).

**What to build.**

1. `fwht(v)`: the fast Walsh–Hadamard transform, normalised so it equals $H^{\otimes n}v$. Verify it against the Kronecker product for $n\le 6$, and time both for $n$ up to 20.
2. For a Boolean function $f:\{0,1\}^n\to\{0,1\}$, its **Fourier spectrum** $\hat f(s) = \frac{1}{2^n}\sum_x(-1)^{f(x)+s\cdot x}$. Compute it with `fwht` for parity ($f(x) = s^*\cdot x$), majority on 3 bits, AND on 3 bits, and a constant function.
3. The **quantum sampler**: build the state $\frac{1}{\sqrt{2^n}}\sum_x (-1)^{f(x)}\ket x$, apply $H^{\otimes n}$ with `qc.Circuit` or `qc.apply`, and sample. Show that outcome $s$ appears with probability $\hat f(s)^2$.

**Plan before you code.**

- Look at $H\otimes H$ as a $4\times4$ matrix. How can it be computed as two passes of $2\times2$ "butterflies"?
- Why is $\sum_s \hat f(s)^2 = 1$? (Parseval: the transform is unitary.)
- For the parity function $f(x) = s^*\cdot x$, what is the spectrum? What does a single quantum measurement reveal?

**Milestones.** (1) `fwht` with a correctness test. (2) Timing: kron versus fast. (3) Spectra of the four functions. (4) The quantum sampler, with frequencies matching $\hat f(s)^2$.

:::answer Full solution with line-by-line explanation
```python
import time
import numpy as np
from qc import H, kron, apply, sample


def fwht(v):
    a = np.array(v, dtype=complex)
    N = a.size
    h = 1
    while h < N:
        a = a.reshape(-1, 2, h)                  # blocks of 2h: (first half, second half)
        top, bottom = a[:, 0, :].copy(), a[:, 1, :].copy()
        a[:, 0, :], a[:, 1, :] = top + bottom, top - bottom
        a = a.reshape(N)
        h *= 2
    return a / np.sqrt(N)


# 1. correctness against the Kronecker product
rng = np.random.default_rng(0)
for n in range(1, 7):
    v = rng.normal(size=2 ** n) + 1j * rng.normal(size=2 ** n)
    assert np.allclose(fwht(v), kron(*([H] * n)) @ v)
print("fwht == H^(x)n for n = 1..6")

# timing
for n in (10, 12, 14, 20):
    v = rng.normal(size=2 ** n)
    t0 = time.perf_counter(); fwht(v); t1 = time.perf_counter()
    msg = f"n = {n:2d}: fast {1e3 * (t1 - t0):7.2f} ms"
    if n <= 12:
        M = kron(*([H] * n)); t2 = time.perf_counter(); M @ v; t3 = time.perf_counter()
        msg += f", dense matrix-vector {1e3 * (t3 - t2):8.2f} ms (matrix: {M.nbytes / 2**20:.0f} MiB)"
    print(msg)


# 2. Fourier spectra of Boolean functions
def spectrum(f, n):
    signs = np.array([(-1) ** f(x) for x in range(2 ** n)], dtype=float)
    return np.real(fwht(signs)) / np.sqrt(2 ** n)     # hat f(s) = 2^-n sum_x (-1)^(f(x) + s.x)

n = 3
popcount = lambda x: bin(x).count("1")
funcs = {
    "parity with s*=101": lambda x: popcount(x & 0b101) % 2,
    "majority": lambda x: int(popcount(x) >= 2),
    "AND": lambda x: int(x == 0b111),
    "constant 0": lambda x: 0,
}
for name, f in funcs.items():
    fh = spectrum(f, n)
    print(f"{name:20s}", " ".join(f"{format(s, '03b')}:{fh[s]:+.3f}" for s in range(8) if abs(fh[s]) > 1e-12),
          f"  sum of squares = {np.sum(fh ** 2):.3f}")


# 3. the quantum sampler
def quantum_sample(f, n, shots, seed=1):
    psi = np.array([(-1) ** f(x) for x in range(2 ** n)], dtype=complex) / np.sqrt(2 ** n)
    for q in range(n):
        psi = apply(psi, H, q)
    return sample(psi, shots, seed=seed)

for name in ("parity with s*=101", "majority"):
    counts = quantum_sample(funcs[name], n, 4000)
    fh = spectrum(funcs[name], n)
    print(name, {k: (v, round(fh[int(k, 2)] ** 2 * 4000)) for k, v in counts.items()}, "(observed, predicted)")
```

**`fwht`, the butterfly.** $H^{\otimes n} = \prod_k (I\otimes\cdots\otimes H\otimes\cdots\otimes I)$: one Hadamard per qubit, in any order. Applying $H$ to the qubit with bit weight $h$ pairs each index $i$ (bit clear) with $i+h$ (bit set) and replaces the pair $(a, b)$ by $(a+b, a-b)$; the $1/\sqrt2$ factors are collected at the end as $1/\sqrt N$. `a.reshape(-1, 2, h)` arranges the vector so that `a[:, 0, :]` holds every "bit clear" partner and `a[:, 1, :]` its "bit set" partner, so one vectorised line does all $N/2$ butterflies. The `.copy()` calls matter: without them, `top` and `bottom` would be views, and the first assignment would corrupt the second. The loop runs $n = \log_2N$ times with $O(N)$ work each: $O(N\log N)$ in total, against $O(N^2)$ for the dense matrix.

**The timing.** At $n = 12$ the dense matrix holds $4096^2$ complex numbers (256 MiB); at $n=20$ it would need 16 TiB. The fast transform handles $n=20$ (a million entries) in tens of milliseconds. A quantum computer does it with 20 gates, but cannot read the result out; it can only sample from it.

**`spectrum`.** $\hat f(s) = 2^{-n}\sum_x (-1)^{f(x)}(-1)^{s\cdot x}$ is $2^{-n/2}$ times the $s$-th entry of $H^{\otimes n}$ applied to the sign vector $(-1)^{f(x)}$. Hence `fwht(signs) / sqrt(2**n)`.

**The results.**

- Parity with $s^* = 101$ has a single coefficient, $\hat f(101) = +1$, because $(-1)^{f(x)} = (-1)^{s^*\cdot x}$ is itself a Walsh function.
- The constant function has only $\hat f(000) = 1$.
- Majority has weight on the three single-bit strings and on $111$: $\hat f = +0.5$ at $001, 010, 100$ and $-0.5$ at $111$.
- AND is spread over all eight strings ($\pm0.25$, plus $0.75$ at $000$).

In every case the squares sum to 1 (Parseval).

**The quantum sampler.** The state $\frac1{\sqrt N}\sum_x(-1)^{f(x)}\ket x$ is what a **phase oracle** makes from the uniform superposition (Module 13). After $H^{\otimes n}$ its amplitudes are exactly $\hat f(s)$, so measuring gives $s$ with probability $\hat f(s)^2$, and the observed counts match the predictions. For parity this means **one** measurement returns the hidden string $s^* = 101$ with certainty: that is the Bernstein–Vazirani algorithm. A classical algorithm needs $n$ queries to learn $s^*$. For a constant function the outcome is always $000$, and for a balanced function it is never $000$: that is Deutsch–Jozsa.
:::

## The research frontier

- **Boolean Fourier analysis** (O'Donnell, *Analysis of Boolean Functions*) underpins learning theory and property testing. Quantum algorithms sample the spectrum $\hat f(s)^2$ directly, which gives quantum speed-ups for learning functions with sparse spectra, an active area in quantum learning theory.
- **Tensor-network diagrams** (Penrose notation) generalise Dirac notation to many-body states. They are the working language of quantum circuits, error-correcting codes and classical simulation (Module 33). Biamonte and Bergholm's tutorial "Tensor networks in a nutshell" is a gentle start.
- **Graphical calculi** such as the ZX-calculus rewrite circuits as diagrams with complete equational rules, and are used for circuit optimisation and compiling to error-corrected hardware.

**Read next.** Nielsen and Chuang, Sections 2.1.7–2.1.8. Dirac, *The Principles of Quantum Mechanics*, Chapter 1. Coecke and Kissinger, *Picturing Quantum Processes*, for the diagrammatic view.

## Five books, one chapter

:::merge
all: Kets for states, tensor products for several systems, and a clear sense of what can't be factorised.
gentle | is the most careful guide: product states, bases and common traps, with an appendix on the likeness to probability (section 3.7 here).
wong | multiplies everything out with small numbers.
hidary | has a chapter on the notation and nothing else.
nc | states it all in a few dense pages.
differ: The order of the qubits differs between books and programs. Nielsen and Chuang, and this course, put the first qubit on the left. Qiskit puts it on the right.
:::

**Further reading on this topic**

:::books
mermin | Chapter 1 | Many qubits, introduced through classical bits
yanofsky | Chapters 2 to 4 | The same mathematics for computer scientists
:::
