---
title: "Second Quantisation and Fermion-to-Qubit Mappings"
part: Part VI · Simulating Physics, Chemistry and Materials
focus: ★★★ Core
time: 9 h
summary: How electrons get onto qubits. Identical particles and antisymmetry; Fock space, occupation numbers, creation and annihilation operators and their anticommutation relations; one- and two-body Hamiltonians and the Fermi–Hubbard model; the Jordan–Wigner transformation; parity and Bravyi–Kitaev encodings as linear codes over GF(2), and their locality trade-offs; symmetry tapering; free fermions, Slater determinants, Givens rotations and why non-interacting electrons are classically easy; and bosons. Project - the Fermi–Hubbard chain on 12 qubits: build it with Jordan–Wigner in sparse form, solve it in symmetry sectors, follow the Mott crossover in the double occupancy, and compare the Pauli weights of three encodings.
tag: Teach qubits to behave like electrons.
first: 1,2,3
---

Molecules and materials are made of electrons, and electrons are fermions: swapping two of them flips the sign of the wavefunction. Qubits, in contrast, are distinguishable and their operators on different sites commute. Before a quantum computer can simulate chemistry or materials (Modules 30 and 31), the fermionic problem has to be translated into a qubit problem, preserving the signs. This module builds that translation from scratch.

:::start
plain: Electrons are extremely jealous of their seats: no two may share one, and if two change places, the whole wave gets a minus sign. Qubits know nothing of this. This module shows how to teach them.
can: write creation and annihilation operators
can: translate a fermion Hamiltonian into Pauli strings
can: compare the common encodings
words: fermion, second quantisation, creation operator, Jordan–Wigner transformation, Bravyi–Kitaev transformation, Pauli exclusion principle, Hubbard model, boson
:::

## 29.1 Fermions and Fock space

For $N$ electrons in $M$ spin-orbitals $\phi_1,\dots,\phi_M$, antisymmetric wavefunctions are spanned by **Slater determinants**, each specified by which orbitals are occupied. **Second quantisation** keeps exactly that information: the occupation-number basis $\ket{n_0n_1\cdots n_{M-1}}$ with $n_j\in\{0,1\}$ spans the **Fock space** of dimension $2^M$, one qubit's worth of space per orbital.

Creation and annihilation operators add or remove an electron, with a sign that counts the occupied orbitals before $j$:

$$a_j\ket{\dots n_j\dots} = (-1)^{\sum_{k<j}n_k}\,n_j\,\ket{\dots(n_j-1)\dots},\qquad a_j^\dagger\ket{\dots n_j\dots} = (-1)^{\sum_{k<j}n_k}(1-n_j)\ket{\dots(n_j+1)\dots}.$$

They satisfy the **canonical anticommutation relations** (CAR)

$$\{a_i,a_j^\dagger\} = \delta_{ij},\qquad\{a_i,a_j\} = \{a_i^\dagger,a_j^\dagger\} = 0,$$

which encode the Pauli exclusion principle ($a_j^{\dagger2} = 0$) and the antisymmetry. The number operator is $n_j = a_j^\dagger a_j$.

**Hamiltonians.** The electronic Hamiltonian in an orbital basis is

$$H = \sum_{pq}h_{pq}\,a_p^\dagger a_q + \frac12\sum_{pqrs}h_{pqrs}\,a_p^\dagger a_q^\dagger a_ra_s,$$

with one-body integrals $h_{pq}$ (kinetic energy and nuclear attraction) and two-body integrals $h_{pqrs}$ (electron repulsion), computed classically from the orbitals (Module 30). A model with only local terms, central to condensed matter, is the **Fermi–Hubbard model**:

$$H = -t\sum_{\langle ij\rangle,\sigma}\big(a_{i\sigma}^\dagger a_{j\sigma} + a_{j\sigma}^\dagger a_{i\sigma}\big) + U\sum_in_{i\uparrow}n_{i\downarrow}.$$

