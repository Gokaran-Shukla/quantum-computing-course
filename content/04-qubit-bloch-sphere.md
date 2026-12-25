---
title: "The Qubit and the Bloch Sphere"
part: Part I · Foundations
focus: ★★★ Core
time: 7 h
summary: A complete picture of one qubit. Why a qubit state needs only two real angles once normalisation and global phase are removed; the Bloch sphere and the Bloch vector (⟨X⟩, ⟨Y⟩, ⟨Z⟩); the six cardinal states; why orthogonal states are antipodal and the overlap formula |⟨ψ|φ⟩|² = (1 + r·s)/2; every single-qubit gate as a rotation of the sphere; how physical qubits (spins, photons, atoms, superconducting circuits) realise it; and where the picture stops working. Project - map any 2×2 unitary to its rotation axis and angle and its 3×3 rotation matrix, and visualise the two-to-one correspondence between SU(2) and SO(3).
tag: One qubit as a point on a globe: the picture that makes gates easy to see.
first: 1,2,3
---

One qubit has a complete, exact geometric picture: the **Bloch sphere**. Every pure state is a point on a sphere, every gate is a rotation, and every measurement is a projection onto an axis. Develop a feel for it now; nothing like it exists for two or more qubits, but almost every multi-qubit intuition starts from this one.

:::start
plain: Picture a globe. The north pole is 0, the south pole is 1, and every other place is a mixture with a certain phase. Gates turn the globe. Measuring asks: north or south?
can: place any qubit state on the sphere
can: see a gate as a rotation
can: say what the picture can't show
words: Bloch sphere, Bloch vector, global phase, relative phase, Pauli matrices, rotation gate
:::

## 4.1 Two angles are enough

A qubit state $\alpha\ket0+\beta\ket1$ has two complex numbers, which makes four real parameters. Two of them are redundant:

1. **Normalisation**, $|\alpha|^2+|\beta|^2 = 1$, removes one.
2. **Global phase**: $\ket\psi$ and $e^{i\gamma}\ket\psi$ give identical probabilities for every possible measurement (Module 01, challenge question 4), so they are the same physical state. That removes another.

Choose the global phase so that $\alpha$ is real and non-negative. Then $\alpha = \cos\tfrac\theta2$ and $\beta = e^{i\varphi}\sin\tfrac\theta2$ for unique angles $\theta\in[0,\pi]$ and $\varphi\in[0, 2\pi)$:

$$\boxed{\ket\psi = \cos\frac{\theta}{2}\ket0 + e^{i\varphi}\sin\frac\theta2\ket1 }$$

These are spherical coordinates: $\theta$ is the polar angle measured from the north pole and $\varphi$ the azimuth. The point

$$\vec r = (\sin\theta\cos\varphi,\ \sin\theta\sin\varphi,\ \cos\theta)$$

is the **Bloch vector**. The half angles are not a typo. $\ket0$ ($\theta = 0$) and $\ket1$ ($\theta = \pi$) are orthogonal, yet they sit at opposite poles, 180° apart, not 90° apart. The map from states to the sphere **doubles angles**.

:::bloch theta=1.0472 phi=0.7854
:::

Play with the lab: drag the $\theta$ and $\varphi$ sliders and watch the amplitudes; apply gates and watch the arrow rotate along the traced path; press **Measure** to see the state jump to a pole.

:::quiz single
Which state has Bloch angles $\theta = \pi/2$, $\varphi = \pi$?
- [ ] $\ket+$
- [x] $\ket-$
- [ ] $\ket{+i}$
- [ ] $\ket1$
> $\cos\tfrac\pi4\ket0 + e^{i\pi}\sin\tfrac\pi4\ket1 = \tfrac1{\sqrt2}(\ket0-\ket1) = \ket-$, on the equator at the $-x$ point.
:::

:::quiz multi
Which statements about the parametrisation $\cos\tfrac\theta2\ket0 + e^{i\varphi}\sin\tfrac\theta2\ket1$ are true?
- [x] It covers every single-qubit pure state up to global phase
- [x] At $\theta = 0$ the value of $\varphi$ doesn't matter: every $\varphi$ gives $\ket0$
- [ ] The states $\ket0$ and $\ket1$ are 90° apart on the sphere
- [x] Multiplying the state by $-1$ doesn't change its point on the sphere
- [ ] $\theta$ ranges over $[0, 2\pi)$
> The poles are coordinate singularities: at $\theta = 0$ the $\varphi$-dependent term is multiplied by $\sin 0 = 0$. $\ket0$ and $\ket1$ are antipodal (180°). A global phase doesn't change the Bloch vector. $\theta\in[0,\pi]$, like latitude.
:::

## 4.2 The Bloch vector is a vector of expectation values

The Bloch vector has a physical meaning: its components are the expectation values of the three Pauli observables,

$$\vec r = \big(\bra\psi X\ket\psi,\ \bra\psi Y\ket\psi,\ \bra\psi Z\ket\psi\big).$$

Check the $z$-component: $\bra\psi Z\ket\psi = \cos^2\tfrac\theta2 - \sin^2\tfrac\theta2 = \cos\theta$. Equivalently, the projector onto the state is

$$\ketbra\psi\psi = \frac{1}{2}\big(I + r_xX + r_yY + r_zZ\big) = \frac{I + \vec r\cdot\vec\sigma}{2}.$$

(Module 21 shows that **mixed** states fill the **inside** of the ball, $|\vec r|<1$.) The six **cardinal states** are the eigenstates of the Paulis:

