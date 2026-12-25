---
title: "Error Mitigation and Benchmarking"
part: Part IV · Noise, Errors and Fault Tolerance
focus: ★★ Important
time: 8 h
summary: Getting accurate answers from noisy machines before fault tolerance, and measuring how noisy they are. Readout-error mitigation; zero-noise extrapolation with gate folding and Richardson or exponential fits; probabilistic error cancellation and its exponential sampling cost; symmetry verification, post-selection, virtual distillation and Clifford data regression; the fundamental limits of mitigation; and benchmarking (randomized benchmarking, interleaved RB, cross-entropy benchmarking, quantum volume, layer fidelity). Project - mitigate a noisy Trotter simulation of an Ising chain with readout correction and zero-noise extrapolation, with full density-matrix noise and shot noise, and measure the bias–variance trade-off.
tag: Get better answers from imperfect machines, and measure how imperfect they are.
first: 1,2,3,6
---

Error correction needs thousands of excellent qubits per useful logical qubit. Until then, **error mitigation** extracts better *expectation values* from noisy circuits by running variations of them and post-processing the results. It does not fix the quantum state, and its cost grows exponentially with the amount of noise in a circuit, but it has made 100-qubit experiments with thousands of gates quantitatively meaningful (Kim et al., *Nature* 618, 500, 2023). This module also covers the other side: **benchmarking**, the measurements that tell you how good a device is.

:::start
plain: A bathroom scale that always shows two kilos too much is still useful, if you know about it. Error mitigation finds out how a machine is wrong and corrects the *results* afterwards. It doesn't make the machine better.
can: correct readout errors
can: extrapolate to zero noise
can: read a benchmark critically
words: error mitigation, readout error, zero-noise extrapolation, probabilistic error cancellation, randomized benchmarking, quantum volume, variance
:::

## 25.1 The mitigation problem

We want $\expval{O}_{\mathrm{ideal}} = \Tr(O\,\mathcal U(\rho_0))$ but can only sample from the noisy circuit. Every mitigation method trades **bias** (systematic error from noise) for **variance** (statistical error, which needs more shots). The figure of merit is the sampling overhead: how many times more shots are needed for the same error bar.

## 25.2 Readout-error mitigation

Measurement errors are described by a **confusion matrix** $A_{ij} = P(\text{read } i\mid\text{true } j)$. The observed distribution is $\vec p_{\mathrm{obs}} = A\vec p_{\mathrm{true}}$, so $\vec p_{\mathrm{true}}\approx A^{-1}\vec p_{\mathrm{obs}}$. Measuring $A$ for $n$ qubits takes $2^n$ calibration circuits, so in practice one assumes **uncorrelated** readout errors, $A = A_0\otimes\cdots\otimes A_{n-1}$, calibrated with two circuits. The inverse can produce small negative "probabilities"; for expectation values that is harmless, and for distributions one projects to the nearest valid distribution.

:::exercise Readout mitigation with a tensored confusion matrix
Write `mitigate_readout(counts, A_list)`: `counts` is a length-$2^n$ array (qubit 0 most significant) and `A_list` holds each qubit's $2\times2$ confusion matrix. Return the mitigated probability vector $(A_0\otimes\cdots\otimes A_{n-1})^{-1}\,\vec p_{\mathrm{obs}}$.

```python starter
import numpy as np

def mitigate_readout(counts, A_list):
    return np.asarray(counts) / np.sum(counts)
```

```python solution
import numpy as np
from functools import reduce

def mitigate_readout(counts, A_list):
    p_obs = np.asarray(counts, dtype=float) / np.sum(counts)
    Ainv = reduce(np.kron, [np.linalg.inv(A) for A in A_list])   # inverse of a tensor product
    return Ainv @ p_obs
```

