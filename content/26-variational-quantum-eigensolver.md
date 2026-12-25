---
title: "Variational Quantum Eigensolvers"
part: Part V · Near-Term and Hybrid Algorithms
focus: ★★★ Core
time: 9 h
summary: The flagship hybrid quantum–classical algorithm. The variational principle; parametrised circuits (hardware-efficient, unitary coupled cluster, Hamiltonian-variational, ADAPT); estimating energies from Pauli measurements and grouping; gradients by the parameter-shift rule; optimisers under shot noise (SPSA, natural gradient); barren plateaus and other trainability limits; excited states; and an honest assessment of what VQE can and cannot deliver. Project - VQE for the transverse-field Ising ring: a hardware-efficient ansatz that stalls, a Hamiltonian-variational ansatz that reaches the exact ground state at depth n/2, and a measurement of barren plateaus for local and global cost functions.
tag: Let an ordinary computer turn the knobs of a small quantum circuit until the energy is as low as it gets.
first: 1,2,3,4
---

The **variational quantum eigensolver** (Peruzzo et al., *Nature Communications* 5, 4213, 2014) was designed for machines with few, noisy qubits: a short parametrised circuit prepares a trial state, the quantum computer measures its energy, and a classical optimiser adjusts the parameters. It became the most widely run quantum algorithm of the NISQ era. Its ideas (parametrised circuits, measurement budgets, gradients on quantum hardware, trainability) reappear in QAOA (Module 27), quantum machine learning (Module 28) and early fault-tolerant algorithms.

:::start
plain: You're looking for the lowest point of a landscape in thick fog. You can only measure the height where you stand, and only roughly. So you feel your way downhill. The quantum computer measures the height, an ordinary computer decides on the next step.
can: state the variational principle
can: measure an energy term by term
can: explain barren plateaus
words: variational principle, ansatz, expectation value, parameter-shift rule, barren plateau, ground state, optimiser
:::

## 26.1 The variational principle

For any state $\ket\psi$ and Hamiltonian $H$ with ground energy $E_0$,

$$E(\psi) = \frac{\bra\psi H\ket\psi}{\braket\psi\psi}\ \ge\ E_0,$$

with equality only for ground states. So minimising $E(\vec\theta) = \bra{\psi(\vec\theta)}H\ket{\psi(\vec\theta)}$ over a family of states $\ket{\psi(\vec\theta)} = U(\vec\theta)\ket{\psi_0}$ gives an upper bound on $E_0$, and the ground state itself if the family contains it. The quality of VQE depends on three things: how expressive the **ansatz** is, how accurately the energy can be **measured**, and how well the **optimiser** finds the minimum.

## 26.2 Measuring the energy

Write $H = \sum_jc_jP_j$ in Pauli strings. Each $\expval{P_j}$ is estimated by rotating each qubit into the $Z$ basis ($H$ for $X$, $HS^\dagger$ for $Y$), measuring, and averaging the $\pm1$ parity of the relevant bits. With $N$ shots per term, the variance of the energy estimate is $\sum_jc_j^2\frac{1-\expval{P_j}^2}{N}$; reaching precision $\epsilon$ takes on the order of $(\sum_j|c_j|)^2/\epsilon^2$ shots in total.

**Grouping.** Terms that are **qubit-wise commuting** (on every qubit, the two Paulis are equal or one is $I$) can be measured with the same settings and the same shots. More aggressive schemes group **commuting** terms using entangling basis-change circuits, or use classical shadows (Module 21). For molecules, chemical accuracy ($1.6$ mHa) needs millions to billions of shots per energy, the **measurement problem** of VQE (Gonthier et al., *PRR* 4, 033154, 2022).

:::exercise Group Pauli terms that can be measured together
Write `qwc(a, b)` (qubit-wise commuting) and `greedy_groups(paulis)` that puts each Pauli string, in the given order, into the first existing group whose members are all qubit-wise commuting with it, or starts a new group.

```python starter
def qwc(a, b):
    return True

def greedy_groups(paulis):
    return [[p] for p in paulis]
```

```python solution
def qwc(a, b):
    return all(x == "I" or y == "I" or x == y for x, y in zip(a, b))

def greedy_groups(paulis):
    groups = []
    for p in paulis:
        for g in groups:
            if all(qwc(p, q) for q in g):
                g.append(p)
                break
        else:
            groups.append([p])
    return groups
```