| State | Definition | Bloch vector | Eigenstate of |
|---|---|---|---|
| $\ket0$ | | $(0,0,1)$ north pole | $Z$, eigenvalue $+1$ |
| $\ket1$ | | $(0,0,-1)$ south pole | $Z$, eigenvalue $-1$ |
| $\ket+$ | $\tfrac1{\sqrt2}(\ket0+\ket1)$ | $(1,0,0)$ | $X$, $+1$ |
| $\ket-$ | $\tfrac1{\sqrt2}(\ket0-\ket1)$ | $(-1,0,0)$ | $X$, $-1$ |
| $\ket{+i}$ | $\tfrac1{\sqrt2}(\ket0+i\ket1)$ | $(0,1,0)$ | $Y$, $+1$ |
| $\ket{-i}$ | $\tfrac1{\sqrt2}(\ket0-i\ket1)$ | $(0,-1,0)$ | $Y$, $-1$ |

**Overlaps from geometry.** For two pure states with Bloch vectors $\vec r$ and $\vec s$,

$$|\braket\psi\phi|^2 = \Tr\big(\ketbra\psi\psi\,\ketbra\phi\phi\big) = \frac{1 + \vec r\cdot\vec s}{2} = \cos^2\frac{\Theta}{2},$$

where $\Theta$ is the angle between the vectors. Orthogonal states are **antipodal** ($\vec r\cdot\vec s = -1$). States 90° apart on the sphere, such as $\ket0$ and $\ket+$, have overlap $\tfrac12$. These are called **mutually unbiased**: measuring one in the other's basis gives a fair coin.

```python
import numpy as np
from qc import ket, bloch

for name in ["0", "1", "+", "-", "r", "l"]:
    print(f"|{name}>  Bloch vector = {np.round(bloch(ket(name)), 6)}")

theta, phi = 1.1, 2.3
psi = np.array([np.cos(theta / 2), np.exp(1j * phi) * np.sin(theta / 2)])
r = bloch(psi)
print("from the angles:", np.round([np.sin(theta) * np.cos(phi), np.sin(theta) * np.sin(phi), np.cos(theta)], 6))
print("from <X>,<Y>,<Z>:", np.round(r, 6))
s = bloch(ket("+"))
print("|<psi|+>|^2 =", abs(np.vdot(psi, ket("+"))) ** 2, " (1 + r.s)/2 =", (1 + r @ s) / 2)
```

:::quiz single
What is $|\braket{0}{-i}|^2$, and what is the angle between their Bloch vectors?
- [ ] $0$, 180°
- [x] $\tfrac12$, 90°
- [ ] $1$, 0°
- [ ] $\tfrac12$, 45°
> $\ket0$ is the north pole and $\ket{-i}$ lies on the equator at $-y$: 90° apart, so the overlap is $\cos^2 45° = \tfrac12$. Directly: $|\braket0{-i}|^2 = |1/\sqrt2|^2$.
:::

:::quiz multi
A state has Bloch vector $\vec r = (0, -\tfrac{\sqrt3}2, \tfrac12)$. Which statements hold?
- [x] $\bra\psi Z\ket\psi = \tfrac12$
- [x] Measuring in the computational basis gives 0 with probability $\tfrac34$
- [ ] Measuring $X$ gives $+1$ with probability $\tfrac34$
- [x] $\theta = \pi/3$
- [x] $\varphi = 3\pi/2$
> $P(0) = \tfrac{1+r_z}2 = \tfrac34$. $\langle X\rangle = r_x = 0$, so an $X$ measurement is 50/50. $\cos\theta = \tfrac12$ gives $\theta = \pi/3$; the vector points along $-y$ in the plane, so $\varphi = 3\pi/2$. The state is $\tfrac{\sqrt3}2\ket0 - \tfrac i2\ket1$.
:::

:::exercise From angles to a state
Write `state_from_angles(theta, phi)` returning the 2-component complex state $\cos\tfrac\theta2\ket0 + e^{i\varphi}\sin\tfrac\theta2\ket1$.

```python starter
import numpy as np

def state_from_angles(theta, phi):
    return np.array([np.cos(theta), np.exp(1j * phi) * np.sin(theta)])
```

```python solution
import numpy as np

def state_from_angles(theta, phi):
    return np.array([np.cos(theta / 2), np.exp(1j * phi) * np.sin(theta / 2)], dtype=complex)
```

```python tests
import numpy as np
from qc import ket, bloch
check_state(state_from_angles(np.pi, 0), ket("1"), "theta = pi is |1>")
check_state(state_from_angles(np.pi / 2, 0), ket("+"), "theta = pi/2, phi = 0 is |+>")
check_state(state_from_angles(np.pi / 2, np.pi / 2), ket("r"), "theta = phi = pi/2 is |+i>")
t, p = 0.9, 4.0
check_close(bloch(state_from_angles(t, p)), [np.sin(t) * np.cos(p), np.sin(t) * np.sin(p), np.cos(t)], "the Bloch vector points at (theta, phi)")
check_close(np.linalg.norm(state_from_angles(2.0, 1.0)), 1, "the state is normalised")
```

**Line by line.** The only trap is the half angle. With `np.cos(theta)` the poles come out wrong: $\theta = \pi$ would give $-\ket0$ instead of $\ket1$. `np.exp(1j * phi)` is the relative phase $e^{i\varphi}$ on the $\ket1$ amplitude.
:::

