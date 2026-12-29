/* Figures for the problems in model-more.js. Same rules as figs.js: (inputs, outputs) in, SVG markup out. */
const line = (P, pts, o) => L(pathOf(pts.map(at(P))), o);
const arcOf = (n, f) => Array.from({ length: n + 1 }, (_, k) => f(k / n));
const drum = (P, x, y, r, z, h, o = {}) => S(cylinder(x, y, r, z, h, P, 28), { tone: "mid", ...o });
const vruler = (P, x, y, z0, z1, step) => { const out = [plane(P, x - 4, x + 4, z0, z1, y, 3, "hi", "tapeface")]; for (let z = z0 + step; z < z1 - 0.1; z += step) out.push(seg(P, [x - 4, y, z], [x - (Math.round((z - z0) / step) % 4 ? 1 : -1.5), y, z], { tone: "hi" })); return out.join(""); };

/* ---------- gable wall ---------- */
const PG = cam([...boxCorners({ x: -86, y: -20, w: 172, d: 96, r: 6 }, -13, 0), [-60, 0, 128], [60, 0, 128]], 62, 26, 12);
function figGable(i, o) {
  const P = PG, u = Math.min(0.74, 126 / o.peak), W = i.A * 12 * u, X = -W / 2, B = i.B * u, h = 48 * u, half = W / 2, out = [];
  const top = (x) => h + B + (half - Math.abs(x)) * o.per, C = o.C * u;
  out.push(deck(P, { x: -86, y: -20, w: 172, d: 96, r: 6 }, 0, 8, {}));
  for (let k = 0; k * 16 * u <= half + 0.1; k++) for (const sg of k ? [-1, 1] : [1]) { const x = Math.max(X, Math.min(-X - 1, sg * k * 16 * u - 0.5)); out.push([x, box(P, x, -4, 0, 1, 3.5, top(x + 0.5), { tone: "lo", r: 0 })]); }
  const st = out.splice(1).sort((a, b) => a[0] - b[0]).map((q) => q[1]); st.push(box(P, X, -4, 0, 1, 3.5, top(X), { tone: "lo", r: 0 }), box(P, -X - 1, -4, 0, 1, 3.5, top(X), { tone: "lo", r: 0 })); out.push(...st);
  for (const s of [-1, 1]) out.push(face(P, [[s * half, -4, h + B], [0, -4, top(0)], [0, 0, top(0)], [s * half, 0, h + B]], s < 0 ? 1 : 3, "mid"), face(P, [[s * half, 0, h + B], [0, 0, top(0)], [0, 0, top(0) + 3], [s * half, 0, h + B + 3]], 1, "mid"));
  out.push(box(P, X, 0, 0, W, 1.6, h, { tone: "mid", r: 0 }));
  const y = 1.6, sh = o.reach ? [[X, y, h], [-X, y, h], [-X, y, h + B], [-X - C, y, 2 * h], [X + C, y, 2 * h], [X, y, h + B]] : [[X, y, h], [-X, y, h], [-X, y, h + B], [0, y, top(0)], [X, y, h + B]];
  out.push(face(P, sh, 3, "hi", "mud"), dots(P, arcOf(Math.round(i.A * 0.75), (q) => [X + 2 + q * (W - 4), y, h + 2]), { size: 0.6 }));
  out.push(face(P, [[X, y, 2 * h], [X + (o.reach ? C : half), y, 2 * h], [X, y, h + B]].slice(0, 3), 3, null, "ghost"), line(P, [[X, y, h + B], [X, y, 2 * h], [X + Math.min(C, half), y, 2 * h]], { tone: "faint", dashed: true }), line(P, [[-X, y, h + B], [-X, y, 2 * h], [-X - Math.min(C, half), y, 2 * h]], { tone: "faint", dashed: true }));
  out.push(seg(P, [-X, y + 0.2, h], [-X, y + 0.2, h + B], { tone: "blue", className: "bold" }));
  if (o.reach) out.push(vruler(P, -X - C, y + 0.4, h, 2 * h, 3 * u * 2), plane(P, -X - C - 14, -X - C + 14, h - 1.5, h + 1.5, y + 0.5, 3, "hi", "tapeface"), seg(P, [-X - C, y + 0.6, 2 * h], [-X, y + 0.6, 2 * h], { tone: "red", className: "bold" }), dots(P, [[-X - C, y + 0.6, 2 * h], [-X, y + 0.6, 2 * h]], { size: 1.1, tone: "red" }));
  /* the two offcuts, flat on the deck */
  const a = Math.min(o.reach ? C : half, 56), b = (48 - i.B) * u * Math.min(1, half / Math.max(C, half)) || 1;
  for (const [ox, oy] of [[-70, 30], [4, 30]]) out.push(face(P, [[ox, oy, 0.6], [ox + a, oy, 0.6], [ox, oy + Math.max(2, b), 0.6]], 3, "mid"));
  return out.join("");
}

/* ---------- floating corner ---------- */
const PF = cam([[-24, 0, -76], [92, 0, -76], [92, 0, 48], [-24, -50, 48], [92, -50, 48], [92, -50, -76]], 66, 22, 18);
function figFloat(i, o) {
  const P = PF, u = 5, lift = i.d * u * 9, y0 = -46, t = 2.6, X1 = 88, out = [], free = i.how === "float";
  const cz = (x) => free ? lift * Math.min(1, x / (7 * u)) : lift, xs = [0, 8, 16, 24, 35, X1];
  out.push(box(P, -18, y0, -74, 18, -y0, 74, { tone: "mid", r: 0 }));
  for (const x of [-14, -9, -4]) out.push(seg(P, [x, 0, -74], [x, 0, 0], { tone: "faint" }));
  const wt = -t; out.push(box(P, 0, y0, -74, t, -y0, 74 + wt, { tone: "hi", r: 0 }));
  if (i.glue === "yes") out.push(plane(P, -1.6, 0, -70, -30, 0.1, 1, null, "tapeface"));
  /* ceiling sheet, then the joist that carries it */
  const lo = xs.map((x) => [x, 0, cz(x) - t]), up = [...xs].reverse().map((x) => [x, 0, cz(x)]);
  if (o.open) out.push(face(P, [[0, 0.05, -t], [t, 0.05, -t], [t, 0.05, lift - t], [0, 0.05, lift - t]], 1, "red", "bad"));
  out.push(face(P, [[X1, y0, lift - t], [X1, 0, lift - t], [X1, 0, lift], [X1, y0, lift]], 0, "hi"), face(P, [...up.map(([x, , z]) => [x, y0, z]).reverse(), ...up], 3, "mid"), face(P, [...lo, ...up], 1, "hi", "mud"));
  if (i.glue === "yes") out.push(plane(P, 40, 80, lift, lift + 1.6, 0.1, 1, null, "tapeface"));
  out.push(box(P, -18, y0, lift + 0.01, X1 + 18, -y0, 44, { tone: "mid", r: 0 }));
  for (const z of [10, 22, 34]) out.push(seg(P, [-18, 0, lift + z], [X1, 0, lift + z], { tone: "faint" }));
  const v = (x, z) => face(P, [[x - 2.2, 0.2, z - t], [x + 2.2, 0.2, z - t], [x + 0.8, 0.2, z], [x + 0.5, 0.2, z + 5], [x, 0.2, z + 7], [x - 0.5, 0.2, z + 5], [x - 0.8, 0.2, z]], 0, "lit", "ink");
  const w = (z) => face(P, [[t, 0.2, z - 2.2], [t, 0.2, z + 2.2], [0, 0.2, z + 0.8], [-5, 0.2, z + 0.5], [-7, 0.2, z], [-5, 0.2, z - 0.5], [0, 0.2, z - 0.8]], 0, "lit", "ink");
  for (const x of i.glue === "yes" ? [free ? 35 : 5] : free ? [35, 78] : [5, 62]) out.push(v(x, cz(x)));
  for (const z of i.glue === "yes" ? [free ? -40 : -7] : free ? [-40] : [-7, -62]) out.push(w(z));
  /* tape and compound in the corner */
  if (o.open) out.push(line(P, [[t, 0.3, -13], [t + 1.2, 0.3, -7], [t, 0.3, -t], [t + 1.5, 0.3, lift * 0.5 - t], [t, 0.3, lift - t]], { tone: "red", className: "bold" }));
  else out.push(face(P, [[t, 0.3, -14], [t, 0.3, -t], [14, 0.3, cz(14) - t], [t + 1.6, 0.3, -t - 1.6]], 1, "hi", "mudcut"));
  if (free) out.push(seg(P, [0, 0.3, lift + 14], [35, 0.3, lift + 14], { tone: "blue", className: "bold" }), dots(P, [[0, 0.3, lift + 14], [35, 0.3, lift + 14]], { size: 1.1 }));
  return out.join("");
}

