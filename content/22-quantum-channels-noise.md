---
title: "Quantum Channels and Noise"
part: Part IV · Noise, Errors and Fault Tolerance
focus: ★★★ Core
time: 8 h
summary: How real qubits fail, in the language that error correction needs. Quantum channels as completely positive trace-preserving maps; Kraus operators, Stinespring dilation and the Choi matrix; the standard qubit channels and their action on the Bloch ball; T1, T2, Ramsey and echo experiments; the Lindblad master equation; coherent versus stochastic errors and why twirling helps; gate fidelities, SPAM and leakage; and noisy circuit simulation. Project - characterise a simulated superconducting qubit like an experimentalist: T1, Ramsey (T2* with detuning) and Hahn-echo (T2) experiments from a Lindblad model with shot noise and low-frequency noise, with fitted coherence times.
tag: What really happens to a qubit: every kind of noise in one formula.
first: 1,2,3,4
---

A real qubit is never isolated. It exchanges energy with its surroundings, its frequency fluctuates, control pulses are slightly wrong, and measurements misread. Each of these is a **quantum channel**: a map from density matrices to density matrices. Understanding channels tells you what errors look like, how fast they accumulate, and which ones error correction (Modules 23–24) can fix.

:::start
plain: A qubit is like a spinning top. It loses height (it falls to the ground state), it loses its beat (the phase drifts), and somebody may bump into the table. A quantum channel is the general description of all that.
can: write noise with Kraus operators
can: tell T1 from T2
can: explain why coherent errors are worse than they look
words: quantum channel, Kraus operators, depolarizing channel, amplitude damping, dephasing, relaxation time, coherence time, process fidelity
:::

## 22.1 Quantum channels

Unitaries map pure states to pure states. Open systems need more general maps $\mathcal E:\rho\mapsto\mathcal E(\rho)$. Physically, $\mathcal E$ must be

- **linear** (mixtures are preserved),
- **trace preserving**,
- **completely positive**: $\mathcal E\otimes\mathrm{id}$ maps positive operators to positive operators even when $\mathcal E$ acts on half of an entangled state.

Such CPTP maps are the **quantum channels**. Three equivalent descriptions:

1. **Kraus representation** (operator-sum): $\mathcal E(\rho) = \sum_kK_k\rho K_k^\dagger$ with $\sum_kK_k^\dagger K_k = I$. At most $d^2$ Kraus operators are needed, and Kraus sets related by a unitary matrix describe the same channel.
2. **Stinespring dilation**: $\mathcal E(\rho) = \Tr_E\big[U(\rho\otimes\ketbra0{0}_E)U^\dagger\big]$. Every channel is a unitary interaction with an environment that we then ignore, the "church of the larger Hilbert space" again (Module 21). The Kraus operators are $K_k = (I\otimes\bra k_E)\,U\,(I\otimes\ket0_E)$.
3. **Choi matrix**: $J(\mathcal E) = (\mathcal E\otimes\mathrm{id})(\ketbra{\Omega}{\Omega})$ with $\ket\Omega = \sum_i\ket{ii}$. The map is completely positive exactly when $J\succeq0$, and trace preserving exactly when $\Tr_1J = I$ (Choi 1975; Jamiołkowski 1972).

The transpose map $\rho\mapsto\rho^T$ is positive but not completely positive: on half of a Bell state it produces the partial transpose, which has a negative eigenvalue (Module 21). That is why complete positivity is required.

:::exercise Validate a channel
Write `is_cptp(kraus, tol=1e-9)` checking $\sum_kK_k^\dagger K_k = I$, and `choi(kraus)` returning the Choi matrix $\sum_{ij}\mathcal E(\ketbra ij)\otimes\ketbra ij$. Check that the Choi matrix of a channel is positive and that of the transpose map is not.

```python starter
import numpy as np

def is_cptp(kraus, tol=1e-9):
    return True

def choi(kraus):
    return np.eye(4)
```

```python solution
import numpy as np

def is_cptp(kraus, tol=1e-9):
    d = kraus[0].shape[1]
    S = sum(K.conj().T @ K for K in kraus)
    return np.allclose(S, np.eye(d), atol=tol)

def choi(kraus):
    d = kraus[0].shape[1]
    J = np.zeros((d * kraus[0].shape[0], d * d), dtype=complex)
    for i in range(d):
        for j in range(d):
            Eij = np.zeros((d, d)); Eij[i, j] = 1
            out = sum(K @ Eij @ K.conj().T for K in kraus)
            J += np.kron(out, Eij)
    return J
```

