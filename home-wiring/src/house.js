// The house on the front page: a cutaway floor plan with its circuits run along the floor.
function HOUSE() {
  const f = new Fig([[-160, -110, -12], [160, -110, -12], [160, 112, -12], [-160, 112, -12], [-160, -98, 106], [96, -84, 62]], { az: 45, el: 34, h: 440, pad: 8 });
  const wall = (x, y, w, d, h = 46) => f.slab(x, y, w, d, 0, h, { c: 'plaster', tone: 'hi', r: 0 });
  f.add(`<path class="iso-halo" d="${K.haloOf({ x: -160, y: -110, w: 320, d: 222, r: 6 }, -12, 6, f.P)}"/>`);
  f.slab(-160, -110, 320, 222, -12, 8, { c: 'grass', r: 6 }); f.slab(-130, -84, 230, 172, -4, 4, { c: 'wood', r: 0, tone: 'hi' });
  for (let y = -76; y < 88; y += 12) f.line([[-126, y, 0], [100, y, 0]], 'faint');
  // utility pole at the back corner, behind the walls
  f.cyl(-148, -96, 2.6, -4, 104, { c: 'wood' }).slab(-160, -98, 24, 3, 88, 3, { c: 'wood' }).cyl(-143, -92, 5, 62, 18, { c: 'steel', tone: 'hi' });
  wall(-130, -84, 230, 5); wall(-130, -79, 5, 167);
  f.wire([[-140, -90, 82], [-118, -78, 60], [-112, -78, 50]], 'black', { w: 2.4 });
  for (const x of [-88, 16, 62]) { f.slab(x, -79, 30, 1.4, 20, 18, { c: 'dev', tone: 'hi', r: 0 }); f.rect(-77.5, x + 2, 22, 26, 14, 'pane'); }
  // panel and subpanel
  f.slab(-120, -79, 18, 6, 14, 28, { c: 'steel', tone: 'hi', lit: true }); f.rect(-73, -118, 17, 14, 22, 'cav'); for (let i = 0; i < 4; i++) for (const s of [0, 1]) f.slab(-117 + s * 6.5, -73, 5.4, 1, 18 + i * 5, 3.6, { c: 'blk', tone: 'mid' });
  // runs of cable, coloured as cable jackets are
  const c = (color, ...p) => f.wire([[-111, -72, 14], [-111, -68, 1], ...p.map((q) => [q[0], q[1], q[2] ?? 1])], color, { w: 3 });
  c('orange', [-111, 20], [-60, 20], [-60, 60]); c('yellow', [-104, -62], [76, -62], [76, -72], [76, -78, 24]); c('yellow', [-104, -56], [-14, -56], [-14, 10], [40, 10], [40, 44]); c('white', [-107, -50], [-50, -50], [-50, -20], [-22, -20]); c('orange', [-111, 74], [-111, 92, -3], [-60, 92, -3]);
  // kitchen, back right: counter, range, appliances
  f.slab(26, -78, 68, 20, 0, 20, { c: 'wood' }).slab(25, -79, 70, 22, 20, 2.4, { c: 'dev', tone: 'hi' }); f.slab(-2, -78, 26, 21, 0, 22, { c: 'steel', tone: 'hi' }); for (const [x, y] of [[4, -72], [17, -72], [4, -63], [17, -63]]) f.add(`<path class="slotglow" style="--a:.5" d="${K.ring(x, y, 4, 22, f.P)}"/>`); f.rect(-57, 1, 4, 20, 10, 'cav');
  for (const x of [48, 76]) { f.slab(x, -79, 7, 1.4, 27, 11, { c: 'dev', tone: 'hi' }); for (const z of [29.5, 34]) f.ring(-77.5, x + 3.5, z, 1.2, 'hole'); } f.slab(56, -72, 14, 9, 22.4, 10, { c: 'red', tone: 'hi', r: 2.5 });
  // interior walls kept low so the rooms read
  wall(-34, -79, 4, 60, 30); wall(-125, -8, 60, 4, 30); wall(-34, 6, 4, 82, 14); wall(-34, 2, 60, 4, 14); wall(50, 2, 46, 4, 14);
  // light and switches on the hall wall
  f.slab(-30, -50, 1.6, 7, 14, 12, { c: 'dev', tone: 'hi' }); f.slab(-28.4, -47.6, 2.4, 2.2, 19, 4, { c: 'dev', tone: 'hi' });
  f.cyl(2, -26, 9, 0, 1.6, { c: 'steel' }).cyl(2, -26, 1.2, 1.6, 34, { c: 'steel' }); f.glow([2, -26, 40], 30, 0.9); f.add(K.solidSvg(G.solidOf([[0, 10], [13, 5.5]], G.frameAlong([2, -26, 34], [0, 0, 1]), f.P), { tone: 'hi' }));
  // stairs with a light at each end
  for (let i = 0; i < 5; i++) f.slab(-96 + i * 11, -62, 11, 24, 0, 5 + i * 5, { c: 'wood', tone: 'hi', r: 0 });
  // bedroom: bed, baseboard heaters
  f.slab(-122, -2, 5, 40, 2, 9, { c: 'steel', tone: 'hi' }).slab(-122, 42, 5, 40, 2, 9, { c: 'steel', tone: 'hi' }); for (let i = 0; i < 8; i++) f.line([[-117, 1 + i * 5, 4], [-117, 1 + i * 5, 9]], 'mid');
  f.slab(-96, 18, 46, 30, 0, 9, { c: 'wood' }).slab(-95, 19, 44, 28, 9, 6, { c: 'dev', tone: 'hi', r: 3 }).slab(-93, 22, 10, 22, 15, 3, { c: 'plaster', tone: 'hi', r: 3 });
  // bath: tub and basin with a protected outlet
  f.slab(-26, 58, 48, 24, 0, 13, { c: 'dev', tone: 'hi', r: 7 }); f.add(`<path class="pane" d="${K.planOutline({ x: -22, y: 62, w: 40, d: 16, r: 6 }, 13, f.P)}"/>`); f.slab(-6, 12, 24, 14, 0, 18, { c: 'wood', tone: 'hi' }); f.add(`<path class="pane" d="${K.ring(6, 19, 5, 18, f.P)}"/>`);
  // garage with subpanel, box on the low wall, workbench
  wall(26, 26, 4, 62, 14); f.slab(60, 14, 34, 14, 0, 16, { c: 'wood', tone: 'hi' }).slab(76, 16, 14, 8, 16, 12, { c: 'steel', tone: 'hi', lit: true }); f.rect(24, 78, 18, 10, 8, 'cav'); f.slab(38, 40, 12, 9, 0, 9, { c: 'blue', tone: 'hi' }); f.rect(49, 40, 1.4, 8, 6, 'cav');
  // solar panel on its stand outside, ground rods, generator in front
  f.slab(112, -62, 3, 3, -4, 24, { c: 'steel' }).slab(146, -62, 3, 3, -4, 24, { c: 'steel' }); const s = (a, b) => [108 + a * 44, -66 + (1 - b) * 26, 6 + b * 22]; f.poly([s(0, 0), s(1, 0), s(1, 1), s(0, 1)], 'pv'); for (let i = 1; i < 5; i++) f.open([s(i / 5, 0), s(i / 5, 1)], 'pvl'); for (let i = 1; i < 3; i++) f.open([s(0, i / 3), s(1, i / 3)], 'pvl');
  for (const x of [118, 144]) { f.cyl(x, 30, 2, -4, 9, { c: 'copper', tone: 'hi' }); } f.wire([[96, 30, 1], [118, 30, 0], [144, 30, 0]], 'copper', { w: 2.4 });
  f.slab(-78, 94, 34, 14, -4, 14, { c: 'yel', tone: 'hi', r: 4 }); f.slab(-74, 97, 12, 8, 10, 3, { c: 'blk' }); for (let i = 0; i < 4; i++) f.line([[-72 + i * 6, 108, 0], [-72 + i * 6, 108, 7]], 'mid');
  const pins = { switch1: [4, -26, 56], threeway: [-72, -50, 42], breaker: [-111, -70, 58], heat240: [-120, 62, 28], shared: [51, -76, 50], gfci: [6, 19, 34], spacing: [-32, 50, 26], boxfill: [44, 44, 22], subpanel: [83, 20, 42], ground: [131, 30, 18], generator: [-60, 100, 28], solar: [130, -58, 42], short: [-46, -26, 14] };
  const links = Object.entries(pins).map(([k, p]) => { const [x, y] = f.at(p), i = IDS.indexOf(k) + 1; return `<a href="#${k}" aria-label="${i}. ${T.P[k].name}"><title>${T.P[k].name}</title><circle class="pin" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14"/><text class="pt" x="${x.toFixed(1)}" y="${(y + 5.6).toFixed(1)}">${i}</text></a>`; }).join('');
  return f.html(T.ui.map).replace('role="img" aria-label', 'role="group" aria-label').replace('</svg>', links + '</svg>');
}