```python tests
check(qwc("XIZ", "XYI") and not qwc("XZ", "ZZ"), "qubit-wise commutation")
check(qwc("ZZ", "ZI") and not qwc("XX", "YY"), "XX and YY commute but not qubit-wise")
g = greedy_groups(["II", "IZ", "ZI", "ZZ", "XX"])
check(len(g) == 2 and ["XX"] in g, "H2: two measurement settings, ZZ-type and XX")
tfim = ["ZZII", "IZZI", "IIZZ", "XIII", "IXII", "IIXI", "IIIX"]
check(len(greedy_groups(tfim)) == 2, "TFIM: all ZZ terms together, all X terms together")
check(len(greedy_groups(["XY", "YX", "XX", "YY"])) == 4, "pairwise non-qwc terms need separate settings")
```

**Line by line.** Two Pauli strings can be measured in one setting when, qubit by qubit, they ask for the same basis or one of them doesn't care ($I$). The greedy loop uses Python's `for … else`: the `else` branch runs only if no group accepted the string. Greedy colouring is not optimal in general (finding the minimum number of groups is graph colouring, which is NP-hard), but it works well in practice; for the transverse-field Ising model it finds the obvious two settings, all-$Z$ and all-$X$.
:::

## 26.3 Gradients on a quantum computer

For a gate $e^{-i\theta P/2}$ generated by a Pauli $P$, the energy depends on $\theta$ as $a + b\cos\theta + c\sin\theta$, so the derivative is exactly

$$\frac{\partial E}{\partial\theta} = \frac{E(\theta + \frac\pi2) - E(\theta - \frac\pi2)}{2}$$

**(parameter-shift rule**; Mitarai et al. 2018; Schuld et al. 2019). Unlike finite differences, the shift is large, so shot noise isn't amplified by a tiny denominator. A gradient with $M$ parameters costs $2M$ energy estimates. Generators with more eigenvalues need generalised shift rules or decompositions.

:::widget vqe
:::

**What to notice.** With exact energies, gradient descent converges in a few steps (the landscape is a single sinusoid). With shot noise, the parameter jitters around the optimum, yet the *true* energy at that parameter stays close to the minimum, because near a minimum the energy error is quadratic in the parameter error. The *measured* energy is another matter: with 1000 shots per term its statistical error is about 19 mHa, twelve times chemical accuracy, and certifying an energy to 1.6 mHa takes over $10^5$ shots per term. SPSA (simultaneous perturbation stochastic approximation; Spall 1992) uses only two energy evaluations per step whatever the number of parameters, with decaying step sizes that average out noise. The ground-state energy, $-1.85727$ Ha electronic plus $0.71997$ Ha nuclear repulsion, gives $-1.13731$ Ha, the exact (full configuration interaction) energy in this basis.

:::challenge Prepare the VQE ground state of H₂
target: state:0.993757|01>-0.111558|10>
gates: ry,x,cx
max: 3
n: 2

Build the optimal ansatz state $\cos\frac{\theta^*}2\ket{01} + \sin\frac{\theta^*}2\ket{10}$, where $\theta^* = -\arctan(g_3/2g_1)\approx-0.2236$ minimises the energy in the widget. Click a gate to edit its angle; expressions such as `-0.2236` work.

```qasm solution
ry(-0.2236) q[0];
x q[1];
cx q[0],q[1];
```
$R_y(\theta)\ket0 = \cos\frac\theta2\ket0 + \sin\frac\theta2\ket1$ on qubit 0, then $X$ on qubit 1 gives $\cos\frac\theta2\ket{01}+\sin\frac\theta2\ket{11}$, and the CNOT maps $\ket{11}\mapsto\ket{10}$. With $E(\theta) = g_0 - g_2 - 2g_1\cos\theta + g_3\sin\theta$, setting $E'(\theta) = 2g_1\sin\theta + g_3\cos\theta = 0$ gives $\tan\theta^* = -g_3/(2g_1)$. The ground state is mostly the Hartree–Fock configuration $\ket{01}$ (weight $0.988$) with a small admixture of the doubly excited $\ket{10}$: that is electron correlation.
:::

:::exercise The parameter-shift rule
Write `energy(theta, H)` for the 2-qubit H₂ ansatz above (with `H` a $4\times4$ matrix) and `shift_gradient(theta, H)` using the parameter-shift rule. Check it against a finite difference.

