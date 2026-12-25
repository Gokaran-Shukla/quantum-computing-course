---
title: "Real-World Applications, Counted to the End"
part: Part VIII · The Complete Picture
focus: ★★★ In depth
time: 11 h
summary: From "exponential speed-up" to hours and kilowatts. What end-to-end means; Monte Carlo and finance by amplitude estimation; loading data and what a quantum memory would cost; thermal states and Gibbs sampling; continuous optimisation; and a method for calculating the point at which a quantum computer really becomes faster. Project - price an option on a quantum computer, and find out when that pays
tag: Take a promised speed-up, count every step, and see what's left.
first: 1,2,5
---

Whether a quantum algorithm is useful isn't decided by its most beautiful step, but by the sum of all steps. This module goes through typical applications outside physics and chemistry, and teaches the most valuable skill in the field today: honest accounting.

:::start
plain: An aeroplane is ten times faster than a train. But if you count the way to the airport, the security check and the wait for your luggage, the train often wins on short trips. This module does that calculation for quantum algorithms.
can: list all the costs of an algorithm
can: explain quantum Monte Carlo integration
can: calculate a break-even point
words: end-to-end complexity, amplitude estimation, Monte Carlo method, quantum memory, Gibbs state, break-even point, clock speed, dequantisation
:::

## 38.1 What "end to end" means

Five questions, to be asked about every claimed application:

1. **What exactly is the problem**, with numbers? (Not "optimise traffic", but "find a plan for 500 lorries that's at most 2 % worse than the best".)
2. **How does the data get in?** Loading $N$ numbers generally costs $N$ steps.
3. **How often must it run?** Every measurement yields a few bits. An accuracy $\epsilon$ needs $1/\epsilon$ or $1/\epsilon^2$ repetitions.
4. **What does one run cost** in logical qubits and $T$ gates, and in seconds?
5. **What can the best classical method do?** Including approximations that are good enough, and running on a thousand processors.

The survey of Dalzell and others is organised by precisely these questions. Its result, in brief: there are convincing cases (simulating quantum systems, cryptanalysis), and many more where the advantage is only quadratic, or depends on conditions that aren't fulfilled in practice.

:::quiz single
An article claims: "Our quantum algorithm solves linear systems with $N$ unknowns in time $\log N$. Therefore we can solve $10^{12}$ equations of a climate model in a second." Which question hits the weakest point?
- [ ] How many qubits does it take?
- [x] How does the right-hand side get in, and how do $10^{12}$ results get out?
- [ ] Is the matrix Hermitian?
- [ ] What's the clock speed?
> All the questions are allowed. But input and output alone already need $10^{12}$ steps. The algorithm is only of use if the data follow from a short formula and few numbers are wanted.
:::

## 38.2 Monte Carlo with a square root

Many quantities are averages over random events: the risk of a loan, the price of an option, the dose behind a shield. The classical method draws samples. Its error falls like $\sigma/\sqrt M$: **ten times more accurate costs a hundred times more.**

Quantum amplitude estimation (Module 17) needs only about $\sigma/\epsilon$ calls of the model: ten times more accurate costs *ten* times more. For that, the model must run as a unitary $\mathcal A$ that prepares

$$\mathcal A\ket0 = \sum_x\sqrt{p(x)}\,\ket x\Big(\sqrt{1-f(x)}\,\ket0+\sqrt{f(x)}\,\ket1\Big),$$

with a function scaled to $0\le f\le1$. The probability of the last qubit being 1 is the wanted average $\mathbb E[f]$. Any classical simulation program can be turned into such an $\mathcal A$, by reversible computing.

**The catch.** The classical samples can be drawn on a thousand machines at the same time. Amplitude estimation is a *long coherent* computation: $1/\epsilon$ calls one after the other. So the parallel classical computer competes with a serial quantum one.

:::exercise Encode an average
Write `encode(p, f)`: for probabilities `p` (length $2^n$) and function values `f` in $[0,1]$ return the state vector $\mathcal A\ket0$ on $n+1$ qubits (the last qubit is the ancilla). Then `mean_from_state(psi)`: read off $\mathbb E[f]$. And `calls(sigma, eps, quantum)`: $\lceil(\sigma/\epsilon)^2\rceil$ classically, $\lceil\pi\sigma/\epsilon\rceil$ quantum mechanically (a rough rule).

