// Each figure: camera, then draw(i, o, K) -> { svg, labels }. i = eased inputs, o = model outputs at those inputs.
const FIG = {};

FIG.supply = { H: 400, P: cameraFor(350, 92, 172, { h: 400 }), draw(i, o, K) {
  const ri = o.d * 15, ro = ri + 2.6, z = 62, hot = clampTo((o.peak - 80) / 220, 0, 1), s = [];
  s.push(K.base(350, 92));
  s.push(K.post(-118, -20, z - 3, { reach: 12 }), K.post(-24, -20, z - 3, { reach: 12 }));
  const pipe = K.half([[-150, z], [66, z]], ro, ri, { mat: "cu" });
  const water = pipe.inClip(K.shape(K.plane(-150, 66, z - 30, z + 30), "water") + K.shape(K.plane(-150, 66, z - 30, z + 30), "press", `style="opacity:${(hot * 0.75).toFixed(3)}"`))
    + K.flow([[-150, 0, z + ri * 0.45], [66, 0, z + ri * 0.45]], o.v) + K.flow([[-140, 0, z - ri * 0.45], [66, 0, z - ri * 0.45]], o.v);
  s.push(K.rod([-164, 0, z], [-150, 0, z], ro + 4, { mat: "brass" }));
  s.push(pipe.all(water));
  for (const x of [-118, -24]) s.push(K.box(x - 4, -ro - 3, z + ro, 8, ro + 3, 2, { mat: "cu" }), K.dots([[x, -4, z + ro + 2]], 0.6));
  // pressure gauge
  s.push(K.cyl(-72, -2, z + ro - 1, 7, 6, { mat: "brass" }), K.cyl(-72, -2, z + ro + 5, 3.4, 18, { mat: "brass", crease: "none" }));
  s.push(K.dial(-72, -2, z + ro + 42, 23, o.peak / 400, { warn: 150 / 400 }));
  // arrester, fades and lifts out when not fitted
  const ax = 26, a0 = z + ro + 34 * (1 - i.arrester);
  if (i.arrester > 0.02) {
    const body = K.half([[ax, a0], [ax, a0 + 52]], 10, 7.4, { mat: "cu" }), pist = a0 + 16 + 20 * hot;
    s.push(`<g style="opacity:${i.arrester.toFixed(2)}">` + K.cyl(ax, 0, a0 - 1, 12, 6, { mat: "brass" }) + body.all(body.inClip(K.shape(K.plane(ax - 10, ax + 10, a0, pist), "water") + K.shape(K.plane(ax - 10, ax + 10, pist, pist + 5), "piston")))
      + K.cyl(ax, -1, a0 + 52, 10, 5, { mat: "cu", bevel: 0.6 }) + "</g>");
  } else s.push(K.cyl(ax, 0, z + ro - 1, 8, 6, { mat: "brass" }), K.box(ax - 4, -4, z + ro + 5, 8, 8, 5, { mat: "brass" }));
  // quarter-turn valve
  s.push(K.rod([66, 0, z], [74, 0, z], ro + 5, { mat: "brass" }), K.rod([74, 0, z], [98, 0, z], ro + 2, { mat: "brass" }), K.rod([98, 0, z], [106, 0, z], ro + 5, { mat: "brass" }));
  s.push(K.cyl(86, 0, z + ro, 5, 9, { mat: "brass" }), K.box(82, -4, z + ro + 9, 48, 8, 4, { r: 3, mat: "valve" }), K.cyl(86, 0, z + ro + 13, 3, 2, { mat: "brass" }));
  // three outlets over a tray
  s.push(K.box(108, -22, 0, 58, 40, 3, { mat: "steel" }), K.box(108, -22, 3, 58, 3, 13, { mat: "steel" }), K.box(108, -19, 3, 3, 37, 13, { mat: "steel" }));
  s.push(K.shape([[111, -19, 6 + i.fixtures], [163, -19, 6 + i.fixtures], [163, 15, 6 + i.fixtures], [111, 15, 6 + i.fixtures]], "water top"));
  s.push(K.rod([106, 0, z], [166, 0, z], 8, { mat: "cu" }));
  [118, 137, 156].forEach((x, n) => { const on = clampTo(i.fixtures - n, 0, 1);
    if (on > 0.02) s.push(`<g class="stream" style="opacity:${on}">` + K.shape(K.plane(x - 2.6, x + 2.6, 7, z - 16), "water jet") + "</g>" + K.flow([[x, 0, z - 16], [x, 0, 8]], 6 * on));
    s.push(K.cyl(x, 0, z - 17, 4, 11, { mat: "cu" }), K.cyl(x, 0, z - 19, 5, 4, { mat: "brass" })); });
  s.push(K.box(108, 15, 3, 58, 3, 13, { mat: "steel" }), K.box(163, -22, 3, 3, 40, 13, { mat: "steel" }));
  return { svg: s.join(""), labels: [["v", "speed in pipe", [-105, 0, z - ro], [-6, 34]], ["peak", "pressure gauge", [-72, 4, z + ro + 65], [0, -14]], ["surge", i.arrester > 0.5 ? "arrester" : "no arrester", [ax, 0, i.arrester > 0.5 ? a0 + 58 : z + ro + 10], [0, i.arrester > 0.5 ? -12 : -26]], ["", "valve", [124, 0, z + ro + 13], [14, -20]], ["q", "fixtures", [137, 15, 8], [0, 40]]] };
} };

