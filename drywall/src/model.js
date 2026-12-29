/* Models: inputs in, all outputs out. No drawing code here. */
const evenUp = (ft) => Math.max(8, Math.ceil(ft / 2 - 1e-9) * 2);
const EPS = 1e-9;

/* 1. Seams on one wall. Feet throughout. */
function seamModel({ L, H, len, wid, lay }) {
  const w = wid / 12, pieces = [];
  if (lay === "upright") {
    const cols = Math.ceil(L / w - EPS), sheet = H <= 8 ? 8 : 9;
    for (let c = 0; c < cols; c++) pieces.push({ x: c * w, z: 0, w: Math.min(w, L - c * w), h: H });
    const area = cols * sheet * w;
    return { pieces, rows: 1, butts: [], nButt: 0, buttFt: 0, tapFt: (cols - 1) * H, fromCentre: null, aligned: false,
      order: [{ len: sheet, n: cols }], sheets: cols, area, waste: area - L * H, wallArea: L * H };
  }
  const rows = Math.ceil(H / w - EPS), butts = [], order = {}, add = (l, n = 1) => { order[l] = (order[l] || 0) + n; }, odd = [];
  for (let r = 0; r < rows; r++) {
    const h = Math.min(w, H - r * w), z = H - r * w - h, cuts = [];
    if (L > len + EPS) {
      if (lay === "stagger") { for (let x = len; x < L - EPS; x += len) cuts.push(r % 2 ? L - x : x); }
      else if (lay === "half") { for (let x = r % 2 ? len / 2 : len; x < L - EPS; x += len) cuts.push(x); }
      else for (let x = len; x < L - EPS; x += len) cuts.push(x);
    }
    cuts.sort((a, b) => a - b);
    const ends = [0, ...cuts, L], strip = h <= w / 2 + EPS;
    for (let i = 1; i < ends.length; i++) {
      const pw = ends[i] - ends[i - 1];
      pieces.push({ x: ends[i - 1], z, w: pw, h });
      if (!strip) { if (Math.abs(pw - len) < EPS) add(len); else odd.push(pw); }
    }
    if (strip) add(len, Math.ceil(L / (len * Math.floor(w / h + EPS)) - EPS));
    for (const x of cuts) butts.push({ x, z, h, r });
  }
  const bins = [];
  for (const p of odd.sort((a, b) => b - a)) { const b = bins.find((q) => q + p <= 16 + EPS); if (b === undefined) bins.push(p); else bins[bins.indexOf(b)] = b + p; }
  bins.forEach((b) => add(evenUp(b)));
  const list = Object.entries(order).map(([l, n]) => ({ len: +l, n })).sort((a, b) => b.len - a.len);
  const area = list.reduce((s, o) => s + o.len * w * o.n, 0);
  return { pieces, rows, butts, nButt: butts.length, buttFt: butts.reduce((s, b) => s + b.h, 0), tapFt: (rows - 1) * L,
    fromCentre: butts.length ? Math.min(...butts.map((b) => Math.abs(b.x - L / 2))) : null,
    aligned: butts.some((a) => butts.some((b) => b.r !== a.r && Math.abs(a.x - b.x) < 0.05)),
    order: list, sheets: list.reduce((s, o) => s + o.n, 0), area, waste: area - L * H, wallArea: L * H };
}

/* 2. Room take-off. L, W in inches; walls 8 ft; one door 33 in. wide on a short wall. */
function roomModel({ L, W, span, mud }) {
  const l = evenUp(L / 12), w = evenUp(W / 12), doorWall = evenUp((W - 33) / 12);
  const ceil = span === "W" ? { len: w, n: Math.ceil(L / 48 - EPS) } : { len: l, n: Math.ceil(W / 48 - EPS) };
  const c = {}; const add = (k, n) => { c[k] = (c[k] || 0) + n; };
  add(l, 4); add(w, 3); add(doorWall, 1); add(ceil.len, ceil.n);
  const order = Object.entries(c).map(([k, n]) => ({ len: +k, n })).sort((a, b) => b.len - a.len);
  const area = order.reduce((s, o) => s + o.len * 4 * o.n, 0), floor = L * W / 144;
  const surface = 2 * (L + W) / 12 * 8 + floor;
  return { l, w, doorWall, ceil, order, sheets: order.reduce((s, o) => s + o.n, 0), area, floor, surface, rough: 3.5 * floor,
    screws: area, premix: area * 11 / 1000, powder: area * 80 / 1000, setting: area * 3 / 1000,
    pails: Math.ceil(area * 11 / 5000 - EPS), bags: Math.ceil(area * 80 / 25000 - EPS), setBags: Math.ceil(area * 3 / 1000 - EPS), mud };
}
const HOUSE = [[8, 40], [10, 90], [12, 39], [14, 31], [16, 10]];
const houseTotal = () => HOUSE.reduce((s, [l, n]) => s + l * 4 * n, 0);

