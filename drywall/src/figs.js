/* Figures, drawn with the anatomy kit. Each takes (inputs, outputs) and returns SVG markup. */
const VW = 760, VH = 470;
const cam = (pts, azimuth, elevation = 30, pad = 22) => fitProjection(pts, VW, VH, { pad, azimuth, elevation });
const S = (p, o) => solidSvg(p, o), L = (d, o) => lineSvg(d, o);
const at = (P) => (p) => iso(p, P);
const face = (P, pts, shade, tone = "hi", cls = "") => { const d = pathOf(pts.map(at(P)), true); return `<path class="f-face ${cls}" data-shade="${shade}" d="${d}"/>${tone ? L(d, { tone }) : ""}`; };
const seg = (P, a, b, o) => L(segment(a, b, P), o);
const dots = (P, pts, o) => dotsSvg(pts.map(at(P)), o);
const box = (P, x, y, z, w, d, h, o = {}) => S(slabOf({ x, y, w, d, r: o.r ?? 0.6 }, z, h, P, 2, o.bevel ?? 0), o);
const far = (P, list) => [...list].sort((a, b) => depthOf(a, P) - depthOf(b, P));
/* text lying on a floor or standing on a +y face */
const onFloor = (P, x, y, z, t, size, o = {}) => faceTextSvg(topMatrix([x, y], z, P, "x"), t, { size, tone: "mid", ...o });

function deck(P, plan, z, h, { rule, step = 12, every = 4, label } = {}) {
  const out = [`<path class="iso-halo" d="${haloOf(plan, z - h - 5, h, P)}"/>`];
  for (const [x, y] of far(P, corners(plan, 16).map((c) => [...c, 0]))) {
    out.push(S(cylinder(x, y, 7, z - h - 5, 1.6, P, 24), { tone: "lo" }), S(cylinder(x, y, 5.2, z - h - 3.4, 3.4, P, 24), { tone: "mid" }));
  }
  out.push(S(slabOf(plan, z - h, h, P, 6, 1.4), { tone: "mid", inner: L(sideSeam(plan, z - h / 2, P, 6), { tone: "faint" }) }));
  out.push(L(planOutline(insetPlan(plan, 4), z, P, 6), { tone: "faint" }));
  const sc = corners(plan, 9);
  out.push(L(sc.map(([x, y]) => ring(x, y, 2.1, z, P, 14)).join(""), { tone: "lo" }), dots(P, sc.map(([x, y]) => [x, y, z]), { size: 0.6 }));
  if (rule) {
    const st = { x: rule[0] - 4, y: plan.y + plan.d - 14, w: rule[1] - rule[0] + 8, d: 7, r: 1 };
    out.push(S(slabOf(st, z, 0.8, P, 2), { tone: "lo", crease: "none", className: "tape" }));
    const t = topTicks(rule[0], rule[1], step, every, st.y, z + 0.8, [2.6, 7], P);
    out.push(L(t.minor, { tone: "mid" }), L(t.major, { tone: "hi" }));
  }
  return out.join("");
}
function pail(P, x, y, z, s = 1, fill = 1) {
  const r = 6 * s, h = 14.5 * s, out = [];
  out.push(S(cylinder(x, y, r * 0.94, z, h, P, 32), { tone: "mid", inner: L([0.12, 0.72, 0.84].map((q) => sideArc(x, y, r * 0.94, z + h * q, P, 20)).join(""), { tone: "faint" }) }));
  out.push(S(cylinder(x, y, r, z + h, 1.4 * s, P, 32), { tone: "hi", className: fill ? "mud" : "" }), L(ring(x, y, r * 0.8, z + h + 1.4 * s, P, 28), { tone: "lo" }));
  return out.join("");
}
/* a sheet standing on a wall, face toward +y */
function wallSheet(P, x, y, z, w, h, t, o = {}) {
  let inner = "";
  const e = 2.2;
  if (o.taper) inner += (z > 1 ? seg(P, [x, y + t, z + e], [x + w, y + t, z + e], { tone: "faint" }) : "") + (o.top ? "" : seg(P, [x, y + t, z + h - e], [x + w, y + t, z + h - e], { tone: "faint" }));
  return S(slabOf({ x, y, w, d: t, r: 0 }, z, h, P, 1), { tone: "mid", inner });
}

