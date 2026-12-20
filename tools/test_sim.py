"""Random-circuit cross-check: assets/qsim.js vs assets/qc.py vs Qiskit (when installed)."""
import json, random, subprocess, sys, math
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "assets"))
import qc
G1 = ["h", "x", "y", "z", "s", "sdg", "t", "tdg", "sx"]
GP = ["rx", "ry", "rz", "p"]
G2 = ["cx", "cz", "cy", "ch", "swap"]
G2P = ["cp", "crx", "cry", "crz", "rzz"]
def rand_circ(n, m, rnd):
    c = qc.Circuit(n); lines = ["OPENQASM 2.0;", 'include "qelib1.inc";', f"qreg q[{n}];"]
    for _ in range(m):
        k = rnd.random()
        if k < .35 or n == 1:
            g, q = rnd.choice(G1), rnd.randrange(n); getattr(c, g)(q); lines.append(f"{g} q[{q}];")
        elif k < .55:
            g, q, t = rnd.choice(GP), rnd.randrange(n), rnd.uniform(-4, 4); getattr(c, g)(t, q); lines.append(f"{g}({t!r}) q[{q}];")
        elif k < .75:
            g = rnd.choice(G2); a, b = rnd.sample(range(n), 2); getattr(c, g)(a, b); lines.append(f"{g} q[{a}],q[{b}];")
        elif k < .9 or n < 3:
            g = rnd.choice(G2P); a, b = rnd.sample(range(n), 2); t = rnd.uniform(-4, 4); getattr(c, g)(t, a, b); lines.append(f"{g}({t!r}) q[{a}],q[{b}];")
        else:
            a, b, t = rnd.sample(range(n), 3); c.ccx(a, b, t); lines.append(f"ccx q[{a}],q[{b}],q[{t}];")
    return c, "\n".join(lines)
try:
    from qiskit import QuantumCircuit
    from qiskit.quantum_info import Statevector
except ImportError:
    QuantumCircuit = None
rnd = random.Random(7); bad = 0; N = 60
for trial in range(N):
    n = rnd.randint(1, 5); c, src = rand_circ(n, rnd.randint(1, 30), rnd)
    js = json.loads(subprocess.run(["node", str(ROOT / "tools/sim_cli.js")], input=src, capture_output=True, text=True, check=True).stdout)
    v_js = np.array(js["re"]) + 1j * np.array(js["im"]); v_py = c.state()
    ok = np.allclose(v_js, v_py, atol=1e-9)
    if QuantumCircuit:
        sv = Statevector(QuantumCircuit.from_qasm_str(src)).reverse_qargs().data
        ok = ok and np.allclose(sv, v_py, atol=1e-9)
    if not ok:
        bad += 1; print("MISMATCH", trial, src)
print(f"{N - bad}/{N} random circuits agree (js, qc.py{', qiskit' if QuantumCircuit else ''})")
sys.exit(1 if bad else 0)