```python starter
import numpy as np

def encode(p, f):
    return np.kron(np.sqrt(p), [1.0, 0.0])

def mean_from_state(psi):
    return 0.0

def calls(sigma, eps, quantum):
    return int(np.ceil(sigma / eps))
```

```python solution
import numpy as np

def encode(p, f):
    p, f = np.asarray(p, dtype=float), np.asarray(f, dtype=float)
    return np.stack([np.sqrt(p * (1 - f)), np.sqrt(p * f)], axis=1).reshape(-1)

def mean_from_state(psi):
    return float(np.sum(np.abs(psi[1::2]) ** 2))

def calls(sigma, eps, quantum):
    return int(np.ceil(np.pi * sigma / eps - 1e-9) if quantum else np.ceil((sigma / eps) ** 2 - 1e-9))
```

```python tests
import numpy as np
rng = np.random.default_rng(2)
p = rng.random(16); p /= p.sum(); f = rng.random(16)
psi = encode(p, f)
check_close(np.linalg.norm(psi), 1, "a normalised state on 5 qubits")
check_close(mean_from_state(psi), p @ f, "the ancilla carries the average")
check(calls(1, 0.1, False) == 100 and calls(1, 0.1, True) == 32, "error 0.1")
check(calls(1, 1e-4, False) / calls(1, 1e-4, True) > 3000, "error 1e-4: thousands of times fewer calls")
```

**Line by line.** `stack` with `axis=1` puts the two ancilla amplitudes for the same $x$ next to each other, so the ancilla is the last qubit. Every odd index has ancilla = 1. The comparison of calls says nothing about *time* yet: that's section 38.5.
:::

## 38.3 Loading data and quantum memory

Algorithms for data analysis often assume **QRAM**, a memory that can be asked in superposition: $\sum_i\alpha_i\ket i\ket0\to\sum_i\alpha_i\ket i\ket{d_i}$. Is that realistic?

- **As a circuit**, one question to a table with $N$ entries costs about $N$ gates (QROM). Time can be exchanged for ancillas, but the product remains of the order of $N$.
- **As hardware** ("bucket brigade"), a tree of $N$ quantum switches answers in time $\log N$. The good news: only about $\log^2N$ switches must work without error for one question. The bad news: with error correction, all $N$ must be kept active, and that's a machine as large as the memory.

A fair comparison then gives the *classical* opponent $N$ processors as well, and such a machine does a lot in $\log N$ steps, too. Consequence: **big data is, for now, the worst field for quantum computers.** The best is small data with a big computation behind it: a molecule, a number to be factored, a short formula with a huge search space.

:::quiz single
Which problem fits a quantum computer best?
- [ ] Search $10^{15}$ web pages for a word
- [ ] Add up the sales of a supermarket chain
- [x] Calculate the ground-state energy of a molecule that's described by 200 numbers
- [ ] Train a language model on all of the web
> Little input, an exponentially large space inside, a single number as output.
:::

## 38.4 Thermal states and optimisation

**Gibbs sampling.** Nature is at temperature $T$, not in the ground state: $\rho = e^{-\beta H}/Z$. A quantum computer can cool a simulated system in the way that nature does, by coupling it to a bath. Since 2023 there are algorithms (Chen, Kastoryano, Brandão, Gilyén and others) that imitate this exactly, a quantum version of the Metropolis method. How *long* cooling takes depends on the system, as in nature: glasses take for ever.

Classical optimisation uses the same tool: at low temperature, $e^{-\beta H}$ is concentrated on good solutions.

**Continuous optimisation.** In linear and semidefinite programming, two families of quantum algorithms speed up steps of classical methods: *interior point* methods with quantum linear solvers, and *multiplicative weights* with Gibbs states. The speed-ups are polynomial, and depend on quantities such as condition numbers, which become bad just where the solution is approached. A careful estimate for portfolio optimisation (Dalzell and others, 2023) found that the quantum version would be slower than an ordinary laptop at all realistic sizes.