```python tests
import numpy as np
from functools import reduce
A0 = np.array([[0.98, 0.05], [0.02, 0.95]]); A1 = np.array([[0.97, 0.03], [0.03, 0.97]])
p_true = np.array([0.5, 0, 0, 0.5])                     # a Bell state's distribution
p_obs = np.kron(A0, A1) @ p_true
check_close(mitigate_readout(p_obs * 10000, [A0, A1]), p_true, "exact inversion recovers the true distribution")
check(abs(mitigate_readout(p_obs * 10000, [A0, A1]).sum() - 1) < 1e-12, "still sums to 1")
rng = np.random.default_rng(0)
counts = rng.multinomial(20000, p_obs)
zz_raw = counts @ np.array([1, -1, -1, 1]) / 20000
zz_mit = mitigate_readout(counts, [A0, A1]) @ np.array([1, -1, -1, 1])
check(abs(zz_mit - 1) < abs(zz_raw - 1) / 3, "mitigated <ZZ> is much closer to 1 than the raw value")
```

**Line by line.** The inverse of a Kronecker product is the Kronecker product of the inverses, so the $2^n\times2^n$ inverse never has to be computed by brute force (for many qubits, apply each $A_i^{-1}$ along its own axis of a reshaped tensor instead of forming the Kronecker product at all). With 2–5 % readout errors, the raw $\expval{ZZ}$ of a Bell state comes out near 0.88; mitigation brings it back near 1, with a slightly larger statistical error.
:::

## 25.3 Zero-noise extrapolation

**Idea** (Temme, Bravyi and Gambetta 2017; Li and Benjamin 2017): if you can run the circuit at amplified noise levels $\lambda\ge1$, measure $E(\lambda)$, fit, and extrapolate to $\lambda = 0$.

**Noise amplification.**
- **Pulse stretching**: slow the gates down; requires pulse-level control and noise that scales with time.
- **Gate folding**: replace $G$ by $G(G^\dagger G)^k$, which is logically identical but has about $(2k+1)$ times the noise. Folding only the two-qubit gates, which dominate the error, is common.
- **Probabilistic error amplification** with a learned noise model, which gives the most controlled scaling (used in the IBM utility experiment).

**Extrapolation.** Richardson extrapolation fits a polynomial through all points; exponential fits suit depolarising-like decay $E(\lambda)\approx E_0e^{-\gamma\lambda}$; linear fits are robust but biased. Higher-order fits remove more bias but amplify noise: with scale factors $1,3,5$, the Richardson coefficients are $\frac{15}{8}, -\frac{5}{4}, \frac38$, so the variance grows by $\sum c_i^2\approx5.2$.

:::widget zne
:::

:::exercise Richardson extrapolation
Write `richardson(scales, values)` returning the value at $\lambda = 0$ of the unique polynomial of degree $m-1$ through the $m$ points, and `richardson_coefficients(scales)` returning the weights $c_i$ with $E(0) = \sum_ic_iE(\lambda_i)$.

```python starter
import numpy as np

def richardson_coefficients(scales):
    return np.ones(len(scales)) / len(scales)

def richardson(scales, values):
    return float(np.mean(values))
```

```python solution
import numpy as np

def richardson_coefficients(scales):
    s = np.asarray(scales, dtype=float)
    c = np.ones(len(s))
    for i in range(len(s)):
        for j in range(len(s)):
            if i != j:
                c[i] *= (0 - s[j]) / (s[i] - s[j])      # Lagrange basis polynomial at lambda = 0
    return c

def richardson(scales, values):
    return float(richardson_coefficients(scales) @ np.asarray(values, dtype=float))
```

```python tests
import numpy as np
check_close(richardson_coefficients([1, 3, 5]), [15 / 8, -5 / 4, 3 / 8], "coefficients for 1, 3, 5")
check(abs(richardson([1, 2, 3], [3 - 2 * x + 0.5 * x * x for x in (1, 2, 3)]) - 3) < 1e-12, "exact for a quadratic")
check(abs(richardson_coefficients([1, 2, 5, 7]).sum() - 1) < 1e-12, "coefficients sum to 1")
E = lambda x: 0.8 * np.exp(-0.2 * x)
check(abs(richardson([1, 3, 5], [E(x) for x in (1, 3, 5)]) - 0.8) < 0.02, "within 0.02 of the ideal value for exponential decay")
check(np.sum(richardson_coefficients([1, 3, 5]) ** 2) > 5, "variance amplification above 5")
```

