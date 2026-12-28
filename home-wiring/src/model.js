// Pure models: inputs in, every output out. No drawing code here.
const AMPACITY = { 14: 15, 12: 20, 10: 30, 8: 40, 6: 55, 4: 70, 2: 95 };       // NM copper, book PDF p. 324-326
const VOLUME = { 14: 2, 12: 2.25, 10: 2.5 };                                  // in3 per conductor, book PDF p. 353
const BOXES = {                                                               // max volume units, book PDF p. 354-355
  a: { name: '3 × 2 × 2 in', max: { 14: 5, 12: 4, 10: 4 }, w: 26, h: 39, d: 20 },
  b: { name: '3 × 2 × 2 1/2 in', max: { 14: 6, 12: 5, 10: 5 }, w: 26, h: 39, d: 26 },
  c: { name: '3 × 2 × 2 3/4 in', max: { 14: 7, 12: 6, 10: 6 }, w: 26, h: 39, d: 29 },
  d: { name: '3 × 2 × 3 1/2 in', max: { 14: 9, 12: 8, 10: 7 }, w: 26, h: 39, d: 38 },
  e: { name: '4 × 1 1/2 in square', max: { 14: 10, 12: 9, 10: 8 }, w: 52, h: 52, d: 16 },
  f: { name: '4 × 2 1/8 in square', max: { 14: 15, 12: 13, 10: 12 }, w: 52, h: 52, d: 23 },
};
const LOADS = { fridge: 750, furnace: 1500, sump: 1000, garage: 1100, tv: 300 }; // book PDF p. 237, top of each range
const MOTORS = ['fridge', 'furnace', 'sump', 'garage'];
const OHMS = { 14: 3.07, 12: 1.93, 10: 1.21, 8: 0.764, 6: 0.491, 4: 0.308, 2: 0.194 }; // per 1000 ft, copper
const FEEDER_GROUND = { 10: 10, 8: 10, 6: 10, 4: 8, 2: 8 };
const FEEDER_SIZES = [30, 40, 50, 60, 70, 90];
const near = 1e-9;

