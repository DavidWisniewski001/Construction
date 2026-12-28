// Checks the math against the book's numbers and the ends of every control's range
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("model.js", import.meta.url), "utf8");
const m = new Function(`${src}\nreturn { supply, tankless, gas, toilet, trap, drain, framing, FLUSHES, MEMBERS };`)();
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: got ${a}, expected ${b}`);

near(m.gas({ heater: 1, furnace: 1, dryer: 1, range: 1, feet: 40, size: 3 }).cfh, 350, 0, "gas table total, p. 187");
near(m.toilet({ fill: 8, overflow: 9, close: 4.9 }).gpf, 1.6, 0.01, "1.6 gallon flush, p. 200");
near(m.drain({ slope: 0.25, run: 8, size: 3, joist: 9.25 }).drop, 2, 1e-9, "1/4 in. per ft over 8 ft, p. 211");
// Savings table, p. 200. The book rounds the first row to the nearest thousand.
for (const [a, b, book, tol] of [[5, 3.5, 11000, 500], [5, 1.6, 25300, 50], [3.5, 1.6, 14100, 50], [5, 1.28, 27700, 50], [3.5, 1.28, 16500, 50], [3.5, 1, 18600, 50]]) near((a - b) * m.FLUSHES, book, tol, `savings ${a} to ${b}`);
// Two places where the book is wrong: keep the correct result
near((5 - 1) * m.FLUSHES, 29784, 1, "savings 5.0 to 1.0 (book prints 29,000)");
m.MEMBERS.forEach((x, member) => { const f = m.framing({ member, notch: 0, cut: x.hole, offset: 0 }); assert.equal(f.sizeOk, true); assert.equal(f.edgeOk, member !== 4, `edge rule for chart row ${member}, p. 174`); });

const every = (spec, fn) => { const keys = Object.keys(spec), go = (n, o) => { if (n < keys.length) return spec[keys[n]].forEach((v) => go(n + 1, { ...o, [keys[n]]: v })); for (const [k, v] of Object.entries(fn(o))) if (typeof v === "number") assert.ok(Number.isFinite(v) || k === "limit", `${k} at ${JSON.stringify(o)}`); }; go(0, {}); };
every({ fixtures: [1, 2, 3], size: [0.5, 0.75], close: [0.02, 1], arrester: [0, 1] }, m.supply);
every({ inlet: [35, 75], flow: [0.5, 9.5], set: [100, 140], btu: [100, 200] }, m.tankless);
every({ heater: [0, 0.5, 1, 1.5, 2], furnace: [0, 1], dryer: [0, 1], range: [0, 1], feet: [10, 100], size: [0, 1, 2, 3, 4] }, m.gas);
every({ fill: [5, 11], overflow: [7, 10], close: [1, 6] }, m.toilet);
every({ seal: [1, 4], open: [5, 100], flow: [5, 30], flushing: [0, 1] }, m.trap);
every({ slope: [0.0625, 0.5], run: [2, 16], size: [3, 4], joist: [7.25, 9.25, 11.25] }, m.drain);
every({ member: [0, 1, 2, 3, 4, 5, 6, 7], notch: [0, 1], cut: [0.5, 4], offset: [-2, 0, 2] }, m.framing);
console.log("All checks passed.");