/* ---------- 1. wall ---------- */
const P1 = cam([...boxCorners({ x: -156, y: -26, w: 312, d: 116, r: 4 }, -13, 0), [-144, 0, 112], [144, 0, 112]], 62);
function figSeams(i, o) {
  const P = P1, G = 11, X = -i.L * 6, W = i.L * 12, H = i.H * 12, out = [];
  out.push(deck(P, { x: -156, y: -26, w: 312, d: 116, r: 6 }, 0, 8, { rule: [-144, 144] }));
  /* framing: sole, studs, double top plate */
  out.push(box(P, X, -6, 0, W, 5.5, 1.5, { tone: "lo" }));
  const n = Math.floor(W / 16 - 1e-9);
  for (let k = 0; k <= n + 1; k++) { const x = k > n ? X + W - 1.5 : X + Math.max(0, k * 16 - (k ? 0.75 : 0)); out.push(box(P, x, -6, 1.5, 1.5, 5.5, H - 4.5, { tone: "lo" })); }
  out.push(box(P, X, -6, H - 3, W, 5.5, 1.5, { tone: "mid" }), box(P, X, -6, H - 1.5, W, 5.5, 1.5, { tone: "mid" }));
  const marks = []; for (let k = 1; k <= n; k++) marks.push([X + k * 16, -3.2, H]); out.push(dots(P, marks, { size: 0.7 }));
  /* sheets */
  for (const p of [...o.pieces].sort((a, b) => a.z - b.z || a.x - b.x)) {
    const x = X + p.x * 12, z = p.z * 12, w = p.w * 12, h = p.h * 12;
    out.push(wallSheet(P, x, G, z, w, h, 2.4));
    const sc = [];
    for (let k = 0; k <= n + 1; k++) { const sx = k > n ? X + W - 1 : X + (k ? k * 16 : 1); if (sx > x + 0.5 && sx < x + w - 0.5) for (let q = 0; q < Math.ceil(h / 16) + 1; q++) sc.push([sx, G + 2.4, z + 1.5 + q * (h - 3) / Math.ceil(h / 16)]); }
    out.push(dots(P, sc, { size: 0.45, tone: "mid" }));
  }
  /* taped seams: 8 in. band, seam line on top */
  const y = G + 2.6, band = (a, b, c, d) => face(P, [[a, y, c], [b, y, c], [b, y, d], [a, y, d]], 1, null, "mud");
  if (i.lay === "upright") for (const p of o.pieces.slice(1)) { const x = X + p.x * 12; out.push(band(x - 4, x + 4, 0, H), seg(P, [x, y, 0], [x, y, H], { tone: "hi" })); }
  else for (let r = 1; r < o.rows; r++) { const z = H - r * i.wid; out.push(band(X, X + W, z - 4, z + 4), seg(P, [X, y, z], [X + W, y, z], { tone: "hi" })); }
  for (const b of o.butts) { const x = X + b.x * 12, a = b.z * 12, c = (b.z + b.h) * 12; out.push(band(x - 9, x + 9, a, c), seg(P, [x, y, a], [x, y, c], { tone: "red", className: "bold" })); }
  /* chalk line at the wall centre */
  out.push(seg(P, [0, y, 0], [0, y, H], { tone: "blue", dashed: true }), dots(P, [[0, y, 0], [0, y, H]], { size: 1.1, tone: "hi" }));
  /* the order, lying on skids, true size */
  const sx = -146, sy = 32, on = o.order.flatMap((q) => Array(q.n).fill(q.len)).slice(0, 12);
  for (const k of [10, 60, 84]) out.push(box(P, sx + k, sy, 0, 3.5, i.wid * 0.56, 1.5, { tone: "lo" }));
  on.forEach((len, k) => out.push(box(P, sx, sy, 1.5 + k * 1.6, len * 12, i.wid * 0.56, 1.6, { tone: k === on.length - 1 ? "hi" : "mid", r: 0 })));
  const top = 1.5 + on.length * 1.6, last = on[on.length - 1] * 12;
  out.push(onFloor(P, sx + 8, sy + 18, top, on[on.length - 1] + " FT", 9, { tone: "lo" }));
  /* offcuts: height follows the waste */
  const q = o.waste / 16, ox = 84;
  out.push(box(P, ox, 34, 0, 3, 26, 1.5, { tone: "lo" }), box(P, ox + 38, 34, 0, 3, 26, 1.5, { tone: "lo" }));
  if (q > 0.01) for (let k = 0; k < Math.ceil(q); k++) out.push(box(P, ox - 2 + (k % 2) * 3, 34 + (k % 3), 1.5 + k * 1.6, 46, 24, 1.6 * Math.min(1, q - k), { tone: "mid", r: 0 }));
  void last;
  out.push(pail(P, 142, 42, 0));
  return out.join("");
}