**Line by line.** The interpolating polynomial is $\sum_iE(\lambda_i)\ell_i(\lambda)$ with Lagrange basis polynomials $\ell_i(\lambda) = \prod_{j\ne i}\frac{\lambda-\lambda_j}{\lambda_i-\lambda_j}$; evaluating at $\lambda = 0$ gives the coefficients. They always sum to 1 (a constant is reproduced exactly). With independent shot noise of variance $\sigma^2$ on each point, the extrapolated value has variance $\sigma^2\sum_ic_i^2$, the price of the extrapolation.
:::

## 25.4 Probabilistic error cancellation

If the noise channel $\mathcal N$ after each gate is known, its inverse $\mathcal N^{-1}$ is a linear map, though not a physical channel. It can be written as a **quasi-probability** combination of implementable operations, $\mathcal N^{-1} = \sum_kq_k\mathcal B_k$ with some $q_k < 0$ and $\gamma = \sum_k|q_k| > 1$. Sampling $\mathcal B_k$ with probability $|q_k|/\gamma$ and multiplying the outcome by $\gamma\,\mathrm{sgn}(q_k)$ gives an **unbiased** estimator of the ideal expectation value (Temme, Bravyi and Gambetta 2017; Endo, Benjamin and Li 2018), with variance amplified by $\gamma^2$ per gate, $\gamma_{\mathrm{tot}}^2 = \prod_g\gamma_g^2$ for the circuit. With sparse Pauli–Lindblad noise models learned from the device (van den Berg, Minev, Kandala and Temme, *Nature Physics* 2023), this works on tens of qubits.

:::exercise The sampling cost of cancelling depolarising noise
For single-qubit depolarising noise $\rho\mapsto(1-p)\rho + p\,I/2$, the inverse is a Pauli quasi-probability map with $\gamma(p) = 1 + \frac{3p}{2(1-p)}$. Write `pec_gamma(p)` and `pec_shot_overhead(p, n_gates)` $=\gamma^{2n}$.

```python starter
def pec_gamma(p):
    return 1.0

def pec_shot_overhead(p, n_gates):
    return 1.0
```

```python solution
import numpy as np

def pec_gamma(p):
    # inverse map: Pauli eigenvalues 1/(1-p); as a Pauli mixture q_I = 1 - 3q, q_X = q_Y = q_Z = q
    # with 1 - 4q = 1/(1-p), so q = -p / (4(1-p)) < 0 and gamma = |1 - 3q| + 3|q| = 1 + 6|q|
    q = -p / (4 * (1 - p))
    return abs(1 - 3 * q) + 3 * abs(q)

def pec_shot_overhead(p, n_gates):
    return pec_gamma(p) ** (2 * n_gates)
```

```python tests
import numpy as np
check(abs(pec_gamma(0.01) - (1 + 0.015 / 0.99)) < 1e-12, "gamma(0.01)")
check(pec_gamma(0) == 1, "no noise, no overhead")
check(pec_shot_overhead(0.01, 100) < 25, "100 gates at 1%: about 20 times more shots")
check(pec_shot_overhead(0.01, 1000) > 1e12, "1000 gates at 1%: over a trillion times more shots")
```

**Line by line.** A Pauli channel $\sum_Pq_PP\rho P$ multiplies the Pauli components $X, Y, Z$ of $\rho$ by $q_I + q_X - q_Y - q_Z$ and its permutations. Depolarising noise multiplies them by $1-p$, so the inverse must multiply them by $\frac1{1-p}$, which forces $1 - 4q = \frac1{1-p}$ and a negative $q$. The cost $\gamma = 1 + \frac{3p}{2(1-p)}\approx1 + 1.5p$ per gate looks harmless, but over $n$ gates the shot overhead is $\gamma^{2n}\approx e^{3pn}$: exponential in the total expected number of errors $pn$. This is the fundamental limitation of mitigation.
:::

## 25.5 Other mitigation tools

- **Symmetry verification and post-selection**: discard shots that violate a known conserved quantity (particle number, parity, total spin). Cheap and effective when available.
- **Virtual distillation / error suppression by derangement** (Huggins et al.; Koczor, 2021): with $M$ copies of a noisy state $\rho$, estimate $\Tr(O\rho^M)/\Tr(\rho^M)$, which suppresses the noise exponentially in $M$ but needs many more qubits and gates.
- **Clifford data regression** (Czarnik et al. 2021): run near-Clifford versions of the circuit, which can be simulated classically, and learn a correction map from noisy to ideal values.
- **Dynamical decoupling and Pauli twirling** (Module 22) are not mitigation in this sense, but they shape the noise so that mitigation works better.