/* ---------- sanding ---------- */
const PS = cam([...boxCorners({ x: -112, y: -58, w: 224, d: 112, r: 4 }, -34, -18), [-90, 10, 62], [90, 10, 62], [-30, -50, 78], [40, -50, 78]], 64, 27, 14);
function figSand(i, o) {
  const P = PS, out = [], E = i.h * 210, y0 = -50, y1 = 46, prof = (x) => Math.abs(x) > 62 ? 0 : E * (0.5 + 0.5 * Math.cos(x / 62 * Math.PI));
  out.push(deck(P, { x: -112, y: -58, w: 224, d: 112, r: 4 }, -18, 8, {}));
  const xs = arcOf(48, (q) => -100 + 200 * q), f = xs.map((x) => [x, y1, prof(x)]);
  out.push(face(P, [[100, y0, 0], [100, y1, 0], [100, y1, -17], [100, y0, -17]], 0, "hi"));
  const mx = xs.filter((x) => Math.abs(x) <= 62.5);
  out.push(face(P, [...xs.map((x) => [x, y0, prof(x)]), ...[...f].reverse()], 3, "mid"), face(P, [...mx.map((x) => [x, y0, prof(x)]), ...[...mx].reverse().map((x) => [x, y1, prof(x)])], 3, null, "mud"));
  out.push(face(P, [...f, [100, y1, -17], [-100, y1, -17]], 1, "hi"));
  out.push(face(P, [...mx.map((x) => [x, y1 + 0.1, prof(x)]), [60, y1 + 0.1, 0], [30, y1 + 0.1, -7 + Math.min(0, E) * 0], [-30, y1 + 0.1, -7], [-60, y1 + 0.1, 0]], 1, "mid", "mudcut"), seg(P, [-24, y1 + 0.2, Math.min(-5, E - 1.5)], [24, y1 + 0.2, Math.min(-5, E - 1.5)], { tone: "red" }), seg(P, [0, y1 + 0.2, -7], [0, y1 + 0.2, -17], { tone: "hi", className: "bold" }));
  if (o.state === "scratch" || o.state === "soft") for (let k = 0; k < 26; k++) { const x = -50 + rnd(k) * 96, a = -44 + rnd(k + 9) * 40; out.push(seg(P, [x, a, prof(x) + 0.1], [x + 2, a + 12 + rnd(k + 5) * 18, prof(x + 2) + 0.1], { tone: "red" })); }
  if (o.state === "dig") out.push(face(P, arcOf(26, (q) => [-14 + 20 * Math.cos(q * 6.283), -22 + 15 * Math.sin(q * 6.283), prof(-14) + 0.1]), 0, "red", "bad"));
  /* the sander, at the back */
  const hz = prof(-14) + 0.6, hy = -26;
  if (i.tool === "power") out.push(drum(P, -14, hy, 15, hz, 3, { tone: "hi" }), drum(P, -14, hy, 11, hz + 3, 12, { tone: "mid" }), rod(P, 64, [-14, hy, hz + 11], [30, hy + 8, hz + 18], 3.4, { shade: 2 }));
  else if (i.tool === "wet") out.push(box(P, -30, hy - 9, hz, 32, 20, 10, { tone: "hi", r: 3, bevel: 1.4, className: "tape" }), dots(P, Array.from({ length: 20 }, (_, k) => [-27 + rnd(k) * 26, hy - 6 + rnd(k + 8) * 14, hz + 10]), { size: 0.8 }), dots(P, Array.from({ length: 9 }, (_, k) => [-34 + rnd(k) * 40, hy + 14 + rnd(k + 3) * 6, hz]), { size: 1.2, tone: "blue" }));
  else { out.push(box(P, -36, hy - 8, hz, 44, 16, 1.4, { tone: "hi", r: 0, className: "ink" }), box(P, -36, hy - 8, hz + 1.4, 44, 16, 3, { tone: "hi", r: 1 }), drum(P, -14, hy, 4, hz + 4.4, 4, { tone: "hi" }), rod(P, 64, [-14, hy, hz + 8], [26, hy - 18, 76], 1.8, { shade: 3 })); if (i.tool === "vac") out.push(rod(P, 64, [4, hy, hz + 5], [30, hy + 6, hz + 9], 2.6, { shade: 1 }), rod(P, 64, [30, hy + 6, hz + 9], [72, hy, 1.5], 2.6, { shade: 1 })); }
  const n = Math.round(o.dust * 0.7); if (n) out.push(dots(P, Array.from({ length: n }, (_, k) => [-60 + rnd(k + 2) * 110, hy - 14 + rnd(k + 31) * 34, 6 + rnd(k + 77) ** 1.4 * 50]), { size: 0.8, tone: "lo" }));
  /* wide trowel held across the seam as a straightedge */
  const zb = Math.max(E, 0) + 0.2, ty = y1 - 2;
  const gp = xs.filter((x) => Math.abs(x) <= 80); out.push(face(P, [...gp.map((x) => [x, ty, prof(x)]), [80, ty, zb], [-80, ty, zb]], 1, null, o.big ? "bad" : "tapeface"));
  out.push(box(P, -80, ty, zb, 160, 1.2, 26, { tone: "hi", r: 0 }), box(P, -34, ty + 1, zb + 11, 68, 4, 5, { tone: "hi", r: 1.5, lit: true }), dots(P, [[-60, ty + 1.3, zb + 14], [60, ty + 1.3, zb + 14]], { size: 0.9 }));
  return out.join("");
}

/* ---------- wide inside corner, turned over ---------- */
const PR = cam([[-78, -86, 40], [78, -86, 40], [-78, 86, 40], [78, 86, 40], [0, 86, -20], [-60, 86, -14], [60, 86, -14]], 74, 42, 16);
function figRound(i, o) {
  const P = PR, a = (180 - i.ang) / 2 * RAD, D = 74, Y = 40 + i.len * 2.8, out = [], E = 34, ys = arcOf(40, (q) => -Y + 2 * Y * q);
  const wob = (y) => o.wander * E * Math.sin(y * 0.09 + 0.6) * 0.5, pt = (s, d, y, z = 0) => [s * d * Math.cos(a), y, d * Math.sin(a) + z];
  const cr = ys.map((y) => [wob(y), y, 0]);
  for (const s of [-1, 1]) out.push(face(P, [...cr, pt(s, D, Y), pt(s, D, -Y)], s < 0 ? 3 : 2, "mid"));
  const th = 6; for (const s of [-1, 1]) out.push(face(P, [[wob(Y), Y, 0], pt(s, D, Y), pt(s, D, Y, -th), [0, Y, -th]], 1, "hi"));
  for (const s of [-1, 1]) for (const d of [30, 60]) out.push(dots(P, arcOf(7, (q) => pt(s, d, -Y + 6 + q * (2 * Y - 12))), { size: 0.6, tone: "lo" }));
  if (o.round) {
    const w = 26, zc = (x) => { const d = Math.abs(x) / Math.cos(a), k = Math.min(1, d / w); return Math.abs(x) * Math.tan(a) + 6 * (1 - k * k) * Math.sin(a) * 1.4; }, ws = arcOf(16, (q) => (2 * q - 1) * w * Math.cos(a));
    out.push(face(P, [...ws.map((x) => [x, -Y, zc(x)]), ...[...ws].reverse().map((x) => [x, Y, zc(x)])], 3, null, "mud"));
    for (const x of [ws[3], ws[13]]) out.push(seg(P, [x, -Y, zc(x)], [x, Y, zc(x)], { tone: "faint" }));
    out.push(line(P, ws.map((x) => [x, Y, zc(x)]), { tone: "hi", className: "bold" }), line(P, [[ws[0], -Y, zc(ws[0])], [ws[0], Y, zc(ws[0])]], { tone: "lo" }), line(P, [[ws[16], -Y, zc(ws[16])], [ws[16], Y, zc(ws[16])]], { tone: "lo" }));
    const ty = 0; out.push(face(P, [...ws.map((x) => [x * 1.1, ty, zc(x) + 0.4]), ...[...ws].reverse().map((x) => [x * 1.1, ty - 5, zc(x) + 16])], 1, "hi", ""), rod(P, 74, [0, ty - 5, 14], [0, ty - 13, 34], 3, { shade: 2 }));
  } else {
    out.push(line(P, cr, { tone: o.wander > 0.15 ? "red" : "hi", className: "bold" }), seg(P, [0, -Y, 0.2], [0, Y, 0.2], { tone: "blue", dashed: true }));
  }
  const r = 26; out.push(line(P, arcOf(20, (q) => { const g = a + q * (Math.PI - 2 * a); return [r * Math.cos(g), Y + 0.2, r * Math.sin(g)]; }), { tone: "blue" }), dots(P, [pt(1, r, Y + 0.2), pt(-1, r, Y + 0.2)], { size: 1 }));
  return out.join("");
}

