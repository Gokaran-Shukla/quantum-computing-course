---
title: "Block Encodings, QSVT and Linear Systems"
part: Part III · Quantum Algorithms
focus: ★★ Important
time: 10 h
summary: The modern language of quantum algorithms. Block encodings put non-unitary matrices inside unitaries; linear combinations of unitaries build them. Quantum signal processing turns a sequence of phases into a polynomial transformation of one qubit's rotation angle, and the quantum singular value transformation lifts this to the singular values of any block-encoded matrix, unifying amplitude amplification, Hamiltonian simulation, phase estimation and matrix inversion. Then the HHL linear-systems algorithm, its fine print, its optimal successors, and dequantisation. Project - HHL built gate by gate for a 4×4 linear system, with phase estimation, the controlled eigenvalue-inversion rotation and uncomputation, compared with the classical solution.
tag: One framework that contains nearly all quantum algorithms: polynomials of matrices.
first: 1,2,4
---

Quantum computers apply unitaries, but most of linear algebra is about matrices that are not unitary: Hamiltonians, inverses, projectors, data matrices. **Block encodings** embed such a matrix as one block of a larger unitary. The **quantum singular value transformation** (QSVT) then applies almost any polynomial to that matrix, using a sequence of single-qubit phases. Gilyén, Su, Low and Wiebe (2019) showed that this one framework contains most known quantum algorithms, which is why it has been called a "grand unification" of quantum algorithms (Martyn, Rossi, Tan and Chuang 2021).

:::start
plain: A piano tuner can reach every pitch by turning one peg back and forth. Quantum signal processing does that with a number: by alternating two simple rotations, you can apply almost any polynomial to it, even when the "number" is a huge matrix.
can: explain what a block encoding is
can: say how polynomials appear in a circuit
can: judge the fine print of quantum linear algebra
words: block encoding, singular value, polynomial approximation, quantum signal processing, condition number, linear system, HHL algorithm
:::

## 20.1 Block encodings

A unitary $U$ on $a + n$ qubits is an **$(\alpha, a, \epsilon)$-block encoding** of an $n$-qubit matrix $A$ if

$$\big\|A - \alpha\,(\bra{0^a}\otimes I)\,U\,(\ket{0^a}\otimes I)\big\|\le\epsilon,\qquad U = \begin{pmatrix}A/\alpha & \cdot\\ \cdot & \cdot\end{pmatrix}.$$

Apply $U$ to $\ket{0^a}\ket\psi$ and measure the ancillas: with outcome $0^a$, the system is left in $A\ket\psi/\norm{A\ket\psi}$, with probability $\norm{A\ket\psi}^2/\alpha^2$. The **normalisation** $\alpha\ge\norm A$ is the price: larger $\alpha$ means a smaller success probability, and more repetitions or amplification.

**How to build one.** For $A = \sum_ja_jU_j$ with $a_j > 0$, the LCU construction of Module 19 is a block encoding with $\alpha = \sum_ja_j$:

$$U = (\mathrm{PREP}^\dagger\otimes I)\;\mathrm{SELECT}\;(\mathrm{PREP}\otimes I).$$

Other constructions exist for sparse matrices (with oracles for the positions and values of non-zero entries), for density matrices (via purification) and for data stored in QRAM. Block encodings compose: products of block encodings block-encode products ($\alpha$s multiply), and LCUs of block encodings block-encode linear combinations.

:::challenge Block-encode (X + Z)/2
target: qasm:qreg q[2]; h q[0]; x q[0]; cx q[0],q[1]; x q[0]; cz q[0],q[1]; h q[0];
gates: h,x,cx,cz
max: 6
n: 2

Build an LCU block encoding of $A = X + Z$ with $\alpha = 2$ on qubit 1, using qubit 0 as the ancilla: PREPARE puts the ancilla into $\ket+$ (equal weights), SELECT applies $X$ when the ancilla is $\ket0$ and $Z$ when it is $\ket1$, and $\mathrm{PREP}^\dagger$ undoes PREPARE.

