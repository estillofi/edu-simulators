// Самопроверка банка «Одночлены»: node math-7/monomials/selftest.mjs
import { createRequire } from "module"; const require = createRequire(import.meta.url);
const B = require("./bank.js");
let fail = 0; const bad = (m) => { fail++; console.log("FAIL", m); };
const variants = (a) => [a, a.replace(/\^2/g, "²").replace(/\^3/g, "³").replace(/\^4/g, "⁴").replace(/\^6/g, "⁶"), a.replace(/-/g, "−"), " " + a.replace(/x/g, "х").replace(/a/g, "а").replace(/y/g, "у") + " ", "=" + a];
for (const t of B.TASKS) {
  if (t.skill === "choose") {
    if (B.check(t, t.correct).state !== "ok") bad(t.id + " correct set");
    for (const tr of t.traps) { const sel = tr.miss ? t.correct.filter((x) => x !== tr.miss) : [...t.correct, tr.extra]; const r = B.check(t, sel); if (r.code !== tr.code) bad(`${t.id} trap ${tr.code} → ${r.code}`); }
    if (B.check(t, []).state !== "format") bad(t.id + " empty");
    continue;
  }
  if (t.kind === "pair") {
    if (B.check(t, [String(t.coef).replace("-", "−"), String(t.degree)]).state !== "ok") bad(t.id + " pair ok");
    for (const tr of t.trapsCoef) if (B.check(t, [String(tr.v), String(t.degree)]).code !== tr.code) bad(`${t.id} coef ${tr.v}`);
    for (const tr of t.trapsDeg) if (B.check(t, [String(t.coef), String(tr.v)]).code !== tr.code) bad(`${t.id} deg ${tr.v}`);
    if (B.check(t, ["", "4"]).state !== "format") bad(t.id + " format");
    continue;
  }
  for (const v of variants(t.answer)) { const r = B.check(t, v); if (r.state !== "ok") bad(`${t.id} variant «${v}» → ${r.state} ${r.code}`); }
  const right = B.parseMono(t.answer);
  for (const tr of t.traps) {
    const p = B.parseMono(tr.a); if (!p.ok) bad(`${t.id} trap unparsable ${tr.a}`);
    if (B.same(p, right)) bad(`${t.id} trap equals answer ${tr.a}`);
    const r = B.check(t, tr.a); if (r.code !== tr.code) bad(`${t.id} trap ${tr.a} → ${r.code} (want ${tr.code})`);
  }
  // нестандартная запись того же значения
  const ns = t.answer.replace(/([a-z])(\^\d+)?/, (m) => m + "·" + m[0] + "^0"); if (B.check(t, ns).code !== "not_standard") bad(`${t.id} not_standard «${ns}»`);
  if (B.check(t, "abc+").state !== "format") bad(t.id + " format");
}
if (B.check(B.TASKS[3], "-6aab").code !== "not_standard") bad("m04 repeated letter");
if (B.check(B.TASKS[3], "-2a3ba").code !== "not_standard") bad("m04 raw product");
if (B.check(B.TASKS[2], "1·2ab").state === "ok") bad("m03 two digits separated by multiplication");
if (B.check(B.TASKS[2], "4·3ab").code !== "not_standard") bad("m03 unsimplified coefficient");
if (B.check(B.TASKS[2], "12·a·b").state !== "ok") bad("m03 explicit operators");
for (const input of ["-", "·12ab", "12ab·", "12==ab"]) {
  if (B.check(B.TASKS[2], input).state !== "format") bad(`m03 incomplete or unreadable input ${input}`);
}
console.log(`${B.TASKS.length} заданий, ошибок самопроверки: ${fail}`); process.exit(fail ? 1 : 0);