```python tests
import numpy as np
from qc import channels
for name, ks in [("depolarizing", channels.depolarizing(0.3)), ("amplitude damping", channels.amplitude_damping(0.4)), ("phase damping", channels.phase_damping(0.2))]:
    check(is_cptp(ks), f"{name} is trace preserving")
    J = choi(ks)
    check(np.linalg.eigvalsh(J).min() > -1e-12, f"{name}: Choi matrix is positive (completely positive)")
    check(np.isclose(np.trace(J), 2), f"{name}: Tr J = d")
check(not is_cptp([np.eye(2), np.eye(2)]), "two identity Kraus operators double the trace")
# the transpose map: J = sum_ij |j><i| (x) |i><j| = SWAP, which has eigenvalue -1
J_T = sum(np.kron(np.outer(np.eye(2)[j], np.eye(2)[i]), np.outer(np.eye(2)[i], np.eye(2)[j])) for i in range(2) for j in range(2))
check(np.linalg.eigvalsh(J_T).min() < -0.5, "the transpose map is not completely positive")
```

**Line by line.** Trace preservation, $\Tr\sum_kK_k\rho K_k^\dagger = \Tr\big(\rho\sum_kK_k^\dagger K_k\big)$ for every $\rho$, holds exactly when $\sum_kK_k^\dagger K_k = I$. The Choi matrix applies the channel to each matrix unit $\ketbra ij$ and tags the result with $\ketbra ij$ on a reference system; for a channel built from Kraus operators it is $\sum_k\mathrm{vec}(K_k)\mathrm{vec}(K_k)^\dagger$ (in a suitable ordering), so it is automatically positive. The transpose map's Choi matrix is the SWAP operator, with eigenvalue $-1$ on the singlet.
:::

## 22.2 The standard qubit channels

| Channel | Kraus operators | Bloch-ball map | Physical origin |
|---|---|---|---|
| Bit flip | $\sqrt{1-p}\,I,\ \sqrt p\,X$ | shrinks $y, z$ by $1-2p$ | classical bit errors |
| Phase flip | $\sqrt{1-p}\,I,\ \sqrt p\,Z$ | shrinks $x, y$ by $1-2p$ | dephasing |
| Depolarising | $\sqrt{1-\tfrac{3p}{4}}I,\ \tfrac{\sqrt p}{2}X,\tfrac{\sqrt p}{2}Y,\tfrac{\sqrt p}2Z$ | shrinks all by $1-p$ | generic gate error model |
| Amplitude damping $\gamma$ | $\begin{pmatrix}1&0\\0&\sqrt{1-\gamma}\end{pmatrix},\begin{pmatrix}0&\sqrt\gamma\\0&0\end{pmatrix}$ | $x,y$ by $\sqrt{1-\gamma}$; $z\mapsto(1-\gamma)z+\gamma$ | energy relaxation ($T_1$) |
| Phase damping $\lambda$ | $\begin{pmatrix}1&0\\0&\sqrt{1-\lambda}\end{pmatrix},\begin{pmatrix}0&0\\0&\sqrt\lambda\end{pmatrix}$ | $x,y$ by $\sqrt{1-\lambda}$ | pure dephasing ($T_\phi$) |

(The depolarising convention here is $\rho\mapsto(1-p)\rho + p\,I/2$, matching `qc.channels.depolarizing`.) Every qubit channel acts on Bloch vectors as an affine map $\vec r\mapsto M\vec r + \vec c$, which squeezes the ball into an ellipsoid. **Unital** channels ($\mathcal E(I) = I$, so $\vec c = 0$) keep the centre fixed; amplitude damping is not unital: it pulls everything towards $\ket0$.

:::widget channelball
:::

:::exercise The Bloch-ball affine map of a channel
Write `bloch_affine(kraus)` returning $(M, \vec c)$ with $\vec r' = M\vec r + \vec c$ for a single-qubit channel. Hint: $\vec c$ is the image of the centre ($\rho = I/2$), and column $j$ of $M$ is the image of the $j$-th Bloch axis minus $\vec c$.