Electrons hop between neighbouring sites with amplitude $t$ and pay energy $U$ for sharing a site. At half filling it interpolates between a metal ($U\ll t$) and a Mott insulator with antiferromagnetic correlations ($U\gg t$); in two dimensions it is believed to contain stripes and possibly $d$-wave superconductivity, and is one of the most-studied open problems in physics.

## 29.2 The Jordan–Wigner transformation

Map occupation $n_j$ to qubit $j$ ($\ket0$ empty, $\ket1$ occupied). The operator that empties a mode is $\sigma^- = \ketbra01 = \frac{X+iY}{2}$, and the fermionic sign is the parity of all modes before $j$, which is $Z_0Z_1\cdots Z_{j-1}$. So (Jordan and Wigner, 1928)

$$a_j = Z_0\otimes\cdots\otimes Z_{j-1}\otimes\frac{X_j+iY_j}{2}\otimes I\otimes\cdots\otimes I.$$

Products of these give simple qubit operators:

- $n_j = \frac{I - Z_j}{2}$;
- hopping between neighbours: $a_j^\dagger a_{j+1} + a_{j+1}^\dagger a_j = \frac12(X_jX_{j+1} + Y_jY_{j+1})$;
- hopping between distant modes: $\frac12(X_jZ_{j+1}\cdots Z_{k-1}X_k + Y_jZ_{j+1}\cdots Z_{k-1}Y_k)$, with a **Jordan–Wigner string** of $Z$s in between.

The strings make distant terms non-local: for $M$ modes, a single term can act on all $M$ qubits.

:::exercise Build Jordan–Wigner operators
Write `jw_annihilation(j, n)` returning the $2^n\times2^n$ matrix of $a_j$ (qubit 0 most significant, $\ket1$ = occupied). Check the anticommutation relations and the hopping identity.

```python starter
import numpy as np

def jw_annihilation(j, n):
    return np.zeros((2 ** n, 2 ** n))
```

```python solution
import numpy as np
from functools import reduce

def jw_annihilation(j, n):
    Z = np.diag([1.0, -1.0])
    sigma_minus = np.array([[0.0, 1.0], [0.0, 0.0]])        # |0><1|: empties an occupied mode
    return reduce(np.kron, [Z] * j + [sigma_minus] + [np.eye(2)] * (n - j - 1))
```

```python tests
import numpy as np
n = 4
a = [jw_annihilation(j, n) for j in range(n)]
ad = [m.conj().T for m in a]
ok = all(np.allclose(a[i] @ ad[j] + ad[j] @ a[i], np.eye(2 ** n) * (i == j)) and np.allclose(a[i] @ a[j] + a[j] @ a[i], 0)
         for i in range(n) for j in range(n))
check(ok, "canonical anticommutation relations")
X = np.array([[0, 1], [1, 0]]); Y = np.array([[0, -1j], [1j, 0]]); I = np.eye(2)
hop = ad[1] @ a[2] + ad[2] @ a[1]
check_close(hop, 0.5 * (np.kron(np.kron(np.kron(I, X), X), I) + np.kron(np.kron(np.kron(I, Y), Y), I)), "hopping = (XX + YY)/2 on neighbours")
check_close(ad[2] @ a[2], np.kron(np.kron(I, I), np.kron(np.diag([0, 1]), I)), "n_2 = |1><1| on qubit 2")
```

**Line by line.** $\sigma^-$ maps $\ket1\to\ket0$ and kills $\ket0$, so it empties an occupied orbital. The $Z$ string on qubits $0..j-1$ multiplies by $(-1)^{\sum_{k<j}n_k}$, exactly the fermionic sign, and makes operators on different modes **anti**commute even though Pauli operators on different qubits commute. For neighbours the strings cancel, leaving the local $XX + YY$ hopping.
:::

## 29.3 Other encodings: parity and Bravyi–Kitaev