/* ---------- 2. room, opened out ---------- */
const cam2 = (A, B) => cam([[-6, -B, 102], [-6, 0, 102], [A, -B, 102], [A + 112, B + 112, -14], [-14, B + 112, -14], [A + 112, -14, -14], [A, -B, -13]], 52, 34, 14);
function figRoom(i, o) {
  const A = i.L, B = i.W, P = cam2(A, B), H = 96, t = 2.2, out = [];
  const plan = { x: -14, y: -14, w: A + 126, d: B + 126, r: 8 };
  out.push(deck(P, plan, 0, 8, {}));
  /* ceiling hinged back over posts */
  const zc = H + 4;
  for (const [x, y] of far(P, [[2, -B + 2, 0], [A - 4, -B + 2, 0], [2, -20, 0], [A - 4, -20, 0]])) if (y < -14) out.push(box(P, x - 4, y - 4, -13, 11, 11, 2, { tone: "lo" }), box(P, x, y, -11, 3, 3, zc + 5, { tone: "lo" }));
  const cj = i.span === "W";
  const lines = [];
  for (let k = 0; k <= (cj ? B : A) + 0.1; k += 16) cj ? lines.push([[0, -k, zc - 5], [A, -k, zc - 5]]) : lines.push([[k, -B, zc - 5], [k, 0, zc - 5]]);
  for (const [a, b] of lines.reverse()) out.push(cj ? box(P, a[0], a[1] - 1.5, zc - 6, A, 1.5, 6, { tone: "lo", r: 0 }) : "");
  if (!cj) for (const [a] of [...lines].reverse()) out.push(box(P, a[0] - 0.75, -B, zc - 6, 1.5, B, 6, { tone: "lo", r: 0 }));
  for (let k = 0; k < o.ceil.n; k++) {
    if (cj) { const w = Math.min(48, A - k * 48); if (w > 0.2) out.push(box(P, k * 48, -B, zc, w, B, t, { tone: "hi", r: 0 })); }
    else { const j = o.ceil.n - 1 - k, d = Math.min(48, B - j * 48); if (d > 0.2) out.push(box(P, 0, -j * 48 - d, zc, A, d, t, { tone: "hi", r: 0 })); }
  }
  for (let k = 1; k < o.ceil.n; k++) out.push(cj ? seg(P, [k * 48, -B, zc + t], [k * 48, 0, zc + t], { tone: "hi" }) : seg(P, [0, -k * 48, zc + t], [A, -k * 48, zc + t], { tone: "hi" }));
  const cx = [], sp = cj ? [16, 12] : [12, 16];
  for (let x = 2; x < A; x += cj ? 16 : 16) for (let y = 2; y < B; y += 16) cx.push([x, -y, zc + t]);
  out.push(dots(P, cx, { size: 0.45, tone: "lo" })); void sp;
  /* floor boards */
  for (let y = 8; y < B; y += 8) out.push(seg(P, [0, y, 0], [A, y, 0], { tone: "faint" }));
  out.push(L(planOutline({ x: 0, y: 0, w: A, d: B, r: 0 }, 0, P, 1), { tone: "lo" }));
  /* long back wall with a window, two rows */
  for (const z of [0, 48]) out.push(box(P, 0, -t, z, A, t, 48, { tone: "hi", r: 0 }));
  const wx = A * 0.52, wy = 0.05;
  out.push(face(P, [[wx, wy, 34], [wx + 36, wy, 34], [wx + 36, wy, 78], [wx, wy, 78]], 0, "hi"), face(P, [[wx + 3, wy, 37], [wx + 33, wy, 37], [wx + 33, wy, 75], [wx + 3, wy, 75]], 3, "mid"),
    seg(P, [wx + 18, wy, 37], [wx + 18, wy, 75], { tone: "mid" }), seg(P, [wx + 3, wy, 56], [wx + 33, wy, 56], { tone: "mid" }), box(P, wx - 2, 0, 32, 40, 3, 2, { tone: "mid" }));
  /* short back wall with the door */
  for (const z of [0, 48]) out.push(box(P, -t, 0, z, t, B, 48, { tone: "hi", r: 0 }));
  const dy = B - 24 - 33, dx = 0.05, D = (a, b, c, d) => [[dx, a, c], [dx, b, c], [dx, b, d], [dx, a, d]];
  out.push(face(P, D(dy - 3, dy + 36, 0, 83), 2, "mid"), face(P, D(dy, dy + 33, 0, 80), 0, "hi"));
  for (const [a, c, h] of [[5, 6, 30], [19, 6, 30], [5, 42, 32], [19, 42, 32]]) out.push(face(P, D(dy + a, dy + a + 9.5, c, c + h), 1, "lo"));
  out.push(dots(P, [[dx, dy + 30, 38]], { size: 1.6, tone: "hi" }));
  /* studs marked on the walls */
  const sd = []; for (let x = 16; x < A; x += 16) for (const z of [4, 24, 44, 52, 72, 92]) if (x < wx - 1 || x > wx + 37 || z < 32 || z > 80) sd.push([x, 0.1, z]);
  for (let y = 16; y < B; y += 16) for (const z of [4, 24, 44, 52, 72, 92]) if (y < dy - 4 || y > dy + 37 || z > 84) sd.push([0.1, y, z]);
  out.push(dots(P, sd, { size: 0.45, tone: "lo" }));
  /* two front walls laid out on the deck */
  for (const k of [0, 48]) out.push(box(P, A + 3 + k, 0, 0, 48, B, t, { tone: "hi", r: 0 }));
  for (const k of [0, 48]) out.push(box(P, 0, B + 3 + k, 0, A, 48, t, { tone: "hi", r: 0 }));
  const fd = []; for (let y = 8; y < B; y += 16) for (const x of [4, 24, 44, 52, 72, 92]) fd.push([A + 3 + x, y, t]); for (let x = 8; x < A; x += 16) for (const y of [4, 24, 44, 52, 72, 92]) fd.push([x, B + 3 + y, t]);
  out.push(dots(P, fd, { size: 0.45, tone: "lo" }));
  /* length stencilled on each sheet */
  const n = (x, y, z, v) => onFloor(P, x, y, z, v + "", 13, { tone: "mid", anchor: "middle" });
  for (const k of [0, 48]) out.push(n(A / 2, B + 3 + k + 29, t, o.l), n(A + 27 + k, B / 2 + 5, t, o.w));
  for (let k = 0; k < o.ceil.n; k++) if ((cj ? A : B) - k * 48 > 16) out.push(cj ? n(Math.min(k * 48 + 24, (k * 48 + A) / 2), -B / 2 + 5, zc + t, o.ceil.len) : n(A / 2, -Math.min(k * 48 + 24, (k * 48 + B) / 2) + 5, zc + t, o.ceil.len));
  const sm = (m, v) => faceTextSvg(m, v + "", { size: 13, tone: "mid", anchor: "middle" });
  out.push(sm(sideMatrix([A * 0.25, 0.1], 20, P, "left"), o.l), sm(sideMatrix([A * 0.25, 0.1], 68, P, "left"), o.l), sm(sideMatrix([0.1, 28], 20, P, "right"), o.doorWall), sm(sideMatrix([0.1, 28], 68, P, "right"), o.w));
  /* compound and screws in the corner */
  const gx = A + 22, gy = B + 22;
  const buckets = i.mud === "premix" ? o.pails : i.mud === "powder" ? o.bags : o.setBags;
  const spot = Array.from({ length: buckets }, (_, k) => [gx + (k % 3) * 17, gy + Math.floor(k / 3) * 17, 0]);
  for (const [x, y] of far(P, spot)) out.push(i.mud === "premix" ? pail(P, x, y, 0, 1.15) : box(P, x - 7, y - 5, 0, 14, 10, 16, { tone: "hi", r: 2, bevel: 0.8 }) + L(sideSeam({ x: x - 7, y: y - 5, w: 14, d: 10, r: 2 }, 12, P, 2), { tone: "lo" }));
  const bx = gx + 56; for (let k = 0; k < Math.ceil(o.screws / 1000); k++) out.push(box(P, bx - 2, gy - 4, k * 5, 12, 9, 5, { tone: "mid" }), dots(P, [[bx + 4, gy, k * 5 + 5]], { size: 0.8 }));
  return out.join("");
}