```python starter
import numpy as np

def bloch_affine(kraus):
    return np.eye(3), np.zeros(3)
```

```python solution
import numpy as np
X = np.array([[0, 1], [1, 0]], dtype=complex); Y = np.array([[0, -1j], [1j, 0]]); Z = np.diag([1.0, -1]).astype(complex)
PAULIS = (X, Y, Z)

def bloch_affine(kraus):
    def channel(rho):
        return sum(K @ rho @ K.conj().T for K in kraus)
    def bloch(rho):
        return np.real([np.trace(rho @ P) for P in PAULIS])
    c = bloch(channel(np.eye(2) / 2))
    M = np.column_stack([bloch(channel((np.eye(2) + P) / 2)) - c for P in PAULIS])
    return M, c
```

```python tests
import numpy as np
from qc import channels
M, c = bloch_affine(channels.amplitude_damping(0.36))
check_close(M, np.diag([0.8, 0.8, 0.64]), "amplitude damping: x, y by sqrt(1 - g), z by 1 - g")
check_close(c, [0, 0, 0.36], "and shifts towards |0>")
M, c = bloch_affine(channels.depolarizing(0.3))
check_close(M, 0.7 * np.eye(3), "depolarizing shrinks uniformly")
check_close(c, np.zeros(3), "depolarizing is unital")
M, c = bloch_affine(channels.bit_flip(0.1))
check_close(M, np.diag([1, 0.8, 0.8]), "bit flip keeps x")
```

**Line by line.** By linearity, $\mathcal E\big(\frac12(I + \vec r\cdot\vec\sigma)\big) = \mathcal E(\tfrac I2) + \sum_jr_j\big[\mathcal E(\tfrac{I+\sigma_j}{2}) - \mathcal E(\tfrac I2)\big]$. The first term gives $\vec c$, and each bracket gives column $j$ of $M$. Evaluating the channel on the centre and the three positive axis states is therefore enough to determine it completely.
:::

## 22.3 Coherence times and the Lindblad equation

Continuous-time noise is described by the **Lindblad master equation** (Gorini, Kossakowski and Sudarshan 1976; Lindblad 1976), the most general Markovian evolution:

$$\frac{d\rho}{dt} = -i[H,\rho] + \sum_k\Big(L_k\rho L_k^\dagger - \tfrac12\{L_k^\dagger L_k,\rho\}\Big).$$

For a qubit, two jump operators describe most of the physics:

- **Energy relaxation**, $L_1 = \sqrt{1/T_1}\,\sigma_-$: the excited population decays as $e^{-t/T_1}$. Integrating for time $t$ gives amplitude damping with $\gamma = 1 - e^{-t/T_1}$.
- **Pure dephasing**, $L_\phi = \sqrt{1/(2T_\phi)}\,Z$: coherences decay as $e^{-t/T_\phi}$.

The total coherence time is

$$\frac{1}{T_2} = \frac{1}{2T_1} + \frac{1}{T_\phi},\qquad T_2\le2T_1.$$

**Measuring them.** $T_1$: prepare $\ket1$, wait, measure. $T_2$: prepare $\ket+$, wait, measure $X$ (a **Ramsey** experiment). Slow fluctuations of the qubit frequency (from $1/f$ noise, for example) make Ramsey fringes decay faster, with time $T_2^* < T_2$. A **Hahn echo** (a $\pi$ pulse half way) reverses the accumulated phase from static detunings and recovers $T_2$. Dynamical decoupling sequences (CPMG, XY4) extend this idea to filter out noise at higher frequencies.

Typical values in 2025–2026: superconducting transmons have $T_1$ and $T_2$ of 100–500 μs (with some above a millisecond), two-qubit gates of 20–100 ns and two-qubit error rates of 0.1–0.5 %; trapped ions have $T_2$ of seconds and two-qubit error rates around 0.1 % or below, with gates of tens to hundreds of μs; neutral atoms sit in between (Module 32).

