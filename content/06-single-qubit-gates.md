---
title: "Single-Qubit Gates"
part: Part I · Foundations
focus: ★★★ Core
time: 8 h
summary: The complete toolbox for one qubit. The Pauli gates and how they conjugate one another; the Hadamard gate and the identities that make it the basis-change gate; the phase gates S, T and P(λ); the rotation gates Rx, Ry, Rz and OpenQASM's general U(θ, φ, λ); the ZYZ Euler decomposition, which writes any gate as three rotations, and its A·X·B·X·C corollary; the identities used to simplify circuits; and how hardware builds every gate from a small native set such as {Rz, √X}. Project - a single-qubit compiler that turns any 2×2 unitary into the shortest Rz/√X sequence and optimises gate strings.
tag: The alphabet of one-qubit operations, and how to translate any of them into another set.
first: 1,2,3,4
---

Module 04 showed that every single-qubit gate is a rotation of the Bloch sphere. This module turns that picture into algebra you can calculate with: the standard gates, the identities between them, and the theorem that every gate is a product of three rotations. These are the rules compilers use to rewrite circuits, and the rules you will use to read every circuit in the rest of the course.

:::start
plain: One-qubit gates are rotations of the globe from Module 4: half turns, quarter turns, and any angle you like. A few of them, combined, can bring you anywhere.
can: name and use X, Y, Z, H, S, T and the rotations
can: write any gate as three rotations
can: simplify a circuit by hand
words: Pauli gate, Hadamard gate, phase gate, T gate, rotation gate, Euler angles, native gate, Clifford gate
:::

## 6.1 The Pauli gates

$$X = \begin{pmatrix}0&1\\1&0\end{pmatrix},\quad Y = \begin{pmatrix}0&-i\\i&0\end{pmatrix},\quad Z = \begin{pmatrix}1&0\\0&-1\end{pmatrix}.$$

- $X$ is the **bit flip** (NOT): $X\ket0 = \ket1$, $X\ket1 = \ket0$.
- $Z$ is the **phase flip**: $Z\ket0 = \ket0$, $Z\ket1 = -\ket1$. It swaps $\ket+\leftrightarrow\ket-$.
- $Y = iXZ$ does both, with a phase: $Y\ket0 = i\ket1$, $Y\ket1 = -i\ket0$.

They are Hermitian, unitary and square to $I$; they anticommute in pairs and multiply like $XY = iZ$ (cyclically). Together with the phases $\pm1,\pm i$ they form the **Pauli group** on one qubit. Its $n$-qubit version, tensor products of Paulis, is the language of error correction (Module 23): **every error on a qubit is a combination of $I$, $X$, $Y$, $Z$**.

**Conjugation.** Conjugating one Pauli by another flips its sign if they anticommute: $XZX = -Z$, $XYX = -Y$, $XXX = X$. This one rule tells you how errors move through gates.

:::quiz single
What is $XZX$?
- [ ] $Z$
- [x] $-Z$
- [ ] $Y$
- [ ] $iY$
> $XZX = X(ZX) = X(-XZ) = -X^2Z = -Z$, using the anticommutation $ZX = -XZ$. Physically, flipping a bit, applying a phase flip, and flipping back is a phase flip with the opposite sign.
:::

:::quiz multi
Which equalities are correct?
- [x] $Y = iXZ$
- [x] $XYZ = iI$
- [ ] $XY = YX$
- [x] $Y\ket0 = i\ket1$
- [ ] $Z\ket+ = \ket+$
> $XZ = -iY$, so $iXZ = Y$. $XY = iZ$, so $XYZ = iZ^2 = iI$. $XY = -YX$. $Z\ket+ = \ket-$.
:::

## 6.2 The Hadamard gate

$$H = \frac{1}{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix} = \frac{X+Z}{\sqrt2}.$$

$H$ maps the computational basis to the Hadamard basis and back ($H\ket0 = \ket+$, $H\ket+ = \ket0$, $H^2 = I$). Its conjugation identities are used everywhere:

$$HXH = Z,\qquad HZH = X,\qquad HYH = -Y.$$

**$H$ turns any $Z$-type operation into the corresponding $X$-type one.** For example $HR_z(\theta)H = R_x(\theta)$, a measurement in the $X$ basis is $H$ followed by a $Z$ measurement, and (Module 08) $H$ on the target turns a CNOT into a CZ.

:::composer n=1 panels=bloch,state panel=bloch
h q[0];
z q[0];
h q[0];
:::

The circuit above is $HZH$. Step through it with the slider: $\ket0\to\ket+\to\ket-\to\ket1$, so $HZH$ acts as $X$.

:::quiz single
What does $H\,R_z(\theta)\,H$ equal?
- [ ] $R_z(-\theta)$
- [x] $R_x(\theta)$
- [ ] $R_y(\theta)$
- [ ] $R_x(-\theta)$
> $HR_z(\theta)H = H e^{-i\theta Z/2}H = e^{-i\theta HZH/2} = e^{-i\theta X/2} = R_x(\theta)$. Conjugation by a unitary passes through the exponential: $Ue^{A}U^\dagger = e^{UAU^\dagger}$.
:::

## 6.3 Phase gates

$$P(\lambda) = \begin{pmatrix}1&0\\0&e^{i\lambda}\end{pmatrix}, \qquad S = P(\tfrac\pi2) = \begin{pmatrix}1&0\\0&i\end{pmatrix},\qquad T = P(\tfrac\pi4) = \begin{pmatrix}1&0\\0&e^{i\pi/4}\end{pmatrix}.$$

