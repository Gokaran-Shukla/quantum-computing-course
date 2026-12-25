---
title: "Quantum Walks"
part: Part III · Quantum Algorithms
focus: ★★ Important
time: 8 h
summary: The quantum analogue of random walks and a universal model of quantum computation. Discrete-time walks (coin and shift) and their ballistic spreading; continuous-time walks e^{−iAt} and Bessel-function wavefronts; how to implement walks on cycles and hypercubes as circuits; spatial search by quantum walk (complete graph, hypercube, lattices and the dimension question); Szegedy walks, quadratic speed-ups of hitting times, Ambainis' element-distinctness algorithm and the MNRS framework; and an exponential algorithmic speed-up with a quantum walk on glued trees. Project - the glued-trees speed-up, reproduced on the full graph, verified with the column-space reduction and scaled to trillions of vertices.
tag: Random walks with interference: faster, stranger, and sometimes exponentially better.
first: 1,2,3
---

Random walks power classical algorithms: Markov chain Monte Carlo, PageRank, randomised SAT solvers, graph connectivity. Quantum walks replace probabilities with amplitudes. Interference makes them spread quadratically faster, find marked vertices quadratically faster, and on some carefully constructed graphs traverse exponentially faster than any classical algorithm. Quantum walks are also universal for quantum computation (Childs 2009), and they underlie many query-complexity results.

:::start
plain: A drunkard who tosses a coin before every step stays near the pub. A quantum walker takes all paths at once, and their interference carries him away much faster.
can: simulate a quantum walk
can: compare spreading and hitting times with a classical walk
can: name problems where walks help
words: random walk, quantum walk, adjacency matrix, graph, coin operator, hitting time, spatial search
:::

## 18.1 From random walks to quantum walks

A classical walker on a line moves left or right with probability ½ each step. After $t$ steps its position has variance $t$, so it spreads as $\sigma = \sqrt t$: **diffusive** spreading.

A naive quantum version, "move to $x\pm1$ in superposition", is not unitary on its own. The **discrete-time quantum walk** (Aharonov, Davidovich and Zagury 1993; Ambainis et al. 2001) adds a **coin**: a qubit whose state decides the direction. One step is

$$U = S\,(C\otimes I),\qquad S = \sum_x\big(\ketbra{\uparrow}{\uparrow}\otimes\ketbra{x-1}{x} + \ketbra{\downarrow}{\downarrow}\otimes\ketbra{x+1}{x}\big),$$

a coin rotation $C$ (here the Hadamard) followed by a conditional shift $S$. Paths interfere, and the walk spreads **ballistically**: $\sigma\approx0.54\,t$ for the Hadamard walk.

:::widget qwalk
:::

**What to notice.** The quantum distribution is far from Gaussian. It is nearly flat in the middle with two sharp peaks near $\pm t/\sqrt2$, and the walker is found much further away than in the classical walk. With initial coin $\ket\uparrow$, the walk is lopsided (the Hadamard coin treats $\ket\uparrow$ and $\ket\downarrow$ differently). The symmetric initial coin $(\ket\uparrow + i\ket\downarrow)/\sqrt2$ gives a symmetric distribution, because the real and imaginary parts evolve independently.

:::quiz multi
Which statements about the Hadamard walk on a line are true?
- [x] Its standard deviation grows linearly in $t$
- [x] It needs a coin space because a coinless "move left and right in superposition" step on the line isn't unitary
- [ ] Its distribution tends to a Gaussian, like the classical walk's
- [x] Measuring the walker's position after every step turns it into a classical random walk
- [ ] It is faster because it takes more steps per unit time
> Measuring every step destroys the coherence between paths: the walk then just samples left or right with probability ½, which is the classical walk. The quantum speed-up comes entirely from interference.
:::

## 18.2 Continuous-time quantum walks

The **continuous-time quantum walk** (Farhi and Gutmann 1998) is simpler still: no coin, just Schrödinger evolution with a graph's adjacency matrix $A$ (or Laplacian $L = A - D$) as the Hamiltonian,

$$\ket{\psi(t)} = e^{-i\gamma At}\ket{\psi(0)}.$$