:::exercise From a state back to the sphere
Write `angles_from_state(psi)` returning `(theta, phi)` with $\theta\in[0,\pi]$ and $\varphi\in[0,2\pi)$ for any normalised 2-component state, **including** states with an arbitrary global phase such as $i\ket+$. At the poles return $\varphi = 0$.

```python starter
import numpy as np

def angles_from_state(psi):
    a, b = psi
    theta = 2 * np.arccos(abs(a))
    phi = np.angle(b)
    return theta, phi
```

```python solution
import numpy as np

def angles_from_state(psi):
    a, b = np.asarray(psi, dtype=complex)
    theta = 2 * np.arctan2(abs(b), abs(a))
    if abs(a) < 1e-12 or abs(b) < 1e-12:
        return float(theta), 0.0
    phi = (np.angle(b) - np.angle(a)) % (2 * np.pi)
    return float(theta), float(phi)
```

```python tests
import numpy as np
from qc import ket
def same(a, b): return np.allclose(a, b, atol=1e-9)
check(same(angles_from_state(ket("+")), (np.pi / 2, 0)), "|+> has theta = pi/2, phi = 0")
check(same(angles_from_state(1j * ket("+")), (np.pi / 2, 0)), "a global phase is ignored: i|+> is still (pi/2, 0)")
check(same(angles_from_state(ket("l")), (np.pi / 2, 3 * np.pi / 2)), "|-i> has phi = 3pi/2, in [0, 2pi)")
check(same(angles_from_state(-ket("1")), (np.pi, 0)), "at the south pole phi = 0")
t, p = 2.5, 5.9
psi = np.exp(0.7j) * np.array([np.cos(t / 2), np.exp(1j * p) * np.sin(t / 2)])
check(same(angles_from_state(psi), (t, p)), "round trip with a random global phase")
```

**Line by line.**

- `theta = 2 * np.arctan2(abs(b), abs(a))`: since $|a| = \cos\tfrac\theta2$ and $|b| = \sin\tfrac\theta2$, their ratio fixes $\tfrac\theta2\in[0,\tfrac\pi2]$. `arctan2` is accurate everywhere. `arccos(abs(a))` would also work, but loses precision near the poles and can fail if rounding makes $|a|$ slightly larger than 1.
- At a pole one amplitude is zero and $\varphi$ is undefined; returning 0 is the convention the specification asks for.
- `np.angle(b) - np.angle(a)` is the **relative** phase. Subtracting the phase of $a$ removes any global phase, which is what the starter misses: it gives the wrong $\varphi$ for $i\ket+$.
- `% (2 * np.pi)` maps the result into $[0, 2\pi)$, because `np.angle` returns values in $(-\pi, \pi]$.
:::

## 4.3 Gates are rotations

Every single-qubit unitary, up to global phase, is a **rotation of the Bloch sphere** about some axis $\hat n$ by some angle $\alpha$:

$$R_{\hat n}(\alpha) = e^{-i\alpha\,(\hat n\cdot\vec\sigma)/2} = \cos\frac\alpha2\,I - i\sin\frac\alpha2\,(n_xX + n_yY + n_zZ).$$

(The formula is the $A^2 = I$ shortcut of Module 02, since $(\hat n\cdot\vec\sigma)^2 = I$ for a unit vector $\hat n$.) Under $R_{\hat n}(\alpha)$ the Bloch vector rotates by angle $\alpha$ about $\hat n$, right-handed. The standard gates:

| Gate | Matrix | Rotation (up to global phase) |
|---|---|---|
| $X$ | $\begin{pmatrix}0&1\\1&0\end{pmatrix}$ | $\pi$ about $x$ |
| $Y$ | $\begin{pmatrix}0&-i\\i&0\end{pmatrix}$ | $\pi$ about $y$ |
| $Z$ | $\begin{pmatrix}1&0\\0&-1\end{pmatrix}$ | $\pi$ about $z$ |
| $H$ | $\tfrac1{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}$ | $\pi$ about $(x+z)/\sqrt2$, swapping the $x$ and $z$ axes |
| $S$ | $\mathrm{diag}(1, i)$ | $\pi/2$ about $z$ |
| $T$ | $\mathrm{diag}(1, e^{i\pi/4})$ | $\pi/4$ about $z$ |
| $\sqrt X$ | $\tfrac12\begin{pmatrix}1+i&1-i\\1-i&1+i\end{pmatrix}$ | $\pi/2$ about $x$ |

Gates in the lab above follow these rotations: try $H$ on $\ket0$ (the arrow swings to $+x$ along a great circle tilted at 45°), then $T$ several times.

**Why "up to global phase"?** $Z = \mathrm{diag}(1,-1)$, but $R_z(\pi) = \mathrm{diag}(-i, i) = -iZ$. They differ by the phase $-i$, which is invisible. The rotation group $SO(3)$ and the unitary group $SU(2)$ (unitaries with determinant 1) are related **two-to-one**: $U$ and $-U$ give the same rotation. A $2\pi$ rotation gives $R_{\hat n}(2\pi) = -I$, the famous sign change of a spin-½ particle under a full turn, which neutron interferometry has observed.

:::composer n=1 panels=bloch,state panel=bloch
h q[0];
t q[0];
t q[0];
:::

:::quiz single
Which gate rotates the Bloch sphere by 90° about the $z$-axis?
- [ ] $T$
- [x] $S$
- [ ] $Z$
- [ ] $H$
> $S = \mathrm{diag}(1, i) = e^{i\pi/4}R_z(\pi/2)$. It moves $\ket+\to\ket{+i}\to\ket-\to\ket{-i}$ around the equator. $T$ turns by 45° and $Z$ by 180°.
:::

