---
title: "Quantum Simulation of Spin Models and Materials"
part: Part VI · Simulating Physics, Chemistry and Materials
focus: ★★★ Core
time: 10 h
summary: Using quantum computers to study quantum matter. Spin models from materials (Heisenberg, XXZ, transverse-field Ising, Kitaev) and why frustrated magnets and correlated electrons are hard classically (exponential Hilbert space, the sign problem, entanglement beyond area laws); entanglement scaling and what it means for tensor networks; ground states and phase transitions; non-equilibrium dynamics, light cones, thermalisation and many-body localisation; dynamical correlation functions and their link to neutron and X-ray scattering; thermal states; topological order and its preparation on quantum processors; and the race between quantum simulations and classical methods. Project - the dynamical spin structure factor S(q, ω) of the Heisenberg chain from exact Lehmann sums and from a quantum-computer-style time series, compared with the two-spinon continuum seen in neutron scattering on KCuF₃.
tag: Magnets, moving quasiparticles and strange phases, simulated by qubits that behave like spins.
first: 1,2,3,4
---

Feynman's original vision of quantum computing was a machine that simulates quantum physics. For condensed-matter and materials physics this is the most natural application: the models are local, the questions (phases, excitations, response functions, dynamics) are physically meaningful at modest precision, and the classical methods hit hard walls exactly where the physics gets interesting. This module covers the models, what is hard about them, what quantum computers do with them, and how the results connect to experiments such as neutron scattering.

:::start
plain: A magnet consists of countless tiny compass needles that influence each other. Even a few dozen quantum needles are too much for the largest computer. Qubits *are* such needles.
can: write down Ising, XY and Heisenberg models
can: find phases and excitations numerically
can: say where classical methods reach their limit
words: spin model, Heisenberg model, phase transition, correlation length, quench, tensor network, spectral function, topological order
:::

## 31.1 Spin models

Magnetic insulators reduce to spins on a lattice, often with Heisenberg-type interactions derived from the Hubbard model at strong coupling (Module 29):

- **Heisenberg / XXZ**: $H = J\sum_{\langle ij\rangle}\big(S_i^xS_j^x + S_i^yS_j^y + \Delta S_i^zS_j^z\big)$. The 1D $S=\frac12$ chain is solvable by Bethe ansatz and has fractionalised **spinon** excitations; in 2D on the square lattice it orders antiferromagnetically; on frustrated lattices (triangular, kagome, pyrochlore) it may form **quantum spin liquids**.
- **Transverse-field Ising**: $H = -J\sum Z_iZ_{i+1} - h\sum X_i$, the textbook quantum phase transition at $h = J$ (Module 26).
- **Kitaev honeycomb model**: bond-dependent $X X$, $Y Y$, $Z Z$ couplings; exactly solvable with Majorana excitations and anyons, and approximately realised in materials such as $\alpha$-RuCl₃.
- **Further terms in real materials**: Dzyaloshinskii–Moriya interactions, single-ion anisotropy, longer-range and ring exchange, coupling to lattice and orbital degrees of freedom. These usually break solvability, which is where quantum simulation can help.

## 31.2 Why these problems are hard

- **Hilbert space**: $2^n$ amplitudes; exact diagonalisation stops around $n\approx50$ spins even with all symmetries.
- **Sign problem**: quantum Monte Carlo is efficient for unfrustrated bosonic models, but frustrated magnets and fermions at generic filling give negative weights, and the statistical error grows exponentially in system size and inverse temperature (Troyer and Wiese 2005 showed that a generic solution would solve NP-complete problems in polynomial time).
- **Entanglement**: ground states of gapped 1D systems obey an **area law** (entanglement entropy of a block bounded by a constant), so matrix product states (DMRG) represent them efficiently. In 2D the area law gives entropy growing with the boundary, so tensor networks need bond dimensions exponential in the width; at 1D critical points the entropy grows as $\frac c6\ln\ell$ (or $\frac c3\ln\ell$ with periodic boundaries); and **dynamics** after a quench generates entanglement linearly in time, which defeats tensor networks quickly.