They leave $\ket0$ alone and multiply $\ket1$ by a phase. Since $T^2 = S$ and $S^2 = Z$, the sequence $T, S, Z$ is the 8th, 4th and 2nd root of the identity rotation about $z$. $T$ is historically called the "$\pi/8$ gate" because $T = e^{i\pi/8}R_z(\pi/4)$.

$P(\lambda)$ and $R_z(\lambda)$ differ only by the global phase $e^{i\lambda/2}$, so on a single qubit they are interchangeable. **Controlled** versions are a different matter (Module 08): there the "global" phase becomes a relative phase on the control.

**The Clifford gates.** $H$ and $S$ map Paulis to Paulis under conjugation: $SXS^\dagger = Y$, $SYS^\dagger = -X$, $SZS^\dagger = Z$. Gates with this property form the **Clifford group**. Circuits made of Cliffords (with CNOT) can be simulated efficiently on a classical computer (the Gottesman–Knill theorem, Module 23), so they are not enough for quantum advantage. $T$ is **not** Clifford ($TXT^\dagger = \tfrac1{\sqrt2}(X+Y)$, which is not a Pauli), and adding it makes the gate set universal (Module 09). In fault-tolerant machines, $T$ gates are the expensive ones; the **T-count** of a circuit is a standard cost measure.

```python
import numpy as np
from qc import X, Y, Z, H, S, T, Sdg, Tdg, P

print("T^2 = S:", np.allclose(T @ T, S), "  S^2 = Z:", np.allclose(S @ S, Z))
print("S X S^dag = Y:", np.allclose(S @ X @ Sdg, Y), "  S Y S^dag = -X:", np.allclose(S @ Y @ Sdg, -X))
print("T X T^dag =\n", np.round(T @ X @ Tdg, 4), "\n  = (X + Y)/sqrt2 :", np.allclose(T @ X @ Tdg, (X + Y) / np.sqrt(2)))
print("P(pi/2) == S:", np.allclose(P(np.pi / 2), S))
```

:::quiz multi
Which gates are Clifford gates (they map every Pauli to ± a Pauli under conjugation)?
- [x] $H$
- [x] $S$
- [ ] $T$
- [x] $X$
- [ ] $R_x(0.3)$
> $H$ swaps $X$ and $Z$; $S$ maps $X\to Y$; any Pauli maps Paulis to ±Paulis. $T$ maps $X$ to $(X+Y)/\sqrt2$, and a generic rotation maps Paulis to non-Pauli combinations.
:::

:::exercise Conjugation tables
Write `conjugation_table(U)` returning a dictionary that maps each of `"X"`, `"Y"`, `"Z"` to a string such as `"+Y"` or `"-X"` describing $UPU^\dagger$, **or** to `None` if $UPU^\dagger$ is not ± a Pauli. Use a tolerance of $10^{-9}$.

```python starter
import numpy as np

PAULI = {"X": np.array([[0, 1], [1, 0]], dtype=complex), "Y": np.array([[0, -1j], [1j, 0]]),
         "Z": np.array([[1, 0], [0, -1]], dtype=complex)}

def conjugation_table(U):
    return {"X": "+X", "Y": "+Y", "Z": "+Z"}
```

```python solution
import numpy as np

PAULI = {"X": np.array([[0, 1], [1, 0]], dtype=complex), "Y": np.array([[0, -1j], [1j, 0]]),
         "Z": np.array([[1, 0], [0, -1]], dtype=complex)}

def conjugation_table(U):
    U = np.asarray(U, dtype=complex)
    table = {}
    for name, P in PAULI.items():
        M = U @ P @ U.conj().T
        table[name] = None
        for q, Q in PAULI.items():
            for sign, s in ((1, "+"), (-1, "-")):
                if np.allclose(M, sign * Q, atol=1e-9):
                    table[name] = s + q
    return table
```

```python tests
import numpy as np
from qc import H, S, T, X, Y, Z, Rz
check(conjugation_table(H) == {"X": "+Z", "Y": "-Y", "Z": "+X"}, "H: X -> Z, Y -> -Y, Z -> X")
check(conjugation_table(S) == {"X": "+Y", "Y": "-X", "Z": "+Z"}, "S: X -> Y, Y -> -X, Z -> Z")
check(conjugation_table(X) == {"X": "+X", "Y": "-Y", "Z": "-Z"}, "X: anticommuting Paulis flip sign")
check(conjugation_table(T)["X"] is None and conjugation_table(T)["Z"] == "+Z", "T is not Clifford: X goes to (X+Y)/sqrt2")
check(conjugation_table(np.exp(0.7j) * H) == conjugation_table(H), "a global phase changes nothing")
```

**Line by line.**

- `M = U @ P @ U.conj().T` computes $UPU^\dagger$.
- The double loop compares `M` with $\pm Q$ for every Pauli $Q$; at most one can match. The table entry stays `None` if none does.
- A global phase $e^{i\alpha}$ cancels in $UPU^\dagger$, which is why the last test passes: the table is a property of the physical gate.
- Tables like this are how stabilizer simulators (Module 23) propagate Paulis through Clifford circuits without ever touching a state vector.
:::

## 6.4 Rotation gates and the general U gate