Jordan–Wigner stores occupation numbers, so the *parities* needed for signs are non-local. The **parity encoding** stores $q_j = n_0\oplus\cdots\oplus n_j$, making parities local but occupations non-local. The **Bravyi–Kitaev** encoding (2002; Seeley, Richard and Love 2012) stores partial sums over a binary tree (a Fenwick tree), so both occupations and parities depend on $O(\log M)$ qubits, and every fermionic operator becomes a Pauli string of weight $O(\log M)$.

All three are **linear encodings** over GF(2): $\vec q = \beta\vec n$ for an invertible binary matrix $\beta$. Then $a_j$ is a product of: $X$ on the qubits that store $n_j$ (column $j$ of $\beta$), $Z$ on the qubits whose parity gives $\sum_{k<j}n_k$, and a projector built from the qubits whose parity gives $n_j$. The widget computes this for any of the three.

:::widget fermionmap
:::

Which encoding is best depends on the Hamiltonian. For nearest-neighbour hopping in one dimension, Jordan–Wigner is already local. For molecules, where every pair of orbitals interacts, Bravyi–Kitaev's logarithmic worst case helps. Newer constructions go further: **ternary-tree** encodings achieve the optimal average weight $\log_3(2M)$; **compact** and **superfast** encodings (Bravyi–Kitaev 2002; Derby and Klassen 2021) use extra qubits to make every term of a lattice model local, trading qubits for locality.

**Symmetry tapering.** Conserved quantities that are Pauli operators in the encoding, such as total particle-number parity and spin parity, can be fixed and their qubits removed (Bravyi, Gambetta, Mezzacapo and Temme 2017). This is how the 4-qubit $\mathrm H_2$ Hamiltonian becomes the 2-qubit one used in Module 26.

:::quiz multi
Which statements are true?
- [x] Under Jordan–Wigner, $n_j = (I - Z_j)/2$
- [x] Under Jordan–Wigner, hopping between modes 0 and 5 acts on 6 qubits
- [x] Bravyi–Kitaev operators have Pauli weight $O(\log M)$
- [ ] Encodings with lower Pauli weight always need fewer qubits
- [ ] The Jordan–Wigner $Z$ string can be dropped for neighbouring modes on a 2D lattice
> On a 2D lattice, Jordan–Wigner orders the sites along a snake path, so vertical neighbours are far apart in the ordering and still carry long strings. Local encodings for 2D lattices need extra qubits, as in the Verstraete–Cirac and compact encodings.
:::

## 29.4 Free fermions are easy

If $H = \sum_{pq}h_{pq}a_p^\dagger a_q$ has no two-body terms, the problem reduces to diagonalising the $M\times M$ matrix $h$: the ground state with $N$ electrons is the Slater determinant filling the $N$ lowest eigenvectors, with energy equal to the sum of the $N$ lowest eigenvalues. On a quantum computer, any Slater determinant is prepared with $O(M^2)$ **Givens rotations** (Wecker et al. 2015; Kivlichan et al. 2018), which are matchgate circuits. Circuits of nearest-neighbour matchgates are classically simulable in polynomial time (Valiant 2002; Terhal and DiVincenzo 2002), so a quantum advantage requires interactions: the $U$ term, or the two-body $h_{pqrs}$ terms.

:::exercise Free fermions versus the full Fock space
Write `free_fermion_energy(h, N)` returning the ground-state energy of $\sum_{pq}h_{pq}a_p^\dagger a_q$ with $N$ particles, from the single-particle spectrum. Then check it against exact diagonalisation of the Jordan–Wigner Hamiltonian in the $N$-particle sector.

```python starter
import numpy as np

def free_fermion_energy(h, N):
    return 0.0
```

```python solution
import numpy as np

def free_fermion_energy(h, N):
    return float(np.sort(np.linalg.eigvalsh(h))[:N].sum())
```