:::quiz multi
Which statements are true?
- [x] $T_2$ can never exceed $2T_1$
- [x] A Hahn echo removes the effect of a detuning that is constant during each shot but varies from shot to shot
- [ ] Amplitude damping is a unital channel
- [x] Every Lindblad evolution over a fixed time is a quantum channel
- [ ] Dephasing changes the populations of $\ket0$ and $\ket1$
> Pure dephasing only shrinks the off-diagonal elements (the $x$ and $y$ components of the Bloch vector); populations are untouched. Energy relaxation shrinks the coherences too, at half its population decay rate, which gives the bound $T_2\le2T_1$.
:::

## 22.4 Coherent versus stochastic errors

Not all errors with the same single-step infidelity are equally harmful.

- A **stochastic** Pauli error (apply $X$ with probability $p$) adds probability: after $n$ steps the error probability is about $np$.
- A **coherent** error (always apply $R_x(\epsilon)$, an over-rotation) adds *amplitude*: after $n$ steps the rotation is $n\epsilon$ and the infidelity is $\sin^2(n\epsilon/2)\approx n^2\epsilon^2/4$, against $n\epsilon^2/4$ for the stochastic error with the same single-step infidelity $p = \sin^2(\epsilon/2)$.

Coherent errors are therefore far more dangerous in long circuits, and their worst case is hard to bound from average fidelities (the diamond-norm error of a coherent error is about $\sqrt{\text{infidelity}}$). **Pauli twirling** and **randomised compiling** (Wallman and Emerson 2016) insert random Pauli gates that are compiled away logically but turn any noise, on average, into a stochastic Pauli channel with the same average fidelity, which error correction and error mitigation handle much better.

:::exercise Coherent errors accumulate quadratically
Write `infidelity(n, eps, kind)` returning the probability of finding $\ket1$ after $n$ applications to $\ket0$ of (a) `kind="coherent"`: $R_x(\epsilon)$; (b) `kind="stochastic"`: the bit-flip channel with $p = \sin^2(\epsilon/2)$. Use density matrices for (b).

```python starter
import numpy as np

def infidelity(n, eps, kind):
    return 0.0
```

```python solution
import numpy as np
from qc import Rx, channels

def infidelity(n, eps, kind):
    rho = np.diag([1.0, 0.0]).astype(complex)
    if kind == "coherent":
        U = np.linalg.matrix_power(Rx(eps), n)
        rho = U @ rho @ U.conj().T
    else:
        ks = channels.bit_flip(np.sin(eps / 2) ** 2)
        for _ in range(n):
            rho = sum(K @ rho @ K.conj().T for K in ks)
    return float(np.real(rho[1, 1]))
```

```python tests
import numpy as np
eps = 0.01
check(np.isclose(infidelity(1, eps, "coherent"), infidelity(1, eps, "stochastic")), "same error after one step")
r_c = infidelity(100, eps, "coherent") / infidelity(10, eps, "coherent")
r_s = infidelity(100, eps, "stochastic") / infidelity(10, eps, "stochastic")
check(90 < r_c < 101, "coherent: 10 times the steps, about 100 times the error")
check(9 < r_s < 10.1, "stochastic: 10 times the steps, about 10 times the error")
check(infidelity(100, eps, "coherent") > 9 * infidelity(100, eps, "stochastic"), "after 100 steps the coherent error is about n = 100 times worse")
```

**Line by line.** For the coherent case, $n$ rotations by $\epsilon$ combine into one rotation by $n\epsilon$, and the population of $\ket1$ is $\sin^2(n\epsilon/2)$. For the stochastic case, each application of the bit-flip channel shrinks the $z$ component by $1 - 2p$, so the population is $\frac12(1 - (1-2p)^n)\approx np$. With equal one-step errors, the ratio after $n$ steps is about $n$: here 100.
:::

## 22.5 Gate fidelities, SPAM and leakage

- **Process fidelity** $F_{\mathrm{pro}}$ compares Choi states; the **average gate fidelity** over pure inputs is $F_{\mathrm{avg}} = \frac{dF_{\mathrm{pro}}+1}{d+1}$. The **error rate** usually quoted is $1 - F_{\mathrm{avg}}$, measured with randomised benchmarking (Module 25).
- **SPAM errors**: state preparation and measurement errors. Readout misassigns outcomes with probabilities $P(1|0)$ and $P(0|1)$, typically 0.5–2 %; this can be corrected on average by inverting the confusion matrix (Module 25).
- **Leakage**: the physical system has more than two levels (a transmon's $\ket2$, an atom's other hyperfine states). Leaked population leaves the qubit space entirely, behaves unlike any Pauli error, and needs special handling in error correction.
- **Crosstalk and correlated errors**: gates on one qubit disturb neighbours; cosmic rays can cause bursts of correlated errors across a superconducting chip. Error correction assumes errors are mostly local and independent, so these matter a great deal.