FIG.tankless = { H: 470, P: cameraFor(300, 96, 262, { h: 470 }), draw(i, o, K) {
  const s = [], fire = o.fire / 200, col = (t) => `style="--t:${(clampTo((t - 35) / 105, 0, 1) * 100).toFixed(1)}%"`;
  s.push(K.base(300, 96));
  for (const [x, y] of [[-54, -42], [54, -42], [-54, -6], [54, -6]]) s.push(K.cyl(x, y, 0, 6, 3), K.cyl(x, y, 3, 3.2, 43, { crease: "none" }));
  s.push(K.box(-64, -50, 46, 128, 50, 4, { mat: "steel" }));
  s.push(K.box(-64, -50, 50, 128, 3, 158, { mat: "steel" }), K.box(-64, -47, 50, 3, 47, 158, { mat: "steel" }));
  s.push(K.line([[-61, -47, 80], [61, -47, 80]], "lo"), K.dots([[-50, -47, 200], [50, -47, 200], [-50, -47, 66], [50, -47, 66]], 0.7));
  // burner with ports, flames height follows the heat burned
  s.push(K.cyl(0, -24, 50, 5, 18, { mat: "iron" }), K.box(-26, -36, 68, 52, 24, 9, { r: 3, mat: "iron", bevel: 0.5 }));
  s.push(K.dots([-20, -12, -4, 4, 12, 20].flatMap((x) => [[x, -30, 77], [x, -18, 77]]), 0.7));
  for (const y of [-30, -18]) for (const x of [-20, -12, -4, 4, 12, 20]) {
    const h = 6 + 24 * fire, f = (w, hh) => K.poly([[x - w, y, 77], [x - w * 1.1, y, 77 + hh * 0.35], [x, y, 77 + hh], [x + w * 1.1, y, 77 + hh * 0.35], [x + w, y, 77]]);
    if (fire > 0.01) s.push(`<g class="flame"><path class="flame-out" d="${f(3.2, h)}"/><path class="flame-in" d="${f(1.7, h * 0.55)}"/></g>`);
  }
  // one sectioned coil: cold in at the left, hot out at the right
  const path = K.bend([[-138, 26], [-44, 26], [-44, 186], [28, 186], [28, 160], [-22, 160], [-22, 134], [46, 134], [46, 26], [122, 26]], 11);
  const c = K.half(path, 8, 6, { mat: "cu" }), L = [0]; path.forEach((p, n) => { if (n) L.push(L[n - 1] + Math.hypot(p[0] - path[n - 1][0], p[1] - path[n - 1][1])); });
  const iA = path.findIndex((p) => p[1] > 170), iB = path.length - 1 - [...path].reverse().findIndex((p) => p[1] > 120);
  let w = "";
  const step = (a, b, t) => { const f = [], g = []; for (let n = a; n <= b; n++) { f.push(c.p3(n, 6)); g.unshift(c.p3(n, -6)); } return `<path class="warm" ${col(t)} d="${K.poly([...f, ...g])}"/>`; };
  w += step(0, iA, i.inlet);
  for (let n = iA; n < iB; n++) { const len = Math.hypot(path[n + 1][0] - path[n][0], path[n + 1][1] - path[n][1]), k = Math.ceil(len / 9);
    for (let m = 0; m < k; m++) { const e = (m0) => [mixT(path[n][0], path[n + 1][0], m0), mixT(path[n][1], path[n + 1][1], m0)], q0 = e(m / k), q1 = e((m + 1) / k), f = (L[n] + len * m / k - L[iA]) / (L[iB] - L[iA]);
      const nn = [-(q1[1] - q0[1]), q1[0] - q0[0]], l = Math.hypot(...nn), u = [nn[0] / l * 7, nn[1] / l * 7];
      w += `<path class="warm" ${col(i.inlet + o.rise * f)} d="${K.poly([[q0[0] + u[0], 0, q0[1] + u[1]], [q1[0] + u[0], 0, q1[1] + u[1]], [q1[0] - u[0], 0, q1[1] - u[1]], [q0[0] - u[0], 0, q0[1] - u[1]]])}"/>`; } }
  w += step(iB, path.length - 1, o.out);
  const fins = []; for (let x = -14; x <= 20; x += 5) fins.push(K.box(x, -9, 128, 1, 6, 64, { mat: "cu", tone: "lo", crease: "none" }));
  s.push(fins.join(""), c.all(c.inClip(w) + K.flow(path.map(([x, z]) => [x, 0, z]), 1.2 * i.flow)));
  s.push(K.rod([-150, 0, 26], [-138, 0, 26], 11, { mat: "brass" }));
  // thermometers
  s.push(K.rod([-100, -4, 34], [-100, -4, 62], 3, { mat: "brass" }), K.dial(-100, -4, 80, 20, i.inlet / 160));
  // spout and tray
  s.push(K.box(112, -16, 0, 32, 32, 6, { mat: "steel" }), K.shape(K.plane(125, 129, 6, 22), "warm", col(o.out)), K.rod([122, 0, 26], [132, 0, 26], 9, { mat: "brass" }), K.cyl(127, 0, 14, 6, 6, { mat: "brass" }));
  // right wall, lid, vents
  s.push(K.box(61, -47, 50, 3, 47, 158, { mat: "steel" }));
  s.push(K.rod([92, -4, 34], [92, -4, 62], 3, { mat: "brass" }), K.dial(92, -4, 80, 20, o.out / 160, { warn: 120 / 160 }));
  s.push(K.box(-64, -50, 208, 128, 50, 4, { mat: "steel", bevel: 0.8 }));
  for (const x of [-26, 26]) s.push(K.cyl(x, -26, 212, 15, 5, { mat: "pvc" }), K.cyl(x, -26, 217, 11, 34, { mat: "pvc" }));
  s.push(K.dots([[-58, -5, 212], [58, -5, 212], [-58, -45, 212], [58, -45, 212]], 0.6));
  return { svg: s.join(""), labels: [["", "cold in", [-118, 0, 18], [-14, 36]], ["", "inlet temp", [-100, 2, 100], [-30, -20]], ["out", "outlet temp", [92, 2, 100], [18, -26]], ["fire", "burner", [2, -12, 68], [6, 66]], ["rise", "heat added in coil", [-46, 0, 168], [-80, -26]], ["", "exhaust", [-26, -26, 251], [-22, -8]], ["", "air in", [26, -26, 251], [24, -8]]] };
} };

