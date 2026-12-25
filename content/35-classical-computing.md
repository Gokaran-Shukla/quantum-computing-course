---
title: "Classical Computing: Bits, Gates and Machines"
part: Part VIII · The Complete Picture
focus: ★★ Foundations
time: 9 h
summary: What a quantum computer is measured against. Bits and logic gates; building everything from NAND; adders and Boolean algebra; reversible gates and what information has to do with heat; error-correcting codes for ordinary bits; Turing machines, what can't be computed at all, and how cost is counted. Project - from NAND gates to a reversible adder, checked for every input
tag: Know the competition: how an ordinary computer works, from a single gate to the limits of computation.
first: 1,2,3,5
---

You can't judge a new kind of machine without knowing the old one. This module explains ordinary computing from the bottom, with an eye on the points where quantum computing continues the story or breaks with it. It can be read at any time, even before Module 1.

:::start
plain: A computer is a huge number of tiny switches, and each does something a child could do. This module shows how calculation comes out of such switches, what it costs, and which questions no machine can ever answer.
can: build an adder from one kind of gate
can: make a calculation reversible
can: detect and correct an error in ordinary bits
can: compare algorithms with big-O
words: classical bit, logic gate, NAND gate, truth table, reversible gate, Landauer's principle, Hamming code, Turing machine, big-O notation
:::

## 35.1 Bits and gates

A **bit** is 0 or 1. A **gate** turns a few bits into others, and a **truth table** says all there is to say about it:

| a | b | AND | OR | XOR | NAND |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 | 0 |

**One gate is enough.** Every function of bits can be built from NAND alone (and copying wires):

- NOT $a$ = NAND$(a,a)$
- $a$ AND $b$ = NOT NAND$(a,b)$
- $a$ OR $b$ = NAND(NOT $a$, NOT $b$)

And with AND, OR and NOT you get every truth table: write one AND term for each row with a 1, and connect them by OR. So NAND is **universal**. The quantum version of this statement is in Module 9.

But there's a warning in it, too. A function of $n$ bits has $2^n$ rows, and most functions need circuits of about $2^n/n$ gates (Shannon, 1949). *Useful* functions are the rare ones with short circuits. The same is true of quantum circuits.

:::quiz single
How many different functions are there from 2 bits to 1 bit?
- [ ] 4
- [ ] 8
- [x] 16
- [ ] Infinitely many
> The truth table has 4 rows, each with 0 or 1: $2^4 = 16$. For $n$ bits it's $2^{2^n}$.
:::

:::exercise Everything from NAND
Using only the given `nand`, write `NOT`, `AND`, `OR` and `XOR`. XOR must use at most four NANDs.

```python starter
def nand(a, b):
    return 1 - (a & b)

def NOT(a):
    return a

def AND(a, b):
    return nand(a, b)

def OR(a, b):
    return nand(a, b)

def XOR(a, b):
    return nand(a, b)
```

```python solution
def nand(a, b):
    return 1 - (a & b)

def NOT(a):
    return nand(a, a)

def AND(a, b):
    return NOT(nand(a, b))

def OR(a, b):
    return nand(NOT(a), NOT(b))

def XOR(a, b):
    n = nand(a, b)
    return nand(nand(a, n), nand(b, n))
```

```python tests
rows = [(0, 0), (0, 1), (1, 0), (1, 1)]
check([NOT(0), NOT(1)] == [1, 0], "NOT")
check([AND(*r) for r in rows] == [0, 0, 0, 1], "AND")
check([OR(*r) for r in rows] == [0, 1, 1, 1], "OR")
check([XOR(*r) for r in rows] == [0, 1, 1, 0], "XOR")
calls, plain_nand = [0], nand
def nand(a, b):
    calls[0] += 1
    return plain_nand(a, b)
check(XOR(1, 0) == 1 and calls[0] <= 4, "XOR with at most four NANDs")
```

**Line by line.** In `XOR`, `n` is 0 only if both inputs are 1. `nand(a, n)` is 0 exactly if $a = 1$ and $b = 0$, and `nand(b, n)` in the opposite case. The outer NAND gives 1 if one of the two is 0. Reusing `n` saves a gate.
:::

## 35.2 Adding

A **half adder** adds two bits: the sum is $a\oplus b$, the carry is $a\wedge b$. A **full adder** also takes the carry from the previous position. A row of full adders adds numbers of any length, just as you do on paper.

$$s = a\oplus b\oplus c,\qquad c_{\text{out}} = \text{majority}(a,b,c) .$$