$$R_x(\theta) = \begin{pmatrix}\cos\frac\theta2 & -i\sin\frac\theta2\\ -i\sin\frac\theta2 & \cos\frac\theta2\end{pmatrix},\quad R_y(\theta) = \begin{pmatrix}\cos\frac\theta2 & -\sin\frac\theta2\\ \sin\frac\theta2&\cos\frac\theta2\end{pmatrix},\quad R_z(\theta) = \begin{pmatrix}e^{-i\theta/2} & 0\\ 0 & e^{i\theta/2}\end{pmatrix}.$$

These are $e^{-i\theta\sigma/2}$ for $\sigma = X, Y, Z$. Rotations about the same axis add, $R_z(a)R_z(b) = R_z(a+b)$, and they have period $4\pi$ as matrices ($R(2\pi) = -I$). $R_y$ is the only one with real entries, which makes it the natural gate for preparing real amplitudes: $R_y(\theta)\ket0 = \cos\tfrac\theta2\ket0+\sin\tfrac\theta2\ket1$.

OpenQASM's general single-qubit gate is

$$U(\theta,\varphi,\lambda) = \begin{pmatrix}\cos\frac\theta2 & -e^{i\lambda}\sin\frac\theta2\\ e^{i\varphi}\sin\frac\theta2 & e^{i(\varphi+\lambda)}\cos\frac\theta2\end{pmatrix} = e^{i(\varphi+\lambda)/2}\,R_z(\varphi)R_y(\theta)R_z(\lambda).$$

Special cases: $U(\theta, -\tfrac\pi2, \tfrac\pi2) = R_x(\theta)$, $U(\theta,0,0) = R_y(\theta)$, $U(0,0,\lambda) = P(\lambda)$ and $U(\tfrac\pi2, 0, \pi) = H$.

:::exercise The general U gate
Write `u_gate(theta, phi, lam)` returning OpenQASM's $U(\theta,\varphi,\lambda)$ matrix. The tests check it against the special cases above and against the Euler form $e^{i(\varphi+\lambda)/2}R_z(\varphi)R_y(\theta)R_z(\lambda)$.

```python starter
import numpy as np

def u_gate(theta, phi, lam):
    c, s = np.cos(theta / 2), np.sin(theta / 2)
    return np.array([[c, -s], [s, c]], dtype=complex)
```

```python solution
import numpy as np

def u_gate(theta, phi, lam):
    c, s = np.cos(theta / 2), np.sin(theta / 2)
    return np.array([[c, -np.exp(1j * lam) * s],
                     [np.exp(1j * phi) * s, np.exp(1j * (phi + lam)) * c]], dtype=complex)
```

```python tests
import numpy as np
from qc import H, Rx, Ry, Rz, P
check_close(u_gate(np.pi / 2, 0, np.pi), H, "U(pi/2, 0, pi) = H")
check_close(u_gate(0.7, -np.pi / 2, np.pi / 2), Rx(0.7), "U(theta, -pi/2, pi/2) = Rx(theta)")
check_close(u_gate(0.7, 0, 0), Ry(0.7), "U(theta, 0, 0) = Ry(theta)")
check_close(u_gate(0, 0, 1.1), P(1.1), "U(0, 0, lam) = P(lam)")
t, p, l = 1.3, 0.4, 2.2
check_close(u_gate(t, p, l), np.exp(1j * (p + l) / 2) * Rz(p) @ Ry(t) @ Rz(l), "U = e^{i(phi+lam)/2} Rz(phi) Ry(theta) Rz(lam)")
M = u_gate(t, p, l)
check_close(M.conj().T @ M, np.eye(2), "U is unitary")
```

**Line by line.** The first row carries $\lambda$ on the $\ket1$-column entry; the second row carries $\varphi$, and $\varphi+\lambda$ on the diagonal. A quick sanity check: the first column, $U\ket0 = \cos\tfrac\theta2\ket0 + e^{i\varphi}\sin\tfrac\theta2\ket1$, is exactly the Bloch-sphere state with angles $(\theta,\varphi)$. So $U(\theta,\varphi,\lambda)$ "points $\ket0$ at $(\theta,\varphi)$", and $\lambda$ only affects what happens to $\ket1$.
:::

## 6.5 The Euler (ZYZ) decomposition

**Theorem.** Every $2\times2$ unitary $U$ can be written as

$$U = e^{i\alpha}\,R_z(\beta)\,R_y(\gamma)\,R_z(\delta)$$

for real angles $\alpha,\beta,\gamma,\delta$.

*Proof.* Multiply out the right-hand side:

$$e^{i\alpha}\begin{pmatrix} e^{-i(\beta+\delta)/2}\cos\frac\gamma2 & -e^{-i(\beta-\delta)/2}\sin\frac\gamma2\\ e^{i(\beta-\delta)/2}\sin\frac\gamma2 & e^{i(\beta+\delta)/2}\cos\frac\gamma2\end{pmatrix}.$$

A $2\times 2$ unitary has orthonormal columns, so it has the form $\begin{pmatrix}a&-e^{i\mu}\bar c\\ c & e^{i\mu}\bar a\end{pmatrix}$ with $|a|^2+|c|^2 = 1$ and $\det U = e^{i\mu}$. Choose $\alpha = \mu/2$ to make the determinant 1. Choose $\gamma\in[0,\pi]$ with $\cos\tfrac\gamma2 = |a|$ and $\sin\tfrac\gamma2 = |c|$. Then choose $\beta\pm\delta$ to match the phases of $a$ and $c$. Every entry then matches. ∎

Geometrically, any rotation of the sphere can be done by turning about $z$, then tilting about $y$, then turning about $z$ again. The choice of axes is not special: any two non-parallel axes work. So **any single-qubit gate needs at most three rotations about two fixed axes**, which is why hardware only needs two kinds of single-qubit pulse.