/* ---------- 3. ceiling rig ---------- */
const P3 = cam([...boxCorners({ x: -26, y: -20, w: 196, d: 112, r: 6 }, -76, -60), [-14, -8, 15], [160, -8, 15], [160, 56, 15], [-14, 56, 15]], 58, 27);
function figCeiling(i, o) {
  const P = P3, out = [], F = -60, T = o.t * 7, perp = i.dir === "perp";
  out.push(deck(P, { x: -26, y: -20, w: 196, d: 112, r: 6 }, F, 8, { rule: [0, 144] }));
  const post = (x, y) => box(P, x - 4, y - 4, F, 11.5, 11.5, 2, { tone: "lo" }) + box(P, x, y, F + 2, 3.5, 3.5, 11.2 - F - 2, { tone: "mid" }) + dots(P, [[x + 3.5, y + 1.7, F + 10], [x + 3.5, y + 1.7, 4]], { size: 0.6 });
  out.push(post(-12, -8), post(154, -8));
  /* sag */
  const amp = Math.min(17, 1.8 * o.sag * (perp ? 1 : 1.6)), w = (q) => { const u = (q / i.s) % 1; return -16 * amp * u * u * (1 - u) * (1 - u); };
  const run = perp ? 144 : 48, N = perp ? 96 : 48, qs = Array.from({ length: N + 1 }, (_, k) => k * run / N);
  const pt = perp ? (q, y, z) => [q, y, w(q) + z] : (q, x, z) => [x, q, w(q) + z];
  const other = perp ? 48 : 144, hot = o.ok ? "" : "bad";
  if (perp) {
    out.push(face(P, [...qs.map((q) => pt(q, 0, 0)), ...[...qs].reverse().map((q) => pt(q, other, 0))], 3, "mid"));
    out.push(face(P, [...qs.map((q) => pt(q, 48, 0)), ...[...qs].reverse().map((q) => pt(q, 48, -T))], 1, "hi", hot));
    out.push(face(P, [[144, 0, 0], [144, 48, 0], [144, 48, -T], [144, 0, -T]], 0, "hi", hot));
  } else {
    out.push(face(P, [...qs.map((q) => pt(q, 0, 0)), ...[...qs].reverse().map((q) => pt(q, other, 0))], 3, "mid"));
    out.push(face(P, [...qs.map((q) => pt(q, 144, 0)), ...[...qs].reverse().map((q) => pt(q, 144, -T))], 0, "hi", hot));
    out.push(face(P, [[0, 48, 0], [144, 48, 0], [144, 48, -T], [0, 48, -T]], 1, "hi", hot));
  }
  /* back header, joists, screw lines, front header */
  const js = []; for (let k = 0; k < o.lines; k++) js.push(k * i.s);
  const head = (y) => box(P, -16, y, 9.25, 178, 3.5, 3.5, { tone: "mid", bevel: 0.4 });
  const jo = () => js.map((q) => {
    const c = Math.min(Math.max(q - 0.75, 0), (perp ? 144 : 48) - 1.5);
    const b = perp ? box(P, c, -5, 0, 1.5, 58, 9.25, { tone: "mid", r: 0 }) : box(P, -6, c, 0, 156, 1.5, 9.25, { tone: "mid", r: 0 });
    const sc = Array.from({ length: o.per }, (_, k) => { const g = 0.4 + k * (o.run - 0.8) / (o.per - 1); return perp ? [c + 0.75, g, 9.25] : [g, c + 0.75, 9.25]; });
    return b + dots(P, sc, { size: 1.05, tone: "hi" });
  }).join("");
  out.push(jo(), head(-8), head(50));
  if (!perp) for (const x of [-12, 154]) out.push(box(P, x, -8, 12.75, 3.5, 61.5, 3, { tone: "mid" }));
  out.push(post(-12, 50), post(154, 50));
  /* dial gauge under the sheet */
  const mid = perp ? i.s * (Math.round(72 / i.s - 0.5) + 0.5) : 148, gy = perp ? 60 : 44, z0 = -34, r = 12;
  const tip = (perp ? w(mid) : w(gy - (gy % i.s) + i.s / 2)) - T, gx = mid;
  out.push(S(cylinder(gx, gy, 9, F, 3, P, 32, 0.6), { tone: "mid" }), S(cylinder(gx, gy, 1.6, F + 3, z0 - F - 3, P, 16), { tone: "mid" }));
  out.push(S(cylinder(gx, gy, 0.9, z0, Math.max(2, tip - z0), P, 12), { tone: "hi", lit: true }), S(cylinder(gx, gy, 2.2, tip - 1.4, 1.4, P, 16), { tone: "hi", lit: true }));
  const circ = (y, q, m = 48) => Array.from({ length: m }, (_, k) => [gx + q * Math.cos(k / m * 6.2832), y, z0 + q * Math.sin(k / m * 6.2832)]);
  out.push(face(P, circ(gy, r), 0, "mid"), face(P, circ(gy + 4, r), 3, "hi"), L(pathOf(circ(gy + 4, r - 1.6).map(at(P)), true), { tone: "lo" }));
  const ang = (v) => (225 - Math.min(10, v) * 27) * Math.PI / 180, ra = (a, q) => [gx + q * Math.cos(a), gy + 4.1, z0 + q * Math.sin(a)];
  for (let k = 0; k <= 10; k++) out.push(seg(P, ra(ang(k), r - (k % 5 ? 3 : 3.8)), ra(ang(k), r - 1.6), { tone: k % 5 ? "lo" : "hi" }));
  const v = o.sag;
  out.push(seg(P, ra(ang(v) + Math.PI, 2.4), ra(ang(v), r - 3), { tone: o.ok ? "lit" : "red", className: "bold", free: "start" }), dots(P, [ra(0, 0)], { size: 1.2, tone: "hi" }));
  /* texture hopper and screw boxes */
  if (i.tex === "yes") { out.push(pail(P, 22, 64, F, 1.1)); for (const [x, y] of [[36, 62], [40, 68], [33, 71], [44, 63]]) out.push(L(ring(x, y, 1.2, F, P, 10), { tone: "lo" })); }
  for (let k = 0; k < Math.ceil(o.screws / 25); k++) out.push(box(P, 112 + (k % 2) * 13, 60, F + Math.floor(k / 2) * 5, 11, 8, 5, { tone: "mid" }), dots(P, [[117 + (k % 2) * 13, 64, F + Math.floor(k / 2) * 5 + 5]], { size: 0.8 }));
  return out.join("");
}