:::exercise Area law versus criticality
Compute the ground state of the transverse-field Ising chain $H = -\sum Z_iZ_{i+1} - h\sum X_i$ (open boundaries, $n = 12$) with `scipy.sparse.linalg.eigsh`, and write `entanglement_profile(psi, n)` returning the von Neumann entropy (natural log) of the first $\ell$ spins for $\ell = 1..n-1$. Fit the central charge from $S(\ell) = \frac c6\ln\!\big[\frac{2n}{\pi}\sin\frac{\pi\ell}{n}\big] + \text{const}$ and compare $h = 1$ (critical) with $h = 3$ (gapped).

```python starter
import numpy as np

def entanglement_profile(psi, n):
    return np.zeros(n - 1)
```

```python solution
import numpy as np

def entanglement_profile(psi, n):
    out = []
    for l in range(1, n):
        s = np.linalg.svd(psi.reshape(2 ** l, 2 ** (n - l)), compute_uv=False)
        p = s ** 2
        p = p[p > 1e-14]
        out.append(float(-np.sum(p * np.log(p))))
    return np.array(out)
```

```python tests
import numpy as np, scipy.sparse as sp, scipy.sparse.linalg as sla
from functools import reduce
def op(n, d):
    I = sp.identity(2, format="csr")
    return reduce(lambda a, b: sp.kron(a, b, format="csr"), [d.get(i, I) for i in range(n)])
X = sp.csr_matrix([[0.0, 1.0], [1.0, 0.0]]); Z = sp.csr_matrix([[1.0, 0.0], [0.0, -1.0]])
n = 12
def ground(h):
    H = -sum(op(n, {i: Z, i + 1: Z}) for i in range(n - 1)) - h * sum(op(n, {i: X}) for i in range(n))
    return sla.eigsh(H, k=1, which="SA")[1][:, 0]
S_crit, S_gap = entanglement_profile(ground(1.0), n), entanglement_profile(ground(3.0), n)
x = np.log(2 * n / np.pi * np.sin(np.pi * np.arange(1, n) / n))
c = 6 * np.polyfit(x[2:-2], S_crit[2:-2], 1)[0]
check(abs(c - 0.5) < 0.1, f"critical Ising chain: central charge c = 1/2 (fitted {c:.3f})")
check(np.ptp(S_gap[1:-1]) < 0.01, "gapped phase: entropy saturates (area law)")
check(S_crit.max() > 5 * S_gap.max(), "the critical state is far more entangled")
check(np.allclose(S_crit, S_crit[::-1], atol=1e-8), "S(l) = S(n - l) for a pure state")
```

**Line by line.** Reshaping the state vector into a $2^\ell\times2^{n-\ell}$ matrix and taking its singular values gives the Schmidt coefficients (Module 07); their squares are the eigenvalues of the reduced density matrix. In the gapped phase, the entropy is the same for every cut beyond the correlation length: the area law in 1D. At the critical point it grows logarithmically, and the fit recovers $c\approx\frac12$, the central charge of the Ising conformal field theory, from just 12 spins.
:::

## 31.3 Ground states and phase diagrams

Quantum algorithms for ground states (Modules 15, 19, 26, 30) apply directly: VQE with Hamiltonian-variational ansätze, adiabatic preparation across phases without gap closings, and phase estimation for energies. For materials, the questions are usually about **order parameters, correlation functions and gaps**, which need many observables but only modest precision, a better fit for near-term hardware than chemical accuracy. Finite-size scaling across system sizes extracts critical points and exponents.

## 31.4 Dynamics: light cones, thermalisation and localisation

Time evolution (Module 19) is where quantum simulators have the clearest edge.

- **Lieb–Robinson bounds**: in local systems, information spreads within a light cone of finite velocity, so local observables at time $t$ depend only on a region of size $\sim vt$.
- **Thermalisation**: generic isolated systems relax so that local observables look thermal, explained by the **eigenstate thermalisation hypothesis**.
- **Integrable systems** (XX, XXZ chains) don't thermalise in the usual sense; **many-body localisation** with strong disorder can prevent thermalisation (its stability in the thermodynamic limit is debated).

