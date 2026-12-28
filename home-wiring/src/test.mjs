import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const dir = new URL('.', import.meta.url).pathname;
const src = readFileSync(dir + 'model.js', 'utf8') + ';this.M=M;this.AMPACITY=AMPACITY;this.VOLUME=VOLUME;';
const c = { Math, Object, Array, Infinity }; vm.runInNewContext(src, c); const { M } = c;
let bad = 0; const eq = (n, a, b, t = 1e-6) => { const ok = typeof b === 'number' ? Math.abs(a - b) <= t : a === b; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n, a, b); };
// Book answers
eq('p325 #12 copper takes at most a 20 A breaker', M.breaker({ watts: 1500, awg: 12, size: 20 }).maxBreaker, 20);
eq('p353 two #14/2: 8 in3 of hot and neutral', M.boxfill({ awg: 14, c2: 2, c3: 0, dev: 1, clamp: 0, box: 'c' }).wireVol, 8);
eq('p353 one device on #12: 4.5 in3', M.boxfill({ awg: 12, c2: 2, c3: 0, dev: 1, clamp: 0, box: 'c' }).devVol, 4.5);
const s = M.subpanel({ watts: 4968, size: 30, awg: 10, bond: 0 }); eq('p73 27 A', s.amps, 27, 1e-9); eq('p73 27 A needs a 30 A breaker', s.least, 30);
eq('p73 40 A feeder on 8/3', M.subpanel({ watts: 4968, size: 40, awg: 8, bond: 0 }).wireOk, true);
eq('p73 40 A feeder not on 10/3', M.subpanel({ watts: 4968, size: 40, awg: 10, bond: 0 }).wireOk, false);
eq('p337 6 ft rule: 24 ft wall, 2 receptacles', M.spacing({ rule: 'room', len: 24, n: 2, shift: 0 }).ok, true);
eq('p31 switch loop: both insulated wires hot', M.switch1({ brk: 1, sw: 1, watts: 60, feed: 'light' }).hotSwitch, 2);
eq('p31 white is hot in a loop', M.switch1({ brk: 1, sw: 0, watts: 60, feed: 'light' }).whiteHot, true);
eq('p115 bond wire at 125 A', M.ground({ svc: 125, space: 6, path: 'bond', fault: 1 }).bondAwg, 8);
eq('p115 bond wire at 200 A', M.ground({ svc: 200, space: 6, path: 'bond', fault: 1 }).bondAwg, 6);
const g = { fridge: 1, furnace: 1, sump: 1, garage: 0, tv: 0, bulbs: 4, gen: 5000, surge: 1, start: 'one', link: 'transfer' };
eq('p237 sum x 1.25', M.generator(g).need, 4362.5); eq('5 kW passes one at a time', M.generator(g).startOk, true); eq('fails all at once', M.generator({ ...g, start: 'all' }).startOk, false);
eq('p193 three days', M.solar({ panel: 60, sun: 4.5, n: 3, w: 5, h: 8, ah: 60 }).days, 3);
const o = M.shared({ a: 1200, b: 600, neutral: 0, legs: 'opposite' }); eq('open neutral A', o.va, 80); eq('open neutral B', o.vb, 160);
eq('shared neutral', M.shared({ a: 1200, b: 600, neutral: 1, legs: 'opposite' }).n, 5);
const h = M.heat240({ n: 3, each: 1000, blower: 1, volts: 240 }); eq('heater amps', h.amps, 15.625); eq('sized', h.sized, 19.53125);
// Three-way truth table
for (const a of [0, 1]) for (const b of [0, 1]) for (const m of [0, 1]) { const x = M.threeway({ brk: true, s1: a, s2: b, s3: m, four: 1 }).lit, y = M.threeway({ brk: true, s1: a ^ 1, s2: b, s3: m, four: 1 }).lit; if (x === y) bad++; }
// Halving: every fault found within ceil(log2 n)
for (let n = 2; n <= 12; n++) for (let f = 1; f <= n; f++) { const t = []; let r = M.short({ n, fault: f, tests: t }); while (!r.found) { t.push(Math.floor((r.lo + r.hi) / 2)); r = M.short({ n, fault: f, tests: t }); } if (t.length > r.best || r.lo !== f) bad++, console.log('FAIL halving', n, f); }
// Rod pair falls smoothly with spacing
let last = 99; for (let x = 1; x <= 10; x += 0.5) { const r = M.ground({ svc: 200, space: x, path: 'rod', fault: 1 }).rods; if (!(r < last + 0.02 && r > 12.5)) bad++, console.log('FAIL rods', x, r, last); last = r; }
console.log('rods 6 ft', M.ground({ svc: 200, space: 6, path: 'rod', fault: 1 }));
console.log(bad ? bad + ' FAILED' : 'all model tests pass'); process.exit(bad ? 1 : 0);