On the infinite line, starting at 0, the amplitude at $x$ is $i^{-x}J_x(2t)$ (Bessel functions) for $\gamma = 1$, a wavefront moving at speed 2 with $\sigma = \sqrt2\,t$. Switch the widget to continuous time to see it.

The continuous-time walk is the natural language of physics: it is a tight-binding model (Module 31), and walks on graphs are a way to *design* Hamiltonians that solve problems. Implementing it on a quantum computer needs Hamiltonian simulation (Module 19).

```python
import numpy as np
from scipy.linalg import expm
from scipy.special import jv

n = 101; L = n // 2
A = np.diag(np.ones(n - 1), 1) + np.diag(np.ones(n - 1), -1)   # line of 101 sites
t = 15.0
psi = expm(-1j * A * t)[:, L]                                 # start at the centre
x = np.arange(n) - L
bessel = (1j) ** (-x) * jv(x, 2 * t)
print("max |psi - i^-x J_x(2t)| =", np.abs(psi - bessel).max())
p = np.abs(psi) ** 2
print(f"sigma = {np.sqrt((p * x**2).sum()):.3f}   sqrt(2) t = {np.sqrt(2) * t:.3f}")
print("probability beyond |x| = 2t:", p[np.abs(x) > 2 * t].sum().round(4))
```

The last line shows the "light cone": almost nothing travels faster than speed 2, a Lieb–Robinson bound in miniature.

## 18.3 Walks as circuits

On a cycle of $2^m$ sites the position is an $m$-qubit register, and the shift is a **controlled increment/decrement** modulo $2^m$. The increment adds 1 to a binary number: flip the lowest bit, and flip each higher bit if all lower bits were 1. The circuit therefore updates the **highest** bit first, while the lower bits still hold their old values: a multi-controlled $X$ on the top bit, then gates with fewer controls, and finally a plain $X$ on the lowest bit.

:::challenge Increment modulo 8
target: qasm:qreg q[3]; ccx q[1],q[2],q[0]; cx q[2],q[1]; x q[2];
gates: x,cx,ccx
max: 3
n: 3

Build the 3-qubit increment $\ket y\mapsto\ket{y+1 \bmod 8}$, where $q_0$ is the most significant bit. The checker compares the full unitary.

```qasm solution
ccx q[1],q[2],q[0];
cx q[2],q[1];
x q[2];
```
The top bit $q_0$ flips if both lower bits are 1 (a carry from below), so the Toffoli goes **first**, before the lower bits change. Then $q_1$ flips if $q_2$ is 1, and finally $q_2$ always flips. Checking $\ket{111}$: Toffoli gives $\ket{011}$, CX gives $\ket{001}$, X gives $\ket{000}$. That is $7+1 = 0$ modulo 8. For $m$ bits you need multi-controlled $X$ gates with up to $m-1$ controls.
:::

:::challenge One walk step's shift on a 4-cycle
target: qasm:qreg q[3]; x q[1]; cx q[2],q[1]; cx q[0],q[1]; x q[2];
gates: x,cx
max: 4
n: 3

Qubit $q_0$ is the coin; $q_1q_2$ is the position on a 4-cycle ($q_1$ the high bit). Build the conditional shift: coin $\ket1$ means increment, coin $\ket0$ means decrement, both modulo 4. No Toffolis are needed.

```qasm solution
x q[1];
cx q[2],q[1];
cx q[0],q[1];
x q[2];
```
In both directions the low bit $q_2$ flips. The high bit $q_1$ flips on an increment when $q_2 = 1$, and on a decrement when $q_2 = 0$. Both cases are summarised by "flip $q_1$ when $q_2 = c$", that is, $q_1 \mathrel{\oplus}= 1\oplus q_2\oplus c$, which is linear (an X and two CNOTs). Then flip $q_2$. Applying $H$ to the coin before this shift gives one Hadamard-walk step on the cycle.
:::

## 18.4 Spatial search by quantum walk

Put a marked vertex $w$ in a graph and walk with

$$H = -\gamma L - \ketbra ww\qquad(\text{Childs and Goldstone 2004}),$$