:::widget lightcone
:::

**What to notice.** In the XX chain the two flipped spins are free magnons whose wavefronts travel at the maximum group velocity $v = J$, a sharp light cone. With $\Delta = 1$ they scatter off each other, and some weight forms a slowly moving bound state. At $\Delta = 3$ almost all of it is a tightly bound pair, whose effective hopping is only of order $J/\Delta$. With disorder $W\gtrsim6J$, the excitation stays near its starting sites.

:::exercise Measure the light-cone velocity
For the XX chain $H = \sum_i(S_i^xS_{i+1}^x + S_i^yS_{i+1}^y)$, a single flipped spin is a free particle hopping with amplitude $\frac12$. Write `magnon_profile(L, site, t)` returning the probability of the excitation being at each site after time $t$, using the single-particle $L\times L$ hopping matrix, and `front_position(L, t)`: the largest distance from the start where the probability exceeds 0.01. Check that the front moves at about $v = 1$.

```python starter
import numpy as np

def magnon_profile(L, site, t):
    return np.zeros(L)

def front_position(L, t):
    return 0
```

```python solution
import numpy as np
from scipy.linalg import expm

def magnon_profile(L, site, t):
    h = 0.5 * (np.diag(np.ones(L - 1), 1) + np.diag(np.ones(L - 1), -1))   # S+S- + S-S+ = hopping 1/2
    psi = np.zeros(L, complex); psi[site] = 1
    return np.abs(expm(-1j * h * t) @ psi) ** 2

def front_position(L, t):
    p = magnon_profile(L, L // 2, t)
    far = np.flatnonzero(p > 0.01)
    return int(np.max(np.abs(far - L // 2)))
```

```python tests
import numpy as np
check(abs(magnon_profile(20, 10, 3.0).sum() - 1) < 1e-12, "probability is conserved")
fronts = [front_position(201, t) for t in (10, 20, 40)]
v = (fronts[2] - fronts[0]) / 30
check(0.9 < v < 1.1, f"front velocity v = J = 1 (measured {v:.2f})")
check(magnon_profile(201, 100, 40)[100 + 60] < 1e-6, "essentially nothing outside the light cone")
```

**Line by line.** With one flipped spin, $S_i^xS_{i+1}^x + S_i^yS_{i+1}^y = \frac12(S_i^+S_{i+1}^- + S_i^-S_{i+1}^+)$ moves the flip by one site with amplitude $\frac12$, so the dynamics stays in an $L$-dimensional subspace: a tight-binding particle with dispersion $\epsilon(k) = \cos k$ and maximum group velocity $|d\epsilon/dk| = 1$. The amplitudes are Bessel functions $J_x(t)$ (Module 18), which fall off super-exponentially beyond $|x| = vt$: the light cone.
:::

## 31.5 Response functions and scattering experiments

What experiments measure are **dynamical correlation functions**. Inelastic neutron scattering on a magnet measures the **dynamical structure factor**

$$S^{zz}(q,\omega) = \frac{1}{2\pi}\int dt\,e^{i\omega t}\sum_r\frac{e^{-iqr}}{L}\langle S_r^z(t)S_0^z(0)\rangle = \sum_n|\bra n S^z_q\ket{0}|^2\,\delta(\omega - (E_n - E_0)),$$

where the second form (the **Lehmann representation**) shows that peaks sit at excitation energies, weighted by matrix elements. RIXS, NMR, ARPES and optical conductivity measure related correlators.

On a quantum computer, $\langle S_r^z(t)S_0^z(0)\rangle$ is measured with a **Hadamard test**: an ancilla controls $S_0^z$ (a $Z$ gate) before and $S_r^z$ after the time evolution, and $\langle X\rangle$ and $\langle Y\rangle$ of the ancilla give the real and imaginary parts. Alternatively, a weak "kick" by $e^{-i\epsilon S_0^z}$ and linear response avoid the ancilla. The time series is then Fourier transformed. This is the plan for computing neutron spectra of materials that classical methods can't handle, such as 2D frustrated magnets at finite temperature (Baez et al. 2020; Chiesa et al. 2019 demonstrated small cases on hardware).

