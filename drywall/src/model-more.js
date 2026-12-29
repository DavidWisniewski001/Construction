/* Problems 5, 6, 9, 10, 15 to 17 and 20 to 29. Inches unless a name says otherwise. */
const RAD = Math.PI / 180;
function gableModel({ A, B, p }) {
  const per = p / 12, W = A * 12, half = W / 2, C = (48 - B) / per, reach = C < half - EPS;
  const top = reach ? W - 2 * C : 0, rise = half * per, area = reach ? W * 48 - C * (48 - B) : W * B + half * rise;
  return { per, C, reach, top, ang: Math.atan(per) / RAD, peak: 48 + B + rise, area: area / 144, len: Math.ceil(A / 2 - EPS) * 2, slope: reach ? Math.hypot(C, 48 - B) : Math.hypot(half, rise) };
}
function floatModel({ d, how, glue }) {
  const free = how === "float", open = free ? 0 : d, bend = free ? Math.atan(d / 7) / RAD : 0;
  const screws = (free ? 9 : 10) * (glue === "yes" ? 2 : 4);
  return { open, bend, screws, saved: 100 * (1 - screws / 40), state: open > EPS ? "crack" : d > EPS ? "ride" : "still" };
}
function sandModel({ h, grit, mud, tool }) {
  const big = Math.abs(h) > 1 / 16 + EPS;
  const state = tool === "power" ? "dig" : big ? (h > 0 ? "widen" : "fill") : tool === "wet" && h > 1 / 64 + EPS ? "blunt" : tool === "wet" ? "ok" : grit < 120 ? "scratch" : mud === "light" && grit < 150 ? "soft" : "ok";
  return { state, ok: state === "ok", big, gap: Math.max(0, h), hollow: Math.max(0, -h), dust: { pole: 100, vac: 5, wet: 0, power: 100 }[tool] };
}
function roundModel({ ang, len, eps }) {
  const round = ang >= 120 && len > 4, wander = eps / Math.sin(ang * RAD), R = 0.125 / (1 / Math.sin(ang / 2 * RAD) - 1);
  return { round, wander, times: 1 / Math.sin(ang * RAD), R, wide: 2 * R / Math.tan(ang / 2 * RAD), why: ang < 120 ? "angle" : len <= 4 ? "short" : "round" };
}
function archModel({ w, rise, kind }) {
  const h = w / 2 * rise, R = (w * w / 4 + h * h) / (2 * h), th = 2 * Math.asin(Math.min(1, w / (2 * R))), arc = R * th;
  const state = kind === "half" ? "score" : R >= 32 - EPS ? "dry" : R >= 20 - EPS ? "wet" : "tight";
  return { h, R, th, arc, state, ok: state !== "tight", layers: kind === "half" ? 1 : 2, cuts: kind === "half" ? Math.max(0, Math.ceil(arc - EPS) - 1) : 0, open: kind === "half" ? 0.5 / R : 0, bead: 2 * (arc + 3), staples: 2 * (Math.floor(arc / 2) + 1) };
}
function domeModel({ D, f, s, pos }) {
  const hole = D - 2 * f + 0.5, off = pos === "on" ? 0 : s / 2, xs = [];
  for (let k = -8; k <= 8; k++) xs.push(k * s + off);
  const cut = xs.filter((x) => Math.abs(x) - 0.75 < hole / 2 - EPS);
  return { hole, cut: cut.length, cutX: cut, lap: f - 0.25, state: cut.length ? "cut" : "fits", area: Math.PI * hole * hole / 576 };
}
function soffitModel({ cab, ext, drop, L, light, dir }) {
  const w = cab + ext, frame = w - 0.625, bars = Math.ceil(L * 12 / 16 - EPS) + 1;
  return { w, frame, bars, area: L * (w + drop) / 12, bead: L, block: dir === "par" ? w - 1.5 : 0, state: light === "cans" && ext < 8 ? "light" : "ok" };
}
function cementModel({ board, barrier, s, where, sp, gap }) {
  const max = where === "wall" ? 8 : 6;
  const f = [board === "green" && "green", s > 16 && "span", board !== "dens" && board !== "green" && barrier === "no" && "bare", sp > max && "screws", where === "wall" && gap < 0.25 - EPS && "gap"].filter(Boolean);
  const rows = Math.ceil(36 / sp - EPS) + 1, studs = Math.floor(60 / s + EPS) + (60 % s ? 2 : 1);
  return { faults: f, ok: !f.length, max, rows, studs, screws: rows * studs, wets: board === "green" || (board !== "dens" && barrier === "no") };
}
function garageModel({ type, g, above, H, L }) {
  const need = type === "att" || g < 3, up = H > 9, rows = Math.ceil(H / 4 - EPS), pcs = Math.ceil(L / 16 - EPS);
  return { need, up, ceil: above === "yes", seams: up ? (Math.ceil(L / 4 - EPS) - 1) * H : (rows - 1) * L, butts: up ? 0 : rows * (pcs - 1), sheets: up ? Math.ceil(L / 4 - EPS) : rows * pcs, flatButts: rows * (pcs - 1), rows };
}
function basementModel({ wet, sys, ins, gap, vb }) {
  const stud = sys === "stud", depth = stud ? (ins === "foam" ? 2 : 0) + gap + 4 : 2;
  const state = wet === "yes" ? "damp" : ins === "batt" ? "batt" : vb === "yes" ? "vapor" : !stud && ins !== "none" ? "furr" : stud && ins === "none" && gap < 0.5 - EPS ? "touch" : "ok";
  return { state, ok: state === "ok", depth, lost: 600 - (20 - depth / 6) * (30 - depth / 6) };
}
function trowelModel({ kind, wait, t, area }) {
  const hand = kind === "trowel", gal = area * t / 12 * 7.4805;
  const state = hand ? (wait > 10 ? "stiff" : "ok") : wait < 7 ? "wet" : wait > 15 ? "stiff" : "ok";
  return { gal, pails: Math.ceil(gal / 5 - EPS), state, ok: state === "ok" };
}
function veneerModel({ sys, base, stop, area }) {
  const two = sys === "two", lo = two ? 1 / 8 : 1 / 16, hi = two ? 7 / 32 : 3 / 32, g = (t) => area * t / 12 * 7.4805;
  return { two, lo, hi, galLo: g(lo), galHi: g(hi), wait: two ? 2 : 0, state: base === "gray" ? "base" : stop === "feather" ? "seam" : "ok", cost: 125 };
}
function paperModel({ cover, coats, sand, prep, stain }) {
  const f = [stain === "open" && "bleed", coats < 3 && "coats", sand === "no" && "rough", prep === "bare" && "bare", prep === "paint" && "size"].filter(Boolean);
  const flaws = (coats < 3 ? 3 - coats : 0) + (sand === "no" ? 1 : 0);
  return { faults: f, ok: !f.length, flaws, show: !flaws ? 0 : Math.min(3, flaws + { thin: 1, reg: 0, heavy: -1 }[cover]) };
}
function popModel({ len, t, shr, now }) {
  const pen = Math.max(0, len - t), gap = pen * shr / 100;
  return { pen, gap, state: now === "fixed" ? "fixed" : gap < EPS ? "tight" : now === "push" ? "popped" : "loose" };
}
const HOW = { fill: 0, mesh: 1, bevel: 2, strips: 2, frame: 3 };
function patchModel({ d, s, how }) {
  const need = d <= 0.5 + EPS ? 0 : d <= 5 + EPS ? 1 : d < s - 1.5 - EPS ? 2 : 3, r = HOW[how];
  return { need, state: r < need ? "weak" : r > need ? "over" : "ok", strip: how === "strips" ? d + 6 : 0, piece: how === "strips" ? d - 1 / 8 : how === "frame" ? d - 1 / 4 : how === "bevel" ? d : 0, coats: how === "frame" ? 4 : 3, bay: s - 1.5 };
}
function leakModel({ leak, dry, shape, mold, seal }) {
  const state = leak === "on" ? "leak" : mold >= 10 ? "mold" : dry === "no" ? "wet" : shape === "bow" ? "bow" : seal !== "oil" ? "bleed" : "ok";
  return { state, ok: state === "ok", step: { leak: 1, mold: 2, wet: 3, bow: 4, bleed: 5, ok: 6 }[state] };
}