starting from the uniform superposition. For a suitable $\gamma$, the state rotates into $\ket w$ in time $O(\sqrt N)$ on some graphs: a walk version of Grover.

| Graph | $N$ | Search time | Success |
|---|---|---|---|
| Complete graph, $\gamma = 1/N$ | 1024 | $\frac\pi2\sqrt N\approx50$ | 1.00 |
| Hypercube, $\gamma\approx 1.2/n$ (best found) | 1024 | $\approx55\approx1.7\sqrt N$ | 0.81 |
| 2D torus $32\times32$, best $\gamma$ | 1024 | $\approx1800$ | 0.11 |

(computed in the exercise below). On the complete graph and the hypercube, search succeeds in $O(\sqrt N)$ with constant probability. In **dimension $d > 4$** the continuous-time walk does too; **at $d = 4$** it needs $O(\sqrt N\log^{3/2}N)$; and **below 4 dimensions** it gives no meaningful speed-up. The low-dimensional obstacle is the "speed of light": signals need $\Omega(N^{1/d})$ time to cross the lattice. With a coin (or spin), discrete-time walks search the 2D grid in $O(\sqrt N\log N)$ time (Ambainis, Kempe and Rivosh 2005), improved to $O(\sqrt{N\log N})$ by Tulsi (2008), and amplitude amplification brings the success probability up to a constant.

:::exercise Search on the complete graph
Implement `walk_search(A, w, gamma, times)` returning the probability of being at vertex `w` at each time in `times`, for $H = -\gamma L - \ketbra ww$ with $L = A - D$, starting from the uniform superposition. Use one eigendecomposition for all times.

```python starter
import numpy as np

def walk_search(A, w, gamma, times):
    return np.zeros(len(times))
```

```python solution
import numpy as np

def walk_search(A, w, gamma, times):
    N = A.shape[0]
    L = A - np.diag(A.sum(axis=1))
    H = -gamma * L
    H[w, w] -= 1
    E, V = np.linalg.eigh(H)
    c = V.T @ (np.ones(N) / np.sqrt(N))          # coefficients of the initial state
    amp = (V[w] * c) @ np.exp(-1j * np.outer(E, times))
    return np.abs(amp) ** 2
```

```python tests
import numpy as np
N = 256
A = np.ones((N, N)) - np.eye(N)
T = np.pi / 2 * np.sqrt(N)
p = walk_search(A, 7, 1 / N, np.array([0.0, T / 2, T]))
check_close(p[0], 1 / N, "starts at 1/N", tol=1e-9)
check(p[2] > 0.99, "complete graph: success at time (pi/2) sqrt(N)")
check(p[1] > 0.4 and p[1] < 0.6, "half way, about 1/2: sin^2 of a rotation")
q = walk_search(A, 7, 3 / N, np.linspace(0, 3 * T, 300))
check(q.max() < 0.3, "the wrong hopping rate gamma gives no search")
```

**Line by line.** $L = A - D$ is the graph Laplacian; $-\gamma L$ is the walk and $-\ketbra ww$ is the oracle Hamiltonian. One `eigh` gives $H = V\,\mathrm{diag}(E)\,V^T$, so $\braket{w}{e^{-iHt}|s} = \sum_kV_{wk}e^{-iE_kt}(V^T s)_k$, computed for all times at once with an outer product. On the complete graph with $\gamma = 1/N$, the uniform state and $\ket w$ are degenerate ground states of the two terms, and $H$ restricted to their span is exactly Farhi and Gutmann's analogue of Grover: the state rotates at frequency $1/\sqrt N$. The last test shows how sharply the method depends on $\gamma$: away from the critical value, the two energy levels don't mix and the walker never finds $w$.
:::

## 18.5 Szegedy walks and element distinctness

**Szegedy's walk** (2004) quantises any reversible Markov chain $P$: it acts on edge states $\ket x\ket y$ as a product of two reflections, and its eigenphases $\pm\theta$ relate to the chain's eigenvalues by $\cos\theta = \lambda$. A spectral gap $\delta$ of $P$ becomes a phase gap of about $\sqrt{2\delta}$. Consequences:

- **Hitting times**: if a classical walk finds a marked vertex in expected time $H_T$, a quantum walk detects one in $O(\sqrt{H_T})$ (Szegedy), and finds it under general conditions (Ambainis, Gilyén, Jeffery and Kokainis 2020).
- **MNRS framework** (Magniez, Nayak, Roland and Santha 2007): search with set-up cost $S$, update cost $U$ and checking cost $C$ costs $S + \frac{1}{\sqrt\epsilon}\big(\frac{1}{\sqrt\delta}U + C\big)$, where $\epsilon$ is the fraction of marked vertices.
- **Element distinctness** (Ambainis 2004): do $N$ numbers contain two equal ones? Walk on subsets of size $r = N^{2/3}$ of the indices (a Johnson graph), with a subset marked if it contains a colliding pair. Total query cost $O(N^{2/3})$, against $\Theta(N)$ classically and $O(N^{3/4})$ with Grover alone. $N^{2/3}$ is optimal (Aaronson and Shi 2004).
- **Triangle finding, subset sum, matrix product verification** and many more query problems.

:::quiz single
Element distinctness on $N$ items: which query counts are right for classical algorithms, Grover-based search over pairs with clever batching, and Ambainis' quantum walk?
- [ ] $N^2$, $N$, $\sqrt N$
- [x] $N$, $N^{3/4}$, $N^{2/3}$
- [ ] $N\log N$, $\sqrt N$, $N^{1/3}$
- [ ] $N$, $\sqrt N$, $\sqrt N$
> Classically you must essentially read every item: $\Theta(N)$ queries. Grover-based batching (Buhrman et al.) reaches $N^{3/4}$. Ambainis' walk reaches $N^{2/3}$, which matches the Aaronson–Shi lower bound, so it is optimal.
:::

## 18.6 An exponential speed-up: glued trees

Childs, Cleve, Deotto, Farhi, Gutmann and Spielman (2003) built a graph on which a quantum walk provably beats **every** classical algorithm exponentially. Take two binary trees of depth $n$, and glue their $2^n$ leaves together with a random cycle that alternates between the two trees. The task: starting from the **entrance** (the left root), with only a black box that tells you the neighbours of a vertex, find the **exit** (the right root).

**Classically**, any algorithm gets lost in the middle: from the inside, all vertices look alike, and there are exponentially many of them. Childs et al. prove that any classical algorithm making fewer than $2^{n/6}$ queries finds the exit with exponentially small probability.

**Quantumly**, start a continuous-time walk at the entrance. By symmetry, the walk stays in the span of the **column states** $\ket{\mathrm{col}_j}$ (uniform superposition over the vertices at distance $j$ from the entrance). In that basis the walk is a line of $2n+2$ sites with hopping $\sqrt2$ (and $2$ across the glued middle), and a wavepacket crosses it in time $O(n)$. Measuring then gives the exit with probability $1/\mathrm{poly}(n)$.

:::exercise The column-space reduction
For depth $n$, write `column_line(n)` returning the $(2n+2)\times(2n+2)$ column-space Hamiltonian (hoppings $\sqrt2$, except $2$ between columns $n$ and $n+1$), and `exit_probability(n, times)` returning $|\braket{\mathrm{col}_{2n+1}}{e^{-iHt}|\mathrm{col}_0}|^2$ for each time.

```python starter
import numpy as np

def column_line(n):
    return np.zeros((2 * n + 2, 2 * n + 2))

def exit_probability(n, times):
    return np.zeros(len(times))
```

```python solution
import numpy as np

def column_line(n):
    m = 2 * n + 2
    H = np.zeros((m, m))
    for j in range(m - 1):
        H[j, j + 1] = H[j + 1, j] = 2.0 if j == n else np.sqrt(2)
    return H

def exit_probability(n, times):
    E, V = np.linalg.eigh(column_line(n))
    amp = (V[-1] * V[0]) @ np.exp(-1j * np.outer(E, times))
    return np.abs(amp) ** 2
```