Try noise on a circuit: turn on the depolarising noise and the readout error below, and watch the Bell-state correlations degrade. The composer switches to density-matrix simulation.

:::composer n=2 noise=1 panels=probs,state,bloch panel=probs
h q[0];
cx q[0],q[1];
measure q[0] -> c[0];
measure q[1] -> c[1];
:::

## 22.6 Undoing noise? Almost never, and when you can

A rotation by mistake can be undone by the opposite rotation. Can a noise channel be undone in the same way, by another *channel*?

**Theorem.** A channel has an inverse that is also a channel only if it's a unitary rotation (or adds a fresh ancilla). Real noise loses information to the environment, and nothing you do to the qubit alone brings it back.

You see it on the Bloch ball: noise makes the ball *smaller*, and the trace distance between two states can only fall under any channel. An inverse would have to make it grow. **Data processing never makes states easier to distinguish.**

Three escapes, each with its price:

1. **Mitigation** (Module 25): apply the *mathematical* inverse, which has negative "probabilities", by sampling and signs. It costs more shots, and corrects averages only.
2. **Encoding** (Module 23): spread the state over several qubits *before* the noise, so that the environment learns nothing about it. Then recovery is possible.
3. **Erasures:** if you know *when and where* a qubit was lost, much more can be saved. Some platforms are built so that most errors announce themselves.

:::quiz single
Two states have trace distance 0.8. After some noise it's 0.3. Can any later operation bring it back to 0.8?
- [ ] Yes, by repeating the noise backwards
- [ ] Yes, with a strong enough amplifier
- [x] No: no channel increases the trace distance
- [ ] Only for pure states
> An amplifier would be a kind of cloning machine. The noise has made the states harder to tell apart for good.
:::

:::exercise The inverse that isn't a channel
The depolarising channel shrinks the Bloch ball by $f = 1-p$: $\mathcal E(\rho) = f\rho + (1-f)I/2$. Write `invert(rho, f)`, the mathematical inverse. Then `negativity(f)`: apply the inverse with factor $f$ to one half of a Bell pair and return the smallest eigenvalue of the result. A negative one proves that the inverse is no physical process.
:::hint Hint
For the second part work on the $4\times4$ matrix: $\mathcal E^{-1}(\rho_{AB}) = \tfrac1f\rho_{AB} - \tfrac{1-f}{f}\,\tfrac I2\otimes\rho_B$, acting on qubit $A$.
:::

```python starter
import numpy as np
from qc import bell, density, partial_trace

def invert(rho, f):
    return rho

def negativity(f):
    return 0.0
```

```python solution
import numpy as np
from qc import bell, density, partial_trace

def invert(rho, f):
    return (rho - (1 - f) * np.eye(2) / 2) / f

def negativity(f):
    rho = density(bell(0))
    rho_b = partial_trace(rho, keep=[1])
    out = (rho - (1 - f) * np.kron(np.eye(2) / 2, rho_b)) / f
    return np.linalg.eigvalsh(out)[0]
```

```python tests
import numpy as np
from qc import ket, density
psi = density((ket("0") + 0.4j * ket("1")) / np.hypot(1, 0.4))
noisy = 0.7 * psi + 0.3 * np.eye(2) / 2
check_close(invert(noisy, 0.7), psi, "as mathematics, the inverse works")
check_close(negativity(1.0), 0, "no noise: the identity is a fine channel")
check(negativity(0.7) < -0.05, "for f = 0.7 a negative 'probability' appears")
check_close(negativity(0.5), (1 - 2) / 4, "smallest eigenvalue (1 - 1/f) / 4")
```

**Line by line.** Solve $\sigma = f\rho+(1-f)I/2$ for $\rho$. Applied to a *single* qubit that came out of the channel, everything looks fine. The test with half of an entangled pair is stricter: a true channel must keep that state positive as well (**complete positivity**). It doesn't, so no apparatus can do it. Error cancellation in Module 25 samples exactly this negative quantity, and the sampling cost is the price.
:::