**Limits.** Rigorous results (Takagi, Endo, Minagawa and Gu 2022; Quek, Stilck França, Khatri, Meyer and Eisert, *Nature Physics* 2024) show that any mitigation method needs a number of samples exponential in the circuit depth times the error rate for general circuits. Mitigation stretches what noisy machines can do, by perhaps a factor of 10 in circuit volume, but it cannot replace error correction.

:::quiz multi
Which statements are true?
- [x] Zero-noise extrapolation needs a way to increase the noise in a controlled way
- [x] Probabilistic error cancellation gives an unbiased estimate if the noise model is exact
- [ ] Error mitigation produces a less noisy quantum state that can be used as the input to further computation
- [x] The shot overhead of general error mitigation grows exponentially with the total noise in the circuit
- [ ] Readout mitigation also corrects gate errors
> Mitigation acts on the statistics of measurement outcomes: it improves estimates of expectation values, never the quantum state itself. That is the essential difference from error correction.
:::

## 25.6 Benchmarking

**Randomized benchmarking** (Knill et al. 2008; Magesan, Gambetta and Emerson 2011). Run random sequences of $m$ Clifford gates followed by the single Clifford that inverts them, and measure the probability of returning to the initial state. Averaging over random Cliffords **twirls** any gate-independent noise into a depolarising channel, so the survival probability decays as

$$P(m) = A\,f^m + B,\qquad r = \frac{(d-1)(1-f)}{d},$$

where $r$ is the average **error per Clifford**. RB is robust to state-preparation and measurement errors (they only affect $A$ and $B$). **Interleaved RB** inserts a fixed gate after every random Clifford and compares decays to estimate that gate's error.

**Cross-entropy benchmarking** (XEB; Boixo et al. 2018) compares measured bitstrings from random circuits with their ideal probabilities; it was the basis of the "quantum supremacy" experiments (Module 33). **Quantum volume** (Cross et al. 2019) is the largest square random circuit a device runs with heavy-output probability above $\frac23$. **Layer fidelity** and **error per layered gate** (McKay et al. 2023) measure full layers of parallel two-qubit gates, which captures crosstalk. **Gate set tomography** reconstructs complete, self-consistent models of every gate, at a higher cost.

:::exercise Randomized benchmarking from scratch
The starter builds the 24 single-qubit Clifford gates. Write `rb_survival(m, p, trials, rng)`: for each trial, pick $m$ random Cliffords, apply them to $\ket0$ with the depolarising channel ($\rho\mapsto(1-p)\rho+p\frac I2$) after each one, apply the exact inverse of the whole sequence, and record the probability of $\ket0$. Return the average over trials. Then fit $Af^m + B$ and check that $r = (1-f)/2 = p/2$.

```python starter
import numpy as np
H = np.array([[1, 1], [1, -1]]) / np.sqrt(2); S = np.diag([1, 1j])

def _canon(U):
    k = np.flatnonzero(np.abs(U.ravel()) > 1e-6)[0]
    return np.round(U / (U.ravel()[k] / abs(U.ravel()[k])), 6) + 0.0      # remove the global phase

def cliffords():
    found, seen, frontier = [np.eye(2, dtype=complex)], {_canon(np.eye(2, dtype=complex)).tobytes()}, [np.eye(2, dtype=complex)]
    while frontier:
        new = []
        for U in frontier:
            for G in (H, S):
                V = G @ U
                if _canon(V).tobytes() not in seen:
                    seen.add(_canon(V).tobytes()); found.append(V); new.append(V)
        frontier = new
    return found

C = cliffords()

def rb_survival(m, p, trials, rng):
    return 1.0
```