```python tests
import numpy as np
H = column_line(4)
check(H.shape == (10, 10) and np.isclose(H[4, 5], 2) and np.isclose(H[0, 1], np.sqrt(2)) and np.isclose(H[8, 9], np.sqrt(2)), "column Hamiltonian")
t = np.linspace(0, 40, 4000)
check(exit_probability(4, t).max() > 0.7, "depth 4: exit probability above 0.7")
check(exit_probability(40, np.linspace(0, 160, 4000)).max() > 0.25, "depth 40 (about 10^12 vertices): still above 0.25")
check(np.argmax(exit_probability(40, np.linspace(0, 160, 4000))) < 4000 * 40 / 160, "and it arrives within time 40 = n")
```

**Line by line.** A vertex in column $j\le n-1$ of the left tree has 2 children in column $j+1$. Column $j$ holds $2^j$ vertices, so the hopping between the normalised column states is $\frac{2^{j}\cdot 2}{\sqrt{2^j\,2^{j+1}}} = \sqrt2$. In the glued middle each left leaf has 2 neighbours among the $2^n$ right leaves: $\frac{2^n\cdot2}{\sqrt{2^n\,2^n}} = 2$. The right tree mirrors the left. With the line in hand, depth 40, a graph with about $4\times10^{12}$ vertices, is a $82\times82$ matrix, and the walker reaches the exit with probability about 0.28 in time about 30.
:::

## 18.7 Perfect state transfer: a wire without moving parts

A quantum walk can carry a state from one end of a chain of spins to the other with no gates on the way: prepare the first qubit, wait, collect at the last one. With *equal* couplings the wave spreads and arrives blurred. With the right couplings it arrives **perfectly** (Christandl, Datta, Ekert and Landahl, 2004):

$$J_k = \sqrt{k\,(N-k)}\,/\,2,\qquad k = 1,\dots,N-1,\qquad t = \pi .$$

**Why these numbers?** The tridiagonal matrix with these entries is familiar from another place: it's the operator $J_x$ of a spin of size $(N-1)/2$. Evolving for the time $\pi$ turns that spin upside down, from the highest state to the lowest. In our chain these are the first and the last site. A hard problem of engineering turns into a simple rotation.

```python
import numpy as np
from scipy.linalg import expm

def arrival(J, t):
    H = np.diag(J, 1) + np.diag(J, -1)
    return abs(expm(-1j * H * t)[-1, 0]) ** 2

for N in (3, 6, 12, 24):
    k = np.arange(1, N)
    best_equal = max(arrival(np.ones(N - 1), t) for t in np.linspace(0, N, 400))
    print(f"N = {N:2d}:  equal couplings, best arrival up to t=N: {best_equal:.3f}   engineered: {arrival(np.sqrt(k * (N - k)) / 2, np.pi):.6f}")
```

Such chains have been built with superconducting qubits, trapped ions and light in waveguides.

:::quiz single
What happens with the engineered chain at $t = 2\pi$?
- [ ] The state is lost
- [x] It's back at the first site
- [ ] It's in the middle
- [ ] It's still at the last site
> A rotation by $2\pi$ returns the big spin to its start (up to a phase). The chain is a perfect mirror that works periodically.
:::

:::exercise Design the couplings
Write `couplings(N)`, returning the $N-1$ couplings, and `fidelity_with_error(N, eps, seed)`: the arrival probability at $t = \pi$ if each coupling is multiplied by $1+\epsilon\,\xi_k$ with $\xi_k$ from `np.random.default_rng(seed).normal(size=N-1)`.

```python starter
import numpy as np
from scipy.linalg import expm

def couplings(N):
    return np.ones(N - 1)

def fidelity_with_error(N, eps, seed):
    return 1.0
```

```python solution
import numpy as np
from scipy.linalg import expm

def couplings(N):
    k = np.arange(1, N)
    return np.sqrt(k * (N - k)) / 2

def fidelity_with_error(N, eps, seed):
    J = couplings(N) * (1 + eps * np.random.default_rng(seed).normal(size=N - 1))
    H = np.diag(J, 1) + np.diag(J, -1)
    return abs(expm(-1j * H * np.pi)[-1, 0]) ** 2
```

