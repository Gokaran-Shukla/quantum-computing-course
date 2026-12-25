# Authoring guide

Each module is `content/NN-slug.md` with front matter (`title`, `part`, `focus`, `time`, `summary`, `tag` = one plain sentence, `first` = section numbers for a first reading; the summary's
text after " Project - " is dropped from the home-page card).

## Module structure

1. Introduction paragraph.
2. Numbered sections `## N.k Title`, each followed by quizzes, widgets, composers, exercises and challenges.
3. `## Challenge questions` with `:::answer` blocks.
4. `## Plan your project: …` — brief, "Plan before you code", milestones, then `:::answer Full solution with line-by-line explanation`
   containing one runnable ```python block followed by a line-by-line walkthrough.
5. `## The research frontier` and a **Read next** paragraph.

## Blocks

| Block | Syntax |
|---|---|
| Quiz | `:::quiz single` / `:::quiz multi`, options `- [x]` / `- [ ]`, explanation lines starting with `>` (required) |
| Exercise | `:::exercise Title`, prompt, then ```python starter / solution / tests, then the walkthrough |
| Circuit challenge | `:::challenge Title`, header lines `target:` (`state:<kets or JSON amplitudes>` or `qasm:<circuit>` or `probs:`), `gates:`, `max:`, `n:`, optional `locked:` (fixed prefix gates) and `coupling:` (e.g. `0-1,1-2`); goal text; ```qasm solution; walkthrough |
| Composer | `:::composer n=2 panels=state,probs,bloch,matrix,code panel=state readonly=1 noise=1` with OpenQASM body (header optional; a `creg` is added automatically when the body measures) |
| Bloch lab | `:::bloch theta=… phi=… gates=X,H,…` |
| Start card | `:::start` with lines `plain:`, `can:`, `words:` (every word must be in `content/_glossary.md`) |
| Hint | `:::hint Title`, may be nested in an exercise |
| Five books | `:::merge` with `all: …`, `key \| what it adds`, `differ: …`; keys from `content/_books.json`, chapters from `content/_fivebooks.json` (the build stops if they disagree) |
| Further reading | `:::books` with `key \| where \| why` |
| Widget | `:::widget name args` — functions in `assets/widgets.js` |

Math: `$…$` and `$$…$$` (KaTeX, rendered at build time; macros `\ket \bra \braket \ketbra \expval \Tr \C \R …` in `tools/katex_render.js`).
Write literal dollars as `\$`.

## Conventions

* Qubit 0 is the **leftmost** qubit of a ket and the most significant bit of an index (Nielsen–Chuang order).
* Tests use `check`, `check_close`, `check_state`, `check_raises` from `assets/harness.py`; every exercise test file must import what it uses.
* Every Python block that is not `norun` must run in CPython with NumPy/SciPy/Matplotlib and `assets/qc.py`.

## Verify

```bash
python3 tools/build.py            # builds docs/
python3 tools/check.py [prefix]   # runs blocks, exercises (solution passes, starter fails), challenges
SHOW=1 python3 tools/check.py 07  # also prints block outputs (look for unexpected False / wrong numbers)
python3 tools/test_sim.py         # JS simulator vs qc.py vs Qiskit on random circuits
python3 tools/browser_check.py http://localhost:8000/modules/07-entanglement.html   # JS errors (needs Chrome + Playwright)
```

Live self-test after deployment: `selftest.html?only=07` runs every exercise in the browser's Pyodide.
