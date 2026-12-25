---
title: "Quantum Machine Learning"
part: Part V · Near-Term and Hybrid Algorithms
focus: ★★ Important
time: 8 h
summary: What quantum computers can and cannot add to learning. The four settings of QML (classical or quantum data, classical or quantum processing); the data-loading bottleneck and dequantisation; encodings and feature maps; parametrised quantum models as Fourier series and the role of data re-uploading; quantum kernels, bandwidth and exponential kernel concentration; trainability; provable advantages for learning from quantum data and from quantum experiments; quantum convolutional networks and generative Born machines; and an honest scorecard. Project - a quantum-kernel support vector machine on two benchmark datasets, compared with classical kernels, with bandwidth tuning and a demonstration of kernel concentration.
tag: What happens when learning machines and quantum machines meet: promise, proofs and myths.
first: 1,2,3,5
---

Machine learning and quantum computing are both built on linear algebra in high-dimensional spaces, so combining them was an obvious idea, and quantum machine learning (QML) became one of the most active fields in quantum computing. It has also been one of the most over-promised. This module gives you the tools and the theory, and the evidence on where an advantage is plausible, so you can judge claims for yourself.

:::start
plain: Machine learning finds patterns in examples. Could a quantum computer find patterns that others can't? For ordinary data such as pictures, there's no good evidence so far. For data that come from quantum experiments, there are proofs.
can: encode data in a circuit
can: build a quantum kernel
can: ask the right questions about claimed advantages
words: machine learning, feature map, quantum kernel, quantum neural network, overfitting, dequantisation, amplitude encoding, generalisation
:::

## 28.1 Four settings

| Data | Processing | Examples |
|---|---|---|
| classical | classical | ordinary ML; also ML *for* quantum (decoders, calibration, Module 24) |
| classical | quantum | quantum kernels and neural networks on images, finance, … |
| quantum | quantum | learning from the outputs of quantum sensors, simulators or experiments |
| quantum | classical | classical shadows, neural-network quantum states, tomography |

**The data-loading bottleneck.** Algorithms such as HHL-based regression or quantum recommendation systems assume the data is available as quantum states, $\ket x = \frac{1}{\norm x}\sum_ix_i\ket i$. Loading $N$ arbitrary numbers takes $\Omega(N)$ time, or a QRAM whose physical realisation is an open problem. And when classical algorithms get the same "sampling access" the quantum algorithm assumes, Tang's **dequantisation** results (2019 onwards) show that many claimed exponential speed-ups for low-rank linear algebra disappear (Module 20). Exponential advantages for classical data therefore need very particular structure.

## 28.2 Encoding data in circuits

- **Basis encoding**: bitstrings as computational basis states.
- **Angle encoding**: feature $x_i$ sets a rotation angle, $R_y(x_i)$ on qubit $i$.
- **Amplitude encoding**: $2^n$ features in the amplitudes of $n$ qubits, generally expensive to prepare.
- **Feature maps** $\ket{\phi(x)} = U(x)\ket0$ with entangling, data-dependent gates, such as the "ZZ feature map" of Havlíček et al. (*Nature* 567, 209, 2019).

**Models are Fourier series.** For a model $f_\theta(x) = \bra0U^\dagger(x,\theta)\,M\,U(x,\theta)\ket0$ in which $x$ enters through gates $e^{-ixG/2}$, the output is a trigonometric polynomial in $x$ whose frequencies are differences of eigenvalues of the encoding generators (Schuld, Sweke and Meyer, *PRA* 103, 032430, 2021). Encoding $x$ once with a Pauli rotation gives only frequency 1; **data re-uploading** (Pérez-Salinas et al., *Quantum* 4, 226, 2020), encoding it $L$ times, gives frequencies up to $L$. The encoding decides *which* functions a model can represent; the trainable gates only choose the coefficients.

:::widget reupload
:::