The carry ripples through all positions, so $n$ bits need a time proportional to $n$. Cleverer circuits calculate the carries in a tree, in time $\log n$, with more gates. Here you meet a trade that runs through all of computing: **size against depth.**

:::composer n=4 panels=state,probs,code panel=state
qreg q[4];
x q[0];
x q[1];
ccx q[0],q[1],q[3];
cx q[0],q[1];
ccx q[1],q[2],q[3];
cx q[1],q[2];
:::

*A quantum circuit for the same full adder: inputs on qubits 0, 1, 2, the sum appears on qubit 2 and the carry on qubit 3. Here it adds 1 + 1 + 0. Remove or add an X at the beginning to try other inputs.*

:::quiz single
The composer's circuit leaves qubit 1 changed ($a\oplus b$ instead of $b$). Why does that matter in a quantum computer?
- [ ] It doesn't matter
- [x] Leftover values that depend on the input destroy interference. They must be uncomputed
- [ ] The next adder would give wrong numbers
- [ ] A qubit can be used only once
> For a classical calculation it would be harmless. In a superposition, garbage "knows" which branch it's in (Module 8).
:::

## 35.3 Reversible computing, and heat

NAND has two inputs and one output. From the output 1 you can't tell what the inputs were: information has been **erased**. Rolf Landauer pointed out in 1961 that erasing isn't free: each erased bit must give off at least

$$E = k_BT\ln2\approx 3\cdot10^{-21}\ \text J\quad\text{(at room temperature)}$$

as heat. Today's transistors use many times more, but the principle has been confirmed in experiments. And it raises a question: can one compute *without* erasing?

Yes (Bennett, 1973). Replace each gate by one that can be undone. The **Toffoli gate** flips its target if both controls are 1:

$$(a, b, c)\to(a, b, c\oplus ab) .$$

With $c = 1$ it's a NAND that keeps its inputs, so it's universal, too. The price is garbage: intermediate results that pile up. Bennett's trick removes it: **compute, copy the result, compute backwards.**

For classical computers this is a curiosity. For quantum computers it's compulsory: unitary means reversible.

:::exercise From irreversible to reversible
A reversible circuit is a list of steps `(controls, target)`: the target is flipped if all controls are 1. Write `simulate(steps, wires)`, returning the new list of wires. Then `majority_steps()`: steps on the wires $[a, b, c, \text{out}]$ that put the majority of $a$, $b$, $c$ into `out` (which starts at 0) and leave $a$, $b$, $c$ **unchanged** at the end.
:::hint Hint
$\text{maj} = ab\oplus ac\oplus bc$. Three Toffoli gates will do. (Two are enough if you change a wire and restore it.)
:::

```python starter
def simulate(steps, wires):
    return list(wires)

def majority_steps():
    return [((0, 1), 3)]
```

```python solution
def simulate(steps, wires):
    w = list(wires)
    for controls, target in steps:
        if all(w[c] for c in controls):
            w[target] ^= 1
    return w

def majority_steps():
    return [((0, 1), 3), ((0, 2), 3), ((1, 2), 3)]
```

```python tests
from itertools import product
check(simulate([((0, 1), 2)], [1, 1, 0]) == [1, 1, 1] and simulate([((), 0)], [0]) == [1], "Toffoli, and NOT as a gate without controls")
ok = all(simulate(majority_steps(), [a, b, c, 0]) == [a, b, c, int(a + b + c >= 2)] for a, b, c in product((0, 1), repeat=3))
check(ok, "the majority, with the inputs unchanged")
s = majority_steps()
check(all(simulate(s[::-1], simulate(s, list(w))) == list(w) for w in product((0, 1), repeat=4)), "backwards undoes forwards")
```

**Line by line.** `all([])` is True, so a step without controls is a NOT. If exactly two of the inputs are 1, one product is 1 and the result is 1. If all three are, three products give $1\oplus1\oplus1 = 1$. Each step is its own inverse, so running the list backwards undoes everything.
:::

## 35.4 Correcting errors in ordinary bits

Send each bit three times and take the majority: that corrects one error, but triples the length. Richard Hamming found something better in 1950. His code stores **4 bits in 7** and corrects any single error.

Number the positions 1 to 7 in binary. Positions 1, 2 and 4 are check bits. Check 1 watches over all positions whose last binary digit is 1 (1, 3, 5, 7), check 2 over those whose middle digit is 1 (2, 3, 6, 7), check 4 over 4, 5, 6, 7. If a bit flips, the failed checks, read as a binary number, **spell out its position**.