:::quiz multi
Which statements about $R_z(\varphi) = \mathrm{diag}(e^{-i\varphi/2}, e^{i\varphi/2})$ are true?
- [x] It leaves $\ket0$ and $\ket1$ on their poles (it multiplies them by phases)
- [x] It rotates $\ket+$ around the equator by $\varphi$
- [x] $R_z(\varphi)$ and the phase gate $P(\varphi) = \mathrm{diag}(1, e^{i\varphi})$ differ only by a global phase
- [ ] $R_z(2\pi) = I$
- [ ] It changes the probabilities of measuring 0 and 1
> $R_z(2\pi) = \mathrm{diag}(-1,-1) = -I$, which is physically the identity but not the same matrix: this matters once the gate is *controlled* (Module 08). A rotation about $z$ preserves $\langle Z\rangle$, so the computational-basis probabilities don't change.
:::

:::exercise Rotation about any axis
Write `rotation(n, alpha)` returning the $2\times2$ matrix $R_{\hat n}(\alpha) = \cos\tfrac\alpha2 I - i\sin\tfrac\alpha2(n_xX+n_yY+n_zZ)$ for a 3-vector `n` (normalise it first). Then the tests check that it rotates Bloch vectors as Rodrigues' formula predicts.

```python starter
import numpy as np

def rotation(n, alpha):
    return np.eye(2, dtype=complex)
```

```python solution
import numpy as np

X = np.array([[0, 1], [1, 0]], dtype=complex)
Y = np.array([[0, -1j], [1j, 0]], dtype=complex)
Z = np.array([[1, 0], [0, -1]], dtype=complex)

def rotation(n, alpha):
    n = np.asarray(n, dtype=float)
    n = n / np.linalg.norm(n)
    ns = n[0] * X + n[1] * Y + n[2] * Z
    return np.cos(alpha / 2) * np.eye(2) - 1j * np.sin(alpha / 2) * ns
```

```python tests
import numpy as np
from qc import H, S, X as QX, bloch, equal_up_to_phase, ket
check(equal_up_to_phase(rotation([1, 0, 1], np.pi), H), "pi about (x+z)/sqrt2 is the Hadamard (up to phase)")
check(equal_up_to_phase(rotation([0, 0, 1], np.pi / 2), S), "pi/2 about z is S (up to phase)")
check(equal_up_to_phase(rotation([2, 0, 0], np.pi), QX), "the axis is normalised: [2,0,0] works like [1,0,0]")
def rodrigues(v, n, a):
    n = np.asarray(n) / np.linalg.norm(n)
    return v * np.cos(a) + np.cross(n, v) * np.sin(a) + n * (n @ v) * (1 - np.cos(a))
psi = np.array([np.cos(0.4), np.exp(0.9j) * np.sin(0.4)])
n, a = [0.3, -0.5, 0.8], 1.3
check_close(bloch(rotation(n, a) @ psi), rodrigues(bloch(psi), n, a), "the Bloch vector rotates by alpha about n (Rodrigues' formula)")
check_close(rotation([0, 1, 0], 2 * np.pi), -np.eye(2), "a 2pi rotation is -I: the spinor sign flip")
```

**Line by line.**

- The axis must be a **unit** vector; otherwise $(\hat n\cdot\vec\sigma)^2 \ne I$ and the formula is not unitary.
- `ns` is $\hat n\cdot\vec\sigma$, a Hermitian matrix with eigenvalues $\pm1$; the result is $e^{-i\alpha\,\hat n\cdot\vec\sigma/2}$.
- The Rodrigues test is the content of "gates are rotations": a $2\times2$ unitary acting on the state rotates the 3-vector $\vec r$ exactly as a $3\times3$ rotation matrix would.
- The last test shows the double cover: rotating by $2\pi$ gives $-I$, not $I$.
:::

:::challenge Prepare a state on a given latitude
target: state:[[0.8660254037844386,0],[0.5,0]]
gates: ry
max: 1
n: 1

Prepare $\cos\tfrac\pi6\ket0 + \sin\tfrac\pi6\ket1$ (the point at $\theta = \pi/3$, $\varphi = 0$) with a single $R_y$ gate. After placing it, click it and type the angle.

```qasm solution
ry(pi/3) q[0];
```
$R_y(\theta)\ket0 = \cos\tfrac\theta2\ket0 + \sin\tfrac\theta2\ket1$, a rotation by $\theta$ about $y$ that tips the north pole towards $+x$. To reach polar angle $\pi/3$ you need $\theta = \pi/3$: the amplitude angle is half the rotation angle.
:::

:::challenge A point on the equator
target: state:[[0.7071067811865476,0],[0.5,0.5]]
gates: h,t,s,z
max: 2
n: 1

Prepare $\tfrac1{\sqrt2}\big(\ket0 + e^{i\pi/4}\ket1\big)$, the equator point at azimuth 45°.

```qasm solution
h q[0];
t q[0];
```
$H$ takes the north pole to $+x$ (azimuth 0). $T$ rotates by $\pi/4$ about $z$, adding $e^{i\pi/4}$ to the $\ket1$ amplitude. The target's second amplitude is $\tfrac{1}{\sqrt2}e^{i\pi/4} = \tfrac12 + \tfrac i2$.
:::

:::challenge Reach |−i⟩ with H and T gates
target: state:|0>-i|1>
gates: h,t,tdg
max: 3
n: 1