/* ---------- archway ---------- */
const PA = cam([...boxCorners({ x: -92, y: -24, w: 190, d: 104, r: 6 }, -13, 0), [-66, 0, 112], [66, 0, 112]], 60, 28, 12);
function figArch(i, o) {
  const P = PA, u = 1.1, w = i.w * u, h = o.h * u, X = 66, H = 112, sp = 100 - h, R = o.R * u, T = 13, out = [], half = o.th / 2, cz = sp + h - R;
  const arc = arcOf(30, (q) => { const g = -half + q * o.th; return [R * Math.sin(g), cz + R * Math.cos(g)]; });
  out.push(deck(P, { x: -92, y: -24, w: 190, d: 104, r: 6 }, 0, 8, {}), box(P, -X, -T, 0, X - w / 2, T, 0.01, { tone: "lo", r: 0 }));
  out.push(face(P, [[-w / 2, -T, 0], [-w / 2, 0, 0], [-w / 2, 0, sp], [-w / 2, -T, sp]], 0, "mid"));
  for (let k = 0; k < 14; k++) { const [a, b] = [arc[k], arc[k + 1]], nx = -a[0], nz = cz - a[1]; if (nx * 0.44 + nz * 0.47 > 0) out.push(face(P, [[a[0], -T, a[1]], [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], -T, b[1]]], 1, "faint")); }
  out.push(face(P, [[-X, 0, 0], [-X, 0, H], [X, 0, H], [X, 0, 0], [w / 2, 0, 0], [w / 2, 0, sp], ...[...arc].reverse().map(([x, z]) => [x, 0, z]), [-w / 2, 0, sp], [-w / 2, 0, 0]], 2, "hi"));
  out.push(face(P, [[X, -T, 0], [X, 0, 0], [X, 0, H], [X, -T, H]], 0, "hi"), face(P, [[-X, -T, H], [X, -T, H], [X, 0, H], [-X, 0, H]], 3, "hi"));
  const tone = o.ok ? "blue" : "red"; out.push(line(P, arc.map(([x, z]) => [x, 0.2, z]), { tone, className: "bold" }));
  for (const s of [-1, 1]) out.push(seg(P, [s * w / 2, 0.2, 2], [s * w / 2, 0.2, sp - 2], { tone: "mid", className: "bold" }), dots(P, arcOf(5, (q) => [s * (w / 2 + 3), 0.2, 6 + q * (sp - 12)]), { size: 0.6 }));
  out.push(dots(P, arc.filter((_, k) => k % 2 === 1).map(([x, z]) => { const g = Math.atan2(x, z - cz); return [x + 3 * Math.sin(g), 0.2, z + 3 * Math.cos(g)]; }), { size: 0.6 }));
  /* the strip itself, standing on edge in front */
  const k = Math.min(1.1, 84 / o.arc), r = o.R * k, t = 4, hh = 17, n = o.cuts ? Math.min(40, o.cuts + 1) : 24, cx = 0, cy = 74 - (1 - Math.cos(half)) * r * 0.55, g = (q) => -half + q * o.th, at2 = (q, rr) => [cx + rr * Math.sin(g(q)), cy + r * Math.cos(half) - rr * Math.cos(g(q))];
  const parts = Array.from({ length: n }, (_, m) => { const a = m / n, b = (m + 1) / n, e = o.cuts ? 0.12 / n : 0; const q = [at2(a, r), at2(b, r), at2(b - e, r + t), at2(a + e, r + t)]; return { d: q.reduce((s, c) => s + c[0] * 0.5 + c[1] * 0.87, 0), q }; }).sort((a, b) => a.d - b.d);
  for (const { q } of parts) { const v = (a, b, sh) => face(P, [[...a, 0], [...b, 0], [...b, hh], [...a, hh]], sh, "faint"); out.push(v(q[3], q[2], 1), v(q[0], q[1], 2), face(P, q.map((c) => [...c, hh]), 3, o.ok ? "mid" : "red", o.ok ? "mud" : "bad")); }
  if (o.state === "wet") out.push(drum(P, 78, 62, 5, 0, 13, { className: "damp" }), drum(P, 78, 62, 1.8, 13, 5, { tone: "hi" }), rod(P, 60, [78, 62, 17], [71, 65, 18], 1.2));
  return out.join("");
}

/* ---------- dome, seen from the attic ---------- */
const PD = cam([...boxCorners({ x: -82, y: -72, w: 164, d: 144, r: 6 }, -52, -36), [-70, -62, 44], [70, 62, 20], [0, 0, 56]], 58, 36, 14);
function figDome(i, o) {
  const P = PD, u = 1.55, R = o.hole / 2 * u, X = 74, Y = 62, jh = 13, out = [], hy = R + 3.2;
  out.push(deck(P, { x: -82, y: -72, w: 164, d: 144, r: 6 }, -36, 8, {}));
  for (const [x, y] of [[-70, -58], [66, -58], [-70, 54], [66, 54]]) out.push(box(P, x, y, -36, 4, 4, 33, { tone: "lo" }));
  out.push(box(P, -X, -Y, -3, 2 * X, 2 * Y, 3, { tone: "hi", r: 0 }));
  const off = i.pos === "on" ? 0 : i.s / 2, xs = []; for (let k = -6; k <= 6; k++) { const x = (k * i.s + off) * u; if (Math.abs(x) < X - 2) xs.push(x); }
  const isCut = (x) => Math.abs(x / u) - 0.75 < o.hole / 2 - EPS, J = (x, a, b, c) => box(P, x - 1.2, a, 0, 2.4, b - a, jh, { tone: c || "mid", r: 0 });
  const hx = o.cut ? xs.filter((x) => !isCut(x)) : [], L0 = Math.max(-X, ...hx.filter((x) => x < 0)), L1 = Math.min(X, ...hx.filter((x) => x > 0));
  const hd = (y) => o.cut ? box(P, L0 + 1.2, y - 1.6, 0, L1 - L0 - 2.4, 3.2, jh, { tone: "hi", r: 0, className: "tape hdr" }) : "";
  for (const x of xs.filter((x) => x <= 0 && !isCut(x))) out.push(J(x, -Y, Y));
  const cu = xs.filter(isCut); if (hy < Y - 3) { for (const x of cu) out.push(J(x, -Y, -hy - 1.6)); out.push(hd(-hy)); }
  const flange = R + 1.2; out.push(drum(P, 0, 0, flange, 0, 1, { tone: "hi" }));
  const N = 16, ht = Math.min(38, R * 0.72); for (let k = 0; k < N; k++) { const a = k / N * Math.PI / 2, b = (k + 1) / N * Math.PI / 2; out.push(S(cylinder(0, 0, R * Math.cos(a), 1 + ht * Math.sin(a), ht * (Math.sin(b) - Math.sin(a)), P, 40), { tone: k ? "faint" : "hi" })); }
  out.push(box(P, -5, -5, 1 + ht * 0.99, 10, 10, 7, { tone: "hi", r: 1, lit: true }));
  if (hy < Y - 3) { out.push(hd(hy)); for (const x of cu) out.push(J(x, hy + 1.6, Y)); }
  for (const x of xs.filter((x) => x > 0 && !isCut(x))) out.push(J(x, -Y, Y));
  return out.join("");
}