:::exercise A thermal state by purification
The **thermofield double** state $\ket{\mathrm{TFD}} = \tfrac1{\sqrt Z}\sum_ke^{-\beta E_k/2}\ket k\ket{\bar k}$ is a pure state on two copies, whose half is the thermal state (Module 21). Write `gibbs(H, beta)`, the density matrix, and `tfd(H, beta)`, the vector of length $d^2$, as $\tfrac1{\sqrt Z}\,(e^{-\beta H/2}\otimes I)\sum_i\ket i\ket i$.

```python starter
import numpy as np
from scipy.linalg import expm

def gibbs(H, beta):
    return np.eye(len(H)) / len(H)

def tfd(H, beta):
    return np.eye(len(H)).reshape(-1) / np.sqrt(len(H))
```

```python solution
import numpy as np
from scipy.linalg import expm

def gibbs(H, beta):
    r = expm(-beta * np.asarray(H))
    return r / np.trace(r)

def tfd(H, beta):
    v = expm(-beta * np.asarray(H) / 2).reshape(-1)
    return v / np.linalg.norm(v)
```

```python tests
import numpy as np
from qc import pauli, partial_trace, density
H = -pauli("ZZ") - 0.7 * (pauli("XI") + pauli("IX"))
r = gibbs(H, 0.9)
check_close(np.trace(r), 1, "trace 1")
check_close(partial_trace(density(tfd(H, 0.9)), keep=[0, 1]), r, "half of the pure state is thermal")
e = np.linalg.eigvalsh(H)
check_close(np.trace(H @ gibbs(H, 40)).real, e[0], "very cold: the ground-state energy", tol=1e-6)
check_close(gibbs(H, 0), np.eye(4) / 4, "infinitely hot: complete disorder")
```

**Line by line.** The matrix $e^{-\beta H/2}$, read as a vector (row index = first copy), *is* the state: $(M\otimes I)\sum\ket i\ket i$ has the coefficient matrix $M$. Its partial trace is $MM^\dagger = e^{-\beta H}$. Preparing this state is a common way to thermal expectation values on small machines.
:::

## 38.5 The break-even point

Now to the calculation that decides everything. Let the classical method need $C(n)$ steps of time $t_c$, on $P$ processors, and the quantum method $Q(n)$ steps of time $t_q$. The quantum computer is faster if

$$Q(n)\,t_q\ <\ \frac{C(n)\,t_c}P .$$

For a **quadratic** speed-up, $Q = \sqrt C$, it follows that

$$C\ >\ \Big(\frac{P\,t_q}{t_c}\Big)^2,\qquad\text{and the running time at that point is}\quad T_{\min} = \frac{P\,t_q^2}{t_c} .$$

**Put in numbers.** An error-corrected logical operation takes about 10 µs, and one step of an algorithm needs perhaps $10^4$ of them: $t_q = 0.1$ s. Classically, such a step takes $10^{-7}$ s, say. With a single processor: $T_{\min} = 0.01/10^{-7} = 10^5$ s, about a day. With $P = 10^4$ processors: 30 years.

| Speed-up | $T_{\min}$ for $P = 1$ | for $P = 10^4$ |
|---|---|---|
| quadratic, $C = Q^2$ | 1 day | 30 years |
| cubic, $C = Q^3$ | 100 s | 3 hours |
| quartic, $C = Q^4$ | 10 s | 4 minutes |
| exponential | seconds | seconds |

This is the message of a much-cited article by Babbush and others (2021): **look beyond quadratic speed-ups.** It isn't a law of nature. Faster codes and faster hardware shift the numbers. But anyone who claims a practical advantage must do this calculation.

:::exercise Calculate the crossing
Write `break_even(power, t_q, t_c, P=1)` for $C = Q^{\text{power}}$. Return the pair (number of quantum steps $Q$ at the crossing, running time in seconds). Condition: $Q\,t_q = Q^{\text{power}}t_c/P$.

