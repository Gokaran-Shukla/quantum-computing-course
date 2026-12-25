---
title: "Quantum Chemistry on Quantum Computers"
part: Part VI · Simulating Physics, Chemistry and Materials
focus: ★★★ Core
time: 10 h
summary: The application that motivates much of the field, from first principles. The electronic structure problem and the Born–Oppenheimer approximation; basis sets, Hartree–Fock and correlation energy; why full configuration interaction is exponential and what coupled cluster, DMRG and quantum Monte Carlo achieve; building qubit Hamiltonians from molecular integrals; phase estimation for energies, initial-state overlap and the orthogonality catastrophe; the cost of fault-tolerant chemistry (qubitization, double factorisation, tensor hypercontraction) and its flagship targets (FeMoco, P450, battery materials); early fault-tolerant energy estimation; and where a quantum advantage in chemistry may or may not lie. Project - the hydrogen molecule from scratch: STO-3G Gaussian integrals, Hartree–Fock, the 15-term qubit Hamiltonian, VQE and exact diagonalisation along the full dissociation curve.
tag: Compute what molecules do: the application that everybody hopes for.
first: 1,2,3
---

Chemistry is quantum mechanics: bond energies, reaction barriers, colours, catalysis and magnetism all follow from the Schrödinger equation of electrons and nuclei. The equation is known; solving it accurately is exponentially hard in general. As Dirac observed in 1929, the laws needed for the whole of chemistry are known; the difficulty is that applying them exactly leads to equations far too complicated to solve. Quantum computers are the first machines whose state space grows the same way as the problem's.

:::start
plain: Whether two molecules react depends on tiny differences of energy, like the weight of a captain measured by weighing the ship with and without him. Classical approximations are often good enough. Where they fail, a quantum computer might help.
can: go from a molecule to a qubit Hamiltonian
can: say what "chemical accuracy" means
can: explain which molecules are hard, and why
words: electronic structure, Hartree–Fock method, correlation energy, active space, basis set, chemical accuracy, molecular orbital
:::

## 30.1 The electronic structure problem

In the **Born–Oppenheimer approximation** the nuclei are fixed at positions $\vec R_A$, and the electrons obey (in atomic units)

$$H = -\sum_i\frac{\nabla_i^2}{2} - \sum_{i,A}\frac{Z_A}{|\vec r_i-\vec R_A|} + \sum_{i<j}\frac{1}{|\vec r_i-\vec r_j|} + \sum_{A<B}\frac{Z_AZ_B}{|\vec R_A-\vec R_B|}.$$

The goal is usually the ground-state energy $E_0(\vec R)$ as a function of geometry (the **potential energy surface**), to **chemical accuracy** of 1.6 mHa ≈ 1 kcal/mol, the precision needed for reaction rates at room temperature.

**Basis sets.** Expanding orbitals in $M$ atom-centred functions (Gaussians, for fast integrals) turns the problem into the second-quantised Hamiltonian of Module 29, with $2M$ spin-orbitals. Minimal bases (STO-3G) are qualitative; quantitative work needs correlation-consistent bases (cc-pVTZ and larger) and extrapolation, which makes $M$ large.

**Hartree–Fock** finds the best single Slater determinant self-consistently, at cost $O(M^4)$. It captures about 99 % of the total energy, but the missing **correlation energy** $E_{\mathrm{exact}} - E_{\mathrm{HF}}$ is of the same order as chemical bond energies, and it is everything for bond breaking, transition metals and magnetism.

**Exact diagonalisation** in the full Fock space (full configuration interaction, FCI) has dimension $\binom{M}{N_\alpha}\binom{M}{N_\beta}$: about $10^{12}$ for 14 electrons in 28 orbitals, the size of a small molecule in a modest basis.

:::exercise Hartree–Fock versus exact for H₂
In a minimal basis, H₂ has two spatial orbitals, bonding $\sigma_g$ (1) and antibonding $\sigma_u$ (2). The two-electron singlet states are $\ket{\sigma_g^2}$ and $\ket{\sigma_u^2}$ (the singly excited configurations have the wrong symmetry), and the full CI matrix is
$\begin{pmatrix}2h_{11}+J_{11} & K_{12}\\ K_{12} & 2h_{22}+J_{22}\end{pmatrix}$.
Write `h2_energies(h11, h22, J11, J22, K12, R)` returning `(E_HF, E_FCI)` including the nuclear repulsion $1/R$.

