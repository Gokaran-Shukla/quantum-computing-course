#!/usr/bin/env python3
"""Verify the course: every runnable Python block runs, every exercise solution passes its tests and every starter
fails them, every circuit challenge's solution meets its target (and an empty circuit does not).

    python3 tools/build.py && python3 tools/check.py [module-prefix ...]
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
NODE = "/opt/node22/bin/node" if Path("/opt/node22/bin/node").exists() else "node"
only = sys.argv[1:]
want = lambda ident: not only or any(ident.startswith(o) for o in only)  # noqa: E731

RUNNER = r'''
import sys, json, io, contextlib
sys.path.insert(0, ASSETS)
import importlib, harness
importlib.reload(harness)
ns = {"__name__": "__main__"}
buf = io.StringIO()
err = None
try:
    with contextlib.redirect_stdout(buf):
        exec(compile(CODE, "<code>", "exec"), ns)
        if TESTS is not None:
            exec(compile("from harness import check, check_close, check_state, check_raises\n" + TESTS, "<tests>", "exec"), ns)
except Exception as e:
    import traceback
    err = traceback.format_exc(limit=3)
print(json.dumps({"out": buf.getvalue()[-3000:], "err": err, "results": harness._results() if TESTS is not None else None}))
'''


def run_py(code: str, tests: str | None, timeout: int = 180) -> dict:
    prog = f"ASSETS={str(ASSETS)!r}\nCODE={code!r}\nTESTS={tests!r}\n" + RUNNER
    with tempfile.TemporaryDirectory() as td:
        env = dict(os.environ, MPLBACKEND="Agg", PYTHONHASHSEED="0")
        try:
            r = subprocess.run([sys.executable, "-c", prog], capture_output=True, text=True, timeout=timeout, cwd=td, env=env)
        except subprocess.TimeoutExpired:
            return {"err": f"timeout after {timeout}s", "results": None, "out": ""}
    try:
        return json.loads(r.stdout.strip().splitlines()[-1])
    except Exception:
        return {"err": (r.stderr or r.stdout)[-2000:], "results": None, "out": ""}


def passed(r: dict) -> bool:
    return not r["err"] and bool(r["results"]) and all(x["ok"] for x in r["results"])


def code_blocks():
    for f in sorted((ROOT / "content").glob("[0-9][0-9]-*.md")):
        if not want(f.stem):
            continue
        text = f.read_text()
        # skip blocks inside :::exercise (they are checked as exercises)
        lines, i, depth_ex = text.splitlines(), 0, 0
        while i < len(lines):
            l = lines[i]
            if re.match(r"^:::exercise", l):
                depth_ex = 1
            elif depth_ex and re.match(r"^:::\w+", l):      # :::hint blocks may be nested
                depth_ex += 1
            elif depth_ex and l.strip() == ":::":
                depth_ex -= 1
            m = re.match(r"^```python\s*(\w*)\s*$", l)
            if m:
                j = i + 1
                body = []
                while not lines[j].startswith("```"):
                    body.append(lines[j])
                    j += 1
                if not depth_ex and m.group(1) in ("", "error"):
                    yield f"{f.stem}:{i + 1}", "\n".join(body), m.group(1)
                i = j
            i += 1


def main() -> int:
    data = json.loads((ROOT / "tools" / "exercises.json").read_text())
    bad = 0
    n_blocks = n_ex = n_ch = 0
    for where, code, mode in code_blocks():
        n_blocks += 1
        r = run_py(code, None)
        if os.environ.get("SHOW"):
            print(f"----- {where}\n{r['out']}")
        ok = (r["err"] is None) if mode == "" else (r["err"] is not None)
        if not ok:
            bad += 1
            print(f"BLOCK FAIL {where}:\n{r['err'] or '(expected an error)'}")
    for e in data["exercises"]:
        if not want(e["id"]):
            continue
        n_ex += 1
        s, t = run_py(e["solution"], e["tests"]), run_py(e["starter"], e["tests"])
        if not passed(s):
            bad += 1
            fails = [x for x in (s["results"] or []) if not x["ok"]]
            print(f"EXERCISE FAIL {e['id']} solution: {s['err'] or fails}")
        if passed(t):
            bad += 1
            print(f"EXERCISE FAIL {e['id']}: the starter passes the tests")
        elif t["err"] and "SyntaxError" in (t["err"] or ""):
            bad += 1
            print(f"EXERCISE FAIL {e['id']}: the starter has a syntax error")
    chs = [c for c in data["challenges"] if want(c["id"])]
    if chs:
        n_ch = len(chs)
        js = r'''
const Q = require(process.argv[1] + "/assets/qsim.js");
const chs = JSON.parse(require("fs").readFileSync(0, "utf8"));
const res = chs.map((c) => {
  const meets = (body) => {
    const full = Q.parseQASM("qreg q[" + c.n + "];" + c.locked + body);
    if (c.target.startsWith("state:")) return Q.stateOf(full).fidelity(Q.stateFromSpec(c.target.slice(6), c.n)) > 0.9999;
    if (c.target.startsWith("probs:")) { const w = c.target.slice(6).split(",").map(Number), g = Q.stateOf(full).probs(); return w.every((p, i) => Math.abs(p - g[i]) < 1e-4); }
    return Q.unitaryOverlap(Q.unitary(Q.parseQASM(c.target.slice(5))), Q.unitary(full)) > 0.9999;
  };
  try {
    const ops = Q.parseQASM("qreg q[" + c.n + "];" + c.solution).ops.filter((o) => o.g !== "barrier");
    const gates = c.gates ? c.gates.split(",") : null;
    const errs = [];
    if (!meets(c.solution)) errs.push("solution does not meet the target");
    if (meets("")) errs.push("an empty circuit already meets the target");
    if (gates && ops.some((o) => !gates.includes(o.g))) errs.push("solution uses gates outside the palette");
    if (c.max && ops.length > c.max) errs.push("solution exceeds the gate budget");
    if (c.coupling) { const ok = new Set(c.coupling.split(",").map((p) => p.split("-").map(Number).sort((a, b) => a - b).join("-")));
      if (ops.some((o) => o.q.length === 2 && !ok.has(Math.min(...o.q) + "-" + Math.max(...o.q)))) errs.push("solution violates the coupling map"); }
    return { id: c.id, errs };
  } catch (e) { return { id: c.id, errs: [String(e.message)] }; }
});
console.log(JSON.stringify(res));
'''
        r = subprocess.run([NODE, "-e", js, str(ROOT)], input=json.dumps(chs), capture_output=True, text=True)
        for x in json.loads(r.stdout or "[]"):
            if x["errs"]:
                bad += 1
                print(f"CHALLENGE FAIL {x['id']}: {'; '.join(x['errs'])}")
        if r.returncode:
            bad += 1
            print(r.stderr)
    print(f"checked {n_blocks} code blocks, {n_ex} exercises, {n_ch} challenges: {'ALL OK' if not bad else f'{bad} problem(s)'}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