```python tests
import numpy as np
from functools import reduce
def ann(j, n):
    return reduce(np.kron, [np.diag([1.0, -1.0])] * j + [np.array([[0.0, 1.0], [0.0, 0.0]])] + [np.eye(2)] * (n - j - 1))
rng = np.random.default_rng(3)
M = 6
h = rng.normal(size=(M, M)); h = (h + h.T) / 2
a = [ann(j, M) for j in range(M)]
H = sum(h[p, q] * a[p].T @ a[q] for p in range(M) for q in range(M))
Nop = np.real(np.diag(sum(m.T @ m for m in a)))
for N in (1, 2, 3, 4):
    idx = np.flatnonzero(np.isclose(Nop, N))
    E = np.linalg.eigvalsh(H[np.ix_(idx, idx)])[0]
    check(abs(E - free_fermion_energy(h, N)) < 1e-9, f"N = {N}: sum of the {N} lowest orbital energies")
check(abs(free_fermion_energy(-np.diag(np.ones(9), 1) - np.diag(np.ones(9), -1), 5) - (-2 * sum(np.cos(np.pi * k / 11) for k in range(1, 6)))) < 1e-9, "open chain: E = -2 sum cos(pi k/(L+1))")
```

**Line by line.** For a quadratic Hamiltonian, the transformation $b_k = \sum_qU_{qk}^*a_q$ to the eigenbasis of $h$ gives $H = \sum_k\epsilon_kb_k^\dagger b_k$, whose $N$-particle ground state fills the lowest $\epsilon_k$. The test builds the $2^6$-dimensional Fock-space Hamiltonian with Jordan–Wigner, restricts it to each particle-number sector, and confirms that brute force and the $6\times6$ calculation agree. The last check is the open tight-binding chain, with single-particle energies $-2\cos\frac{\pi k}{L+1}$.
:::

## 29.5 Bosons

Bosonic modes (phonons, photons, vibrational modes of molecules) have unbounded occupation numbers. On qubits they are truncated at some maximum $n_{\max}$ and encoded in binary ($\log_2(n_{\max}+1)$ qubits per mode, with non-local operators) or in unary/one-hot form ($n_{\max}+1$ qubits, with simpler operators). Error from truncation must be controlled, for instance for electron–phonon models, where large phonon numbers can matter. Hardware with native oscillators (superconducting cavities, trapped-ion motional modes) can represent bosons directly.

## 29.6 The other way: first quantisation

Second quantisation asks for every orbital: "occupied or empty?" That needs **one qubit per orbital**, no matter how few electrons there are. With $N$ orbitals and $\eta$ electrons one can also ask every *electron*: "which orbital are you in?" That's **first quantisation**:

$$\text{qubits}\approx\eta\,\lceil\log_2N\rceil\qquad\text{instead of}\qquad N .$$

| System | $\eta$ | $N$ | Second quantisation | First quantisation |
|---|---|---|---|---|
| Molecule, small basis | 50 | 100 | 100 | 350 |
| Molecule, accurate basis | 50 | 10 000 | 10 000 | 700 |
| Material on a plane-wave grid | 200 | 1 000 000 | 1 000 000 | 4 000 |

For very fine bases, first quantisation wins by far. It's therefore the method of choice in recent proposals for simulating materials and reactions in plane waves.

**Where is the minus sign?** Not in the operators any more: they're now simple. It's in the **state**, which must be antisymmetric in all pairs of electrons. That has to be prepared at the beginning, by sorting registers in superposition (about $\eta\log\eta\log N$ gates). Afterwards every Hamiltonian that treats all electrons equally preserves it.

:::quiz single
Why does the evolution preserve the antisymmetry?
- [ ] It's corrected after every step
- [x] The Hamiltonian commutes with every exchange of two electrons
- [ ] The Jordan–Wigner strings take care of it
- [ ] It doesn't: antisymmetry is lost slowly
> If $[H, \text{SWAP}_{ij}] = 0$, an eigenstate of the exchange with value $-1$ remains one.
:::

