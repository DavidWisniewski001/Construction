const T = STR[LANG], U = T.ui, el = (id) => document.getElementById(id);
const fx = (v, n = 1) => (Math.abs(v) < 1e-9 ? 0 : v).toLocaleString("en-US", { minimumFractionDigits: n, maximumFractionDigits: n });
const FR = { 1: "¹⁄₁₆", 2: "⅛", 3: "³⁄₁₆", 4: "¼", 5: "⁵⁄₁₆", 6: "⅜", 7: "⁷⁄₁₆", 8: "½", 9: "⁹⁄₁₆", 10: "⅝", 11: "¹¹⁄₁₆", 12: "¾", 13: "¹³⁄₁₆", 14: "⅞", 15: "¹⁵⁄₁₆" };
const inch = (v) => { const s = v < 0 ? "−" : "", n = Math.round(Math.abs(v) * 16), w = Math.floor(n / 16), f = n % 16; return s + (w || !f ? w : "") + (f ? FR[f] : "") + "\""; };
const SIZES = ["½\"", "¾\"", "1\"", "1¼\"", "1½\""], MEMBER_NAMES = ["2×4 loadbearing stud", "2×4 non-loadbearing stud", "2×6 loadbearing stud", "2×6 non-loadbearing stud", "2×6 joist", "2×8 joist", "2×10 joist", "2×12 joist"];
// control: [key, kind, start value, ...]. range: min, max, step, format. pick: [[value, text]]
const SPEC = {
  supply: { model: supply, ctl: [["fixtures", "pick", 2, [[1, "1"], [2, "2"], [3, "3"]]], ["size", "pick", 0.75, [[0.5, "½\""], [0.75, "¾\""]]], ["close", "range", 0.1, 0.02, 1, 0.02, (v) => fx(v, 2)], ["arrester", "pick", 0, [[0, "None"], [1, "Fitted"]]]],
    out: [["q", (o) => o.q, (v) => fx(v, 0) + " gpm"], ["v", (o) => o.v, (v) => fx(v) + " ft/s", (o) => o.v > 8 && "too fast"], ["loss", (o) => o.loss, (v) => fx(v) + " psi"], ["surge", (o) => o.surge, (v) => fx(v, 0) + " psi"], ["peak", (o) => o.peak, (v) => fx(v, 0) + " psi", (o) => o.peak > 150.5 && "over 150 psi"]],
    work: (i, o) => [`Flow: ${i.fixtures} × 4 gpm = ${fx(o.q, 0)} gpm`, `Speed: 0.4085 × ${fx(o.q, 0)} / ${o.d}² = ${fx(o.v)} ft/s`, `Sudden stop: 0.0135 × ${fx(o.a, 0)} ft/s × ${fx(o.v)} ft/s = ${fx(o.full, 0)} psi`, `Wave down 40 ft and back: 2 × 40 / ${fx(o.a, 0)} = ${fx(o.trip, 3)} s`, i.close > o.trip ? `Valve takes ${fx(i.close, 2)} s, so the surge is ${fx(o.full, 0)} × ${fx(o.trip, 3)} / ${fx(i.close, 2)} = ${fx(o.surge, 0)} psi` : `Valve takes ${fx(i.close, 2)} s, faster than the wave, so the full ${fx(o.surge, 0)} psi arrives`, `Peak: 60 + ${fx(o.surge, 0)} = ${fx(o.raw, 0)} psi${i.arrester && o.raw > 150 ? ", held to 150 psi by the arrester" : ""}`],
    plot: { x: ["Flow, gpm", 0, 14, (v) => fx(v, 0)], y: ["Water speed, ft/s", 0, 18, (v) => fx(v, 0)], ser: () => [["½\" pipe", (x) => 0.4085 * x / 0.569 ** 2], ["¾\" pipe", (x) => 0.4085 * x / 0.811 ** 2]], on: (i) => (i.size === 0.5 ? 0 : 1), line: [8, "8 ft/s limit"], dot: (i, o) => [o.q, o.v] } },
  tankless: { model: tankless, ctl: [["flow", "range", 9.5, 0.5, 9.5, 0.5, (v) => fx(v)], ["inlet", "range", 70, 35, 75, 1, (v) => fx(v, 0)], ["set", "range", 120, 100, 140, 5, (v) => fx(v, 0)], ["btu", "range", 200, 100, 200, 10, (v) => fx(v * 1000, 0)]],
    out: [["rise", (o) => o.rise, (v) => fx(v, 0) + "°F"], ["out", (o) => o.out, (v) => fx(v, 0) + "°F", (o) => o.short > 0.5 ? `${fx(o.short, 0)}°F short` : o.out > 120.5 && "scald risk"], ["fire", (o) => o.fire, (v) => fx(Math.round(v) * 1000, 0) + " BTU/h", (o, i) => o.short > 0.5 && "flat out"], ["limit", (o) => o.limit, (v) => fx(v) + " gpm"]],
    work: (i, o) => [`Rise wanted: ${fx(i.set, 0)} − ${fx(i.inlet, 0)} = ${fx(o.need, 0)}°F`, `Most the burner can give: ${fx(i.btu * 1000, 0)} × 0.95 / (500 × ${fx(i.flow)}) = ${fx(o.riseMax, 0)}°F`, `The smaller of the two is what you get: ${fx(o.rise, 0)}°F`, `Outlet: ${fx(i.inlet, 0)} + ${fx(o.rise, 0)} = ${fx(o.out, 0)}°F`],
    plot: { x: ["Flow, gpm", 0.5, 9.5, (v) => fx(v, 0)], y: ["Outlet temperature, °F", 30, 150, (v) => fx(v, 0)], ser: (i) => [["outlet", (x) => tankless({ ...i, flow: x }).out]], on: () => 0, dot: (i, o) => [i.flow, o.out] } },
  gas: { model: gas, ctl: [["heater", "pick", 1, [[0, "Off"], [1, "Tank"], [2, "Tankless"]]], ["furnace", "pick", 1, [[0, "Off"], [1, "On"]]], ["dryer", "pick", 1, [[0, "Off"], [1, "On"]]], ["range", "pick", 1, [[0, "Off"], [1, "On"]]], ["feet", "range", 40, 10, 100, 5, (v) => fx(v, 0)], ["size", "pick", 3, SIZES.map((t, n) => [n, t])]],
    out: [["cfh", (o) => o.cfh, (v) => fx(v, 0) + " cu. ft./h"], ["cap", (o) => o.cap, (v) => fx(v, 0) + " cu. ft./h"], ["use", (o) => o.use * 100, (v) => fx(v, 0) + "%", (o) => o.use > 1 && "undersized"], ["pick", (o) => o.pick, (v) => v < 0 ? "larger than 1½\"" : SIZES[v]]],
    work: (i, o) => [`Total: ${["heater", "furnace", "dryer", "range"].map((k) => fx(o.loads[k], 0)).join(" + ")} = ${fx(o.btu, 0)} BTU/h`, `Gas: ${fx(o.btu, 0)} / 1,000 = ${fx(o.cfh, 0)} cu. ft. per hour`, `${SIZES[i.size]} pipe is ${GAS_SIZES[i.size][1]}\" inside. Over ${fx(i.feet, 0)} ft it carries ${fx(o.cap, 0)}`, `${fx(o.cfh, 0)} / ${fx(o.cap, 0)} = ${fx(o.use * 100, 0)}% of what the line can carry`],
    plot: { x: ["Pipe length, ft", 10, 100, (v) => fx(v, 0)], y: ["Capacity, cu. ft./h", 0, 1500, (v) => fx(v, 0)], ser: () => SIZES.slice(1).map((n, k) => [n, (x) => gasCapacity(GAS_SIZES[k + 1][1], x)]), on: (i) => i.size - 1, line: (o) => [o.cfh, "needed"], dot: (i, o) => [i.feet, o.cap] } },
  toilet: { model: toilet, ctl: [["fill", "range", 8, 5, 11, 0.1, (v) => fx(v)], ["overflow", "range", 9, 7, 10, 0.25, (v) => fx(v, 2)], ["close", "range", 4.9, 1, 6, 0.1, (v) => fx(v)]],
    out: [["level", (o) => o.level, (v) => fx(v) + " in."], ["gpf", (o) => o.gpf, (v) => fx(v, 2) + " gal"], ["runs", (o) => +o.runs, (v) => v ? "runs without stopping" : "shuts off", (o) => o.runs && "wasting water"], ["gap", (o) => o.gap, (v) => fx(v, 2) + " in.", (o) => o.gap < 1 && "needs 1 in."], ["first", (o) => o.first, (v) => fx(v) + " ft/s"], ["last", (o) => o.last, (v) => fx(v) + " ft/s"], ["year", (o) => o.year, (v) => fx(v, 0) + " gal"]],
    work: (i, o) => [o.runs ? `The float asks for ${fx(i.fill)} in., but water spills at ${fx(i.overflow, 2)} in.` : `Water stops at the float: ${fx(o.level)} in.`, `Water that leaves: ${fx(o.level)} − ${fx(Math.min(i.close, o.level))} = ${fx(o.drop)} in.`, `Flush: 119 × ${fx(o.drop)} / 231 = ${fx(o.gpf, 2)} gal`, `Year: ${fx(o.gpf, 2)} × 4 × 5.1 × 365 = ${fx(o.year, 0)} gal`],
    plot: { x: ["Height of water above the outlet, in.", 0, 11, (v) => fx(v, 0)], y: ["Speed leaving the tank, ft/s", 0, 8, (v) => fx(v, 0)], ser: () => [["speed", (x) => Math.sqrt(64.4 * x / 12)]], on: () => 0, dot: (i, o) => [o.level, o.first], dot2: (i, o) => [Math.min(i.close, o.level), o.last] } },
  trap: { model: trap, ctl: [["flushing", "pick", 0, [[0, "Quiet"], [1, "Flushing"]]], ["open", "range", 100, 5, 100, 5, (v) => fx(v, 0)], ["flow", "range", 20, 5, 30, 1, (v) => fx(v, 0)], ["seal", "range", 2, 1, 4, 0.25, (v) => fx(v, 2)]],
    out: [["pull", (o) => o.pull, (v) => fx(v, v < 10 ? 2 : 0) + " in. of water", (o) => o.broken && "beats the seal"], ["seal", (o) => o.during, (v) => fx(v, 2) + " in."], ["after", (o) => o.after, (v) => fx(v, 2) + " in."], ["state", (o) => +o.broken, (v) => v ? "gets into the room" : "kept out", (o) => o.broken && "trap open"]],
    work: (i, o) => [`Air dragged down: ${fx(i.flow, 0)} gpm × 8 = ${fx(i.flow * 8 / 448.83, 2)} cu. ft. per second`, `Vent opening: 1.77 sq. in. × ${fx(i.open, 0)}% = ${fx(1.767 * i.open / 100, 2)} sq. in.`, `Suction: ${fx(o.pull, 2)} in. of water`, o.broken ? `${fx(o.pull, 2)} is more than the ${fx(i.seal, 2)} in. seal, so air breaks through` : `During the flush: ${fx(i.seal, 2)} − ${fx(o.pull, 2)} = ${fx(o.during, 2)} in. of seal`, o.broken ? "The seal is lost until water is run into the trap" : `Afterwards: ${fx(i.seal, 2)} − ${fx(o.pull, 2)} / 2 = ${fx(o.after, 2)} in.`],
    plot: { x: ["Vent opening, %", 20, 100, (v) => fx(v, 0)], y: ["Suction, in. of water", 0, 8, (v) => fx(v, 0)], ser: (i) => [["suction", (x) => trap({ ...i, open: x }).pull]], on: () => 0, line: (o, i) => [i.seal, "seal depth"], dot: (i, o) => [i.open, o.pull] } },
  drain: { model: drain, ctl: [["slope", "range", 0.25, 0.0625, 0.5, 0.0625, (v) => inch(v).replace("\"", "")], ["run", "range", 8, 2, 16, 0.5, (v) => fx(v)], ["size", "pick", 3, [[3, "3\""], [4, "4\""]]], ["joist", "pick", 9.25, [[7.25, "2×8"], [9.25, "2×10"], [11.25, "2×12"]]]],
    out: [["drop", (o) => o.drop, (v) => inch(v)], ["v", (o) => o.v, (v) => fx(v) + " ft/s", (o) => o.v < 2 && "solids may settle"], ["gpm", (o) => o.gpm, (v) => fx(v, 0) + " gpm"], ["spare", (o) => o.spare, (v) => inch(v), (o) => o.spare < 0 && "hits the ceiling"]],
    work: (i, o) => [`Drop: ${inch(i.slope)} × ${fx(i.run)} ft = ${inch(o.drop)}`, `Room in the floor: ${inch(i.joist)} joist − ${inch(DRAIN_OD[i.size])} pipe = ${inch(o.room)}`, `Left over: ${inch(o.room)} − ${inch(o.drop)} = ${inch(o.spare)}`, `Longest run at this slope: ${inch(o.room)} / ${inch(i.slope)} = ${fx(o.room / i.slope, 0)} ft`, i.slope < 0.25 - 1e-9 ? "Below the book's minimum of ¼\" per ft" : "Meets the book's minimum of ¼\" per ft"],
    plot: { x: ["Slope, in. per ft", 0.0625, 0.5, (v) => inch(v).replace("\"", ""), [0.125, 0.25, 0.375, 0.5]], y: ["Water speed, ft/s", 0, 6, (v) => fx(v, 0)], ser: (i) => [["3\" pipe", (x) => drain({ ...i, size: 3, slope: x }).v], ["4\" pipe", (x) => drain({ ...i, size: 4, slope: x }).v]], on: (i) => (i.size === 3 ? 0 : 1), line: [2, "2 ft/s"], dot: (i, o) => [i.slope, o.v] } },
  framing: { model: framing, ctl: [["member", "select", 2, MEMBER_NAMES.map((t, n) => [n, t])], ["notch", "pick", 0, [[0, "Hole"], [1, "Notch"]]], ["cut", "range", 2.25, 0.5, 4, 0.0625, (v) => inch(v).replace("\"", "")], ["offset", "range", 0, -2, 2, 0.125, (v) => (v < 0 ? "−" : "") + inch(Math.abs(v)).replace("\"", "")]],
    out: [["limit", (o) => o.limit, (v) => inch(v), (o) => !o.sizeOk && "cut is too big"], ["least", (o) => o.least, (v) => v > 0 ? inch(v) : "none, it breaks out", (o) => !o.edgeOk && `needs ${inch(o.edge)}`], ["pipe", (o) => o.pipe ? PIPES.find(([n]) => n === o.pipe)[1] : 0, (v, o) => o.pipe || "none"], ["strength", (o) => o.strength, (v) => fx(v, 0) + "%"], ["plate", (o) => +o.plate, (v) => v ? "needed" : "not needed"]],
    work: (i, o) => [`The chart allows ${inch(o.limit)}. The cut is ${inch(o.size)}, ${fx(o.size / o.D * 100, 0)}% of the ${inch(o.D)} depth`, i.notch ? `Wood left behind the notch: ${inch(o.D)} − ${inch(o.size)} = ${inch(o.far)}` : `Wood left: ${inch(Math.max(0, o.near))} at the near edge, ${inch(Math.max(0, o.far))} at the far edge. At least ${inch(o.edge)} is needed`, i.notch ? `Strength: (${inch(o.far)} / ${inch(o.D)})² = ${fx(o.strength, 0)}%` : i.offset ? `Strength of the two strips together: ${fx(o.strength, 0)}%` : `Strength: 1 − (${inch(o.size)} / ${inch(o.D)})³ = ${fx(o.strength, 0)}%`, i.notch ? (MEMBERS[i.member].joist ? "Keep notches in the end thirds of the span. The pipe sits near the edge, so shield it" : "The pipe sits at the face of the stud, so shield it with a plate") : o.plate ? "Less than 1¼\" to the face, so a drywall screw could reach the pipe: add a plate" : "At least 1¼\" to the face, so no plate is needed"],
    plot: { x: ["Hole diameter or notch depth, in.", 0, 4, (v) => fx(v, 0)], y: ["Bending strength left, %", 0, 100, (v) => fx(v, 0)], ser: (i) => { const D = MEMBERS[i.member].depth; return [["centered hole", (x) => framing({ ...i, notch: 0, offset: 0, cut: Math.min(x, D) }).strength], ["notch", (x) => framing({ ...i, notch: 1, cut: Math.min(x, D) }).strength]]; }, on: (i) => i.notch, dot: (i, o) => [o.size, o.strength] } },
};
const ORDER = Object.keys(SPEC), still = matchMedia("(prefers-reduced-motion: reduce)");
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const sup = (t) => esc(t).replace(/\^\(?([\d./⅔]+)\)?/g, "<sup>$1</sup>").replace(/_(\w+)/g, "<sub>$1</sub>");