:::widget euler
:::

**Corollary (for controlled gates).** Every $U$ can be written as $U = e^{i\alpha}AXBXC$ with $ABC = I$, where $A = R_z(\beta)R_y(\tfrac\gamma2)$, $B = R_y(-\tfrac\gamma2)R_z(-\tfrac{\delta+\beta}{2})$ and $C = R_z(\tfrac{\delta-\beta}2)$. The proof uses $XR_y(\theta)X = R_y(-\theta)$ and $XR_z(\theta)X = R_z(-\theta)$. Module 08 uses this to build any controlled-$U$ from two CNOTs and single-qubit gates: when the control is 0 the circuit applies $ABC = I$; when it is 1 it applies $AXBXC$.

:::exercise The ZYZ decomposition
Write `zyz(U)` returning `(alpha, beta, gamma, delta)` with $U = e^{i\alpha}R_z(\beta)R_y(\gamma)R_z(\delta)$. Follow the proof: remove the determinant phase, read $\gamma$ from the magnitudes of the first column, and $\beta\pm\delta$ from its phases. Handle the cases where $a = 0$ or $c = 0$.

```python starter
import numpy as np

def zyz(U):
    return 0.0, 0.0, 0.0, 0.0
```

```python solution
import numpy as np

def zyz(U):
    U = np.asarray(U, dtype=complex)
    alpha = np.angle(np.linalg.det(U)) / 2
    V = U * np.exp(-1j * alpha)                      # det V = 1
    a, c = V[0, 0], V[1, 0]
    gamma = 2 * np.arctan2(abs(c), abs(a))
    b_plus_d = -2 * np.angle(a) if abs(a) > 1e-12 else 0.0
    b_minus_d = 2 * np.angle(c) if abs(c) > 1e-12 else 0.0
    beta, delta = (b_plus_d + b_minus_d) / 2, (b_plus_d - b_minus_d) / 2
    return float(alpha), float(beta), float(gamma), float(delta)
```

```python tests
import numpy as np
from qc import H, X, Y, Z, S, T, SX, Rz, Ry, U3
def rebuild(a, b, g, d): return np.exp(1j * a) * Rz(b) @ Ry(g) @ Rz(d)
for name, G in [("H", H), ("X", X), ("Y", Y), ("Z", Z), ("S", S), ("T", T), ("sqrtX", SX)]:
    check_close(rebuild(*zyz(G)), G, f"{name} = e^(i a) Rz(b) Ry(g) Rz(d)", tol=1e-9)
rng = np.random.default_rng(2)
ok = True
for _ in range(200):
    G = np.exp(1j * rng.uniform(0, 6)) * U3(*rng.uniform(0, 6, 3))
    ok = ok and np.allclose(rebuild(*zyz(G)), G, atol=1e-9)
check(ok, "200 random unitaries (with random global phases) are rebuilt exactly")
check(0 <= zyz(U3(2.5, 1, 1))[2] <= np.pi, "gamma lies in [0, pi]")
```

**Line by line.**

- `alpha = angle(det U)/2`: $\det(e^{i\alpha}V) = e^{2i\alpha}\det V$, and the rotations have determinant 1, so $\alpha$ is half the phase of the determinant. Dividing it out leaves $V\in SU(2)$.
- `gamma = 2 * arctan2(|c|, |a|)`: in $V$, $|a| = \cos\tfrac\gamma2$ and $|c| = \sin\tfrac\gamma2$.
- The phase of $a = V_{00}$ is $-(\beta+\delta)/2$, and that of $c = V_{10}$ is $(\beta-\delta)/2$. Solving gives $\beta$ and $\delta$.
- When $c = 0$ (a diagonal gate such as $Z$, $S$, $T$) only $\beta+\delta$ is determined, so we set $\beta - \delta = 0$. When $a = 0$ (such as $X$) only $\beta-\delta$ matters. Any split works.
- The second branch of the square root ($\alpha+\pi$, $V\to -V$) is absorbed automatically: the phases of $a$ and $c$ then shift by $\pi$, which changes $\beta$ by $2\pi$, and $R_z(\beta+2\pi) = -R_z(\beta)$ cancels the sign.
:::

## 6.6 Identities for simplifying circuits

Compilers rewrite circuits with identities such as these (all up to global phase where noted):

| Identity | Use |
|---|---|
| $HH = XX = YY = ZZ = I$, $SS^\dagger = TT^\dagger = I$ | cancel adjacent inverses |
| $R_\sigma(a)R_\sigma(b) = R_\sigma(a+b)$ | merge rotations about the same axis |
| $T^2 = S$, $S^2 = Z$ | merge phase gates |
| $HXH = Z$, $HZH = X$, $HR_z(\theta)H = R_x(\theta)$ | change axis |
| $XR_z(\theta)X = R_z(-\theta)$, $XR_y(\theta)X = R_y(-\theta)$ | move $X$ through rotations ("Pauli frame") |
| $HSH = R_x(\tfrac\pi2) \simeq \sqrt X$ | |
| $SHS \simeq R_x(-\tfrac\pi2)$; $(SH)^3 \simeq I$ | Clifford relations |

**Diagonal gates commute** with each other and with $Z$ measurement, and therefore with each other's order. That makes $Z$ rotations easy to move around: they are often "virtual" in hardware, implemented by updating the phase of all later pulses at zero cost.