/* ---------- soffit over cabinets ---------- */
const PO = cam([...boxCorners({ x: -100, y: -16, w: 200, d: 84, r: 6 }, -13, 0), [-90, 0, 104], [90, 0, 104], [90, 50, 96]], 60, 24, 12);
function figSoffit(i, o) {
  const P = PO, u = 1.7, W = o.w * u, cab = i.cab * u, Z = 40, H = i.drop * u, X = 40 + i.L * 3, out = [], top = Z + H;
  out.push(deck(P, { x: -100, y: -16, w: 200, d: 84, r: 6 }, 0, 8, {}), box(P, -X, -4, 0, 2 * X, 4, top + 2, { tone: "mid", r: 0 }));
  /* cabinets */
  out.push(box(P, -X + 6, 0, 8, 2 * X - 12, cab, Z - 8, { tone: "hi", r: 0 }));
  const n = Math.max(2, Math.round(i.L / 2)), cw = (2 * X - 12) / n; for (let k = 0; k < n; k++) { const x = -X + 6 + k * cw; out.push(line(P, [[x + 2, cab + 0.1, 11], [x + cw - 2, cab + 0.1, 11], [x + cw - 2, cab + 0.1, Z - 3], [x + 2, cab + 0.1, Z - 3], [x + 2, cab + 0.1, 11]], { tone: "mid" }), dots(P, [[x + (k % 2 ? 4.5 : cw - 4.5), cab + 0.1, 15]], { size: 1 })); }
  if (i.light === "cans") for (const x of [-X * 0.45, X * 0.45]) { const y = cab + Math.max(3, (W - cab) / 2); out.push(`<path class="f-cone ${o.state === "ok" ? "" : "no"}" d="${pathOf(convexHull([[x - 4, y, Z], [x + 4, y, Z], ...arcOf(20, (q) => [x + 17 * Math.cos(q * 6.283), y + 13 * Math.sin(q * 6.283), 0])].map(at(P))), true)}"/>`); }
  /* left half: framing, right half: covered */
  const f = 2.6, mid = 4, F = W - 1, bars = Math.max(2, Math.round(o.bars / 2));
  out.push(box(P, -X, 0, Z, X + mid, f, f, { tone: "hi", r: 0 }));
  for (let k = 0; k < bars; k++) out.push(box(P, -X + k * (X + mid - f) / (bars - 1), f, Z, f, Math.max(0.5, F - 2 * f), f, { tone: "mid", r: 0 }));
  out.push(box(P, -X, F - f, Z, X + mid, f, f, { tone: "hi", r: 0 })); for (let k = 0; k < bars; k++) out.push(box(P, -X + k * (X + mid - f) / (bars - 1), F - f, Z + f, f, f, H - 2 * f, { tone: "mid", r: 0 })); out.push(box(P, -X, F - f, top - f, X + mid, f, f, { tone: "hi", r: 0 }));
  if (i.light === "cans") out.push(drum(P, -X * 0.45, cab + Math.max(3, (W - cab) / 2), 5, Z + 1, 9, { tone: "hi", lit: true }));
  out.push(box(P, mid, 0, Z - 1, X - mid, W, H + 1, { tone: "hi", r: 0 }), seg(P, [mid, W + 0.1, Z - 1], [X, W + 0.1, Z - 1], { tone: "blue", className: "bold" }), dots(P, arcOf(6, (q) => [mid + 5 + q * (X - mid - 10), W + 0.1, Z + 3]), { size: 0.7 }));
  /* joists above */
  if (i.dir === "perp") for (let x = -X + 2; x < X - 2; x += 20) out.push(box(P, x, -4, top, 2.6, W + 12, 11, { tone: "lo", r: 0 }));
  else { out.push(box(P, -X, 2, top, 2 * X, 2.6, 11, { tone: "lo", r: 0 })); for (let x = -X + 4; x < X - 4; x += 22) out.push(box(P, x, 0, top, 5, W - 2.6, 2.6, { tone: "hi", r: 0, className: "tape" })); out.push(box(P, -X, W + 6, top, 2 * X, 2.6, 11, { tone: "lo", r: 0 })); }
  return out.join("");
}

/* ---------- cement board, exploded ---------- */
const PC = cam([...boxCorners({ x: -92, y: -24, w: 184, d: 118, r: 6 }, -13, 0), [-74, 0, 116], [74, 26, 116]], 58, 26, 12);
function figCement(i, o) {
  const P = PC, X = 72, H = 112, out = [], F = (k) => o.faults.includes(k), sp = i.s * 2.2, bz = 22 + Math.max(0.4, i.gap * 16);
  out.push(deck(P, { x: -92, y: -24, w: 184, d: 118, r: 6 }, 0, 8, {}), box(P, -X, -10, 0, 2 * X, 8, 3, { tone: "mid", r: 0 }));
  const st = []; for (let x = -X; x < X - 3; x += sp) st.push(x); st.push(X - 3);
  for (const x of st) out.push(box(P, x, -10, 3, 3, 8, H - 6, { tone: "mid", r: 0 }));
  out.push(box(P, -X, -10, H - 3, 2 * X, 8, 3, { tone: "mid", r: 0 }));
  const drops = (y, n, x0, x1, t) => dots(P, Array.from({ length: n }, (_, k) => [x0 + rnd(k + 3) * (x1 - x0), y, 26 + rnd(k + 41) * 78]), { size: 1.5, tone: t });
  if (o.wets) out.push(drops(-1.6, 34, -X, X, "blue"));
  if (i.barrier === "yes") { out.push(plane(P, -X + 14, X, 4, H, 7, 1, "blue", "sheetw")); for (const z of [40, 78]) out.push(seg(P, [-X + 14, 7.1, z], [X, 7.1, z], { tone: "blue" })); }
  const cls = i.board === "green" ? "grn" : i.board === "dens" ? "mud" : "", x0 = -X + 30, mz = (bz + H) / 2;
  const bd = (a, b, c, d) => { out.push(box(P, a, 20, c, b - a, 4, d - c, { tone: "hi", r: 0, className: cls })); const g = []; for (let x = a + 3; x < b; x += Math.min(sp, 40)) for (let z = c + 3; z < d - 1; z += i.sp * 2.2) g.push([x, 24.1, z]); out.push(dots(P, g, { size: 0.9, tone: F("screws") ? "red" : "hi" })); if (!cls) { const m = []; for (let k = 0; k < 90; k++) m.push([a + rnd(k + a) * (b - a), 24.1, c + rnd(k + 200) * (d - c)]); out.push(dots(P, m, { size: 0.45, tone: "lo" })); } };
  bd(x0, 20, bz, mz - 1); bd(22, X, bz, mz - 1); bd(x0, -6, mz + 1, H); bd(-4, X, mz + 1, H);
  if (F("green")) for (let k = 0; k < 7; k++) { const x = x0 + 8 + rnd(k) * 86, z = 32 + rnd(k + 5) * 60; out.push(face(P, arcOf(14, (q) => [x + (6 + 3 * rnd(k + 2)) * Math.cos(q * 6.283), 24.2, z + (5 + 3 * rnd(k + 4)) * Math.sin(q * 6.283)]), 1, "red", "bad")); }
  /* tile over the right end */
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (c + r * 0.6 > 0.5 || r > 0) out.push(box(P, 32 + c * 13.4, 32, bz + r * 13.4, 12.6, 2, 12.6, { tone: "hi", r: 0.8 }));
  out.push(drops(35, 12, 30, X, "blue"));
  out.push(box(P, -X, 26, 0, 2 * X, 44, 21, { tone: "hi", r: 6, bevel: 1.4 }), L(planOutline({ x: -X + 7, y: 33, w: 2 * X - 14, d: 30, r: 10 }, 21, P, 6), { tone: "mid" }));
  if (F("gap")) out.push(seg(P, [x0, 24.2, bz], [30, 24.2, bz], { tone: "red", className: "bold" }));
  return out.join("");
}