```python tests
import numpy as np
check_close(couplings(2), [0.5], "two sites")
check_close([fidelity_with_error(N, 0, 0) for N in (2, 5, 10, 17)], [1] * 4, "perfect transfer without errors")
H = np.diag(couplings(6), 1) + np.diag(couplings(6), -1)
check_close(np.linalg.eigvalsh(H), [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5], "the spectrum of a spin 5/2")
f = np.mean([fidelity_with_error(10, 0.02, s) for s in range(30)])
check(0.98 < f < 1, "2 % random errors in the couplings cost less than 2 % on average")
```

**Line by line.** The eigenvalues are equally spaced, so at $t = \pi$ neighbouring eigenstates have opposite signs. Those with mirror symmetry and those without alternate as well, so the evolution acts as a reflection of the chain. That's the general condition for perfect transfer: mirror-symmetric couplings and a suitable spectrum.
:::

## This module on one page

- A classical walk spreads like $\sqrt t$, a quantum walk like $t$.
- Continuous walk: $e^{-iAt}$ with the adjacency matrix. Discrete walk: coin and shift.
- Grover's search is a walk on the complete graph.
- Element distinctness needs $N^{2/3}$ queries.
- On the glued trees the advantage is exponential.

**Common mistakes**

| Mistake | Better |
|---|---|
| "A quantum walk converges to a limit" | it's unitary: only time averages converge |
| Faster spreading means faster search | not on every graph |
| Forgetting the coin | without it a discrete walk on a line isn't unitary |

## Challenge questions

**1.** Why does the classical random walk on the glued trees get stuck, even though the trees are only $2n+1$ columns long?

:::answer Answer
Project the classical walk onto columns too. In the left tree, from column $j$ the walker moves away from the entrance with probability $\frac23$ (2 children out of 3 neighbours): it drifts *towards* the middle. In the right tree the situation reverses: from column $j > n$, 2 of the 3 neighbours point back towards the middle, so the walker drifts back into the glued region. The exit sits at the end of an uphill path against a drift of $\frac13$ per step, so the walker reaches it with probability about $2^{-n}$ per visit to the middle. The quantum walk instead sees a uniform line in column space (hopping $\sqrt2$ everywhere): no drift, just a travelling wave. Note that this only shows the *random walk* fails; Childs et al. prove the stronger result that every classical algorithm fails.
:::

**2.** Is the glued-trees speed-up useful for practical problems?

:::answer Answer
Not directly. It is an oracle separation for a contrived problem: the graph is given only through a neighbour oracle, and the graph's structure is chosen so that classical algorithms can't exploit it. Its importance is conceptual: it shows quantum walks can achieve exponential speed-ups by a mechanism unrelated to the Fourier transform. Real applications of quantum walks are mostly polynomial speed-ups (search, element distinctness, hitting times, Markov chain Monte Carlo mixing) and the walk view of Hamiltonian simulation (qubitization, Module 19, is a quantum walk).
:::

**3.** Show that a step of the discrete-time walk with coin $C$ on the cycle $\mathbb Z_N$ is diagonalised by the Fourier transform of the position, and find the dispersion relation for the Hadamard coin.

:::answer Answer
The shift commutes with translations, so in the momentum basis $\ket k = \frac{1}{\sqrt N}\sum_x e^{2\pi ikx/N}\ket x$ it acts as $\mathrm{diag}(e^{ip},e^{-ip})$ on the coin, with $p = 2\pi k/N$ (sign depending on convention). Each momentum gives a $2\times2$ unitary $U_p = \mathrm{diag}(e^{ip},e^{-ip})H$ with $\det U_p = -1$ and $\mathrm{tr}\,U_p = \sqrt2\,i\sin p$. Writing the eigenvalues as $e^{i\omega_p}$ and $-e^{-i\omega_p}$ (their product is $-1$), the trace condition gives the dispersion relation $\sin\omega_p = \frac{1}{\sqrt2}\sin p$. The group velocity $d\omega/dp$ has maximum magnitude $1/\sqrt2$, attained at $p = 0$, which is exactly where the two peaks of the Hadamard walk sit: at $x\approx\pm t/\sqrt2$.
:::