```python solution
import numpy as np
H = np.array([[1, 1], [1, -1]]) / np.sqrt(2); S = np.diag([1, 1j])

def _canon(U):
    k = np.flatnonzero(np.abs(U.ravel()) > 1e-6)[0]
    return np.round(U / (U.ravel()[k] / abs(U.ravel()[k])), 6) + 0.0

def cliffords():
    found, seen, frontier = [np.eye(2, dtype=complex)], {_canon(np.eye(2, dtype=complex)).tobytes()}, [np.eye(2, dtype=complex)]
    while frontier:
        new = []
        for U in frontier:
            for G in (H, S):
                V = G @ U
                if _canon(V).tobytes() not in seen:
                    seen.add(_canon(V).tobytes()); found.append(V); new.append(V)
        frontier = new
    return found

C = cliffords()

def rb_survival(m, p, trials, rng):
    total = 0.0
    for _ in range(trials):
        rho = np.diag([1.0, 0.0]).astype(complex)
        U = np.eye(2, dtype=complex)
        for i in rng.integers(0, len(C), m):
            G = C[i]
            rho = G @ rho @ G.conj().T
            rho = (1 - p) * rho + p * np.eye(2) / 2
            U = G @ U
        inv = U.conj().T
        rho = inv @ rho @ inv.conj().T
        total += rho[0, 0].real
    return total / trials
```

```python tests
import numpy as np
from scipy.optimize import curve_fit
check(len(C) == 24, "24 single-qubit Cliffords (up to phase)")
rng = np.random.default_rng(0)
ms = np.array([1, 5, 10, 20, 40, 80, 160])
ys = [rb_survival(m, 0.01, 40, rng) for m in ms]
(A, f, B), _ = curve_fit(lambda m, A, f, B: A * f ** m + B, ms, ys, p0=(0.5, 0.99, 0.5))
check(abs((1 - f) / 2 - 0.005) < 3e-4, "error per Clifford r = (1 - f)/2 matches p/2 = 0.005")
check(abs(rb_survival(0, 0.5, 3, rng) - 1) < 1e-12, "m = 0: perfect survival")
check(rb_survival(400, 0.05, 10, rng) < 0.51, "long sequences decay to 1/2")
```

**Line by line.** The noisy sequence is applied gate by gate, with the channel after each Clifford, while `U` tracks the ideal product so the inverse can be applied exactly at the end (on hardware, the inverse is itself a Clifford, compiled into one gate). For depolarising noise the decay is exactly $\frac12 + \frac12(1-p)^m$, so $f = 1-p$ and $r = p/2$, the average infidelity of the channel. For other noise, the Clifford twirl makes the average decay the same shape, with $r$ equal to the noise's average infidelity: that is why RB characterises gates with a single, SPAM-independent number.
:::

## 25.7 Is it really better? Bias against scatter

Every mitigation method exchanges one kind of error for another: the **bias** (being wrong on average) becomes smaller, the **scatter** (the statistical error) larger. So "mitigated" isn't automatically "more accurate". The quantity to compare is the mean squared error

$$\text{MSE} = \text{bias}^2 + \frac{\text{variance per shot}}{\text{shots}} .$$

For an observable with values $\pm1$ and an unmitigated bias $b$, the raw result has an MSE of about $b^2 + 1/M$. A method without bias but with sampling overhead $\Gamma^2$ has $\Gamma^2/M$. Mitigation is worth it only if

$$M\ >\ \frac{\Gamma^2-1}{b^2} .$$

With few shots, the raw number is *closer* to the truth on average, although it's biased. And no number of shots helps the raw estimate below $b$.

**A checklist for claims you read:**

- Is the error bar of the *mitigated* number given, including the extrapolation?
- How many shots did each method get? The comparison must be at equal total cost.
- Was the method tested on a case whose answer is known, at the same circuit depth?
- Were models or fit ranges chosen after seeing the result?

:::quiz single
The raw estimate has bias 0.1. A mitigation method without bias has $\Gamma^2 = 26$. From about how many shots on is it better?
- [ ] 26
- [ ] 250
- [x] 2500
- [ ] Always
> $(26-1)/0.1^2 = 2500$.
:::

:::exercise When to switch
Write `mse(bias, var, shots)`, and `best_method(methods, shots)`: `methods` is a dictionary name → (bias, variance per shot). Return the name with the smallest MSE. Then `break_even(b, gamma2)`: the smallest whole number of shots for which a method with bias 0 and variance `gamma2` beats (is strictly smaller than) one with bias `b` and variance 1.