```python starter
import numpy as np

def h2_energies(h11, h22, J11, J22, K12, R):
    return 0.0, 0.0
```

```python solution
import numpy as np

def h2_energies(h11, h22, J11, J22, K12, R):
    E_hf = 2 * h11 + J11 + 1 / R
    CI = np.array([[2 * h11 + J11, K12], [K12, 2 * h22 + J22]])
    E_fci = np.linalg.eigvalsh(CI)[0] + 1 / R
    return float(E_hf), float(E_fci)
```

```python tests
# Szabo and Ostlund, Modern Quantum Chemistry, STO-3G H2 at R = 1.4 bohr
E_hf, E_fci = h2_energies(-1.2528, -0.4756, 0.6746, 0.6975, 0.1813, 1.4)
check(abs(E_hf - (-1.1167)) < 2e-4, "Hartree-Fock energy -1.1167 Ha")
check(abs(E_fci - (-1.1373)) < 2e-4, "full CI energy -1.1373 Ha")
check(abs((E_fci - E_hf) * 1000 + 20.6) < 0.5, "correlation energy about -20.6 mHa, 13 times chemical accuracy")
```

**Line by line.** Hartree–Fock puts both electrons in $\sigma_g$: two one-electron energies plus their Coulomb repulsion $J_{11}$. Full CI also allows the double excitation $\sigma_g^2\to\sigma_u^2$, coupled by the exchange integral $K_{12} = (12|12)$, and the lowest eigenvalue of the $2\times2$ matrix is the exact energy in this basis. The correlation energy of about $-20.6$ mHa is small compared with the total energy but large compared with chemical accuracy.
:::

## 30.2 Classical methods and their limits

- **Coupled cluster** CCSD(T), the "gold standard", costs $O(M^7)$ and is very accurate for weakly correlated molecules near equilibrium; it fails when several determinants matter (bond breaking, diradicals, many transition-metal complexes).
- **DMRG** (density-matrix renormalisation group) handles strong correlation in active spaces of up to about 100 orbitals with limited entanglement, which covers many but not all strongly correlated problems.
- **Selected CI, auxiliary-field and diffusion quantum Monte Carlo**, and embedding methods push further, each with characteristic errors (sign problem, fixed-node bias, active-space choice).