:::exercise Count and antisymmetrise
Write `qubits(eta, N)`, returning the pair (second, first). Then `slater(orbitals, N)`: the normalised state of $\eta$ electrons in the given *different* orbitals (a list of integers), as a vector of length $N^\eta$, with a plus sign for the given order. If an orbital occurs twice, return the zero vector.
:::hint Hint
Sum over all permutations with their signs. The index of $\ket{o_1,o_2,\dots}$ is $o_1N^{\eta-1}+o_2N^{\eta-2}+\cdots$.
:::

```python starter
import numpy as np

def qubits(eta, N):
    return N, eta * N

def slater(orbitals, N):
    v = np.zeros(N ** len(orbitals))
    v[int("".join(map(str, orbitals)), N) if N > 1 else 0] = 1
    return v
```

```python solution
import math
import numpy as np
from itertools import permutations

def qubits(eta, N):
    return N, eta * math.ceil(math.log2(N))

def slater(orbitals, N):
    eta = len(orbitals)
    v = np.zeros(N ** eta)
    for perm in permutations(range(eta)):
        sign = 1
        for i in range(eta):
            for j in range(i):
                if perm[j] > perm[i]:
                    sign = -sign
        index = 0
        for k in perm:
            index = index * N + orbitals[k]
        v[index] += sign / math.sqrt(math.factorial(eta))
    return v
```

```python tests
import numpy as np
check(qubits(50, 10000) == (10000, 700) and qubits(200, 10 ** 6) == (10 ** 6, 4000), "the table")
s = slater([0, 2], 3)
check_close(s.reshape(3, 3), np.array([[0, 0, 1], [0, 0, 0], [-1, 0, 0]]) / np.sqrt(2), "two electrons in orbitals 0 and 2")
t = slater([3, 0, 1], 4).reshape(4, 4, 4)
check_close(np.linalg.norm(t), 1, "three electrons: normalised")
check_close(t, -t.transpose(1, 0, 2), "exchanging two electrons changes the sign")
check_close(slater([1, 1], 3), np.zeros(9), "Pauli: no two in the same orbital")
```

**Line by line.** The sign of a permutation is $-1$ to the number of inversions. If two orbitals are equal, each permutation has a partner with the opposite sign and the same index, so everything cancels: the exclusion principle comes out by itself. In second quantisation it's built into the operators.
:::

## This module on one page

- $a_p^\dagger$ creates, $a_p$ destroys, and they anticommute.
- Jordan–Wigner: occupied = 1, with a string of $Z$s for the sign.
- Bravyi–Kitaev: strings of length $\log N$ instead of $N$.
- Without interaction, fermions are easy to simulate classically.
- Bosons need a cut-off.

**Common mistakes**

| Mistake | Better |
|---|---|
| Forgetting the $Z$ string | then the operators commute instead of anticommuting |
| Different orders of orbitals in two programs | the signs change |
| "One qubit per electron" | per spin orbital |

## Challenge questions

**1.** Show that $\{a_i, a_j^\dagger\} = 0$ for $i < j$ under Jordan–Wigner, and explain the role of the $Z$ on qubit $i$ inside $a_j^\dagger$.

:::answer Answer
$a_i = Z_{<i}\,\sigma_i^-$ and $a_j^\dagger = Z_{<j}\,\sigma_j^+$. The string $Z_{<j}$ contains $Z_i$. On qubit $i$, $a_i$ contributes $\sigma_i^-$ and $a_j^\dagger$ contributes $Z_i$; on qubits $k < i$ both contribute $Z_k$ (which commute), and on qubit $j$ only $a_j^\dagger$ acts. Since $Z\sigma^- = -\sigma^-Z$, the two operators anticommute on qubit $i$ and commute elsewhere, so $a_ia_j^\dagger = -a_j^\dagger a_i$. Without the $Z$ on qubit $i$, they would commute, which is the behaviour of distinguishable spins, not fermions.
:::

**2.** For the Hubbard model at half filling and $U\gg t$, show by second-order perturbation theory that the low-energy physics is the Heisenberg antiferromagnet $J\sum\vec S_i\cdot\vec S_j$ with $J = 4t^2/U$.