:::exercise The frequency spectrum of a re-uploading model
Implement `model(x, params)` for one qubit: `params` has shape `(L+1, 3)`; apply $W_0$, then for $l = 1..L$: $R_x(x)$ followed by $W_l$, where $W = R_z(c)R_y(b)R_z(a)$ for a row $(a,b,c)$. Return $\expval Z$. Then write `max_frequency(params, tol=1e-9)` returning the highest $k$ with a non-zero Fourier coefficient, computed with an FFT of the model sampled on a grid.

```python starter
import numpy as np

def model(x, params):
    return 0.0

def max_frequency(params, tol=1e-9):
    return 0
```

```python solution
import numpy as np
from qc import Rx, Ry, Rz

def model(x, params):
    W = lambda a, b, c: Rz(c) @ Ry(b) @ Rz(a)
    psi = W(*params[0]) @ np.array([1, 0], dtype=complex)
    for row in params[1:]:
        psi = W(*row) @ (Rx(x) @ psi)
    return float(abs(psi[0]) ** 2 - abs(psi[1]) ** 2)

def max_frequency(params, tol=1e-9):
    M = 64
    xs = 2 * np.pi * np.arange(M) / M
    coeffs = np.abs(np.fft.rfft([model(x, params) for x in xs])) / M
    nonzero = np.flatnonzero(coeffs > tol)
    return int(nonzero.max()) if len(nonzero) else 0
```

```python tests
import numpy as np
rng = np.random.default_rng(0)
for L in (1, 2, 3, 5):
    p = rng.uniform(0, 2 * np.pi, (L + 1, 3))
    check(max_frequency(p) == L, f"L = {L} encodings give frequencies up to exactly {L}")
p = rng.uniform(0, 2 * np.pi, (3, 3))
check(abs(model(0.3, p) - model(0.3 + 2 * np.pi, p)) < 1e-12, "the model is 2 pi periodic")
check(all(-1 - 1e-12 <= model(x, p) <= 1 + 1e-12 for x in np.linspace(0, 6, 20)), "outputs are expectation values in [-1, 1]")
```

**Line by line.** `Rx(x)` is $e^{-ixX/2}$, whose generator has eigenvalues $\pm\frac12$. Each use of it multiplies the amplitudes by terms $e^{\pm ix/2}$; an expectation value multiplies the amplitudes by their conjugates, so after $L$ encodings the frequencies are integers from $-L$ to $L$. The FFT of 64 equally spaced samples recovers the coefficients exactly (64 is far above the Nyquist limit for $L\le5$). Random parameters generically make the top coefficient non-zero, so the maximum frequency is exactly $L$.
:::

## 28.3 Quantum neural networks

A **variational quantum classifier** encodes $x$, applies trainable layers, measures an observable, and trains $\theta$ by minimising a loss with parameter-shift gradients (Module 26). It inherits VQE's problems: barren plateaus for deep, unstructured circuits and global losses; shot noise in every gradient; and local minima. **Quantum convolutional neural networks** (Cong, Choi and Lukin, *Nature Physics* 15, 1273, 2019) use local, translation-invariant layers with pooling by measurement; they avoid barren plateaus and classify quantum phases of matter from few parameters, although their lack of barren plateaus also makes many of them classically simulable (Bermejo et al. 2024).

## 28.4 Quantum kernels