:::quiz single
A circuit applies $T$, $T$, $S$, $Z$, $S^\dagger$ in that order to one qubit. Which single gate is it, up to global phase?
- [ ] $T$
- [ ] $Z$
- [x] $S^\dagger$
- [ ] the identity
> All are diagonal, so add their $z$-rotation angles: $\tfrac\pi4+\tfrac\pi4+\tfrac\pi2+\pi-\tfrac\pi2 = \tfrac{3\pi}2 \equiv -\tfrac\pi2$, which is $S^\dagger$.
:::

:::quiz multi
Which of these equal $X$ up to a global phase?
- [x] $HZH$
- [x] $R_x(\pi)$
- [x] $S^\dagger Y S$
- [x] $HSSH$
- [ ] $SHS$
> $HZH = X$; $R_x(\pi) = -iX$; $S^\dagger YS = X$ (since $SXS^\dagger = Y$); $HS^2H = HZH = X$. $SHS \simeq R_x(-\tfrac\pi2)$, a quarter turn about $x$, not $X$.
:::

:::challenge X from H and S
target: qasm:qreg q[1]; x q[0];
gates: h,s
max: 4
n: 1

Build the $X$ gate using only $H$ and $S$, with at most four gates. The check compares unitaries (up to global phase).

```qasm solution
h q[0];
s q[0];
s q[0];
h q[0];
```
$SS = Z$ and $HZH = X$. Two $S$ gates are needed because the palette has no $Z$. In general $\{H, S\}$ generates the whole single-qubit Clifford group (24 elements up to phase).
:::

:::challenge The Hadamard gate in a hardware basis
target: qasm:qreg q[1]; h q[0];
gates: rz,sx
max: 3
n: 1

IBM's superconducting processors have only $R_z(\theta)$ (implemented virtually) and $\sqrt X$ as native single-qubit gates. Build $H$ from them with at most three gates. Click an $R_z$ to set its angle.

```qasm solution
rz(pi/2) q[0];
sx q[0];
rz(pi/2) q[0];
```
$H$ is a $\pi$ rotation about $(x+z)/\sqrt2$. As three rotations: $R_z(\tfrac\pi2)$, then $\sqrt X\simeq R_x(\tfrac\pi2)$, then $R_z(\tfrac\pi2)$. Track $\ket0$: $R_z$ does nothing; $R_x(\tfrac\pi2)$ moves it to $-y$; $R_z(\tfrac\pi2)$ rotates $-y$ to $+x$, giving $\ket+$. Track $\ket+$: $R_z(\tfrac\pi2)$ moves $+x$ to $+y$; $R_x(\tfrac\pi2)$ moves $+y$ to $+z$; the last $R_z$ leaves $+z$ alone, giving $\ket0$. So the circuit swaps $\ket0\leftrightarrow\ket+$, as $H$ does. In general every gate costs at most $R_z\sqrt XR_z\sqrt XR_z$ (project below).
:::

:::challenge Y from X and Z
target: qasm:qreg q[1]; y q[0];
gates: x,z,h
max: 2
n: 1

Build $Y$ from $X$ and $Z$.

```qasm solution
z q[0];
x q[0];
```
$Y = iXZ$: apply $Z$ **first** (it is rightmost in the product), then $X$. The global phase $i$ is invisible. The other order gives $ZX = iY$, also correct up to phase, so both orders pass. On a single qubit the order of two Paulis only ever changes a sign or phase.
:::

## 6.7 Native gate sets

Real hardware implements a few gates physically and compiles everything else:

| Platform | Native single-qubit gates | Native two-qubit gate |
|---|---|---|
| Superconducting (IBM) | $R_z(\theta)$ (virtual), $\sqrt X$, $X$ | ECR or CZ |
| Superconducting (Google) | $\sqrt X$-type rotations, $R_z$ (virtual), phased $X$ | $\sqrt{\text{iSWAP}}$, CZ |
| Trapped ions | $R(\theta,\varphi)$ rotations about any equatorial axis, $R_z$ | Mølmer–Sørensen $XX(\theta)$ |
| Neutral atoms | global and local rotations | CZ via Rydberg blockade |

Because $R_z$ is free and $\sqrt X$ costs one calibrated pulse, the cost of a single-qubit gate on IBM hardware is the number of $\sqrt X$ pulses: 0 for diagonal gates, 1 for gates like $H$ that need a single tilt, and at most 2 in general.

:::quiz single
Using $U(\theta,\varphi,\lambda) \simeq R_z(\varphi+\pi)\sqrt XR_z(\theta+\pi)\sqrt XR_z(\lambda)$, how many $\sqrt X$ pulses does a general single-qubit gate need?
- [ ] 1
- [x] 2
- [ ] 3
- [ ] 5
> Two physical pulses, with three virtual $R_z$ gates in between and around them. Some gates need fewer: diagonal gates need none, and $H$ or $R_x(\pi/2)$ need one.
:::

## 6.8 Repairing a faulty gate: composite pulses

In a real machine a gate is a pulse, and its strength is never exact. If the pulse is 5 % too strong, an $R_x(\pi)$ becomes $R_x(1.05\pi)$. You could calibrate better. Or you could use an old trick from nuclear magnetic resonance: a **sequence** of pulses in which the errors cancel each other.

To flip $\ket0$ to $\ket1$, replace the single pulse by

$$R_x(\tfrac\pi2)\;\to\;R_y(\pi)\;\to\;R_x(\tfrac\pi2).$$

If all three are too strong by the same factor $1+\epsilon$, the errors of the first and last quarter turn are undone by the half turn between them.