FIG.gas = { H: 430, P: cameraFor(372, 116, 196, { h: 430 }), draw(i, o, K) {
  const s = [], z = 158, y = -12, rh = 4 + GAS_SIZES[Math.round(i.size)][1] * 3.4, over = o.use > 1, x0 = [-92, -20, 55, 128];
  const on = [clampTo(i.heater, 0, 1), i.furnace, i.dryer, i.range], tank = 1 - clampTo(i.heater - 1, 0, 1), ld = [o.loads.heater, o.loads.furnace, o.loads.dryer, o.loads.range];
  s.push(K.base(372, 116));
  // meter
  s.push(K.cyl(-154, -12, 0, 8, 3), K.cyl(-154, -12, 3, 4, 86, { crease: "none", mat: "iron" }));
  s.push(K.box(-176, -32, 88, 44, 36, 46, { r: 7, steps: 6, bevel: 1, mat: "steel" }), K.shape(K.plane(-170, -138, 112, 128, 4.1), "dial-face"));
  for (const n of [0, 1, 2]) { const c = [-164 + n * 10, 120], a = o.cfh / 60 * (n + 1); s.push(K.line(K.circ(c[0], 4.2, c[1], 3.8), "mid"), K.line([[c[0], 4.3, c[1]], [c[0] + 3 * Math.sin(a), 4.3, c[1] + 3 * Math.cos(a)]], "hi")); }
  s.push(K.dots([[-170, 4, 94], [-138, 4, 94], [-170, 4, 106], [-138, 4, 106]], 0.5), K.cyl(-166, -14, 134, 4, 24, { mat: "iron" }));
  s.push(K.cyl(-142, y, 134, 6, 6, { mat: "iron" }), K.cyl(-142, y, 140, rh, z - 140 + rh, { mat: "iron", crease: "none" }));
  const drops = [];
  const drop = (n, top) => { const x = x0[n], a = on[n];
    drops.push(K.cyl(x, y, top, 3.6, z - top, { mat: "iron", crease: "none" }), K.cyl(x, y, top + 4, 6, 5, { mat: "iron" }), K.box(x - 5, y - 5, mixT(top, z, 0.55) - 4, 10, 10, 9, { mat: "brass" }),
      a > 0.5 ? K.box(x - 1.6, y + 5, mixT(top, z, 0.55) - 8, 3.2, 3, 17, { mat: "gasvalve" }) : K.box(x - 8, y + 5, mixT(top, z, 0.55) - 1.6, 16, 3, 3.2, { mat: "gasvalve" }));
    if (a > 0.05) drops.push(K.flow([[x, y + 4, z], [x, y + 4, top]], 1 + ld[n] / 40000, "gasflow")); };
  const dim = (n, body) => `<g style="opacity:${mixT(0.42, 1, on[n]).toFixed(2)}">${body}</g>`;
  const flame = (x, yy, zz, a, k = 1) => a > 0.05 ? `<g class="flame" style="opacity:${a}"><path class="flame-out" d="${K.poly([[x - 4 * k, yy, zz], [x - 4.4 * k, yy, zz + 4 * k], [x, yy, zz + 12 * k], [x + 4.4 * k, yy, zz + 4 * k], [x + 4 * k, yy, zz]])}"/><path class="flame-in" d="${K.poly([[x - 2 * k, yy, zz], [x, yy, zz + 6 * k], [x + 2 * k, yy, zz]])}"/></g>` : "";
  // water heater: a tank, or a tankless unit on a stand
  { const x = x0[0]; let t = "", u = "";
    if (tank > 0.02) t = `<g style="opacity:${tank.toFixed(2)}">` + K.cyl(x, y + 4, 0, 24, 4, { mat: "steel" }) + K.cyl(x, y + 4, 4, 22, 88, { bevel: 1, mat: "enamel" }) + lineSvg([22, 80].map((h) => sideArc(x, y + 4, 22, h, K.P, 24)).join(""), { tone: "lo" }) + K.box(x - 1, y + 24, 8, 12, 3, 11, { mat: "steel" }) + flame(x + 5, y + 27.2, 9, on[0], 0.8) + K.cyl(x + 11, y - 4, 92, 3, 10, { mat: "cu" }) + K.cyl(x - 12, y - 2, 92, 3, 10, { mat: "cu" }) + "</g>";
    if (tank < 0.98) u = `<g style="opacity:${(1 - tank).toFixed(2)}">` + K.box(x - 22, y - 8, 0, 44, 22, 4, { mat: "steel" }) + K.box(x - 16, y - 4, 4, 4, 4, 34) + K.box(x + 12, y - 4, 4, 4, 4, 34) + K.box(x - 20, y - 8, 38, 40, 22, 54, { r: 3, bevel: 1, mat: "enamel" }) + K.shape(K.plane(x - 12, x + 12, 46, 64, y + 14.1), "window") + flame(x - 6, y + 14.3, 48, on[0], 1) + flame(x + 6, y + 14.3, 48, on[0], 1) + "</g>";
    s.push(dim(0, t + u)); drop(0, 92); }
  { const x = x0[1]; let b = K.box(x - 24, y - 16, 0, 48, 42, 4, { mat: "steel" }) + K.box(x - 22, y - 14, 4, 44, 38, 96, { r: 2, bevel: 0.8, mat: "enamel" });
    for (let n = 0; n < 7; n++) b += K.shape(K.plane(x - 15, x + 15, 70 + n * 3.6, 71.8 + n * 3.6, y + 24.1), "slot");
    b += K.shape(K.plane(x - 15, x + 15, 14, 32, y + 24.1), "window") + [-9, 0, 9].map((d) => flame(x + d, y + 24.3, 16, on[1], 1.1)).join("") + K.dots([[x - 18, y + 24, 8], [x + 18, y + 24, 8], [x - 18, y + 24, 95], [x + 18, y + 24, 95]], 0.6);
    s.push(dim(1, b)); drop(1, 100); }
  { const x = x0[2]; s.push(dim(2, K.box(x - 23, y - 14, 0, 46, 40, 3, { mat: "steel" }) + K.box(x - 22, y - 14, 3, 44, 38, 58, { r: 2, bevel: 0.8, mat: "enamel" }) + K.rod([x, y + 24, 28], [x, y + 27, 28], 15, { mat: "steel" }) + K.shape(K.circ(x, y + 27.2, 28, 11), "window") + flame(x, y + 27.4, 20, on[2], 0.9) + K.line([[x - 22, y + 24.1, 50], [x + 22, y + 24.1, 50]], "lo") + K.line(K.circ(x + 14, y + 24.2, 55.5, 2.6), "hi") + K.dots([[x - 14, y + 24.2, 55.5], [x - 9, y + 24.2, 55.5]], 0.8))); drop(2, 61); }
  { const x = x0[3]; let b = K.box(x - 25, y - 14, 0, 50, 40, 3, { mat: "steel" }) + K.box(x - 24, y - 14, 3, 48, 38, 50, { r: 1, bevel: 0.6, mat: "enamel" }) + K.box(x - 24, y - 14, 53, 48, 4, 12, { mat: "enamel" });
    for (const [dx, dy] of [[-12, -1], [12, -1], [-12, 14], [12, 14]]) b += lineSvg(ring(x + dx, y + dy, 6, 53, K.P, 24) + ring(x + dx, y + dy, 3, 53, K.P, 18), { tone: "hi" }) + flame(x + dx, y + dy, 53, on[3], 0.5);
    b += K.shape(K.plane(x - 17, x + 17, 12, 32, y + 24.1), "window") + K.line([[x - 17, y + 24.3, 37], [x + 17, y + 24.3, 37]], "hi") + [-16, -8, 0, 8, 16].map((d) => K.line(K.circ(x + d, y + 24.2, 46, 2.2), "hi")).join("");
    s.push(dim(3, b)); drop(3, 53); }
  s.push(drops.join(""));
  // header, tees and cap
  s.push(K.rod([-142 - rh, y, z], [142, y, z], rh, { mat: over ? "over" : "iron" }));
  for (const x of x0) s.push(K.rod([x - 8, y, z], [x + 8, y, z], rh + 2.4, { mat: over ? "over" : "iron" }));
  s.push(K.rod([142, y, z], [150, y, z], rh + 2.4, { mat: "iron" }));
  s.push(K.flow([[-140, y + rh, z], [128, y + rh, z]], 1 + o.cfh / 60, "gasflow"));
  return { svg: s.join(""), labels: [["cfh", "gas meter", [-154, 4, 90], [-8, 40]], ["cap", "main gas line", [18, y, z + rh], [0, -18]], ["l0", tank > 0.5 ? "tank heater" : "tankless heater", [x0[0], y + 24, 8], [0, 40]], ["l1", "furnace", [x0[1], y + 24, 6], [0, 46]], ["l2", "dryer", [x0[2], y + 24, 4], [0, 40]], ["l3", "range", [x0[3], y + 24, 4], [0, 30]]] };
} };