```qasm solution
h q[0];
x q[0];
cx q[0],q[1];
x q[0];
cz q[0],q[1];
h q[0];
```
$H$ prepares $\frac{1}{\sqrt2}(\ket0 + \ket1)$. The controlled-$X$ conditioned on the ancilla being $\ket0$ is a CNOT sandwiched by $X$ gates on the control; the CZ applies $Z$ when the ancilla is $\ket1$. A final $H$ is $\mathrm{PREP}^\dagger$. The top-left $2\times2$ block of this unitary is $\frac12(X+Z) = \frac{1}{\sqrt2}H$, the Hadamard gate divided by $\sqrt2$: post-selecting the ancilla on $\ket0$ applies a Hadamard to qubit 1, and succeeds with probability ½.
:::

:::exercise Build an LCU block encoding
Write `lcu_block_encoding(coeffs, unitaries)` for $A = \sum_jc_jU_j$ with $m = 2^k$ terms and real $c_j$ (absorb negative signs into the unitaries). Return the full matrix $W = (\mathrm{PREP}^\dagger\otimes I)\,\mathrm{SELECT}\,(\mathrm{PREP}\otimes I)$ (ancilla first) and $\alpha$. PREP can be any unitary whose first column is $\big(\sqrt{|c_j|/\alpha}\big)_j$; build one with a QR decomposition.

```python starter
import numpy as np

def lcu_block_encoding(coeffs, unitaries):
    return np.eye(2), 1.0
```

```python solution
import numpy as np

def lcu_block_encoding(coeffs, unitaries):
    m, d = len(coeffs), unitaries[0].shape[0]
    alpha = sum(abs(c) for c in coeffs)
    Us = [np.sign(c) * U if c != 0 else U for c, U in zip(coeffs, unitaries)]   # absorb signs
    v = np.sqrt(np.abs(coeffs) / alpha)
    M = np.column_stack([v, np.random.default_rng(0).normal(size=(m, m - 1))])
    prep, _ = np.linalg.qr(M)
    prep *= np.sign(prep[:, 0] @ v)                   # make the first column +v, not -v
    select = np.zeros((m * d, m * d), dtype=complex)
    for j, U in enumerate(Us):
        select[j * d:(j + 1) * d, j * d:(j + 1) * d] = U
    P = np.kron(prep, np.eye(d))
    return P.conj().T @ select @ P, alpha
```

```python tests
import numpy as np
X = np.array([[0, 1], [1, 0]], dtype=complex); Z = np.diag([1.0, -1]).astype(complex); Y = np.array([[0, -1j], [1j, 0]]); I = np.eye(2)
W, a = lcu_block_encoding([1, 1], [X, Z])
check(np.allclose(W.conj().T @ W, np.eye(4)), "W is unitary")
check_close(a * W[:2, :2], X + Z, "top-left block times alpha = X + Z")
H = 0.5 * np.kron(Z, Z) - 0.3 * np.kron(X, I) + 0.2 * np.kron(I, Y) + 0.1 * np.kron(X, X)
W, a = lcu_block_encoding([0.5, -0.3, 0.2, 0.1], [np.kron(Z, Z), np.kron(X, I), np.kron(I, Y), np.kron(X, X)])
check(np.isclose(a, 1.1), "alpha = sum of |c_j|")
check_close(a * W[:4, :4], H, "4-term, 2-qubit Hamiltonian block-encoded")
```

**Line by line.** $\alpha$ is the 1-norm of the coefficients. Negative coefficients are handled by flipping the sign of their unitary, which stays unitary. The QR decomposition of a matrix whose first column is $v$ returns an orthonormal basis whose first vector is $\pm v$; fixing the sign gives PREP with $\mathrm{PREP}\ket0 = \sum_j\sqrt{|c_j|/\alpha}\ket j$. SELECT is block diagonal (one block per ancilla value). In the product, the top-left block is $\sum_j\frac{|c_j|}{\alpha}\,\mathrm{sgn}(c_j)U_j = A/\alpha$, because $\bra0\mathrm{PREP}^\dagger\ket j = \sqrt{|c_j|/\alpha}$ appears twice.
:::

## 20.2 Quantum signal processing

Take one qubit and a **signal rotation** with unknown angle, $W(x) = e^{i\arccos(x)X} = \begin{pmatrix}x & i\sqrt{1-x^2}\\ i\sqrt{1-x^2} & x\end{pmatrix}$, and interleave it with **phase rotations** $e^{i\phi_kZ}$ that we choose:

$$U_\Phi(x) = e^{i\phi_0Z}\prod_{k=1}^{d}W(x)\,e^{i\phi_kZ} = \begin{pmatrix}P(x) & iQ(x)\sqrt{1-x^2}\\ iQ^*(x)\sqrt{1-x^2} & P^*(x)\end{pmatrix}.$$

**Theorem (QSP).** For any phases, $P$ is a polynomial of degree at most $d$ with parity $d \bmod 2$, and $|P(x)|\le1$ on $[-1,1]$. Conversely, for any real polynomial $f$ of degree $d$ with that parity and $|f(x)|\le1$ on $[-1,1]$, there exist phases with $\mathrm{Re}\,P = f$.

With all phases zero, $U_\Phi = W^d = e^{id\arccos(x)X}$, so $P(x) = \cos(d\arccos x) = T_d(x)$, the Chebyshev polynomial. The phases sculpt that polynomial into almost anything. Try it:

:::widget qsp
:::

Finding phases is a classical pre-computation. Gradient-based optimisation (Dong, Meng, Whaley and Lin 2021) works for degrees in the thousands, and stable direct methods exist too.

:::exercise The QSP polynomial
Write `qsp_poly(phases, x)` returning the complex number $P(x) = \bra0U_\Phi(x)\ket0$ for the convention above.

```python starter
import numpy as np

def qsp_poly(phases, x):
    return 0j
```

```python solution
import numpy as np

def qsp_poly(phases, x):
    s = np.sqrt(1 - x * x)
    W = np.array([[x, 1j * s], [1j * s, x]])
    def ph(p):
        return np.diag([np.exp(1j * p), np.exp(-1j * p)])
    U = ph(phases[0])
    for p in phases[1:]:
        U = U @ W @ ph(p)
    return U[0, 0]
```

```python tests
import numpy as np
xs = np.linspace(-1, 1, 41)
check(all(np.isclose(qsp_poly([0] * 8, x), np.cos(7 * np.arccos(x))) for x in xs), "zero phases give the Chebyshev polynomial T_7")
rng = np.random.default_rng(1)
phi = rng.uniform(-np.pi, np.pi, 6)
check(all(abs(qsp_poly(phi, x)) <= 1 + 1e-12 for x in xs), "|P(x)| <= 1")
check(all(np.isclose(qsp_poly(phi, -x), -qsp_poly(phi, x)) for x in xs), "degree 5: P is odd")
c = np.polynomial.chebyshev.chebfit(xs, [qsp_poly(phi, x).real for x in xs], 7)
check(np.allclose(c[6:], 0, atol=1e-9), "Re P has degree at most d = 5")
```

**Line by line.** The phase rotation $e^{i\phi Z}$ is diagonal; the signal $W(x)$ is the given matrix. The product starts with $e^{i\phi_0Z}$ and then alternates, exactly as in the definition, and $P$ is the top-left entry. The tests check the three structural facts of the QSP theorem: Chebyshev polynomials for zero phases, boundedness, and parity plus degree (fitting Chebyshev coefficients shows nothing beyond degree $d$).
:::

## 20.3 The quantum singular value transformation

Now replace the single qubit's rotation angle by a matrix. Given a block encoding $U$ of $A = \sum_k\sigma_k\ket{w_k}\bra{v_k}$ (singular value decomposition, with $\norm A\le1$), alternate $U$ and $U^\dagger$ with **projector-controlled phase rotations** $e^{i\phi_k(2\Pi - I)}$, where $\Pi = \ketbra{0^a}{0^a}\otimes I$. Each singular vector pair spans its own two-dimensional subspace (as in Grover's algorithm, and in qubitization), and inside it $U$ acts like $W(\sigma_k)$. So the same phases that make $P(x)$ in QSP produce

$$\mathrm{QSVT}_\Phi(A) = \sum_kP(\sigma_k)\ket{w_k}\bra{v_k}\qquad(\text{for odd } d;\ \text{even } d\ \text{acts on } \ket{v_k}\bra{v_k}),$$

block-encoded, using $d$ calls to $U$ or $U^\dagger$ and one extra ancilla qubit. With a Hermitian $A$, the singular values are $|E_k|$ and the parity rules lift to eigenvalues. Almost every quantum algorithm is a choice of polynomial:

| Polynomial $P(x)$ | Algorithm |
|---|---|
| $\approx\mathrm{sign}(x - c)$ | amplitude amplification (fixed-point, no overshooting), phase estimation, eigenstate filtering |
| $\approx\cos(\lambda tx)$ and $\sin(\lambda tx)$ | Hamiltonian simulation $e^{-iHt}$, degree $O(\lambda t + \log(1/\epsilon))$ |
| $\approx\frac{1}{\kappa x}$ for $\lvert x\rvert\ge1/\kappa$ | matrix inversion, degree $O(\kappa\log(\kappa/\epsilon))$ |
| $\approx e^{-\beta x}$ | Gibbs-state preparation |
| Chebyshev $T_d$ | quantum walks and Grover iterates |

:::quiz multi
Which statements about QSVT are correct?
- [x] It needs only a block encoding of $A$, its inverse, and single-qubit phase rotations controlled by the ancilla projector
- [x] The degree of the polynomial is the number of uses of the block encoding
- [x] An even polynomial can't approximate $\mathrm{sign}(x)$ on $[-1,1]$
- [ ] It can apply $f(x) = 2x$ to the singular values
- [ ] The phases must be found by running the quantum computer
> $2x$ exceeds 1 in magnitude on $[-1,1]$, which no QSP polynomial can do: transformations must stay bounded by 1. To multiply by 2 you must accept a smaller success probability (encode $x$ instead, and amplify afterwards). The phases are computed classically beforehand.
:::

## 20.4 Linear systems: HHL and its fine print

**Problem.** Given an $N\times N$ Hermitian matrix $A$ and a vector $\vec b$, prepare the state $\ket x\propto A^{-1}\ket b$.

**HHL** (Harrow, Hassidim and Lloyd, *PRL* 103, 150502, 2009):

1. Prepare $\ket b = \sum_j\beta_j\ket{u_j}$ in the eigenbasis of $A$.
2. Phase estimation with $e^{iAt_0}$ writes each eigenvalue into a clock register: $\sum_j\beta_j\ket{u_j}\ket{\tilde\lambda_j}$.
3. A rotation of one ancilla controlled by the clock: $\ket{\tilde\lambda}\ket0\mapsto\ket{\tilde\lambda}\big(\sqrt{1 - C^2/\tilde\lambda^2}\,\ket0 + \frac{C}{\tilde\lambda}\ket1\big)$, with $C\le\min|\lambda_j|$.
4. Uncompute the phase estimation, and post-select the ancilla on $\ket1$: the system holds $\sum_j\beta_j\frac{C}{\lambda_j}\ket{u_j}\propto A^{-1}\ket b$.

For a sparse $A$ with condition number $\kappa$, the cost is $\tilde O(\log(N)\,s^2\kappa^2/\epsilon)$ in the original analysis, against $\tilde O(Ns\sqrt\kappa)$ for classical conjugate gradients: exponentially better in $N$. Later algorithms improved the dependence: Childs, Kothari and Somma (2017) reach $\mathrm{poly}\log(1/\epsilon)$, and the discrete adiabatic method of Costa, An, Sanders, Su, Babbush and Berry (2022) reaches the optimal $O(\kappa\log(1/\epsilon))$. With QSVT, inversion is the polynomial $\frac{1}{\kappa x}$ from the table above.

**The fine print** (Aaronson, "Read the fine print", *Nature Physics* 11, 291, 2015). The exponential speed-up needs all of the following:

- $\ket b$ can be prepared efficiently (loading $N$ arbitrary numbers costs $\Omega(N)$ in general);
- $A$ is sparse or otherwise efficiently block-encodable, and **well conditioned** ($\kappa$ polylog in $N$);
- you want an expectation value $\bra xM\ket x$, not the vector $\vec x$ (reading out all $N$ entries costs $\Omega(N)$ measurements).

**Dequantisation.** Tang (2019) showed that for low-rank problems with sampling access to the data (the setting of the quantum recommendation-system algorithm), classical algorithms can match the quantum speed-up up to polynomial factors. Exponential advantages for linear algebra therefore need high-rank, well-conditioned, sparse problems with efficient state preparation: settings such as discretised PDEs and simulated physical systems, rather than generic "big data".