```python starter
def break_even(power, t_q, t_c, P=1):
    return 1.0, t_q
```

```python solution
def break_even(power, t_q, t_c, P=1):
    Q = (P * t_q / t_c) ** (1 / (power - 1))
    return Q, Q * t_q
```

```python tests
check_close(break_even(2, 0.1, 1e-7), (1e6, 1e5), "quadratic: a million steps, about a day", tol=1e-3)
check_close(break_even(2, 0.1, 1e-7, 1e4)[1] / 3.15e7, 31.7, "with 10^4 processors: about 30 years", tol=0.2)
check_close(break_even(4, 0.1, 1e-7)[1], 10, "quartic: ten seconds", tol=1e-6)
check(break_even(2, 1e-3, 1e-7)[1] < 60, "a hundred times faster gates: ten thousand times earlier")
```

**Line by line.** Divide by $Q$ and take the root. For the quadratic case the time at the crossing goes with $t_q^2$: hardware that's a hundred times faster lets you win ten thousand times earlier. That's why the clock speed is as important as the number of qubits.
:::

:::quiz multi
Which developments make quadratic speed-ups useful sooner?
- [x] Faster logical gates
- [ ] Faster classical processors
- [x] Fewer gates per step of the algorithm
- [x] Running several quantum computers in parallel on independent parts
> Parallel quantum machines help, although Grover-type algorithms parallelise badly: $k$ machines give only a factor $\sqrt k$.
:::

## 38.6 A map of applications

| Field | Speed-up | State of affairs |
|---|---|---|
| Quantum chemistry, materials, spin models | probably exponential in special cases | best candidate; costs fall steadily |
| Cryptanalysis (RSA, elliptic curves) | superpolynomial | certain, once the machines exist; protection: post-quantum cryptography |
| Particle and nuclear physics | probably exponential for dynamics | early estimates, very high costs |
| Combinatorial optimisation | quadratic, sometimes more | break-even far away; heuristics open |
| Finance (Monte Carlo) | quadratic | about a thousand times faster logical clock needed in published estimates |
| Differential equations | polynomial, rarely more | depends on input and output |
| Machine learning with classical data | small or unclear | often dequantised |

:::quiz single
Why is breaking RSA called a "certain" application, although nobody wants it?
- [ ] Because it's already been done
- [x] Because input and output are tiny, the speed-up is superpolynomial, and no classical method comes near
- [ ] Because it needs few qubits
- [ ] Because it's legal
> It passes all five questions of section 38.1. That's rare.
:::

## This module on one page

- End to end: problem, input, repetitions, cost per run, best rival.
- Amplitude estimation: $1/\epsilon$ instead of $1/\epsilon^2$, but serial.
- Loading costs as much as reading.
- Quadratic: the break-even time grows with $P\,t_q^2/t_c$.
- Little input, big computation, small output: that's where to look.

**Common mistakes**

| Mistake | Better |
|---|---|
| Comparing numbers of steps | compare seconds, and money |
| Comparing with an old classical method | ask a specialist of that field |
| "Heuristic, so perhaps exponential" | say: unknown |

## Challenge questions

1. A classical computation is perfectly parallel, a Grover search isn't. With $k$ quantum computers, how much faster does a search among $N$ items become?

:::answer Answer
Divide the items into $k$ parts. Each machine searches $N/k$ items in time $\sqrt{N/k}$. So the gain is only $\sqrt k$, and that's optimal (Zalka, 1999). The total number of oracle calls even grows, from $\sqrt N$ to $\sqrt{kN}$. For the classical search, $k$ machines are $k$ times faster. Parallelism therefore favours the classical side.
:::

2. When is amplitude estimation *worse* than ordinary sampling, even if a quantum call costs the same as a classical one?

:::answer Answer
When low accuracy is enough. Classical: $\sigma^2/\epsilon^2$ calls, quantum: $c\,\sigma/\epsilon$ with a constant $c$ of about 3 to 30, depending on the method and on the wanted reliability. For $\sigma/\epsilon<c$ classical sampling wins. The output of the project shows it: with 155 calls the quantum error is larger.
:::