const M = {
  switch1(v) {
    const lit = v.brk && v.sw, atSwitch = v.feed === 'switch';
    return { amps: lit ? v.watts / 120 : 0, lit,
      hotSwitch: !v.brk ? 0 : v.sw ? 2 : 1,
      hotLight: !v.brk ? 0 : atSwitch ? (v.sw ? 1 : 0) : (v.sw ? 2 : 1),
      whiteHot: v.brk && !atSwitch };
  },
  threeway(v) {
    const mid = v.four ? v.s3 : 0, leaves = v.s1, arrives = v.s1 ^ mid;
    return { lit: v.brk && arrives === v.s2, leaves: v.brk ? leaves : -1, arrives: v.brk ? arrives : -1, places: v.four ? 3 : 2 };
  },
  breaker(v) {
    const want = v.watts / 120, amp = AMPACITY[v.awg], trips = want > v.size + near;
    const flowing = trips ? 0 : want;
    return { amps: want, ampacity: amp, trips, matched: v.size <= amp, heat: 100 * (flowing / amp) ** 2, over: flowing > amp + near, maxBreaker: amp };
  },
  heat240(v) {
    const rated = v.n * v.each + (v.blower ? 750 : 0), f = v.volts / 240;
    const watts = rated * f * f, amps = watts / v.volts, sized = amps * 1.25;
    return { rated, watts, amps, sized, fits: sized <= 20 + near, trips: amps > 20 + near };
  },
  shared(v) {
    const ra = 14400 / v.a, rb = 14400 / v.b, same = v.legs === 'same';
    let ia, ib, va, vb, n;
    if (v.neutral) { va = vb = 120; ia = 120 / ra; ib = 120 / rb; n = same ? ia + ib : Math.abs(ia - ib); }
    else if (same) { va = vb = ia = ib = n = 0; }
    else { ia = ib = 240 / (ra + rb); va = ia * ra; vb = ib * rb; n = 0; }
    return { ia, ib, n, va, vb, over: n > 20 + near, tripA: ia > 20 + near };
  },
  gfci(v) {
    const covers = v.wiring === 'load', seen = v.where === 'here' || covers, diff = seen ? v.leak : 0;
    const trip = diff >= 5, downOn = !(trip && covers), leakOn = trip ? 0 : v.leak;
    const back = trip ? 0 : 10 + (covers ? 0.5 : 0);
    return { out: trip ? 0 : back + diff / 1000, back, diff, trip, downOn, leakOn };
  },
  spacing(v) {
    const rule = v.rule === 'room' ? 6 : 2, half = v.len / (2 * v.n), shift = Math.max(-half, Math.min(half, v.shift));
    const far = half + Math.abs(shift);
    return { rule, half, shift, far, ok: far <= rule + near, need: Math.ceil(v.len / (2 * rule) - near), gap: v.n > 1 ? 2 * half : 0,
      at: Array.from({ length: v.n }, (_, i) => half + shift + i * 2 * half) };
  },
  boxfill(v) {
    const wires = 2 * v.c2 + 3 * v.c3, grounds = v.c2 + v.c3, u = VOLUME[v.awg];
    const units = wires + 2 * v.dev + (v.clamp ? 1 : 0) + 1, extra = Math.max(0, grounds - 4) * 0.25, max = BOXES[v.box].max[v.awg];
    return { wires, grounds, unit: u, wireVol: wires * u, devVol: 2 * v.dev * u, units, vol: units * u, max, now: units + extra, ok: units <= max, okNow: units + extra <= max + near, left: max - units };
  },
  subpanel(v) {
    const amps = v.watts * 1.25 / 230, amp = AMPACITY[v.awg], g = FEEDER_GROUND[v.awg];
    const share = v.bond ? OHMS[v.awg] / (OHMS[v.awg] + OHMS[g]) : 0;
    return { amps, ampacity: amp, brkOk: v.size >= amps - near, wireOk: amp >= v.size, least: FEEDER_SIZES.find((s) => s >= amps - near) || null, stray: 10 * share };
  },
  ground(v) {
    // Rod resistance: Dwight's formulas, soil chosen so that one 8 ft rod reads 25 ohms.
    const k = 25 / (Math.log(1536) - 1), s = v.space * 12, L = 96;
    const pair = (k / 2) * (Math.log(1536) + Math.log((4 * L) / s) - 2 + s / (2 * L) - s * s / (16 * L * L) + s ** 4 / (512 * L ** 4));
    const loop = 0.5, r = v.path === 'bond' ? loop : v.path === 'rod' ? pair + loop : Infinity;
    const amps = v.fault ? 120 / r : 0, trips = amps > 20;
    return { rods: pair, amps, trips, pipe: !v.fault || trips ? 0 : v.path === 'none' ? 120 : 120 * pair / (pair + loop),
      bondAwg: v.svc <= 125 ? 8 : 6, rodAwg: v.svc < 100 ? 6 : 4, rodDia: v.svc > 100 ? '5/8' : '1/2', spaceOk: v.space >= 6 };
  },
  generator(v) {
    const on = Object.keys(LOADS).filter((k) => v[k]), run = on.reduce((s, k) => s + LOADS[k], 0) + 60 * v.bulbs;
    const m = on.filter((k) => MOTORS.includes(k)).map((k) => LOADS[k]);
    const peak = run + (v.start === 'all' ? m.reduce((a, b) => a + b, 0) : Math.max(0, ...m)), limit = v.gen * v.surge;
    return { run, need: run * 1.25, peak, limit, sizeOk: v.gen >= run * 1.25 - near, startOk: peak <= limit + near, line: v.link === 'cord' ? 7200 : 0 };
  },
  solar(v) {
    const amps = v.n * v.w / 12, use = v.n * v.w * v.h, make = v.panel * v.sun * 0.7, store = v.ah * 12 * 0.5;
    return { amps, mains: v.n * v.w / 120, use, make, store, days: store / use, autoOk: store / use >= 3 - near, makeOk: make >= use - near, need: use * 3 / 6 };
  },
  short(v) {
    let lo = 1, hi = v.n;
    for (const b of v.tests) if (v.fault <= b) hi = Math.min(hi, b); else lo = Math.max(lo, b + 1);
    const open = v.tests.at(-1) || 0;
    return { lo, hi, open, left: hi - lo + 1, count: v.tests.length, best: Math.ceil(Math.log2(v.n)), toward: open ? v.fault <= open : null, found: lo === hi };
  },
};