## This module on one page

- $\mathcal E(\rho) = \sum_kK_k\rho K_k^\dagger$ with $\sum_kK_k^\dagger K_k = I$.
- $T_1$: loss of energy. $T_2$: loss of phase. Always $T_2\le2T_1$.
- Random errors add up in probability, coherent ones in amplitude.
- The same average fidelity can hide very different worst cases.
- Preparation and measurement make errors too, and leakage leaves the qubit altogether.

**Common mistakes**

| Mistake | Better |
|---|---|
| "All noise is depolarising" | a model for convenience; look at the real one |
| Kraus operators are unique | many sets describe the same channel |
| Fidelity 99.9 % means failure 0.1 % per circuit | per gate! Multiply by the number of gates |

## Challenge questions

**1.** Derive the Kraus operators of amplitude damping from a Stinespring dilation: a qubit interacting with an environment qubit in $\ket0$ via a partial swap $\ket{10}\mapsto\sqrt{1-\gamma}\ket{10} + \sqrt\gamma\ket{01}$.

:::answer Answer
The unitary acts as $\ket{00}\mapsto\ket{00}$ and $\ket{10}\mapsto\sqrt{1-\gamma}\ket{10} + \sqrt\gamma\ket{01}$ (system first, environment second). Then $K_0 = (I\otimes\bra0)U(I\otimes\ket0)$ maps $\ket0\mapsto\ket0$ and $\ket1\mapsto\sqrt{1-\gamma}\ket1$, which is $\mathrm{diag}(1,\sqrt{1-\gamma})$. $K_1 = (I\otimes\bra1)U(I\otimes\ket0)$ maps $\ket0\mapsto0$ and $\ket1\mapsto\sqrt\gamma\ket0$, which is $\sqrt\gamma\,\ketbra01$. Physically, the qubit's excitation leaks into the environment with probability $\gamma$, and the environment "knows" whether it happened.
:::

**2.** Show that the depolarising channel with $p = 1$ cannot be written with fewer than 4 Kraus operators, using the Choi matrix.

:::answer Answer
For $p = 1$ the channel maps every state to $I/2$, so its Choi matrix is $J = \sum_{ij}\mathcal E(\ketbra ij)\otimes\ketbra ij = \sum_i\frac I2\otimes\ketbra ii = \frac12 I_4$. The minimal number of Kraus operators equals the rank of the Choi matrix (the Kraus operators correspond to a decomposition of $J$ into rank-one terms). Here $J$ has rank 4, so at least 4 Kraus operators are needed, such as $\frac12\{I,X,Y,Z\}$.
:::

**3.** A transmon has $T_1 = 200$ μs and $T_\phi = 300$ μs. What is $T_2$, and what is the idle error probability of an averaged pure state during a 1 μs wait?

:::answer Answer
$\frac1{T_2} = \frac1{400} + \frac1{300} = \frac{7}{1200}$, so $T_2\approx171$ μs. For short times, amplitude damping with $\gamma\approx t/T_1$ has process fidelity $\frac14(1+\sqrt{1-\gamma})^2\approx1-\frac\gamma2$, and pure dephasing that multiplies coherences by $e^{-t/T_\phi}$ has process fidelity $\frac12(1+e^{-t/T_\phi})\approx1-\frac{t}{2T_\phi}$. With $F_{\mathrm{avg}} = \frac{2F_{\mathrm{pro}}+1}{3}$, the average idle error is about $\frac{t}{3T_1}+\frac{t}{3T_\phi} = \frac1{600}+\frac1{900}\approx2.8\times10^{-3}$ for $t = 1$ μs, while the worst-case input (an equatorial state) loses about $t/T_2\approx6\times10^{-3}$. Long idles are why compilers schedule gates densely and insert dynamical decoupling during waits.
:::

## Plan your project: characterise a qubit

You will run the three standard coherence experiments on a simulated qubit and extract $T_1$, $T_2^*$, the detuning and $T_2$ from fits, as an experimental group does on day one with a new device.

**The model.** Lindblad equation with $T_1 = 50$ μs, $T_\phi = 60$ μs (so $T_2 = 37.5$ μs), a deliberate Ramsey detuning $\Delta = 0.3$ rad/μs, and quasi-static frequency noise: each shot has an extra detuning $\delta\sim\mathcal N(0, \sigma^2)$ with $\sigma = 0.09$ rad/μs, constant during the shot. Each point is measured with 400 shots.