/* ---------- garage ---------- */
const PE = cam([...boxCorners({ x: -140, y: -66, w: 290, d: 132, r: 8 }, -13, 0), [-120, -40, 92], [120, -46, 96]], 56, 32, 12);
function figGarage(i, o) {
  const P = PE, u = 5, H = i.H * u, g = i.type === "att" ? 0 : i.g * u, x0 = -44 + g, x1 = x0 + 92, d = 24 + i.L * 2.2, Y = d / 2, out = [], hot = o.need ? "tapeface" : "";
  out.push(deck(P, { x: -140, y: -66, w: 290, d: 132, r: 8 }, 0, 8, {}));
  out.push(box(P, -122, -46, 0, 76, 92, 52, { tone: "mid", r: 0 }), face(P, [[-124, 48, 52], [-44, 48, 52], [-44, 0, 88], [-124, 0, 88]], 2, "hi"), face(P, [[-44, -48, 52], [-44, 48, 52], [-44, 0, 88]], 0, "hi"));
  for (const x of [-112, -72]) out.push(plane(P, x, x + 18, 18, 40, 46.1, 0, "hi"), seg(P, [x + 9, 46.1, 18], [x + 9, 46.1, 40], { tone: "mid" })); out.push(plane(P, -89, -77, 0, 36, 46.1, 3, "hi"), dots(P, [[-79.5, 46.2, 17]], { size: 1 }));
  if (g) { out.push(seg(P, [-46, 52, 0.1], [x0, 52, 0.1], { tone: o.need ? "red" : "blue", className: "bold" }), dots(P, [[-46, 52, 0.1], [x0, 52, 0.1]], { size: 1.2, tone: o.need ? "red" : "blue" })); }
  /* garage floor, the wall next to the house, back wall */
  out.push(face(P, [[x0, -Y, 0.2], [x1, -Y, 0.2], [x1, Y, 0.2], [x0, Y, 0.2]], 3, "mid"), box(P, x0 - 3, -Y - 3, 0, 98, 3, H, { tone: "mid", r: 0 }));
  out.push(box(P, x0 - 3, -Y, 0, 3, d, H, { tone: "mid", r: 0 }), face(P, [[x0 + 0.1, -Y, 0], [x0 + 0.1, Y, 0], [x0 + 0.1, Y, H], [x0 + 0.1, -Y, H]], 2, "hi", hot));
  if (o.need) { const f = d / i.L, v = []; if (o.up) for (let y = 4; y < i.L; y += 4) v.push(seg(P, [x0 + 0.2, -Y + y * f, 0], [x0 + 0.2, -Y + y * f, H], { tone: "hi" })); else { for (let r = 1; r < o.rows; r++) v.push(seg(P, [x0 + 0.2, -Y, H - r * 4 * u], [x0 + 0.2, Y, H - r * 4 * u], { tone: "hi" })); if (o.butts) for (let r = 0; r < o.rows; r++) { const y = -Y + (r % 2 ? i.L - 16 : 16) * f, z1 = H - r * 4 * u; v.push(seg(P, [x0 + 0.2, y, Math.max(0, z1 - 4 * u)], [x0 + 0.2, y, z1], { tone: "red", className: "bold" })); } } out.push(...v); }
  else for (let y = -Y + 4; y < Y; y += 9) out.push(seg(P, [x0 + 0.2, y, 0], [x0 + 0.2, y, H], { tone: "lo" }));
  /* a car, cut-down near walls */
  const cx = x0 + 48; out.push(box(P, cx - 13, -Y + 12, 3, 26, d - 26, 9, { tone: "hi", r: 5, bevel: 1.2 }), box(P, cx - 11, -Y + 20, 12, 22, (d - 26) * 0.5, 7, { tone: "hi", r: 5, bevel: 1.4 }));
  out.push(box(P, x1, -Y - 3, 0, 3, d + 3, 7, { tone: "mid", r: 0 }), box(P, x0 - 3, Y, 0, 10, 3, 7, { tone: "mid", r: 0 }), box(P, x1 - 7, Y, 0, 10, 3, 7, { tone: "mid", r: 0 }));
  if (o.ceil) { const z = H + 10; out.push(box(P, x0 - 3, -Y - 3, z, 98, d * 0.42, 2, { tone: "hi", r: 0, className: "tape" }), box(P, x0 + 2, -Y, z + 2, 88, d * 0.42 - 6, 20, { tone: "mid", r: 0 }), plane(P, x0 + 32, x0 + 58, z + 7, z + 18, -Y + d * 0.42 - 5.9, 0, "hi")); }
  return out.join("");
}

/* ---------- basement wall in section ---------- */
const PB = cam([[-66, 0, -14], [86, 0, -14], [-66, -64, 104], [70, -64, 104], [70, 0, 104], [86, -64, -14]], 58, 28, 16);
function figBasement(i, o) {
  const P = PB, u = 6.4, D = 62, H = 100, out = [], stud = i.sys === "stud", bad = !o.ok;
  let x = -14; const slab = (w, h, opt) => { const s = box(P, x, -D, 0, w, D, h, { tone: "hi", r: 0, ...opt }); x += w; return s; };
  out.push(box(P, -62, -D, -10, 144, D, 10, { tone: "mid", r: 0 }), dots(P, Array.from({ length: 60 }, (_, k) => [-60 + rnd(k) * 140, 0.1, -9 + rnd(k + 9) * 8]), { size: 0.5, tone: "lo" }));
  out.push(box(P, -62, -D, 0, 48, D, 88, { tone: "hi", r: 0 }));
  for (let r = 1; r < 5; r++) out.push(seg(P, [-62, 0.1, r * 17.6], [-14, 0.1, r * 17.6], { tone: "mid" })); for (let r = 0; r < 5; r++) out.push(plane(P, -54, -22, r * 17.6 + 3, r * 17.6 + 15, 0.1, 0, "lo"));
  if (i.wet === "yes") out.push(dots(P, Array.from({ length: 44 }, (_, k) => [-60 + rnd(k + 3) * 46, 0.3, 3 + rnd(k + 60) * 80]), { size: 1.7, tone: "blue" }));
  if (stud) {
    if (i.ins === "foam") out.push(slab(2 * u, 92, { className: "damp" }));
    x += i.gap * u;
    const sx = x, sw = 3.5 * u; out.push(box(P, sx, -D, 0, sw, D, 5, { tone: "mid", r: 0 }));
    for (const y of [-D, -D / 2 - 3]) out.push(box(P, sx, y, 5, sw, 5, H - 15, { tone: "mid", r: 0 }));
    if (i.ins === "batt") out.push(box(P, sx, -D + 6, 5, sw, D - 6, H - 15, { tone: "mid", r: 0 }), face(P, [[sx, 0.1, 5], [sx + sw, 0.1, 5], [sx + sw, 0.1, H - 10], [sx, 0.1, H - 10]], 1, "red", "bad"), ...arcOf(9, (q) => line(P, arcOf(8, (k) => [sx + k * sw, 0.2, 9 + q * (H - 24) + 2.5 * Math.sin(k * 12.5)]), { tone: "red" })));
    else out.push(box(P, sx, -6, 5, sw, 5.9, H - 15, { tone: "hi", r: 0 }));
    out.push(box(P, sx, -D, H - 10, sw, D, 5, { tone: "hi", r: 0 })); if (i.ins !== "batt") for (const k of [6, 13, 18]) out.push(seg(P, [sx + k, 0, 5], [sx + k, 0, H - 10], { tone: "faint" })); x += sw;
  } else { const sx = x; if (i.ins !== "none") out.push(box(P, sx, -D, 0, 1.5 * u, D, 84, { tone: "mid", r: 0, className: i.ins === "foam" ? "damp" : "badbox" })); for (const y of [-D, -D / 2, -6]) out.push(box(P, sx, y, 0, 1.5 * u, 5.9, 88, { tone: "hi", r: 0 })); x += 1.5 * u; }
  if (i.vb === "yes") out.push(slab(1.2, H - 2, { className: "badbox" }));
  out.push(slab(0.5 * u, H, { className: "mud" }));
  out.push(dots(P, arcOf(5, (q) => [x + 0.1, -D + 5 + q * (D - 10), 92]), { size: 0.7 }));
  if (bad && i.wet === "yes") out.push(line(P, arcOf(10, (q) => [x - 2 + 10 * Math.sin(q * 3.14), 0.4, 2 + 30 * q]), { tone: "blue", className: "bold" }));
  /* floor given up, on a tape */
  out.push(face(P, [[-14, 3, -10], [x, 3, -10], [x, 9, -10], [-14, 9, -10]], 3, "hi", bad ? "bad" : "tapeface")); for (let k = 1; k * u < x + 14; k++) out.push(seg(P, [-14 + k * u, 3, -9.9], [-14 + k * u, 5.6, -9.9], { tone: "hi" }));
  return out.join("");
}