```python
import numpy as np
from qc import Rx, Ry, ket

print(" error   one pulse   three pulses   (probability of NOT reaching |1>)")
for eps in (0.0, 0.02, 0.05, 0.10, 0.20):
    f = 1 + eps
    one = Rx(f * np.pi) @ ket("0")
    three = Rx(f * np.pi / 2) @ Ry(f * np.pi) @ Rx(f * np.pi / 2) @ ket("0")
    print(f"{eps:5.0%}   {abs(one[0])**2:.2e}    {abs(three[0])**2:.2e}")
```

With 5 % error, the failure falls from about six in a thousand to four in a hundred thousand. Longer sequences (BB1, SK1) even protect the whole *gate*, not only one initial state.

:::quiz single
What does a composite pulse cost?
- [ ] Nothing, it's always better
- [x] Time: the sequence is longer, so the qubit has more time to lose its coherence
- [ ] More qubits
- [ ] A more precise pulse generator
> It helps against *systematic* errors that are the same for all pulses. Against random noise a longer sequence is worse.
:::

:::exercise Compare the two flips
Write `flip_error(eps, composite)`: the probability of not ending in $\ket1$, starting from $\ket0$, for the single pulse (`composite=False`) or the three-pulse sequence. Then `order(composite)`: fit how the error scales, $\text{error}\propto\epsilon^k$, from $\epsilon = 0.01$ and $0.02$, and return $k$ rounded to an integer.

```python starter
import numpy as np
from qc import Rx, Ry, ket

def flip_error(eps, composite):
    return eps

def order(composite):
    return 1
```

```python solution
import numpy as np
from qc import Rx, Ry, ket

def flip_error(eps, composite):
    f = 1 + eps
    if composite:
        psi = Rx(f * np.pi / 2) @ Ry(f * np.pi) @ Rx(f * np.pi / 2) @ ket("0")
    else:
        psi = Rx(f * np.pi) @ ket("0")
    return abs(psi[0]) ** 2

def order(composite):
    ratio = flip_error(0.02, composite) / flip_error(0.01, composite)
    return round(np.log2(ratio))
```

```python tests
import numpy as np
check_close(flip_error(0, True), 0, "a perfect sequence flips perfectly")
check_close(flip_error(0.1, False), np.sin(0.05 * np.pi) ** 2, "single pulse: sin^2(eps pi / 2)")
check(flip_error(0.05, True) < flip_error(0.05, False) / 50, "the sequence is more than 50 times better at 5 %")
check_close([order(False), order(True)], [2, 4], "error ~ eps^2 for one pulse, eps^4 for three")
```

**Line by line.** The operators act from right to left, so the first pulse stands on the right. Doubling $\epsilon$ multiplies an error $\propto\epsilon^k$ by $2^k$, so the logarithm of the ratio is $k$. Going from second to fourth order is what "cancels the first-order error" means: the *amplitude* of the mistake is now $\epsilon^2$ instead of $\epsilon$.
:::

## This module on one page

- $X$ flips, $Z$ changes the sign of $\ket1$, $H$ exchanges the $Z$ and $X$ bases.
- $S = \sqrt Z$, $T = \sqrt S$.
- Any one-qubit gate is $e^{i\alpha}R_z(\beta)R_y(\gamma)R_z(\delta)$.
- $HXH = Z$ and $HZH = X$.
- Real machines offer a few native gates; the compiler translates.

**Common mistakes**

| Mistake | Better |
|---|---|
| Reading the matrix product from left to right | the gate drawn first stands rightmost |
| $T$ is "a small Z rotation, so unimportant" | it's the expensive gate of fault tolerance |
| $R_z(\theta)$ equals $P(\theta)$ | only up to a global phase, which matters once the gate is controlled |

## Challenge questions

**1.** Prove $XR_y(\theta)X = R_y(-\theta)$ and use it to verify $AXBXC = e^{-i\alpha}U$ in the corollary of Section 6.5.

:::answer Answer
$XYX = -Y$, so $XR_y(\theta)X = Xe^{-i\theta Y/2}X = e^{-i\theta XYX/2} = e^{i\theta Y/2} = R_y(-\theta)$; likewise $XZX = -Z$ gives $XR_z(\theta)X = R_z(-\theta)$. Then $XBX = XR_y(-\tfrac\gamma2)X\,XR_z(-\tfrac{\delta+\beta}2)X = R_y(\tfrac\gamma2)R_z(\tfrac{\delta+\beta}2)$. So $AXBXC = R_z(\beta)R_y(\tfrac\gamma2)R_y(\tfrac\gamma2)R_z(\tfrac{\delta+\beta}2)R_z(\tfrac{\delta-\beta}2) = R_z(\beta)R_y(\gamma)R_z(\delta) = e^{-i\alpha}U$. And $ABC = R_z(\beta)R_y(\tfrac\gamma2)R_y(-\tfrac\gamma2)R_z(-\tfrac{\delta+\beta}2)R_z(\tfrac{\delta-\beta}2) = R_z(\beta)R_z(-\beta) = I$.
:::

**2.** How many single-qubit Clifford gates are there (up to global phase), and why?

:::answer Answer
24. A Clifford gate is fixed (up to phase) by where it sends $X$ and $Z$: $X$ can go to any of the 6 signed Paulis $\pm X,\pm Y,\pm Z$, and $Z$ must go to one of the 4 signed Paulis that anticommute with the image of $X$. $6\times4 = 24$. Geometrically these are the 24 rotations that map a cube (or octahedron with vertices at the six cardinal states) to itself: the octahedral group.
:::