**What to build.**

1. `evolve(rho, H, tau)`: integrate the Lindblad equation with `scipy.integrate.solve_ivp`.
2. Three experiments, each averaging over 30 samples of $\delta$ and adding binomial shot noise:
   - $T_1$: start in $\ket1$, wait $\tau$, record $P(1)$;
   - Ramsey: start in $\ket+$, evolve with $H = \frac{\Delta+\delta}{2}Z$ for $\tau$, record $P(+)$;
   - Echo: as Ramsey without $\Delta$, but apply $X$ at $\tau/2$.
3. Fits: $Ae^{-\tau/T_1}+B$; for Ramsey $Ae^{-(\tau/T)^2}\cos(\omega\tau+\phi)+B$ (Gaussian decay from quasi-static noise); for echo $\frac12 + Ae^{-\tau/T_2}$ (the offset ½ is known).

**Plan before you code.** Why does quasi-static noise give a Gaussian rather than exponential Ramsey decay? Why does the echo cancel $\delta$ but not $T_\phi$? Which parameters of the fit are strongly correlated, and how does fixing the known offset help?

**Milestones.** (1) Lindblad integrator, checked against $e^{-t/T_1}$ and $e^{-t/T_2}$. (2) The three data sets. (3) Fits with uncertainties.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import curve_fit

sm = np.array([[0, 1], [0, 0]], complex)               # sigma_minus = |0><1|
Z = np.diag([1.0, -1]).astype(complex); X = np.array([[0, 1], [1, 0]], complex)
Hd = np.array([[1, 1], [1, -1]]) / np.sqrt(2)           # rotate X basis to Z basis
T1, Tphi = 50.0, 60.0
T2 = 1 / (1 / (2 * T1) + 1 / Tphi)
Ls = [np.sqrt(1 / T1) * sm, np.sqrt(1 / (2 * Tphi)) * Z]


def evolve(rho, H, tau):
    if tau == 0:
        return rho
    def rhs(t, y):
        r = y.reshape(2, 2)
        d = -1j * (H @ r - r @ H)
        for L in Ls:
            LdL = L.conj().T @ L
            d += L @ r @ L.conj().T - 0.5 * (LdL @ r + r @ LdL)
        return d.ravel()
    return solve_ivp(rhs, (0, tau), rho.ravel().astype(complex), rtol=1e-8, atol=1e-10).y[:, -1].reshape(2, 2)


rng = np.random.default_rng(5)
sigma, Delta, shots, nreal = 0.09, 0.3, 400, 30
plus = np.full((2, 2), 0.5, complex)


def measure(p):
    return rng.binomial(shots, min(max(p, 0.0), 1.0)) / shots


def t1_experiment(taus):
    return np.array([measure(evolve(np.diag([0, 1]).astype(complex), 0 * Z, t)[1, 1].real) for t in taus])


def ramsey_experiment(taus, deltas):
    return np.array([measure(np.mean([(Hd @ evolve(plus, 0.5 * (Delta + d) * Z, t) @ Hd)[0, 0].real for d in deltas])) for t in taus])


def echo_experiment(taus, deltas):
    out = []
    for t in taus:
        ps = []
        for d in deltas:
            H = 0.5 * d * Z
            r = evolve(plus, H, t / 2)
            r = evolve(X @ r @ X, H, t / 2)
            ps.append((Hd @ r @ Hd)[0, 0].real)
        out.append(measure(np.mean(ps)))
    return np.array(out)


deltas = rng.normal(0, sigma, nreal)
ta = np.linspace(0, 150, 31)
p1 = t1_experiment(ta)
(A, T1_fit, B), cov = curve_fit(lambda t, A, T, B: A * np.exp(-t / T) + B, ta, p1, p0=(1, 40, 0))
print(f"T1  = {T1_fit:.1f} ± {np.sqrt(cov[1, 1]):.1f} us   (true {T1})")

