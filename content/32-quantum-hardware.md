---
title: "Quantum Hardware"
part: Part VII · Hardware, Complexity and Practice
focus: ★★ Important
time: 9 h
summary: How qubits are actually built and controlled. The DiVincenzo criteria; superconducting circuits (the transmon Hamiltonian, charge dispersion and anharmonicity, microwave control, dispersive readout, two-qubit gates and the leakage problem); trapped ions (hyperfine qubits, Mølmer–Sørensen gates, shuttling architectures); neutral atoms (optical tweezers, the Rydberg blockade, reconfigurable arrays, erasure conversion); photonic, spin and topological approaches; the control stack from cryostat to compiler; a comparison of platforms as of 2026 and the roads to fault tolerance. Project - pulse-level control of a three-level transmon: Gaussian π pulses, leakage to the second excited state, and how DRAG pulses suppress leakage and phase errors.
tag: How qubits are really built: superconductors, ions, atoms, light, and what each does best.
first: 1,2,3,4,6
---

Every algorithm in this course runs on physical systems with very different strengths. A gate that takes 30 ns on a superconducting chip takes 100 μs on a trapped ion, but the ion keeps its coherence for seconds; neutral atoms can be rearranged mid-computation; photons fly at the speed of light but rarely interact. Understanding the hardware tells you which algorithms and error-correction schemes fit where, how to read device specifications, and why progress looks the way it does.

:::start
plain: A qubit can be a tiny electrical circuit, a single atom or a flash of light. Each is good at something: one is fast, another stays coherent for long, a third can be moved. There's no winner yet.
can: name the requirements for a quantum computer
can: explain how the main platforms work
can: compare machines fairly
words: DiVincenzo criteria, transmon, trapped ion, neutral atom, photonic qubit, coherence time, two-qubit gate, crosstalk
:::

## 32.1 What a quantum computer needs

**DiVincenzo's criteria** (2000):

1. A scalable physical system of well-characterised qubits.
2. Initialisation to a simple state such as $\ket{0\cdots0}$.
3. Coherence times much longer than gate times.
4. A universal set of gates.
5. Qubit-specific measurement.
6. (For networks) converting between stationary and flying qubits, and transmitting them.

Today's figures of merit add more: two-qubit gate fidelity (and its distribution across the chip, not just the best pair), connectivity, gate speed, mid-circuit measurement and reset with feed-forward, leakage and crosstalk, and how well all of this scales with qubit count.

## 32.2 Superconducting circuits

A superconducting island connected to ground through a **Josephson junction** behaves as a non-linear oscillator. With $\hat n$ the number of Cooper pairs on the island and $\hat\varphi$ the superconducting phase across the junction,

$$H = 4E_C(\hat n - n_g)^2 - E_J\cos\hat\varphi,$$

where $E_C = e^2/2C$ is the charging energy, $E_J$ the Josephson energy and $n_g$ an offset charge set by stray fields. The **transmon** (Koch et al., *PRA* 76, 042319, 2007) chooses $E_J/E_C\approx50$: the levels then depend exponentially weakly on $n_g$ (immunity to charge noise), and the spectrum is nearly harmonic, $f_{01}\approx\sqrt{8E_JE_C} - E_C$, with a small **anharmonicity** $\alpha = f_{12} - f_{01}\approx-E_C$ that lets microwave pulses address the $0\leftrightarrow1$ transition without exciting $1\leftrightarrow2$.

:::widget transmon
:::

**Control and readout.** Single-qubit gates are microwave pulses of 10–40 ns at the qubit frequency (4–8 GHz); $Z$ rotations are done in software by shifting the phase of later pulses ("virtual Z"). Readout couples each qubit to a microwave resonator: the resonator's frequency shifts by $\pm\chi$ depending on the qubit state (**dispersive readout**), and a few hundred nanoseconds of probing distinguishes them, assisted by quantum-limited parametric amplifiers.