```python
import numpy as np

H = np.array([[int(b) for b in f"{pos:03b}"] for pos in range(1, 8)]).T     # column = position in binary
word = np.zeros(7, dtype=int)
word[[2, 4, 5, 6]] = [1, 0, 1, 1]                                           # data at positions 3, 5, 6, 7
for check, place in ((4, 3), (2, 1), (1, 0)):
    word[place] = sum(word[p - 1] for p in range(1, 8) if p & check and p != check) % 2
print("code word :", word, "  checks:", H @ word % 2)
word[5] ^= 1                                                                # damage position 6
s = H @ word % 2
print("damaged   :", word, "  checks:", s, "-> position", int("".join(map(str, s)), 2))
```

The checks say nothing about the data, only about the error. That's precisely the property that quantum codes need, and the Steane code of Module 23 is made from this very matrix.

:::quiz single
Two bits of a Hamming word are flipped. What does the decoder do?
- [ ] It corrects both
- [ ] It reports an error and stops
- [x] It "corrects" a third, correct bit, and the result is wrong
- [ ] Nothing, the checks are zero
> The syndrome is the XOR of the two positions, which points to a third. Distance 3 corrects one error *or* detects two, but not both.
:::

## 35.5 What can be computed, and at what cost

In 1936 Alan Turing described a machine with a tape, a head and a table of rules. It's slow, but it can calculate everything that any computer can: this is the **Church–Turing thesis**. A quantum computer doesn't change that. It computes nothing that's uncomputable.

**And some things are uncomputable.** No program can decide for every program whether it will ever stop. Suppose `halts(p, x)` existed. Then write a program that asks `halts` about *itself* and does the opposite. Contradiction.

What a quantum computer changes is the **cost**. We measure it by how it grows with the input size $n$, and drop constant factors:

| Growth | Example | $n = 50$, at $10^9$ steps per second |
|---|---|---|
| $\log n$ | binary search | 6 ns |
| $n$ | reading | 50 ns |
| $n\log n$ | sorting | 0.3 µs |
| $n^3$ | multiplying matrices (school method) | 0.1 ms |
| $2^n$ | trying all subsets | 13 days |
| $n!$ | trying all orders | $10^{48}$ years |

Problems with a polynomial cost count as *efficiently solvable* (class P). Those whose solutions can be *checked* efficiently form the class NP. Whether P = NP is the best-known open question of computer science. Module 33 continues from here with the quantum classes.

:::quiz single
A classical algorithm needs $2^n$ steps, a quantum one $2^{n/2}$, but each quantum step takes a million times longer. From which $n$ on is the quantum computer faster?
- [ ] $n = 6$
- [ ] $n = 20$
- [x] $n = 40$
- [ ] Never
> $2^{n/2} > 10^6\approx2^{20}$ gives $n > 40$. Constant factors don't disappear, they only move the crossing point.
:::

:::exercise A Turing machine
Write `run(rules, tape, state="A", limit=10000)`. `rules` maps `(state, symbol)` to `(new symbol, move, new state)` with move $\pm1$. The tape is a string; empty cells are `"_"` and extend in both directions. Start at the leftmost cell. Stop in state `"H"`, and return the tape without empty cells at both ends. If there's no rule, or the limit is exceeded, return `None`.

```python starter
def run(rules, tape, state="A", limit=10000):
    return tape
```

```python solution
def run(rules, tape, state="A", limit=10000):
    cells = dict(enumerate(tape))
    pos = 0
    for _ in range(limit):
        if state == "H":
            keys = range(min(cells), max(cells) + 1)
            return "".join(cells.get(k, "_") for k in keys).strip("_")
        rule = rules.get((state, cells.get(pos, "_")))
        if rule is None:
            return None
        cells[pos], move, state = rule
        pos += move
    return None
```

```python tests
inc = {("A", "0"): ("0", 1, "A"), ("A", "1"): ("1", 1, "A"), ("A", "_"): ("_", -1, "B"),
       ("B", "1"): ("0", -1, "B"), ("B", "0"): ("1", -1, "H"), ("B", "_"): ("1", -1, "H")}
check(all(run(inc, f"{k:b}") == f"{k + 1:b}" for k in range(1, 70)), "a machine that adds 1 in binary")
beaver = {("A", "_"): ("1", 1, "B"), ("A", "1"): ("1", -1, "C"), ("B", "_"): ("1", -1, "A"),
          ("B", "1"): ("1", 1, "B"), ("C", "_"): ("1", -1, "B"), ("C", "1"): ("1", 1, "H")}
check(run(beaver, "") == "111111", "the three-state busy beaver writes six ones")
check(run({("A", "_"): ("_", 1, "A")}, "") is None, "a machine that never stops is given up at the limit")
```