tr = np.linspace(0, 60, 61)
pr = ramsey_experiment(tr, deltas)
ramsey = lambda t, A, T, w, ph, B: A * np.exp(-(t / T) ** 2) * np.cos(w * t + ph) + B
par, cov = curve_fit(ramsey, tr, pr, p0=(0.5, 15, 0.3, 0, 0.5))
print(f"T2* = {abs(par[1]):.1f} ± {np.sqrt(cov[1, 1]):.1f} us, detuning {par[2]:.3f} rad/us (true {Delta})")

te = np.linspace(0, 150, 31)
pe = echo_experiment(te, deltas)
(A3, T2_fit), cov = curve_fit(lambda t, A, T: 0.5 + A * np.exp(-t / T), te, pe, p0=(0.5, 30))
print(f"T2  = {T2_fit:.1f} ± {np.sqrt(cov[1, 1]):.1f} us   (true {T2:.1f})")
```

**`evolve`.** The right-hand side is the Lindblad equation written for the flattened $2\times2$ matrix. `solve_ivp` with tight tolerances is accurate to $10^{-8}$; a quick check is that free decay from $\ket1$ gives $e^{-t/T_1}$ and from $\ket+$ gives coherences $\frac12e^{-t/T_2}$.

**Measurements.** Measuring $X$ is done by rotating with $H$ and reading the $\ket0$ population. `measure` turns the exact probability into a finite-shot estimate.

**Ramsey.** Each shot precesses at $\Delta+\delta$; averaging $\cos((\Delta+\delta)\tau)$ over Gaussian $\delta$ gives $\cos(\Delta\tau)\,e^{-\sigma^2\tau^2/2}$: Gaussian decay with $T_2^*\approx\sqrt2/\sigma\approx15.7$ μs, on top of the slower exponential $e^{-\tau/T_2}$. The fitted $T_2^*$ comes out near 14 μs. The fringe frequency gives the detuning to within a few hundredths of a rad/μs: the 30 sampled detunings have a non-zero mean, which shifts the observed frequency, just as slow drifts do in a real experiment.

**Echo.** The $X$ pulse maps the phase accumulated in the first half, $\delta\tau/2$, to its negative, and the second half adds $\delta\tau/2$ again: the quasi-static part cancels for every shot. Fast (Markovian) dephasing from $T_\phi$ is not cancelled, because it is uncorrelated between the two halves. The echo therefore measures $T_2$. Fixing the offset at the known value ½ removes the strong correlation between offset and decay time, which otherwise biases $T_2$ with this amount of shot noise.

**Results.** $T_1\approx50$ μs, $T_2^*\approx14$ μs (dominated by low-frequency noise), $T_2\approx37$ μs, each within a few μs: the gap between $T_2^*$ and $T_2$ is the signature of slow noise, and it tells the experimentalist that dynamical decoupling will help.
:::

## The research frontier

- **Non-Markovian and correlated noise**: process tensors and spectroscopy of noise correlations, and their effect on error-correction thresholds; mitigation of cosmic-ray bursts with gap-engineered superconductors.
- **Erasure qubits**: designing hardware so that the dominant error *announces itself* (as a leak to a detectable state), which roughly doubles the code distance's effectiveness (Wu, Kolkowitz, Puri and Thompson 2022), now demonstrated with neutral atoms and dual-rail superconducting qubits.
- **Biased-noise qubits**: cat qubits suppress bit flips exponentially, leaving mostly phase flips, which repetition-like codes correct cheaply (Module 24).

**Read next.** Nielsen and Chuang, Chapter 8. Krantz et al., "A quantum engineer's guide to superconducting qubits", *Appl. Phys. Rev.* 6, 021318 (2019). Wallman and Emerson, "Noise tailoring for scalable quantum computation via randomized compiling", *PRA* 94, 052325 (2016).

## Five books, one chapter

:::merge
all: Any noise is a completely positive map with Kraus operators, and a few standard channels cover most cases.
nc | is the classic account: three equivalent pictures, examples on the Bloch ball, and limits of the formalism.
gentle | treats decoherence as entanglement with an environment you can't see.
hidary | mentions noise where it explains the machines.
differ: Books call the same channel by different parameters. A "depolarising probability $p$" may include or exclude the identity part, a factor of 4/3 for one qubit. Always look at how much the Bloch vector shrinks.
:::

**Further reading on this topic**

:::books
preskill | Chapter 3 | Channels, master equations and decoherence
wilde | Chapter 4 | The noisy quantum theory, systematically
:::