Starting from $\ket0$, reach $\ket{-i} = \tfrac1{\sqrt2}(\ket0 - i\ket1)$ with at most three gates from $\{H, T, T^\dagger\}$.

```qasm solution
h q[0];
tdg q[0];
tdg q[0];
```
$H$ gives $\ket+$ at azimuth 0, and $\ket{-i}$ is at azimuth $-90°$. Each $T^\dagger$ rotates by $-45°$, so two are needed: $T^{\dagger2} = S^\dagger$. Six $T$ gates would also arrive, at $+270°$, but would exceed the budget. $\{H, T\}$ generates a **dense** set of rotations, which is the basis of universal fault-tolerant gate sets (Module 09).
:::

## 4.4 Real qubits on the sphere

The Bloch sphere is not just a picture: for several physical systems it **is** the geometry of the system.

- **Spin-½ (electron, nucleus).** The Bloch vector is the direction of the spin's magnetic moment. In a magnetic field along $z$ the Hamiltonian is $\tfrac{\omega}{2}Z$, and the evolution $e^{-i\omega tZ/2} = R_z(\omega t)$ makes the vector **precess** around the field at the Larmor frequency $\omega$. Pulses of an oscillating field perpendicular to it implement $R_x$ and $R_y$. This is NMR, the oldest form of quantum control.
- **Photon polarisation.** The sphere is the **Poincaré sphere**: the poles are horizontal and vertical polarisation, the equator holds the diagonal and circular ones. Wave plates are rotations.
- **Two-level atoms, ions and superconducting transmons.** $\ket0$ and $\ket1$ are two energy levels. A laser or microwave drive at the transition frequency rotates the state about an axis in the $xy$ plane set by the drive's phase. That is the Rabi oscillation of Module 02's project. Rotations about $z$ are usually free: they are done "virtually" by shifting the phase of later pulses.

Imperfections have Bloch-sphere pictures too. **Relaxation** ($T_1$) pulls the vector towards the north pole; **dephasing** ($T_2$) shrinks its component in the $xy$ plane, so the vector moves *inside* the sphere, and the state is no longer pure. Module 22 makes this precise.

:::quiz single
An electron spin in a magnetic field along $z$ starts in $\ket+$. What happens to it if nothing else is done?
- [ ] It stays at $+x$
- [ ] It decays to $\ket0$ immediately
- [x] It precesses around the equator: $\ket+\to\ket{+i}\to\ket-\to\cdots$ at the Larmor frequency
- [ ] It flips between $\ket0$ and $\ket1$
> The Hamiltonian $\tfrac\omega2Z$ generates $R_z(\omega t)$, a rotation about the field axis. The probabilities of 0 and 1 stay at ½ while the phase between them winds. (Real spins also relax slowly towards equilibrium; Module 22.)
:::

## 4.5 Where the picture stops

The Bloch sphere describes **one** qubit. For $n$ qubits, the pure states form a space of $2^{n+1}-2$ real dimensions (6 for two qubits), with no comparably simple geometry. You can still draw **one Bloch vector per qubit** using each qubit's reduced state (the composer's "Bloch spheres" tab does this), but those vectors don't determine the joint state: for an entangled state they lie *inside* the sphere, and the Bell states all have every single-qubit Bloch vector at the origin, though they are different, orthogonal states. Correlations live in the two-qubit expectation values such as $\langle ZZ\rangle$, not in the individual spheres.

:::composer n=2 panels=bloch,state panel=bloch
h q[0];
cx q[0],q[1];
:::

:::quiz single
Two qubits are in a Bell state. What do the per-qubit Bloch vectors show?
- [ ] Both point to the north pole
- [ ] They point in opposite directions
- [x] Both are at the centre of the sphere (length 0)
- [ ] They are undefined
> Each qubit on its own is maximally mixed: $\langle X\rangle = \langle Y\rangle = \langle Z\rangle = 0$. All the information is in the correlations ($\langle XX\rangle = \langle ZZ\rangle = 1$, $\langle YY\rangle = -1$), which the per-qubit spheres cannot show. A shrunken Bloch vector is a signature of entanglement (or noise).
:::

## 4.6 How different are two states? Angles on the sphere

Two pure states with Bloch vectors $\vec a$ and $\vec b$ at an angle $\gamma$ have the overlap

$$|\braket ab|^2 = \frac{1 + \vec a\cdot\vec b}2 = \cos^2\frac\gamma2 .$$

Read it on the globe:

| Angle $\gamma$ on the sphere | Overlap | Meaning |
|---|---|---|
| 0° | 1 | the same state |
| 90° | ½ | *mutually unbiased*: one is completely uncertain in the other's basis |
| 180° | 0 | orthogonal: can be told apart with certainty |

Orthogonal states aren't at right angles on the sphere: they're **opposite** each other. That's the factor ½ in every formula of this module, and the most frequent source of confusion.

**Two uses.** A measurement along $\vec b$ gives "yes" with the probability above, so you can read all one-qubit probabilities from the picture. And the distance along the sphere tells how long a gate must take: a field that turns the vector with angular speed $\Omega$ can't bring $\vec a$ to $\vec b$ in less time than $\gamma/\Omega$. That's the simplest *quantum speed limit*.

:::quiz single
Two states are 60° apart on the Bloch sphere. What's their overlap $|\braket ab|^2$?
- [ ] ½
- [ ] ¼
- [x] ¾
- [ ] $\sqrt3/2$
> $\cos^2 30° = \tfrac34$. Half of the angle on the sphere goes into the formula.
:::