:::quiz single
Which of these makes a quantum linear-systems speed-up most plausible?
- [ ] Solving a dense, randomly generated $10^6\times10^6$ system whose entries are stored in a classical file, and printing $\vec x$
- [ ] A low-rank recommendation matrix with sampling access to its rows
- [x] A sparse, well-conditioned operator from a physics simulation, where only an expectation value of the solution is needed
- [ ] Any system with $\kappa\approx N$
> The first fails on input loading and output read-out; the second is dequantised (Tang); the last has $\kappa\approx N$, which removes the exponential advantage since the cost grows with $\kappa$. The third meets every condition in the fine print.
:::

## 20.5 Differential equations as one big linear system

Many problems of science are of the form $\dot{\vec y} = A\vec y + \vec b$: heat flow, chemical reactions, electrical circuits, and wave equations after discretising space. If $A$ is antihermitian ($A = -iH$) this is Hamiltonian simulation. If not, as with friction or diffusion, the evolution isn't unitary, and you need another idea.

**Write the whole history into one equation.** With Euler steps $\vec y_{k+1} = \vec y_k + \delta(A\vec y_k+\vec b)$, all times together satisfy

$$\begin{pmatrix}I\\-(I+\delta A)&I\\&-(I+\delta A)&I\\&&\ddots&\ddots\end{pmatrix}\begin{pmatrix}\vec y_0\\\vec y_1\\\vec y_2\\\vdots\end{pmatrix} = \begin{pmatrix}\vec y_0\\\delta\vec b\\\delta\vec b\\\vdots\end{pmatrix}.$$

A quantum linear solver then prepares the **history state** $\sum_k\ket k\ket{y_k}$ (Berry, 2014). To have the last time with good probability, one appends equations that merely copy $\vec y_n$ many times.

**What you get, and what you don't.** The cost grows with $\log(\text{number of grid points})$, which sounds like an exponential advantage. But the answer is a quantum state. If you want one number from it, such as the total force on a wing, you must measure it as an average, with an error that falls like $1/M$ at best. For partial differential equations in few dimensions, the comparison with classical grids often leaves only a polynomial advantage. The survey of Dalzell and others lists exactly these conditions in its chapter on differential equations.

:::quiz multi
Which conditions are necessary for a real advantage here?
- [x] The initial state and $A$ can be prepared by short circuits
- [x] The solution doesn't decay so strongly that its amplitude becomes tiny
- [ ] The complete solution must be printed at all grid points
- [x] Only a few numbers are wanted from the solution
> Printing $N$ numbers takes $N$ steps, whatever computer you use. A decaying solution has a small amplitude, so many repetitions are needed to find it.
:::

:::exercise Build the history matrix
Write `history_solve(A, b, y0, dt, n)`: set up the block matrix for the times $0,\dots,n$ and solve it with `np.linalg.solve`. Return an array of shape $(n+1, d)$ with the solution at each time.

```python starter
import numpy as np

def history_solve(A, b, y0, dt, n):
    return np.array([y0 for _ in range(n + 1)], dtype=float)
```

```python solution
import numpy as np

def history_solve(A, b, y0, dt, n):
    d = len(y0)
    M = np.eye((n + 1) * d) - np.kron(np.diag(np.ones(n), -1), np.eye(d) + dt * np.asarray(A))
    rhs = np.concatenate([y0, np.tile(dt * np.asarray(b), n)])
    return np.linalg.solve(M, rhs).reshape(n + 1, d)
```

```python tests
import numpy as np
from scipy.linalg import expm
sol = history_solve([[-1.0]], [0.0], [1.0], 0.001, 1000)
check_close(sol[-1], [np.exp(-1)], "decay: exp(-1) after t = 1", tol=1e-3)
A = np.array([[0.0, 1.0], [-1.0, -0.2]])
sol = history_solve(A, [0, 0], [1.0, 0.0], 0.005, 400)
check_close(sol[-1], expm(2 * A) @ [1, 0], "a damped oscillator", tol=2e-2)
sol = history_solve([[-2.0]], [4.0], [0.0], 0.01, 1000)
check_close(sol[-1], [2.0], "with a source it settles at b / 2", tol=1e-6)
```

**Line by line.** `np.kron(np.diag(ones, -1), B)` puts the block $B$ one row below the diagonal in each place. The right-hand side contains the initial value and then the sources. Solving a triangular system like this classically is just stepping through time; for the quantum computer the point is that the whole history is one linear equation. Its condition number grows with the number of steps, and that determines the cost.
:::