## Plan your project: an option price, end to end

**The brief.** A European call option pays the amount by which a share price exceeds a fixed value after one year. Its exact value is known (Black and Scholes), so you can check everything. Put the price distribution on 8 qubits, estimate the value with ordinary Monte Carlo and with (sampled) amplitude estimation, compare the errors for equal numbers of model calls, and finally calculate the accuracy at which a quantum computer would be faster *in seconds*.

**Plan before you code.**

- How do you scale the pay-off to a probability between 0 and 1? What does the scale do to the error?
- Phase estimation gives $m$ with a known distribution. You can sample that directly instead of simulating the circuit. How does an estimate of $a$ follow from $m$?
- How do you make the result robust against the occasional outlier?

**Milestones.** Exact value → grid and amplitude $a$ → Monte Carlo → amplitude estimation with the median of five runs → error table → break-even.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from math import erf, exp, log, pi, sqrt

S0, K, r, sigma, T = 100.0, 105.0, 0.02, 0.25, 1.0   # a European call option
cdf = lambda x: (1 + erf(x / sqrt(2))) / 2
d1 = (log(S0 / K) + (r + sigma ** 2 / 2) * T) / (sigma * sqrt(T))
exact = S0 * cdf(d1) - K * exp(-r * T) * cdf(d1 - sigma * sqrt(T))
print(f"Black-Scholes value: {exact:.4f}")

n = 8                                                # price grid on 8 qubits
z = np.linspace(-4, 4, 2 ** n)
prob = np.exp(-z ** 2 / 2); prob /= prob.sum()
payoff = exp(-r * T) * np.maximum(S0 * np.exp((r - sigma ** 2 / 2) * T + sigma * sqrt(T) * z) - K, 0)
scale = payoff.max()
a = float(prob @ (payoff / scale))                   # amplitude^2 of the "good" ancilla state
print(f"value on the 8-qubit grid: {a * scale:.4f}   (probability to estimate: a = {a:.5f}, scale {scale:.1f})")

def monte_carlo(samples, rng):
    return payoff[rng.choice(len(z), samples, p=prob)].mean()

def amplitude_estimation(t, rng, repeats=5):
    """Sample phase estimation of Grover's operator with t ancillas; median of several runs."""
    M, theta = 2 ** t, np.arcsin(sqrt(a)) / pi
    m = np.arange(M)
    out = []
    for _ in range(repeats):
        w = theta if rng.random() < 0.5 else 1 - theta
        delta = w - m / M
        s = np.sin(pi * delta)
        p = np.where(np.abs(s) < 1e-12, 1.0, (np.sin(M * pi * delta) / np.where(np.abs(s) < 1e-12, 1, s) / M) ** 2)
        out.append(scale * np.sin(pi * rng.choice(M, p=p / p.sum()) / M) ** 2)
    return np.median(out), repeats * (2 * M - 1)     # estimate, uses of the state preparation

rng = np.random.default_rng(3)
print("\n  uses of the model   Monte Carlo error   quantum error")
for t in (4, 6, 8, 10, 12):
    q = [amplitude_estimation(t, rng) for _ in range(60)]
    uses = q[0][1]
    mc = [monte_carlo(uses, rng) for _ in range(60)]
    err = lambda v: np.sqrt(np.mean((np.array(v) - a * scale) ** 2))
    print(f"{uses:14d}       {err(mc):12.4f}      {err([x[0] for x in q]):12.4f}")

print("\nHow accurate must the answer be before the quantum machine is faster?")
std = np.sqrt(prob @ payoff ** 2 - (a * scale) ** 2)
for name, t_quantum, t_classical in (("logical gates at 10 us, 10^4 per use", 1e4 * 1e-5, 1e-9),
                                     ("ten thousand times better          ", 1e4 * 1e-9, 1e-9)):
    c_mc, c_q = std ** 2 * t_classical, 5 * 2 * pi * sqrt(a * (1 - a)) * scale * t_quantum
    eps = c_mc / c_q                                 # c_mc / eps^2 = c_q / eps
    print(f"  {name}: error below {eps:.1e}, running time then {c_q / eps:.1e} s")