/* ---------- hand textures ---------- */
const PT = cam([...boxCorners({ x: -116, y: -30, w: 232, d: 126, r: 8 }, -13, 0), [-100, 0, 116], [100, 0, 116]], 60, 24, 12);
function figTrowel(i, o) {
  const P = PT, w = 184, h = 104, z0 = 6, out = [], y = 0.1, keep = o.state === "wet" ? 0.35 : o.state === "stiff" ? 0.5 : 1, deep = Math.min(1, i.t * 8);
  out.push(deck(P, { x: -116, y: -30, w: 232, d: 126, r: 8 }, 0, 8, {}), easel(P, w, h), plane(P, -w / 2, w / 2 - 34, z0, z0 + h, y, 1, null, "mud"));
  const x1 = w / 2 - 36, tn = o.ok ? "mid" : o.state === "wet" ? "faint" : "red";
  if (i.kind === "swirl") { const r = 21; for (let q = 0; q < 6; q++) for (let c = 0; c < 9; c++) { const cx = -w / 2 + 6 + c * 18 + (q % 2) * 9, cz = z0 + h - 8 - q * 17; if (cx + 8 > x1) continue; const clip = (rr) => arcOf(12, (k) => [cx + rr * Math.cos(Math.PI * k), y + 0.1, cz + rr * Math.sin(Math.PI * k) - 8]).filter(([a, , b]) => a > -w / 2 && a < x1 && b < z0 + h && b > z0); const big = clip(r * 0.62); if (big.length > 3) out.push(face(P, big, 3, null, "mud")); for (const f of [0.22, 0.34, 0.46, 0.58]) if (rnd(q * 40 + c * 5 + f) < keep) { const l = clip(r * f); if (l.length > 3) out.push(line(P, l, { tone: tn })); } } }
  else if (i.kind === "stipple") { for (let k = 0; k < 420 * keep; k++) { const x = -w / 2 + 3 + rnd(k) * (x1 + w / 2 - 8), z = z0 + 3 + rnd(k + 500) * (h - 8), a = 1.4 + 2.2 * rnd(k + 90) * (0.6 + deep); out.push(line(P, [[x, y + 0.1, z], [x + a * 0.5, y + 0.1, z + a], [x + a * 0.2, y + 0.1, z + 2 * a]], { tone: tn })); } }
  else for (let k = 0; k < 150 * Math.max(0.6, keep); k++) { const x = -w / 2 + 4 + rnd(k + 7) * (x1 + w / 2 - 34), z = z0 + 5 + rnd(k + 70) * (h - 24), a = (rnd(k + 30) - 0.5) * 2.4, c = Math.cos(a), s = Math.sin(a), L1 = 16 + 10 * rnd(k), W1 = 6; const q = [[0, 0], [L1, 0], [L1, W1], [0, W1]].map(([m, n]) => [Math.max(-w / 2, Math.min(x1, x + m * c - n * s)), y + 0.1, Math.max(z0, Math.min(z0 + h, z + m * s + n * c))]); out.push(face(P, q, 1, null, k % 3 ? "mud" : "mudcut soft"), seg(P, q[k % 2 ? 3 : 0], q[k % 2 ? 2 : 1], { tone: tn })); }
  /* the tool, where the pattern stops */
  const tx = x1 - 6, tz = 60;
  if (i.kind === "swirl") out.push(box(P, tx - 13, 2, tz - 3, 26, 6, 5, { tone: "hi", r: 1 }), ...arcOf(8, (q) => seg(P, [tx - 12 + q * 24, 2.5, tz - 3], [tx - 12 + q * 24, 0.4, tz - 11], { tone: "hi" })), rod(P, 60, [tx, 6, tz + 2], [tx + 8, 26, tz - 14], 1.9, { shade: 3 }));
  else if (i.kind === "stipple") { const r = 5, ring2 = (x) => arcOf(23, (k) => [x, r + 0.6 + r * Math.cos(k * 6.283), tz + r * Math.sin(k * 6.283)]), hull = pathOf(convexHull([...ring2(tx - 13), ...ring2(tx + 13)].map(at(P))), true); out.push(`<path class="f-face mud" data-shade="1" d="${hull}"/>`, L(hull, { tone: "hi", className: "bold" }), face(P, ring2(tx + 13), 0, "hi"), rod(P, 60, [tx + 14, r, tz], [tx + 17, r, tz], 0.9), rod(P, 60, [tx + 17, r, tz], [tx + 4, r + 14, tz - 20], 0.9), rod(P, 60, [tx + 4, r + 14, tz - 20], [tx + 4, r + 40, 6], 1.7, { shade: 3 })); }
  else out.push(face(P, [[tx - 12, 0.6, tz - 8], [tx + 12, 0.6, tz - 8], [tx + 12, 9, tz + 10], [tx - 12, 9, tz + 10]], 3, "lit"), rod(P, 60, [tx, 9, tz + 9], [tx + 5, 24, tz + 20], 2.6, { shade: 2 }));
  for (let k = 0; k < Math.min(5, o.pails); k++) out.push(pail(P, -84 + k * 19, 62 + (k % 2) * 14, 0, 1.05));
  return out.join("");
}

/* ---------- veneer plaster ---------- */
const PV = cam([...boxCorners({ x: -106, y: -34, w: 212, d: 128, r: 8 }, -13, 0), [-88, -6, 112], [88, 10, 112]], 58, 25, 12);
function figVeneer(i, o) {
  const P = PV, X = 86, H = 108, out = [], blue = i.base === "blue";
  out.push(deck(P, { x: -106, y: -34, w: 212, d: 128, r: 8 }, 0, 8, {}), box(P, -X, -16, 0, 2 * X, 8, 3, { tone: "mid", r: 0 }));
  for (let x = -X; x < X; x += 33.8) out.push(box(P, x, -16, 3, 3, 8, H - 6, { tone: "mid", r: 0 })); out.push(box(P, -X, -16, H - 3, 2 * X, 8, 3, { tone: "mid", r: 0 }));
  const b0 = -X + 26; out.push(box(P, b0, -8, 1, X - b0, 6, H - 1, { tone: "hi", r: 0, className: blue ? "blu" : "" }));
  /* seam, meshed and bedded */
  const zs = 56; out.push(plane(P, b0, X, zs - 6, zs + 6, -1.9, 1, null, "mud")); for (let x = b0 + 3; x < b0 + 40; x += 3) out.push(seg(P, [x, -1.8, zs - 4], [x, -1.8, zs + 4], { tone: "lo" })); for (const z of [-4, 0, 4]) out.push(seg(P, [b0, -1.8, zs + z], [b0 + 42, -1.8, zs + z], { tone: "lo" }));
  let y = -2, x0 = b0 + 42;
  if (o.two) { out.push(box(P, x0, y, 1, X - x0, 5, H - 1, { tone: "hi", r: 0, className: "brd" })); for (let z = 6; z < H; z += 4.5) out.push(line(P, arcOf(10, (q) => [x0 + q * 44, y + 5.1, z + Math.sin(q * 9 + z)]), { tone: "mid" })); y += 5; x0 += 40; }
  const stop = i.stop !== "whole", xe = X, xm = x0 + (X - x0) * 0.55, bad = o.state === "base";
  out.push(box(P, x0, y, 1, xe - x0, 4, H - 1, { tone: bad ? "red" : "hi", r: 0, className: "mud" }));
  if (stop) { out.push(seg(P, [xm, y + 4.1, 1], [xm, y + 4.1, H], { tone: i.stop === "feather" ? "red" : "mid", className: i.stop === "feather" ? "bold" : "" })); if (i.stop === "feather") out.push(plane(P, xm - 7, xm + 5, 1, H, y + 4.05, 0, null, "bad")); }
  if (bad) for (let k = 0; k < 6; k++) { const x = x0 + 5 + rnd(k) * (xe - x0 - 14), z = 14 + k * 15; out.push(line(P, [[x, y + 4.1, z], [x + 4, y + 4.1, z + 5], [x + 3, y + 4.1, z + 9], [x + 9, y + 4.1, z + 14]], { tone: "red", className: "bold" })); }
  else { const tx = Math.min(xe - 12, stop ? xm - 9 : (x0 + xe) / 2); out.push(face(P, [[tx - 13, y + 5, 66], [tx + 13, y + 5, 66], [tx + 13, y + 9, 78], [tx - 13, y + 9, 78]], 3, "lit"), rod(P, 58, [tx - 7, y + 15, 72], [tx + 7, y + 15, 72], 2.4, { shade: 2 })); }
  /* hawk, drum and spray bottle */
  out.push(drum(P, -70, 62, 15, 0, 26, { tone: "mid", inner: L([0.3, 0.7].map((q) => sideArc(-70, 62, 15, 26 * q, P, 24)).join(""), { tone: "faint" }) }), drum(P, -70, 62, 13, 26, 1, { tone: "hi", className: "mud" }), rod(P, 58, [-66, 62, 27], [-58, 58, 50], 1.4, { shade: 2 }));
  out.push(drum(P, 20, 66, 3, 0, 9, { tone: "hi" }), box(P, 5, 52, 9, 30, 28, 1.6, { tone: "hi", r: 1 }), S(cylinder(20, 66, 9, 10.6, 5, P, 24, 2), { tone: "hi", className: "mud" }), drum(P, 60, 64, 4.5, 0, 13, { tone: "mid", className: "damp" }), box(P, 57, 62, 13, 8, 4, 5, { tone: "hi", r: 1 }));
  return out.join("");
}