A feature map defines a **kernel** $k(x,x') = |\braket{\phi(x)}{\phi(x')}|^2$, estimated by running $U^\dagger(x')U(x)$ and measuring the probability of $\ket{0\cdots0}$. A classical support vector machine then uses this kernel matrix. The appeal: training a kernel method is a convex problem with no barren plateaus in the optimisation itself, and the feature space is exponentially large.

**But:**

- **Exponential concentration** (Thanasilp, Wang, Cerezo and Holmes, *Nature Communications* 15, 5200, 2024): for expressive embeddings on many qubits, $k(x,x')$ concentrates exponentially around a fixed value for $x\ne x'$, so a polynomial number of shots can't resolve the kernel and the model learns nothing. For product angle encodings with random inputs, $\mathbb E[k] = 2^{-n}$.
- **Bandwidth**: scaling the inputs down (a smaller "bandwidth") reduces concentration and often improves accuracy dramatically, but then the kernel approaches classical, easily simulable kernels (Shaydulin and Wild 2022; Canatar et al. 2023).
- **Advantage needs structure**: Liu, Arunachalam and Temme (*Nature Physics* 17, 1013, 2021) constructed a learning problem based on the discrete logarithm where a quantum kernel provably outperforms every classical learner, assuming discrete log is classically hard. No such guarantee is known for natural datasets.

:::exercise Kernel concentration
For the product angle encoding $\ket{\phi(x)} = \bigotimes_iR_y(x_i)\ket0$, show that $k(x,x') = \prod_i\cos^2\frac{x_i-x_i'}{2}$ and write `kernel(x, xp)` using that formula and `kernel_stats(n, samples, rng)` returning the mean and variance of $k$ over random $x, x'\in[0,2\pi)^n$.

```python starter
import numpy as np

def kernel(x, xp):
    return 1.0

def kernel_stats(n, samples, rng):
    return 1.0, 0.0
```

```python solution
import numpy as np

def kernel(x, xp):
    return float(np.prod(np.cos((np.asarray(x) - np.asarray(xp)) / 2) ** 2))

def kernel_stats(n, samples, rng):
    x = rng.uniform(0, 2 * np.pi, (samples, n))
    xp = rng.uniform(0, 2 * np.pi, (samples, n))
    k = np.prod(np.cos((x - xp) / 2) ** 2, axis=1)
    return float(k.mean()), float(k.var())
```

```python tests
import numpy as np
from qc import Ry
from functools import reduce
x, xp = np.array([0.3, 1.2, 2.0]), np.array([1.1, -0.4, 2.5])
phi = lambda v: reduce(np.kron, [Ry(t) @ np.array([1, 0]) for t in v])
check(abs(kernel(x, xp) - abs(phi(x).conj() @ phi(xp)) ** 2) < 1e-12, "formula matches the state overlap")
check(kernel(x, x) == 1.0, "k(x, x) = 1")
rng = np.random.default_rng(0)
means = [kernel_stats(n, 20000, rng)[0] for n in (1, 2, 4, 8)]
check(all(abs(m - 0.5 ** n) < 0.1 * 0.5 ** n for m, n in zip(means, (1, 2, 4, 8))), "E[k] = 2^-n")
check(kernel_stats(16, 20000, rng)[1] < 1e-6, "16 qubits: the kernel is essentially constant")
```

**Line by line.** $R_y(x)\ket0 = \cos\frac x2\ket0 + \sin\frac x2\ket1$, so the single-qubit overlap is $\cos\frac x2\cos\frac{x'}2 + \sin\frac x2\sin\frac{x'}2 = \cos\frac{x-x'}{2}$, and product states multiply. With uniformly random angle differences, $\mathbb E[\cos^2\frac\Delta2] = \frac12$ per qubit, so $\mathbb E[k] = 2^{-n}$ and the variance shrinks even faster. To tell two kernel values apart you'd need about $1/\mathrm{Var}$ shots: exponentially many.
:::

## 28.5 Where advantages are real: quantum data

When the data itself is quantum, advantages can be provable and large:

- **Learning from experiments**: with a quantum memory that stores copies of a state and processes them jointly, some properties can be learned with exponentially fewer experiments than any protocol that measures copies one at a time (Huang et al., *Science* 376, 1182, 2022), demonstrated on Google's Sycamore processor.
- **Predicting ground-state properties**: classical ML trained on data from quantum experiments can provably predict properties of ground states across a phase, with sample complexity far below what direct simulation would need (Huang et al., *Science* 377, eabk3333, 2022), an example of classical ML benefiting from quantum data.
- **Quantum sensing and metrology** pipelines, where the signal is already in quantum form, are natural applications.

**Generative models.** A circuit's output distribution is a **quantum circuit Born machine**; sampling from some circuit families is classically hard (Module 33), which suggests generative models with distributions that classical models can't produce. Training them faces the same trainability issues as other variational models.

:::quiz multi
Which claims are well supported?
- [x] Loading $N$ arbitrary classical numbers into amplitudes generally costs time at least proportional to $N$
- [x] A re-uploading model with $L$ Pauli-rotation encodings of $x$ has Fourier frequencies at most $L$
- [x] Quantum kernels with expressive embeddings on many qubits can concentrate exponentially
- [ ] Quantum neural networks have been shown to outperform classical deep learning on standard image benchmarks
- [x] Exponential learning advantages have been proven for some tasks involving quantum data and quantum memory
> As of 2026, no quantum model has beaten strong classical baselines on standard classical datasets at a meaningful scale, and several early claims were matched by classical methods. The strongest theoretical and experimental results involve quantum data.
:::

## 28.6 The price of loading data

Many algorithms begin with the words "given the state $\sum_ix_i\ket i$". Who prepares it?

A vector of $N = 2^n$ numbers fits into the amplitudes of only $n$ qubits. But to *put* it there takes, for general data, about $N$ gates. A counting argument shows that it can't be better: the state has $N$ free parameters, and each gate brings in only a constant number of them.

**How it's done: a tree of rotations.** The first qubit decides between the left and the right half of the vector: its angle is given by the ratio of the norms of the two halves. Then each half is split again, with a rotation controlled by the first qubit, and so on. That's $N-1$ angles in all:

$$\theta_{\text{node}} = 2\arctan\frac{\|\text{right half}\|}{\|\text{left half}\|}.$$

```python
import numpy as np
from qc import Circuit, show

x = np.array([1, 2, 3, 4.0]); x /= np.linalg.norm(x)
norm = np.linalg.norm
a = 2 * np.arctan2(norm(x[2:]), norm(x[:2]))                 # first qubit
b0, b1 = 2 * np.arctan2(x[1], x[0]), 2 * np.arctan2(x[3], x[2])
c = Circuit(2).ry(a, 0).x(0).cry(b0, 0, 1).x(0).cry(b1, 0, 1)
print(show(c.state()))
print("wanted:", np.round(x, 3))
```

**What follows?** If your data has $N$ entries and loading takes $N$ steps, an algorithm that then runs in $\log N$ steps has won nothing: a classical computer reads the data in the same time. Ways out: data that a short formula produces, special hardware memory (QRAM), whose own cost must be counted, or data that's **already quantum**.

When fast loading is possible, look out for **dequantisation**: classical algorithms with a similar kind of sampling access are often almost as fast (Ewin Tang, 2018).

:::quiz single
An algorithm needs $\log N$ steps once the data are loaded. Loading takes $N$ steps for each run, and 1000 runs are necessary. What does a run on $N$ data cost altogether?
- [ ] $\log N$
- [ ] $N$
- [x] About $1000\,N$
- [ ] $N + 1000\log N$
> A state can't be copied and is used up by the measurement, so you load it again for each run.
:::

:::exercise The angles of the tree
Write `tree_angles(x)` for a real, non-negative vector of length $2^n$: a list of $n$ arrays. Array $k$ has $2^k$ angles, one for each block at level $k$, from left to right. (For a block whose norm is zero use the angle 0.) The tests rebuild the vector from your angles.

```python starter
import numpy as np

def tree_angles(x):
    n = int(np.log2(len(x)))
    return [np.full(2 ** k, np.pi / 2) for k in range(n)]
```

```python solution
import numpy as np

def tree_angles(x):
    x = np.asarray(x, dtype=float)
    n = int(np.log2(len(x)))
    levels = []
    for k in range(n):
        halves = np.linalg.norm(x.reshape(2 ** k, 2, -1), axis=2)
        levels.append(2 * np.arctan2(halves[:, 1], halves[:, 0]))
    return levels
```

```python tests
import numpy as np
def rebuild(levels):
    v = np.ones(1)
    for th in levels:
        v = np.stack([v * np.cos(th / 2), v * np.sin(th / 2)], axis=1).reshape(-1)
    return v
for x in ([3, 4], [1, 2, 3, 4], [0, 0, 1, 1], np.random.default_rng(1).random(32)):
    x = np.array(x, dtype=float)
    check_close(rebuild(tree_angles(x)), x / np.linalg.norm(x), f"a vector of length {len(x)}")
check(sum(len(t) for t in tree_angles(np.ones(64))) == 63, "N - 1 angles")
```

**Line by line.** The reshape makes $2^k$ blocks with two halves each, and the norm over the last axis gives both lengths. `arctan2` handles a zero in the denominator, and gives 0 for an empty block. Each level then distributes the amplitude of its parent by $\cos$ and $\sin$.
:::

## This module on one page

- First ask: is the data classical or quantum?
- Encoding decides what a model can express.
- A quantum kernel is an overlap of data states. It can concentrate and become useless.
- Quantum neural networks have the training problems of Module 26.
- Proven advantages concern quantum data or constructed problems.

**Common mistakes**

| Mistake | Better |
|---|---|
| "Exponentially large space, so better" | large spaces also overfit, or concentrate |
| Testing on tiny data sets without a baseline | tune the classical model with equal effort |
| Ignoring the cost of loading | count it |

## Challenge questions

**1.** Show that the quantum kernel $k(x,x') = |\braket{\phi(x)}{\phi(x')}|^2$ is positive semidefinite, so it is a valid kernel for support vector machines.

:::answer Answer
$k(x,x') = \braket{\phi(x)}{\phi(x')}\braket{\phi(x')}{\phi(x)} = \Tr(\rho(x)\rho(x'))$ with $\rho(x) = \ketbra{\phi(x)}{\phi(x)}$: an inner product of the vectors $\rho(x)$ in the space of matrices with the Hilbert–Schmidt inner product. For any points and real coefficients $c_i$, $\sum_{ij}c_ic_jk(x_i,x_j) = \Tr\big[(\sum_ic_i\rho(x_i))^2\big] = \norm{\sum_ic_i\rho(x_i)}_F^2\ge0$. So the Gram matrix is positive semidefinite, and the feature space is the space of density matrices.
:::

**2.** A paper reports a quantum classifier with 99 % accuracy on a dataset of 8×8 images using 6 qubits. What questions would you ask before believing it shows a quantum advantage?

:::answer Answer
Was it compared with well-tuned classical baselines (a small neural network or an RBF SVM gets near 99 % on such images)? How was the image reduced to 6 qubits, and does the classical pre-processing (such as PCA) do most of the work? Is the quantum model classically simulable at this size (it is: 6 qubits) and at any size the method could scale to? Were the results from hardware or simulation, and with how many shots? Does the advantage survive when the classical model has a comparable number of parameters and the same pre-processing? Without positive answers, the result shows that the quantum model works, not that it is better.
:::

**3.** Explain why a variational model whose gradients provably don't vanish might be classically simulable.

:::answer Answer
Gradients avoid exponential concentration when the model's dynamics stay in a small, structured part of the exponentially large operator space, for instance when the ansatz generates a polynomial-dimensional Lie algebra, or when the measured observable stays local through a shallow circuit. The same structure means that the relevant expectation values evolve in a polynomially sized space, which classical algorithms can track (for example with Pauli propagation or Lie-algebraic simulation). Cerezo et al. (2023–2025) argued that for most known barren-plateau-free architectures one can, after a quantum data-collection phase at most, simulate the model classically. Trainability and quantum advantage are therefore in tension, and genuine advantages need models whose structure is both trainable and classically hard.
:::

## Plan your project: a quantum-kernel classifier, honestly benchmarked

You will build a quantum kernel from the ZZ feature map on two qubits, train support vector machines on two standard datasets, and compare them with classical kernels, then study bandwidth and concentration.

**What to build.**

1. Datasets: `make_moons(200, noise=0.15)` and `make_circles(200, noise=0.08, factor=0.5)` from scikit-learn, rescaled to $[0,\pi]^2$ and split 70/30.
2. The ZZ feature map on 2 qubits with `reps` repetitions: $H^{\otimes2}$, phases $e^{2ix_0}$ on qubit 0 and $e^{2ix_1}$ on qubit 1 (as $P(2x_i)$ gates), and the two-qubit phase $e^{2i(\pi-x_0)(\pi-x_1)}$ on odd parity (CNOT–$P$–CNOT), as a 4-component state vector.
3. Kernel matrices $K_{ij} = |\braket{\phi(x_i)}{\phi(x_j)}|^2$ and `SVC(kernel="precomputed")`.
4. Test accuracies for: the quantum kernel with `reps` = 1, 2; the quantum kernel with input scaling $c\in\{1, 0.5, 0.25, 0.1\}$ (bandwidth); a classical RBF kernel; a linear kernel.
5. Concentration: the mean and variance of the product-angle kernel for $n = 2,4,8,16,32$ random features.

**Plan before you code.** What does the kernel matrix look like when the bandwidth is too large or too small? Is a 2-qubit kernel classically hard to compute? What would you need to show to claim an advantage?

**Milestones.** (1) Feature map and kernel. (2) Accuracies. (3) Bandwidth scan. (4) Concentration.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from sklearn.datasets import make_moons, make_circles
from sklearn.model_selection import train_test_split
from sklearn.svm import SVC

H2 = np.kron(*[np.array([[1, 1], [1, -1]]) / np.sqrt(2)] * 2)


def zz_feature_state(x, reps=2, c=1.0):
    x = c * np.asarray(x, dtype=float)
    psi = np.zeros(4, complex); psi[0] = 1
    phase_single = np.array([0, 2 * x[1], 2 * x[0], 2 * x[0] + 2 * x[1]])   # P(2x0) on q0, P(2x1) on q1
    phi = 2 * (np.pi - x[0]) * (np.pi - x[1])
    phase_pair = np.array([0, phi, phi, 0])                                  # CNOT-P(phi)-CNOT: odd parity
    for _ in range(reps):
        psi = np.exp(1j * (phase_single + phase_pair)) * (H2 @ psi)
    return psi


def kernel_matrix(A, B, **kw):
    SA = np.array([zz_feature_state(a, **kw) for a in A])
    SB = np.array([zz_feature_state(b, **kw) for b in B])
    return np.abs(SA.conj() @ SB.T) ** 2


datasets = {"moons": make_moons(200, noise=0.15, random_state=0),
            "circles": make_circles(200, noise=0.08, factor=0.5, random_state=0)}
for name, (X, y) in datasets.items():
    X = (X - X.min(0)) / (X.max(0) - X.min(0)) * np.pi
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=1)
    print(f"--- {name} ---")
    for reps in (1, 2):
        svm = SVC(kernel="precomputed", C=1).fit(kernel_matrix(Xtr, Xtr, reps=reps), ytr)
        print(f"quantum ZZ kernel, reps = {reps}: test accuracy {svm.score(kernel_matrix(Xte, Xtr, reps=reps), yte):.3f}")
    for c in (1.0, 0.5, 0.25, 0.1):
        svm = SVC(kernel="precomputed", C=1).fit(kernel_matrix(Xtr, Xtr, c=c), ytr)
        print(f"quantum ZZ kernel, reps = 2, bandwidth c = {c}: {svm.score(kernel_matrix(Xte, Xtr, c=c), yte):.3f}")
    print(f"classical RBF kernel: {SVC(kernel='rbf', gamma='scale').fit(Xtr, ytr).score(Xte, yte):.3f}")
    print(f"linear kernel:        {SVC(kernel='linear').fit(Xtr, ytr).score(Xte, yte):.3f}")

