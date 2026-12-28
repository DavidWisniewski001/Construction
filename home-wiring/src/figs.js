// Isometric figures. Each draw function is a pure function of the state, using the anatomy kit (K, G).
const W = 640, H = 420;
class Fig {
  constructor(pts, { az = 63, el = 22, pad = 22, h = H } = {}) {
    this.h = h; this.o = []; this.t = []; this.P = K.fitProjection(pts, W, h, { pad, azimuth: az, elevation: el });
  }
  at(p) { return K.iso(p, this.P); }
  add(s) { this.o.push(s); return this; }
  cls(c, s) { return this.add(c ? `<g class="${c}">${s}</g>` : s); }
  slab(x, y, w, d, z, h, { r = 1, tone = 'mid', b = 0, c = '', lit = false, crease = 'faint', steps = 3 } = {}) {
    if (w <= 0 || d <= 0 || h <= 0) return this;
    return this.cls(c, K.solidSvg(K.slabOf({ x, y, w, d, r: Math.min(r, w / 2, d / 2) }, z, h, this.P, steps, b), { tone, lit, crease }));
  }
  cyl(x, y, r, z, h, { tone = 'mid', c = '', b = 0, lit = false, inner = '' } = {}) { return this.cls(c, K.solidSvg(K.cylinder(x, y, r, z, h, this.P, 36, b), { tone, lit, inner })); }
  disc(x, y, z, r, d, { tone = 'mid', c = '', lit = false } = {}) { return this.cls(c, K.solidSvg(G.disc(0, d, r, G.frameAlong([x, y, z], [0, 1, 0]), this.P), { tone, lit })); }
  line(pts, tone = 'lo') { return this.add(K.lineSvg(K.pathOf(pts.map((p) => this.at(p))), { tone })); }
  poly(pts, c) { return this.add(`<path class="${c}" d="${K.pathOf(pts.map((p) => this.at(p)), true)}"/>`); }
  open(pts, c, st = '') { return this.add(`<path class="${c}" style="${st}" d="${K.pathOf(pts.map((p) => this.at(p)))}"/>`); }
  rect(y, x, z, w, h, c) { return this.poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], c); }
  ring(y, x, z, r, c) { return this.poly(Array.from({ length: 28 }, (_, i) => [x + r * Math.cos(i * Math.PI / 14), y, z + r * Math.sin(i * Math.PI / 14)]), c); }
  dot(p, s = 0.6, tone = 'mid') { return this.add(K.dotsSvg([this.at(p)], { size: s, tone })); }
  screw(y, x, z, c = 'brass') { this.disc(x, y, z, 1.7, 1, { c, tone: 'lo' }); return this.line([[x - 1, y + 1, z - 0.8], [x + 1, y + 1, z + 0.8]], 'mid'); }
  face(y, x, z, s, size = 5, anchor = 'middle', tone = 'hi') { return this.add(K.faceTextSvg(K.sideMatrix([x, y], z, this.P, 'left'), s, { size, tone, anchor })); }
  label(p, s, dx = 0, dy = 0, a = 'middle', c = '') { const [x, y] = this.at(p); this.t.push(`<text class="fl ${c}" x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${a}">${s}</text>`); return this; }
  // A conductor: dark edge, insulation colour, a halo when it is hot, moving dashes when it carries current.
  wire(pts, color, { hot = false, amps = 0, rev = false, w = 3, heat = 0, tape = null } = {}) {
    const q = pts.map((p) => this.at(p)), n = q.length; let d = `M${q[0].map((v) => v.toFixed(1)).join(' ')}`;
    for (let i = 1; i < n - 1; i++) {
      const [a, b, c] = [q[i - 1], q[i], q[i + 1]], cut = (u) => { const l = Math.hypot(u[0] - b[0], u[1] - b[1]) || 1, t = Math.min(7, l / 2) / l; return [b[0] + (u[0] - b[0]) * t, b[1] + (u[1] - b[1]) * t].map((v) => v.toFixed(1)).join(' '); };
      d += `L${cut(a)}Q${b.map((v) => v.toFixed(1)).join(' ')} ${cut(c)}`;
    }
    d += `L${q[n - 1].map((v) => v.toFixed(1)).join(' ')}`;
    let s = '';
    if (hot) s += `<path class="wh" style="stroke-width:${w + 5}" d="${d}"/>`;
    s += `<path class="we" style="stroke-width:${w + 1.2}" d="${d}"/><path class="wc wc-${color}" style="stroke-width:${w}" d="${d}"/>`;
    if (heat > 0.02) s += `<path class="wx" style="stroke-width:${w};opacity:${Math.min(1, heat).toFixed(2)}" d="${d}"/>`;
    if (tape) for (const p of tape) { const [x, y] = this.at(p); s += `<circle class="tape" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(w * 0.85).toFixed(1)}"/>`; }
    if (Math.abs(amps) > 0.004) {
      const dur = Math.max(0.35, Math.min(3, 5 / Math.sqrt(Math.abs(amps) + 0.3)));
      s += `<path class="wf${rev ? ' rev' : ''}" style="animation-duration:${dur.toFixed(2)}s;animation-delay:-${((performance.now() / 1000) % dur).toFixed(2)}s" d="${d}"/>`;
    }
    return this.add(`<g>${s}</g>`);
  }
  glow(p, r, a, c = 'gl') { if (a > 0.01) { const [x, y] = this.at(p); this.add(`<circle class="glow" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * this.P.scale * 1.26).toFixed(1)}" fill="url(#${c})" opacity="${Math.min(1, a).toFixed(2)}"/>`); } return this; }
  nut(p, c = 'yel') { const [x, y] = this.at(p); return this.add(`<g class="${c}"><path class="nut" d="M${x - 3.4} ${y + 4}L${x - 1.8} ${y - 4.5}H${x + 1.8}L${x + 3.4} ${y + 4}Z"/></g>`); }
  html(alt) { return `<svg class="iso-svg" viewBox="0 0 ${W} ${this.h}" role="img" aria-label="${alt}"><defs><radialGradient id="gl"><stop offset="0" class="g0"/><stop offset=".45" class="g1"/><stop offset="1" class="g2"/></radialGradient><radialGradient id="gr"><stop offset="0" class="r0"/><stop offset="1" class="r2"/></radialGradient></defs>${this.o.join('')}${this.t.join('')}</svg>`; }
}