:::answer Answer
At $U\gg t$ each site holds exactly one electron, and the only freedom is its spin. Hopping creates a doubly occupied site at energy cost $U$, then must hop back. For two neighbouring spins in the singlet state, the virtual process (hop over and back, in either direction) is allowed and lowers the energy by $2\cdot2t^2/U = 4t^2/U$ (two directions, and a matrix element $\sqrt2t$ squared for the singlet). For the triplet, Pauli exclusion forbids the doubly occupied intermediate state, so there is no energy shift. An interaction that lowers the singlet by $J$ relative to the triplet is $J(\vec S_i\cdot\vec S_j - \frac14)$, giving $J = 4t^2/U$. The project's double occupancy, which falls like $t^2/U^2$ at large $U$, is the signature of these virtual hops.
:::

**3.** Why can't a matchgate (free-fermion) circuit create the ground state of the Hubbard model at $U\ne0$, and what does this imply for quantum algorithms?

:::answer Answer
Free-fermion circuits map Slater determinants to Slater determinants (they are Gaussian unitaries), and the interacting ground state is a superposition of many determinants with correlations that no single determinant reproduces (its double occupancy, for example, is below the uncorrelated value of $\frac14$ at half filling). To reach it, circuits need non-Gaussian gates: for example, controlled-phase gates $e^{-iUn_{i\uparrow}n_{i\downarrow}\delta t}$ from the interaction term in a Trotter step (Module 19). These are what make interacting simulations hard classically and worth doing on a quantum computer.
:::

## Plan your project: the Fermi–Hubbard chain on 12 qubits

You will build the half-filled Hubbard chain with $L = 4$ and $L = 6$ sites (8 and 12 qubits) using Jordan–Wigner in sparse matrix form, solve it in its symmetry sector, follow the crossover from metal to Mott insulator, and compare the Pauli structure of three encodings.

**What to build.**

1. Sparse Jordan–Wigner annihilation operators with `scipy.sparse`, modes ordered $(i,\uparrow) = 2i$, $(i,\downarrow) = 2i+1$.
2. $H(U)$ for an open chain with $t = 1$ and $U\in\{0,2,4,8\}$.
3. The sector with $N = L$ electrons and $S_z = 0$ (read $N$ and $S_z$ off the diagonal of the number operators), its ground-state energy per site, and the average double occupancy $\langle n_{i\uparrow}n_{i\downarrow}\rangle$.
4. Checks: at $U = 0$, compare with the free-fermion energy; at large $U$, compare the double occupancy with its perturbative behaviour.
5. Encodings: a symbolic Pauli-algebra version of the general linear encoding, and for $L = 6$ the number of Pauli terms and their maximum and mean weights under Jordan–Wigner, parity and Bravyi–Kitaev.

**Plan before you code.** How large is the $N = 6$, $S_z = 0$ sector of 12 modes? Why does the ordering of spin-orbitals matter for Jordan–Wigner locality? What double occupancy do you expect at $U = 0$, and why?

**Milestones.** (1) Sparse operators and the sector. (2) Energies and double occupancy versus $U$. (3) Encoding statistics.