```python starter
import math

def mse(bias, var, shots):
    return abs(bias) + var / shots

def best_method(methods, shots):
    return min(methods, key=lambda m: methods[m][0])

def break_even(b, gamma2):
    return math.ceil(gamma2)
```

```python solution
import math

def mse(bias, var, shots):
    return bias ** 2 + var / shots

def best_method(methods, shots):
    return min(methods, key=lambda m: mse(*methods[m], shots))

def break_even(b, gamma2):
    m = max(1, math.floor((gamma2 - 1) / b ** 2) - 1)
    while mse(0, gamma2, m) >= mse(b, 1, m):
        m += 1
    return m
```

```python tests
methods = {"raw": (0.10, 1.0), "ZNE": (0.02, 8.0), "PEC": (0.0, 60.0)}
check([best_method(methods, s) for s in (100, 5000, 10 ** 6)] == ["raw", "ZNE", "PEC"], "the best method depends on the number of shots")
check_close(mse(0.1, 1, 100), 0.02, "bias squared plus variance")
check(break_even(0.1, 26) in (2500, 2501), "about 2500 shots")
m = break_even(0.03, 5)
check(5 / m < 0.03 ** 2 + 1 / m and not 5 / (m - 1) < 0.03 ** 2 + 1 / (m - 1), "exactly the first number of shots that pays")
```

**Line by line.** The formula gives the neighbourhood, and the loop finds the exact integer (floating-point rounding could shift the result by one). The first test shows the general pattern: with a small budget take the raw data, with a medium one a mild method, with a very large one the unbiased method.
:::

## This module on one page

- Mitigation corrects averages, not single shots, and costs more shots.
- Readout: measure the confusion matrix, then invert or fit.
- Extrapolation: make the noise larger on purpose, and calculate back to zero.
- Cancellation: unbiased, but the cost grows exponentially with the size of the circuit.
- Randomized benchmarking separates gate errors from preparation and measurement errors.

**Common mistakes**

| Mistake | Better |
|---|---|
| "Mitigation replaces error correction" | the cost grows exponentially |
| Trusting an extrapolation without error bars | compare several fits |
| One number describes a machine | errors differ from qubit to qubit and from day to day |

## Challenge questions

**1.** Derive the Richardson coefficients for scale factors $1, 3$ and explain why linear ZNE with these two points removes the first-order bias.

:::answer Answer
For $\lambda_1 = 1$, $\lambda_2 = 3$: $c_1 = \frac{0-3}{1-3} = \frac32$ and $c_2 = \frac{0-1}{3-1} = -\frac12$, so $E(0)\approx\frac32E(1) - \frac12E(3)$. If $E(\lambda) = E_0 + a\lambda + O(\lambda^2)$, the estimate is $E_0 + a(\frac32 - \frac32) + O(\lambda^2) = E_0 + O(\lambda^2)$: the linear term cancels exactly, leaving a bias of second order in the noise. The variance grows by $c_1^2 + c_2^2 = 2.5$.
:::

**2.** Why is randomized benchmarking insensitive to state preparation and measurement errors?

:::answer Answer
SPAM errors act once per sequence, at the beginning and the end, regardless of the sequence length $m$. They change how far the survival probability starts from and decays towards, the constants $A$ and $B$ in $Af^m + B$, but not the rate $f$ per gate. Fitting the decay over many lengths separates the per-gate error from the fixed SPAM error, which is why RB numbers are directly comparable between devices with very different readout quality.
:::

**3.** IBM's 2023 "utility" experiment ran a 127-qubit kicked Ising model with up to 60 layers of two-qubit gates and used error mitigation. What were the key ingredients, and what was the classical response?

:::answer Answer
The circuit had 2880 CNOT-equivalent gates. The team learned a sparse Pauli–Lindblad noise model for each layer, applied Pauli twirling to make the noise match that model, and used probabilistic error amplification for zero-noise extrapolation, reporting expectation values that agreed with exact results where they could be checked. Within weeks, several groups reproduced or approximated the results classically with tensor networks (belief-propagation-based PEPS, Clifford perturbation theory and others), because the specific circuits had structure classical methods could exploit. The episode illustrated both how far mitigation reaches and how hard it is to claim a quantum advantage for expectation values (Module 33).
:::