**3.** Show that $\{H, T\}$ cannot produce $R_z(\theta)$ exactly for an arbitrary $\theta$, but can approximate it arbitrarily well.

:::answer Answer
Products of $H$ and $T$ have entries in the ring $\mathbb Z[\tfrac1{\sqrt2}, i]$ (Kliuchnikov, Maslov and Mosca 2013), and there are only countably many finite products, so most real $\theta$ (all those with $e^{i\theta}$ outside that ring, which includes most rational multiples of $\pi$, such as $\pi/16$) are unreachable exactly. Approximation works because $THTH$ is a rotation by an irrational multiple of $\pi$ (Module 04 project), whose powers come arbitrarily close to any rotation about its axis; with two such non-parallel axes, Euler's decomposition gives every rotation approximately. The Solovay–Kitaev theorem (Module 09) shows the approximation needs only $O(\log^c(1/\epsilon))$ gates.
:::

## Plan your project: a single-qubit compiler

Write the piece of a real compiler that handles single-qubit gates: take an arbitrary sequence of gates, merge it into one unitary, and emit the shortest equivalent circuit in IBM's native basis $\{R_z, \sqrt X\}$.

**What to build.**

1. `to_u3(U)`: angles $(\theta,\varphi,\lambda)$ and phase with $U = e^{i\alpha}U(\theta,\varphi,\lambda)$, using your ZYZ code.
2. `compile_native(U, tol)`: a list such as `[("rz", a), ("sx",), ("rz", b), ("sx",), ("rz", c)]` using
   - **0 pulses** if $U$ is diagonal: a single `rz`;
   - **1 pulse** if $\theta \approx \pi/2$: $U(\tfrac\pi2,\varphi,\lambda)\simeq R_z(\varphi+\tfrac\pi2)\sqrt XR_z(\lambda-\tfrac\pi2)$;
   - **2 pulses** otherwise: $R_z(\varphi+\pi)\sqrt XR_z(\theta+\pi)\sqrt XR_z(\lambda)$.
3. A **peephole optimiser** for gate-name strings such as `"h t t s h x z"`: multiply them out and recompile.
4. Tests: 1000 random unitaries compile correctly; $H$ uses one pulse; $T$, $S$, $Z$ use none; report the average pulse count over Haar-random gates.

**Plan before you code.** Derive the 1-pulse identity: start from $\sqrt X\simeq R_x(\tfrac\pi2)$ and write $R_x(\tfrac\pi2) = R_z(-\tfrac\pi2)R_y(\tfrac\pi2)R_z(\tfrac\pi2)$. When is a $U(\theta,\varphi,\lambda)$ equal to the identity up to phase, and how will you drop zero-angle $R_z$ gates? Why do Haar-random unitaries almost never need fewer than 2 pulses?

**Milestones.** (1) `to_u3` with round-trip tests. (2) The three-case compiler, verified with `equal_up_to_phase`. (3) Cleanup: drop $R_z(0)$ and normalise angles to $(-\pi,\pi]$. (4) The optimiser on gate strings. (5) Statistics.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from qc import H, X, Y, Z, S, T, Sdg, Tdg, SX, Rz, U3, equal_up_to_phase

NAMED = {"h": H, "x": X, "y": Y, "z": Z, "s": S, "t": T, "sdg": Sdg, "tdg": Tdg, "sx": SX}


def wrap(a):
    return (a + np.pi) % (2 * np.pi) - np.pi          # into [-pi, pi)


def to_u3(U):
    U = np.asarray(U, dtype=complex)
    alpha = np.angle(np.linalg.det(U)) / 2
    V = U * np.exp(-1j * alpha)
    a, c = V[0, 0], V[1, 0]
    theta = 2 * np.arctan2(abs(c), abs(a))
    bpd = -2 * np.angle(a) if abs(a) > 1e-12 else 0.0
    bmd = 2 * np.angle(c) if abs(c) > 1e-12 else 0.0
    phi, lam = (bpd + bmd) / 2, (bpd - bmd) / 2          # U(theta, phi, lam) ~ Rz(phi) Ry(theta) Rz(lam)
    return theta, wrap(phi), wrap(lam)


def compile_native(U, tol=1e-9):
    theta, phi, lam = to_u3(U)
    if abs(theta) < tol:                                    # diagonal: no pulse at all
        seq = [("rz", phi + lam)]
    elif abs(theta - np.pi / 2) < tol:
        seq = [("rz", lam - np.pi / 2), ("sx",), ("rz", phi + np.pi / 2)]
    else:
        seq = [("rz", lam), ("sx",), ("rz", theta + np.pi), ("sx",), ("rz", phi + np.pi)]
    out = []
    for g in seq:                                           # normalise angles, drop identities
        if g[0] == "rz":
            a = wrap(g[1])
            if abs(a) > tol:
                out.append(("rz", a))
        else:
            out.append(g)
    return out                                              # in time order: first element acts first


def unitary_of(seq):
    M = np.eye(2, dtype=complex)
    for g in seq:
        M = (Rz(g[1]) if g[0] == "rz" else SX) @ M          # later gates multiply on the left
    return M


def optimise(gate_string):
    M = np.eye(2, dtype=complex)
    for name in gate_string.split():
        M = NAMED[name] @ M
    return compile_native(M)