**Line by line.** A dictionary serves as an endless tape in both directions. The limit isn't laziness: nobody can write a general test for "will never stop". The busy beaver shows how quickly behaviour becomes unpredictable. With five states, the longest-running machine that stops makes 47 176 870 steps, which was only proven in 2024.
:::

## This module on one page

- NAND alone builds every function. Most functions need enormous circuits.
- Reversible gates lose nothing, and can be undone. Toffoli is universal.
- Erasing a bit costs at least $k_BT\ln2$.
- Hamming: 4 bits in 7, the syndrome names the position of the error.
- A quantum computer computes the same things, some of them with much less effort.

**Common mistakes**

| Mistake | Better |
|---|---|
| "Quantum gates do several things at once, classical ones don't" | both are functions; the difference is interference |
| $O(n)$ is always faster than $O(n^2)$ | for large $n$; constants decide for small ones |
| "Exponential" for anything that grows fast | $n^3$ isn't exponential |

## Challenge questions

1. Show that AND and OR together (without NOT) aren't universal.

:::answer Answer
Both are *monotone*: changing an input from 0 to 1 never changes the output from 1 to 0. A combination of monotone functions is monotone as well. But NOT isn't, so it can't be built from them.
:::

2. The two-bit CNOT gate is reversible. Can you build a Toffoli gate from CNOT and NOT gates alone, classically?

:::answer Answer
No. CNOT and NOT compute only functions of the form "XOR of some inputs, possibly plus 1" (affine functions), and this property survives combination. The output $c\oplus ab$ contains a product and isn't affine. In fact no set of one- and two-bit reversible gates is universal classically. Quantum mechanically it is different: CNOT and one-qubit gates give the Toffoli gate (Module 8), because there are gates "between" the classical ones, such as $T$ and $H$.
:::

## Plan your project: from NAND to a reversible adder

**The brief.** Build an adder twice. First from NAND gates, as in ordinary hardware. Then as a reversible circuit of CNOT and Toffoli gates that writes the sum over one of the inputs and leaves every other wire clean, as a quantum computer needs it. Test both with **all** inputs, count the gates, and run the reversible one backwards.

**Plan before you code.**

- What does a full adder consist of, and how many NANDs does it take at least?
- In the reversible version: where do the carries live, if no extra wires are allowed? (Idea: store each carry *in place of* one input bit, and restore it on the way back.)
- How do you test that no garbage is left?

**Milestones.** NAND full adder → $n$-bit adder → simulator for reversible circuits → "majority" step upwards → "undo and add" step downwards → tests.

:::answer Full solution with line-by-line explanation
```python
import itertools

GATES = {"nand": 0, "toffoli": 0}

def nand(a, b):
    GATES["nand"] += 1
    return 1 - (a & b)

def xor(a, b):
    n = nand(a, b)
    return nand(nand(a, n), nand(b, n))

def full_adder(a, b, c):
    n1 = nand(a, b)
    s1 = nand(nand(a, n1), nand(b, n1))
    n2 = nand(s1, c)
    s = nand(nand(s1, n2), nand(c, n2))
    return s, nand(n1, n2)

def add(x, y, n):
    """Ripple-carry adder: n-bit numbers in, n+1 bits out, all from NAND gates."""
    carry, out = 0, 0
    for i in range(n):
        s, carry = full_adder(x >> i & 1, y >> i & 1, carry)
        out |= s << i
    return out | carry << n

def run_reversible(program, wires):
    """program: list of (controls, target); each step flips the target if all controls are 1."""
    w = list(wires)
    for controls, target in program:
        GATES["toffoli"] += len(controls) == 2
        w[target] ^= all(w[c] for c in controls)
    return w

def reversible_adder(n):
    """In-place adder: (a, b, 0) -> (a, a+b). Wires: 0 = carry in, then b_i, a_i in pairs, last = carry out."""
    a = lambda i: 2 * i + 2
    b = lambda i: 2 * i + 1
    c = lambda i: 0 if i == 0 else a(i - 1)
    maj = lambda x, y, z: [((z,), y), ((z,), x), ((x, y), z)]
    uma = lambda x, y, z: [((x, y), z), ((z,), x), ((x,), y)]
    up = [g for i in range(n) for g in maj(c(i), b(i), a(i))]
    down = [g for i in reversed(range(n)) for g in uma(c(i), b(i), a(i))]
    return up + [((a(n - 1),), 2 * n + 1)] + down

def use_reversible(x, y, n):
    wires = [0] * (2 * n + 2)
    for i in range(n):
        wires[2 * i + 2], wires[2 * i + 1] = x >> i & 1, y >> i & 1
    w = run_reversible(reversible_adder(n), wires)
    total = sum(w[2 * i + 1] << i for i in range(n)) | w[2 * n + 1] << n
    kept = sum(w[2 * i + 2] << i for i in range(n))
    return total, kept, w[0]

n = 4
pairs = list(itertools.product(range(2 ** n), repeat=2))
print("NAND adder correct for all", len(pairs), "pairs:", all(add(x, y, n) == x + y for x, y in pairs))
GATES["nand"] = 0; add(9, 5, n)
print("NAND gates for one 4-bit sum:", GATES["nand"])
ok = all(use_reversible(x, y, n) == (x + y, x, 0) for x, y in pairs)
print("reversible adder correct, input a kept, ancilla clean:", ok)
GATES["toffoli"] = 0; use_reversible(9, 5, n)
prog = reversible_adder(n)
print("Toffoli gates:", GATES["toffoli"], "  all gates:", len(prog), "  wires:", 2 * n + 2)

start = [0, 1, 1, 0, 0, 1, 0, 1, 1, 0]
there = run_reversible(prog, start)
back = run_reversible(prog[::-1], there)
print("run backwards restores the input:", back == start)
```