```python starter
import numpy as np

def energy(theta, H):
    return 0.0

def shift_gradient(theta, H):
    return 0.0
```

```python solution
import numpy as np

def ansatz(theta):
    psi = np.zeros(4)
    psi[0b01] = np.cos(theta / 2)
    psi[0b10] = np.sin(theta / 2)
    return psi

def energy(theta, H):
    psi = ansatz(theta)
    return float(psi @ H @ psi)

def shift_gradient(theta, H):
    return (energy(theta + np.pi / 2, H) - energy(theta - np.pi / 2, H)) / 2
```

```python tests
import numpy as np
from functools import reduce
I, X, Z = np.eye(2), np.array([[0, 1], [1, 0]]), np.diag([1.0, -1])
k = lambda a, b: np.kron(a, b)
H = (-1.052373245772859 * k(I, I) + 0.39793742484318045 * k(I, Z) - 0.39793742484318045 * k(Z, I)
     - 0.01128010425623538 * k(Z, Z) + 0.18093119978423156 * k(X, X))
for th in (-2.0, -0.3, 0.7, 2.5):
    fd = (energy(th + 1e-6, H) - energy(th - 1e-6, H)) / 2e-6
    check(abs(shift_gradient(th, H) - fd) < 1e-6, f"parameter shift matches finite difference at theta = {th}")
th_star = -np.arctan(0.18093119978423156 / (2 * 0.39793742484318045))
check(abs(shift_gradient(th_star, H)) < 1e-12, "gradient vanishes at the optimum")
check(abs(energy(th_star, H) - np.linalg.eigvalsh(H)[0]) < 1e-9, "and the energy is the exact ground energy")
```