function control(id, [key, kind, start, a, b, step, fmt], t) {
  const cid = `${id}-${key}`, [sym, name, unit] = t.c[key], lab = `${sym ? `<i>${sup(sym)}</i> ` : ""}${esc(name)}`;
  if (kind === "range") return `<div class="ctl"><label for="${cid}">${lab}</label><output id="${cid}-v" for="${cid}"></output><input type="range" id="${cid}" data-k="${key}" min="${a}" max="${b}" step="${step}" value="${start}"></div>`;
  if (kind === "select") return `<div class="ctl"><label for="${cid}">${lab}</label><select id="${cid}" data-k="${key}">${a.map(([v, n]) => `<option value="${v}"${v === start ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></div>`;
  return `<fieldset class="ctl seg"><legend>${lab}</legend><div>${a.map(([v, n]) => `<label><input type="radio" id="${cid}-${v}" name="${cid}" data-k="${key}" value="${v}"${v === start ? " checked" : ""}><span>${esc(n)}</span></label>`).join("")}</div></fieldset>`;
}
const quiz = (id, kind, q, opts) => `<div class="quiz" data-quiz="${id}-${kind}"><h3>${kind === "p" ? U.predict : U.check}</h3><p>${esc(q)}</p><div class="opts">${opts.map(([n], k) => `<button type="button" data-n="${k}" aria-pressed="false">${esc(n)}</button>`).join("")}</div><p class="fb" role="status"></p></div>`;
const section = (id) => { const t = T.probs[id], s = SPEC[id]; return `<section class="prob" id="${id}" aria-labelledby="${id}-h">
  <div class="wrap"><header><h2 id="${id}-h">${esc(t.title)}</h2><p class="ref">${esc(t.ref)}</p></header>
  <div class="brief"><div><p class="lead">${esc(t.problem)}</p><dl><dt>${U.book}</dt><dd>${esc(t.book)}</dd><dt>${U.added}</dt><dd>${esc(t.added)}</dd></dl></div>${quiz(id, "p", t.q, t.opts)}</div>
  ${t.safe ? `<p class="safe" role="note">${esc(t.safe)}</p>` : ""}
  <div class="bench"><figure class="iso stage" id="${id}-fig"></figure>
  <div class="panel"><div class="ctls">${s.ctl.map((c) => control(id, c, t)).join("")}</div><button type="button" class="reset" data-reset="${id}">${U.reset}</button></div>
  <p class="cause" id="${id}-cause" role="status">${U.start0}</p>
  <table class="reads"><thead><tr><th scope="col"></th><th scope="col">${U.now}</th><th scope="col">${U.start}</th></tr></thead><tbody id="${id}-reads"></tbody></table></div>
  <div class="learn"><div><h3>${U.why}</h3><p class="eq">${t.eq.map(sup).join("<br>")}</p><p>${esc(t.theory)}</p><table class="sym"><tbody>${t.sym.map(([a, b, c]) => `<tr><th scope="row">${sup(a)}</th><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join("")}</tbody></table></div>
  <div><h3>${U.work}</h3><ol class="steps" id="${id}-work"></ol><div class="plot"><svg id="${id}-plot" role="img"></svg></div></div>
  <div>${quiz(id, "c", t.check, t.ca)}<h3>${U.limit}</h3><p>${esc(t.limit)}</p>${t.bug ? `<p class="bug">${esc(t.bug)}</p>` : ""}</div></div>
  ${t.table ? `<div class="audit"><h3>${esc(t.table.title)}</h3><p>${esc(t.table.intro)}</p><table><thead><tr>${t.table.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${[[5, 3.5, 11000], [5, 1.6, 25300], [3.5, 1.6, 14100], [5, 1.28, 27700], [3.5, 1.28, 16500], [5, 1, 29000], [3.5, 1, 18600]].map(([a, b, k]) => { const w = (a - b) * FLUSHES, off = Math.abs(w - k) > 500; return `<tr${off ? ' class="off"' : ""}><th scope="row">${a.toFixed(1)} to ${b === 1.28 ? b : b.toFixed(1)} gal</th><td>${fx(k, 0)}</td><td>${fx(w, 0)}</td></tr>`; }).join("")}</tbody></table><p>${esc(t.table.note)}</p></div>` : ""}
  ${t.next ? `<p class="next">${esc(t.next)} <a href="#${ORDER[ORDER.indexOf(id) + 1]}">${esc(T.probs[ORDER[ORDER.indexOf(id) + 1]].nav)}</a></p>` : ""}</div></section>`; };
el("problems").innerHTML = ORDER.map(section).join("");
el("recap").innerHTML = `<div class="wrap"><h2>${esc(T.recap.title)}</h2><ul>${T.recap.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p>${esc(T.recap.foot)}</p></div>`;

// Part of the drawing plane each figure shows: x, y, width, height
const VIEW = { supply: [48, 62, 546, 334], tankless: [76, 26, 488, 436], gas: [38, 60, 566, 366], toilet: [88, 32, 470, 402], trap: [74, 20, 492, 442], drain: [46, 18, 560, 376], framing: [56, 20, 526, 410] };
const dir0 = (st, k) => (k ? st.dir[k] : "");
const STATE = {}, moving = new Set();
function draw(id) {
  const st = STATE[id], P = typeof FIG[id].P === "function" ? FIG[id].P(st.now) : FIG[id].P, K = kitFor(P, id), o = SPEC[id].model({ ...st.ease, ...FIXED(id, st) });
  const { svg, labels } = FIG[id].draw(st.ease, o, K), [vx, vy, vw, vh] = VIEW[id], u = vw / (st.width || vw), size = 13 * u;
  const txt = labels.map(([k, name, p, d]) => { const [x, y] = iso(p, P), f = Math.min(1.25, Math.max(1, u * 0.72)), w = (name.length + (dir0(st, k) ? 2.6 : 0)) * size * 0.55 + 8, tx = clampTo(x + d[0] * f, vx + w / 2, vx + vw - w / 2), ty = clampTo(y + d[1] * f, vy + size, vy + vh - 6), dir = k ? st.dir[k] : "";
    const bx = clampTo(x, tx - w / 2 + 6, tx + w / 2 - 6);
    return `<g class="tag" data-dir="${dir || ""}"><path d="M${x.toFixed(1)} ${y.toFixed(1)}L${bx.toFixed(1)} ${(ty > y ? ty - size * 0.95 : ty + size * 0.3).toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2 * Math.sqrt(u)).toFixed(1)}"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="${size.toFixed(1)}" text-anchor="middle">${esc(name)}${dir === "up" ? " ▲" : dir === "down" ? " ▼" : ""}</text></g>`; }).join("");
  st.svg.innerHTML = svg + txt; st.flows = [...st.svg.querySelectorAll(".flow")];
}
// Choices that cannot be halfway keep their true value in the drawing
const HARD = { supply: ["size"], gas: ["size"], drain: ["size", "joist"], framing: ["member", "notch"], trap: [], toilet: [], tankless: [] };
const FIXED = (id, st) => { const f = {}; for (const k of HARD[id]) { f[k] = st.now[k]; st.ease[k] = st.now[k]; } return f; };
const label = (id, key) => T.probs[id].o[key];
function refresh(id, key) {
  const st = STATE[id], s = SPEC[id], t = T.probs[id], o = s.model(st.now), o0 = s.model(st.start);
  for (const [k, kind, , , , , fmt] of s.ctl) if (kind === "range") { const unit = t.c[k][2], txt = fmt(st.now[k]) + (unit ? (unit[0] === "°" || unit === "%" ? unit : " " + unit) : ""); el(`${id}-${k}-v`).textContent = txt; el(`${id}-${k}`).setAttribute("aria-valuetext", txt); }
  const hole = id === "framing" && el("framing-offset"); if (hole) { hole.disabled = !!st.now.notch; }
  st.dir = {};
  if (key) {
    if (st.key !== key) { st.key = key; st.from = st.prev; }
    const b = s.model(st.from), up = [], down = [], same = [];
    for (const [k, get, fmt] of s.out) { const v1 = get(o), v0 = get(b); if (fmt(v1, o) === fmt(v0, b)) same.push(label(id, k)); else { st.dir[k] = v1 > v0 ? "up" : "down"; (v1 > v0 ? up : down).push(label(id, k)); } }
    if (id === "gas") for (const [n, k] of [["l0", "heater"], ["l1", "furnace"], ["l2", "dryer"], ["l3", "range"]]) if (o.loads[k] !== b.loads[k]) st.dir[n] = o.loads[k] > b.loads[k] ? "up" : "down";
    if (id === "toilet" && st.now.close !== st.from.close) st.dir.close = st.now.close > st.from.close ? "up" : "down";
    const c = s.ctl.find(([k]) => k === key), nm = t.c[key][1], show = (v) => c[1] === "range" ? el(`${id}-${key}-v`).textContent : c[3].find(([x]) => x === v)[1];
    const list = (a) => a.map((x) => x[0].toLowerCase() + x.slice(1)).join(", ");
    const parts = [up.length && `${U.up}: ${list(up)}`, down.length && `${U.down}: ${list(down)}`].filter(Boolean).join("; ");
    el(`${id}-cause`).textContent = `${nm}: ${show(st.now[key])}. ` + (parts ? `${parts[0].toUpperCase() + parts.slice(1)}.` : "No reading changes.") + (same.length && parts ? ` ${U.same} ${list(same)}.` : "");
  } else el(`${id}-cause`).textContent = U.start0;
  el(`${id}-reads`).innerHTML = s.out.map(([k, get, fmt, warn]) => { const w = warn && warn(o, st.now), d = st.dir[k]; return `<tr${w ? ' class="warn"' : ""}><th scope="row">${esc(label(id, k))}</th><td><b>${esc(fmt(get(o), o))}</b>${d ? `<span class="dir" aria-label="${d === "up" ? U.up : U.down}">${d === "up" ? "▲" : "▼"}</span>` : ""}${w ? `<em>${esc(w)}</em>` : ""}</td><td>${esc(fmt(get(o0), o0))}</td></tr>`; }).join("");
  el(`${id}-work`).innerHTML = s.work(st.now, o).map((x) => `<li>${esc(x)}</li>`).join("");
  chart(id, o); st.prev = { ...st.now };
}
function chart(id, o) {
  const st = STATE[id], p = SPEC[id].plot, svg = el(`${id}-plot`), W = svg.clientWidth || 340, H = 220, L = 42, Tp = 30, B = 40, [xn, x0, x1, xf, xt] = p.x, [yn, y0, y1, yf] = p.y;
  const ser = p.ser(st.now), R = ser.length > 1 ? Math.max(...ser.map(([n]) => n.length)) * 6.6 + 12 : 14;
  const X = (v) => L + (v - x0) / (x1 - x0) * (W - L - R), Y = (v) => H - B - (clampTo(v, y0, y1) - y0) / (y1 - y0) * (H - B - Tp), on = p.on(st.now);
  const nice = (a, b, n) => { const r = (b - a) / n, e = 10 ** Math.floor(Math.log10(r)), q = [1, 2, 5, 10].map((m) => m * e).find((m) => m >= r) || r, out = []; for (let v = Math.ceil(a / q) * q; v <= b + 1e-9; v += q) out.push(v); return out; };
  let g = nice(y0, y1, 4).map((v) => `<path class="grid" d="M${L} ${Y(v)}H${W - R}"/><text x="${L - 7}" y="${Y(v) + 4}" text-anchor="end">${yf(v)}</text>`).join("") + (xt || nice(x0, x1, 5)).map((v) => `<text x="${X(v)}" y="${H - B + 17}" text-anchor="middle">${xf(v)}</text>`).join("");
  const ln = typeof p.line === "function" ? p.line(o, st.now) : p.line; if (ln && ln[0] <= y1) g += `<path class="lim" d="M${L} ${Y(ln[0])}H${W - R}"/><text class="limt" x="${L + 5}" y="${Y(ln[0]) - 5}">${esc(ln[1])}</text>`;
  ser.forEach(([n, f], k) => { const pts = []; let last = null; for (let m = 0; m <= 80; m++) { const x = x0 + (x1 - x0) * m / 80, y = f(x); if (y <= y1 && y >= y0) { pts.push(`${X(x).toFixed(1)} ${Y(y).toFixed(1)}`); last = [X(x), Y(y)]; } }
    g += `<path class="ser${k === on ? " on" : ""}" d="M${pts.join("L")}"/>`; if (ser.length > 1 && last) { const ty = last[1] + 4 + (id === "gas" ? [-6, -1, -4, 5][ser.length - 1 - k] : 0); g += `<text class="sert${k === on ? " on" : ""}" x="${last[0] + 6}" y="${Math.max(Tp + 4, ty)}">${esc(n)}</text>`; } });
  for (const f of [p.dot2, p.dot]) if (f) { const [a, b] = f(st.now, o); if (a >= x0 - 1e-9 && a <= x1 + 1e-9) g += `<circle class="dot" cx="${X(a)}" cy="${Y(b)}" r="5.5"/>`; }
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("aria-label", `${yn} against ${xn}`);
  svg.innerHTML = g + `<text class="ax" x="${L - 34}" y="13">${esc(yn)}</text><text class="ax" x="${W - R}" y="${H - 4}" text-anchor="end">${esc(xn)}</text>`;
}
for (const id of ORDER) {
  const start = Object.fromEntries(SPEC[id].ctl.map((c) => [c[0], c[2]]));
  const fig = el(`${id}-fig`), svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), H = FIG[id].H;
  svg.setAttribute("viewBox", VIEW[id].join(" ")); svg.setAttribute("class", "iso-svg"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", T.probs[id].title); fig.append(svg);
  STATE[id] = { start, now: { ...start }, prev: { ...start }, from: { ...start }, ease: { ...start, used: 0 }, used: 0, dir: {}, key: null, svg, h: H, width: 0, flows: [], seen: false };
}
function change(id, key, v) { const st = STATE[id]; st.now[key] = v; if (id === "trap") { if (key === "flushing" && v) st.used = 1; else if (key !== "flushing") st.used = st.now.flushing ? 1 : 0; } refresh(id, key); moving.add(id); wake(); }
document.addEventListener("input", (e) => { const k = e.target.dataset?.k; if (k) change(e.target.closest(".prob").id, k, +e.target.value); });
function reset(id) { const st = STATE[id]; st.now = { ...st.start }; st.used = 0; st.key = null; st.from = { ...st.start }; for (const [k, v] of Object.entries(st.start)) { const n = el(`${id}-${k}`); if (n) n.value = v; else el(`${id}-${k}-${v}`).checked = true; } st.prev = { ...st.start }; refresh(id); moving.add(id); wake(); }
document.addEventListener("click", (e) => {
  const r = e.target.closest("[data-reset]"); if (r) return reset(r.dataset.reset);
  const b = e.target.closest(".opts button"); if (!b) return;
  const q = b.closest(".quiz"), [id, kind] = q.dataset.quiz.split("-"), t = T.probs[id], a = (kind === "p" ? t.opts : t.ca)[+b.dataset.n];
  for (const x of q.querySelectorAll("button")) { x.setAttribute("aria-pressed", x === b); x.dataset.ok = x === b ? (a[2] ? "yes" : "no") : ""; }
  const fb = q.querySelector(".fb"); fb.innerHTML = `<b>${a[2] ? U.right : U.wrong}</b> ${esc(a[1])}`; fb.dataset.ok = a[2] ? "yes" : "no";
});
let raf = 0, last = 0, phase = 0;
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016; last = now; phase += dt;
  for (const id of [...moving]) { const st = STATE[id]; let live = false; const goal = { ...st.now, used: st.used };
    for (const k in goal) { const d = goal[k] - st.ease[k], span = Math.max(0.02, Math.abs(st.start[k] || 1)); if (Math.abs(d) < span * 0.004 || still.matches) st.ease[k] = goal[k]; else { st.ease[k] += d * (1 - Math.exp(-dt / 0.13)); live = true; } }
    draw(id); if (!live) moving.delete(id); }
  let run = moving.size > 0;
  if (!still.matches) for (const id of ORDER) if (STATE[id].seen) { run = true; for (const f of STATE[id].flows) f.style.strokeDashoffset = (-(phase * f.dataset.v * 6) % 20).toFixed(1); }
  raf = run && !document.hidden ? requestAnimationFrame(tick) : 0;
}
const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
const viewWatch = new IntersectionObserver((es) => { for (const e of es) STATE[e.target.id.slice(0, -4)].seen = e.isIntersecting; wake(); }, { rootMargin: "80px" });
const sizeWatch = new ResizeObserver((es) => { for (const e of es) { const id = e.target.closest(".prob").id, st = STATE[id]; if (e.target.matches("figure")) { const w = st.svg.clientWidth; if (Math.abs(w - st.width) > 1) { st.width = w; moving.add(id); wake(); } } else chart(id, SPEC[id].model(st.now)); } });
const themeOf = () => { const t = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); document.querySelectorAll(".iso").forEach((n) => { n.dataset.theme = t; }); };
new MutationObserver(themeOf).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); matchMedia("(prefers-color-scheme: dark)").addEventListener("change", themeOf);
themeOf();
for (const id of ORDER) { refresh(id); const f = el(`${id}-fig`); STATE[id].width = STATE[id].svg.clientWidth; draw(id); viewWatch.observe(f); sizeWatch.observe(f); sizeWatch.observe(el(`${id}-plot`).parentElement); }
// Keep the learner's settings when the page reloads for a new version
const hot = window.claude?.hot;
hot?.snapshot?.(() => Object.fromEntries(ORDER.map((id) => [id, STATE[id].now])));
const restore = (d) => { for (const id of ORDER) for (const [k, v] of Object.entries(d?.[id] || {})) if (k in STATE[id].now && Number.isFinite(v) && v !== STATE[id].now[k]) { const n = el(`${id}-${k}`), r = el(`${id}-${k}-${v}`); if (n) n.value = v; else if (r) r.checked = true; else continue; change(id, k, v); } };
if (hot?.ready) hot.ready(restore);