:::answer Full solution with line-by-line explanation
```python
import numpy as np, scipy.sparse as sp
from functools import reduce
from collections import defaultdict

I2 = sp.identity(2, format="csr"); Zs = sp.diags([1.0, -1.0]).tocsr()
sm = sp.csr_matrix(np.array([[0.0, 1.0], [0.0, 0.0]]))
def annihilation(j, n):
    return reduce(lambda A, B: sp.kron(A, B, format="csr"), [Zs] * j + [sm] + [I2] * (n - j - 1))

for L in (4, 6):
    n = 2 * L
    a = [annihilation(k, n) for k in range(n)]; ad = [m.T.tocsr() for m in a]
    num = [ad[k] @ a[k] for k in range(n)]
    occ = np.array([m.diagonal() for m in num])
    N = occ.sum(0); Sz = 0.5 * (occ[0::2].sum(0) - occ[1::2].sum(0))
    sector = np.flatnonzero((N == L) & (Sz == 0))
    hop = sum(ad[2 * i + s] @ a[2 * (i + 1) + s] + ad[2 * (i + 1) + s] @ a[2 * i + s] for i in range(L - 1) for s in (0, 1))
    D = [num[2 * i] @ num[2 * i + 1] for i in range(L)]
    h1 = -(np.diag(np.ones(L - 1), 1) + np.diag(np.ones(L - 1), -1))
    e_free = 2 * np.sort(np.linalg.eigvalsh(h1))[:L // 2].sum()        # L/2 electrons of each spin
    print(f"L = {L}: sector dimension {len(sector)} of {2 ** n}; free-fermion energy {e_free:.6f}")
    for U in (0, 2, 4, 8):
        H = (-hop + U * sum(D))[sector][:, sector].toarray()
        E, V = np.linalg.eigh(H); g = V[:, 0]
        d = np.mean([g @ Di[sector][:, sector].toarray() @ g for Di in D])
        print(f"   U = {U}: E0 = {E[0]:.6f}, E0/L = {E[0] / L:.4f}, double occupancy {d:.4f}"
              + (f"  (compare t^2/U^2 = {1 / U ** 2:.4f})" if U >= 4 else ""))


# ---------- Pauli structure of three encodings (symbolic) ----------
def beta(n, enc):
    B = np.zeros((n, n), np.uint8)
    for i in range(n):
        for k in range(n):
            B[i, k] = (i == k) if enc == "jw" else (k <= i) if enc == "parity" else ((i & (i + 1)) <= k <= i)
    return B

def solve_row(B, t):                                   # r with r @ B = t over GF(2)
    n = len(B); A = np.concatenate([B.T, np.array(t, np.uint8)[:, None]], 1); r = 0; piv = []
    for c in range(n):
        k = next((i for i in range(r, n) if A[i, c]), None)
        if k is None:
            continue
        A[[r, k]] = A[[k, r]]
        for i in range(n):
            if i != r and A[i, c]:
                A[i] ^= A[r]
        piv.append(c); r += 1
    sol = np.zeros(n, np.uint8)
    for i, c in enumerate(piv):
        sol[c] = A[i, n]
    return sol

def mul(A, B):                                         # operators: {(x, z): coeff} meaning coeff X^x Z^z
    out = defaultdict(complex)
    for (x1, z1), c1 in A.items():
        for (x2, z2), c2 in B.items():
            out[(tuple(np.bitwise_xor(x1, x2)), tuple(np.bitwise_xor(z1, z2)))] += (-1) ** int(np.dot(z1, x2) % 2) * c1 * c2
    return {k: v for k, v in out.items() if abs(v) > 1e-12}

def add(A, B, s=1):
    out = defaultdict(complex, A)
    for k, v in B.items():
        out[k] += s * v
    return {k: v for k, v in out.items() if abs(v) > 1e-12}

def dag(A):
    return {(x, z): np.conj(c) * (-1) ** int(np.dot(x, z) % 2) for (x, z), c in A.items()}

def annihilation_pauli(j, n, enc):
    B = beta(n, enc); zero = tuple([0] * n)
    P = tuple(solve_row(B, [1] * j + [0] * (n - j))); F = tuple(solve_row(B, [int(k == j) for k in range(n)]))
    return mul(mul({(tuple(B[:, j]), zero): 1}, {(zero, P): 1}), {(zero, zero): 0.5, (zero, F): -0.5})

L, n = 6, 12
for enc in ("jw", "parity", "bk"):
    a = [annihilation_pauli(j, n, enc) for j in range(n)]
    H = {}
    for i in range(L - 1):
        for s in (0, 1):
            p, q = 2 * i + s, 2 * (i + 1) + s
            H = add(H, add(mul(dag(a[p]), a[q]), mul(dag(a[q]), a[p])), -1)
    for i in range(L):
        H = add(H, mul(mul(dag(a[2 * i]), a[2 * i]), mul(dag(a[2 * i + 1]), a[2 * i + 1])), 4)
    w = [sum(1 for xb, zb in zip(x, z) if xb or zb) for x, z in H]
    print(f"{enc:7s}: {len(H)} Pauli terms, max weight {max(w)}, mean weight {np.mean(w):.2f}")
```