rng = np.random.default_rng(0)
print("\n n   mean k      variance of k  (product angle encoding, random inputs)")
for n in (2, 4, 8, 16, 32):
    x, xp = rng.uniform(0, 2 * np.pi, (2, 4000, n))
    k = np.prod(np.cos((x - xp) / 2) ** 2, axis=1)
    print(f"{n:2d}  {k.mean():.2e}   {k.var():.2e}")
```

**Feature map.** Writing the circuit as diagonal phases between Hadamard layers makes it a few lines. With qubit 0 as the most significant bit, basis state index $2b_0 + b_1$; $P(2x_0)$ adds phase $2x_0$ when $b_0 = 1$ (indices 2, 3) and $P(2x_1)$ when $b_1 = 1$ (indices 1, 3). CNOT–$P(\phi)$–CNOT adds $\phi$ when $b_0\oplus b_1 = 1$ (indices 1, 2).

**Kernels and SVMs.** Stacking the feature states as rows, the kernel matrix is $|S_AS_B^\dagger|^2$ elementwise. On hardware each entry would be estimated from shots; here we compute it exactly.

**Results.** With its default scaling, the ZZ kernel reaches about 78 % on moons and 83–90 % on circles, below a classical RBF kernel (95 % and 100 %). Reducing the bandwidth to $c = 0.5$ lifts the quantum kernel to about 95 % and 93 %, comparable with RBF, because the kernel becomes smoother; too small a bandwidth ($c = 0.1$) makes it too smooth and accuracy falls again. The concentration table shows $\mathbb E[k] = 2^{-n}$ and the variance collapsing to around $10^{-19}$ at 32 qubits (the sampled value fluctuates, because rare near-identical pairs dominate it).

**Verdict.** On these low-dimensional datasets the quantum kernel is a reasonable kernel with a tunable bandwidth, nothing more, and at two qubits it is trivially simulable. A claim of advantage would need a dataset with structure that classical kernels provably or demonstrably can't capture, a feature map that is hard to simulate, a bandwidth chosen without exponential concentration, and shot budgets accounted for: a combination that, as of 2026, has not been demonstrated on practical data.
:::

## The research frontier

- **Learning theory**: sample-complexity separations between learning with and without quantum memory; quantum advantages in learning quantum dynamics and in Hamiltonian learning.
- **Classical surrogates**: replacing trained quantum models by classical Fourier or kernel surrogates (Schreiber et al. 2023; Landman et al. 2022), and Pauli-propagation simulation of variational models.
- **Neural networks for quantum physics**: neural quantum states and transformers for many-body ground states and for decoding, the most successful "QML" so far is often classical ML applied to quantum problems.

**Read next.** Schuld and Petruccione, *Machine Learning with Quantum Computers* (Springer, 2021). Cerezo, Verdon, Huang, Cincio and Coles, "Challenges and opportunities in quantum machine learning", *Nature Computational Science* 2, 567 (2022). Huang et al., "Quantum advantage in learning from experiments", *Science* 376, 1182 (2022). Thanasilp et al., "Exponential concentration in quantum kernel methods", *Nature Communications* 15, 5200 (2024).

## Five books, one chapter

:::merge
all: Interesting, young, and full of open questions.
hidary | gives a friendly overview with small examples.
survey | is the critical voice: loading classical data, quantum linear algebra for learning, and what's left after dequantisation (section 28.6 here).
differ: The other three books don't treat the subject. Between Hidary and the survey lie only a few years, but also the insight that many early promises rested on unrealistic access to data.
:::

**Further reading on this topic**

:::books
schuld | the whole book | Machine Learning with Quantum Computers, the standard textbook
cerezo | the sections on trainability | Why training is hard
:::
