// Drawing helpers on top of the anatomy kit. World units: x right, y toward the viewer, z up.
// Pipes are drawn as sectioned bodies: the front half is cut away at one plane y = const.
const clampTo = (v, a, b) => Math.min(b, Math.max(a, v));
const mixT = (a, b, t) => a + (b - a) * t;
function kitFor(P, uid) {
  const V = viewOf(P), LT = lightOf(P);
  const at = (p) => iso(p, P);
  const poly = (pts, closed = true) => pathOf(pts.map(at), closed);
  const mat = (m, body) => (m ? `<g class="mat m-${m}">${body}</g>` : body);
  const box = (x, y, z, w, d, h, o = {}) => mat(o.mat, solidSvg(slabOf({ x, y, w, d, r: o.r ?? 1 }, z, h, P, o.steps ?? 3, o.bevel ?? 0), { tone: o.tone ?? "mid", crease: o.crease ?? "faint", lit: o.lit, inner: o.inner }));
  const cyl = (x, y, z, r, h, o = {}) => mat(o.mat, solidSvg(cylinder(x, y, r, z, h, P, o.steps ?? 32, o.bevel ?? 0), { tone: o.tone ?? "mid", crease: o.crease ?? "faint", lit: o.lit }));
  const rod = (a, b, r, o = {}) => { const v = sub3(b, a); return mat(o.mat, solidSvg(disc(0, len3(v), r, frameAlong(a, v), P), { tone: o.tone ?? "mid", crease: o.crease ?? "faint" })); };
  const shape = (pts, cls, extra = "") => `<path class="${cls}" ${extra} d="${poly(pts)}"/>`;
  const line = (pts, tone = "lo", o = {}) => lineSvg(poly(pts, false), { tone, ...o });
  const dots = (pts, size = 0.6, tone = "mid") => dotsSvg(pts.map(at), { size, tone });
  const byDepth = (pts) => [...pts].sort((a, b) => depthOf([a[0], a[1], 0], P) - depthOf([b[0], b[1], 0], P));

  // Steel base plate on four turned feet, with groove, corner screws, ruler strip and label plate
  function base(w, d, o = {}) {
    const plan = { x: -w / 2, y: -d / 2, w, d, r: 7 }, H = 10, F = 5, out = [];
    out.push(`<path class="iso-halo" d="${haloOf(plan, -H - F, H, P)}"/>`);
    for (const [x, y] of byDepth(corners(plan, 16))) out.push(cyl(x, y, -H - F, 7, 1.6, { tone: "lo", steps: 24 }), cyl(x, y, -H - F + 1.6, 5.2, F - 1.6, { steps: 24 }));
    out.push(box(plan.x, plan.y, -H, w, d, H, { r: 7, steps: 8, bevel: 1.4 }));
    out.push(lineSvg(planOutline(insetPlan(plan, 4), 0, P), { tone: "lo" }));
    const sc = corners(plan, 9);
    out.push(lineSvg(sc.map(([x, y]) => ring(x, y, 2, 0, P, 16)).join(""), { tone: "lo" }), dots(sc.map(([x, y]) => [x, y, 0]), 0.5));
    const strip = { x: plan.x + 18, y: d / 2 - 14, w: w - 36, d: 6, r: 1 };
    out.push(box(strip.x, strip.y, 0, strip.w, strip.d, 0.6, { tone: "lo", crease: "none" }));
    const t = topTicks(strip.x + 3, strip.x + strip.w - 3, o.tick ?? 6, 5, strip.y, 0.6, [2, 3.6], P);
    out.push(lineSvg(t.minor, { tone: "lo" }), lineSvg(t.major, { tone: "mid" }));
    const lp = { x: plan.x + 20, y: d / 2 - 30, w: 44, d: 12, r: 1.4 };
    out.push(box(lp.x, lp.y, 0, lp.w, lp.d, 0.8, { mat: "brass", r: 1.4 }), lineSvg([[0.2, 30], [0.5, 22], [0.8, 26]].map(([g, l]) => lineOnTop([lp.x + 6, lp.y + lp.d * g], [lp.x + 6 + l, lp.y + lp.d * g], 0.8, P)).join(""), { tone: "mid", free: true }), dots([[lp.x + 2.6, lp.y + 6, 0.8], [lp.x + 41.4, lp.y + 6, 0.8]], 0.7));
    return out.join("");
  }
  // Post with collar, seam rings and a saddle clamp at height z, standing behind a pipe
  const post = (x, y, z, o = {}) => cyl(x, y, 0, 7, 3) + dots([[x - 5, y + 3, 3], [x + 5, y - 3, 3]], 0.4) + cyl(x, y, 3, 3, z - 3, { crease: "none" })
    + lineSvg([0.35, 0.65].map((f) => sideArc(x, y, 3, z * f, P, 12)).join(""), { tone: "faint" })
    + box(x - 7, y - 5, z, 14, o.reach ?? 10, o.h ?? 6, { r: 1.5, bevel: 0.4 }) + dots([[x - 4, y, z + (o.h ?? 6)], [x + 4, y, z + (o.h ?? 6)]], 0.45);

  // Dial gauge facing the viewer. frac 0..1 sweeps 270 degrees; warn marks where the red arc starts
  function dial(x, y, z, r, frac, o = {}) {
    const F = { o: [x, y, z], a: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1] };
    const ang = (f) => (225 - 270 * f) * Math.PI / 180;
    const pt = (f, rr, s = 6) => [x + rr * Math.cos(ang(f)), y + s, z + rr * Math.sin(ang(f))];
    let s = rod([x, y - 2, z], [x, y + 6, z], r, { tone: "hi", mat: "brass" });
    const face = Array.from({ length: 49 }, (_, i) => [x + (r - 2.2) * Math.cos(i * Math.PI / 24), y + 6, z + (r - 2.2) * Math.sin(i * Math.PI / 24)]);
    s += shape(face, "dial-face");
    if (o.warn != null && o.warn < 1) s += `<path class="dial-warn" d="${pathOf(Array.from({ length: 17 }, (_, i) => at(pt(mixT(o.warn, 1, i / 16), r - 4.4))))}"/>`;
    let mi = "", ma = "";
    for (let i = 0; i <= 20; i++) { const d = pathOf([at(pt(i / 20, r - 2.4)), at(pt(i / 20, r - (i % 5 ? 4.4 : 6.4)))]); if (i % 5) mi += d; else ma += d; }
    s += lineSvg(mi, { tone: "lo" }) + lineSvg(ma, { tone: "hi" });
    const f = clampTo(frac, 0, 1.02);
    s += `<path class="needle" d="${pathOf([at([x - 3 * Math.cos(ang(f)), y + 6.3, z - 3 * Math.sin(ang(f))]), at(pt(f, r - 5, 6.3))])}"/>`;
    return s + `<circle class="hub" cx="${at([x, y + 6.4, z])[0].toFixed(1)}" cy="${at([x, y + 6.4, z])[1].toFixed(1)}" r="1.5"/>`;
  }

  // Sectioned pipe along a path of [x, z] points in the plane y = y0
  let clipNo = 0;
  function half(path, ro, ri, o = {}) {
    const y0 = o.y ?? 0, n = path.length, T = [], N = [];
    for (let i = 0; i < n; i++) {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      T.push([(b[0] - a[0]) / L, (b[1] - a[1]) / L]); N.push([-T[i][1], T[i][0]]);
    }
    const p3 = (i, r, y = 0) => [path[i][0] + N[i][0] * r, y0 + y, path[i][1] + N[i][1] * r];
    let s = "";
    for (const sg of [1, -1]) {
      const tones = ["", "", "", "", ""], sil = [];
      const lim = (i) => { const g = sg * (N[i][0] * V[0] + N[i][1] * V[2]); return g > 0 ? Math.atan2(g, V[1]) : 0; };
      const silP = (i) => p3(i, sg * ro * Math.cos(lim(i)), -ro * Math.sin(lim(i)));
      let run = [];
      for (let i = 0; i < n - 1; i++) {
        const f = (lim(i) + lim(i + 1)) / 2;
        if (f < 0.02) { if (run.length) sil.push(run); run = []; continue; }
        const nn = [sg * (N[i][0] + N[i + 1][0]) / 2 * Math.cos(f / 2), -Math.sin(f / 2), sg * (N[i][1] + N[i + 1][1]) / 2 * Math.cos(f / 2)];
        tones[toneOf(nn, P)] += poly([p3(i, sg * ro), p3(i + 1, sg * ro), silP(i + 1), silP(i)]);
        if (!run.length) run.push(silP(i)); run.push(silP(i + 1));
      }
      if (run.length) sil.push(run);
      tones.forEach((d, t) => { if (d) s += t > 3 ? `<path class="iso-top seam" d="${d}"/>` : `<path class="iso-shade seam" data-shade="${t}" d="${d}"/>`; });
      s += sil.map((r) => line(r, "mid")).join("");
    }
    // concave inside, shaded by where the view ray lands
    const K = 10, cav = {};
    for (let i = 0; i < n - 1; i++) {
      const nx = (N[i][0] + N[i + 1][0]) / 2, nz = (N[i][1] + N[i + 1][1]) / 2, dn = -(V[0] * nx + V[2] * nz), dy = -V[1], q = dn * dn + dy * dy;
      for (let j = 0; j < K; j++) {
        const u0 = -1 + 2 * j / K, u1 = u0 + 2 / K, u = (u0 + u1) / 2, t = -2 * u * dn / q, hn = u + t * dn, hy = t * dy;
        const c = clampTo(Math.floor((-(hn * (LT[0] * nx + LT[2] * nz) + hy * LT[1]) + 0.55) * 4), 0, 5);
        cav[c] = (cav[c] || "") + poly([p3(i, ri * u0), p3(i + 1, ri * u0), p3(i + 1, ri * u1), p3(i, ri * u1)]);
      }
    }
    s += Object.entries(cav).map(([c, d]) => `<path class="cav seam" data-c="${c}" d="${d}"/>`).join("");
    const rim = (r) => path.map((_, i) => p3(i, r));
    const inside = [...rim(ri), ...rim(-ri).reverse()], id = `${uid}c${clipNo++}`;
    const clip = `<clipPath id="${id}"><path d="${poly(inside)}"/></clipPath>`;
    let front = shape([...rim(ro), ...rim(ri).reverse()], "cut") + shape([...rim(-ro), ...rim(-ri).reverse()], "cut");
    const ends = [[0, -1], [n - 1, 1]];
    for (const [i, sg] of ends) {
      const e = [T[i][0] * sg, 0, T[i][1] * sg];
      if (e[0] * V[0] + e[2] * V[2] > 0.05 && !(o.open === false)) {
        const arc = (r) => Array.from({ length: 17 }, (_, a) => p3(i, r * Math.cos(a * Math.PI / 16), -r * Math.sin(a * Math.PI / 16)));
        front += shape([...arc(ro), ...arc(ri).reverse()], "cut end");
      }
    }
    const inClip = (body) => `<g clip-path="url(#${id})">${body}</g>`;
    return { back: mat(o.mat, clip + s), front: mat(o.mat, front), inClip, p3, path, all(mid = "") { return this.back + mid + this.front; } };
  }
  const plane = (x0, x1, z0, z1, y = 0) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
  const flow = (pts, v, cls = "") => `<path class="flow ${cls}" data-v="${v.toFixed(2)}" d="${poly(pts, false)}"/>`;
  const bend = (pts, r) => fillet(pts.map(([x, z]) => [x, 0, z]), r, 8).map((p) => [p[0], p[2]]);
  const circ = (x, y, z, r) => Array.from({ length: 41 }, (_, i) => [x + r * Math.cos(i * Math.PI / 20), y, z + r * Math.sin(i * Math.PI / 20)]);
  // half-round water surface at the top of a vertical sectioned pipe
  const halfDisc = (x, z, r, y = 0) => Array.from({ length: 21 }, (_, i) => [x + r * Math.cos(i * Math.PI / 20), y - r * Math.sin(i * Math.PI / 20), z]);
  return { at, poly, box, cyl, rod, shape, line, dots, base, post, dial, half, plane, flow, bend, circ, halfDisc, mat, P };
}
const cameraFor = (w, d, z, o = {}) => fitProjection(boxCorners({ x: -w / 2, y: -d / 2, w, d, r: 0 }, -15, z), 640, o.h ?? 420, { pad: o.pad ?? 12, azimuth: o.az ?? 70, elevation: o.el ?? 24 });