```

Output:

```text
Black-Scholes value: 8.6990
value on the 8-qubit grid: 8.6941   (probability to estimate: a = 0.05415, scale 160.5)

  uses of the model   Monte Carlo error   quantum error
           155             1.3086            3.1974
           635             0.6099            0.7843
          2555             0.2860            0.1230
         10235             0.1458            0.1122
         40955             0.0805            0.0119

How accurate must the answer be before the quantum machine is faster?
  logical gates at 10 us, 10^4 per use: error below 2.2e-09, running time then 5.1e+10 s
  ten thousand times better          : error below 2.2e-05, running time then 5.1e+02 s
```

**Line by line.**

- `exact` is the Black–Scholes formula, the reference.
- The grid: $2^8$ points between $\pm4$ standard deviations. The discounted pay-off is calculated for each. The discretisation costs about half a cent.
- `scale` is the largest possible pay-off. After division, `a` is a probability. Only 5 % of the ancilla's weight is on 1, because most of the outcomes pay little or nothing.
- `monte_carlo` draws from the same grid, so that both methods have the same target.
- `amplitude_estimation`: Grover's operator has eigenphases $\pm\theta/\pi$ with $\sin^2\theta = a$. Phase estimation with $t$ ancillas yields $m$ with the well-known $\sin^2/\sin^2$ distribution. The estimate is $\sin^2(\pi m/M)$. The median of five runs suppresses outliers.
- Costs: $M-1$ Grover steps with two uses of $\mathcal A$ each, plus one, times five.
- The table: Monte Carlo falls by a factor of 2 for four times the effort, the quantum error on average by about 4. At first, however, the quantum method is worse. (The column isn't perfectly regular, because the possible estimates lie on a grid and $a$ may lie near a grid point or between two.)
- The last part sets $\text{std}^2t_c/\epsilon^2$ equal to $5\cdot2\pi\sqrt{a(1-a)}\,\text{scale}\,t_q/\epsilon$. With today's estimates, the crossing lies at an absurd accuracy of $10^{-9}$ and a running time of more than a thousand years. With a ten thousand times faster quantum step it would be nine minutes, for an accuracy of about two thousandths of a cent.

**Extensions.** For this option there's a formula, so nobody would use either method. Price one that depends on the *average* price over the year, on two or three time steps. And put in $P = 1000$ classical processors.
:::

## The research frontier

- **Better constants.** Iterative and Bayesian versions of amplitude estimation do without the QFT and with shorter circuits. The number of $T$ gates per step has been reduced by orders of magnitude for several applications.
- **Beyond quadratic.** Proposals for quartic and higher speed-ups, for example in tensor problems and planted inference, and "decoded quantum interferometry" (Jordan and others, 2024), an algorithm for certain optimisation problems based on error-correcting codes. How large the advantage is over the best classical methods is being studied intensively.
- **Quantum thermal sampling** as an equal of Monte Carlo: when is it fast? Proofs exist for high temperatures and for some simple models.

**Read next.** Babbush and others, "Focus beyond quadratic speedups for error-corrected quantum advantage", *PRX Quantum* 2 (2021). Chakrabarti and others, "A threshold for quantum advantage in derivative pricing", *Quantum* 5 (2021).

## Five books, one chapter

:::merge
all: An algorithm becomes an application only when input, output and costs are part of the calculation.
survey | is the book for this module. It goes through nine fields of application and fifteen building blocks, always with the question of what remains in the end.
hidary | names many fields of application, with short examples, and describes the first experiments.
nc | explains the principle of counting costs, but knew no machines.
gentle | has a sober section on the practical consequences of Grover's algorithm, and one on the limits of quantum computing.
wong | touches on applications in his outlook.
differ: Introductions want to arouse enthusiasm, the survey wants to check it. Read the introduction first, but don't invest money before you've read the survey.
:::

**Further reading on this topic**

:::books
linlin | Chapter 1 | How input, output and success probability enter the cost
dewolf | Chapter 7 | Applications of Grover's search
:::