/* ---------- 4. joint section ---------- */
const P4 = cam([...boxCorners({ x: -126, y: -56, w: 252, d: 118, r: 6 }, -58, -44), [-112, 0, 66], [60, 40, 66]], 64, 24);
function figJoint(i, o) {
  const P = P4, out = [], Z = 160, X = 5, F = -44, Y0 = -44, Y1 = 40, t = 24, rz = i.r * Z, half = i.W / 2 * X;
  out.push(deck(P, { x: -126, y: -56, w: 252, d: 118, r: 6 }, F, 8, {}));
  for (const x of [-92, 84]) out.push(box(P, x, Y0 + 4, F, 8, Y1 - Y0 - 8, 20, { tone: "lo" }));
  out.push(box(P, -3.75, Y0, F, 7.5, Y1 - Y0, 20, { tone: "mid" }));
  const sk = rz > 0.05 ? 2 : 0;
  const prof = (s) => [[s * 100, 0], ...(rz > 0.05 ? [[s * (12.5 + sk), 0], [s * 12.5, -rz]] : []), [s * 0.7, -rz]];
  for (const s of [-1, 1]) {
    const p = prof(s);
    for (let k = 1; k < p.length; k++) out.push(face(P, [[p[k - 1][0], Y0, p[k - 1][1]], [p[k][0], Y0, p[k][1]], [p[k][0], Y1, p[k][1]], [p[k - 1][0], Y1, p[k - 1][1]]], k === 1 ? 3 : 2, "lo"));
    if (s === 1) out.push(face(P, [[100, Y0, 0], [100, Y1, 0], [100, Y1, -t], [100, Y0, -t]], 0, "hi"));
    out.push(face(P, [...p.map(([x, z]) => [x, Y1, z]), [s * 0.7, Y1, -t], [s * 100, Y1, -t]], 1, "hi"));
    out.push(seg(P, [s * 0.7, Y1, -t + 1.4], [s * 100, Y1, -t + 1.4], { tone: "lo" }));
    const g = []; for (let k = 0; k < 46; k++) g.push([s * (4 + (k * 37 % 94)), Y1, -t + 3 + (k * 13 % 11) * 0.45]); out.push(dots(P, g, { size: 0.45, tone: "lo" }));
    out.push(dots(P, [[s * 2.6, Y0 + 14, -rz], [s * 2.6, 0, -rz]], { size: 0.8 }));
  }
  /* compound */
  const c = o.crown * Z, bottom = rz > 0.05 ? [[12.5, -rz], [-12.5, -rz]] : [];
  const shade = Math.min(0.34, o.slope * 0.38);
  if (o.crown >= 0) {
    if (c > 0.05 || rz > 0.05) {
      out.push(face(P, [[-half, Y0, 0], [0, Y0, c], [0, Y1, c], [-half, Y1, 0]], 3, "lo", "mud"));
      out.push(face(P, [[0, Y0, c], [half, Y0, 0], [half, Y1, 0], [0, Y1, c]], 2, "lo", "mud"), `<path class="f-shadow" style="opacity:${shade.toFixed(3)}" d="${pathOf([[0, Y0, c], [half, Y0, 0], [half, Y1, 0], [0, Y1, c]].map(at(P)), true)}"/>`);
      out.push(face(P, [[-half, Y1, 0], [0, Y1, c], [half, Y1, 0], ...(bottom.length ? [[12.5 + sk, Y1, 0], ...bottom.map(([x, z]) => [x, Y1, z]), [-12.5 - sk, Y1, 0]] : [])], 1, "hi", "mudcut"));
    }
  } else if (i.b > 0.001) {
    out.push(face(P, [[-12.5, Y0, c], [12.5, Y0, c], [12.5, Y1, c], [-12.5, Y1, c]], 2, "lo", "mud"));
    out.push(face(P, [[-12.5, Y1, c], [12.5, Y1, c], ...bottom.map(([x, z]) => [x, Y1, z])], 1, "hi", "mudcut"));
  }
  if (i.b > 0.03) out.push(seg(P, [-5, Y1, -rz + 3], [5, Y1, -rz + 3], { tone: "blue", className: "bold" }), dots(P, [[-5, Y1, -rz + 3], [5, Y1, -rz + 3]], { size: 0.9, tone: "hi" }));
  /* 14 in. trowel edge held on the seam */
  const zb = Math.max(0, c), bad = o.state !== "ok";
  if (o.crown >= 0) for (const s of [-1, 1]) { const zz = o.level(7) * Z; if (zb - zz > 0.3) { out.push(seg(P, [s * 35, Y1, zz], [s * 35, Y1, zb], { tone: bad ? "red" : "hi", className: "bold" })); out.push(`<path class="f-gap ${bad ? "bad" : ""}" d="${pathOf([[s * 35, Y1, zz], [s * 35, Y1, zb], [0, Y1, zb]].map(at(P)), true)}"/>`); } }
  else out.push(`<path class="f-gap bad" d="${pathOf([[-12.5, Y1, 0], [12.5, Y1, 0], [12.5, Y1, c], [-12.5, Y1, c]].map(at(P)), true)}"/>`);
  out.push(box(P, -35, Y1 - 1.6, zb, 70, 1.6, 17, { tone: "hi", lit: true, r: 0 }), box(P, -17, Y1 - 4, zb + 17, 34, 5.5, 3, { tone: "mid" }));
  for (const x of [-12, 9]) out.push(box(P, x, Y1 - 3, zb + 20, 3, 3.4, 4, { tone: "mid" }));
  out.push(box(P, -20, Y1 - 4.4, zb + 24, 40, 6, 6, { tone: "hi", r: 2.6, bevel: 0.6 }), dots(P, [-28, -20, 20, 28].map((x) => [x, Y1, zb + 13]), { size: 0.7 }));
  /* raking lamp */
  const lx = -113;
  out.push(S(cylinder(lx, -10, 8, F, 3, P, 30, 0.6), { tone: "mid" }), S(cylinder(lx, -10, 1.6, F + 3, 58, P, 14), { tone: "mid", crease: "none" }), S(cylinder(lx, -10, 3, F + 30, 5, P, 18), { tone: "mid" }));
  out.push(box(P, lx - 6, -20, F + 58, 12, 20, 13, { tone: "hi", r: 2, bevel: 0.6 }), face(P, [[lx + 6, -18, F + 60], [lx + 6, -2, F + 60], [lx + 6, -2, F + 69], [lx + 6, -18, F + 69]], 3, "mid", "tapeface"));
  out.push(L([-14, -10, -6].map((y) => segment([lx + 6, y, F + 60], [lx + 6, y, F + 69], P)).join(""), { tone: "lo" }));
  return out.join("");
}