## 31.6 Thermal states and topological order

- **Finite temperature**: preparing Gibbs states $e^{-\beta H}/Z$ is QMA-hard in general at low temperature, but efficient quantum algorithms exist when the system thermalises quickly, now with quantum analogues of Metropolis sampling that satisfy detailed balance (Chen, Kastoryano and Gilyén 2023). Near-term alternatives include METTS-style sampling, thermal pure states and dissipative preparation.
- **Topological order**: the toric code ground state (Module 24's surface code) and its anyons have been prepared and braided on superconducting processors (Satzinger et al., *Science* 2021) and as a spin liquid in Rydberg atom arrays (Semeghini et al., *Science* 2021); non-Abelian anyons have been demonstrated on trapped-ion and superconducting processors (2023).

## 31.7 The race with classical methods

Large quantum simulations have repeatedly triggered fast classical responses. IBM's 127-qubit kicked-Ising experiment (2023, Module 25) was matched within weeks by tensor-network and Pauli-path methods. D-Wave reported analog quench dynamics of spin glasses beyond classical reach (King et al., *Science* 2025), and tensor-network groups responded with simulations of related regimes. Google's experiments on operator spreading and out-of-time-order correlators in 2025 ("quantum echoes") were designed with classical hardness explicitly in mind. The current consensus: quantum simulators already produce data that is costly to reproduce classically for dynamics in two dimensions, and the frontier of a clear, useful advantage is close, with dynamics of 2D and frustrated systems the most promising target.

:::quiz multi
Which statements are true?
- [x] Ground states of gapped 1D local Hamiltonians obey an area law, which is why DMRG works so well
- [x] Quantum Monte Carlo suffers from a sign problem for frustrated magnets and generic fermion systems
- [x] Inelastic neutron scattering measures the dynamical spin structure factor
- [ ] After a quench, entanglement entropy stays bounded, so tensor networks simulate long-time dynamics easily
- [ ] A Hadamard test needs no extra qubit
> After a global quench, entanglement grows linearly in time, so the bond dimension needed by matrix product states grows exponentially in time: long-time dynamics is the natural territory for quantum simulators. The Hadamard test uses one ancilla qubit to read out a complex correlation function.
:::

## 31.8 From magnets to particle physics: a gauge theory on a chain

The forces between elementary particles are described by **gauge theories**. Their simplest member is quantum electrodynamics in one dimension, the **Schwinger model**. It shows two effects that make the strong force difficult: particles and antiparticles are created out of the vacuum, and charges are *confined*, since the field between them doesn't get weaker with distance.

On a chain of $N$ sites, even sites can hold an electron, odd ones a hole (positron). An electric field $L_n$ lives on each link. **Gauss's law** ties them together: the field changes at every site by the charge there,

$$L_n - L_{n-1} = q_n,\qquad q_n = \tfrac12\big(Z_n + (-1)^n\big)\quad(\text{here }n = 0,1,\dots).$$

In one dimension the charges therefore determine the field completely, and you can *eliminate* it. What remains is a spin chain:

$$H = w\sum_{n}\tfrac12(X_nX_{n+1}+Y_nY_{n+1}) + \frac m2\sum_n(-1)^nZ_n + J\sum_{n=0}^{N-2}\Big(\sum_{k\le n}q_k\Big)^2 .$$

First term: creation and annihilation of a pair. Second: the mass. Third: the energy of the field, now a **long-range** interaction between the spins. The first digital simulation of this kind ran on four trapped ions in 2016 (Martinez and others). In more dimensions the field can't be eliminated, and has to be stored on qubits of its own.

:::quiz single
Why is the state $\ket{1010\dots}$ (site 0 in $\ket1$) the empty vacuum here?
- [ ] It's the state with the largest number of particles
- [x] Then $q_n = 0$ at every site: no charge and no field anywhere
- [ ] It's an eigenstate of the hopping term
- [ ] Because of confinement
> Even $n$: $Z = -1$ gives $\tfrac12(-1+1) = 0$. Odd $n$: $Z = +1$ gives $\tfrac12(1-1) = 0$.
:::

:::exercise Pairs from the vacuum
Write `schwinger(N, w, m, J)` for the matrix of $H$ above (qubit 0 leftmost, open chain). Then `pairs(N, w, m, J, t)`: start in the vacuum $\ket{1010\dots}$, evolve for the time $t$, and return the density of particles $\nu = \tfrac1{2N}\sum_n\big(1+(-1)^n\expval{Z_n}\big)$.

```python starter
import numpy as np
from scipy.linalg import expm
from qc import pauli

def schwinger(N, w, m, J):
    return np.zeros((2 ** N, 2 ** N))

def pairs(N, w, m, J, t):
    return 0.0
```

```python solution
import numpy as np
from scipy.linalg import expm
from qc import pauli

def on(N, **ops):
    s = ["I"] * N
    for k, v in ops.items():
        s[int(k[1:])] = v
    return pauli("".join(s))

def schwinger(N, w, m, J):
    H = np.zeros((2 ** N, 2 ** N), dtype=complex)
    one = np.eye(2 ** N)
    for n in range(N - 1):
        H += w / 2 * (on(N, **{f"s{n}": "X", f"s{n + 1}": "X"}) + on(N, **{f"s{n}": "Y", f"s{n + 1}": "Y"}))
    field = 0 * one
    for n in range(N):
        Zn = on(N, **{f"s{n}": "Z"})
        H += m / 2 * (-1) ** n * Zn
        field = field + (Zn + (-1) ** n * one) / 2
        if n < N - 1:
            H += J * field @ field
    return H

def pairs(N, w, m, J, t):
    psi = np.zeros(2 ** N, dtype=complex)
    psi[int("10" * (N // 2) + "1" * (N % 2), 2)] = 1
    psi = expm(-1j * schwinger(N, w, m, J) * t) @ psi
    return sum(1 + (-1) ** n * (psi.conj() @ on(N, **{f"s{n}": "Z"}) @ psi).real for n in range(N)) / (2 * N)
```

```python tests
import numpy as np
from qc import pauli
H = schwinger(4, 1.0, 0.5, 1.0)
check_close(H, H.conj().T, "Hermitian")
Q = sum(pauli("I" * n + "Z" + "I" * (3 - n)) for n in range(4))
check_close(H @ Q, Q @ H, "the total charge is conserved")
v = int("1010", 2)
check_close(H[v, v], 0.5 / 2 * (-4), "the vacuum has no field energy, only -m N / 2")
check_close(pairs(4, 1.0, 0.5, 1.0, 0.0), 0, "at t = 0 there are no particles")
check(pairs(4, 1.0, 0.5, 1.0, 1.0) > 0.1, "pairs are created out of the vacuum")
check(max(pairs(4, 1, 0.5, 8, t) for t in np.linspace(0, 3, 16)) < max(pairs(4, 1, 0.5, 0, t) for t in np.linspace(0, 3, 16)), "a strong field energy suppresses them")
```

**Line by line.** `field` is the running sum of the charges, thus the electric field on the link to the right of site $n$. The square contains products $Z_kZ_l$ of arbitrary distance. The hopping term exchanges neighbouring spins, which here means: create a particle and a hole next to each other. If $J$ is large, each pair costs field energy, so few are created.
:::

## This module on one page

- Ising: competition between order and transverse field. Heisenberg: exchange in all directions.
- At a critical point the correlation length diverges.
- One dimension and little entanglement: tensor networks win.
- Quenches, two dimensions, long times: here quantum simulators have their chance.
- Spectra come from correlations in time.

**Common mistakes**

| Mistake | Better |
|---|---|
| Conclusions about large systems from 8 sites | do a finite-size analysis |
| "Quantum advantage" without a tensor-network check | several claims have been simulated afterwards |
| Forgetting the boundary | open and periodic chains differ for small sizes |

## Challenge questions

**1.** Show that the dynamical structure factor satisfies the sum rule $\int d\omega\,S^{zz}(q,\omega) = \bra0S^z_{-q}S^z_q\ket0$, the static structure factor, and interpret it for a neutron experiment.

:::answer Answer
Integrating the Lehmann form over $\omega$ removes the delta functions: $\int S(q,\omega)\,d\omega = \sum_n|\bra nS_q^z\ket0|^2 = \sum_n\bra0(S_q^z)^\dagger\ket n\bra nS_q^z\ket0 = \bra0S_{-q}^zS_q^z\ket0$, by completeness and $(S_q^z)^\dagger = S_{-q}^z$. Physically, the total scattered intensity at momentum transfer $q$ (integrated over energy) measures equal-time spin correlations, the Fourier transform of $\langle S_r^zS_0^z\rangle$. For the Heisenberg antiferromagnet it peaks at $q = \pi$, reflecting antiferromagnetic correlations, and the project checks it numerically.
:::

**2.** Why does a global quench generate entanglement linearly in time, and what bond dimension would an MPS need?

:::answer Answer
In the quasiparticle picture (Calabrese and Cardy 2005), the quench creates pairs of entangled quasiparticles everywhere, which fly apart at velocities up to $v$. At time $t$, pairs with one member inside a block and one outside contribute entanglement; their number grows as $2vt$ per boundary (until it saturates at the block size). So $S(t)\approx s\cdot2vt$, linear in time. An MPS with bond dimension $\chi$ can hold at most $\ln\chi$ of entanglement across a cut, so $\chi\gtrsim e^{S(t)} = e^{2svt}$: exponential in time. Quantum simulators need only depth linear in time.
:::

**3.** Kitaev's honeycomb model has couplings $K_xS^xS^x$, $K_yS^yS^y$, $K_zS^zS^z$ on the three bond directions. Why is it hard for Jordan–Wigner-based simulation on a 2D grid, and how can one get around this?

:::answer Answer
After mapping spins to fermions (or simply as a qubit Hamiltonian), its terms are local two-qubit Paulis, so for spin simulation no fermionic encoding is needed: each $X X$, $Y Y$, $Z Z$ bond is a native two-qubit rotation, and Trotter steps colour the bonds into three commuting layers. The difficulty arises when one wants to exploit the exact Majorana solution or simulate fermionic models on the same lattice: a Jordan–Wigner path through a 2D lattice creates long $Z$ strings for bonds not along the path. Solutions include local encodings with auxiliary qubits (Verstraete–Cirac, Kitaev's own Majorana mapping, compact encodings), or choosing the snake path so that the long-range strings can be cancelled using conserved plaquette operators, which is exactly Kitaev's trick for solving the model.
:::

## Plan your project: the spinon continuum of the Heisenberg chain

You will compute the dynamical structure factor $S^{zz}(q,\omega)$ of the $S = \frac12$ Heisenberg antiferromagnetic ring, in two ways: exactly from the Lehmann representation, and the way a quantum computer would, from a finite time series of correlation functions with a Fourier transform. You will compare with the two-spinon continuum, which inelastic neutron scattering on the quasi-1D antiferromagnet KCuF₃ beautifully confirmed (Lake et al., *Nature Materials* 4, 329, 2005).

**What to build.**

1. The Hamiltonian of a ring of $L = 12$ spins ($J = 1$) in the $S^z_{\mathrm{tot}} = 0$ sector (924 states), its full diagonalisation, and the ground-state energy per site compared with the Bethe-ansatz value $\frac14 - \ln2$.
2. **Lehmann route**: for each $q = 2\pi k/L$, the weights $|\bra nS^z_q\ket0|^2$ and energies $E_n - E_0$; broaden with Lorentzians of width $0.1J$.
3. **Quantum-computer route**: $C(r,t) = \langle S_r^z(t)S_0^z(0)\rangle$ for $t\le T = 40$ with step $0.2$ (what Hadamard tests would sample), a Gaussian window, and a Fourier transform in space and time.
4. Compare the peak positions with the des Cloizeaux–Pearson lower edge $\omega_L(q) = \frac\pi2J|\sin q|$ and the upper edge $\omega_U(q) = \pi J|\sin\frac q2|$, and check the sum rule.

**Plan before you code.** Why restrict to $S^z_{\mathrm{tot}} = 0$? What frequency resolution does $T = 40$ give, and why do you need a window? How should finite-size effects show up at $q = \pi$?

**Milestones.** (1) Ground state. (2) Lehmann spectrum. (3) Time-series spectrum agreeing with it. (4) Continuum boundaries and the sum rule.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

L = 12
states = [s for s in range(2 ** L) if bin(s).count("1") == L // 2]      # S^z_tot = 0
index = {s: i for i, s in enumerate(states)}
D = len(states)
H = np.zeros((D, D))
for i, s in enumerate(states):
    for r in range(L):
        a, b = r, (r + 1) % L
        if ((s >> a) & 1) == ((s >> b) & 1):
            H[i, i] += 0.25
        else:
            H[i, i] -= 0.25
            H[index[s ^ (1 << a) ^ (1 << b)], i] += 0.5                 # S+S- + S-S+ flips the pair
E, V = np.linalg.eigh(H)
gs, E0 = V[:, 0], E[0]
print(f"sector dimension {D}; E0/L = {E0 / L:.5f} (Bethe ansatz, L -> infinity: {0.25 - np.log(2):.5f})")

sz = np.array([[0.5 if (s >> r) & 1 else -0.5 for s in states] for r in range(L)])   # S^z_r (diagonal)
qs = 2 * np.pi * np.arange(L // 2 + 1) / L
omega = np.linspace(0, 3.5, 351)
eta = 0.1

print("\n  q      lowest peak  dCP lower  upper edge  weight below upper edge   sum rule")
for k, q in enumerate(qs):
    Sq_gs = sum(np.exp(-1j * q * r) * sz[r] * gs for r in range(L)) / np.sqrt(L)    # S^z_q |0>
    w = np.abs(V.T @ Sq_gs) ** 2                                                     # Lehmann weights
    dE = E - E0
    spec = (w[None, :] * (eta / np.pi) / ((omega[:, None] - dE[None, :]) ** 2 + eta ** 2)).sum(1)
    total = w.sum(); static = np.vdot(Sq_gs, Sq_gs).real
    if k == 0:
        continue                                                                     # S^z_0 commutes with H
    peak = dE[np.argmax(np.where(w > 1e-6, w, 0))]
    inside = w[dE <= np.pi * abs(np.sin(q / 2)) + 1e-9].sum() / total
    print(f"{q:5.3f}   {dE[w > 1e-6].min():8.3f}   {np.pi / 2 * abs(np.sin(q)):8.3f}   {np.pi * abs(np.sin(q / 2)):8.3f}"
          f"   {inside:10.3f}          {total:.4f} = {static:.4f}")

# ---- the quantum-computer route: correlation functions in time, then Fourier transform ----
T, dt = 40.0, 0.2
times = np.arange(0, T, dt)
c0 = V.T @ (sz[0] * gs)                                     # S^z_0|0> in the eigenbasis
phases = np.exp(-1j * np.outer(times, E - E0))              # e^{-i(E_n - E0)t}
C = np.array([[np.vdot(V.T @ (sz[r] * gs), ph * c0) for r in range(L)] for ph in phases])   # <S_r(t) S_0(0)>
window = np.exp(-(times / (0.4 * T)) ** 2)
q_idx = L // 2                                              # q = pi
Cq = (C * np.exp(-1j * qs[q_idx] * np.arange(L))[None, :]).sum(1)
spec_t = np.array([np.real(np.sum(window * Cq * np.exp(1j * w0 * times))) * dt / np.pi for w0 in omega])
print(f"\nq = pi: time-series spectrum peaks at omega = {omega[np.argmax(spec_t)]:.2f};"
      f" Lehmann lowest excitation {(E - E0)[np.abs(V.T @ (sum(np.exp(-1j * np.pi * r) * sz[r] * gs for r in range(L)) / np.sqrt(L))) ** 2 > 1e-6].min():.2f}")
```

**Sector and diagonalisation.** $S^z_{\mathrm{tot}}$ commutes with $H$, and $S^z_q$ doesn't change it, so the ground state and all excitations reached by $S^z_q$ live in the 924-dimensional sector. Each bond contributes $\pm\frac14$ on the diagonal and a flip of antiparallel pairs with amplitude $\frac12$. The energy per site, $-0.4489$, is close to the Bethe-ansatz value $-0.4431$; the small difference is a finite-size effect.

**Lehmann route.** $S^z_q\ket0$ expressed in the eigenbasis gives the weights directly; each excitation contributes a Lorentzian at $E_n - E_0$. The sum of the weights equals $\bra0S^z_{-q}S^z_q\ket0$ to machine precision (Challenge question 1).

**Quantum-computer route.** $\langle S_r^z(t)S_0^z(0)\rangle = \bra0e^{iHt}S_r^ze^{-iHt}S_0^z\ket0$ is evaluated through the eigenbasis here, but each value is exactly what a Hadamard test would estimate from circuits. The Gaussian window tames the truncation at $T = 40$ (otherwise the transform shows $\sin$-like ringing), and sets the frequency resolution to about $1/(0.4T)\approx0.06J$. The time-series spectrum at $q = \pi$ peaks at the same energy as the lowest Lehmann excitation.

**Physics.** The spectral weight at each $q$ sits between the des Cloizeaux–Pearson lower edge $\frac\pi2|\sin q|$ and the two-spinon upper edge $\pi|\sin\frac q2|$, with more than 99 % of the weight below the upper edge for every $q\ge\pi/3$ (in the infinite chain, two-spinon states carry about 73 % of the total and four-spinon states most of the rest). At the smallest momentum, $q = \pi/6$, the continuum is only $0.03J$ wide and the single finite-size peak sits just above it ($0.818$ versus $0.813$). On 12 sites the lowest excitations sit somewhat above the lower edge, and at $q = \pi$ there is a finite-size gap ($\approx0.36J$) that closes as $1/L$ for the gapless infinite chain. This continuum, rather than sharp magnon peaks, is the fingerprint of fractionalised spinons that neutron scattering resolved in KCuF₃. Larger systems in 2D, where no exact solution exists, are the target for quantum simulation.
:::

## The research frontier

- **Quantum simulation of materials spectra**: algorithms and resource estimates for $S(q,\omega)$ and ARPES spectra of 2D magnets and correlated metals, and early demonstrations on tens of qubits.
- **Altermagnets, kagome metals and frustrated magnets**: these newer classes of magnetic materials pose many-body questions (strong correlations, flat bands, spin-split bands without net magnetisation) where model Hamiltonians are known but reliable solutions are not, and are emerging targets for quantum simulation once error rates allow.
- **Classical competitors**: neural-network quantum states, tensor networks on GPUs and Pauli-propagation methods continually move the boundary that quantum simulators must cross.

**Read next.** Daley et al., "Practical quantum advantage in quantum simulation", *Nature* 607, 667 (2022). Bauer, Bravyi, Motta and Chan, *Chem. Rev.* 120, 12685 (2020). Lake, Tennant, Frost and Nagler, "Quantum criticality and universal scaling of a quantum antiferromagnet", *Nature Materials* 4, 329 (2005). Fisher, Khemani, Nahum and Vijay, "Random quantum circuits", *Annu. Rev. Condens. Matter Phys.* 14, 335 (2023).

## Five books, one chapter

:::merge
all: Simulating quantum matter was Feynman's original idea, and it's still the most natural use.
survey | covers condensed matter, nuclear and particle physics, with open problems, methods and costs.
hidary | has a section on doing physics with quantum computers.
nc | explains the principle of simulation and its limits.
differ: Books on quantum computing describe the algorithms, books on many-body physics the questions. You need both. This module tries to be the bridge.
:::

**Further reading on this topic**

:::books
sachdev | Chapters 1 to 5 | Quantum Phase Transitions: the physics behind the models
banuls | the whole review | Simulating lattice gauge theories within quantum technologies, free on arXiv
:::