**Sparse operators.** Kronecker products of sparse $2\times2$ matrices give $4096\times4096$ sparse operators with one non-zero per row; dense matrices would need 128 MB each and make every product slow.

**The sector.** All number operators are diagonal, so $N$ and $S_z$ of every basis state are read off their diagonals. The half-filled $S_z = 0$ sector has $\binom63^2 = 400$ states for $L = 6$, and dense diagonalisation there is instantaneous.

**Results.** At $U = 0$ the energies match the free-fermion values ($-4.4721$ and $-6.9879$), and the double occupancy is exactly $\frac14$: each spin species fills half of each site independently. As $U$ grows, the energy rises towards zero and the double occupancy falls to about $0.03$ at $U = 8$, decaying roughly as $1/U^2$, the virtual hopping of the Heisenberg limit (Challenge question 2). The energy per site at $U = 4$, $-0.515$ for $L = 6$ with open ends, approaches the Bethe-ansatz value $-0.5737$ of the infinite chain as $L$ grows.

**Encodings.** All three give 39 Pauli terms. With the spin-interleaved ordering, Jordan–Wigner hopping terms span three qubits ($X Z X$ and $Y Z Y$), so JW has maximum weight 3; parity reaches 4 and Bravyi–Kitaev 7. For a 1D model with local hopping, Jordan–Wigner is already nearly optimal, and Bravyi–Kitaev's advantage appears only for long-range terms: for hopping between all pairs of 16 modes, JW's maximum weight is 16 while BK's is 7.
:::

## The research frontier

- **Fermionic quantum hardware and encodings**: fermionic quantum processors with atoms in optical tweezers simulate Hubbard physics natively, and low-weight encodings for 2D lattices are being tailored to hardware connectivity.
- **Hubbard model simulations**: digital simulations of Hubbard dynamics on superconducting processors, from spin–charge separation in 1D (Arute et al. 2020) to small 2D lattices, and analog cold-atom quantum gas microscopes, have measured magnetic polarons, stripes and pairing correlations.
- **Resource estimates**: fault-tolerant ground-state energy estimation for the 2D Hubbard model beyond classical reach needs hundreds of thousands to millions of physical qubits and hours of run time (Kivlichan et al. 2020; Campbell 2022).

**Read next.** Seeley, Richard and Love, "The Bravyi–Kitaev transformation for quantum computation of electronic structure", *J. Chem. Phys.* 137, 224109 (2012). Jiang, Kalev, Mruczkiewicz and Neven, "Optimal fermion-to-qubit mapping via ternary trees", *Quantum* 4, 276 (2020). Arovas, Berg, Kivelson and Raghu, "The Hubbard model", *Annu. Rev. Condens. Matter Phys.* 13, 239 (2022).

## Five books, one chapter

:::merge
all: Exchange signs are the difficulty, and an encoding moves them to a place where a circuit can deal with them.
survey | compares second and first quantisation, with costs for chemistry and for solids.
hidary | shows the way from molecule to qubits in outline.
nc | prepares the ground: what it means to simulate one quantum system with another.
differ: No introductory book does the translation in detail. For that, use this module with the review by McArdle and others, *Quantum computational chemistry* (Rev. Mod. Phys. 2020).
:::

**Further reading on this topic**

:::books
szabo | Chapters 1 and 2 | Modern Quantum Chemistry: Slater determinants and second quantisation
mcardle | the whole review | Encodings and algorithms for chemistry, free on arXiv
:::