/* ---------- wall coverings ---------- */
function figPaper(i, o) {
  const P = PT, w = 184, h = 104, z0 = 6, z1 = z0 + h, out = [], y = 0.1, X = -w / 2, F = (k) => o.faults.includes(k);
  out.push(deck(P, { x: -116, y: -30, w: 232, d: 126, r: 8 }, 0, 8, {}), easel(P, w, h));
  const op = [1, 0.75, 0.5][i.coats - 1]; out.push(`<g style="opacity:${1.5 - op}">` + plane(P, X, X + w, 52, 52 + 6 + i.coats * 4, y, 1, null, "mud") + plane(P, 6, 14 + i.coats * 4, z0, 52, y, 1, null, "mud") + `</g>`);
  if (F("rough")) out.push(dots(P, Array.from({ length: 60 }, (_, k) => [X + rnd(k) * w, y, 52 + rnd(k + 3) * 16]), { size: 1.1, tone: "mid" }));
  if (i.stain !== "none") out.push(face(P, arcOf(24, (q) => [34 + (15 + 4 * rnd(Math.floor(q * 24))) * Math.cos(q * 6.283), y + 0.05, 86 + (9 + 3 * rnd(Math.floor(q * 24) + 40)) * Math.sin(q * 6.283)]), 1, "lo", i.stain === "open" ? "stain" : "mudcut"));
  if (i.prep !== "bare") out.push(`<g style="opacity:.55">` + plane(P, X, X + w, z0, z1, y + 0.1, 3, null, i.prep === "size" ? "primed" : "") + "</g>");
  /* four drops of paper, the last one still going up */
  const sw = 36; for (let c = 0; c < 4; c++) { const a = X + c * sw, last = c === 3, lo = last ? 44 : z0, peel = F("bare") || F("size"); out.push(plane(P, a, a + sw, lo, z1, y + 0.3, i.cover === "heavy" ? 2 : 3, "hi", "wallp")); for (let k = 1; k < 6; k++) out.push(seg(P, [a + k * 6, y + 0.35, lo], [a + k * 6, y + 0.35, z1], { tone: k % 2 ? "lo" : "faint" }));
    if (peel && c < 3) out.push(face(P, [[a + sw - 13, y + 0.4, z1], [a + sw, y + 0.4, z1 - 26], [a + sw - 9, y + 13, z1 - 22], [a + sw - 17, y + 11, z1 - 9]], 0, "red", "bad"));
    if (last) out.push(face(P, [[a, y + 0.3, 44], [a + sw, y + 0.3, 44], [a + sw, 17, 24], [a, 17, 24]], 1, "hi", "wallp"), rod(P, 60, [a, 17, 23], [a + sw, 17, 23], 3.4, { shade: 3 })); }
  if (o.show) { const g = `opacity:${[0, 0.35, 0.65, 1][o.show]}`; out.push(`<g style="${g}">` + [0, 1, 2].map((c) => plane(P, X + c * sw, X + (c + 1) * sw, 53, 62, y + 0.45, 1, null, "bad")).join("") + "</g>"); }
  if (F("bleed")) out.push(face(P, arcOf(20, (q) => [34 - 18 + 13 * Math.cos(q * 6.283), y + 0.5, 86 + 8 * Math.sin(q * 6.283)]), 1, null, "stain"));
  out.push(box(P, -88, 56, 0, 44, 24, 3, { tone: "mid", r: 2 }), face(P, [[-84, 59, 3.1], [-48, 59, 3.1], [-48, 77, 3.1], [-84, 77, 3.1]], 3, "lo", "mud"), drum(P, 40, 66, 5, 0, 30, { tone: "hi" }), drum(P, 56, 74, 5, 0, 30, { tone: "hi" }), box(P, -20, 62, 0, 30, 9, 1.6, { tone: "hi", r: 1 }), box(P, -20, 62, 1.6, 30, 4, 4, { tone: "mid", r: 1 }));
  return out.join("");
}

/* ---------- popped screw ---------- */
const PP = cam([[-46, 0, -6], [112, 0, -6], [-46, -40, 104], [112, -40, 104], [112, 0, 104], [-46, 0, 104]], 60, 24, 16);
function figPop(i, o) {
  const P = PP, U = 30, D = 40, H = 98, out = [], g = o.gap * U * 5, t = i.t * U, len = i.len * U, pushed = o.state === "popped", fixed = o.state === "fixed", head = -t, xs = pushed || fixed ? g : 0;
  /* the sheet starts at x = -t; the stud face has shrunk back to x = g */
  const Z = 64, Z2 = 24, cut = 0.2;
  out.push(box(P, xs - t, -D, 0, t, D, H, { tone: "hi", r: 0 }), seg(P, [xs - t + 0.8, 0, 0], [xs - t + 0.8, 0, H], { tone: "faint" }), dots(P, Array.from({ length: 34 }, (_, k) => [xs - t + 2 + rnd(k) * (t - 4), 0, 3 + rnd(k + 8) * 92]), { size: 0.5, tone: "lo" }));
  if (g > 0.05 && !pushed && !fixed) out.push(plane(P, 0, g, 0, H, 0.05, 1, null, "bad"));
  out.push(box(P, g, -D, 0, 108 - g, D, H, { tone: "hi", r: 0 })); for (const x of [18, 34, 47, 63, 80, 94]) out.push(seg(P, [g + x * (1 - g / 120), 0, 0], [g + x * (1 - g / 120), 0, H], { tone: "faint" }), seg(P, [g + x, -D, H], [g + x, 0, H], { tone: "faint" }));
  out.push(seg(P, [0, 0.1, H + 4], [0, 0.1, H], { tone: "blue" }), seg(P, [0, 0.1, 0], [0, 0.1, H], { tone: "blue", dashed: true }));
  const screw = (x0, z, tone) => { const tip = x0 + len; out.push(face(P, [[x0, cut, z - 6], [x0 + 5, cut, z - 2.2], [tip - 7, cut, z - 2.2], [tip, cut, z], [tip - 7, cut, z + 2.2], [x0 + 5, cut, z + 2.2], [x0, cut, z + 6]], 0, tone, "ink")); for (let k = 0; k < len / 4 - 3; k++) out.push(seg(P, [x0 + 8 + k * 4, cut, z - 4], [x0 + 10 + k * 4, cut, z + 4], { tone })); };
  /* the anchor point deep in the stud keeps the old screw where it was */
  screw(fixed ? xs - t + 1 : head, Z, pushed ? "red" : "lit");
  if (!pushed) out.push(face(P, [[xs - t - 1.5, cut + 0.1, Z - 9], [xs - t, cut + 0.1, Z - 9], [xs - t, cut + 0.1, Z + 9], [xs - t - 1.5, cut + 0.1, Z + 9]], 1, "mid", "mud"));
  else for (let k = 0; k < 8; k++) out.push(face(P, [[-t - 5 - rnd(k) * 16, cut, 6 + rnd(k + 2) * 40], [-t - 2 - rnd(k) * 16, cut, 8 + rnd(k + 2) * 40], [-t - 5 - rnd(k) * 16, cut, 10 + rnd(k + 2) * 40]], 1, "red", "mud"));
  if (fixed) { screw(xs - t + 1, Z2, "blue"); out.push(face(P, [[xs - t - 1.5, cut + 0.1, Z2 - 9], [xs - t, cut + 0.1, Z2 - 9], [xs - t, cut + 0.1, Z2 + 9], [xs - t - 1.5, cut + 0.1, Z2 + 9]], 1, "mid", "mud")); }
  return out.join("");
}