Output:

```text
NAND adder correct for all 256 pairs: True
NAND gates for one 4-bit sum: 36
reversible adder correct, input a kept, ancilla clean: True
Toffoli gates: 8   all gates: 25   wires: 10
run backwards restores the input: True
```

**Line by line.**

- `nand` counts its own calls. The full adder reuses intermediate results and needs 9 NANDs, the known minimum.
- `add` runs through the positions from the lowest and passes the carry on.
- `run_reversible` is the simulator of the exercise. It counts only gates with two controls, because Toffoli gates are the expensive ones on a fault-tolerant machine.
- `reversible_adder` is the construction by Cuccaro and others (2004). `maj` acts on (carry, $b$, $a$) and leaves the *next carry* on the wire of $a$. So the carries climb without extra wires.
- At the top, one CNOT copies the last carry to the output.
- `uma` ("unmajority and add") goes back down: it restores $a$ and the old carry, and leaves the sum on the wire of $b$.
- All 256 pairs give the right sum, `a` is unchanged and the carry wire is 0 again. So this circuit may be used inside a quantum algorithm.
- Cost: $2n$ Toffoli gates and one spare wire for the carry. Compare the 36 NANDs of the irreversible adder.
- The last lines run the circuit backwards: subtraction for free.

**Extensions.** Turn the program into a `qc.Circuit` and add two numbers *in superposition*. Then build the modular adder that Shor's algorithm needs.
:::

## The research frontier

- **The energy of computing.** Real processors use some $10^3$ to $10^5$ times Landauer's minimum. Adiabatic and reversible logic is an active field again, because heat limits today's chips.
- **Circuit lower bounds.** Although most functions need huge circuits, nobody has proven more than a small multiple of $n$ for any explicit problem in NP. That's why P versus NP is so hard.
- **Fewer Toffoli gates.** Every improvement of adders and multipliers reduces the cost of Shor's algorithm and of quantum chemistry directly. Measurement-based uncomputation (Gidney, 2018) halved the cost of adders.

**Read next.** Bennett, "Logical reversibility of computation" (1973). Cuccaro, Draper, Kutin and Moulton, "A new quantum ripple-carry addition circuit" (2004).

## Five books, one chapter

:::merge
all: Know classical computing first: its gates, its costs and its limits are the measure for everything quantum.
wong | makes this his first chapter, sixty pages from bits through adders and reversible gates to error correction and Turing machines. This module follows the same path with its own examples.
nc | has a chapter for physicists who've never met computer science: models, complexity classes, and the energy of computation.
gentle | concentrates on one question: how to turn any classical circuit into a quantum one, efficiently and without garbage.
hidary | gives the short version, with complexity and the physics of computation.
differ: Wong assumes that you know nothing about computers, Nielsen and Chuang that you know nothing about their *theory*. If you program, skip to section 35.3.
:::

**Further reading on this topic**

:::books
feynman | Chapters 1 to 5 | Feynman Lectures on Computation: gates, information, and the thermodynamics of computing
nandtotetris | the whole course | Build a complete computer from NAND gates, free
:::
