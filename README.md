# Quantum Computing Mastery

**An interactive course in quantum computing, from the first qubit to the research frontier.**

**🌐 Website: <https://gokaran-shukla.github.io/quantum-computing-course/>**

**34 modules · 122 quizzes · 87 auto-graded Python exercises · 54 auto-graded circuit challenges · 54 interactive simulations · 34 research-style projects with full solutions**, plus a [cheat sheet](https://gokaran-shukla.github.io/quantum-computing-course/cheatsheet.html), a Quantum Lab and a Practice Arena.

Every module combines full mathematical derivations with things you can touch:

- a **drag-and-drop circuit composer** that shows the state vector (amplitudes and phases), probabilities, simulated measurement shots, per-qubit **Bloch spheres**, the circuit's unitary matrix, and the circuit as OpenQASM, Python or Qiskit, with an optional noise model;
- a **Bloch-sphere lab** with animated gates and measurement;
- **Python that runs in the page** (Pyodide, NumPy and the course library [`qc.py`](assets/qc.py));
- **single- and multiple-answer quizzes** with an explanation for every option, collected in a Practice Arena with a review deck;
- **auto-graded Python exercises** and **auto-graded circuit challenges**, each with a line-by-line solution;
- after every module, a **project**: a brief to plan from, milestones, and a complete solution explained line by line;
- the **open research problems** of each topic, with reading lists.

## Contents

| Part | Modules |
|---|---|
| I · Foundations | Why quantum computing · Complex numbers and linear algebra · Dirac notation and tensor products · The qubit and the Bloch sphere · Measurement · Single-qubit gates · Entanglement · Multi-qubit gates and circuits · Universality and compilation |
| II · Quantum information | No-cloning, superdense coding, teleportation · Bell inequalities and the CHSH game · Quantum cryptography |
| III · Algorithms | Deutsch–Jozsa, Bernstein–Vazirani, Simon · Quantum Fourier transform · Phase estimation · Shor · Grover and amplitude amplification · Quantum walks · Hamiltonian simulation · Block encodings, QSVT, HHL |
| IV · Noise and error correction | Density matrices · Channels and noise · Stabilizer codes · Surface codes and fault tolerance · Error mitigation and benchmarking |
| V · Near-term algorithms | VQE · QAOA and optimisation · Quantum machine learning |
| VI · Chemistry and materials | Second quantisation and fermion-to-qubit mappings · Quantum chemistry · Spin and Hubbard models |
| VII · Hardware, complexity, practice | Hardware platforms · Complexity and classical simulation · Real toolchains and the capstone |

## Run it locally

```bash
pip install markdown pygments numpy scipy matplotlib networkx scikit-learn
cd tools && npm install && cd ..     # KaTeX, used to render the mathematics at build time
python3 tools/build.py               # writes the website to docs/
python3 -m http.server -d docs 8000  # open http://localhost:8000
```

Check everything (every runnable code block runs, every exercise solution passes and every starter fails its tests,
every circuit challenge's solution meets its target, and the JavaScript simulator agrees with `qc.py` and Qiskit):

```bash
python3 tools/check.py
python3 tools/test_sim.py
```

A browser self-test, `selftest.html` on the website (add `?only=07` for one module), runs every exercise in the page's own Python.

The exercises also work offline: put `assets/qc.py` and `assets/harness.py` next to your code and run the tests shown under each exercise.

## Conventions

Qubit 0 is the **leftmost** qubit of a ket, $|q_0 q_1 \cdots q_{n-1}\rangle$, as in Nielsen and Chuang. Qiskit uses the opposite order (Module 34 explains how to convert).

© Gokaran Shukla. All rights reserved.

## Author

**Gokaran Shukla** — computational condensed matter physicist

[GitHub](https://github.com/Gokaran-Shukla) · [Website](https://gokaran-shukla.github.io) · [Google Scholar](https://scholar.google.com/citations?user=ChR9ktYAAAAJ) · [ORCID](https://orcid.org/0000-0001-9332-3332)