FIG.toilet = { H: 440, P: cameraFor(270, 104, 214, { h: 440, el: 22 }), draw(i, o, K) {
  const s = [], z0 = 48, u = 10, zf = (inch) => z0 + inch * u, lv = zf(o.level), cl = zf(CL_MARK), ov = zf(i.overflow), cs = zf(Math.min(i.close, o.level));
  s.push(K.base(270, 104));
  for (const x of [-72, 58]) s.push(K.box(x, -52, 0, 14, 48, 4, { mat: "steel" }), K.box(x + 3, -46, 4, 8, 36, 34, { mat: "steel" }));
  s.push(K.cyl(24, -28, 10, 13, 8, { mat: "brass" }), K.cyl(24, -28, 18, 10, 22, { mat: "pvc", crease: "none" }), K.cyl(24, -28, 32, 16, 6, { mat: "iron" }));
  s.push(K.cyl(60, -26, 14, 3, 24, { mat: "cu" }), K.cyl(60, -26, 30, 7, 7, { mat: "pvc" }));
  s.push(K.box(-90, -64, 38, 180, 64, 10, { r: 4, steps: 5, mat: "china" }));
  s.push(K.box(-90, -64, z0, 180, 6, 130, { mat: "china" }), K.box(-90, -58, z0, 6, 58, 130, { mat: "china" }));
  // flush valve seat, flapper with its float, chain and lever
  const ot = K.half([[-14, z0], [-14, ov]], 8.5, 6.5, { y: -24, mat: "pvc" });
  const run = o.runs ? ot.inClip(K.shape(K.plane(-22, -6, z0, ov, -24), "water")) + K.flow([[-14, -24, ov], [-14, -24, z0]], 4) : "";
  s.push(K.box(-24, -36, z0, 62, 22, 3, { r: 3, mat: "pvc" }), ot.all(run));
  s.push(K.cyl(24, -28, z0 + 3, 17, 3, { mat: "pvc" }), K.cyl(24, -28, z0 + 6, 15, 3.4, { mat: "rubber", bevel: 0.6 }), K.box(-6, -31, z0 + 7, 16, 6, 2.4, { mat: "rubber" }));
  s.push(K.line([[24, -28, z0 + 10], [24, -28, 168]], "hi", { dotted: true }));
  s.push(K.cyl(24, -28, cs - 4, 7, 8, { mat: "float" }));
  // fill valve with float cup, critical level line and refill tube
  s.push(K.cyl(60, -26, z0, 8, 4, { mat: "pvc" }), K.cyl(60, -26, z0 + 4, 5, cl - z0 + 6, { mat: "pvc", crease: "none" }));
  s.push(K.cyl(60, -26, lv - 8, 14, 18, { mat: "float", bevel: 0.7 }), lineSvg(sideArc(60, -26, 14, lv + 5, K.P, 20), { tone: "lo" }));
  s.push(K.cyl(60, -26, lv + 10, 5, Math.max(0.5, cl + 6 - lv - 10), { mat: "pvc", crease: "none" }), K.cyl(60, -26, cl + 6, 11, 11, { mat: "pvc", bevel: 0.8 }));
  s.push(`<path class="critical" d="${sideArc(60, -26, 5.3, cl, K.P, 16)}"/>`);
  { const pts = fillet([[52, -24, cl + 10], [30, -24, cl + 24], [-14, -24, ov + 34], [-14, -24, ov + 5]], 9, 6); s.push(tubePieces(pts, 1.6, K.P).map((p) => tubeSvg(p, { tone: "mid" })).join("")); }
  // water: the part that leaves in a flush, and the part that stays
  s.push(K.shape(K.plane(-84, 84, z0, cs), "water stay"), K.shape(K.plane(-84, 84, cs, lv), "water"), K.shape([[-84, 0, lv], [84, 0, lv], [84, -58, lv], [-84, -58, lv]], "water top"));
  s.push(K.line([[-84, 0, cs], [84, 0, cs]], "lit", { dashed: true }));
  s.push(K.box(84, -58, z0, 6, 58, 130, { mat: "china" }));
  // handle, lever arm
  s.push(K.box(-78, -30, 166, 104, 4, 3.4, { r: 1.6, mat: "brass" }), K.rod([-80, -2, 168], [-80, 8, 168], 5, { mat: "chrome" }), K.box(-82, 6, 166, 34, 4, 5, { r: 2, mat: "chrome" }));
  // inch rule clamped to the right wall
  s.push(K.box(92, -4, z0, 11, 3, 118, { mat: "brass" }));
  let mi = "", ma = ""; for (let n = 0; n <= 22; n++) { const q = z0 + n * 5, d = K.poly([[92, -1, q], [92 + (n % 2 ? 3.5 : 6.5), -1, q]], false); if (n % 2) mi += d; else ma += d; }
  s.push(lineSvg(mi, { tone: "mid" }), lineSvg(ma, { tone: "hi" }));
  return { svg: s.join(""), labels: [["", "handle", [-80, 8, 164], [-46, 34]], ["", "overflow pipe", [-14, -24, ov - 6], [-22, -104 + i.overflow * 1.5]], ["gap", "critical level mark", [64, -21, cl], [30, -76]], ["level", "float cup", [70, -16, lv + 2], [84, -6]], ["close", "flapper float", [18, -24, cs], [-94, 6]], ["", "flush valve", [24, -18, z0 + 4], [-60, 92]]] };
} };