// ---------- shared parts. F is the front face of the practice board. ----------
const F = -20, lerp = (a, b, t) => a + (b - a) * t;
const nextTo = (f) => [...f].sort();
function bench(half = 150, top = 150, o = {}) {
  const f = new Fig([[-half, -30, -14], [half, -30, -14], [half, 40, -14], [-half, 40, -14], [-half, -28, top + 4], [half, -28, top + 4]], o);
  const base = { x: -half, y: -34, w: half * 2, d: 74, r: 5 };
  f.add(`<path class="iso-halo" d="${K.haloOf(base, -14, 14, f.P)}"/>`);
  for (const [x, y] of K.corners(base, 14).sort((a, b) => K.depthOf([...a, 0], f.P) - K.depthOf([...b, 0], f.P))) f.cyl(x, y, 5, -14, 6, { tone: 'lo' });
  f.slab(base.x, base.y, base.w, base.d, -8, 8, { r: 5, b: 1.2, steps: 6 });
  f.add(K.lineSvg(K.planOutline(K.insetPlan(base, 4), 0, f.P), { tone: 'faint' }));
  // framed plywood board: sole plate, studs behind, ply, cap
  f.slab(-half + 6, -32, half * 2 - 12, 12, 0, 4, { c: 'wood', tone: 'lo' });
  for (let x = -half + 8; x <= half - 14; x += (half * 2 - 22) / 6) f.slab(x, -32, 6, 5, 4, top - 4, { c: 'wood', tone: 'lo' });
  f.slab(-half + 8, -26, half * 2 - 16, 6, 4, top - 8, { c: 'ply' });
  f.slab(-half + 6, -32, half * 2 - 12, 13, top - 4, 5, { c: 'wood' });
  for (const x of [-half + 14, half - 14]) for (const z of [12, top - 12]) f.ring(F, x, z, 1.5, 'fline').dot([x, F, z]);
  const strip = { x: -half + 16, y: 28, w: half * 2 - 32, d: 7, r: 1 };
  f.add(K.solidSvg(K.slabOf(strip, 0, 0.7, f.P, 3), { tone: 'lo', crease: 'none' }));
  const t = K.topTicks(strip.x + 4, strip.x + strip.w - 4, 5, 5, strip.y, 0.7, [2, 3.8], f.P);
  f.add(K.lineSvg(t.minor, { tone: 'lo' }) + K.lineSvg(t.major, { tone: 'mid' }));
  return f;
}
function tray(f, x, z, w, h, d = 7) { // open steel box on the wall: back, rim, dark inside
  f.slab(x - w / 2, F, w, d, z - h / 2, h, { r: 1.5, c: 'steel', tone: 'hi' });
  f.rect(F + d, x - w / 2 + 2, z - h / 2 + 2, w - 4, h - 4, 'cav');
  return F + d;
}
function toggle(f, x, z, t, y = F, w = 22, h = 34) { // wall switch: plate, screws, lever that travels
  f.slab(x - w / 2, y, w, 3, z - h / 2, h, { r: 1, c: 'dev', tone: 'hi', b: 0.6 });
  f.rect(y + 3, x - 3.4, z - 7, 6.8, 14, 'cav');
  f.screw(y + 3, x, z + h / 2 - 5, 'steel').screw(y + 3, x, z - h / 2 + 5, 'steel');
  f.slab(x - 2.4, y + 3, 4.8, 6, lerp(z - 6.4, z + 1, t), 5.4, { c: 'dev', tone: 'hi', lit: true });
}
function outlet(f, x, z, y = F, { gfci = false, led = null, pop = 0 } = {}) {
  f.slab(x - 11, y, 22, 3, z - 17, 34, { r: 1, c: 'dev', tone: 'hi', b: 0.6 });
  if (gfci) f.rect(y + 3, x - 7, z - 14, 14, 28, 'fface'); else f.screw(y + 3, x, z, 'steel');
  for (const s of [8, -8]) {
    if (!gfci) f.rect(y + 3, x - 6.5, z + s - 5.5, 13, 11, 'fface');
    f.open([[x - 3, y + 3.1, z + s - 0.5], [x - 3, y + 3.1, z + s + 3.8]], 'slot').open([[x + 3, y + 3.1, z + s], [x + 3, y + 3.1, z + s + 3.4]], 'slot');
    f.ring(y + 3.1, x, z + s - 3, 1.2, 'hole');
  }
  if (gfci) {
    f.slab(x - 5.4, y + 3, 4.6, 1.2 + pop * 2.2, z - 1.6, 3.2, { c: 'red', tone: 'lo' }).slab(x + 0.8, y + 3, 4.6, 1.2, z - 1.6, 3.2, { c: 'blk', tone: 'lo' });
    if (led !== null) f.ring(y + 3.2, x + 5, z + 12.4, 0.9, led ? 'ledon' : 'ledoff');
  }
}
function breaker(f, x, z, t, amps, y, { poles = 1, w = 26, h = 13, lit = false, c = 'blk' } = {}) { // handle: 0 off, .5 tripped, 1 on
  for (let i = 0; i < poles; i++) {
    const zz = z - i * (h + 1);
    f.slab(x - w / 2, y, w, 5, zz - h / 2, h, { c, tone: 'hi', lit });
    f.rect(y + 5, x - 7, zz - 3.4, 14, 6.8, 'cav');
    f.slab(lerp(x - 6.4, x + 0.6, t), y + 5, 5.6, 4.4, zz - 2.6, 5.2, { c: t > 0.8 ? 'dev' : t > 0.2 ? 'red' : 'dev', tone: 'hi' });
    if (amps) f.face(y + 5, x + 10, zz - 1.6, String(amps), 4.4, 'middle', 'wh');
  }
  if (poles === 2) f.slab(lerp(x - 5, x + 2, t), y + 9.4, 2.6, 1.4, z - h - 3, h + 6, { c: 'steel' });
}
function bar(f, x, z, w, y, n = 5, c = 'brass') { f.slab(x - w / 2, y, w, 3, z - 2.4, 4.8, { c, tone: 'hi' }); for (let i = 0; i < n; i++) f.ring(y + 3, x - w / 2 + (i + 0.5) * w / n, z, 1.3, 'hole'); }
function lamp(f, x, z, g, r = 10) {
  f.disc(x, F, z, r + 2, 3, { c: 'dev', tone: 'hi' }).disc(x, F + 3, z, 5, 6, { c: 'brass' });
  f.glow([x, F + 16, z], r * 3.6, g);
  const [cx, cy] = f.at([x, F + 9 + r * 0.8, z]), R = r * f.P.scale * 1.26;
  f.add(`<circle class="glass" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R.toFixed(1)}"/><circle class="glasslit" opacity="${Math.min(1, g).toFixed(2)}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R.toFixed(1)}"/><path class="fil" d="M${(cx - R * 0.4).toFixed(1)} ${(cy + R * 0.3).toFixed(1)}l${(R * 0.2).toFixed(1)} ${(-R * 0.6).toFixed(1)} ${(R * 0.2).toFixed(1)} ${(R * 0.5).toFixed(1)} ${(R * 0.2).toFixed(1)} ${(-R * 0.5).toFixed(1)} ${(R * 0.2).toFixed(1)} ${(R * 0.6).toFixed(1)}"/>`);
}
function dial(f, x, z, val, max, { r = 17, step = 60, unit = 'V', mark = null, y = F } = {}) { // round panel meter on the wall
  f.disc(x, y, z, r + 2, 5, { c: 'steel', tone: 'hi' }); f.ring(y + 5, x, z, r, 'fface');
  const a = (v) => Math.PI * (1.25 - 1.5 * Math.min(1.02, Math.max(0, v / max))), p = (v, q) => [x + q * Math.cos(a(v)), y + 5.2, z + q * Math.sin(a(v))];
  for (let v = 0; v <= max + 1e-6; v += step / 5) f.line([p(v, r), p(v, r - (Math.round(v / (step / 5)) % 5 ? 2.2 : 4))], 'mid');
  for (let v = 0; v <= max + 1e-6; v += step) { const q = p(v, r - 7); f.face(q[1], q[0], q[2] - 1.4, String(v), 4); }
  if (mark !== null) f.open([p(mark, r - 0.5), p(mark, r - 6)], 'mark');
  f.face(y + 5.2, x, z - r * 0.62, unit, 4.4);
  f.open([[x - 2.5 * Math.cos(a(val)), y + 6, z - 2.5 * Math.sin(a(val))], p(val, r - 3.5)], 'needle'); f.disc(x, y + 5, z, 1.8, 2, { c: 'blk' });
}
function staple(f, x, z, v = false) { v ? f.slab(x - 5, F, 10, 4, z - 0.8, 1.6, { c: 'steel' }) : f.slab(x - 0.8, F, 1.6, 4, z - 5, 10, { c: 'steel' }); }
const Y = F + 1.6; // conductors lie just off the board
const run = (...p) => p.map(([x, z, y = Y]) => [x, y, z]);