Quantum computers are expected to help most where all of these struggle: **strongly correlated** systems with large active spaces, such as multinuclear transition-metal clusters (nitrogenase's FeMo cofactor, cytochrome P450), some catalysts, battery cathode materials, and lattice models of correlated materials (Module 31).

## 30.3 From molecule to qubits

1. Choose geometry and basis; run Hartree–Fock classically; transform integrals to the MO basis.
2. Choose an **active space** (the chemically important orbitals) and freeze the rest.
3. Write $H = \sum h_{pq}a_p^\dagger a_q + \frac12\sum h_{pqrs}a_p^\dagger a_q^\dagger a_ra_s$ and map it to qubits (Module 29); taper symmetries.
4. Prepare a good **initial state** (Hartree–Fock, or a multi-determinant state from a cheap classical method).
5. Estimate the energy: VQE (Module 26), or phase estimation on a fault-tolerant machine.

For H₂ in STO-3G, this gives 4 qubits and 15 Pauli terms; the project builds them from scratch.

## 30.4 Phase estimation for energies

Phase estimation (Module 15) applied to $U = e^{-iH\tau}$ with an initial state $\ket{\psi_0} = \sum_kc_k\ket{E_k}$ returns $E_k$ with probability $|c_k|^2$, with precision set by the total evolution time. Unlike VQE, the precision is **Heisenberg-limited**: error $\epsilon$ costs time $O(1/\epsilon)$, not $O(1/\epsilon^2)$ samples.

:::widget qpechem
:::

**The overlap problem.** The success probability is $|c_0|^2 = |\braket{E_0}{\psi_0}|^2$. For small molecules near equilibrium, Hartree–Fock overlaps are large (0.988 for H₂). For large or strongly correlated systems, overlaps of simple states can decay exponentially with system size (the **orthogonality catastrophe**). Lee et al. (*Nature Communications* 14, 1952, 2023) examined the evidence and concluded that for typical chemical systems, either classical heuristics already work well or good initial states are hard to find: an *exponential* quantum advantage for generic ground-state chemistry is not established, though polynomial speed-ups and advantages for specific hard instances remain plausible.

**Cost.** With qubitization (Module 19), phase estimation needs about $\frac{\pi\lambda}{2\epsilon}$ calls to a block encoding of $H$, where $\lambda$ is the 1-norm of its LCU. Factorising the two-body tensor, by **double factorisation** (von Burg et al. 2021) or **tensor hypercontraction** (Lee et al., *PRX Quantum* 2, 030305, 2021), cuts $\lambda$ and the block-encoding cost dramatically. For FeMoco this brought estimates from about $10^{14}$ T gates (Reiher et al. 2017) to a few billion Toffolis and a few thousand logical qubits: days of run time on a surface-code machine with millions of physical qubits under standard assumptions.

**Early fault tolerance.** Algorithms with a single ancilla and short circuits (Lin and Tong, *PRX Quantum* 3, 010318, 2022; Ding and Lin 2023), and robust or statistical phase estimation, trade circuit depth for repetitions so that machines with limited logical qubits can estimate energies.

:::quiz multi
Which statements about quantum chemistry on quantum computers are correct?
- [x] Phase estimation finds the ground energy with probability equal to the initial state's squared overlap with the ground state
- [x] Chemical accuracy is about 1.6 mHa
- [x] Tensor hypercontraction reduces the cost of block-encoding molecular Hamiltonians
- [ ] VQE has computed chemical energies beyond the reach of classical computers
- [ ] An exponential quantum advantage for generic ground-state chemistry has been proven
> No chemistry calculation on quantum hardware has yet beaten the best classical methods. The theoretical case rests on strongly correlated systems with good initial states and on fault-tolerant phase estimation.
:::

## 30.5 Beyond ground states

- **Dynamics and spectroscopy**: time evolution with Hamiltonian simulation gives spectra (absorption, NMR, X-ray), reaction dynamics and non-adiabatic processes, where classical methods struggle even for small systems.
- **Excited states and properties**: phase estimation from different initial states, and derivatives of energies for forces and geometry optimisation.
- **Vibrational structure** and **electron–phonon** problems, which need bosonic encodings (Module 29).

## 30.6 Forces, and other derivatives of the energy

Chemists seldom want only the energy at one point. They want to know where the atoms move to, how a molecule vibrates, how it answers to a field. All of these are **derivatives of the energy**.

You could calculate the energy at two nearby geometries and subtract. But the energies have statistical errors, and dividing by a small distance magnifies them. The **Hellmann–Feynman theorem** offers something better. For an exact eigenstate,

$$\frac{dE}{d\lambda} = \bra{\psi}\frac{\partial H}{\partial\lambda}\ket\psi ,$$

because the terms with $d\psi/d\lambda$ cancel (the norm stays 1). So the force is an *expectation value*: measure another set of Pauli terms on the state you've already prepared.

**The fine print.** The theorem holds for exact eigenstates, and for variational states whose parameters are at a true minimum. If the basis functions move along with the atoms, there are extra terms, the *Pulay forces*. The same happens in density functional theory with atom-centred orbitals.

```python
import numpy as np
from qc import pauli

def H(lam):                                   # a small model with one parameter
    return -pauli("ZZ") - lam * (pauli("XI") + pauli("IX"))

def ground(lam):
    e, v = np.linalg.eigh(H(lam)); return e[0], v[:, 0]

lam, h = 0.7, 1e-4
E, psi = ground(lam)
dH = -(pauli("XI") + pauli("IX"))
print("Hellmann-Feynman :", round((psi.conj() @ dH @ psi).real, 8))
print("finite difference:", round((ground(lam + h)[0] - ground(lam - h)[0]) / (2 * h), 8))
```

:::quiz single
You estimate $E(\lambda+h)$ and $E(\lambda-h)$, each with statistical error $\sigma$. What's the error of the finite difference for small $h$?
- [ ] About $\sigma$
- [ ] About $\sigma h$
- [x] About $\sigma/(\sqrt2\,h)$: it grows without limit as $h\to0$
- [ ] Zero
> Two independent errors give $\sqrt2\sigma$, divided by $2h$. The expectation value of $\partial H/\partial\lambda$ doesn't have this problem.
:::

:::exercise A force from a state
Write `slope(H, lam, psi, h=1e-5)`: the Hellmann–Feynman value, with $\partial H/\partial\lambda$ from the symmetric difference of the *matrices* (which have no noise). Then `second(H, lam)`: the second derivative of the ground-state energy by perturbation theory for an $H$ that is linear in $\lambda$: $E'' = 2\sum_{k>0}|\bra k\partial H\ket0|^2/(E_0-E_k)$.

```python starter
import numpy as np

def slope(H, lam, psi, h=1e-5):
    return 0.0

def second(H, lam):
    return 0.0
```

```python solution
import numpy as np

def slope(H, lam, psi, h=1e-5):
    dH = (H(lam + h) - H(lam - h)) / (2 * h)
    return np.vdot(psi, dH @ psi).real

def second(H, lam):
    dH = H(lam + 1) - H(lam)
    e, v = np.linalg.eigh(H(lam))
    m = v.conj().T @ dH @ v[:, 0]
    return 2 * sum(abs(m[k]) ** 2 / (e[0] - e[k]) for k in range(1, len(e)))
```

```python tests
import numpy as np
from qc import pauli
H = lambda g: -pauli("ZZI") - pauli("IZZ") - g * (pauli("XII") + pauli("IXI") + pauli("IIX")) - 0.05 * pauli("ZII")
E = lambda g: np.linalg.eigvalsh(H(g))[0]
g = 0.6; psi = np.linalg.eigh(H(g))[1][:, 0]
check_close(slope(H, g, psi), (E(g + 1e-4) - E(g - 1e-4)) / 2e-4, "the slope of the ground-state energy", tol=1e-5)
check_close(second(H, g), (E(g + 1e-3) - 2 * E(g) + E(g - 1e-3)) / 1e-6, "the curvature", tol=1e-3)
check(second(H, g) < 0, "second-order perturbation always lowers a ground state")
K = lambda t: np.cos(t) * pauli("X") + np.sin(t) * pauli("Z")
check_close(slope(K, 0.4, np.linalg.eigh(K(0.4))[1][:, 0]), 0, "rotating a field costs no energy", tol=1e-6)
```

**Line by line.** The derivative of the matrix is exact for a linear dependence and harmless otherwise, since matrices carry no statistical noise. The second derivative (a polarisability or a force constant) needs the excited states: every term has a negative denominator, so the curvature of a ground-state energy in a linear parameter is never positive.
:::

## This module on one page

- Nuclei stand still, electrons move: Born–Oppenheimer.
- Hartree–Fock gets about 99 % of the energy. Chemistry lies in the rest.
- Chemical accuracy: 1 kcal/mol ≈ 1.6 millihartree.
- Hard: strong correlation, as in bond breaking and transition metals.
- Phase estimation needs a good starting state.

**Common mistakes**

| Mistake | Better |
|---|---|
| "H₂ on a quantum computer proves the usefulness" | your telephone calculates it exactly |
| A tiny basis with an exact method | the basis error may be larger than the correlation |
| Forgetting the nuclear repulsion | it belongs to the total energy |

## Challenge questions

**1.** Why does restricted Hartree–Fock fail as H₂ dissociates, and why does full CI fix it?

:::answer Answer
RHF forces both electrons into the same spatial orbital $\sigma_g = (\phi_A+\phi_B)/\sqrt{2(1+S)}$. Expanding $\sigma_g(1)\sigma_g(2)$ gives equal weights of covalent terms $\phi_A(1)\phi_B(2) + \phi_B(1)\phi_A(2)$ and ionic terms $\phi_A(1)\phi_A(2) + \phi_B(1)\phi_B(2)$, so at large $R$ RHF describes a 50 % mixture of $\mathrm H^+\mathrm H^-$, far above the energy of two neutral atoms. The doubly excited determinant $\sigma_u^2$ has the same covalent terms with opposite-sign ionic terms; mixing it in with equal weight (as full CI does at large $R$) cancels the ionic part, giving two neutral hydrogen atoms with energy $2\times(-0.4666)$ Ha in STO-3G. The project shows RHF's error growing to about 0.29 Ha at $R = 6$ bohr.
:::

**2.** A molecule's qubit Hamiltonian has $\lambda = 300$ Ha. How many block-encoding queries does qubitized phase estimation need for chemical accuracy, and how long does that take if each query costs 1000 Toffolis at 1 μs each?

:::answer Answer
Queries $\approx\frac{\pi\lambda}{2\epsilon} = \frac{\pi\cdot300}{2\cdot1.6\times10^{-3}}\approx2.9\times10^5$. With 1000 Toffolis per query, that is $2.9\times10^8$ Toffolis, about 5 minutes at 1 μs each, if Toffolis can be produced at that rate (magic-state factories are often the bottleneck). Real block encodings of large molecules cost $10^3$–$10^5$ Toffolis per query, and runs must be repeated a few times to boost confidence, giving the hours-to-days estimates in the literature.
:::

**3.** Why is a large overlap with the ground state not enough on its own to guarantee a quantum advantage?

:::answer Answer
If a good initial state can be prepared efficiently and described classically (a Hartree–Fock determinant, or a modest multi-determinant expansion), classical methods may also be able to exploit it: perturbation theory, coupled cluster or selected CI starting from that state often reach chemical accuracy when the state is already close to the ground state. Quantum advantage needs a problem where (a) the initial state has a non-negligible overlap, (b) classical heuristics nevertheless fail to converge to chemical accuracy, and (c) the quantum cost is affordable. Identifying such systems, and showing (b) convincingly, is the central open question for quantum chemistry.
:::

## Plan your project: the hydrogen molecule from first principles

You will compute the H₂ potential energy curve with your own integral code, Hartree–Fock, the Jordan–Wigner qubit Hamiltonian, VQE and exact diagonalisation, reproducing the classic results of Szabo and Ostlund and the Hamiltonian that quantum hardware experiments use.

**What to build.**

1. **STO-3G basis**: each H 1s orbital is a contraction of 3 Gaussians with exponents $\alpha = (0.109818, 0.405771, 2.22766)\times\zeta^2$, $\zeta = 1.24$, and coefficients $(0.444635, 0.535328, 0.154329)$.
2. **Integrals** over normalised s-Gaussians: overlap $S$, kinetic $T$, nuclear attraction $V$ (with the Boys function $F_0(t) = \frac12\sqrt{\pi/t}\,\mathrm{erf}\sqrt t$), and electron repulsion $(ab|cd)$.
3. **Molecular orbitals** by symmetry: $\sigma_{g,u} = (\phi_A\pm\phi_B)/\sqrt{2(1\pm S)}$; transform $h$ and $(pq|rs)$ to this basis.
4. The **spin-orbital Hamiltonian** (modes $g\uparrow, g\downarrow, u\uparrow, u\downarrow$) with Jordan–Wigner matrices; its **Pauli decomposition**.
5. **Energies** along $R = 0.5..6$ bohr: RHF, full CI (exact diagonalisation in the two-electron sector) and VQE with the one-parameter double-excitation ansatz $\cos\theta\ket{1100} - \sin\theta\ket{0011}$.

**Plan before you code.** Why does the double excitation alone suffice for the exact ground state here? Which Pauli terms do you expect (think about which operators conserve particle number and spin)? At what $R$ do you expect the RHF error to become larger than chemical accuracy?

**Milestones.** (1) Integrals that reproduce $S_{12} = 0.6593$ at $R = 1.4$ bohr. (2) RHF and FCI at 1.4 bohr ($-1.1167$, $-1.1373$). (3) 15 Pauli terms. (4) The dissociation curves.

:::answer Full solution with line-by-line explanation
```python
import numpy as np, itertools
from functools import reduce
from scipy.special import erf
from scipy.optimize import minimize_scalar

ZETA = 1.24
ALPHA = np.array([0.109818, 0.405771, 2.22766]) * ZETA ** 2
COEF = np.array([0.444635, 0.535328, 0.154329])


def F0(t):
    return 1.0 if t < 1e-12 else 0.5 * np.sqrt(np.pi / t) * erf(np.sqrt(t))

def primitives(center):                       # (exponent, coefficient x normalisation, centre)
    return [(a, d * (2 * a / np.pi) ** 0.75, center) for a, d in zip(ALPHA, COEF)]

def S(p, q):
    (a, ca, A), (b, cb, B) = p, q
    return ca * cb * (np.pi / (a + b)) ** 1.5 * np.exp(-a * b / (a + b) * np.sum((A - B) ** 2))

def T(p, q):
    (a, ca, A), (b, cb, B) = p, q
    m, r2 = a * b / (a + b), np.sum((A - B) ** 2)
    return ca * cb * m * (3 - 2 * m * r2) * (np.pi / (a + b)) ** 1.5 * np.exp(-m * r2)

def V(p, q, C):
    (a, ca, A), (b, cb, B) = p, q
    P = (a * A + b * B) / (a + b)
    return -ca * cb * 2 * np.pi / (a + b) * np.exp(-a * b / (a + b) * np.sum((A - B) ** 2)) * F0((a + b) * np.sum((P - C) ** 2))

def ERI(p, q, r, s):
    (a, ca, A), (b, cb, B), (c, cc, C), (d, cd, D) = p, q, r, s
    P, Q = (a * A + b * B) / (a + b), (c * C + d * D) / (c + d)
    pre = 2 * np.pi ** 2.5 / ((a + b) * (c + d) * np.sqrt(a + b + c + d))
    return ca * cb * cc * cd * pre * np.exp(-a * b / (a + b) * np.sum((A - B) ** 2) - c * d / (c + d) * np.sum((C - D) ** 2)) \
        * F0((a + b) * (c + d) / (a + b + c + d) * np.sum((P - Q) ** 2))

def contract(f, *bases):
    return sum(f(*ps) for ps in itertools.product(*bases))

def integrals(R):
    A, B = np.zeros(3), np.array([0.0, 0.0, R])
    basis = [primitives(A), primitives(B)]
    Sm = np.array([[contract(S, x, y) for y in basis] for x in basis])
    Hc = np.array([[contract(T, x, y) + sum(contract(lambda p, q: V(p, q, N), x, y) for N in (A, B)) for y in basis] for x in basis])
    eri = np.zeros((2, 2, 2, 2))
    for i, j, k, l in itertools.product(range(2), repeat=4):
        eri[i, j, k, l] = contract(ERI, basis[i], basis[j], basis[k], basis[l])
    return Sm, Hc, eri, 1.0 / R

Zm = np.diag([1.0, -1.0]); sm = np.array([[0.0, 1.0], [0.0, 0.0]])
def ann(j, n=4):
    return reduce(np.kron, [Zm] * j + [sm] + [np.eye(2)] * (n - j - 1))

def qubit_hamiltonian(R):
    Sm, Hc, eri, Vnn = integrals(R)
    s = Sm[0, 1]
    C = np.array([[1, 1], [1, -1]]) / np.sqrt([2 * (1 + s), 2 * (1 - s)])    # columns: sigma_g, sigma_u
    h = C.T @ Hc @ C
    g = np.einsum("pi,qj,rk,sl,pqrs->ijkl", C, C, C, C, eri)                 # (ij|kl) in the MO basis
    a = [ann(k) for k in range(4)]                                           # modes: g-up, g-down, u-up, u-down
    H = Vnn * np.eye(16)
    for p, q in itertools.product(range(4), repeat=2):
        if p % 2 == q % 2:
            H += h[p // 2, q // 2] * a[p].T @ a[q]
    for p, q, r, s_ in itertools.product(range(4), repeat=4):
        if p % 2 == q % 2 and r % 2 == s_ % 2:
            H += 0.5 * g[p // 2, q // 2, r // 2, s_ // 2] * a[p].T @ a[r].T @ a[s_] @ a[q]
    E_hf = 2 * h[0, 0] + g[0, 0, 0, 0] + Vnn
    return H, E_hf, s

PAULI = {"I": np.eye(2), "X": np.array([[0, 1], [1, 0]]), "Y": np.array([[0, -1j], [1j, 0]]), "Z": Zm}
H, E_hf, s = qubit_hamiltonian(1.4)
terms = {"".join(l): np.real(np.trace(reduce(np.kron, [PAULI[c] for c in l]) @ H)) / 16 for l in itertools.product("IXYZ", repeat=4)}
terms = {k: v for k, v in terms.items() if abs(v) > 1e-10}
print(f"R = 1.4 bohr: S12 = {s:.4f}, E_HF = {E_hf:.4f}, {len(terms)} Pauli terms:")
print("  " + ", ".join(f"{v:+.4f} {k}" for k, v in sorted(terms.items())))

two_electron = [i for i in range(16) if bin(i).count("1") == 2]
print("\n R      E_RHF      E_VQE      E_FCI     RHF error (mHa)")
for R in (0.5, 0.8, 1.0, 1.4, 2.0, 2.5, 3.0, 4.0, 6.0):
    H, E_hf, _ = qubit_hamiltonian(R)
    E_fci = np.linalg.eigvalsh(H[np.ix_(two_electron, two_electron)])[0]
    def vqe_energy(th):
        psi = np.zeros(16); psi[0b1100] = np.cos(th); psi[0b0011] = -np.sin(th)
        return psi @ H @ psi
    E_vqe = minimize_scalar(vqe_energy, bounds=(-np.pi / 2, np.pi / 2), method="bounded").fun
    print(f"{R:4.1f}  {E_hf:9.5f}  {E_vqe:9.5f}  {E_fci:9.5f}   {1000 * (E_hf - E_fci):8.1f}")
```

**Integrals.** The formulas are the closed forms for products of s-type Gaussians: the product of two Gaussians is a Gaussian centred at $\vec P = \frac{a\vec A + b\vec B}{a+b}$, which is what makes Gaussian basis sets practical. `contract` sums over the $3\times3$ (or $3^4$) primitive combinations. The check $S_{12} = 0.6593$ at 1.4 bohr matches Szabo and Ostlund.

**MOs and the qubit Hamiltonian.** For two identical atoms, symmetry fixes the MOs without an SCF loop. `einsum` transforms the two-electron integrals in one line. The fermionic Hamiltonian uses chemists' notation, $\frac12\sum(pq|rs)\,a_p^\dagger a_r^\dagger a_sa_q$, with spin conservation on each electron. The Pauli decomposition, $\Tr(PH)/16$ over all 256 strings, leaves 15 terms: $IIII$, four single $Z$s, six $ZZ$s and four $XXYY$-type terms that implement the double excitation. These are exactly the terms of the H₂ Hamiltonian used in the first VQE experiments.

**VQE.** By symmetry the singlet ground state lies in the span of $\ket{1100}$ (HF) and $\ket{0011}$ (the double excitation), so a one-parameter rotation between them is exact: the VQE column equals the FCI column to all printed digits.

**Results.** At 1.4 bohr, $E_{\mathrm{RHF}} = -1.1167$ and $E_{\mathrm{FCI}} = -1.1373$ Ha (correlation energy 20.6 mHa). The FCI curve has its minimum near 1.39 bohr (0.735 Å, where the 2-qubit Hamiltonian of Module 26 was built) and approaches $2\times(-0.4666) = -0.9332$ Ha at dissociation, while RHF's error grows from about 8 mHa at 0.5 bohr to 290 mHa at 6 bohr: the failure of a single determinant for bond breaking, which is the regime where multi-reference methods, and quantum computers, are needed.
:::

## The research frontier

- **Resource-efficient chemistry algorithms**: block encodings with lower $\lambda$ (THC, spectral factorisation), better initial-state preparation (matrix-product-state loading, adiabatic preparation), and error-corrected phase estimation demonstrations on small molecules.
- **Quantum-centric supercomputing**: sample-based quantum diagonalisation and quantum-selected CI run hardware samples through classical diagonalisation; their scaling and advantage are actively debated.
- **Materials and catalysis targets**: resource estimates for lithium-ion cathodes, nitrogen fixation and CO₂ reduction help choose the first problems worth a fault-tolerant machine.

**Read next.** Szabo and Ostlund, *Modern Quantum Chemistry* (Dover). McArdle, Endo, Aspuru-Guzik, Benjamin and Yuan, "Quantum computational chemistry", *Rev. Mod. Phys.* 92, 015003 (2020). Bauer, Bravyi, Motta and Chan, "Quantum algorithms for quantum chemistry and quantum materials science", *Chem. Rev.* 120, 12685 (2020). Lee et al., "Evaluating the evidence for exponential quantum advantage in ground-state quantum chemistry", *Nature Communications* 14, 1952 (2023).

## Five books, one chapter

:::merge
all: Chemistry is a natural goal, because nature calculates in the same way.
survey | gives the clearest picture: which molecules, which method, how many qubits and gates, and which classical rivals.
hidary | introduces the subject with simple molecules and code.
nc | mentions it as an early hope.
differ: Between a demonstration with four qubits and an industrial catalyst lie many orders of magnitude. The survey fills this gap with numbers, the introductions usually with words.
:::

**Further reading on this topic**

:::books
szabo | Chapters 3 and 4 | Hartree–Fock and configuration interaction
helgaker | as a reference | Molecular Electronic-Structure Theory: everything, in depth
:::