FIG.trap = { H: 470, P: cameraFor(330, 90, 252, { h: 470 }), draw(i, o, K) {
  const s = [], u = 15, arm = 126, ri = 10, ro = 13, weir = arm - ri, dip = weir - i.seal * u, zb = dip - ri, X = 92, fl = i.flushing;
  const at = K.bend([[-78, 204], [-78, zb], [-24, zb], [-24, arm], [X - 13, arm]], 24);
  const dur = o.broken ? 0 : i.seal - o.pull, aft = o.broken ? 0 : i.seal - o.pull / 2;
  const used = clampTo(i.used, 0, 1);
  // rest level before any flush is full; after a flush it settles at half the pull
  const rest = mixT(i.seal, aft, used);
  const zi = dip + u * mixT(rest, dur, fl) - (o.broken ? 5 * Math.max(fl, used) : 0), zo = dip + u * mixT(rest, o.broken ? 0 : i.seal, fl) - (o.broken ? 5 * Math.max(fl, used) : 0);
  s.push(K.base(330, 90));
  s.push(K.post(-78, -28, 172, { reach: 16 }), K.post(24, -28, arm - 19, { reach: 16 }), K.post(X, -30, 40, { reach: 14 }), K.post(X, -30, 196, { reach: 14 }));
  // stack: vent above, drain below
  const st = K.half([[X, 6], [X, 236]], 17, 14, { mat: "pvc" });
  const fall = fl > 0.03 ? st.inClip(`<g style="opacity:${(fl * 0.9).toFixed(2)}">` + K.shape(K.plane(X - 14, X - 14 + 4 + i.flow * 0.55, 6, 170), "water") + K.shape(K.plane(X + 10 - i.flow * 0.55, X + 14, 6, 178), "water") + "</g>") + K.flow([[X - 9, 0, 168], [X - 9, 0, 8]], 5 * fl) + K.flow([[X + 9, 0, 172], [X + 9, 0, 8]], 5.5 * fl) + K.flow([[X, 0, 234], [X, 0, 186]], 3 * fl, "air") : "";
  s.push(st.all(fall));
  s.push(K.cyl(X, 0, 0, 21, 7, { mat: "pvc" }));
  // neighbour toilet branch
  s.push(K.rod([X + 15, 0, 176], [X + 24, 0, 176], 19, { mat: "pvc" }), K.rod([X + 24, 0, 176], [X + 58, 0, 176], 15.5, { mat: "pvc" }), K.rod([X + 58, 0, 176], [X + 66, 0, 176], 19, { mat: "pvc" }));
  // vent gate slides across the opening
  { const open = i.open / 100, gx = X - 17 + 34 * open; s.push(K.cyl(X, 0, 236, 21, 5, { mat: "steel" }), K.shape([...Array(33)].map((_, n) => [X + 14 * Math.cos(n * Math.PI / 16), 14 * Math.sin(n * Math.PI / 16), 241]), "hole"), K.box(gx, -17, 241, 36, 34, 3, { r: 2, mat: "gate" }), K.cyl(gx + 31, 0, 244, 3, 6, { mat: "brass" })); }
  // trap
  const t = K.half(at, ro, ri, { mat: "pvc" });
  const wat = t.inClip(K.shape(K.plane(-100, -51, zb - 20, zi), "water") + K.shape(K.plane(-51.4, X, zb - 20, Math.min(zo, weir)), "water"))
    + (zi > dip + 8 ? K.shape(K.halfDisc(-78, zi, ri), "water top") : "") + (zo > dip + 8 ? K.shape(K.halfDisc(-24, Math.min(zo, weir), ri), "water top") : "");
  const smell = o.broken && (fl > 0.4 || used > 0.4) ? K.flow([...at].reverse().map(([x, z]) => [x, 0, z + 0]), 2.5, "smell") : "";
  s.push(t.all(wat + smell));
  // slip nuts
  s.push(K.rod([-78, 0, 178], [-78, 0, 190], ro + 4, { mat: "steel" }), K.rod([8, 0, arm], [19, 0, arm], ro + 4, { mat: "steel" }), K.rod([X - 26, 0, arm], [X - 17, 0, arm], ro + 4, { mat: "pvc" }));
  // sink
  s.push(K.box(-134, -34, 204, 112, 40, 4, { mat: "steel" }), K.box(-134, -34, 208, 112, 3, 32, { mat: "china" }), K.box(-134, -31, 208, 3, 31, 32, { mat: "china" }), K.cyl(-78, -12, 208, 9, 2, { mat: "chrome" }), K.dots([[-81, -12, 210], [-75, -12, 210], [-78, -15, 210], [-78, -9, 210]], 0.8), K.box(-25, -31, 208, 3, 31, 32, { mat: "china" }));
  // seal scale beside the trap: 1 inch per tick from the dip up to the weir
  s.push(K.box(-122, -3, dip - 6, 9, 3, weir - dip + 12, { mat: "brass" })); let tk = ""; for (let n = 0; n <= i.seal + 0.01; n += 0.5) tk += K.poly([[-122, 0, dip + n * u], [-122 + (n % 1 ? 3 : 6), 0, dip + n * u]], false);
  s.push(lineSvg(tk, { tone: "hi" }), K.line([[-113, 0, zi], [-91, 0, zi]], "lit"), K.dots([[-113, 0, zi]], 1.4, "hi"));
  return { svg: s.join(""), labels: [["", "sink", [-128, 0, 226], [-14, -30]], ["seal", "trap seal", [-117, 0, dip + 4], [-6, 64]], ["pull", "suction here", [40, 0, arm + ro], [-8, -38]], ["", "vent", [X, 17, 238], [-46, -24]], ["", "toilet branch", [X + 45, 0, 160], [2, 40]], ["", "to the sewer", [X + 17, 0, 24], [40, 6]]] };
} };