/* 3. Ceiling sheet, 4 by 12 ft. Table limits from the book; the sag index is added. */
const BOARDS = {
  r38: { t: 3 / 8, flat: 16, tex: 0, par: 16 }, r12: { t: 1 / 2, flat: 24, tex: 16, par: 16 }, r58: { t: 5 / 8, flat: 24, tex: 24, par: 16 },
  hs12: { t: 1 / 2, flat: 24, tex: 24, par: 16 }, mr12: { t: 1 / 2, flat: 12, tex: 12, par: 12 }, fr58: { t: 5 / 8, flat: 24, tex: 24, par: 16 } };
function ceilingModel({ board, s, dir, tex }) {
  const b = BOARDS[board], limit = Math.min(b.flat, tex === "yes" ? b.tex : 99, dir === "par" ? (tex === "yes" ? 0 : b.par) : 99);
  const gap = board === "fr58" ? 8 : s >= 24 ? 10 : 12;
  const run = dir === "perp" ? 48 : 144, across = dir === "perp" ? 144 : 48;
  const lines = Math.round(across / s) + 1, per = Math.ceil((run - 0.75) / gap - EPS) + 1;
  return { t: b.t, limit, ok: s <= limit, gap, lines, per, screws: lines * per, sag: (s / 16) ** 4 * (0.5 / b.t) ** 2, run, across };
}

/* 4. Build-up over a seam. Inches. */
function jointModel({ b, r, W }) {
  const crown = b - r, half = W / 2, reach = 7;
  const level = (x) => crown >= 0 ? crown * Math.max(0, 1 - Math.abs(x) / half) : Math.abs(x) <= 2.5 ? crown : 0;
  const gap = crown >= 0 ? crown - level(reach) : 0, hollow = Math.max(0, -crown);
  const slope = crown > 0 ? Math.atan(crown / half) * 180 / Math.PI : 0;
  const fill = 12 * (crown >= 0 ? 5 * r + crown * half : 5 * b);
  const state = gap > 1 / 16 + EPS ? "crown" : hollow > 1 / 128 ? "hollow" : "ok";
  const need = crown > 1 / 16 + EPS ? 2 * reach * crown / (1 / 16) : crown > EPS ? 0 : 0;
  return { crown, gap, hollow, slope, fill, state, level, need };
}

/* 5. Three coats. Hours from midnight of day 1; work runs 8 am to 4 pm. */
function coatModel({ T, kind, set, dry, h }) {
  const wait = kind === "setting" ? set : dry, min12 = kind === "setting" ? 45 : 55;
  const ok12 = T >= min12, ok3 = T >= 55;
  const snap = (t) => { let d = Math.floor(t / 24 + EPS), c = t - d * 24; if (c < 8) c = 8; if (c + h > 16 + EPS) { d++; c = 8; } return d * 24 + c; };
  const s1 = 8, s2 = snap(Math.max(s1 + wait, s1 + h)), s3 = snap(Math.max(s2 + wait, s2 + h)), end = s3 + dry;
  const starts = [s1, s2, s3], waits = [wait, wait, dry], okay = [ok12, ok12, ok12 && ok3];
  const sand = (() => { let d = Math.floor(end / 24 + EPS), c = end - d * 24; if (c < 8) c = 8; if (c >= 16) { d++; c = 8; } return d * 24 + c; })();
  const done = okay[2];
  return { wait, min12, starts, waits, okay, sand: done ? sand : null, sandDay: done ? Math.floor(sand / 24) + 1 : null, labour: 3 * h,
    lastCoatDay: done ? Math.floor(s3 / 24) + 1 : null, hot: T > 80, ideal: T >= 65 && T <= 70 };
}