:::exercise As far apart as possible
Four states on the sphere can have equal distances from each other: the corners of a tetrahedron. Write `tetrahedron()`, returning a list of four normalised one-qubit states, each pair with overlap $\tfrac13$. Start with $\ket0$.
:::hint Hint
$\cos^2(\gamma/2) = \tfrac13$ fixes the angle from the north pole. The other three are spread evenly in $\phi$, at 0°, 120° and 240°.
:::

```python starter
import numpy as np

def tetrahedron():
    return [np.array([np.cos(t), np.sin(t)]) for t in (0, np.pi / 4, np.pi / 2, 3 * np.pi / 4)]
```

```python solution
import numpy as np

def tetrahedron():
    a, b = np.sqrt(1 / 3), np.sqrt(2 / 3)
    states = [np.array([1, 0], dtype=complex)]
    for k in range(3):
        states.append(np.array([a, b * np.exp(2j * np.pi * k / 3)]))
    return states
```

```python tests
import numpy as np
from itertools import combinations
s = tetrahedron()
check_close(len(s), 4, "four states")
check(all(abs(np.linalg.norm(v) - 1) < 1e-9 for v in s), "all normalised")
check_close([abs(np.vdot(a, b)) ** 2 for a, b in combinations(s, 2)], [1 / 3] * 6, "every pair has overlap 1/3")
check_close(sum(np.outer(v, np.conj(v)) for v in s) / 2, np.eye(2), "together they form a measurement (half their projectors add up to I)")
```

**Line by line.** $\ket0$ has overlap $|a|^2 = \tfrac13$ with each of the others. Two of the others have overlap $|\tfrac13 + \tfrac23e^{\pm2\pi i/3}|^2 = |\tfrac13-\tfrac13\pm\tfrac{i}{\sqrt3}|^2 = \tfrac13$. The last test shows why physicists like these four: scaled by ½, they form one measurement (a "SIC-POVM") that reveals all about a qubit when repeated often enough.
:::

## This module on one page

- $\ket\psi = \cos\tfrac\theta2\ket0 + e^{i\phi}\sin\tfrac\theta2\ket1$: two angles are enough.
- The Bloch vector is $(\expval X, \expval Y, \expval Z)$.
- A global phase is invisible. A relative phase isn't.
- Opposite points are orthogonal states.
- One sphere per qubit doesn't show entanglement.

**Common mistakes**

| Mistake | Better |
|---|---|
| $\theta$ instead of $\theta/2$ in the state | half angles in states, full angles on the sphere |
| "$\ket0$ and $\ket1$ are at 90°" | at 180° on the sphere |
| Drawing two entangled qubits as two arrows | both arrows have length 0 |

## Challenge questions

**1.** Show that the map $\ket\psi\mapsto\vec r$ takes the global-phase equivalence classes of unit vectors in $\C^2$ one-to-one onto the unit sphere.

:::answer Answer
**Onto:** for any $(\theta,\varphi)$ the state $\cos\tfrac\theta2\ket0 + e^{i\varphi}\sin\tfrac\theta2\ket1$ has Bloch vector $(\sin\theta\cos\varphi, \sin\theta\sin\varphi,\cos\theta)$, so every point is reached. **One-to-one:** if $\ket\psi,\ket\phi$ have the same Bloch vector, then $\ketbra\psi\psi = \tfrac12(I+\vec r\cdot\vec\sigma) = \ketbra\phi\phi$. Equal projectors means $\ket\phi = \ketbra\psi\psi\ket\phi = \braket\psi\phi\ket\psi$, and $|\braket\psi\phi| = 1$, so the states differ by a phase. (This is the Hopf fibration $S^3\to S^2$, whose fibres are the global-phase circles.)
:::

**2.** Prove that $U(\vec r\cdot\vec\sigma)U^\dagger = (R\vec r)\cdot\vec\sigma$ defines a rotation $R$ for any $2\times 2$ unitary $U$.

:::answer Answer
$U(\vec r\cdot\vec\sigma)U^\dagger$ is Hermitian and traceless (the trace is cyclic, and the Paulis are traceless), so it equals $\vec r'\cdot\vec\sigma$ for some real $\vec r'$, and $\vec r'$ depends linearly on $\vec r$: $\vec r' = R\vec r$. Lengths are preserved, because $(\vec r\cdot\vec\sigma)^2 = |\vec r|^2I$ and conjugating by $U$ preserves squares, so $R$ is orthogonal. It is a proper rotation ($\det R = +1$), because $U$ can be connected continuously to $I$ and $\det R$ is continuous with values $\pm1$. The entries are $R_{jk} = \tfrac12\Tr(\sigma_jU\sigma_kU^\dagger)$, which the project computes.
:::

**3.** A spin-½ starts in $\ket0$. You apply $R_x(\pi/2)$, wait so that $R_z(\phi)$ acts, and apply $R_x(\pi/2)$ again (a Ramsey experiment). Find $P(1)$ as a function of $\phi$.

:::answer Answer
$R_x(\pi/2)\ket0$ puts the vector at $-y$. $R_z(\phi)$ rotates it in the equatorial plane by $\phi$, and the final $R_x(\pi/2)$ rotates about $x$. Work it out with the vector: start $(0,0,1)$; after $R_x(\pi/2)$, $(0,-1,0)$; after $R_z(\phi)$, $(\sin\phi, -\cos\phi, 0)$; after $R_x(\pi/2)$ (which maps $y\to z$, $z\to -y$), $(\sin\phi, 0, -\cos\phi)$. So $P(1) = \tfrac{1-r_z}2 = \tfrac{1+\cos\phi}{2} = \cos^2\tfrac\phi2$. Ramsey fringes measure phase accumulated in free precession, and with it frequencies, fields and $T_2$. The same pattern is the Mach–Zehnder of Module 01 and the core of phase estimation (Module 15).
:::