## Plan your project: an exponential speed-up on glued trees

You will reproduce the Childs et al. glued-trees experiment on the full graph, verify the column-space reduction numerically, compare with the classical random walk, and scale the quantum walk to graphs far beyond any explicit simulation.

**What to build.**

1. `glued_trees(n, rng)`: two depth-$n$ binary trees (heap indexing: the children of $v$ are $2v+1$ and $2v+2$), leaves glued by a random cycle alternating left and right leaves; entrance = vertex 0, exit = last vertex. Check the degrees: 2 at the roots, 3 everywhere else.
2. The continuous-time walk $e^{-iAt}$ from the entrance; record $P(\text{exit}, t)$.
3. Verify that the same curve comes from the $(2n+2)$-site column line.
4. Classical comparison: the random walk projected on columns, with the maximum probability of being at the exit over $10^4$ steps.
5. Scale: use the column line up to $n = 40$ and print the quantum and classical numbers.

**Plan before you code.** How many vertices does the graph have for depth $n$? Why does the random gluing matter (what would go wrong with a simple leaf-to-leaf identification, from the classical side)? Which part of the computation would be impossible for $n = 40$ without the reduction?

**Milestones.** (1) Graph with correct degrees. (2) Exit-probability curve. (3) Column-space agreement. (4) Scaling table.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from scipy.linalg import eigh


def glued_trees(n, rng):
    nt = 2 ** (n + 1) - 1                          # vertices in one tree
    N = 2 * nt
    A = np.zeros((N, N))
    for t in (0, nt):                              # the two trees
        for v in range(2 ** n - 1):                # internal vertices
            for c in (2 * v + 1, 2 * v + 2):
                A[t + v, t + c] = A[t + c, t + v] = 1
    L = list(range(2 ** n - 1, nt))                # left leaves
    R = [nt + v for v in L]                        # right leaves
    rng.shuffle(L); rng.shuffle(R)
    cycle = [x for pair in zip(L, R) for x in pair]   # L, R, L, R, ...
    for i in range(len(cycle)):
        a, b = cycle[i], cycle[(i + 1) % len(cycle)]
        A[a, b] = A[b, a] = 1
    perm = list(range(N)); perm[nt], perm[N - 1] = perm[N - 1], perm[nt]   # exit = last vertex
    return A[np.ix_(perm, perm)]


def column_line(n):
    m = 2 * n + 2; H = np.zeros((m, m))
    for j in range(m - 1):
        H[j, j + 1] = H[j + 1, j] = 2 if j == n else np.sqrt(2)
    return H


def walk_curve(H, start, end, ts):
    E, V = eigh(H)
    return np.abs((V[end] * V[start]) @ np.exp(-1j * np.outer(E, ts))) ** 2


def classical_exit(n, T):
    m = 2 * n + 2; P = np.zeros((m, m))            # P[to, from] on columns
    P[1, 0] = 1; P[m - 2, m - 1] = 1
    for j in range(1, n + 1):
        P[j - 1, j] = 1 / 3; P[j + 1, j] = 2 / 3
    for j in range(n + 1, m - 1):
        P[j + 1, j] = 1 / 3; P[j - 1, j] = 2 / 3
    p = np.zeros(m); p[0] = 1; best = 0
    for _ in range(T):
        p = P @ p; best = max(best, p[-1])
    return best


rng = np.random.default_rng(1)
for n in [3, 4, 5, 6]:
    A = glued_trees(n, rng)
    deg = A.sum(1)
    assert deg[0] == 2 and deg[-1] == 2 and np.all(deg[1:-1] == 3)
    ts = np.linspace(0, 4 * n, 200)
    full = walk_curve(A, 0, A.shape[0] - 1, ts)
    line = walk_curve(column_line(n), 0, 2 * n + 1, ts)
    print(f"n={n}, {A.shape[0]} vertices: quantum max P(exit) = {full.max():.3f} at t = {ts[full.argmax()]:.2f}; "
          f"column line agrees: {np.allclose(full, line, atol=1e-8)}; classical (10^4 steps): {classical_exit(n, 10_000):.1e}")