/* 6. One 1/4-in. panel round a curved wall. Inches. */
function curveModel({ R, s, side, wet, kind }) {
  const lim = kind === "flex" ? (wet === "dry" ? 32 : side === "out" ? 15 : 20) : (wet === "dry" ? 60 : 36);
  const studMax = side === "out" && wet === "wet" && R < 32 ? 6 : 9;
  const arc = Math.min(110 * Math.PI / 180, 96 / R), bays = Math.max(1, Math.ceil(arc * R / s - EPS)), step = arc / bays;
  return { lim, studMax, okR: R >= lim, okS: s <= studMax, ok: R >= lim && s <= studMax, arc, bays, step, studs: bays + 1,
    flat: R * (1 - Math.cos(s / (2 * R))), turn: s / R * 180 / Math.PI, strain: 0.25 / (2 * R) * 100, limStrain: 0.25 / (2 * lim) * 100, water: wet === "wet" ? 30 : 0 };
}

/* 7. One screw: does it hold, and what does it meet? Inches. */
function screwModel({ t1, t2, frame, len, cable, plate }) {
  const t = t1 + t2, bite = t2 > 0 ? 7 / 8 : frame === "wood" ? 5 / 8 : 3 / 8, min = t + bite, pen = Math.max(0, len - t);
  const holds = len >= min - EPS, shield = plate === "yes", hit = !shield && pen >= cable - EPS, needPlate = cable < 1.25 - EPS;
  return { t, bite, min, pen, holds, hit, needPlate, miss: Math.max(0, cable - pen), shield,
    state: hit ? "hit" : !holds ? "short" : needPlate && !shield ? "plate" : "ok" };
}

/* 8. Finish level, then paint. */
const FINISH = { attic: 1, tile: 2, heavy: 3, flat: 4, gloss: 5 };
function finishModel({ use, light, L, H, coats, cover }) {
  const level = use === "flat" && light === "harsh" ? 5 : FINISH[use], painted = level >= 3, area = L * H;
  return { level, painted, area, screwCoats: [0, 0, 1, 2, 3, 3][level], paint: painted ? area * coats / cover : 0, primer: painted ? area / cover : 0,
    cans: painted ? Math.ceil(area * coats / cover - EPS) : 0, primerCans: painted ? Math.ceil(area / cover - EPS) : 0 };
}

/* 9. Sound through a 96 sq ft wall. Ratings are the book's; the gap is added. */
const WALLS = {
  plain: { stc: 35, f: "single", a: [0.5], b: [0.5] }, one: { stc: 38, f: "single", a: [0.5], b: [0.5, 0.625] }, both: { stc: 40, f: "single", a: [0.625, 0.5], b: [0.5, 0.625] },
  ins: { stc: 39, f: "single", a: [0.5], b: [0.5], ins: 1 }, stag: { stc: 50, f: "stagger", a: [0.625], b: [0.625], ins: 1 }, board: { stc: 50, f: "single", a: [0.625, -0.5], b: [-0.5, 0.625], ins: 1 },
  chan: { stc: 52, f: "single", a: [0.625], b: [0.625], ins: 1, chan: 1 }, steel: { stc: 40, f: "steel", a: [0.625], b: [0.625] }, steel2: { stc: 48, f: "steel", a: [0.5], b: [0.5, 0.5], ins: 1 } };
function soundModel({ wall, gap, src }) {
  const w = WALLS[wall], f = gap / (96 * 144), stc = -10 * Math.log10((1 - f) * 10 ** (-w.stc / 10) + f);
  const r = Math.round(stc);
  return { rated: w.stc, stc, lost: w.stc - stc, through: Math.max(0, src - stc), loud: 100 * 2 ** (-(stc - 35) / 10), f,
    speech: r >= 50 ? 3 : r >= 42 ? 2 : r > 35 ? 1 : 0, homes: r >= 50, rooms: r >= 60 ? 3 : r >= 40 ? 2 : r >= 35 ? 1 : 0 };
}