**Line by line.** The ansatz state has only two non-zero amplitudes, so `energy` is a $4\times4$ quadratic form. Because the gate is $e^{-i\theta Y/2}$, generated by a Pauli, $E(\theta)$ is a sinusoid in $\theta$ and the two-point shift rule is exact, not an approximation: it agrees with the finite difference to $10^{-6}$ (the finite difference's own error). At $\theta^*$ the gradient vanishes and the energy equals the lowest eigenvalue of the $4\times4$ matrix: this one-parameter ansatz contains the exact ground state.
:::

## 26.4 Choosing an ansatz

- **Hardware-efficient ansätze** (Kandala et al., *Nature* 549, 242, 2017): layers of native single-qubit rotations and entangling gates. Shallow and easy to run, but unaware of the problem's structure, prone to local minima and barren plateaus, and they may break symmetries such as particle number.
- **Unitary coupled cluster** (UCCSD): $e^{T - T^\dagger}\ket{\mathrm{HF}}$ with single and double excitation operators from quantum chemistry. Chemically motivated and accurate, but deep: $O(N^4)$ parameters for $N$ spin orbitals.
- **Hamiltonian-variational ansatz** (Wecker, Hastings and Troyer 2015): alternate exponentials of the Hamiltonian's own terms, $\prod_l e^{-i\gamma_lH_B}e^{-i\beta_lH_A}$, starting from the ground state of one part. This is also the structure of QAOA (Module 27) and of adiabatic evolution.
- **ADAPT-VQE** (Grimsley et al., *Nature Communications* 10, 3007, 2019): grow the ansatz one operator at a time, choosing at each step the operator from a pool with the largest energy gradient.
- **Symmetry-preserving circuits**: Givens rotations conserve particle number and spin, which keeps the search inside the right sector.

## 26.5 Trainability: barren plateaus and local minima

**Barren plateaus** (McClean, Boixo, Smelyanskiy, Babbush and Neven, *Nature Communications* 9, 4812, 2018): for random circuits deep enough to approximate a unitary 2-design, gradients concentrate exponentially around zero, $\mathrm{Var}[\partial_kE]\in O(2^{-n})$. An optimiser then sees a flat landscape and would need exponentially many shots to find a direction. The causes include deep unstructured circuits, **global cost functions** (observables acting on all qubits, such as a fidelity with a target state), too much entanglement, and noise (noise-induced barren plateaus; Wang et al. 2021). Local cost functions with shallow circuits have only polynomially vanishing gradients (Cerezo et al., *Nature Communications* 12, 1791, 2021).

A sobering twist (Cerezo et al., "Does provable absence of barren plateaus imply classical simulability?", 2023–2025): many architectures that provably avoid barren plateaus do so because they explore a polynomially small part of the space, which often makes them classically simulable too.

Even without plateaus, variational landscapes are full of **local minima** and traps (Bittel and Kliesch 2021 show training is NP-hard in general). Good initialisation (from Hartree–Fock, from smaller problems, or near the identity) and problem-inspired ansätze matter more than the choice of optimiser.

:::quiz multi
Which of these make barren plateaus more likely?
- [x] Deep random hardware-efficient circuits
- [x] A global cost function such as the probability of the all-zero bitstring
- [x] Strong hardware noise
- [ ] Using the parameter-shift rule instead of finite differences
- [ ] A local Hamiltonian as the cost, with a shallow circuit
> The gradient estimator doesn't create plateaus; the landscape does. Shallow circuits with local costs have gradients that decay at most polynomially with system size.
:::

## 26.6 Excited states and beyond

- **Variational quantum deflation** (Higgott, Wang and Brierley 2019): minimise $E(\psi) + \beta|\braket{\psi_0}\psi|^2$ to find the next state orthogonal to the ground state.
- **Subspace-search VQE** and **quantum subspace expansion**: optimise several orthogonal states at once, or diagonalise $H$ in a small subspace spanned by measured states.
- **Sample-based quantum diagonalisation** (Robledo-Moreno et al., 2024): use the quantum computer to sample important configurations and diagonalise classically in their span; this has been run with 77 qubits on chemistry problems.

**An honest assessment.** VQE has not delivered a chemistry result beyond classical methods. Its obstacles are the measurement cost, noise (which biases energies by far more than chemical accuracy), trainability, and the strength of classical methods (coupled cluster, DMRG, quantum Monte Carlo) on the small systems current hardware can handle. Its lasting contributions are its tools: ansatz design, measurement reduction, gradient estimation, and hybrid workflows that feed into early fault-tolerant algorithms such as quantum phase estimation with good initial states.

## 26.7 Spending shots wisely

The energy is a sum $E = \sum_jc_j\expval{P_j}$, and each term is estimated from its own shots. How should you distribute a budget of $M$ shots?

If term $j$ gets $m_j$ shots, the squared error of the energy is $\sum_jc_j^2\sigma_j^2/m_j$, where $\sigma_j^2 = 1-\expval{P_j}^2$ is the variance of one shot. Minimising this at fixed $\sum_jm_j = M$ gives a simple rule:

$$m_j\ \propto\ |c_j|\,\sigma_j,\qquad\text{and then}\qquad \epsilon^2 = \frac{\big(\sum_j|c_j|\sigma_j\big)^2}M .$$

So give more shots to large coefficients, and none to terms that are certain anyway. Equal shares would give $\epsilon^2 = K\sum_jc_j^2\sigma_j^2/M$ for $K$ terms, which is never smaller (Cauchy–Schwarz).

**The numbers are sobering.** For a molecule with $\sum_j|c_j|\sigma_j = 50$ (atomic units) and the wanted "chemical accuracy" $\epsilon = 0.0016$, you need $M = (50/0.0016)^2\approx10^9$ shots, for *one* energy, and the optimiser asks for thousands. Therefore people group commuting terms, use classical shadows or low-rank factorisations, and develop better estimates than plain averaging.

:::quiz single
Two terms: $c_1 = 3$ with $\sigma_1 = 1$, and $c_2 = 1$ with $\sigma_2 = 1$. How do you split 400 shots?
- [ ] 200 and 200
- [x] 300 and 100
- [ ] 360 and 40
- [ ] 400 and 0
> Proportional to $|c_j|\sigma_j$, so 3 : 1. (Not to $c_j^2$, which would give 9 : 1.)
:::

:::exercise Allocate the budget
Write `allocate(c, exps, M)`: coefficients, expectation values and budget. Return a float array of shots with sum $M$. Then `error(c, exps, m)`: the standard error of the energy (terms with $\sigma_j = 0$ contribute nothing, even with zero shots).

```python starter
import numpy as np

def allocate(c, exps, M):
    return np.full(len(c), M / len(c))

def error(c, exps, m):
    return float(np.sqrt(np.sum(np.abs(c)) / np.sum(m)))
```

```python solution
import numpy as np

def allocate(c, exps, M):
    w = np.abs(c) * np.sqrt(1 - np.asarray(exps, dtype=float) ** 2)
    return M * w / w.sum()

def error(c, exps, m):
    var = np.asarray(c, dtype=float) ** 2 * (1 - np.asarray(exps, dtype=float) ** 2)
    m = np.asarray(m, dtype=float)
    use = var > 0
    return float(np.sqrt(np.sum(var[use] / m[use])))
```

```python tests
import numpy as np
check_close(allocate([3, 1], [0, 0], 400), [300, 100], "proportional to |c|")
check_close(allocate([1, 5], [0.0, 1.0], 100), [100, 0], "a certain term needs no shots")
rng = np.random.default_rng(0)
c, e = rng.normal(size=12), rng.uniform(-0.95, 0.95, 12)
best = allocate(c, e, 1e4)
check_close(error(c, e, best), np.sum(np.abs(c) * np.sqrt(1 - e ** 2)) / 100, "the optimal error formula")
check(all(error(c, e, 1e4 * w / w.sum()) >= error(c, e, best) for w in rng.random((200, 12))), "no random split is better")
check(error(c, e, np.full(12, 1e4 / 12)) > error(c, e, best), "equal shares are worse")
```

**Line by line.** The weights are $|c_j|\sigma_j$. You don't know $\sigma_j$ beforehand, so in practice you begin with a few shots for each term and refine. The mask `use` avoids $0/0$ for certain terms.
:::

## This module on one page

- $\expval H\ge E_0$ for every trial state.
- The quantum computer measures, the classical one optimises.
- Gradients: two shifted measurements per parameter.
- A good ansatz knows the symmetry of the problem.
- Random deep circuits have vanishing gradients.

**Common mistakes**

| Mistake | Better |
|---|---|
| A lower energy than the exact one | noise or a statistical error: check |
| "More layers are always better" | harder to train, more noise |
| Comparing with Hartree–Fock only | compare with the best classical method |

## Challenge questions

**1.** Prove the variational principle.

:::answer Answer
Expand a normalised state in the eigenbasis of $H$: $\ket\psi = \sum_ka_k\ket{E_k}$ with $\sum_k|a_k|^2 = 1$. Then $\bra\psi H\ket\psi = \sum_k|a_k|^2E_k\ge\sum_k|a_k|^2E_0 = E_0$, with equality exactly when all weight is on eigenstates with energy $E_0$.
:::

**2.** For $H = \sum_jc_jP_j$ with every term measured separately with $N$ shots, show that the variance of the energy estimate is at most $\sum_jc_j^2/N$, and estimate the total shots for chemical accuracy if $\sum_j|c_j| = 50$ Ha and $1000$ terms.

:::answer Answer
Each $\expval{P_j}$ is the mean of $N$ independent $\pm1$ outcomes with variance $1 - \expval{P_j}^2\le1$, so $\mathrm{Var}[\hat E] = \sum_jc_j^2\frac{1-\expval{P_j}^2}{N}\le\frac{\sum_jc_j^2}{N}$. The optimal split of a total budget $N_{\mathrm{tot}}$ gives each term shots proportional to $|c_j|$, and then $\mathrm{Var}\le(\sum_j|c_j|)^2/N_{\mathrm{tot}}$. For $\epsilon = 1.6\times10^{-3}$ Ha: $N_{\mathrm{tot}}\approx(50/1.6\times10^{-3})^2\approx10^9$ shots per energy evaluation. At $10^4$ shots per second that is a day, for one point of one optimisation step. Grouping, shadows and better estimators reduce this by orders of magnitude, but the scaling explains the "measurement problem".
:::

**3.** Why can a Hamiltonian-variational ansatz with depth $p = n/2$ represent the exact ground state of the $n$-site transverse-field Ising ring?

:::answer Answer
The transverse-field Ising ring maps to free fermions by the Jordan–Wigner transformation (Module 31), and decomposes into independent two-mode problems, one for each pair of momenta $\pm k$. The ansatz $\prod_le^{-i\gamma_lH_{ZZ}}e^{-i\beta_lH_X}$ acts on each momentum pair as a product of rotations of a pseudo-spin; with $p$ layers there are enough parameters to rotate all $n/2$ pseudo-spins from the $\ket{+}^{\otimes n}$ state into their ground states simultaneously, which is possible once $p\ge n/2$ (the light-cone of $p$ layers then covers the whole ring). The project shows the energy error dropping from a few percent at $p = 1, 2$ to machine precision at $p = 3$ for $n = 6$.
:::

## Plan your project: VQE on the transverse-field Ising ring

You will compare two ansätze for the ground state of $H = -\sum_iZ_iZ_{i+1} - \sum_iX_i$ on a ring of $n = 6$ spins (critical point, $h = J = 1$), and then measure barren plateaus.

**What to build.**

1. The Hamiltonian as a $64\times64$ matrix (periodic boundary conditions) and the exact ground energy.
2. A **hardware-efficient ansatz**: $L$ layers of $R_y$ on every qubit followed by CZ gates around the ring, plus a final $R_y$ layer. Minimise with BFGS and parameter-shift gradients for $L = 3$ and $L = 4$ from several random starts.
3. A **Hamiltonian-variational ansatz**: start from $\ket+^{\otimes 6}$ and apply $p$ layers of $e^{-i\gamma H_{ZZ}}e^{-i\beta H_X}$, with $2p$ parameters; minimise for $p = 1, 2, 3$.
4. **Barren plateaus**: for $n = 2, 4, \dots, 10$ and the hardware-efficient ansatz with depth $2n$, sample 60 random parameter vectors and compute the variance of $\partial E/\partial\theta_0$ for a local cost $Z_0Z_1$ and a global cost $|\braket{0^n}\psi|^2$.

**Plan before you code.** Why should the HVA start from $\ket+^{\otimes n}$? How would you implement $e^{-i\gamma H_{ZZ}}$ (diagonal) and $e^{-i\beta H_X}$ (a product of single-qubit rotations) efficiently? What do you expect the variance to do for each cost as $n$ grows?

**Milestones.** (1) Exact energy. (2) Hardware-efficient VQE. (3) HVA for $p = 1,2,3$. (4) Variance scaling.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from functools import reduce
from scipy.optimize import minimize

I2, X, Z = np.eye(2), np.array([[0, 1], [1, 0]]), np.diag([1.0, -1])
def op(n, d): return reduce(np.kron, [d.get(i, I2) for i in range(n)])

n = 6
HZZ = sum(-op(n, {i: Z, (i + 1) % n: Z}) for i in range(n))
HX = sum(-op(n, {i: X}) for i in range(n))
H = HZZ + HX
E0 = np.linalg.eigvalsh(H)[0]
print(f"exact ground energy E0 = {E0:.6f}")


def apply1(psi, U, q, n):
    t = np.tensordot(U, psi.reshape([2] * n), axes=([1], [q]))
    return np.moveaxis(t, 0, q).reshape(-1)

def ry(t):
    c, s = np.cos(t / 2), np.sin(t / 2)
    return np.array([[c, -s], [s, c]])

def cz_ring(psi, n):
    idx = np.arange(2 ** n); sign = np.ones(2 ** n)
    for i in range(n):
        j = (i + 1) % n
        sign *= np.where(((idx >> (n - 1 - i)) & 1) & ((idx >> (n - 1 - j)) & 1), -1, 1)
    return psi * sign

def hea(theta, n, L):
    psi = np.zeros(2 ** n); psi[0] = 1; k = 0
    for _ in range(L):
        for q in range(n):
            psi = apply1(psi, ry(theta[k]), q, n); k += 1
        psi = cz_ring(psi, n)
    for q in range(n):
        psi = apply1(psi, ry(theta[k]), q, n); k += 1
    return psi

def shift_grad(f, th):
    g = np.zeros_like(th)
    for k in range(len(th)):
        e = np.zeros_like(th); e[k] = np.pi / 2
        g[k] = (f(th + e) - f(th - e)) / 2
    return g

rng = np.random.default_rng(2)
for L in (3, 4):
    E = lambda th: hea(th, n, L) @ H @ hea(th, n, L)
    best = min(minimize(E, rng.uniform(-1, 1, n * (L + 1)), jac=lambda th: shift_grad(E, th), method="BFGS").fun
               for _ in range(3))
    print(f"hardware-efficient, L = {L}: E = {best:.6f}, relative error {(best - E0) / abs(E0):.2e}")

dz = np.diag(HZZ)                                  # H_ZZ is diagonal
EX, VX = np.linalg.eigh(HX)
plus = np.ones(2 ** n) / np.sqrt(2 ** n)           # ground state of H_X

def hva(th):
    psi = plus.astype(complex)
    for l in range(len(th) // 2):
        psi = np.exp(-1j * th[2 * l] * dz) * psi
        psi = VX @ (np.exp(-1j * th[2 * l + 1] * EX) * (VX.T @ psi))
    return psi

Eh = lambda th: np.real(hva(th).conj() @ H @ hva(th))
for p in (1, 2, 3):
    best = min((minimize(Eh, rng.uniform(0, 0.5, 2 * p), method="BFGS") for _ in range(5)), key=lambda r: r.fun)
    print(f"Hamiltonian-variational, p = {p}: E = {best.fun:.6f}, relative error {max(best.fun - E0, 0) / abs(E0):.2e}")

print("\n n   Var[dE/dθ0] local Z0Z1   global |<0|psi>|^2")
for m in (2, 4, 6, 8, 10):
    Zl = op(m, {0: Z}) @ op(m, {1: Z})
    loc, glo = [], []
    for _ in range(60):
        th = rng.uniform(0, 2 * np.pi, m * (2 * m + 1))
        e = np.zeros_like(th); e[0] = np.pi / 2
        f_loc = lambda t: hea(t, m, 2 * m) @ Zl @ hea(t, m, 2 * m)
        f_glo = lambda t: hea(t, m, 2 * m)[0] ** 2
        loc.append((f_loc(th + e) - f_loc(th - e)) / 2)
        glo.append((f_glo(th + e) - f_glo(th - e)) / 2)
    print(f"{m:2d}   {np.var(loc):.2e}                {np.var(glo):.2e}")
```

**Hardware-efficient ansatz.** `apply1` applies a single-qubit gate by contracting it with axis $q$ of the state tensor, and the CZ ring is a diagonal sign. All gates are real, which suits this real Hamiltonian. With three random starts, BFGS with exact parameter-shift gradients settles at a relative error of about $1.4\times10^{-2}$ for both $L = 3$ and $L = 4$: adding layers doesn't help, because the optimiser gets stuck in the same kind of local minimum, a typical experience with unstructured ansätze.

**Hamiltonian-variational ansatz.** $e^{-i\gamma H_{ZZ}}$ is a diagonal phase, and $e^{-i\beta H_X}$ is applied in the eigenbasis of $H_X$ (on hardware it is just $R_x$ on every qubit). With $p = 1, 2$ the errors are about 6 % and 3 %, and at $p = 3 = n/2$ the energy matches $E_0$ to machine precision, with only 6 parameters, versus 30 for the hardware-efficient circuit.

**Barren plateaus.** The variance of the gradient for the global cost falls by about an order of magnitude every two qubits (from about $5\times10^{-2}$ at $n = 2$ to under $10^{-6}$ at $n = 10$), consistent with exponential concentration. For the local cost it falls far more slowly, from about $0.3$ to $1.5\times10^{-2}$ over the same range. Exponentially small gradients mean exponentially many shots to resolve them, which is why cost functions and ansätze must be chosen with trainability in mind.
:::

## The research frontier

- **Measurement-efficient estimation**: classical shadows with derandomisation, fermionic shadows, and Bayesian amplitude estimation reduce the shot cost of energies by orders of magnitude.
- **Trainability theory**: a unified theory of barren plateaus via the dynamical Lie algebra of the ansatz (Ragone et al.; Fontana et al., 2024), and the link between trainability and classical simulability.
- **Beyond VQE for chemistry**: sample-based quantum diagonalisation, quantum-selected configuration interaction and early fault-tolerant phase estimation are now the main routes to quantum chemistry on hardware.

**Read next.** Peruzzo et al., "A variational eigenvalue solver on a photonic quantum processor", *Nature Communications* 5, 4213 (2014). Cerezo et al., "Variational quantum algorithms", *Nature Reviews Physics* 3, 625 (2021). Tilly et al., "The variational quantum eigensolver: a review of methods and best practices", *Physics Reports* 986, 1 (2022). Larocca et al., "Barren plateaus in variational quantum computing", *Nature Reviews Physics* (2025).

## Five books, one chapter

:::merge
all: Short circuits with adjustable angles, a measurable cost function, and a classical optimiser.
hidary | shows VQE and chemistry with code.
survey | is sceptical: it lists what's proven and what isn't, and treats variational methods as heuristics.
differ: The other three books came before or leave it out. VQE dates from 2014. Enthusiasm in books and articles from around 2018 has cooled since: training is hard, and the number of shots is large (section 26.7 here).
:::

**Further reading on this topic**

:::books
cerezo | the whole review | Variational quantum algorithms (2021), free on arXiv
linlin | Chapter 1 | How to compare algorithms fairly
:::