## This module on one page

- A block encoding hides $A/\alpha$ in the corner of a unitary.
- QSP: alternate a fixed rotation with adjustable phases, and get a polynomial.
- QSVT applies the polynomial to all singular values at once.
- Search, phase estimation, simulation and matrix inversion are special polynomials.
- HHL: cost grows with $\kappa$ and with the preparation and the reading of the state.

**Common mistakes**

| Mistake | Better |
|---|---|
| "HHL solves linear systems exponentially faster" | it prepares a state proportional to the solution, under four conditions |
| Forgetting the factor $\alpha$ | it multiplies the cost |
| A step function as a polynomial | it needs a gap where the approximation may fail |

## Challenge questions

**1.** Why does a block encoding with normalisation $\alpha$ cost a factor $\alpha$ in algorithms such as Hamiltonian simulation, and how does amplitude amplification change the cost of post-selection?

:::answer Answer
The block encoding gives access to $A/\alpha$, whose eigenvalues lie in $[-\norm A/\alpha, \norm A/\alpha]$. To implement $e^{-iAt} = e^{-i(A/\alpha)(\alpha t)}$, the polynomial must approximate $e^{-i\alpha tx}$, which needs degree about $\alpha t$: hence the $\lambda t$ term in qubitization's cost, with $\alpha = \lambda$. For post-selection on success probability $p = \norm{A\ket\psi}^2/\alpha^2$, repetition needs $O(1/p) = O(\alpha^2/\norm{A\ket\psi}^2)$ attempts, while amplitude amplification needs $O(1/\sqrt p) = O(\alpha/\norm{A\ket\psi})$ uses of the block encoding: linear rather than quadratic in $\alpha$.
:::

**2.** HHL's controlled rotation uses $C/\tilde\lambda$. What happens if $C$ is chosen larger than the smallest eigenvalue, and why does the success probability scale as $1/\kappa^2$?

:::answer Answer
The rotation needs $C/\tilde\lambda\le1$ to be a valid amplitude. With $C > |\lambda_{\min}|$ the smallest eigenvalues can't be inverted exactly (you would have to cap them, which is a different, regularised inverse). With $C = \lambda_{\min}$ and eigenvalues up to $\lambda_{\max} = \kappa\lambda_{\min}$, the amplitude $C/\lambda_j$ ranges from 1 down to $1/\kappa$. If $\ket b$ lies mostly on large-eigenvalue eigenvectors, the success probability $\sum_j|\beta_j|^2C^2/\lambda_j^2$ is about $1/\kappa^2$; amplitude amplification reduces the repetitions to $O(\kappa)$. Together with the precision needed in phase estimation (resolving $\lambda_{\min}$ relative to $\lambda_{\max}$ costs $O(\kappa/\epsilon)$ time), this gives HHL's $\kappa^2/\epsilon$ dependence.
:::

**3.** Explain why fixed-point amplitude amplification (approximating the sign function) avoids Grover's overshooting problem.

:::answer Answer
Grover's iteration applies the Chebyshev polynomial $T_{2k+1}$ to $\sqrt p$ (the initial overlap), and $T_{2k+1}$ oscillates: for $p$ larger than planned it rotates past the target. A QSVT polynomial approximating $\mathrm{sign}(x)$ is close to 1 for **every** $x\ge\delta$ at once. So whatever the unknown overlap above the threshold $\delta = \sqrt{p_{\min}}$, the success amplitude ends up close to 1, with degree $O(\log(1/\epsilon)/\delta)$ (Yoder, Low and Chuang 2014). The price is a log factor in the number of queries compared with knowing $p$.
:::

## Plan your project: HHL for a 4×4 linear system

You will build HHL as a gate-level circuit with `qc.Circuit`, run it on a 4×4 system, and compare the post-selected output with the classical solution.

**Setup.** $A = Q\,\mathrm{diag}(\lambda)\,Q^T$ for a random orthogonal $Q$ (seed 7) and $\vec b = (1, 0.5, -0.3, 0.8)$. Registers: a $t$-qubit clock (qubits $0..t-1$), the 2-qubit system, and one ancilla (last qubit).

**What to build.**