FIG.drain = { H: 400, P: cameraFor(392, 90, 208, { h: 400, el: 20 }), draw(i, o, K) {
  const s = [], u = 8, ft = 15.5, top = 158, od = DRAIN_OD[i.size], ro = od / 2 * u, ri = ro - 3, xa = -146, xs = xa + 26 + i.run * ft, za = top - ro, zb = za - o.drop * u, bot = top - i.joist * u, low = o.spare < 0;
  s.push(K.base(392, 90));
  // joist, subfloor, ceiling board behind the pipe
  s.push(K.box(-186, -42, 0, 10, 14, bot - 5, { mat: "wood" }), K.box(176, -42, 0, 10, 14, bot - 5, { mat: "wood" }));
  s.push(K.box(-186, -44, bot - 5, 372, 18, 5, { mat: low ? "over" : "board" }));
  s.push(K.box(-186, -40, bot, 372, 12, top - bot, { mat: "wood" }));
  for (const f of [0.2, 0.42, 0.61, 0.83]) s.push(K.line([[-186, -28, mixT(bot, top, f)], [186, -28, mixT(bot, top, f)]], "faint"));
  s.push(K.box(-186, -44, top, 372, 20, 6, { mat: "ply" }), K.dots([-150, -90, -30, 30, 90, 150].map((x) => [x, -34, top + 6]), 0.7));
  for (const x of [-176, 160]) s.push(K.box(x, -28, bot, 16, 2, Math.min(44, top - bot - 8), { mat: "steel", tone: "lo" }), K.dots([[x + 4, -26, bot + 10], [x + 12, -26, bot + 10], [x + 4, -26, bot + 26], [x + 12, -26, bot + 26]], 0.9));
  // stack
  const st = K.half([[xs, 4], [xs, 200]], ro + 3, ri + 3, { mat: "pvc" });
  s.push(K.cyl(xs, 0, 0, ro + 8, 5, { mat: "iron" }), st.all(K.flow([[xs + 2, 0, zb - 6], [xs + 2, 0, 6]], 5)), K.cyl(xs, 0, 5, ro + 6, 9, { mat: "steel" }), K.rod([xs + ro + 5, 0, 10], [xs + ro + 10, 0, 10], 2.4, { mat: "brass" }));
  s.push(K.cyl(xs, -ro * 0.3, 197, ro + 6, 5, { mat: "pvc" }));
  // drain
  const pth = K.bend([[xa, top + 26], [xa, za], [xs - ri, zb]], ro + 1.5), p = K.half(pth, ro, ri, { mat: "pvc", open: false }), nb = pth.length - 2;
  const w0 = [], w1 = [], srf = [];
  pth.forEach((_, n) => { if (n >= nb) { w0.push(p.p3(n, 0)); w1.unshift(p.p3(n, -ri)); srf.unshift(p.p3(n, 0, -ri)); } });
  const mid = p.inClip(K.shape([...w0, ...w1], "water") + K.shape([...w0, ...srf], "water top")) + K.flow(w0.map((q) => [q[0], 0, q[2] - ri * 0.4]), o.v * 1.6);
  s.push(p.all(mid));
  for (const dx of [-ro - 3, ro + 3]) s.push(K.cyl(xa + dx, 0, top + 28, 2.4, 1.6, { mat: "brass", steps: 12 }), K.cyl(xa + dx, 0, top + 29.6, 1.2, 7, { mat: "brass", steps: 10 }));
  s.splice(-2, 0, K.cyl(xa, 0, top + 24, ro + 8, 4, { mat: "iron" }), lineSvg(ring(xa, 0, ro + 6, top + 28, K.P), { tone: "lo" }));
  s.push("", K.dots([[xa - ro - 4, 0, top + 28], [xa + ro + 4, 0, top + 28], [xa, ro + 4, top + 28]], 0.9), lineSvg(ring(xa, 0, ri, top + 28, K.P), { tone: "hi" }));
  // pipe straps up to the joist
  for (const f of [0.3, 0.72]) { const x = mixT(xa + 26, xs - ri, f), zc = mixT(za, zb, f); if (xs - xa > 80) s.push(K.box(x - 3, 0.5, zc - ro - 2, 6, 1.4, ro * 2 + 4 + (top - zc - ro) * 0, { mat: "steel", tone: "lo" })); }
  // level string and the drop
  const ye = 5, xe = xs - ri - 4;
  s.push(K.line([[xa + 26, ye, za - ro], [xe, ye, za - ro]], "lit", { dashed: true }), K.line([[xe, ye, za - ro], [xe, ye, zb - ro]], "lit"), K.dots([[xa + 26, ye, za - ro], [xe, ye, za - ro], [xe, ye, zb - ro]], 1.8, "hi"));
  return { svg: s.join(""), labels: [["", "toilet flange", [xa, 0, top + 28], [16, -22]], ["v", "drain pipe", [mixT(xa + 26, xs, 0.45), 0, mixT(za, zb, 0.45) - ro], [-24, 72]], ["drop", "drop", [xe, ye, zb - ro], [-34, 34]], ["", "stack", [xs + ro + 3, 0, 40], [26, 20]], ["", low ? "hits ceiling" : "ceiling", [182, -26, bot - 3], [-22, 66]]] };
} };