for n in [10, 20, 40]:
    ts = np.linspace(0, 4 * n, 2000)
    line = walk_curve(column_line(n), 0, 2 * n + 1, ts)
    print(f"n={n} (about {2 ** (n + 2):.1e} vertices): quantum {line.max():.3f} at t = {ts[line.argmax()]:.1f}; "
          f"classical (10^5 steps) {classical_exit(n, 100_000):.1e}")
```

**`glued_trees`.** Heap indexing makes the trees easy: vertex $v$'s children are $2v+1$ and $2v+2$, and the last $2^n$ indices are the leaves. Interleaving the shuffled left and right leaves into one cycle gives every leaf exactly two neighbours in the other tree, so all non-root vertices have degree 3. The final permutation just moves the right root to the last index. The graph has $2(2^{n+1}-1)$ vertices.

**Random gluing.** If the leaves were simply identified pairwise, a classical algorithm could exploit the regular structure (for instance, by recognising that the graph is two trees with known layout). The random cycle hides that structure: from inside the middle, the local neighbourhood looks the same everywhere.

**`walk_curve`.** As in the search exercise: one diagonalisation, then the amplitude for all times via an outer product.

**Results.**

| depth $n$ | vertices | quantum $\max P(\text{exit})$ | at time | classical max |
|---|---|---|---|---|
| 3 | 30 | 0.77 | 3.4 | $5\times10^{-2}$ |
| 6 | 254 | 0.65 | 5.7 | $5\times10^{-3}$ |
| 20 | $4\times10^{6}$ | 0.40 | 16 | $3\times10^{-7}$ |
| 40 | $4\times10^{12}$ | 0.28 | 30 | $3\times10^{-13}$ |

The full graph agrees with the column line to $10^{-8}$, confirming the symmetry argument. The quantum walk reaches the exit in time growing linearly with $n$, with a probability that decays only polynomially (the wavepacket spreads as it travels). The classical walk's probability halves with every extra level. For $n = 40$ the explicit graph would need a $4\times10^{12}$-dimensional state vector; only the reduction makes it tractable, and a quantum computer would need just about $2n$ qubits to label the vertices plus the oracle's workspace.
:::

## The research frontier

- **Quantum walks and Markov chain Monte Carlo**: quadratic speed-ups for mixing (preparing a chain's stationary distribution) are known for some chains and conjectured in general; quantum walks also speed up simulated annealing (Somma, Boixo, Barnum and Knill 2008).
- **Exponential speed-ups beyond glued trees**: Balasubramanian, Li and Harrow (2023) extend exponential quantum-walk speed-ups to a broad family of random hierarchical graphs. Whether a quantum algorithm can also output the *path* from entrance to exit in glued trees efficiently is a long-standing open question.
- **Analog quantum walks** run natively on photonic chips (boson sampling grew from these experiments) and on cold atoms.

**Read next.** Childs, Cleve, Deotto, Farhi, Gutmann and Spielman, "Exponential algorithmic speedup by a quantum walk", STOC 2003. Childs and Goldstone, "Spatial search by quantum walk", *PRA* 70, 022314 (2004). Ambainis, "Quantum walk algorithm for element distinctness", FOCS 2004. Venegas-Andraca, "Quantum walks: a comprehensive review", *Quantum Inf. Process.* 11 (2012).

## Five books, one chapter

:::merge
all: Interference changes how a walker spreads, and walks are a language for designing algorithms.
hidary | shows a walk as a small program among the quantum methods.
gentle | mentions walks among the further algorithms in the last chapter.
nc | (2000) appeared before most of this theory, but its Hamiltonian view of the search algorithm already is a continuous walk on a complete graph.
wong | leaves the topic for further reading, although he does research in exactly this field.
differ: This module goes further than any of the five. For more, use the review by Venegas-Andraca or the lecture notes of Andrew Childs.
:::

**Further reading on this topic**

:::books
childs | Part on quantum walk | Lecture notes on quantum algorithms, free
portugal | the whole book | Quantum walks and search algorithms
:::
