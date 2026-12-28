// Pure models: inputs in, all outputs out. No drawing here.
const SUPPLY_ID = { 0.5: 0.569, 0.75: 0.811 };       // type M copper, inside diameter, in
const SUPPLY_WALL = { 0.5: 0.028, 0.75: 0.032 };
const FIXTURE_GPM = 4, STATIC_PSI = 60, SUPPLY_FT = 40, ARRESTER_PSI = 150;
function supply({ fixtures, size, close, arrester }) {
  const d = SUPPLY_ID[size], q = fixtures * FIXTURE_GPM;
  const v = 0.4085 * q / d ** 2;                                          // ft/s
  const loss = 4.52 * q ** 1.852 / (140 ** 1.852 * d ** 4.87) * SUPPLY_FT;  // psi, Hazen-Williams
  const a = 4720 / Math.sqrt(1 + (300000 / 17e6) * d / SUPPLY_WALL[size]);  // wave speed, ft/s
  const trip = 2 * SUPPLY_FT / a;                                         // s, down the pipe and back
  const full = 62.4 / 32.2 * a * v / 144;                                 // psi, sudden stop
  const surge = full * Math.min(1, trip / close);
  const raw = STATIC_PSI + surge;
  const peak = arrester ? Math.min(raw, ARRESTER_PSI) : raw;
  return { q, d, v, loss, a, trip, full, surge, raw, peak };
}
const EFF = 0.95, SHOWER_GPM = 2.5;
function tankless({ inlet, flow, set, btu }) {
  const riseMax = btu * 1000 * EFF / (500 * flow);
  const need = Math.max(0, set - inlet);
  const rise = Math.min(riseMax, need);
  const out = inlet + rise;
  const fire = 500 * flow * rise / EFF / 1000;      // thousand BTU/h burned
  const limit = need > 0 ? btu * 1000 * EFF / (500 * need) : Infinity;
  return { riseMax, need, rise, out, fire, limit, short: Math.max(0, set - out) };
}
const GAS_LOAD = { heater: 50000, furnace: 200000, dryer: 35000, range: 65000 };
const GAS_SIZES = [[0.5, 0.622], [0.75, 0.824], [1, 1.049], [1.25, 1.38], [1.5, 1.61]];
// Low-pressure gas equation, 0.5 in. w.c. drop, specific gravity 0.60
const gasCapacity = (id, feet) => (id * 19.17 * (0.5 / (0.6094 * feet)) ** 0.206) ** (1 / 0.381);
function gas({ heater, furnace, dryer, range, feet, size }) {
  const loads = { heater: heater <= 1 ? heater * 50000 : 50000 + (heater - 1) * 150000, furnace: furnace * GAS_LOAD.furnace, dryer: dryer * GAS_LOAD.dryer, range: range * GAS_LOAD.range };
  const btu = loads.heater + loads.furnace + loads.dryer + loads.range;
  const cfh = btu / 1000;
  const cap = gasCapacity(GAS_SIZES[size][1], feet);
  const pick = GAS_SIZES.findIndex(([, id]) => gasCapacity(id, feet) >= cfh);
  return { loads, btu, cfh, cap, use: cfh / cap, pick };
}
const TANK_AREA = 119, CL_MARK = 10, FLUSHES = 4 * 5.1 * 365;
function toilet({ fill, overflow, close }) {
  const level = Math.min(fill, overflow);
  const runs = fill > overflow;
  const drop = Math.max(0, level - close);
  const gpf = TANK_AREA * drop / 231;
  const jet = (inches) => Math.sqrt(2 * 32.2 * inches / 12);
  return { level, runs, drop, gpf, year: gpf * FLUSHES, first: jet(level), last: jet(Math.min(close, level)), gap: CL_MARK - overflow };
}
const AIR_RATIO = 8, VENT_ID = 1.5;
function trap({ seal, open, flow, flushing }) {
  const air = flow * AIR_RATIO / 448.83;                                 // ft3/s
  const area = Math.PI / 4 * (VENT_ID / 12) ** 2 * open / 100;
  const speed = air / (0.6 * area);
  const pull = 0.00238 / 2 * speed ** 2 / 5.202;                         // in. of water
  const broken = pull >= seal;
  const during = broken ? 0 : seal - pull;
  const after = broken ? 0 : seal - pull / 2;
  return { pull, broken, during, after, now: flushing ? during : after };
}
const DRAIN_ID = { 3: 3.042, 4: 3.998 }, DRAIN_OD = { 3: 3.5, 4: 4.5 };
function drain({ slope, run, size, joist }) {
  const s = slope / 12, d = DRAIN_ID[size] / 12;
  const drop = slope * run;
  const v = 1.486 / 0.010 * (d / 4) ** (2 / 3) * Math.sqrt(s);           // ft/s, half full
  const gpm = v * Math.PI / 8 * d ** 2 * 448.83;
  const room = joist - DRAIN_OD[size];
  return { drop, v, gpm, room, spare: room - drop, angle: Math.atan(s) * 180 / Math.PI };
}
const MEMBERS = [
  { depth: 3.5, joist: 0, hole: 1.4375, notch: 0.875 }, { depth: 3.5, joist: 0, hole: 2.125, notch: 1.4375 },
  { depth: 5.5, joist: 0, hole: 2.25, notch: 1.375 }, { depth: 5.5, joist: 0, hole: 3.3125, notch: 2.1875 },
  { depth: 5.5, joist: 1, hole: 1.875, notch: 0.875 }, { depth: 7.25, joist: 1, hole: 2.375, notch: 1.25 },
  { depth: 9.25, joist: 1, hole: 3.0625, notch: 1.5 }, { depth: 11.25, joist: 1, hole: 3.75, notch: 1.875 }];
const PIPES = [["½\" copper", 0.625], ["¾\" copper", 0.875], ["1¼\" drain", 1.66], ["1½\" drain", 1.9], ["2\" drain", 2.375], ["3\" drain", 3.5]];
function framing({ member, notch, cut, offset }) {
  const m = MEMBERS[member], D = m.depth, limit = notch ? m.notch : m.hole;
  const size = Math.min(cut, D);
  // wood left between the cut and the near and far faces
  const centre = Math.min(Math.max(D / 2 - offset, 0), D);
  const near = notch ? 0 : centre - size / 2, far = D - (notch ? size : centre + size / 2);
  const edge = m.joist ? 2 : 0.625;
  const a = Math.max(0, near), b = Math.max(0, far);
  const area = a + b, bar = area ? (a * a / 2 + b * (D - b / 2)) / area : D / 2;
  const I = area ? a ** 3 / 12 + a * (bar - a / 2) ** 2 + b ** 3 / 12 + b * (D - b / 2 - bar) ** 2 : 0;
  const top = a > 0 ? 0 : D - b, bottom = b > 0 ? D : a;
  const S = area ? I / Math.max(bar - top, bottom - bar) : 0;
  const least = notch ? far : Math.min(near, far);
  const pipe = PIPES.filter(([, od]) => od <= size + 1e-9).pop();
  return { D, limit, size, near, far, least, edge, strength: S / (D * D / 6) * 100, wood: area / D * 100,
    sizeOk: size <= limit + 1e-9, edgeOk: notch ? true : least >= edge - 1e-9, plate: notch ? true : least < 1.25, pipe: pipe ? pipe[0] : null };
}