## Plan your project: mitigate a noisy Trotter simulation

You will simulate a noisy quantum device running a Trotterised Ising chain, mitigate readout and gate errors, and measure how much each technique helps and what it costs.

**Setup.** $n = 4$ spins, $H = -J\sum Z_iZ_{i+1} - h\sum X_i$ with $J = 1$, $h = 0.8$, four Trotter steps of $\Delta t = 0.25$ from $\ket{0000}$. Target observable: $\expval{ZZ} = \frac13\sum_i\expval{Z_iZ_{i+1}}$.

**The noisy device.** Density-matrix simulation: after every one-qubit gate, depolarising noise with $p_1 = 0.001$; after every two-qubit gate, two-qubit depolarising noise with $p_2 = 0.01$. Readout: each qubit misreads $0\to1$ with probability 2 % and $1\to0$ with 4 %. Each circuit is run with 20 000 shots.

**What to build.**

1. A noisy simulator using `qc.operator_on` and `qc.kraus_apply`.
2. Gate folding: $G\mapsto G(G^\dagger G)^{(s-1)/2}$ for scale factors $s = 1, 3, 5$.
3. Measurement simulation: apply the confusion matrix to the exact output distribution and sample counts.
4. Estimates of $\expval{ZZ}$: raw; readout-mitigated; readout-mitigated plus ZNE (Richardson and exponential). Repeat 20 times to get means and standard deviations.

**Plan before you code.** Which error dominates here, readout or gates? Why must readout mitigation come before extrapolation? What extra shot budget does Richardson extrapolation with $1,3,5$ cost?

**Milestones.** (1) Ideal and noisy expectation values. (2) Folding. (3) Readout mitigation. (4) The bias–variance table.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from functools import reduce
from scipy.optimize import curve_fit
from qc import operator_on, kraus_apply, Rx

n, J, h, dt, steps = 4, 1.0, 0.8, 0.25, 4
P1 = [np.eye(2), np.array([[0, 1], [1, 0]]), np.array([[0, -1j], [1j, 0]]), np.diag([1.0, -1])]


def depolarizing_kraus(p, k):
    paulis = P1 if k == 1 else [np.kron(a, b) for a in P1 for b in P1]
    m = len(paulis)
    return [np.sqrt(1 - p + p / m) * paulis[0]] + [np.sqrt(p / m) * P for P in paulis[1:]]


def RZZ(t):
    return np.diag(np.exp(-1j * t / 2 * np.array([1, -1, -1, 1])))


def trotter_ops():
    ops = []
    for _ in range(steps):
        ops += [(RZZ(-2 * J * dt), (i, i + 1)) for i in range(n - 1)]
        ops += [(Rx(-2 * h * dt), (i,)) for i in range(n)]
    return ops