const DRAW = {
  switch1(v, o, e) {
    const f = bench(), I = o.amps, live = !!v.brk, on = live && v.sw, loop = v.feed === 'light';
    const X = -112, y = tray(f, X, 66, 46, 96);
    if (!loop) {
      f.wire(run([X + 8, 52], [X + 40, 52], [X + 40, 34], [-22, 34], [-22, 62]), 'copper', { w: 2 }).wire(run([-22, 62], [22, 62], [22, 112], [88, 112]), 'copper', { w: 2 });
      f.wire(run([X + 8, 42], [X + 46, 42], [X + 46, 46], [-14, 46], [-14, 60]), 'white', { amps: I, rev: true }).wire(run([-14, 60], [30, 60], [30, 120], [92, 120]), 'white', { amps: I, rev: true });
      f.wire(run([X + 12, 98], [-58, 98], [-58, 82], [-30, 82]), 'black', { hot: live, amps: I }).wire(run([-14, 82], [14, 82], [14, 128], [92, 128]), 'black', { hot: on, amps: I });
      staple(f, -44, 40); staple(f, 26, 88, true);
    } else {
      f.wire(run([X + 8, 52], [X + 36, 52], [X + 36, 110], [90, 110]), 'copper', { w: 2 }).wire(run([90, 110], [44, 110], [44, 42], [-14, 42], [-14, 62]), 'copper', { w: 2 });
      f.wire(run([X + 8, 42], [X + 44, 42], [X + 44, 118], [90, 118]), 'white', { amps: I, rev: true });
      f.wire(run([X + 12, 98], [X + 28, 98], [X + 28, 136], [70, 136], [70, 126], [52, 126]), 'black', { hot: live, amps: I });
      f.wire(run([52, 126], [52, 52], [-34, 52], [-34, 82], [-30, 82]), 'white', { hot: live, amps: I, tape: [[52, Y, 116], [-34, Y, 66]] });
      f.wire(run([-14, 82], [36, 82], [36, 102], [84, 102], [84, 112]), 'black', { hot: on, amps: I });
      staple(f, -20, 118); staple(f, 48, 62, true); f.nut([52, Y + 2, 126]);
    }
    bar(f, X, 42, 30, y - 3, 6, 'steel'); bar(f, X, 52, 30, y - 3, 6, 'copper');
    breaker(f, X, 96, e.v.brk, 15, y - 2);
    f.slab(-36, F, 28, 5, 48, 48, { c: 'steel', tone: 'hi' }); toggle(f, -22, 72, e.v.sw, F + 5);
    f.screw(F + 5, -33, 84); f.screw(F + 5, -11, 84);
    lamp(f, 96, 118, e.o.lit * (0.35 + 0.65 * Math.min(1, v.watts / 100)));
    f.label([X, F, 116], 'Panel', 0, -10).label([-22, F, 48], 'Switch box', 0, 40).label([96, F, 118], 'Light', 34, 26);
    return f;
  },
  threeway(v, o, e) {
    const f = bench(155, 140), four = v.four, live = !!v.brk, amp = o.lit ? 0.5 : 0, X1 = -92, X2 = 60, X4 = -16, zt = [80, 56];
    const body = (x, w = 38) => { f.slab(x - w / 2, F, w, 5, 40, 58, { c: 'dev', tone: 'hi', b: 0.6 }); f.rect(F + 5, x - w / 2 + 3, 43, w - 6, 52, 'cav'); };
    const tog = (x, t) => { f.slab(x - 6, F, 12, 5, 100, 20, { c: 'dev', tone: 'hi' }); f.slab(x - 2.2, F + 5, 4.4, 5, lerp(102, 112, t), 5, { c: 'dev', tone: 'hi', lit: true }); };
    f.wire(run([-150, 22], [140, 22], [140, 112], [124, 112]), 'white', { amps: amp, rev: true });
    f.wire(run([-150, 68], [X1 - 14, 68]), 'black', { hot: live, amps: amp });
    const seg = (a, b, i, hot, am) => f.wire(run([a, zt[i]], [b, zt[i]]), i ? 'red' : 'black', { hot, amps: am });
    for (const i of [0, 1]) {
      if (four) { seg(X1 + 14, X4 - 14, i, o.leaves === i, o.leaves === i ? amp : 0); seg(X4 + 14, X2 - 14, i, o.arrives === i, o.arrives === i ? amp : 0); }
      else seg(X1 + 14, X2 - 14, i, o.leaves === i, o.leaves === i ? amp : 0);
    }
    f.wire(run([X2 + 14, 68], [96, 68], [96, 104], [116, 104]), 'black', { hot: o.lit, amps: amp });
    const y = F + 6, blade = (a, b, hot) => f.open([[a[0], y, a[1]], [b[0], y, b[1]]], 'blade' + (hot ? ' on' : ''));
    body(X1); body(X2); if (four) body(X4);
    blade([X1 - 11, 68], [X1 + 10, lerp(zt[0], zt[1], e.v.s1)], live); blade([X2 + 11, 68], [X2 - 10, lerp(zt[0], zt[1], e.v.s2)], o.lit);
    if (four) for (const i of [0, 1]) blade([X4 - 10, zt[i]], [X4 + 10, lerp(zt[i], zt[1 - i], e.v.s3)], o.leaves === i);
    for (const [x, s] of [[X1, 1], [X2, -1]]) { f.screw(F + 5, x - 13 * s, 68, 'blk'); for (const z of zt) f.screw(F + 5, x + 13 * s, z); }
    if (four) for (const z of zt) { f.screw(F + 5, X4 - 13, z); f.screw(F + 5, X4 + 13, z); }
    tog(X1, e.v.s1); tog(X2, e.v.s2); if (four) tog(X4, e.v.s3);
    lamp(f, 120, 108, e.o.lit * 0.85); staple(f, -50, 22); staple(f, 30, 22); staple(f, 96, 86, true);
    f.label([X1, F, 40], 'Switch 1', 0, 20).label([X2, F, 40], 'Switch 2', 0, 20); if (four) f.label([X4, F, 40], 'Four-way', 0, 20);
    return f;
  },
  breaker(v, o, e) {
    const f = bench(), dia = { 14: 1.63, 12: 2.05, 10: 2.59, 8: 3.26 }[v.awg] * 2.3, X = -112, I = o.trips ? 0 : o.amps, hot = !o.trips, h = Math.max(0, (e.o.heat - 40) / 160);
    const y = tray(f, X, 72, 46, 84), sheath = { 14: 'white', 12: 'yellow', 10: 'orange', 8: 'black' }[v.awg];
    f.wire(run([X + 14, 92], [-66, 92], [-66, 84], [62, 84]), 'black', { hot, amps: I, w: dia, heat: h });
    f.wire(run([X + 8, 48], [-66, 48], [-66, 72], [62, 72]), 'white', { amps: I, rev: true, w: dia, heat: h });
    f.wire(run([X + 8, 40], [-58, 40], [-58, 60], [62, 60]), 'copper', { w: dia * 0.85 });
    f.wire(run([-52, 72], [-14, 72]), sheath, { w: dia * 2 + 16 });
    f.face(F + 5, -33, 70, v.awg + '-2 G', 6, 'middle', sheath === 'black' ? 'wh' : 'hi');
    staple(f, -4, 72); bar(f, X, 44, 30, y - 3, 6, 'steel'); breaker(f, X, 90, o.trips ? 0.5 : 1, v.size, y - 2);
    // round wire gauge plate with the chosen notch marked
    f.disc(20, F, 118, 20, 2.5, { c: 'steel', tone: 'hi' }); f.ring(F + 2.5, 20, 118, 5, 'hole');
    [14, 12, 10, 8].forEach((g, i) => { const a = 2.5 - i * 0.62, r = [1.5, 1.9, 2.4, 3][i], c = [20 + 14 * Math.cos(a), 118 + 14 * Math.sin(a)]; f.ring(F + 2.6, c[0], c[1], r, g === v.awg ? 'notchon' : 'hole'); });
    outlet(f, 72, 72);
    // conductor heat column
    f.slab(120, F, 12, 4, 40, 84, { c: 'dev', tone: 'hi' }); f.rect(F + 4, 123.5, 44, 5, 76, 'cav'); f.rect(F + 4.1, 123.5, 44, 5, Math.min(76, 76 * e.o.heat / 200), e.o.heat > 100 ? 'barhot' : 'barok');
    f.open([[121, F + 4.2, 82], [131, F + 4.2, 82]], 'mark');
    // electric heater as the load
    f.wire([[72, F + 4, 64], [72, 0, 40], [72, 8, 20]], 'black', { w: 3 });
    f.glow([72, 20, 18], 34, hot ? e.v.watts / 3600 : 0, 'gr'); f.slab(40, 4, 64, 16, 4, 30, { c: 'steel', tone: 'hi', r: 3, b: 1 });
    for (const x of [46, 94]) f.slab(x, 6, 5, 12, 0, 4, { c: 'blk' });
    f.rect(20, 45, 9, 54, 20, 'cav'); for (let i = 0; i < 5; i++) f.open([[46, 20.2, 12 + i * 3.6], [98, 20.2, 12 + i * 3.6]], 'coil', `--a:${hot ? Math.min(1, e.v.watts / 2400).toFixed(2) : 0}`);
    f.label([X, F, 114], 'Breaker', 0, -8).label([-33, F, 72], 'Cable', 0, 38).label([126, F, 124], 'Wire heat', 0, -8).label([72, 20, 4], 'Load', 0, 24);
    return f;
  },
  heat240(v, o, e) {
    const f = bench(155, 146), X = -118, on = !o.trips, I = on ? o.amps : 0, g = on ? (e.v.volts / 240) ** 2 : 0, y = tray(f, X, 82, 46, 88), white240 = v.volts === 240;
    f.wire(run([X + 14, 106], [-80, 106], [-80, 82], [-62, 82]), 'black', { hot: on, amps: I });
    f.wire(run([X + 14, 92], [-86, 92], [-86, 70], [-62, 70]), 'white', { hot: on && white240, amps: I, rev: true, tape: white240 ? [[-86, Y, 84]] : null });
    f.wire(run([X + 6, 48], [-72, 48], [-72, 60], [-50, 60]), 'copper', { w: 2 });
    const n = v.n, wBH = 44, x0 = -50;
    if (n) {
      f.wire(run([-54, 62], [-54, 44], [x0 + n * wBH - 30, 44]), 'black', { hot: on, amps: I * (v.n * v.each) / Math.max(1, o.rated), w: 2.6 }); f.wire(run([-48, 62], [-48, 38], [x0 + n * wBH - 34, 38]), 'white', { hot: on && white240, amps: I * (v.n * v.each) / Math.max(1, o.rated), rev: true, w: 2.6, tape: white240 ? [[-48, Y, 54]] : null });
      for (let i = 0; i < n; i++) f.wire(run([x0 + i * wBH + 8, 44], [x0 + i * wBH + 8, 24]), 'black', { hot: on, w: 2.4 });
    }
    if (v.blower) { f.wire(run([-46, 88], [-30, 88], [-30, 116], [78, 116]), 'black', { hot: on, amps: I * 750 / o.rated, w: 2.6 }); f.wire(run([-46, 78], [-22, 78], [-22, 106], [78, 106]), 'white', { hot: on && white240, amps: I * 750 / o.rated, rev: true, w: 2.6, tape: white240 ? [[-22, Y, 92]] : null }); staple(f, 20, 111); }
    bar(f, X, 48, 30, y - 3, 6, 'copper'); breaker(f, X, 106, on ? 1 : 0.5, 20, y - 2, { poles: white240 ? 2 : 1 });
    f.slab(-66, F, 24, 6, 58, 34, { c: 'dev', tone: 'hi', b: 0.6 }); f.disc(-54, F + 6, 75, 7, 3, { c: 'steel' }); f.open([[-54, F + 9.2, 75], [-50, F + 9.2, 80]], 'mark'); for (let i = 0; i < 9; i++) { const a = i * 0.39; f.line([[-54 + 8.4 * Math.cos(a), F + 6.1, 75 + 8.4 * Math.sin(a)], [-54 + 10 * Math.cos(a), F + 6.1, 75 + 10 * Math.sin(a)]], 'mid'); }
    if (v.blower) { f.slab(72, F, 44, 9, 88, 42, { c: 'steel', tone: 'hi', r: 2, b: 1 }); f.rect(F + 9, 76, 92, 36, 34, 'cav'); f.glow([94, F + 14, 108], 26, g * 0.8, 'gr'); for (let i = 0; i < 6; i++) f.open([[78, F + 9.2, 96 + i * 5.2], [110, F + 9.2, 96 + i * 5.2]], 'coil', `--a:${g.toFixed(2)}`); }
    for (let i = 0; i < n; i++) {
      const x = x0 + i * wBH; f.glow([x + 20, F + 18, 16], 24, g * v.each / 1500, 'gr');
      f.slab(x, F, wBH - 3, 11, 5, 21, { c: 'steel', tone: 'hi', b: 0.8 }); f.rect(F + 11, x + 3, 9, wBH - 9, 8, 'cav');
      for (let k = 0; k < 9; k++) f.open([[x + 5 + k * 3.8, F + 11.2, 9], [x + 5 + k * 3.8, F + 11.2, 17]], 'coil', `--a:${(g * Math.min(1, v.each / 1200)).toFixed(2)}`);
      f.line([[x, F + 11, 21.5], [x + wBH - 3, F + 11, 21.5]], 'lo');
    }
    f.label([X, F, 126], 'Panel', 0, -8).label([-54, F, 58], 'Thermostat', -44, 34); if (v.blower) f.label([94, F, 130], 'Blower heater', 0, -7);
    f.label([x0 + 88, 0, 0], n ? 'Baseboard heaters' : 'No baseboard heaters', 0, 26);
    return f;
  },
  shared(v, o, e) {
    const f = bench(155, 150), X = -120, y = tray(f, X, 80, 44, 108), same = v.legs === 'same', cutN = !v.neutral;
    const A = -28, B = 84, hotN = cutN && !same ? true : cutN;
    f.wire(run([X + 14, 118], [-78, 118], [-78, 94], [A - 6, 94]), 'black', { hot: true, amps: o.ia });
    f.wire(run([X + 14, 104], [-86, 104], [-86, 66], [B - 6, 66]), 'red', { hot: true, amps: o.ib, rev: !same });
    const nz = 80, dir = same ? true : o.ia >= o.ib;
    f.wire(run([X + 8, 42], [-70, 42], [-70, nz], [cutN ? -64 : A + 6, nz]), 'white', { amps: o.n, rev: dir });
    f.wire(run([cutN ? -50 : A + 6, nz], [A + 6, nz]), 'white', { amps: o.n, rev: dir, hot: cutN });
    f.wire(run([A + 6, nz], [B, nz]), 'white', { amps: o.ib, rev: same, hot: cutN });
    f.wire(run([X + 8, 34], [-62, 34], [-62, 54], [B, 54]), 'copper', { w: 2 });
    if (cutN) f.label([-57, F, nz], 'open', 0, 4, 'middle', 'warn'); staple(f, 26, 74); staple(f, 52, 74);
    bar(f, X, 40, 28, y - 3, 6, 'steel'); breaker(f, X, 118, 1, 20, y - 2, { poles: 2 });
    outlet(f, A, 80); outlet(f, B, 80); dial(f, A, 126, e.o.va, 240, { mark: 120, r: 15 }); dial(f, B, 126, e.o.vb, 240, { mark: 120, r: 15 });
    const hi = (volt) => volt > 126, glow = (V) => Math.min(1.4, (V / 120) ** 2 * 0.6);
    f.wire([[A, F + 4, 72], [A, -2, 44], [A, 8, 26]], 'black', { w: 3 }); f.wire([[B, F + 4, 72], [B, -2, 44], [B, 8, 26]], 'black', { w: 3 });
    for (const [x, V, w] of [[A, e.o.va, v.a], [B, e.o.vb, v.b]]) {
      const s = 0.7 + 0.3 * w / 1800; f.glow([x, 10, 26], 34, glow(V), 'gr');
      f.slab(x - 26 * s, -2, 52 * s, 24, 0, 24 * s, { c: 'steel', tone: 'hi', r: 5, b: 1.2, steps: 5 });
      for (const k of [4, 13]) f.add(`<path class="slotglow" style="--a:${Math.min(1, glow(V)).toFixed(2)}" d="${K.planOutline({ x: x - 19 * s, y: k - 1, w: 38 * s, d: 5, r: 1.5 }, 24 * s, f.P)}"/>`);
      f.slab(x + 26 * s, 8, 3, 6, 10, 4, { c: 'blk' });
    }
    f.label([A, 22, 0], 'Load A', 0, 22).label([B, 22, 0], 'Load B', 0, 22).label([X, F, 134], 'Panel', 0, -8);
    return f;
  },
  gfci(v, o, e) {
    const f = bench(155, 150), covers = v.wiring === 'load', A = -30, B = 66, on = !o.trip, leak = o.leakOn, z = 78;
    const downI = o.downOn ? 0.5 : 0;
    f.wire(run([-146, 92], [A - 34, 92]), 'black', { hot: true, amps: covers ? o.out : o.out + downI }).wire(run([-146, 64], [A - 34, 64]), 'white', { amps: covers ? o.back : o.back + downI, rev: true }).wire(run([-146, 50], [B + 30, 50]), 'copper', { w: 2, amps: leak / 40 });
    if (covers) { f.wire(run([A + 30, 92], [B - 8, 92]), 'black', { hot: on, amps: downI }).wire(run([A + 30, 64], [B - 8, 64]), 'white', { amps: downI, rev: true }); }
    else { f.wire(run([A - 44, 92], [A - 44, 112], [A + 40, 112], [A + 40, 92], [B - 8, 92]), 'black', { hot: true, amps: downI }).wire(run([A - 50, 64], [A - 50, 40], [A + 40, 40], [A + 40, 64], [B - 8, 64]), 'white', { amps: downI, rev: true }); f.nut([A - 44, Y + 2, 92]).nut([A - 50, Y + 2, 64]); }
    // GFCI with its case open: both conductors pass through one sensing ring
    f.slab(A - 36, F, 68, 6, 50, 56, { c: 'dev', tone: 'hi', b: 0.8 }); f.rect(F + 6, A - 33, 53, 38, 50, 'cav');
    f.ring(F + 6.2, A - 16, 78, 21, 'ringout').ring(F + 6.2, A - 16, 78, 14.5, 'cav');
    f.wire([[A - 33, F + 8, 84], [A - 1, F + 8, 84]], 'black', { hot: true, amps: o.out }).wire([[A - 33, F + 8, 72], [A - 1, F + 8, 72]], 'white', { amps: o.back, rev: true });
    f.open(Array.from({ length: 14 }, (_, i) => { const a = 1.9 + i * 0.22; return [A - 16 + (i % 2 ? 21.4 : 14) * Math.cos(a), F + 9, 78 + (i % 2 ? 21.4 : 14) * Math.sin(a)]; }), 'winding');
    outlet(f, A + 18, 78, F + 6, { gfci: true, led: on, pop: e.o.trip });
    outlet(f, B, 78); lamp(f, 122, 112, o.downOn ? 0.7 : 0, 9); f.wire(run([B + 8, 92], [96, 92], [96, 112], [112, 112]), 'black', { hot: o.downOn && (on || !covers), amps: downI, w: 2.6 });
    dial(f, -112, 122, e.o.diff, 30, { r: 17, step: 10, unit: 'mA', mark: 5 });
    // appliance with a damaged cord: the leak goes to the grounding wire
    const lx = v.where === 'here' ? A + 18 : B; f.wire([[lx, F + 9, 70], [lx, 0, 40], [lx, 10, 22]], 'black', { w: 3 });
    f.glow([lx, 14, 16], 26, leak / 24, 'gr'); f.slab(lx - 20, 0, 40, 20, 0, 22, { c: 'steel', tone: 'hi', r: 6, b: 1.2, steps: 5 }); f.rect(20, lx - 11, 5, 22, 10, 'cav'); for (let i = 0; i < 4; i++) f.open([[lx - 9 + i * 6, 20.2, 6], [lx - 9 + i * 6, 20.2, 14]], 'coil', `--a:${o.trip ? 0 : 0.5}`);
    if (leak > 0) f.open([[lx + 20, 10, 16], [lx + 27, 6, 22], [lx + 22, 0, 28], [lx + 30, -8, 36], [lx + 24, F + 2, 50]], 'leak');
    f.label([-90, F, 132], 'Hot minus neutral', 0, 0, 'start').label([A - 4, F, 106], 'GFCI, case open', covers ? 0 : 10, covers ? -8 : -20).label([B, F, 95], 'Downstream', 4, -9).label([lx, 20, 0], 'Leaky appliance', 0, 24);
    return f;
  },
  spacing(v, o, e) {
    const s = 9, L = e.v.len * s, x0 = -L / 2, room = v.rule === 'room', reach = o.rule * s, top = 72;
    const f = new Fig([[-140, -20, -10], [140, -20, -10], [140, 58, -10], [-140, 58, -10], [-140, -20, 92], [140, -20, 92]], { el: 26, h: 380 });
    f.add(`<path class="iso-halo" d="${K.haloOf({ x: x0 - 8, y: -26, w: L + 16, d: 84, r: 2 }, -8, 8, f.P)}"/>`);
    f.slab(x0 - 6, -26, L + 12, 84, -8, 8, { c: 'wood', b: 1 });
    for (let y = 4; y < 56; y += 9) f.line([[x0 - 6, y, 0], [x0 + L + 6, y, 0]], 'faint');
    f.slab(x0 - 6, -20, L + 12, 6, 0, 88, { c: 'plaster', tone: 'hi' }); const w = -14;
    if (L > 110) { const wx = room ? x0 + L * 0.5 - 24 : x0 + L * 0.5 - 20; const wz = room ? 0 : 13; f.slab(wx, w, 48, 1.6, 52 + wz, room ? 30 : 20, { c: 'dev', tone: 'hi' }); f.rect(w + 1.6, wx + 3, 55 + wz, 20, room ? 24 : 14, 'pane').rect(w + 1.6, wx + 25, 55 + wz, 20, room ? 24 : 14, 'pane'); }
    let z = 0, fy = w;
    if (room) { f.slab(x0 - 6, w, L + 12, 1.8, 0, 7, { c: 'dev' }); fy = w + 2; }
    else {
      f.slab(x0 - 4, w, L + 8, 27, 0, 34, { c: 'wood' }); for (let i = 0; i < Math.max(1, Math.round(L / 30)); i++) { const n = Math.max(1, Math.round(L / 30)), cw = L / n; f.rect(w + 27, x0 + i * cw + 2, 5, cw - 4, 25, 'door'); f.slab(x0 + i * cw + cw - 8, w + 27, 1.6, 2, 24, 4, { c: 'steel' }); }
      f.slab(x0 - 6, w, L + 12, 30, 34, 4, { c: 'dev', tone: 'hi', b: 0.8 }); z = 38;
    }
    // strip along the wall: covered stretches and gaps
    const z1 = z + 0.4, y0 = room ? fy + 1 : w + 4, y1 = y0 + (room ? 7 : 6), band = (a, b, c) => { if (b - a > 0.05) f.poly([[a, y0, z1], [b, y0, z1], [b, y1, z1], [a, y1, z1]], c); };
    band(x0, x0 + L, 'gap'); for (const a of o.at) band(Math.max(x0, x0 + a * s - reach), Math.min(x0 + L, x0 + a * s + reach), 'cover');
    for (let i = 0; i <= Math.round(e.v.len); i++) f.line([[x0 + i * s, y0, z1], [x0 + i * s, y0 + (i % 5 ? 2.4 : 4.6), z1]], i % 5 ? 'mid' : 'hi');
    const oz = room ? 24 : 54; for (const a of o.at) { const x = x0 + a * s; f.slab(x - 5.5, w, 11, 1.6, oz - 8, 17, { c: 'dev', tone: 'hi', lit: true }); for (const k of [-3.6, 4.4]) { f.rect(w + 1.7, x - 3, oz + k - 2.6, 6, 5.4, 'fface'); f.open([[x - 1.3, w + 1.8, oz + k - 0.6], [x - 1.3, w + 1.8, oz + k + 1.6]], 'slot').open([[x + 1.3, w + 1.8, oz + k - 0.6], [x + 1.3, w + 1.8, oz + k + 1.6]], 'slot'); } }
    // the worst-placed lamp or toaster, with a cord as long as the rule allows
    const end = o.shift >= 0 ? 0 : v.len, near = end ? o.at.at(-1) : o.at[0], sg = Math.sign(near - end) || 1, lx = x0 + end * s + sg * 3, tip = x0 + end * s + sg * Math.min(reach, Math.abs(near - end) * s);
    const py = y0 + 3.5; f.wire([[lx, py + 5, z + 1.5], [lx + sg * 4, py, z + 1.5], [tip, py, z + 1.5]].concat(o.ok ? [[tip, w + 3, oz - 4]] : []), 'black', { w: 2.4 });
    if (!o.ok) f.slab(tip - 2, py - 1.5, 4, 3, z, 4, { c: 'red' });
    if (room) { f.cyl(lx + sg * 3, py + 12, 7, 0, 2, { c: 'steel' }).cyl(lx + sg * 3, py + 12, 1, 2, 48, { c: 'steel' }); f.glow([lx + sg * 3, py + 12, 50], 26, o.ok ? 0.7 : 0); f.add(K.solidSvg(G.solidOf([[0, 11], [16, 7]], G.frameAlong([lx + sg * 3, py + 12, 44], [0, 0, 1]), f.P), { tone: 'hi' })); }
    else f.slab(lx + sg * 7 - 7, py + 4, 14, 9, z, 11, { c: 'steel', tone: 'hi', r: 2.5, b: 0.8 });
    f.label([0, 58, -8], `${v.len} ft of wall, one tick per foot`, 0, 22);
    return f;
  },
  boxfill(v, o, e) {
    const f = new Fig([[-135, -40, -12], [135, -40, -12], [135, 70, -12], [-135, 70, -12], [0, -40, 78], [70, -40, 78]], { az: 58, el: 40, h: 420, pad: 14 });
    const base = { x: -138, y: -46, w: 276, d: 118, r: 6 }; f.add(`<path class="iso-halo" d="${K.haloOf(base, -12, 12, f.P)}"/>`);
    for (const [x, y] of K.corners(base, 14).sort((a, b) => a[0] + a[1] - b[0] - b[1])) f.cyl(x, y, 5, -13, 6, { tone: 'lo' });
    f.slab(base.x, base.y, base.w, base.d, -8, 8, { r: 6, b: 1.4, steps: 6, c: 'ply' }); for (let i = 1; i < 6; i++) f.line([[base.x, base.y + i * base.d / 6, 0], [base.x + base.w, base.y + i * base.d / 6, 0]], 'faint');
    const B = BOXES[v.box], q = 1.75, bw = B.w * q * 1.05, bh = B.h * q * 0.86, bd = B.d * 1.45, bx = 46, x0 = bx - bw / 2, y0 = -10 - bh / 2, t = 2;
    // back half of the box, contents, then the front half
    f.slab(x0, y0, bw, bh, 0, 2, { c: 'blue' }); f.slab(x0, y0, bw, t, 2, bd, { c: 'blue' }).slab(x0, y0 + t, t, bh - t, 2, bd, { c: 'blue' });
    const cab = v.c2 + v.c3, wW = { 14: 2.6, 12: 3.2, 10: 4 }[v.awg], colors = [], sheath = { 14: 'white', 12: 'yellow', 10: 'orange' }[v.awg];
    for (let i = 0; i < cab; i++) colors.push(i < v.c2 ? ['black', 'white', 'copper'] : ['black', 'white', 'red', 'copper']);
    colors.forEach((set, i) => {
      const cx = x0 + bw * (i + 0.6) / (cab + 0.2);
      set.forEach((c, j) => { const h = 6 + ((i * 3 + j * 5) % 7) * (bd - 8) / 9, k = cx - 4 + j * 3; f.wire([[k, y0 + 3, bd + 4], [k, y0 + 7, h + 8], [k + (j % 2 ? 9 : -7), y0 + bh * 0.4, h], [lerp(k, bx, 0.5), y0 + bh * (0.62 + 0.05 * j), h + 5], [lerp(k, bx, 0.8), y0 + bh * 0.6, bd + 9 + j * 2]], c, { w: wW }); });
      f.wire([[cx, y0 + 2, bd + 1], [cx, y0 - 3, bd + 13], [cx - 4, y0 - 12, bd + 24]], sheath, { w: wW * 2 + 5 });
    });
    if (v.clamp) f.slab(x0 + 6, y0 + 3, bw - 12, 4, bd - 8, 4, { c: 'steel' }).slab(bx - 2, y0 + 7, 4, 2, bd - 9, 6, { c: 'brass' });
    f.slab(x0 + bw - t, y0 + t, t, bh - t, 2, bd, { c: 'blue' }).slab(x0, y0 + bh - t, bw - t, t, 2, bd, { c: 'blue', tone: 'hi' });
    f.face(y0 + bh, bx, bd * 0.4, B.name.replace(' in square', '').replace(' in', ''), 6);
    for (let i = 0; i < v.dev; i++) { const dx = -78, dy = -26 + i * 32; f.slab(dx - 20, dy - 9, 40, 18, 0, 11, { c: 'dev', tone: 'hi', b: 0.8 }).slab(dx - 26, dy - 5, 52, 10, 11, 1.4, { c: 'steel' }); for (const s of [-9, 9]) { f.add(`<path class="fface" d="${K.planOutline({ x: dx + s - 7, y: dy - 6, w: 14, d: 12, r: 4 }, 12.4, f.P)}"/>`); f.open([[dx + s - 2, dy - 2, 12.5], [dx + s + 3, dy - 2, 12.5]], 'slot').open([[dx + s - 2, dy + 2, 12.5], [dx + s + 3, dy + 2, 12.5]], 'slot'); } }
    // rack: one slot per volume unit the box allows; blocks past the stop do not fit
    const bs = 11.4, rx = -Math.max(o.max, o.units) * bs / 2 - 2, ry = 46, blocks = [];
    for (let i = 0; i < v.c2 + v.c3; i++) { blocks.push('blk', 'wht'); if (i >= v.c2) blocks.push('red'); } blocks.push('copper'); if (v.clamp) blocks.push('steel'); for (let i = 0; i < v.dev; i++) blocks.push('yel', 'yel');
    f.slab(rx - 3, ry - 2, o.max * bs + 5, 18, 0, 3, { c: 'wood', tone: 'hi' }); f.slab(rx - 3, ry - 2, o.max * bs + 5, 2, 3, 7, { c: 'wood' });
    const last = Math.max(o.max, blocks.length);
    for (let i = 0; i < last; i++) {
      if (i === o.max) f.slab(rx + o.max * bs + 0.4, ry - 2, 2.4, 18, 0, 17, { c: 'steel', tone: 'hi', lit: true });
      const over = i >= o.max; if (blocks[i]) f.slab(rx + i * bs + (over ? 5 : 0.6), ry + 1 + (over ? 4 : 0), bs - 1.4, 12, over ? 0 : 3, 11, { c: over ? 'over' : blocks[i], tone: 'hi' });
      else f.add(K.lineSvg(K.planOutline({ x: rx + i * bs + 1, y: ry + 1, w: bs - 2, d: 12, r: 1 }, 3, f.P), { tone: 'lo' }));
    }
    if (last === o.max) f.slab(rx + o.max * bs + 0.4, ry - 2, 2.4, 18, 0, 17, { c: 'steel', tone: 'hi', lit: true });
    f.label([0, 72, -8], `Rack: ${o.max} units allowed, ${o.units} used`, 0, 22);
    return f;
  },
  subpanel(v, o, e) {
    const f = bench(155, 156), ok = o.brkOk && o.wireOk, dia = { 10: 2.6, 8: 3.3, 6: 4.1, 4: 5.2, 2: 6.5 }[v.awg] * 1.2, X = -92, S = 98;
    const y = tray(f, X, 82, 82, 132), y2 = tray(f, S, 78, 62, 96), I = o.amps / 4, d2 = dia + 2;
    f.wire(run([X + 32, 66], [-36, 66], [-36, 100], [S - 22, 100]), 'black', { hot: true, amps: I, w: dia }).wire(run([X + 32, 58], [-27, 58], [-27, 100 - d2 * 1.5], [S - 22, 100 - d2 * 1.5]), 'red', { hot: true, amps: I, rev: true, w: dia });
    f.wire(run([X + 30, 34], [-18, 34], [-18, 100 - d2 * 3], [S - 22, 100 - d2 * 3]), 'white', { amps: 10 - o.stray, rev: true, w: dia }).wire(run([X + 30, 26], [-8, 26], [-8, 100 - d2 * 4.4], [S - 22, 100 - d2 * 4.4]), 'copper', { amps: o.stray, rev: true, w: Math.min(3.4, dia), hot: false });
    staple(f, 22, 100 - d2 * 2.2); staple(f, 48, 100 - d2 * 2.2);
    f.face(y, X, 141, 'MAIN', 5.5, 'middle', 'wh'); breaker(f, X, 128, 1, 200, y - 2, { w: 44, h: 14 });
    for (let r = 0; r < 5; r++) for (const s of [-1, 1]) { if (s === 1 && r >= 3) continue; breaker(f, X + s * 17, 109 - r * 11.6, 1, r % 2 ? 20 : 15, y - 2, { w: 30, h: 10 }); }
    breaker(f, X + 17, 109 - 3 * 11.6, o.brkOk ? 1 : 0.5, v.size, y - 2, { w: 30, h: 10, poles: 2, lit: true, c: 'yel' });
    bar(f, X, 40, 60, y - 3, 10, 'steel'); bar(f, X, 26, 60, y - 3, 10, 'copper');
    f.face(y2, S, 118, 'SUB', 5.5, 'middle', 'wh'); for (let r = 0; r < 4; r++) for (const s of [-1, 1]) breaker(f, S + s * 12.6, 108 - r * 11, r < 3 ? 1 : 0, r < 3 ? (r ? 15 : 20) : '', y2 - 2, { w: 23, h: 9.6 });
    bar(f, S, 58, 46, y2 - 3, 8, 'steel'); bar(f, S, 42, 46, y2 - 3, 8, 'copper');
    if (v.bond) f.slab(S + 14, y2, 5, 2, 40, 20, { c: 'red', tone: 'hi', lit: true });
    f.label([X, F, 148], 'Main panel', 0, -10).label([S, F, 126], 'Subpanel', 0, -8).label([30, F, 112], `${v.awg}/3 feeder`, 0, -4);
    if (v.bond) f.label([S + 16, F, 30], 'bond strap', 0, 14, 'middle', 'warn');
    return f;
  },
  ground(v, o, e) {
    const f = new Fig([[-140, -40, -66], [140, -40, -66], [140, 40, -66], [-140, 40, -66], [-140, -40, 96], [60, -40, 96]], { az: 60, el: 20, h: 430 });
    const live = v.fault && !o.trips && v.path !== 'x', I = o.trips ? 0 : o.amps, hotPipe = v.fault && !o.trips, xH = 40;
    f.slab(-140, -40, 280, 80, -66, 60, { c: 'soil', tone: 'mid', r: 0 }); f.slab(-140, -40, 182, 80, -6, 6, { c: 'conc', r: 0 }); f.slab(42, -40, 98, 80, -6, 4, { c: 'grass', r: 0 });
    for (let i = 0; i < 26; i++) { const x = -132 + (i * 97.3 + (i * i * 7.1)) % 262, z = -13 - (i * 23.7 + (i * i * 3.3)) % 47; f.poly([[x, 40, z], [x + 5, 40, z + 2], [x + 8, 40, z - 1], [x + 3, 40, z - 3]], 'stone'); }
    f.slab(-140, -40, 182, 6, 0, 94, { c: 'plaster', tone: 'hi' }); f.slab(36, -34, 6, 60, 0, 94, { c: 'plaster', tone: 'mid' }); f.slab(-140, -34, 176, 2, 0, 6, { c: 'dev' });
    const b = -34, px = 0; // pipes along the back wall, then down to the water heater
    f.wire([[-96, b + 3, 84], [22, b + 3, 84], [22, b + 3, 6]], 'pipe', { w: 6, hot: hotPipe }).wire([[-78, b + 3, 84], [-78, b + 3, 70], [-78, -8, 62]], 'pipe', { w: 6, hot: hotPipe }).wire([[-96, b + 3, 84], [-104, b + 3, 84], [-104, b + 3, 70], [-104, -8, 62]], 'pipe', { w: 6, hot: hotPipe });
    // panel
    f.slab(-50, b, 40, 7, 26, 50, { c: 'steel', tone: 'hi' }); f.rect(b + 7, -47, 29, 34, 44, 'cav'); breaker(f, -30, 64, 1, v.svc, b + 5, { w: 30, h: 9 }); for (let r = 0; r < 2; r++) breaker(f, -30, 53 - r * 9.5, r === 0 && o.trips ? 0.5 : 1, 20, b + 5, { w: 26, h: 8 }); bar(f, -30, 33, 28, b + 5, 6, 'copper');
    // faulted conductor
    f.wire([[-17, b + 10, 53], [-4, b + 10, 53], [-4, b + 6, 84]], 'black', { hot: !o.trips, amps: v.fault ? I / 6 : 0 });
    if (v.fault) f.glow([-4, b + 8, 84], 12, o.trips ? 0.25 : 1, 'gr').open([[-9, b + 9, 90], [-5, b + 9, 85], [-1, b + 9, 91], [0, b + 9, 84], [5, b + 9, 87]], 'spark');
    // bond jumper from the pipe clamp to the panel bar
    const bw = v.svc <= 125 ? 2.6 : 3.4;
    if (v.path === 'bond') { f.wire([[-66, b + 5, 84], [-66, b + 5, 33], [-42, b + 10, 33]], 'green', { w: bw, amps: I / 6 }); }
    f.slab(-69, b, 6, 7, 80, 8, { c: 'brass', tone: 'hi' });
    // water heater
    f.cyl(-91, -4, 20, 0, 60, { c: 'dev', tone: 'hi', b: 1.4, inner: K.lineSvg([10, 50].map((z) => K.sideArc(-91, -4, 20, z, f.P)).join(''), { tone: 'lo' }) }); f.slab(-96, 15, 10, 3, 8, 9, { c: 'steel' });
    // rods in the cutaway face of the soil, wire along the ground
    const rx = 62, sp = e.v.space * 6.6, rodW = v.svc > 100 ? 5.5 : 4, wW = v.svc < 100 ? 2.4 : 3.2, earth = v.path === 'rod' ? I : 0;
    if (v.path === 'rod') f.wire([[-66, b + 5, 84], [-66, b + 5, 12], [34, b + 5, 12], [44, -28, 10], [50, 20, 0], [rx, 36, -4]], 'copper', { w: wW, amps: earth });
    else f.wire([[-20, b + 10, 33], [-8, b + 6, 33], [-8, b + 4, 12], [34, b + 4, 12], [44, -28, 10], [50, 20, 0], [rx, 36, -4]], 'copper', { w: wW, amps: earth });
    if (sp > 0) f.wire([[rx, 38, -4], [rx + sp, 38, -4]], 'copper', { w: wW, amps: earth / 2 });
    for (const x of [rx, rx + sp]) { if (earth > 0) f.glow([x, 40, -34], 26, 0.55, 'gr'); f.wire([[x, 40, -2], [x, 40, -60]], 'rod', { w: rodW }); f.slab(x - 3, 37, 6, 5, -8, 5, { c: 'brass', tone: 'hi' }); }
    f.label([-91, 16, 0], 'Water heater', 0, 20).label([-30, b, 26], 'Panel', 0, 16).label([-60, b, 90], 'Metal water pipe', -14, -11).label([rx + sp / 2, 40, -66], `${v.space} ft apart`, 0, 20);
    return f;
  },
  generator(v, o, e) {
    const f = new Fig([[-150, -34, -10], [150, -34, -10], [150, 56, -10], [-150, 56, -10], [-150, -34, 140], [150, -34, 140]], { az: 61, el: 22, pad: 14 });
    const cord = v.link === 'cord', ok = o.sizeOk && o.startOk, I = Math.max(0.6, o.run / 240), on = ok, A = 6, Pn = 72;
    f.add(`<path class="iso-halo" d="${K.haloOf({ x: -150, y: -34, w: 300, d: 90, r: 3 }, -10, 10, f.P)}"/>`); f.slab(-150, -34, 300, 90, -10, 10, { c: 'conc', r: 3, b: 1 });
    f.slab(-46, -32, 194, 6, 0, 128, { c: 'plaster', tone: 'hi' }); const b = -26, wl = (p) => p.map(([x, z]) => [x, b + 2, z]);
    for (let z = 16; z < 128; z += 16) f.line([[-46, b, z], [148, b, z]], 'faint');
    // utility pole and service drop
    f.cyl(-128, -20, 3.4, 0, 136, { c: 'wood' }); f.slab(-142, -22, 28, 4, 122, 4, { c: 'wood' }); f.cyl(-120, -16, 7, 92, 22, { c: 'steel', tone: 'hi', b: 1 }); for (const x of [-138, -118]) f.cyl(x, -20, 1.6, 126, 5, { c: 'dev' });
    f.wire([[-120, -14, 114], [-80, -20, 104], [-40, b + 2, 112], [Pn - 12, b + 2, 112], [Pn - 12, b + 2, 100]], 'black', { hot: cord && on, amps: cord && on ? 6 : 0, rev: true, w: 3.4 });
    if (cord && on) f.glow([-128, -18, 128], 24, 1, 'gr');
    // transfer switch
    if (!cord) {
      f.wire(wl([[A + 16, 74], [Pn - 24, 74]]), 'red', { hot: on, amps: on ? I : 0, w: 3.4 }); f.wire(wl([[A + 16, 64], [Pn - 24, 64]]), 'white', { amps: on ? I : 0, rev: true, w: 3.4 });
      f.slab(A - 18, b, 36, 8, 44, 56, { c: 'steel', tone: 'hi', b: 0.8 }); f.rect(b + 8, A - 14, 48, 28, 48, 'cav');
      for (let i = 0; i < 3; i++) { f.slab(A - 12 + i * 8.6, b + 8, 6, 2, 54, 32, { c: 'blk' }); f.slab(A - 11.4 + i * 8.6, b + 10, 4.8, 4, 58, 7, { c: 'red', tone: 'hi' }); }
      f.face(b + 8.2, A, 89.5, 'LINE', 4, 'middle', 'wh').face(b + 8.2, A, 49.4, 'GEN', 4, 'middle', 'wh');
    }
    f.slab(Pn - 28, b, 48, 8, 30, 70, { c: 'steel', tone: 'hi', b: 0.8 }); f.rect(b + 8, Pn - 25, 33, 42, 64, 'cav'); breaker(f, Pn - 4, 90, cord ? 1 : 0, 200, b + 6, { w: 34, h: 9 });
    const keys = ['fridge', 'furnace', 'sump', 'garage', 'tv', 'bulbs'];
    keys.forEach((k, i) => breaker(f, Pn - 14 + (i % 2) * 20, 76 - (i >> 1) * 12, v[k] ? 1 : 0, '', b + 6, { w: 18, h: 9 }));
    // one lamp per circuit group
    keys.forEach((k, i) => { const x = 106 + (i % 2) * 24, z = 94 - (i >> 1) * 30; f.disc(x, b, z, 9, 3, { c: 'dev', tone: 'hi' }); f.glow([x, b + 6, z], 20, v[k] && on ? 0.7 : 0); f.disc(x, b + 3, z, 5.5, 4, { c: v[k] && on ? 'lamp' : 'steel', tone: 'hi' }); f.face(b + 3.2, x, z - 15, { fridge: 'FRIDGE', furnace: 'FURNACE', sump: 'SUMP', garage: 'GARAGE', tv: 'TV', bulbs: 'LIGHTS' }[k], 4.4, 'middle', 'ink'); });
    // generator, sized by rating
    const s = 0.7 + 0.42 * Math.sqrt(e.v.gen / 20000), gx = -84, gy = 24, gw = 62 * s, gd = 34 * s, gh = 42 * s, L0 = gx - gw / 2, T = gy - gd / 2;
    f.wire(cord ? [[gx + gw / 2 - 4, gy, 12], [-24, 26, 2], [20, 20, 2], [30, -10, 6], [30, b + 5, 24], [30, b + 3, 36], [Pn - 28, b + 3, 40]] : [[gx + gw / 2 - 4, gy, 12], [-24, 26, 2], [A, 16, 2], [A, -8, 8], [A, b + 4, 30], [A, b + 3, 44]], 'yellow', { hot: on, amps: on ? I : 0, w: 5 });
    for (const [x, y] of [[L0, T], [L0 + gw - 3, T]]) f.slab(x, y, 3, 3, 0, gh, { c: 'steel' }); f.slab(L0, T, gw, 3, gh - 3, 3, { c: 'steel' });
    f.slab(L0 + 6, T + 6, gw * 0.45, gd - 12, 5, gh * 0.42, { c: 'blk', tone: 'hi' }); for (let i = 1; i < 6; i++) f.line([[L0 + 6 + i * gw * 0.07, T + gd - 6, 5], [L0 + 6 + i * gw * 0.07, T + gd - 6, 5 + gh * 0.42]], 'mid');
    f.slab(L0 + gw * 0.55, T + 5, gw * 0.38, gd - 10, 5, gh * 0.42, { c: 'steel', tone: 'hi' }); for (const i of [0, 1]) f.ring(T + gd - 5, L0 + gw * (0.66 + i * 0.16), 5 + gh * 0.2, 3.2, 'cav');
    f.slab(L0 + 5, T + 4, gw - 10, gd - 8, gh * 0.55, gh * 0.33, { c: ok ? 'yel' : 'red', tone: 'hi', r: 5, b: 1, steps: 5 }); f.cyl(gx - 6, gy, 4, gh * 0.88, 3, { c: 'blk' });
    for (const [x, y] of [[L0, T + gd - 3], [L0 + gw - 3, T + gd - 3]]) f.slab(x, y, 3, 3, 0, gh, { c: 'steel' }); f.slab(L0, T + gd - 3, gw, 3, gh - 3, 3, { c: 'steel' }); f.slab(L0, T + gd - 3, gw, 3, 2, 3, { c: 'steel' });
    if (!ok) f.glow([gx, gy, gh * 0.6], 34, 0.7, 'gr');
    f.label([gx, 44, 0], 'Generator', 0, 20).label([Pn - 4, b, 104], 'Main panel', 6, -10); if (!cord) f.label([A, b, 100], 'Transfer switch', -18, -8);
    f.label([-110, -20, 136], cord && on ? 'Utility line: live' : 'Utility line', 26, 2, 'start', cord && on ? 'warn' : '');
    return f;
  },
  solar(v, o, e) {
    const f = bench(155, 158), day = Math.min(1, e.o.make / 200), X = -98, low = !o.autoOk || !o.makeOk;
    // roof section with the panel on its stand
    f.slab(-150, F, 104, 34, 112, 4, { c: 'wood' }); const p0 = [-146, F + 2, 118], pw = 40 + v.panel * 0.48, tilt = [30, 28], corner = (a, b) => [p0[0] + a * pw, p0[1] + tilt[0] * (1 - b), p0[2] + tilt[1] * b];
    f.slab(-140, F, 4, 3, 116, 32, { c: 'steel' }).slab(-146 + pw - 10, F, 4, 3, 116, 32, { c: 'steel' });
    f.poly([corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)], 'pv'); for (let i = 1; i < 6; i++) f.open([corner(i / 6, 0), corner(i / 6, 1)], 'pvl'); for (let i = 1; i < 4; i++) f.open([corner(0, i / 4), corner(1, i / 4)], 'pvl');
    f.poly([corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)], 'pvsun'); const [sx, sy] = f.at([-20, F, 178]);
    f.glow([-14, F + 20, 142], 14 + 5 * v.sun, 0.9); f.disc(-14, F, 136, 8, 2, { c: 'yel', tone: 'hi' });
    const pvI = o.make / 12 / v.sun;
    f.wire(run([-104, 112], [-104, 92], [-68, 92]), 'red', { hot: false, amps: pvI }).wire(run([-112, 112], [-112, 84], [-68, 84]), 'black', { amps: pvI, rev: true });
    f.wire(run([-50, 92], [-20, 92]), 'red', { amps: pvI }).wire(run([-50, 84], [-20, 84]), 'black', { amps: pvI, rev: true });
    f.wire(run([-2, 70], [-2, 44], [-22, 44], [-22, 30, -10]), 'red', { amps: 2, w: 4 }).wire(run([8, 70], [8, 50], [22, 50], [22, 30, -10]), 'black', { amps: 2, rev: true, w: 4 });
    const n = v.n; f.wire(run([24, 92], [40, 92], [40, 122], [52 + (n - 1) * 17, 122]), 'red', { amps: o.amps }).wire(run([24, 84], [46, 84], [46, 112], [52 + (n - 1) * 17, 112]), 'black', { amps: o.amps, rev: true });
    f.slab(-72, F, 24, 5, 72, 34, { c: 'steel', tone: 'hi' }); toggle(f, -60, 89, 1, F + 5, 18, 28);
    f.slab(-24, F, 52, 8, 66, 40, { c: 'dev', tone: 'hi', r: 2, b: 1 }); f.rect(F + 8, -19, 84, 30, 17, 'lcd'); f.face(F + 8.1, -4, 89.5, (o.store / 6 / 12 * 0 + 12.6).toFixed(1) + ' V', 7); for (let i = 0; i < 3; i++) f.ring(F + 8.1, 18, 87 + i * 5, 1.4, i === (low ? 0 : 2) ? (low ? 'ledred' : 'ledon') : 'ledoff'); for (let i = 0; i < 6; i++) f.screw(F + 8, -18 + i * 7.6, 72);
    for (let i = 0; i < 6; i++) { const x = 54 + i * 17; if (i < n) { f.disc(x, F, 117, 7, 4, { c: 'dev', tone: 'hi' }); f.glow([x, F + 8, 117], 20, 0.25 + v.w / 25); f.disc(x, F + 4, 117, 4.6, 3, { c: 'lamp', tone: 'hi' }); } }
    // battery on its shelf, case cut open to show charge
    f.slab(-46, F, 92, 34, 14, 4, { c: 'wood', tone: 'hi' }); for (const x of [-40, 34]) f.slab(x, F, 6, 26, 0, 14, { c: 'wood' });
    const bw = 40 + e.v.ah * 0.2, fr = Math.min(1, e.o.days / 6); f.slab(-bw / 2, F + 5, bw, 24, 18, 26, { c: 'blk', tone: 'hi', r: 2, b: 1 }); f.rect(F + 29, -bw / 2 + 4, 22, bw - 8, 13, 'cav');
    for (let i = 0; i < 6; i++) { const w = (bw - 8) / 6, k = Math.max(0, Math.min(1, e.o.days - i)); f.rect(F + 29.2, -bw / 2 + 4 + i * w + 0.8, 23, (w - 1.6) * k, 11, o.autoOk ? 'barok' : 'barhot'); }
    f.cyl(-bw / 2 + 8, F + 14, 2.6, 44, 4, { c: 'red' }).cyl(bw / 2 - 8, F + 14, 2.6, 44, 4, { c: 'steel' });
    f.label([-128, F + 30, 112], 'Solar panel', -8, 40).label([2, F, 106], 'Charge controller', 6, -8).label([0, F + 30, 14], 'Battery, one cell per day held', 0, 26).label([54 + (n - 1) * 8.5, F, 128], '12 V lights', 10, -8);
    return f;
  },
  short(v, o, e) {
    const f = bench(160, 140), X = -134, y = tray(f, X, 84, 36, 76), n = v.n, step = 262 / n, bx = (i) => X + 12 + i * step - step * 0.18, z = 84;
    for (let i = 1; i <= n; i++) {
      const a = i === 1 ? X + 18 : bx(i - 1) + 6, b = bx(i) - 6, sus = i >= o.lo && i <= o.hi, near = o.open && i <= o.open;
      f.wire(run([a, z], [b, z]), sus ? 'yellow' : 'grey', { w: 9, heat: o.found && sus ? 0.9 : 0 });
    }
    breaker(f, X, 106, 0, 15, y - 2, { w: 24, h: 11 }); bar(f, X, 60, 24, y - 3, 5, 'copper'); for (let r = 0; r < 2; r++) breaker(f, X, 92 - r * 12, 1, 20, y - 2, { w: 24, h: 10 });
    const bwid = Math.min(17, step - 5);
    for (let i = 1; i <= n; i++) {
      const x = bx(i), op = i === o.open; f.slab(x - bwid / 2, F, bwid, 7, z - 13, 26, { c: op ? 'blue' : 'dev', tone: 'hi', lit: op, b: 0.5 });
      if (op) { f.rect(F + 7, x - bwid / 2 + 1.4, z - 11.4, bwid - 2.8, 22.8, 'cav'); f.wire([[x - bwid / 2 + 1, F + 8, z + 3], [x - 2, F + 11, z + 6]], 'black', { w: 2.4 }).wire([[x + bwid / 2 - 1, F + 8, z + 3], [x + 2, F + 11, z + 6]], 'black', { w: 2.4 }).wire([[x - bwid / 2 + 1, F + 8, z - 4], [x - 2, F + 11, z - 6]], 'copper', { w: 1.8 }).wire([[x + bwid / 2 - 1, F + 8, z - 4], [x + 2, F + 11, z - 6]], 'copper', { w: 1.8 }); }
      else { f.screw(F + 7, x, z, 'steel'); for (const s of [6.5, -6.5]) f.open([[x - 1.6, F + 7.1, z + s - 1.6], [x - 1.6, F + 7.1, z + s + 1.6]], 'slot').open([[x + 1.6, F + 7.1, z + s - 1.6], [x + 1.6, F + 7.1, z + s + 1.6]], 'slot'); }
      f.face(F + 0.3, x, z + 18, String(i), Math.min(9, step * 0.5), 'middle', 'ink');
    }
    if (o.found) { const x = (o.lo === 1 ? X + 18 : bx(o.lo - 1)) * 0.5 + bx(o.lo) * 0.5; f.glow([x, F + 5, z], 20, 0.9, 'gr').open([[x - 6, F + 6, z + 8], [x - 2, F + 6, z + 1], [x + 1, F + 6, z + 7], [x + 5, F + 6, z - 3]], 'spark'); }
    // multimeter with leads into the open box
    const mx = o.open ? Math.max(-90, Math.min(100, bx(o.open))) : 0;
    if (o.open) { const x = bx(o.open); f.wire([[mx - 6, 10, 26], [mx - 12, -4, 42], [x - 4, F + 12, z - 4]], 'copper', { w: 2.2 }).wire([[mx + 6, 10, 26], [mx + 6, -2, 44], [x - 1, F + 12, z + 7]], 'red', { w: 2.2 }); }
    f.slab(mx - 19, 4, 38, 14, 0, 44, { c: 'yel', tone: 'hi', r: 4, b: 1.2, steps: 5 }); f.rect(18, mx - 14, 27, 28, 13, 'lcd'); f.face(18.1, mx, 31, o.open ? (o.toward ? '0.2 Ω' : 'OL') : '– –', 8);
    f.disc(mx, 18, 15, 7.5, 2.4, { c: 'blk', tone: 'hi' }); f.open([[mx, 20.6, 15], [mx - 4, 20.6, 19]], 'dialp'); for (let i = 0; i < 9; i++) { const a = i * 0.39; f.line([[mx + 8.6 * Math.cos(a), 18.1, 15 + 8.6 * Math.sin(a)], [mx + 10 * Math.cos(a), 18.1, 15 + 10 * Math.sin(a)]], 'mid'); }
    f.label([X, F, 124], 'Panel, breaker off', 26, -7).label([mx, 18, 0], 'Meter on the cable from the panel', 0, 24);
    return f;
  },
};