/* ---------- patches ---------- */
const PH = cam([...boxCorners({ x: -104, y: -26, w: 208, d: 118, r: 8 }, -13, 0), [-86, 0, 116], [86, 0, 116]], 60, 24, 12);
function figPatch(i, o) {
  const P = PH, X = 84, H = 110, u = 2.1, d = Math.min(i.d * u, 96), cz = 58, a = d / 2, out = [], y = 0.05, bad = o.state === "weak";
  out.push(deck(P, { x: -104, y: -26, w: 208, d: 118, r: 8 }, 0, 8, {}), box(P, -X, -9, 0, 2 * X, 5, H, { tone: "lo", r: 0 }), box(P, -X, -4, 0, 2 * X, 4, H, { tone: "hi", r: 0 }));
  if (d >= 6) { out.push(plane(P, -a, a, cz - a, cz + a, y, 0, "hi")); const st = i.s * u; for (let x = -st / 2 - 3 * st; x < X; x += st) { const l = Math.max(-a, x - 1.6), r = Math.min(a, x + 1.6); if (r > l) out.push(plane(P, l, r, cz - a, cz + a, y + 0.02, 2, "mid")); } }
  else out.push(face(P, arcOf(16, (q) => [Math.max(0.9, a) * Math.cos(q * 6.283), y, cz + Math.max(0.9, a) * Math.sin(q * 6.283)]), 0, "hi", "ink"), line(P, arcOf(30, (q) => [13 * Math.cos(q * 6.283), y, cz + 13 * Math.sin(q * 6.283)]), { tone: "blue" }));
  const patch = (g, cls = "mud") => { const b = a - g * u, py = 34; out.push(...[[-1, -1], [1, 1], [1, -1]].map(([sx, sz]) => seg(P, [sx * a, 0.2, cz + sz * a], [sx * b, py, cz + sz * b], { tone: "blue", dashed: true })), box(P, -b, py, cz - b, 2 * b, 3.4, 2 * b, { tone: bad ? "red" : "hi", r: 0, className: cls })); };
  const tape = (h) => { for (let k = -h; k <= h + 0.1; k += 3) out.push(seg(P, [k, y + 0.2, cz - h], [k, y + 0.2, cz + h], { tone: bad ? "red" : "lo" }), seg(P, [-h, y + 0.2, cz + k], [h, y + 0.2, cz + k], { tone: bad ? "red" : "lo" })); };
  if (i.how === "fill") { if (d >= 6) out.push(face(P, [[-a, y + 0.1, cz - a], [a, y + 0.1, cz - a], [a * 0.7, y + 0.1, cz - a * 0.5], [-a * 0.7, y + 0.1, cz - a * 0.62]], 1, "red", "mud"), face(P, [[-a * 0.5, 0.4, cz - a], [a * 0.4, 0.4, cz - a], [a * 0.2, 0.4, cz - a - 16], [-a * 0.2, 0.4, cz - a - 11]], 1, "red", "mud")); }
  else if (i.how === "mesh") tape(Math.min(46, Math.max(9, a + 7)));
  else if (i.how === "strips") { if (d >= 6) { const n = d > 24 ? 2 : 1; for (let k = 0; k < n; k++) out.push(plane(P, -a, a, cz + (n > 1 ? (k ? a * 0.45 : -a * 0.45) : 0) - 3.2, cz + (n > 1 ? (k ? a * 0.45 : -a * 0.45) : 0) + 3.2, y + 0.04, 1, "hi", "wood")); for (let k = 0; k < n; k++) for (const s of [-1, 1]) out.push(dots(P, [[s * (a + 4), y + 0.1, cz + (n > 1 ? (k ? a * 0.45 : -a * 0.45) : 0)]], { size: 1.3 })); } patch(1 / 8); }
  else if (i.how === "bevel") { out.push(line(P, [[-a - 4, y, cz - a - 4], [a + 4, y, cz - a - 4], [a + 4, y, cz + a + 4], [-a - 4, y, cz + a + 4], [-a - 4, y, cz - a - 4]], { tone: "mid" })); patch(0); }
  else { const st = 16 * u, m = Math.max(1, Math.ceil(d / st)); if (d >= 6) { for (let k = 0; k <= m; k++) { const x = -a + k * d / m; out.push(plane(P, Math.max(-a, x - 1.8), Math.min(a, x + 1.8), cz - a, cz + a, y + 0.04, 1, "hi", "wood")); } for (const s of [-1, 1]) out.push(plane(P, -a, a, cz + (s < 0 ? -a : a - 3), cz + (s < 0 ? -a + 3 : a), y + 0.05, 1, "hi", "wood")); } patch(1 / 4); }
  if (bad) out.push(line(P, [[-a - 2, y + 0.3, cz - a - 2], [a + 2, y + 0.3, cz - a - 2], [a + 2, y + 0.3, cz + a + 2], [-a - 2, y + 0.3, cz + a + 2], [-a - 2, y + 0.3, cz - a - 2]], { tone: "red", className: "bold" }));
  if (i.how === "strips") out.push(box(P, -70, 74, 0, Math.min(150, o.strip * u), 6, 3, { tone: "hi", r: 0, className: "brd" }));
  out.push(pail(P, 78, 72, 0, 0.9));
  return out.join("");
}

/* ---------- leak over a ceiling, seen from the attic ---------- */
const PL = cam([...boxCorners({ x: -112, y: -58, w: 224, d: 128, r: 8 }, -58, -44), [-96, -50, 62], [96, -50, 40], [96, 50, 14]], 60, 30, 12);
function figLeak(i, o) {
  const P = PL, X = 96, Y = 48, out = [], wet = i.dry === "no", sag = (x) => i.shape === "bow" ? -9 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x + 32) / 64))) ** 2 : wet ? -3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x + 32) / 64))) ** 2 : 0, t = 4;
  out.push(deck(P, { x: -112, y: -58, w: 224, d: 128, r: 8 }, -44, 8, {}));
  for (const x of [-92, 88]) for (const y of [-44, 40]) out.push(box(P, x, y, -44, 4, 4, 40, { tone: "lo" }));
  if (wet || i.shape === "bow") out.push(box(P, -2, 28, -44, 4, 4, 40 + sag(0) - t, { tone: "hi", r: 0, className: "tape" }), box(P, -26, 27, sag(0) - t - 4, 52, 6, 4, { tone: "hi", r: 0, className: "tape" }));
  const xs = arcOf(48, (q) => -X + 2 * X * q);
  out.push(face(P, [...xs.map((x) => [x, -Y, sag(x)]), ...[...xs].reverse().map((x) => [x, Y, sag(x)])], 3, "mid"), face(P, [[X, -Y, 0], [X, Y, 0], [X, Y, -t], [X, -Y, -t]], 0, "hi"));
  const blob = (r, dx, dy, cls, tone, k0) => face(P, arcOf(26, (q) => { const k = Math.floor(q * 26) % 26, rr = r * (0.82 + 0.3 * rnd(k + k0)); const x = dx + rr * 1.05 * Math.cos(q * 6.283), yy = Math.max(-Y, Math.min(Y, dy + rr * Math.sin(q * 6.283))); return [x, yy, sag(x) + 0.1]; }), 1, tone, cls);
  out.push(blob(25, 0, 4, i.seal === "oil" && o.ok ? "mudcut" : "stain", "lo", 5));
  if (wet) out.push(blob(18, 0, 6, "water", "blue", 40));
  if (i.mold) out.push(dots(P, Array.from({ length: Math.round(i.mold * 11) }, (_, k) => { const r = Math.sqrt(i.mold / 20) * 27 * Math.sqrt(rnd(k)), g = rnd(k + 70) * 6.283, x = r * Math.cos(g); return [x, 8 + r * Math.sin(g) * 1.2, sag(x) + 0.3]; }), { size: 1.4, tone: i.mold >= 10 ? "red" : "hi" }));
  for (const x of [-X + 4, -32, 32, X - 4]) {
    if (x > -X + 5) { const l = x === 32 ? -28 : x < 0 ? -X + 9 : 36, w = x < 0 ? 58 : 52; if (x !== 32) out.push([l, box(P, l, -Y, 0.5, w, 2 * Y - 4, 9, { tone: "mid", r: 0, className: "ins" })][1]); else if (wet) out.push(box(P, l, -Y, 0.5, 56, 26, 8, { tone: "mid", r: 0, className: "damp" })); }
    out.push(box(P, x - 2, -Y, 0.1, 4, 2 * Y, 18, { tone: "mid", r: 0 }));
  }
  /* pipe over the wet bay */
  out.push(rod(P, 60, [-60, -34, 44], [70, -34, 44], 3.4, { shade: 2 }), S(cylinder(0, -34, 5, 40, 9, P, 24), { tone: "hi" })); for (const x of [-60, 70]) out.push(rod(P, 60, [x, -34, 44], [x, -34, 20], 1.2));
  if (i.leak === "on") out.push(dots(P, arcOf(6, (q) => [0, -33, 37 - q * 30]), { size: 2, tone: "blue" })); else out.push(L(ring(0, -34, 6.4, 45, P, 24), { tone: "blue", className: "bold" }));
  out.push(face(P, [...xs.map((x) => [x, Y, sag(x)]), ...[...xs].reverse().map((x) => [x, Y, sag(x) - t])], 1, o.state === "bow" ? "red" : "hi"));
  if (i.seal !== "none") out.push(S(cylinder(76, 58, 7, -44, 14, P, 28), { tone: "mid" }), S(cylinder(76, 58, 6.2, -30, 1, P, 26), { tone: "hi", className: i.seal === "oil" ? "mud" : "nap" }));
  return out.join("");
}
