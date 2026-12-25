## How this course is organised

**39 modules in eight parts** take you from complex numbers to the research frontier. Every module has the same shape:

1. **Lessons** with the mathematics written out in full, interactive circuits you can edit, and Python you can run in the page.
2. **Quizzes** after each idea: single-answer and multiple-answer questions, each with an explanation of every option.
3. **Auto-graded exercises** in Python (NumPy and the course library `qc`) and **circuit challenges** you solve in the composer.
4. **Challenge questions** that need a derivation or a proof, with full answers.
5. **A project**: a brief that tells you what to build and how to plan it, milestones, then a complete solution explained line by line.
6. **The research frontier**: open problems, who works on them, and where to read next.

| Part | Modules | What you will be able to do |
|---|---|---|
| I · Foundations | 01–09 | Compute with qubits by hand and in code: states, measurement, gates, entanglement, circuits and compilation |
| II · Quantum information | 10–12 | Prove no-cloning, teleport a qubit, win the CHSH game at 85 %, and attack and defend BB84 |
| III · Algorithms | 13–20 | Derive and implement Deutsch–Jozsa, Simon, the QFT, phase estimation, Shor, Grover, quantum walks, Hamiltonian simulation, QSVT and HHL |
| IV · Noise and error correction | 21–25 | Model real noise with density matrices and channels, build stabilizer and surface codes, decode them, and mitigate errors |
| V · Near-term algorithms | 26–28 | Run VQE, QAOA and quantum machine learning, and judge honestly when they help |
| VI · Chemistry and materials | 29–31 | Map fermions to qubits, compute molecular energies, and simulate spin and Hubbard models |
| VII · Hardware, complexity, practice | 32–34 | Understand how qubits are built, what quantum computers can and cannot do efficiently, and ship an end-to-end project on Qiskit, Cirq or PennyLane |
| VIII · The complete picture | 35–39 | Explain classical computing and its limits, measure and compress quantum information, compute without gates, count the costs of an application to the end, and design networks and sensors |

**New to quantum computing? Take the short way first.** Open the contents of a module and choose *First reading only*: the advanced sections fold away. Every module begins with "In plain words" and ends with one page to review. Tap any dotted word to see what it means. If you've never met logic gates or big-O notation, read Module 35 first; it needs nothing from the others.

**Five books in one.** Each module closes with a comparison of what five standard books say about its topic. The page [Five books, one course](five-books.html) shows where each of their chapters is taught.

## Study plans

| Plan | Pace | Route |
|---|---|---|
| **Full course** | 8–10 h a week, about 9 months | Every module in order, every exercise and project |
| **Algorithms track** | 6 h a week, 4 months | 01–09, 10, 13–17, 19, 21, 23, 33 |
| **Quantum simulation for chemistry and materials** | 6 h a week, 4 months | 01–08, 14–15, 19, 21–22, 26, 29–31, 25, 34 |
| **Quantum information and cryptography** | 5 h a week, 4 months | 01–08, 10–12, 21–24, 33, 36, 39 |
| **Judging applications** | 5 h a week, 3 months | 01–08, 14–17, 24, 28, 33, 35, 38 |
| **Exam revision** | 2 weeks | The quizzes in the Practice Arena (review deck), the cheat sheet, and the challenge questions |

**Prerequisites.** High-school algebra and trigonometry, and some programming in any language. Module 02 teaches the linear
algebra you need from the beginning, and Module 01 teaches enough Python and NumPy for the exercises. No physics is assumed.

**How to study.** Read a section, predict what a circuit will do before you move the slider, then check. Answer the quiz before
reading on. Do the exercises without looking at the solution; when you do look, read the line-by-line explanation even if you
solved it. Plan each project on paper first: the brief's questions are there to make you design before you code.

**Conventions.** Qubit 0 is the leftmost qubit of a ket, $\ket{q_0 q_1 \cdots q_{n-1}}$, as in Nielsen and Chuang. Qiskit
uses the opposite order; Module 34 shows how to convert. Angles are in radians. $\log$ means $\log_2$ unless stated otherwise.