**Two-qubit gates.** Tunable couplers or frequency tuning bring $\ket{11}$ and $\ket{20}$ into resonance to accumulate a conditional phase (CZ), or a cross-resonance drive on one qubit at its neighbour's frequency produces a $ZX$ interaction (IBM). Gate times are 20–100 ns, and the best two-qubit errors are around $10^{-3}$.

**Strengths and challenges.** Fast gates, lithographic fabrication and mature control; but nearest-neighbour connectivity on a 2D chip, millikelvin dilution refrigerators with heavy wiring per qubit, fabrication variability, two-level-system defects that make $T_1$ fluctuate, leakage, and correlated errors from cosmic rays. Google's Willow (105 qubits) and IBM's Heron processors are representative, with roadmaps based on surface codes (Google) and quantum LDPC codes with long-range couplers (IBM).

:::exercise Transmon levels from the charge basis
Write `transmon_levels(EJ, EC, ng, ncut=15, k=4)` returning the lowest $k$ eigenvalues of $4E_C(n-n_g)^2 - E_J\cos\varphi$ in the charge basis $n = -n_{\mathrm{cut}},\dots,n_{\mathrm{cut}}$, where $\cos\varphi$ couples $n$ and $n\pm1$ with amplitude $\frac12$.

```python starter
import numpy as np

def transmon_levels(EJ, EC, ng, ncut=15, k=4):
    return np.zeros(k)
```

```python solution
import numpy as np

def transmon_levels(EJ, EC, ng, ncut=15, k=4):
    n = np.arange(-ncut, ncut + 1)
    H = np.diag(4 * EC * (n - ng) ** 2) - EJ / 2 * (np.eye(len(n), k=1) + np.eye(len(n), k=-1))
    return np.linalg.eigvalsh(H)[:k]
```

```python tests
import numpy as np
EC = 0.25
E = transmon_levels(50 * EC, EC, 0.0)
f01, f12 = E[1] - E[0], E[2] - E[1]
check(abs(f01 - (np.sqrt(8 * 50 * EC * EC) - EC)) / f01 < 0.01, "f01 = sqrt(8 EJ EC) - EC within 1 %")
check(-0.32 < f12 - f01 < -0.22, "anharmonicity close to -EC = -0.25 GHz")
disp = lambda r: abs(np.diff(transmon_levels(r * EC, EC, 0.5)[:2])[0] - np.diff(transmon_levels(r * EC, EC, 0.0)[:2])[0])
check(disp(50) < 1e-4 and disp(5) > 1e-2, "charge dispersion is negligible for EJ/EC = 50, large for EJ/EC = 5")
check(disp(50) < disp(30) < disp(10), "and it falls rapidly with EJ/EC")
```

**Line by line.** In the charge basis, $\hat n$ is diagonal and $\cos\hat\varphi = \frac12(e^{i\hat\varphi}+e^{-i\hat\varphi})$ shifts $n$ by $\pm1$ (it transfers one Cooper pair across the junction), giving a tridiagonal matrix. Thirty-one charge states are plenty for the lowest levels. The tests reproduce the transmon's defining numbers: frequency, anharmonicity close to $-E_C$, and charge dispersion falling roughly as $e^{-\sqrt{8E_J/E_C}}$.
:::

## 32.3 Trapped ions

Ions such as $^{171}\mathrm{Yb}^+$, $^{40}\mathrm{Ca}^+$ or $^{137}\mathrm{Ba}^+$ are held by electric fields in vacuum. Qubits live in hyperfine or optical levels with coherence times of seconds to minutes; all ions in a chain share their collective motional modes, which act as a bus.