/* ---------- 5. planning board ---------- */
const SPAN = 312;
const P5 = cam([...boxCorners({ x: -48, y: -20, w: 384, d: 138, r: 8 }, -14, 0), [-28, 0, 76]], 60, 34, 12);
function figCoats(i, o) {
  const P = P5, out = [], DAYS = Math.max(6, Math.floor((o.sand ?? 0) / 24) + 2), DX = SPAN / DAYS, U = DX / 24;
  out.push(deck(P, { x: -48, y: -20, w: 384, d: 138, r: 8 }, 0, 9, {}));
  /* day tiles: work shift is the raised strip */
  for (let d = 0; d < DAYS; d++) {
    out.push(box(P, d * DX + 0.6, -8, 0, DX - 1.2, 98, 1.6, { tone: "lo", r: 1 }));
    out.push(face(P, [[d * DX + 8 * U, -8, 1.65], [d * DX + 16 * U, -8, 1.65], [d * DX + 16 * U, 90, 1.65], [d * DX + 8 * U, 90, 1.65]], 0, "faint"));
    out.push(box(P, d * DX + 3, 94, 0, DX - 6, 13, 2, { tone: "mid", className: "tape" }), onFloor(P, d * DX + DX / 2, 103.5, 2, String(d + 1), 9, { tone: "hi", anchor: "middle" }));
  }
  /* three rails with wait and work blocks */
  [8, 38, 68].forEach((y, k) => {
    out.push(box(P, -3, y + 7, 1.6, DAYS * DX + 6, 2, 2, { tone: "lo" }));
    for (const x of [-6, DAYS * DX + 2]) out.push(box(P, x, y + 1, 1.6, 4, 14, 5, { tone: "mid" }), dots(P, [[x + 2, y + 8, 6.6]], { size: 0.7 }));
    if (o.okay[k]) {
      const s = o.starts[k] * U, w = o.waits[k] * U, h = i.h * U;
      out.push(box(P, s, y + 3, 3.6, w + h, 10, 3, { tone: "mid", className: "mud", r: 1 }));
      const tk = []; for (let q = 6; q < o.waits[k]; q += 6) tk.push([s + h + q * U, y + 8, 6.6]); out.push(dots(P, tk, { size: 0.6, tone: "lo" }));
      out.push(box(P, s, y, 3.6, h, 16, 14, { tone: "hi", lit: true, r: 1, bevel: 0.6 }), L(planOutline({ x: s + 1, y: y + 2, w: Math.max(0.4, h - 2), d: 12, r: 0.6 }, 17.6, P, 2), { tone: "lo" }));
    } else {
      out.push(box(P, -30, y + 1, 0, 14, 14, 5, { tone: "red", className: "badbox", r: 1 }));
    }
  });
  if (o.sand !== null) {
    const x = o.sand * U;
    out.push(S(cylinder(x, 45, 3, 1.6, 2, P, 18), { tone: "mid" }), S(cylinder(x, 45, 0.9, 3.6, 40, P, 12), { tone: "hi", crease: "none" }));
    out.push(face(P, [[x + 0.9, 45, 42], [x + 0.9, 45, 28], [x + 24, 45, 35]], 3, "hi", "tapeface"));
  }
  /* thermometer */
  const tx = -28, ty = -4, z = (T) => 12 + (T - 35);
  out.push(box(P, tx - 9, ty - 7, 0, 18, 14, 4, { tone: "mid", bevel: 0.6 }), box(P, tx - 7, ty - 3, 4, 14, 3, 72, { tone: "mid", r: 1 }));
  out.push(S(cylinder(tx, ty + 2, 3.4, 5, 5, P, 22), { tone: "hi", className: o.okay[2] ? "" : "badbox" }), S(cylinder(tx, ty + 2, 1.5, 10, z(95) - 8, P, 14), { tone: "lo", crease: "none" }), S(cylinder(tx, ty + 2, 1.5, 10, z(i.T) - 10, P, 14), { tone: o.okay[2] ? "hi" : "red", crease: "none", className: o.okay[2] ? "ink" : "badbox" }));
  for (let T = 35; T <= 95; T += 5) out.push(seg(P, [tx + (T % 10 ? 4.6 : 1.4), ty + 0.1, z(T)], [tx + 6.9, ty + 0.1, z(T)], { tone: "lo" }));
  for (const T of [45, 55]) out.push(seg(P, [tx - 7, ty + 0.2, z(T)], [tx + 7, ty + 0.2, z(T)], { tone: T === o.min12 || T === 55 ? "red" : "lo", className: "bold" }));
  out.push(i.kind === "setting" ? box(P, -34, 90, 0, 13, 10, 16, { tone: "hi", r: 2, bevel: 0.8 }) + L(sideSeam({ x: -34, y: 90, w: 13, d: 10, r: 2 }, 12, P, 2), { tone: "lo" }) : pail(P, -28, 96, 0, 1.1));
  return out.join("");
}