/* 10. Rolling paint on a taped wall. Times use added work rates: 3 ft/min of brushing, 25 sq ft/min of rolling. */
function paintModel({ sheen, base, nap, dir, sec, wet }) {
  const shiny = sheen !== "flat", score = { flat: 1, satin: 2, gloss: 3 }[sheen] + { bare: 2, primer: 1, flat: 0, skim: -2 }[base];
  const risk = score <= 1 ? 0 : score <= 3 ? 1 : 2;
  const napFault = shiny ? (nap > 1 / 4 + EPS ? "bubbles" : "ok") : nap < 3 / 8 - EPS ? "thin" : nap > 3 / 8 + EPS ? "stipple" : "ok";
  const time = (2 * sec + 8) / 3 + sec * 8 / 25, lap = time > wet + EPS;
  const faults = [base === "bare" && shiny && "bare", risk === 2 && base !== "bare" && "photo", lap && "lap", napFault !== "ok" && napFault, dir === "along" && "ridge"].filter(Boolean);
  return { shiny, risk, napFault, time, lap, spare: wet - time, maxSec: Math.max(0, (wet - 8 / 3) / (2 / 3 + 8 / 25)), prime: base === "bare" ? 0 : 1, top: shiny ? 2 : 1, faults, ok: !faults.length };
}

/* 11. Spraying a 12 by 12 ft ceiling. Fan angle and hand drift are added. */
const DRIFT = [0.09, -0.12, 0.05, 0.13, -0.07, -0.11, 0.1, 0.02, -0.13, 0.08];
const passField = (fan, gap, shift) => {
  const n = Math.ceil(12 / gap - EPS) + 1, at = Array.from({ length: n }, (_, k) => (12 - (n - 1) * gap) / 2 + k * gap + DRIFT[(k * 3 + shift) % 10] * fan);
  return { n, at, f: (x) => at.reduce((s, c) => { const u = (x - c) / fan; return s + (Math.abs(u) < 0.5 ? Math.cos(Math.PI * u) ** 2 : 0); }, 0) };
};
function sprayModel({ d, ov, layers, stop }) {
  const fan = 2 * d * Math.tan(20 * Math.PI / 180), gap = fan * (1 - ov / 100), A = passField(fan, gap, 0), B = passField(fan, gap, 4);
  const xs = Array.from({ length: 121 }, (_, k) => k / 10), stat = (F) => { const v = xs.map(F.f), m = v.reduce((a, b) => a + b, 0) / v.length; return { m, s: v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length }; };
  const a = stat(A), b = stat(B), two = layers === 2, mean = two ? (a.m + b.m) / 2 : a.m, uneven = 100 * Math.sqrt(two ? a.s + b.s : a.s) / (two ? a.m + b.m : a.m);
  const state = stop === "yes" ? "edge" : d < 2 ? "close" : d > 4 ? "far" : uneven > 15 ? "streaks" : "ok";
  return { fan, gap, n: A.n, passes: A.n * layers, walk: A.n * layers * 12, uneven, state, mean,
    at: (x, y) => two ? (A.f(y) + B.f(x)) / (a.m + b.m) : A.f(y) / a.m, linesA: A.at, linesB: two ? B.at : [] };
}

/* 12. Knocking down spatter. Heights in inches; the stiffening curve is added around the books' 10 to 15 minutes. */
function knockModel({ h, wait, dip, pull }) {
  const q = wait < 10 ? 0.8 : wait <= 15 ? 0.5 : Math.max(0, 0.5 * (30 - wait) / 15), knife = h * (1 - q), reach = h * q;
  const hit = q < EPS ? 0 : dip <= reach + EPS ? 1 : Math.acos(1 - 2 * reach / dip) / Math.PI;
  const state = wait < 10 ? "early" : q < 0.15 ? "late" : hit < 0.9 ? "spotty" : pull === "along" ? "along" : "ok";
  return { q, knife, reach, hit: 100 * hit, state, ok: state === "ok" };
}

/* 13. An old popcorn ceiling: paint it or scrape it. */
function oldModel({ year, job, tool, paint, hours, soak }) {
  const test = year < 1980;
  let state = "ok";
  if (test) state = "test";
  else if (job === "scrape") state = soak < 20 ? "dry" : "ok";
  else state = hours < 24 ? "fresh" : tool !== "spray" && paint === "latex" ? "lift" : tool === "short" ? "nap" : "ok";
  return { test, state, ok: state === "ok", prep: job === "scrape" ? "scrape" : "paint", soakLeft: Math.max(0, 20 - soak), dryLeft: Math.max(0, 24 - hours) };
}