## Plan your project: from SU(2) to SO(3)

You will write the tools that connect matrices to rotations, and use them to *see* single-qubit gates.

**What to build.**

1. `to_axis_angle(U)`: for any $2\times2$ unitary, return the global phase $\gamma$, axis $\hat n$ and angle $\alpha\in[0,\pi]$ with $U = e^{i\gamma}R_{\hat n}(\alpha)$. Handle the identity (any axis) and $\alpha = \pi$ (where the sign of the axis is ambiguous).
2. `to_so3(U)`: the $3\times3$ rotation $R_{jk} = \tfrac12\Tr(\sigma_jU\sigma_kU^\dagger)$, with checks $R^TR = I$ and $\det R = 1$.
3. Verify the **homomorphism** $R(UV) = R(U)R(V)$ on random unitaries, and the **double cover** $R(-U) = R(U)$.
4. A table of the axis and angle of $X, Y, Z, H, S, T, \sqrt X$, and of the products $HTH$ and $THTH$. Is $THTH$ a rotation by a rational multiple of $\pi$?
5. Plot the Bloch-sphere trajectory of $\ket0$ under 50 repetitions of $THTH$.

**Plan before you code.**

- From $U = e^{i\gamma}(\cos\tfrac\alpha2I - i\sin\tfrac\alpha2\,\hat n\cdot\vec\sigma)$, how do you read off $\cos\tfrac\alpha2$ after removing the phase? (Use $\det U = e^{2i\gamma}$ and the trace.)
- Why is the sign of $\gamma$ ambiguous by $\pi$, and how does that interact with $\alpha\in[0,\pi]$?
- What does $R_{jk}$ mean physically? (The $j$-component of the image of the $k$-th axis.)

**Milestones.** (1) `to_so3` with orthogonality tests. (2) `to_axis_angle` with round-trip tests $U \approx e^{i\gamma}R_{\hat n}(\alpha)$. (3) The homomorphism tests. (4) The gate table. (5) The trajectory plot.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import matplotlib.pyplot as plt
from qc import X, Y, Z, H, S, T, SX, ket, bloch

PAULI = [X, Y, Z]


def rotation(n, alpha):
    n = np.asarray(n, float) / np.linalg.norm(n)
    return np.cos(alpha / 2) * np.eye(2) - 1j * np.sin(alpha / 2) * sum(c * P for c, P in zip(n, PAULI))


def to_so3(U):
    return np.array([[0.5 * np.real(np.trace(PAULI[j] @ U @ PAULI[k] @ U.conj().T)) for k in range(3)] for j in range(3)])


def to_axis_angle(U):
    U = np.asarray(U, dtype=complex)
    gamma = np.angle(np.linalg.det(U)) / 2          # U = e^{i gamma} V with det V = 1
    V = U * np.exp(-1j * gamma)
    c = np.real(np.trace(V)) / 2                     # cos(alpha/2)
    if c < 0:                                        # use -V instead, so alpha/2 <= pi/2
        V, gamma, c = -V, gamma + np.pi, -c
    c = min(1.0, c)
    alpha = 2 * np.arccos(c)
    if alpha < 1e-9:
        return (gamma + np.pi) % (2 * np.pi) - np.pi, np.array([0.0, 0.0, 1.0]), 0.0
    # V = cos I - i sin (n.sigma)  =>  n_k = i Tr(sigma_k V) / (2 sin)
    n = np.array([np.real(1j * np.trace(P @ V)) for P in PAULI]) / (2 * np.sin(alpha / 2))
    return (gamma + np.pi) % (2 * np.pi) - np.pi, n / np.linalg.norm(n), alpha


rng = np.random.default_rng(1)
def random_unitary():
    Q, R = np.linalg.qr(rng.normal(size=(2, 2)) + 1j * rng.normal(size=(2, 2)))
    return Q * (np.diag(R) / abs(np.diag(R)))

for _ in range(200):
    U, V = random_unitary(), random_unitary()
    RU = to_so3(U)
    assert np.allclose(RU.T @ RU, np.eye(3)) and np.isclose(np.linalg.det(RU), 1)
    assert np.allclose(to_so3(U @ V), RU @ to_so3(V))          # homomorphism
    assert np.allclose(to_so3(-U), RU)                          # double cover
    g, n, a = to_axis_angle(U)
    assert np.allclose(np.exp(1j * g) * rotation(n, a), U)      # round trip
print("SO(3) and axis-angle tests passed on 200 random unitaries")

print(f"{'gate':6s} {'axis':>24s} {'angle/pi':>9s}")
for name, G in [("X", X), ("Y", Y), ("Z", Z), ("H", H), ("S", S), ("T", T), ("sqrtX", SX), ("HTH", H @ T @ H), ("THTH", T @ H @ T @ H)]:
    g, n, a = to_axis_angle(G)
    print(f"{name:6s} {str(np.round(n, 4)):>24s} {a / np.pi:9.6f}")

psi, pts = ket("0"), []
for _ in range(50):
    psi = T @ H @ T @ H @ psi
    pts.append(bloch(psi))