rng = np.random.default_rng(0)
pulses = []
for _ in range(1000):
    G = np.exp(1j * rng.uniform(0, 6.3)) * U3(*rng.uniform(0, 6.3, 3))
    seq = compile_native(G)
    assert equal_up_to_phase(unitary_of(seq), G)
    pulses.append(sum(g[0] == "sx" for g in seq))
print("1000 random gates compiled correctly; average sqrt(X) pulses:", np.mean(pulses))
for name, G in [("H", H), ("T", T), ("S", S), ("Z", Z), ("X", X), ("Y", Y), ("sqrtX", SX)]:
    seq = compile_native(G)
    assert equal_up_to_phase(unitary_of(seq), G)
    print(f"{name:6s} -> {[(g[0], round(g[1] / np.pi, 4)) if g[0] == 'rz' else g[0] for g in seq]}  (angles in units of pi)")
for s in ["h t t s h", "h h", "x z x z", "t t t t t t t t", "h s h s h s"]:
    print(f"{s!r:22s} -> {optimise(s)}")
```

**`to_u3`.** This is the ZYZ decomposition again, relabelled to OpenQASM's names: $\varphi = \beta$, $\theta = \gamma$, $\lambda = \delta$. Since $U(\theta,\varphi,\lambda) = e^{i(\varphi+\lambda)/2}R_z(\varphi)R_y(\theta)R_z(\lambda)$, both describe the same physical gate. `wrap` maps angles into $[-\pi,\pi)$, because $R_z(a)$ and $R_z(a+2\pi)$ differ only by a global sign.

**The three cases of `compile_native`.**

- If $\theta = 0$, the gate is $R_z(\varphi)R_z(\lambda) = R_z(\varphi+\lambda)$: diagonal, implemented for free.
- If $\theta = \tfrac\pi2$: $R_y(\tfrac\pi2) = R_z(\tfrac\pi2)R_x(\tfrac\pi2)R_z(-\tfrac\pi2)$ (conjugating an $x$ rotation by a quarter turn about $z$ gives a $y$ rotation). So $R_z(\varphi)R_y(\tfrac\pi2)R_z(\lambda) = R_z(\varphi+\tfrac\pi2)\sqrt X R_z(\lambda-\tfrac\pi2)$ up to phase. One pulse.
- Otherwise use $U \simeq R_z(\varphi+\pi)\sqrt XR_z(\theta+\pi)\sqrt XR_z(\lambda)$. It follows from $R_y(\theta) \simeq R_z(\pi)\sqrt X R_z(\theta+\pi)\sqrt X$ up to phase, which you can check by multiplying the matrices. Two pulses.

The lists are written in **time order** (the first element acts first), which is why the rightmost factor of each formula comes first in `seq`.

**Cleanup.** After wrapping, $R_z$ gates with angle $\approx 0$ are dropped. That is why $T$ compiles to a single `rz(π/4)` and $Z$ to `rz(-π)`, which is $Z$ up to phase.

**`unitary_of` and the test.** Gates are multiplied on the **left** as time advances. `equal_up_to_phase` compares while ignoring the global phase, which the compiler doesn't track (it is unobservable). All 1000 random unitaries pass.

**Results.** The average pulse count is 2.0: a Haar-random gate has $\theta$ exactly $\pi/2$ or $0$ with probability zero. $H$ compiles to `rz(π/2) sx rz(π/2)`, one pulse, matching the challenge above. $X$ needs 2 pulses ($\sqrt X\sqrt X$). The optimiser shows real simplifications: `"h h"` and `"x z x z"` collapse to the empty circuit (the identity, up to the phase $-1$ for $XZXZ$), `"t t t t t t t t"` to nothing ($T^8 = I$), and `"h t t s h"` $= HZH = X$ to two pulses.
:::

## The research frontier

- **Optimal synthesis over Clifford+T.** For fault-tolerant machines, approximating $R_z(\theta)$ with the fewest $T$ gates matters enormously. Number-theoretic algorithms (Ross and Selinger 2016) reach about $3\log_2(1/\epsilon)$ T gates, close to optimal. Repeat-until-success circuits and mixed fallback strategies do better on average.
- **Pulse-level and optimal control**: shaped microwave pulses (DRAG) suppress leakage to the transmon's third level, and gate errors below $10^{-4}$ are now routine. Calibrating these gates automatically, and keeping them stable, is a large engineering effort.
- **Pauli frames.** Instead of applying Pauli corrections, track them classically and reinterpret later measurements. This is essential in error correction and teleportation-based computing.

**Read next.** Nielsen and Chuang, Sections 4.1–4.2. McKay et al., "Efficient Z gates for quantum computing", *Phys. Rev. A* 96 (2017). Ross and Selinger, "Optimal ancilla-free Clifford+T approximation of z-rotations", *Quantum Inf. Comput.* 16 (2016).

## Five books, one chapter

:::merge
all: Pauli gates, Hadamard, phases and rotations, and three rotations suffice for everything.
nc | proves the $Z$–$Y$ decomposition and builds controlled gates on it.
wong | practises each gate with small calculations and circuit identities.
gentle | asks how to realise *any* transformation, and builds it up from simple ones.
hidary | lists all operators with symbol, matrix and code.
differ: The names $S$, $T$ and "π/8 gate" confuse everybody: the π/8 gate is $T$, whose angle is π/4. The name comes from an equivalent form with $e^{\pm i\pi/8}$.
:::

**Further reading on this topic**

:::books
barenco | the whole paper | Elementary gates for quantum computation: where the constructions come from
mermin | Chapter 1 | Reversible operations on qubits
:::