1. A unitary that prepares $\ket b$ from $\ket{00}$ (any unitary whose first column is $\vec b/\norm{\vec b}$).
2. Phase estimation with $U = e^{iAt_0}$, $t_0 = 2\pi/2^t$, so that eigenvalue $\lambda$ becomes the clock value $\lambda$ exactly when $\lambda$ is an integer below $2^t$. Use `controlled(U^{2^k}, 1)` gates and the inverse QFT as a $2^t\times2^t$ matrix (`np.fft.fft / sqrt(T)` in this course's convention).
3. The eigenvalue-inversion rotation: a block-diagonal unitary on (clock, ancilla) that applies $R_y(2\arcsin(C/k))$ to the ancilla when the clock reads $k$, with $C = \lambda_{\min}$.
4. Uncompute: QFT, inverse controlled powers, Hadamards.
5. Post-select clock $= 0$ and ancilla $= 1$, and report the success probability and the fidelity with $A^{-1}\vec b/\norm{A^{-1}\vec b}$ for (a) $\lambda = (1, 2, 4, 8)$ with $t = 4$ and (b) $\lambda = (1, 2.5, 4.3, 7.7)$ with $t = 4$, then rescaled by $2^{t-4}$ for $t = 5, 6$.

**Plan before you code.** Why must the clock be uncomputed before post-selection? What success probability do you expect, roughly, given $\kappa = 8$? Why do non-integer eigenvalues reduce the fidelity, and why does scaling $A$ by 2 together with one more clock qubit help?

**Milestones.** (1) Exact eigenvalues: fidelity 1. (2) Non-integer eigenvalues. (3) The effect of clock size.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from scipy.linalg import expm
from qc import Circuit, controlled, Ry

rng = np.random.default_rng(7)
Q, _ = np.linalg.qr(rng.normal(size=(4, 4)))
b = np.array([1.0, 0.5, -0.3, 0.8])


def hhl(eigs, t):
    A = Q @ np.diag(eigs) @ Q.T
    T = 2 ** t; t0 = 2 * np.pi / T
    clock, sysq, anc = list(range(t)), [t, t + 1], t + 2
    c = Circuit(t + 3)

    bn = b / np.linalg.norm(b)                                    # 1. prepare |b>
    M, _ = np.linalg.qr(np.column_stack([bn, np.eye(4)[:, :3]]))
    M *= np.sign(M[:, 0] @ bn)
    c.gate(M, *sysq, name="prep_b")

    for q in clock:                                               # 2. phase estimation
        c.h(q)
    for j, q in enumerate(clock):
        c.gate(controlled(expm(1j * A * t0 * 2 ** (t - 1 - j))), q, *sysq, name="cU")
    F = np.fft.fft(np.eye(T)) / np.sqrt(T)                        # inverse QFT
    c.gate(F, *clock, name="iqft")

    C = min(eigs)                                                 # 3. controlled rotation
    R = np.zeros((2 * T, 2 * T), dtype=complex)
    for k in range(T):
        lam = k if k > 0 else T
        R[2 * k:2 * k + 2, 2 * k:2 * k + 2] = Ry(2 * np.arcsin(min(1.0, C / lam)))
    c.gate(R, *clock, anc, name="invert")

    c.gate(F.conj().T, *clock, name="qft")                        # 4. uncompute
    for j, q in reversed(list(enumerate(clock))):
        c.gate(controlled(expm(-1j * A * t0 * 2 ** (t - 1 - j))), q, *sysq, name="cU†")
    for q in clock:
        c.h(q)

    psi = c.state().reshape(T, 4, 2)                              # 5. post-select
    out = psi[0, :, 1]
    p = np.linalg.norm(out) ** 2
    x = np.linalg.solve(A, b); x /= np.linalg.norm(x)
    return p, abs(np.vdot(x, out)) ** 2 / p, len(c)


for eigs, t in [((1, 2, 4, 8), 4), ((1, 2.5, 4.3, 7.7), 4), ((2, 5, 8.6, 15.4), 5), ((4, 10, 17.2, 30.8), 6)]:
    p, F, g = hhl(eigs, t)
    print(f"eigenvalues {eigs}, {t} clock qubits: success {p:.4f}, fidelity {F:.6f}, {g} gates")
```

**Preparing $\ket b$.** QR of a matrix whose first column is $\vec b/\norm{\vec b}$ gives an orthogonal matrix with that first column (up to sign); applied to $\ket{00}$ it prepares $\ket b$. On hardware this step would be a state-preparation circuit, and for large $N$ it is often the bottleneck.

**Phase estimation.** Clock qubit $j$ (0 = most significant) controls $U^{2^{t-1-j}}$, exactly as in Module 15, and the inverse QFT turns the phase kicked back by eigenvalue $\lambda$, namely $\lambda t_0\cdot 2^{t-1-j} = 2\pi\frac{\lambda}{T}2^{t-1-j}$, into the clock value $\lambda$.

**Inversion.** The block-diagonal matrix applies a different $R_y$ to the ancilla for each clock value: this is a *uniformly controlled* (multiplexed) rotation, which compiles into $T$ rotations and $T$ CNOTs. $R_y(2\arcsin(C/k))\ket0 = \sqrt{1 - C^2/k^2}\ket0 + \frac Ck\ket1$. The value $k = 0$ can't occur when all eigenvalues are positive and exactly represented; it is mapped harmlessly.

**Uncomputation.** Without it, the clock would stay entangled with the system: each eigenvector would be tagged by its clock value, and post-selection would leave a mixture instead of the coherent superposition $\sum_j\beta_j\frac C{\lambda_j}\ket{u_j}$. Reversing the phase estimation returns the clock to $\ket{0^t}$ for every eigencomponent.

**Results.**

| eigenvalues | clock qubits | success | fidelity |
|---|---|---|---|
| 1, 2, 4, 8 | 4 | 0.093 | 1.000000 |
| 1, 2.5, 4.3, 7.7 | 4 | 0.075 | 0.99957 |
| 2, 5, 8.6, 15.4 | 5 | 0.070 | 0.99993 |
| 4, 10, 17.2, 30.8 | 6 | 0.070 | 0.99996 |

With eigenvalues that phase estimation represents exactly, HHL is exact. With non-integer eigenvalues, phase estimation spreads each eigenvalue over neighbouring clock values, and the inversion uses slightly wrong values: the fidelity drops. Scaling $A$ up together with one more clock qubit keeps $\kappa$ fixed but resolves the eigenvalues more finely, and the fidelity improves. The success probability of about 7–9 % reflects $\kappa = 8$: here $\ket b$ has substantial weight on small eigenvalues, so it sits between the worst case $1/\kappa^2\approx1.6\,\%$ and 1. About 3 rounds of amplitude amplification would raise it close to 1.
:::

## The research frontier

- **Early fault-tolerant QSVT**: "generalised QSP" (Motlagh and Wiebe 2024) uses general SU(2) phases and removes parity constraints; minimal-ancilla versions suit early fault-tolerant hardware.
- **Quantum algorithms for differential equations**: linear and (via Carleman linearisation) weakly non-linear ODEs and PDEs, with careful end-to-end cost analyses, including state preparation and readout.
- **Quantum linear algebra versus dequantisation**: which problems keep an exponential advantage is still being mapped; high-rank, sparse problems from physics remain the strongest candidates.

**Read next.** Gilyén, Su, Low and Wiebe, "Quantum singular value transformation and beyond", STOC 2019. Martyn, Rossi, Tan and Chuang, "Grand unification of quantum algorithms", *PRX Quantum* 2, 040203 (2021). Harrow, Hassidim and Lloyd, *PRL* 103, 150502 (2009). Aaronson, "Read the fine print", *Nature Physics* 11, 291 (2015). Lin, "Lecture notes on quantum algorithms for scientific computation", arXiv:2201.08309.

## Five books, one chapter

:::merge
all: Modern quantum algorithms are polynomials applied to block-encoded matrices.
survey | is the main source: quantum linear algebra, linear solvers, and which applications survive a close look (section 20.5 here).
hidary | has short sections on linear systems, on the unifying framework, and on dequantisation.
differ: The other three books don't cover this topic: Nielsen and Chuang and Rieffel and Polak are older than HHL (2009) or barely younger, and Wong leaves it as a next step. That's a good example of why one book isn't enough.
:::

**Further reading on this topic**

:::books
linlin | Chapters 4, 6 to 8 | The clearest full derivation of QSVT
childs | Part on linear systems | HHL and its improvements
:::