FIG.framing = { H: 440, P: (n) => cameraFor(MEMBERS[n.member].joist ? 330 : 236, 96, 204, { h: 440 }), draw(i, o, K) {
  const m = MEMBERS[Math.round(i.member)], u = 13.5, D = m.depth * u, s = [], c = o.size * u, bad = !o.edgeOk || !o.sizeOk, yb = -11, yf = 10, od = o.pipe ? PIPES.find(([n]) => n === o.pipe)[1] * u / 2 : 0;
  const pm = o.pipe && o.pipe.includes("copper") ? "cu" : "pvc", E = o.edge * u;
  s.push(K.base(m.joist ? 330 : 236, 96));
  const endGrain = (x0, x1, z) => [0.25, 0.5, 0.75].map((g) => K.line([[x0, mixT(yb, yf, g), z], [x1, mixT(yb, yf, g), z]], "faint")).join("");
  let L;
  if (!m.joist) {
    const x0 = -D / 2, x1 = D / 2, zc = 104;
    s.push(K.box(-D / 2, -40, 0, D, 80, 20, { mat: "wood" }), K.dots([[-D / 4, 30, 20], [D / 4, 30, 20], [-D / 4, -30, 20], [D / 4, -30, 20]], 0.9));
    s.push(K.box(x0 - 7, -40, 0, 7, 62, 176, { mat: "board" }));
    if (od) s.push(K.rod([i.notch > 0.5 ? x1 - od - 0.5 : x1 - (o.near * u + c / 2), -44, zc], [i.notch > 0.5 ? x1 - od - 0.5 : x1 - (o.near * u + c / 2), yb, zc], od, { mat: pm }));
    const grain = (a, b, z, h) => [0.14, 0.31, 0.5, 0.72, 0.88].map((f) => x0 + D * f).filter((x) => x < b - 0.5).map((x) => K.line([[x, yf, z], [x, yf, z + h]], "faint")).join("");
    if (i.notch > 0.5) {
      const h = Math.max(c, 14);
      s.push(K.box(x0, yb, 20, D, 21, zc - h / 2 - 20, { mat: "wood", r: 0.6 }), grain(x0, x1, 20, zc - h / 2 - 20));
      if (D - c > 0.5) s.push(K.box(x0, yb, zc - h / 2, D - c, 21, h, { mat: bad ? "over" : "wood", r: 0.6 }), bad ? "" : grain(x0, x1 - c, zc - h / 2, h));
      if (od) s.push(K.rod([x1 - od - 0.5, yb, zc], [x1 - od - 0.5, 40, zc], od, { mat: pm }));
      s.push(K.box(x0, yb, zc + h / 2, D, 21, 190 - zc - h / 2, { mat: "wood", r: 0.6 }), grain(x0, x1, zc + h / 2, 190 - zc - h / 2));
    } else {
      const xc = x1 - (o.near * u + c / 2);
      s.push(K.box(x0, yb, 20, D, 21, 170, { mat: "wood", r: 0.6 }), grain(x0, x1, 20, 170));
      if (!o.edgeOk) { if (o.near < o.edge) s.push(K.shape(K.plane(Math.max(xc + c / 2, xc), x1, zc - c / 2, zc + c / 2, yf), "weak")); if (o.far < o.edge) s.push(K.shape(K.plane(x0, Math.min(xc - c / 2, xc), zc - c / 2, zc + c / 2, yf), "weak")); }
      s.push(K.line([[x0 + E, yf, 20], [x0 + E, yf, 190]], "lit", { dashed: true }), K.line([[x1 - E, yf, 20], [x1 - E, yf, 190]], "lit", { dashed: true }));
      const id = "fr1"; s.push(`<clipPath id="${id}"><path d="${K.poly(K.plane(x0, x1, 20, 190, yf))}"/></clipPath><g clip-path="url(#${id})">` + K.shape(K.circ(xc, yf, zc, c / 2), o.sizeOk ? "hole" : "hole badhole") + "</g>");
      if (od) s.push(o.size * u / 2 > od + 1 ? K.rod([xc, yf, zc], [xc, yf + 2.5, zc], Math.min(c / 2 + 3, od + 7), { mat: "bush" }) : "", K.rod([xc, yf - 1, zc], [xc, 40, zc], od, { mat: pm }), K.line(K.circ(xc, 40.1, zc, od * 0.86), "mid"));
    }
    s.push(endGrain(x0, x1, 190));
    for (const n of [0.25, 0.75]) s.push(K.cyl(mixT(x0, x1, n), 22, 20, 2.6, 1, { mat: "steel", steps: 14 }));
    if (o.plate) s.push(K.box(x1, yb - 2, zc - 34, 1.4, 25, 68, { mat: "plate", tone: "hi" }), K.dots([[x1 + 1.4, 0, zc - 28], [x1 + 1.4, 0, zc + 28]], 1));
    s.push(K.box(x1 + 1.6, -40, 0, 7, 28, 176, { mat: "board" }));
    const fx = x1 + 1.6;
    s.push(K.box(fx, -12, 0, 7, 34, 54, { mat: "board" }));
    for (const z of [14, 40]) s.push(K.rod([fx + 7, 5, z], [fx + 7.8, 5, z], 2.4, { mat: "steel" }));
    s.push(K.line([[fx + 1.2, 22, 0], [fx + 1.2, 22, 54]], "lo"), K.line([[fx + 5.8, 22, 0], [fx + 5.8, 22, 54]], "lo"));
    L = [["strength", "stud strength", [x0 + 4, yf, 178], [-60, -14]], ["least", "wood at the edge", i.notch > 0.5 ? [x0 + (D - c) / 2, yf, zc] : [x1 - o.near * u / 2, yf, zc + 2], [84, -66]], ["pipe", o.pipe ? o.pipe + " pipe" : "no pipe fits", od ? [i.notch > 0.5 ? x1 - od : x1 - (o.near * u + c / 2), 40, zc - od] : [x1 - (o.near * u + c / 2), yf, zc - c / 2], [-70, 60]], ["", "wallboard", [fx + 7, 10, 30], [44, 10]]];
    if (o.plate) L.push(["plate", "steel plate", [x1 + 1.4, 6, zc - 26], [70, 22]]);
  } else {
    const z0 = 34, z1 = z0 + D, xc = i.notch > 0.5 ? -92 : 0, zc = z1 - (o.near * u + c / 2);
    for (const x of [-150, 126]) s.push(K.box(x, -30, 0, 24, 58, 16, { mat: "wood" }), K.box(x, -30, 16, 24, 58, 18, { mat: "wood" }), K.dots([[x + 12, 20, 34], [x + 12, -20, 34]], 0.9));
    const h = Math.max(c, 14), pz = i.notch > 0.5 ? z1 - od - 0.5 : zc;
    if (od) s.push(K.rod([xc, -44, pz], [xc, yb, pz], od, { mat: pm }));
    const grain = (a, b, t) => [0.12, 0.3, 0.47, 0.66, 0.86].map((f) => z0 + D * f).filter((z) => z < t - 0.5).map((z) => K.line([[a, yf, z], [b, yf, z]], "faint")).join("");
    if (i.notch > 0.5) {
      s.push(K.box(-150, yb, z0, xc - h / 2 + 150, 21, D, { mat: "wood", r: 0.6 }), grain(-150, xc - h / 2, z1));
      if (D - c > 0.5) s.push(K.box(xc - h / 2, yb, z0, h, 21, D - c, { mat: bad ? "over" : "wood", r: 0.6 }), bad ? "" : grain(xc - h / 2, xc + h / 2, z1 - c));
      if (od) s.push(K.rod([xc, yb, pz], [xc, 40, pz], od, { mat: pm }));
      s.push(K.box(xc + h / 2, yb, z0, 150 - xc - h / 2, 21, D, { mat: "wood", r: 0.6 }), grain(xc + h / 2, 150, z1));
      s.push(K.line([[-50, yf, z0], [-50, yf, z1]], "lit", { dashed: true }), K.line([[50, yf, z0], [50, yf, z1]], "lit", { dashed: true }));
    } else {
      s.push(K.box(-150, yb, z0, 300, 21, D, { mat: "wood", r: 0.6 }), grain(-150, 150, z1));
      if (!o.edgeOk) { if (o.near < o.edge) s.push(K.shape(K.plane(xc - c / 2, xc + c / 2, Math.max(zc, zc + c / 2), z1, yf), "weak")); if (o.far < o.edge) s.push(K.shape(K.plane(xc - c / 2, xc + c / 2, z0, Math.min(zc, zc - c / 2), yf), "weak")); }
      s.push(K.line([[-150, yf, z0 + E], [150, yf, z0 + E]], "lit", { dashed: true }), K.line([[-150, yf, z1 - E], [150, yf, z1 - E]], "lit", { dashed: true }));
      s.push(`<clipPath id="fr2"><path d="${K.poly(K.plane(-150, 150, z0, z1, yf))}"/></clipPath><g clip-path="url(#fr2)">` + K.shape(K.circ(xc, yf, zc, c / 2), o.sizeOk ? "hole" : "hole badhole") + "</g>");
      if (od) s.push(o.size * u / 2 > od + 1 ? K.rod([xc, yf, zc], [xc, yf + 2.5, zc], Math.min(c / 2 + 3, od + 7), { mat: "bush" }) : "", K.rod([xc, yf - 1, zc], [xc, 40, zc], od, { mat: pm }), K.line(K.circ(xc, 40.1, zc, od * 0.86), "mid"));
    }
    for (const x of [-138, 138]) s.push(K.box(x - 5, yf, z0, 10, 1.4, 20, { mat: "steel" }), K.dots([[x, yf + 1.5, z0 + 6], [x, yf + 1.5, z0 + 14]], 1));
    L = [["strength", "joist strength", [-138, 0, z1], [-8, -26]], ["least", "wood at the edge", i.notch > 0.5 ? [xc, yf, z0 + (D - c) / 2] : [xc + 4, yf, z1 - Math.max(2, o.near * u / 2)], i.notch > 0.5 ? [30, 92] : [74, -70]], ["pipe", o.pipe ? o.pipe + " pipe" : "no pipe fits", od ? [xc, 40, pz - od] : [xc, yf, zc - c / 2], [-52, 56]], ["", "wall below", [138, 28, 16], [10, 40]]];
    if (i.notch > 0.5) L.push(["", "middle third: no notches", [10, yf, z1 - 8], [60, -52]]);
  }
  return { svg: s.join(""), labels: L };
} };