pts = np.array(pts)
fig = plt.figure(figsize=(5, 5)); ax = fig.add_subplot(projection="3d")
u, v = np.mgrid[0:2 * np.pi:30j, 0:np.pi:15j]
ax.plot_wireframe(np.cos(u) * np.sin(v), np.sin(u) * np.sin(v), np.cos(v), color="lightgrey", linewidth=0.4)
ax.plot(*pts.T, "o-", ms=3)
g, n, a = to_axis_angle(T @ H @ T @ H)
ax.quiver(0, 0, 0, *n, color="red"); ax.set_title("|0⟩ under repeated THTH (red: the rotation axis)")
plt.show()
```

**`to_so3`.** Each entry $R_{jk} = \tfrac12\Tr(\sigma_jU\sigma_kU^\dagger)$ is the $\sigma_j$-coefficient of $U\sigma_kU^\dagger$, the image of the $k$-th axis (challenge question 2). `np.real` drops rounding-level imaginary parts.

**`to_axis_angle`, step by step.**

- $\det U = e^{2i\gamma}$ because $\det R_{\hat n}(\alpha) = 1$. So `gamma = angle(det)/2` and $V = e^{-i\gamma}U$ has determinant 1, which makes it an element of $SU(2)$.
- The square root has two branches, $\gamma$ and $\gamma+\pi$, giving $V$ and $-V$. Both are valid; we choose the one with $\Tr V \ge 0$, which makes $\alpha \in [0,\pi]$.
- $\Tr V = 2\cos\tfrac\alpha2$, so `alpha = 2 arccos(c)`. Clipping `c` at 1 protects `arccos` from rounding.
- $\Tr(\sigma_kV) = -2i\sin\tfrac\alpha2\,n_k$ (only the $\sigma_k$ term of $\hat n\cdot\vec\sigma$ survives, since $\Tr(\sigma_j\sigma_k) = 2\delta_{jk}$). So $n_k = i\Tr(\sigma_kV)/(2\sin\tfrac\alpha2)$.
- For $\alpha = 0$ (the identity up to phase) any axis works; we return $z$. The final `% (2π) − π` maps the phase into $[-\pi,\pi)$.

**The tests.** Random unitaries come from QR-decomposing a complex Gaussian matrix, with the phase of $R$'s diagonal fixed so that the distribution is uniform (Haar) over $U(2)$. The three assertions check orthogonality, the homomorphism $R(UV) = R(U)R(V)$ (composing gates composes rotations), and the double cover $R(-U) = R(U)$. The round trip confirms the decomposition.

**The table.** $X$, $Y$, $Z$ are $\pi$ about their axes; $H$ is $\pi$ about $(1,0,1)/\sqrt2$; $S$ is $\pi/2$ and $T$ is $\pi/4$ about $z$; $\sqrt X$ is $\pi/2$ about $x$. $HTH$ is $\pi/4$ about $x$: conjugating by $H$ swaps the $x$ and $z$ axes. So $THTH = T\cdot(HTH)$ is a $\pi/4$ turn about $x$ followed by a $\pi/4$ turn about $z$. It is a single rotation about the axis $\propto(\cos\tfrac\pi8, \sin\tfrac\pi8, \cos\tfrac\pi8)$ by an angle with $\cos\tfrac\alpha2 = \cos^2\tfrac\pi8$, that is $\alpha\approx 0.3489\pi$ (Nielsen and Chuang, Section 4.5.3). This angle is an **irrational multiple of $\pi$**, so the powers of $THTH$ never repeat: the orbit of any point fills its circle densely.

**The plot.** The 50 points lie on a circle around the red axis and never close up. Combined with a second irrational rotation about a different axis, such as $H(THTH)H$, this density is why $\{H, T\}$ can approximate **every** single-qubit gate (Module 09, Solovay–Kitaev).
:::

## The research frontier

- **Optimal control** designs drive pulses that implement rotations faster, and robustly against amplitude and frequency errors (composite pulses such as BB1 and CORPSE; GRAPE). Gate errors below $10^{-4}$ for single-qubit rotations are now routine on several platforms.
- **Qudits.** Using $d > 2$ levels (qutrits, cavity modes) gives richer geometry: the generalised Bloch "sphere" in $d^2 - 1$ dimensions is not a sphere and has complicated boundaries. This is an active area for hardware efficiency and error correction.
- **Geometric and holonomic gates** implement rotations through geometric (Berry) phases accumulated along closed paths on the sphere, aiming at robustness to certain control errors.

**Read next.** Nielsen and Chuang, Section 1.2 and Exercise 4.6. Sakurai and Napolitano, *Modern Quantum Mechanics*, Chapter 3 (rotations and spin-½). Vandersypen and Chuang, "NMR techniques for quantum control and computation", *Rev. Mod. Phys.* 76 (2004).

## Five books, one chapter

:::merge
all: Any one-qubit state is a point on the sphere, and any one-qubit gate is a rotation.
wong | reaches the sphere by trigonometry alone and practises it with a board game.
gentle | explains several geometric views of the state space, and why the global phase drops out.
nc | needs half a page for the picture, and uses it in the chapter on circuits and again for noise.
hidary | shows it beside the operators and their code.
differ: Nielsen and Chuang mention the sphere early and warn that it has no simple version for many qubits. Take the warning seriously: it's a picture of *one* qubit.
:::

**Further reading on this topic**

:::books
bernhardt | Chapters 2 and 3 | Spin and vectors with little mathematics
sakurai | Chapters 1 and 3 | Spin one-half in full quantum mechanics
:::