def fold(ops, s):
    out = []
    for U, q in ops:
        out.append((U, q))
        for _ in range((s - 1) // 2):
            out += [(U.conj().T, q), (U, q)]
    return out


def simulate(ops, p1=0.001, p2=0.01):
    rho = np.zeros((2 ** n, 2 ** n), complex); rho[0, 0] = 1
    for U, q in ops:
        Uf = operator_on(U, q, n)
        rho = Uf @ rho @ Uf.conj().T
        if p1 or p2:
            rho = kraus_apply(rho, depolarizing_kraus(p2 if len(q) == 2 else p1, len(q)), list(q))
    return np.real(np.diag(rho)).clip(0)


A1 = np.array([[0.98, 0.04], [0.02, 0.96]])                # P(read i | true j)
A = reduce(np.kron, [A1] * n); Ainv = np.linalg.inv(A)
zz = np.zeros(2 ** n)
for x in range(2 ** n):
    bits = [(x >> (n - 1 - i)) & 1 for i in range(n)]
    zz[x] = np.mean([(-1) ** (bits[i] ^ bits[i + 1]) for i in range(n - 1)])

ideal = simulate(trotter_ops(), 0, 0) @ zz
probs = {s: simulate(fold(trotter_ops(), s)) for s in (1, 3, 5)}
print(f"ideal <ZZ> = {ideal:.4f};  noisy (no shot noise, no readout error): " + ", ".join(f"s={s}: {probs[s] @ zz:.4f}" for s in probs))

rng = np.random.default_rng(1)
shots = 20000
richardson_c = np.array([15 / 8, -5 / 4, 3 / 8])
results = {"raw": [], "readout": [], "readout + ZNE (Richardson)": [], "readout + ZNE (exponential)": []}
for _ in range(20):
    est = {}
    for s in (1, 3, 5):
        counts = rng.multinomial(shots, A @ probs[s] / (A @ probs[s]).sum())
        p_obs = counts / shots
        est[s] = (p_obs @ zz, (Ainv @ p_obs) @ zz)
    results["raw"].append(est[1][0])
    results["readout"].append(est[1][1])
    y = np.array([est[s][1] for s in (1, 3, 5)])
    results["readout + ZNE (Richardson)"].append(richardson_c @ y)
    (a, b), _ = curve_fit(lambda x, a, b: a * np.exp(-b * x), [1, 3, 5], y, p0=(y[0], 0.1))
    results["readout + ZNE (exponential)"].append(a)

for name, v in results.items():
    v = np.array(v)
    print(f"{name:30s} mean {v.mean():.4f}  bias {v.mean() - ideal:+.4f}  std {v.std():.4f}")
```

**The device.** `simulate` evolves the density matrix gate by gate and applies a depolarising channel to the qubits each gate touched. The $k$-qubit depolarising channel in Kraus form uses all $4^k$ Pauli strings, with weight $1 - p + p/4^k$ on the identity. The function returns the exact output distribution, from which we sample.

**Folding.** $G^\dagger G = I$ logically, but each extra gate brings its own noise, so scale $s$ multiplies the number of noisy gates by $s$.

**Readout.** Applying $A$ to the exact distribution and sampling with `multinomial` reproduces a real experiment's counts. The tensored inverse undoes the readout errors on average.

**Results.** The ideal value is about $0.47$. Gate noise alone pulls it to about $0.42$, and readout errors pull the raw estimate further, to about $0.39$. Readout mitigation removes the readout part of the bias; ZNE on top removes most of the rest, leaving a bias at the $10^{-3}$ level. The price shows in the standard deviations: Richardson extrapolation's statistical error is roughly 2–3 times that of the raw estimate, i.e. about 5–9 times more shots for the same error bar, while the exponential fit is less noisy here because its model matches depolarising decay well. The ordering matters: readout errors don't scale with folding, so they must be removed first, or the extrapolation would treat them as part of the "zero-noise" value.
:::

## The research frontier

- **Mitigation at scale**: tensor-network error mitigation (Filippov et al. 2023) and learned noise models push mitigated circuits to 100+ qubits and thousands of gates; propagated noise absorption and "error mitigation by restricted evolution" are new directions.
- **Hybrids with error correction**: mitigating the residual logical errors of small codes, and error detection plus post-selection, are bridges into early fault tolerance.
- **Benchmarking for fault tolerance**: measuring correlated errors, leakage and stability over hours, as needed for logical qubits, rather than average gate fidelity alone.

**Read next.** Cai, Babbush, Benjamin, Endo, Huggins, Li, McClean and O'Brien, "Quantum error mitigation", *Rev. Mod. Phys.* 95, 045005 (2023). Kim et al., "Evidence for the utility of quantum computing before fault tolerance", *Nature* 618, 500 (2023). Magesan, Gambetta and Emerson, "Scalable and robust randomized benchmarking of quantum processes", *PRL* 106, 180504 (2011).

## Five books, one chapter

:::merge
all: You must know your errors before you can fight them.
survey | explains why mitigation doesn't scale and where error correction must take over.
hidary | reports on benchmarks and on the experiments that claimed quantum supremacy.
nc | supplies the theory of distances and process tomography on which benchmarking rests.
differ: Mitigation is younger (2017) than three of the five books. The best source is a review article: Cai and others, *Quantum error mitigation* (Rev. Mod. Phys. 2023).
:::

**Further reading on this topic**

:::books
preskill | Chapter 3 | The channels that lie behind the methods
fowler | the introduction | What error correction needs that mitigation doesn't
:::