/* ---------- 6. curved wall ---------- */
const P6 = cam([[-44, 44, -14], [44, -44, -14], [44, 44, -14], [-36, 36, 62], [36, -36, 62], [-14, -14, 62]], 45, 32, 20);
function figCurve(i, o) {
  const P = P6, out = [], A = Math.PI / 4, conv = i.side === "out", v = [Math.cos(A), Math.sin(A)], push = conv ? 6 : -12;
  const base = [v[0] * push, v[1] * push], sg = conv ? 1 : -1, C = [base[0] - sg * i.R * v[0], base[1] - sg * i.R * v[1]], a0 = conv ? A : A + Math.PI;
  const at2 = (r, d) => [C[0] + r * Math.cos(a0 + d), C[1] + r * Math.sin(a0 + d)];
  const smooth = (r, m = 48) => Array.from({ length: m + 1 }, (_, k) => at2(r, -o.arc / 2 + o.arc * k / m)), facet = (r) => Array.from({ length: o.studs }, (_, k) => at2(r, -o.arc / 2 + o.step * k));
  /* round deck */
  out.push(`<path class="iso-halo" d="${cylinder(0, 0, 62, -14, 8, P, 72).fill}"/>`);
  for (const q of far(P, [0, 1, 2, 3].map((k) => [44 * Math.cos(k * 1.5708), 44 * Math.sin(k * 1.5708), 0]))) out.push(S(cylinder(q[0], q[1], 7, -14, 5, P, 24), { tone: "mid" }));
  out.push(S(cylinder(0, 0, 62, -9, 9, P, 96, 1.2), { tone: "mid", inner: L(sideArc(0, 0, 62, -4.5, P, 60), { tone: "faint" }) }), L(ring(0, 0, 58, 0, P, 90), { tone: "faint" }));
  const rt = radialTicks(0, 0, 62, 120, 10, 0, [1.8, 4], P); out.push(L(rt.minor, { tone: "lo" }), L(rt.major, { tone: "mid" }));
  const th = 1.4, inR = conv ? i.R - th : i.R + th, fr = conv ? [inR - 3.5, inR] : [inR, inR + 3.5];
  const lo = Math.max(1, fr[0]), hi = fr[1];
  const curb = (r1, r2, z, h, o2) => S(extrude([...smooth(r2), ...smooth(r1).reverse()], z, h, P, { convex: false }), o2);
  out.push(curb(lo, hi, 0, 1.5, { tone: "lo" }));
  const st = facet((lo + hi) / 2).map((p, k) => ({ p, d: -o.arc / 2 + o.step * k }));
  st.sort((a, b) => depthOf([...a.p, 0], P) - depthOf([...b.p, 0], P));
  for (const { d } of st) { const h = Math.min(0.75 / i.R, 0.2); out.push(S(extrude([at2(lo, d - h), at2(hi, d - h), at2(hi, d + h), at2(lo, d + h)], 1.5, 57, P), { tone: "mid" })); }
  out.push(curb(lo, hi, 58.5, 1.5, { tone: "mid" }));
  /* the panel, drawn flat between studs */
  const R1 = conv ? inR : i.R, R2 = conv ? i.R : inR;
  const inner = [];
  out.push(S(extrude([...facet(R2), ...facet(R1).reverse()], 3, 48, P, { convex: false }), { tone: "hi", lit: true, className: i.wet === "wet" ? "damp" : "" }));
  const F = facet(i.R + (conv ? 0.05 : -0.05)), sees = (k) => { const d = -o.arc / 2 + o.step * k; return Math.cos(d) > 0.18 || !conv; };
  const sc = []; F.forEach((p, k) => { if (sees(k)) for (const z of [4, 15.5, 27, 38.5, 50]) sc.push([p[0], p[1], z]); }); out.push(dots(P, sc, { size: 0.8, tone: "hi" }));
  F.forEach((p, k) => { if (k && k < F.length - 1 && sees(k)) out.push(seg(P, [p[0], p[1], 3], [p[0], p[1], 51], { tone: o.okS ? "faint" : "lo" })); });
  if (!o.okR) F.forEach((p, k) => { if (k && k < F.length - 1 && sees(k)) { const q = Array.from({ length: 13 }, (_, m) => { const j = ((m * 7 + k * 3) % 5 - 2) * 0.45; return [p[0] - v[1] * j, p[1] + v[0] * j, 3 + m * 4]; }); out.push(L(pathOf(q.map(at(P))), { tone: "red", className: "bold" })); } });
  void inner;
  /* the curve you wanted, against the flats you get */
  out.push(L(pathOf(smooth(i.R).map((p) => iso([p[0], p[1], 51.1], P))), { tone: o.okS ? "blue" : "red", className: "bold" }), dots(P, [smooth(i.R)[0], smooth(i.R)[48]].map((p) => [p[0], p[1], 51.1]), { size: 1, tone: "hi" }));
  /* roller tray when the panel is dampened, screw box always */
  if (conv) {
    if (i.wet === "wet") out.push(pail(P, 4, 48, 0, 0.9), box(P, 20, 40, 0, 14, 9, 3, { tone: "mid", bevel: 0.5 }));
    out.push(box(P, 42, 8, 0, 11, 8, 5, { tone: "mid" }), dots(P, [[47, 12, 5]], { size: 0.8 }));
  } else {
    if (i.wet === "wet") out.push(pail(P, 22, 48, 0, 0.9), box(P, 36, 30, 0, 9, 9, 3, { tone: "mid", bevel: 0.5 }));
    out.push(box(P, 46, 12, 0, 11, 8, 5, { tone: "mid" }), dots(P, [[51, 16, 5]], { size: 0.8 }));
  }
  return out.join("");
}