- **Gates**: lasers or microwaves drive single-qubit rotations; the **Mølmer–Sørensen** gate uses spin-dependent forces on the motion to implement $e^{-i\frac\pi4X\otimes X}$ between any pair of ions, after which the motion returns to its initial state.
- **Performance**: the best two-qubit fidelities of any platform (99.9 % and above), all-to-all connectivity, and high-fidelity readout by state-dependent fluorescence; but gates take tens to hundreds of microseconds.
- **Scaling**: long chains get crowded mode spectra, so **QCCD** architectures shuttle ions between zones on a chip (Quantinuum's H2 and Helios), and photonic links connect separate traps (IonQ and others).

:::challenge Build a CNOT from the Mølmer–Sørensen gate
target: qasm:qreg q[2]; cx q[0],q[1];
gates: rxx,rx,ry,rz
max: 5
n: 2

Trapped-ion hardware's native entangling gate is $R_{XX}(\pi/2) = e^{-i\frac\pi4X\otimes X}$. Build a CNOT (control $q_0$, target $q_1$) from one $R_{XX}(\pi/2)$ and single-qubit rotations.

```qasm solution
ry(pi/2) q[0];
rxx(pi/2) q[0],q[1];
rx(-pi/2) q[0];
rx(-pi/2) q[1];
ry(-pi/2) q[0];
```
$R_y(\frac\pi2)$ on the control maps $Z\to X$ there, so the $XX$ interaction acts like $ZX$: a conditional $X$ rotation of the target by $\pm\frac\pi2$ depending on the control. The $R_x(-\frac\pi2)$ on the target removes the unconditional half of that rotation, leaving a $\pi$ rotation only when the control is $\ket1$, which is CNOT up to phases; the remaining $R_x(-\frac\pi2)$ and $R_y(-\frac\pi2)$ on the control undo the basis change and cancel the leftover single-qubit phase. Compilers for ion hardware use this pattern (Maslov, *New J. Phys.* 19, 023035, 2017).
:::

## 32.4 Neutral atoms

Arrays of single atoms (rubidium, caesium, strontium, ytterbium) are trapped in optical tweezers and can be rearranged at will. Qubits are stored in long-lived hyperfine or nuclear-spin states.

**The Rydberg blockade.** Exciting an atom to a high-lying Rydberg state shifts the Rydberg levels of nearby atoms by an interaction $V\gg\Omega$, so two neighbours can't both be excited. Driving both atoms from $\ket{gg}$ then oscillates between $\ket{gg}$ and $\frac{1}{\sqrt2}(\ket{gr}+\ket{rg})$ at the enhanced Rabi frequency $\sqrt2\Omega$. Pulse sequences built on the blockade give CZ gates with fidelities around 99.5 % (Evered et al., *Nature* 622, 268, 2023).

**Strengths**: thousands of identical qubits, reconfigurable connectivity (atoms are moved mid-circuit to bring any pair together, enabling transversal gates between code blocks), parallel global control, and **erasure conversion** (errors that leave the atom in a detectable state). **Challenges**: slower cycle times than superconducting circuits, atom loss, and the speed of moves and readout. Harvard/QuEra demonstrated 48 logical qubits with transversal gates (Bluvstein et al., *Nature* 626, 58, 2024), and arrays of several thousand atoms have been operated continuously with reloading.

:::exercise Rabi oscillations and the Rydberg blockade
Write `rabi_excited(Omega, Delta, t)` returning the excited-state population of a two-level atom driven from $\ket g$ with Rabi frequency $\Omega$ and detuning $\Delta$ (from $H = \frac\Omega2X - \frac\Delta2Z$), using `scipy.linalg.expm`, and `blockade_rydberg_population(Omega, V, t)` for two atoms with Hamiltonian $\sum_i\frac\Omega2X_i + V\ket{rr}\bra{rr}$, starting in $\ket{gg}$, returning the probability of exactly one Rydberg excitation.

```python starter
import numpy as np
from scipy.linalg import expm

def rabi_excited(Omega, Delta, t):
    return 0.0

def blockade_rydberg_population(Omega, V, t):
    return 0.0
```

```python solution
import numpy as np
from scipy.linalg import expm

X = np.array([[0, 1], [1, 0]]); Z = np.diag([1.0, -1.0]); I = np.eye(2)

def rabi_excited(Omega, Delta, t):
    H = Omega / 2 * X - Delta / 2 * Z              # basis (|g>, |r>)
    psi = expm(-1j * H * t) @ np.array([1, 0])
    return float(abs(psi[1]) ** 2)

def blockade_rydberg_population(Omega, V, t):
    H = Omega / 2 * (np.kron(X, I) + np.kron(I, X)) + V * np.diag([0, 0, 0, 1])
    psi = expm(-1j * H * t) @ np.array([1, 0, 0, 0])
    return float(abs(psi[1]) ** 2 + abs(psi[2]) ** 2)
```

```python tests
import numpy as np
Om, De = 2 * np.pi, 2 * np.pi * 0.5
for t in (0.1, 0.3, 0.77):
    W = np.hypot(Om, De)
    check(abs(rabi_excited(Om, De, t) - Om ** 2 / W ** 2 * np.sin(W * t / 2) ** 2) < 1e-12, f"detuned Rabi formula at t = {t}")
check(abs(rabi_excited(Om, 0, np.pi / Om) - 1) < 1e-12, "resonant pi pulse: full transfer")
t_pi = np.pi / (np.sqrt(2) * Om)
check(blockade_rydberg_population(Om, 1000 * Om, t_pi) > 0.999, "blockaded pair: one shared excitation after pi/(sqrt 2 Omega)")
check(blockade_rydberg_population(Om, 0, np.pi / Om) < 1e-9, "without interaction both atoms are excited together at t = pi/Omega")
```

**Line by line.** For one atom, $H = \frac\Omega2X - \frac\Delta2Z$ is a precession about a tilted axis with frequency $\sqrt{\Omega^2+\Delta^2}$, and the excited population follows the generalised Rabi formula. For two atoms with a huge $V$, $\ket{rr}$ is pushed out of reach, and $\ket{gg}$ couples only to the symmetric state $\frac{1}{\sqrt2}(\ket{gr}+\ket{rg})$ with matrix element $\frac{\sqrt2\Omega}{2}$: a two-level system with Rabi frequency $\sqrt2\Omega$. Without interaction, the atoms evolve independently, and at $t = \pi/\Omega$ both are fully excited, so "exactly one excitation" has probability 0.
:::

## 32.5 Other platforms

- **Photonics**: photons are naturally robust and move fast, but two-photon gates are probabilistic. **Fusion-based** quantum computing (PsiQuantum) builds large entangled cluster states from small resource states and fusion measurements; continuous-variable approaches with **GKP** states (Xanadu) encode qubits in oscillators. Photonic **boson sampling** experiments (Jiuzhang) were early quantum-advantage claims (Module 33).
- **Spins in semiconductors**: electron spins in silicon quantum dots offer tiny qubits compatible with CMOS manufacturing, with two-qubit fidelities above 99 % in small devices; uniformity and wiring are the hurdles. **Colour centres** (NV in diamond, SiC defects) excel at networking and sensing.
- **Topological qubits**: Majorana zero modes in superconductor–semiconductor nanowires would offer intrinsically protected qubits. Microsoft reported a tetron device and interferometric parity measurements in 2025 (*Nature* 638, 651); the interpretation of the topological signatures remains contested in the community.

## 32.6 Comparing platforms (2026)

| | Superconducting | Trapped ions | Neutral atoms |
|---|---|---|---|
| Qubits per device | 100–1000+ | 30–100 | 100s–1000s |
| Best 2-qubit error | ~0.1–0.3 % | ≤0.1 % | ~0.5 % |
| 2-qubit gate time | 20–100 ns | 10–500 μs | 0.2–1 μs |
| Connectivity | nearest neighbour (plus couplers) | all-to-all (shuttling) | reconfigurable |
| QEC cycle | ~1 μs | ~10 ms–0.2 s | ~ms |
| Main challenge | wiring, defects, correlated errors | speed, scaling chains | speed, atom loss |

Numbers change quickly; treat these as orders of magnitude, and always compare the *distribution* of errors across a whole device under parallel operation, not the best single gate.

**The control stack.** Above the qubits sit cryogenics or vacuum and lasers; room-temperature or cryogenic control electronics generating thousands of synchronised pulses; FPGAs for fast feedback (real-time decoding, Module 24); calibration software that re-tunes the device continuously; and compilers (Module 34) that turn circuits into pulses.

:::quiz multi
Which statements are correct?
- [x] The transmon's large $E_J/E_C$ suppresses charge noise exponentially but reduces the anharmonicity only polynomially
- [x] Trapped ions offer all-to-all connectivity but slower gates than superconducting qubits
- [x] The Rydberg blockade prevents two nearby atoms from being excited to the Rydberg state simultaneously
- [ ] Neutral-atom arrays can't change their connectivity during a computation
- [ ] A topological qubit with demonstrated logical advantage was established without controversy in 2025
> Reconfigurability is one of neutral atoms' key strengths: atoms are moved between gates to create any interaction graph.
:::

## 32.7 Two instructive outsiders: magnetic resonance and defects in diamond

**Nuclear magnetic resonance (NMR)** ran the first quantum algorithms, up to factoring 15 with seven nuclear spins in 2001. Today nobody builds large computers with it. Why not?

The qubits are nuclear spins in a liquid, about $10^{20}$ identical molecules at room temperature. The energy gap is far smaller than $k_BT$, so the spins are almost completely random. The surplus in the lower state is only

$$\epsilon = \tanh\frac{hf}{2k_BT}\approx\frac{hf}{2k_BT} .$$

With 500 MHz and 300 K that's about $4\cdot10^{-5}$. One works with this tiny surplus and calls it a *pseudo-pure* state. But for $n$ qubits, the useful signal shrinks like $n\,\epsilon/2^n$: each additional qubit halves it. That's an exponential wall. NMR's pulses and tricks, however, live on in every other platform: composite pulses, spin echo, dynamical decoupling.

**The nitrogen–vacancy (NV) centre in diamond** goes the opposite way: one single defect, whose spin is initialised and read out with green laser light, *at room temperature*. As a computer it's hard to scale, because two centres can't be placed next to each other precisely enough. But as a **sensor** it's superb, since it feels tiny magnetic fields within nanometres. And as a node of a quantum network it has made history: the first loophole-free Bell test (2015) used two such centres 1.3 km apart.

The lesson: a qubit that's unsuitable for computing may be the best one for measuring or communicating (Module 39).

:::quiz single
Why doesn't the NMR signal of a *single* qubit decay in the same hopeless way?
- [ ] One spin is always pure
- [x] There are $10^{20}$ molecules, so even a surplus of $10^{-5}$ is a strong signal. Only the factor $2^{-n}$ is hopeless
- [ ] It's cooled to zero
- [ ] The signal doesn't depend on temperature
> The number of molecules is fixed, the factor $2^{-n}$ isn't: with 30 qubits it's $10^{-9}$.
:::

:::exercise The exponential wall
Write `polarisation(f, T)` for a frequency in Hz and a temperature in K, and `signal(n, f, T)` $= n\epsilon/2^n$. Then `max_qubits(f, T, molecules, needed)`: the largest $n\ge1$ for which `signal * molecules >= needed`, or 0 if even $n = 1$ isn't enough. (Note that $n/2^n$ never increases with $n$.)

```python starter
import math

def polarisation(f, T):
    return 1.0

def signal(n, f, T):
    return polarisation(f, T) / n

def max_qubits(f, T, molecules, needed):
    return 1
```

```python solution
import math

h, kB = 6.62607015e-34, 1.380649e-23

def polarisation(f, T):
    return math.tanh(h * f / (2 * kB * T))

def signal(n, f, T):
    return n * polarisation(f, T) / 2 ** n

def max_qubits(f, T, molecules, needed):
    n = 0
    while signal(n + 1, f, T) * molecules >= needed:
        n += 1
    return n
```

```python tests
check_close(polarisation(500e6, 300), 4.0e-5, "500 MHz at room temperature: 4e-5", tol=1e-6)
check(polarisation(5e9, 0.02) > 0.9999, "a 5 GHz transmon at 20 mK is almost pure")
check_close(signal(2, 5e8, 300) / signal(1, 5e8, 300), 1.0, "from one to two qubits the signal stays")
n = max_qubits(500e6, 300, 1e18, 1e10)
check(n == 15, "10^18 molecules, at least 10^10 needed: 15 qubits")
check(max_qubits(500e6, 300, 1e21, 1e10) - n in (10, 11), "a thousand times more substance: only about ten more qubits")
```

**Line by line.** The two level populations are proportional to $e^{\pm hf/2k_BT}$, and their normalised difference is the $\tanh$. In the last test, a factor of 1000 in the amount buys $\log_2 1000\approx10$ qubits (and a little more from the factor $n$). The same formula explains why superconducting qubits work at 20 mK: there $hf\gg k_BT$.
:::

## This module on one page

- Needed: good qubits, preparation, coherence, universal gates, measurement.
- Superconducting: fast (tens of ns), short coherence, fixed neighbours.
- Ions: very accurate, all-to-all, slow.
- Neutral atoms: many, movable, parallel gates.
- Photons: ideal for communication; gates succeed only with some probability.

**Common mistakes**

| Mistake | Better |
|---|---|
| Comparing only numbers of qubits | also errors, connectivity and speed |
| Long $T_2$ is enough | what counts is $T_2$ divided by gate time |
| Averages from a data sheet | the worst pair limits large circuits |

## Challenge questions

**1.** Why does a transmon need anharmonicity, and what limits how short a single-qubit pulse can be?

:::answer Answer
A harmonic oscillator has equally spaced levels, so a pulse resonant with $0\to1$ is also resonant with $1\to2$, $2\to3$, …, and the system can't be confined to two levels. The anharmonicity $\alpha$ makes $1\to2$ off-resonant by $|\alpha|$. A pulse of duration $\tau$ has a spectral width of order $1/\tau$; when $1/\tau$ approaches $|\alpha|/2\pi$ (about 250 MHz, so $\tau$ of a few ns), the pulse drives $1\to2$ and the qubit **leaks**. DRAG pulse shaping (the project) suppresses this to first order, allowing pulses of 10–20 ns with errors around $10^{-4}$.
:::

**2.** A Mølmer–Sørensen gate takes 200 μs and a superconducting CZ takes 50 ns. If ions have $T_2 = 1$ s and transmons $T_2 = 200$ μs, compare the number of gates per coherence time. What does this comparison leave out?

:::answer Answer
Ions: $1\ \mathrm s/200\ \mu\mathrm s = 5000$ gate times per $T_2$. Transmons: $200\ \mu\mathrm s/50\ \mathrm{ns} = 4000$. They are similar! What matters more is the actual gate error (dominated by control imperfections, not only decoherence), the wall-clock time of an algorithm (seconds versus hours for the same circuit: ions are about 4000 times slower per gate, which matters for error-corrected algorithms with billions of gates), connectivity (which changes SWAP overhead and code choice), parallelism, and readout and reset times within error-correction cycles.
:::

**3.** Explain why erasure errors are easier to correct than Pauli errors.

:::answer Answer
An erasure reveals *which* qubit failed (its location), though not the resulting state. A distance-$d$ code can correct up to $d-1$ erasures (versus $\lfloor(d-1)/2\rfloor$ unknown errors), because the decoder only has to determine the error on known positions. Thresholds rise accordingly: the surface code's threshold for pure erasure is about 50 % (the bond-percolation threshold) versus about 10 % for depolarising code-capacity noise. Hardware that converts most of its errors into detectable erasures (neutral atoms with leakage detection, dual-rail superconducting qubits) gets more out of the same code distance.
:::

## Plan your project: DRAG pulses on a three-level transmon

You will simulate microwave control of a transmon including its second excited state, and design pulses that perform an $X$ gate ($R_x(\pi)$) with minimal error.

**Model.** Rotating frame at the qubit frequency, three levels $\ket0,\ket1,\ket2$, anharmonicity $\alpha = -2\pi\times250$ MHz (in rad/ns), and

$$H(t) = \alpha\ketbra22 + \frac{\Omega_x(t)}{2}(a + a^\dagger) + \frac{\Omega_y(t)}{2}\,i(a^\dagger - a),$$

with $a = \ketbra01 + \sqrt2\ketbra12$ (the $\sqrt2$ is why driving $1\to2$ is stronger than $0\to1$).

**What to build.**

1. A Gaussian envelope $\Omega_x(t)$ of duration $T$ (width $\sigma = T/4$, shifted to vanish at the ends), scaled so that its area is $\pi$.
2. The **DRAG** quadrature $\Omega_y(t) = -\beta\,\dot\Omega_x(t)/\alpha$ (Motzoi, Gambetta, Rebentrost and Wilhelm, *PRL* 103, 110501, 2009).
3. The propagator by time-slicing (400 slices), the leakage $|\bra2U\ket0|^2$, and the average gate fidelity of the qubit block with respect to $R_x(\pi)$.
4. Results for $T = 4, 6, 8, 12, 20$ ns with $\beta = 0$ (plain Gaussian), $\beta = 1$, and the $\beta$ that minimises the gate error.

**Plan before you code.** Why should leakage fall rapidly with $T$? Which $\beta$ cancels leakage to first order, and is that the same $\beta$ that gives the best gate? How would you also include decoherence?

**Milestones.** (1) Propagator and a sanity check (large $T$ gives a near-perfect $X$). (2) Leakage versus $T$. (3) DRAG and the optimal $\beta$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from scipy.linalg import expm
from scipy.optimize import minimize_scalar

a = np.diag([1, np.sqrt(2)], 1).astype(complex)        # lowering operator on 3 levels
ad = a.conj().T
alpha = -2 * np.pi * 0.25                               # rad/ns
H0 = alpha * np.diag([0, 0, 1]).astype(complex)
target = np.array([[0, -1j], [-1j, 0]])                 # Rx(pi)


def propagator(T, beta, slices=400):
    dt, sig = T / slices, T / 4
    gauss = lambda x: np.exp(-(x - T / 2) ** 2 / (2 * sig ** 2)) - np.exp(-(T / 2) ** 2 / (2 * sig ** 2))
    mids = (np.arange(slices) + 0.5) * dt
    amp = np.pi / (gauss(mids).sum() * dt)              # area pi
    U = np.eye(3, dtype=complex)
    for x in mids:
        Ox = amp * gauss(x)
        dOx = amp * (-(x - T / 2) / sig ** 2) * np.exp(-(x - T / 2) ** 2 / (2 * sig ** 2))
        Oy = -beta * dOx / alpha
        H = H0 + 0.5 * Ox * (a + ad) + 0.5 * Oy * 1j * (ad - a)
        U = expm(-1j * H * dt) @ U
    return U


def errors(U):
    leak = abs(U[2, 0]) ** 2
    Uq = U[:2, :2]                                      # the qubit block (not unitary if there is leakage)
    F = (abs(np.trace(target.conj().T @ Uq)) ** 2 + np.trace(Uq.conj().T @ Uq).real) / 6
    return leak, 1 - F


print("  T(ns)   plain Gaussian (leak, error)   DRAG beta=1 (leak, error)   best beta, error")
for T in (4, 6, 8, 12, 20):
    l0, e0 = errors(propagator(T, 0.0))
    l1, e1 = errors(propagator(T, 1.0))
    best = minimize_scalar(lambda b: errors(propagator(T, b, 200))[1], bounds=(0, 3), method="bounded")
    lb, eb = errors(propagator(T, best.x))
    print(f"  {T:4.0f}    {l0:8.1e}  {e0:8.1e}             {l1:8.1e}  {e1:8.1e}          {best.x:.2f}  {eb:8.1e}")
```

**Propagator.** Over each short slice the Hamiltonian is nearly constant, so $U\approx\prod_ke^{-iH(t_k)\Delta t}$; 400 slices are ample for these smooth pulses. The pulse area $\int\Omega_x\,dt = \pi$ makes a $\pi$ rotation of an ideal two-level system.

**Fidelity.** For a qubit block $U_q$ that may have lost norm to leakage, the average gate fidelity is $F = \frac{|\Tr(V^\dagger U_q)|^2 + \Tr(U_q^\dagger U_q)}{d(d+1)}$ with $d = 2$ (Pedersen, Møller and Mølmer 2007).

**Results.** Without DRAG, a 4 ns Gaussian leaks about 25 % of the population into $\ket2$, and even at 8 ns the gate error is about 3 %. DRAG with $\beta = 1$ cuts leakage by orders of magnitude (to about $5\times10^{-6}$ at 8 ns), but the gate error barely improves: the remaining error is a **phase error** from the AC Stark shift that the drive induces via $\ket2$. Optimising $\beta$ gives $\beta\approx0.5$ and gate errors of about $10^{-3}$ at 8 ns and $10^{-4}$ at 12 ns, which is the known result that half-DRAG cancels the phase error while leakage stays small (Gambetta et al., *PRA* 83, 012308, 2011). In hardware, a small detuning of the drive is added as a further knob, and pulses are calibrated in closed loop on the device. Adding decoherence would add roughly $T/(3T_1)$ to the error, which is why shorter pulses are preferred once leakage is controlled.
:::

## The research frontier

- **Scaling the wiring**: cryogenic CMOS control, multiplexed readout, modular processors with microwave or optical links, and 3D integration for superconducting qubits.
- **Bosonic and hardware-efficient qubits**: cat qubits with exponentially suppressed bit flips (Alice & Bob, AWS Ocelot 2025), dual-rail erasure qubits, and GKP states that bring error-correction overheads down.
- **Atom and ion architectures for fault tolerance**: continuous reloading, zoned architectures with storage, entangling and readout zones, and transversal-gate-based logical computation.

**Read next.** Krantz et al., "A quantum engineer's guide to superconducting qubits", *Appl. Phys. Rev.* 6, 021318 (2019). Bruzewicz, Chiaverini, McConnell and Sage, "Trapped-ion quantum computing: progress and challenges", *Appl. Phys. Rev.* 6, 021314 (2019). Saffman, Walker and Mølmer, "Quantum information with Rydberg atoms", *Rev. Mod. Phys.* 82, 2313 (2010). Koch et al., "Charge-insensitive qubit design derived from the Cooper pair box", *PRA* 76, 042319 (2007).

## Five books, one chapter

:::merge
all: The same criteria for every platform, and every platform fails a different one most easily.
nc | explains the physics of early designs, with NMR, cavities and ions, still very instructive (section 32.7 here).
hidary | goes through nine technologies one after the other in the style of a survey.
wong | gives a short overview of physical qubits right in his chapter on one qubit.
gentle | leaves hardware to the last chapter, in outline.
differ: No other chapter ages so fast. Neutral atoms, today among the leaders, hardly appear in books before 2020. Principles from books, numbers from current papers.
:::

**Further reading on this topic**

:::books
krantz | the whole review | A quantum engineer's guide to superconducting qubits, free on arXiv
bruzewicz | the whole review | Trapped-ion quantum computing: progress and challenges, free on arXiv
:::
