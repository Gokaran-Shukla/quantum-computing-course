// node tools/sim_cli.js < qasm  -> JSON {re, im}
const Q = require("../assets/qsim.js");
const src = require("fs").readFileSync(0, "utf8");
const c = Q.parseQASM(src);
const s = Q.stateOf(c);
console.log(JSON.stringify({ re: Array.from(s.re), im: Array.from(s.im) }));
