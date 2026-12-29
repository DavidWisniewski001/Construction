const opt = (o) => Object.keys(o);
const DEF = [
  { id: "seams", model: seamModel, fig: figSeams, book: { L: 20, H: 8, len: 16, wid: 48, lay: "stagger" },
    inp: { L: { r: [8, 24, 1], f: (v) => v + " ft" }, len: { r: [8, 16, 2], f: (v) => v + " ft", off: (i) => i.lay === "upright" }, H: { c: [8, 9], n: 1, f: (v) => v + " ft" }, wid: { c: [48, 54], n: 1, f: (v) => v + " in." }, lay: { s: 1 } },
    presets: [{}, { len: 10, lay: "stack" }, { len: 10, lay: "half" }, { L: 12, len: 12, lay: "upright" }],
    out: { nButt: (o) => o.nButt, buttFt: (o) => n1(o.buttFt) + " ft", tapFt: (o) => n1(o.tapFt) + " ft", fromCentre: (o, t) => o.fromCentre === null ? t.none : n1(o.fromCentre) + " ft", aligned: (o, t) => o.aligned ? t.yes : t.no, order: (o) => orderText(o.order), waste: (o) => n1(o.waste) + " sq ft" }, bad: { aligned: (o) => o.aligned } },
  { id: "room", model: roomModel, fig: figRoom, book: { L: 184, W: 136, span: "W", mud: "premix" },
    inp: { L: { r: [96, 192, 2], f: ftin }, W: { r: [96, 192, 2], f: ftin }, span: { c: 1 }, mud: { c: 1 } },
    presets: [{}, { L: 144, W: 144 }, { L: 146, W: 146 }],
    out: { order: (o) => orderText(o.order), area: (o) => n0(o.area) + " sq ft", surface: (o) => n0(o.surface) + " sq ft", rough: (o) => n0(o.rough) + " sq ft", screws: (o) => n0(Math.ceil(o.screws / 10) * 10), compound: (o, t, i) => t.comp(i, o) }, raw: { compound: (o) => o.area } },
  { id: "ceiling", model: ceilingModel, fig: figCeiling, book: { board: "r12", s: 24, dir: "perp", tex: "no" },
    inp: { board: { s: 1 }, s: { c: [12, 16, 24], n: 1, f: (v) => v + " in." }, dir: { c: 1 }, tex: { c: 1 } },
    presets: [{}, { tex: "yes" }, { board: "fr58" }],
    out: { ok: (o, t) => o.ok ? t.yes : t.no, limit: (o, t) => o.limit ? o.limit + " in." : t.never, sag: (o, t) => (o.run === 144 ? t.over : "") + o.sag.toFixed(2), gap: (o) => o.gap + " in.", lines: (o) => o.lines, screws: (o) => o.screws }, bad: { ok: (o) => !o.ok } },
  { id: "screws", model: screwModel, fig: figScrew, book: { t1: 0.5, t2: 0, frame: "wood", len: 1.25, cable: 1.25, plate: "no" },
    inp: { len: { r: [6, 20, 1], k: 1 / 8, f: (v) => fr(v) + " in." }, cable: { r: [4, 18, 1], k: 1 / 8, f: (v) => fr(v) + " in." }, t1: { c: [0.375, 0.5, 0.625], n: 1, f: (v) => fr(v) + " in." }, t2: { c: [0, 0.5, 0.625], n: 1, f: (v) => v ? fr(v) + " in." : T.p.screws.bare }, frame: { c: 1 }, plate: { c: 1 } },
    presets: [{}, { t2: 0.625, len: 2 }, { len: 2 }, { cable: 1 }, { frame: "steel", len: 1 }],
    out: { state: (o, t) => t.st[o.state], min: (o) => fr(o.min) + " in.", pen: (o) => fr(o.pen) + " in.", miss: (o, t) => o.shield ? t.shield : o.hit ? t.hitT : fr(o.miss) + " in.", need: (o, t) => o.needPlate ? t.yes : t.no }, bad: { state: (o) => o.state !== "ok" }, words: { miss: 1 } },
  { id: "joint", model: jointModel, fig: figJoint, book: { b: 5 / 64, r: 0, W: 18 },
    inp: { b: { r: [0, 12, 1], k: 1 / 64, f: (v) => fr(v) + " in." }, r: { r: [0, 8, 1], k: 1 / 64, f: (v) => fr(v) + " in." }, W: { r: [6, 36, 2], f: (v) => v + " in." } },
    presets: [{ W: 12 }, {}, { b: 12 / 64, r: 8 / 64, W: 8 }, { b: 6 / 64, W: 24 }, { b: 4 / 64, r: 7 / 64, W: 12 }],
    out: { state: (o, t) => t.st[o.state], crown: (o) => fr(o.crown) + " in.", gap: (o) => o.gap.toFixed(3) + " in.", hollow: (o) => o.hollow.toFixed(3) + " in.", slope: (o) => o.slope.toFixed(2) + "°", fill: (o) => n1(o.fill) + " cu in." }, bad: { state: (o) => o.state !== "ok" } },
  { id: "coats", model: coatModel, fig: figCoats, book: { kind: "drying", T: 65, h: 8, dry: 24, set: 3.5 },
    inp: { kind: { c: 1 }, T: { r: [35, 95, 1], f: (v) => v + " °F" }, h: { r: [1, 8, 1], f: (v) => v + " h" }, dry: { r: [12, 72, 6], f: (v) => v + " h" }, set: { r: [0.5, 6, 0.5], f: (v) => v + " h", off: (i) => i.kind !== "setting" } },
    presets: [{}, { kind: "setting" }, { kind: "setting", h: 2 }, { T: 50 }],
    out: { go: (o, t) => t.go[o.okay[2] ? 0 : o.okay[0] ? 1 : 2], second: (o, t) => o.okay[1] ? clock(o.starts[1]) : t.cold, third: (o, t) => o.okay[2] ? clock(o.starts[2]) : t.cold, sand: (o, t) => o.sand === null ? "—" : clock(o.sand), labour: (o) => o.labour + " h", air: (o, t, i) => t.air(i.T, o) }, bad: { go: (o) => !o.okay[2] }, raw: { second: (o) => o.starts[1], third: (o) => o.starts[2], sand: (o) => o.sand }, words: { go: 1, air: 1 } },
  { id: "finish", model: finishModel, fig: figFinish, book: { use: "flat", light: "normal", L: 54, H: 8, coats: 2, cover: 400 },
    inp: { use: { s: 1 }, light: { c: 1 }, L: { r: [8, 80, 1], f: (v) => v + " ft" }, H: { c: [8, 9, 10], n: 1, f: (v) => v + " ft" }, coats: { c: [1, 2, 3], n: 1, f: (v) => "" + v }, cover: { r: [200, 450, 10], f: (v) => v + " sq ft/gal" } },
    presets: [{}, { use: "gloss" }, { light: "harsh" }, { cover: 200 }, { use: "heavy" }],
    out: { level: (o) => o.level, joint: (o, t) => t.j[o.level], screw: (o, t) => o.screwCoats || t.none, skim: (o, t) => o.level === 5 ? t.skim : t.none, area: (o) => n0(o.area) + " sq ft", primer: (o, t) => o.painted ? t.gal(o.primer, o.primerCans) : t.notPainted, paint: (o, t) => o.painted ? t.gal(o.paint, o.cans) : t.notPainted }, raw: { screw: (o) => o.screwCoats } },
  { id: "paint", model: paintModel, fig: figPaint, book: { sheen: "flat", base: "flat", nap: 0.375, dir: "across", sec: 4, wet: 10 },
    inp: { sheen: { c: 1 }, base: { s: 1 }, nap: { c: [0.125, 0.25, 0.375, 0.5, 0.75], n: 1, f: (v) => fr(v) + " in." }, dir: { c: 1 }, sec: { r: [2, 20, 1], f: (v) => v + " ft" }, wet: { r: [5, 20, 1], f: (v) => v + " min" } },
    presets: [{}, { sheen: "gloss" }, { sheen: "gloss", base: "skim", nap: 0.25 }, { sheen: "gloss", base: "bare", nap: 0.25 }, { sec: 20 }],
    out: { verdict: (o, t) => o.ok ? t.good : o.faults.map((x) => t.f[x]).join(", "), photo: (o, t) => t.ph[o.risk], nap: (o, t) => t.n[o.napFault], coats: (o, t) => t.coat(o), time: (o) => o.time.toFixed(1) + " min", max: (o) => n1(o.maxSec) + " ft" }, bad: { verdict: (o) => !o.ok }, words: { photo: 1, nap: 1, coats: 1 } },
  { id: "spray", model: sprayModel, fig: figSpray, book: { d: 3, ov: 50, layers: 2, stop: "no" },
    inp: { d: { r: [1, 6, 0.5], f: (v) => v + " ft" }, ov: { r: [0, 70, 5], f: (v) => v + "%" }, layers: { c: [1, 2], n: 1, f: (v) => v === 1 ? "One" : "Two, crossing" }, stop: { c: 1 } },
    presets: [{}, { layers: 1 }, { d: 1 }, { ov: 5 }, { stop: "yes" }],
    out: { state: (o, t) => t.st[o.state], fan: (o) => o.fan.toFixed(1) + " ft", passes: (o) => o.passes, walk: (o) => o.walk + " ft", uneven: (o) => o.uneven.toFixed(0) + "%" }, bad: { state: (o) => o.state !== "ok" } },
  { id: "knock", model: knockModel, fig: figKnock, book: { wait: 12, h: 1 / 16, dip: 0, pull: "across" },
    inp: { wait: { r: [0, 40, 1], f: (v) => v + " min" }, h: { r: [2, 8, 1], k: 1 / 64, f: (v) => fr(v) + " in." }, dip: { r: [0, 8, 1], k: 1 / 64, f: (v) => v ? fr(v) + " in." : "flat" }, pull: { c: 1 } },
    presets: [{}, { wait: 4 }, { wait: 32 }, { dip: 6 / 64 }],
    out: { state: (o, t) => t.st[o.state], hit: (o) => n0(o.hit) + "%", knife: (o) => o.knife.toFixed(3) + " in.", reach: (o) => o.reach.toFixed(3) + " in." }, bad: { state: (o) => !o.ok } },
  { id: "old", model: oldModel, fig: figOld, book: { year: 1995, job: "paint", tool: "spray", paint: "latex", hours: 24, soak: 20 },
    inp: { year: { r: [1950, 2020, 1], f: (v) => "" + v }, job: { c: 1 }, tool: { s: 1, off: (i) => i.job === "scrape" }, paint: { c: 1, off: (i) => i.job === "scrape" }, hours: { r: [0, 48, 4], f: (v) => v + " h", off: (i) => i.job === "scrape" }, soak: { r: [0, 40, 5], f: (v) => v + " min", off: (i) => i.job !== "scrape" } },
    presets: [{}, { tool: "long" }, { tool: "long", paint: "oil" }, { job: "scrape" }, { job: "scrape", year: 1972 }],
    out: { state: (o, t) => t.st[o.state], test: (o, t) => t.t[+o.test], water: (o, t, i) => i.job === "scrape" ? t.w.good : i.paint === "oil" ? t.w.oil : i.tool === "spray" ? t.w.none : t.w.bad, next: (o, t, i) => t.nx[o.ok && i.job === "scrape" ? "scraped" : o.state] }, bad: { state: (o) => !o.ok, test: (o) => o.test } },
  { id: "curve", model: curveModel, fig: figCurve, book: { R: 32, s: 9, side: "out", wet: "dry", kind: "flex" },
    inp: { R: { r: [10, 72, 1], f: (v) => v + " in." }, s: { r: [4, 16, 1], f: (v) => v + " in." }, side: { c: 1 }, wet: { c: 1 }, kind: { c: 1 } },
    presets: [{}, { R: 15, s: 6, wet: "wet" }, { R: 18 }, { s: 16 }],
    out: { ok: (o, t) => t.v(o), lim: (o) => o.lim + " in.", studMax: (o) => o.studMax + " in.", strain: (o) => o.strain.toFixed(2) + "%", flat: (o) => o.flat.toFixed(2) + " in.", studs: (o) => o.studs, water: (o) => o.water ? o.water + " oz" : "none" }, bad: { ok: (o) => !o.ok }, raw: { ok: (o) => +o.ok } },
  { id: "sound", model: soundModel, fig: figSound, book: { wall: "plain", gap: 0, src: 75 },
    inp: { wall: { s: 1 }, gap: { r: [0, 20, 0.5], f: (v) => v + " sq in." }, src: { r: [50, 100, 5], f: (v) => v + " dB" } },
    presets: [{}, { gap: 9.5 }, { wall: "chan" }, { wall: "chan", gap: 9.5 }, { wall: "both" }],
    out: { stc: (o) => "STC " + o.stc.toFixed(0), rated: (o) => "STC " + o.rated, hear: (o, t) => t.h[o.speech], rooms: (o, t) => t.r[o.rooms], through: (o) => n0(o.through) + " dB", loud: (o) => n0(o.loud) + "%" }, words: { hear: 1, rooms: 1 } },
];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const state = {}, api = {};

function control(p, t, k) {
  const c = p.inp[k], [name, sym] = t.inp[k], id = `${p.id}-${k}`, lab = `${name}${sym ? ` <i>${sym}</i>` : ""}`;
  if (c.r) return `<div class="ctl" data-k="${k}"><label for="${id}">${lab}</label><output for="${id}"></output><input type="range" id="${id}" min="${c.r[0]}" max="${c.r[1]}" step="${c.r[2]}"></div>`;
  const vals = c.n ? c.c : opt(t[k]), text = (v) => c.n ? c.f(v) : t[k][v];
  if (c.s) return `<div class="ctl" data-k="${k}"><label for="${id}">${lab}</label><select id="${id}">${vals.map((v) => `<option value="${v}">${text(v)}</option>`).join("")}</select></div>`;
  return `<fieldset class="ctl" data-k="${k}"><legend>${lab}</legend><div class="seg">${vals.map((v) => `<label><input type="radio" name="${id}" id="${id}-${v}" value="${v}"><span>${text(v)}</span></label>`).join("")}</div></fieldset>`;
}
const quiz = (id, q, o) => `<fieldset class="quiz" data-q="${id}"><legend>${q}</legend>${o.map((x, k) => `<button type="button" data-a="${k}" aria-pressed="false">${x}</button>`).join("")}</fieldset><p class="fb" data-fb="${id}" aria-live="polite"></p>`;

function section(p, n) {
  const t = T.p[p.id], nx = DEF[n + 1];
  return `<section id="${p.id}" class="prob"><div class="in">
  <header><h2>${t.name}</h2><p class="ref">${t.ref}</p></header>
  <div class="intro"><p class="story">${t.story}</p><div class="pre">${quiz("p", t.ask, t.opts)}</div></div>
  <div class="bench"><div class="stage"><svg class="iso-svg" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${esc(t.name)}"></svg><p class="note">${t.note}</p></div>
    <div class="panel"><div class="presets" role="group" aria-label="${T.presets}">${t.presets.map((x, k) => `<button type="button" data-pre="${k}">${x}</button>`).join("")}</div>
      ${opt(p.inp).map((k) => control(p, t, k)).join("")}
      <div class="acts"><button type="button" data-act="reset">${T.reset}</button><button type="button" data-act="peek" aria-pressed="false">${T.bookSetup}</button></div></div>
    <p class="cause" aria-live="polite"></p>
    <table class="res"><thead><tr><th scope="col">${T.result}</th><th scope="col">${T.now}</th><th scope="col">${T.book}</th></tr></thead><tbody>${opt(p.out).map((k) => `<tr data-o="${k}"><th scope="row">${t.out[k]}</th><td class="n"></td><td class="b"></td></tr>`).join("")}</tbody></table></div>
  <div class="learn"><div><h3>${T.theory}</h3>${t.theory.map((x) => `<p>${x}</p>`).join("")}<p class="eq">${t.eq}</p><dl>${t.sym.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl><p class="lim">${t.lim}</p>${t.two ? `<h3 class="oth">${t.twoT || T.other}</h3><p>${t.two}</p>` : ""}</div>
    <div><h3>${T.worked}</h3><ol class="steps"></ol><h3>${T.check}</h3>${quiz("c", t.q, t.qo)}</div></div>
  <p class="recap">${t.recap}${nx ? ` <a href="#${nx.id}">${T.p[nx.id].name}</a>` : ""}</p>
  </div></section>`;
}
function wire(p) {
  const el = document.getElementById(p.id), t = T.p[p.id], svg = $("svg", el);
  const st = state[p.id] = state[p.id] || { ...p.book };
  let snap = { ...st }, last = null, peek = false, shown = { ...st }, raf = 0;
  const get = (k, i, o) => p.raw?.[k] ? p.raw[k](o) : o[k];
  const draw = (i) => { svg.innerHTML = p.fig(i, p.model(i)); };
  const animate = () => {
    cancelAnimationFrame(raf);
    const target = peek ? p.book : st, from = { ...shown }, t0 = performance.now(), nums = opt(p.inp).filter((k) => typeof target[k] === "number" && !p.inp[k].c && p.glide !== false && ["joint", "coats", "curve", "screws", "sound", "knock"].includes(p.id));
    const step = (now) => {
      const q = calm.matches ? 1 : Math.min(1, Math.max(0, (now - t0) / 240)), e = 1 - (1 - q) ** 3;
      shown = { ...target }; for (const k of nums) shown[k] = q === 1 ? target[k] : from[k] + (target[k] - from[k]) * e;
      draw(shown); if (q < 1) raf = requestAnimationFrame(step);
    };
    if (calm.matches || !nums.some((k) => from[k] !== target[k])) { shown = { ...target }; draw(shown); } else raf = requestAnimationFrame(step);
  };
  const bookOut = p.model(p.book);
  const cause = (o) => {
    if (!last) return T.nothing;
    const was = p.model(snap), t_ = t, moved = [], same = [];
    const name = (k) => t.out[k][0].toLowerCase() + t.out[k].slice(1);
    for (const k of opt(p.out)) {
      const a = p.out[k](was, t_, snap), b = p.out[k](o, t_, st);
      if (String(a) === String(b)) { same.push(name(k)); continue; }
      const x = get(k, snap, was), y = get(k, st, o);
      moved.push(typeof x === "number" && typeof y === "number" && !p.words?.[k] && x !== y && !p.bad?.[k] ? `${name(k)} ${y > x ? T.up : T.down}` : `${name(k)}: ${b}`);
    }
    let head;
    if (last === "*") head = null;
    else { const c = p.inp[last], v = st[last], w = snap[last]; if (v === w) return T.nothing; head = `<b>${t.inp[last][0]} ${c.r || c.n ? (v > w ? T.up : T.down) + ` (${c.f(w)} → ${c.f(v)})` : "→ " + t[last][v]}</b>`; }
    if (!moved.length) return head ? `${head}. ${T.noEffect}` : T.nothing;
    const m = moved.join("; ");
    return (head ? `${head}, ${T.so} ${m}.` : m[0].toUpperCase() + m.slice(1) + ".") + (same.length ? ` <span>${T.same}: ${same.join(", ")}.</span>` : "");
  };
  const paint = () => {
    const o = p.model(st);
    for (const k of opt(p.inp)) {
      const c = p.inp[k], box = $(`[data-k="${k}"]`, el);
      if (c.r) { const r = $("input", box); r.value = Math.round(st[k] / (c.k || 1) * 1000) / 1000; $("output", box).textContent = c.f(st[k]); r.setAttribute("aria-valuetext", c.f(st[k])); r.style.setProperty("--at", (r.value - c.r[0]) / (c.r[1] - c.r[0]) * 100 + "%"); }
      else if (c.s) $("select", box).value = st[k];
      else for (const r of $$("input", box)) r.checked = r.value === String(st[k]);
      if (c.off) { const off = c.off(st); $$("input,select", box).forEach((x) => { x.disabled = off; }); box.classList.toggle("off", off); }
    }
    for (const k of opt(p.out)) {
      const row = $(`[data-o="${k}"]`, el), a = String(p.out[k](o, t, st)), b = String(p.out[k](bookOut, t, p.book));
      $(".n", row).textContent = a; $(".b", row).textContent = b; row.classList.toggle("diff", a !== b); row.classList.toggle("fail", !!p.bad?.[k]?.(o));
    }
    $(".cause", el).innerHTML = cause(o);
    $(".steps", el).innerHTML = t.steps(st, o).map((x) => `<li>${x}</li>`).join("");
    svg.setAttribute("aria-label", t.name + ". " + opt(p.out).map((k) => t.out[k] + ": " + p.out[k](o, t, st)).join("; ") + ".");
    $$("[data-pre]", el).forEach((b, k) => b.setAttribute("aria-pressed", String(JSON.stringify({ ...p.book, ...p.presets[k] }) === JSON.stringify({ ...p.book, ...st }))));
    const pk = $("[data-act=peek]", el); pk.setAttribute("aria-pressed", String(peek)); pk.textContent = peek ? T.mySetup : T.bookSetup; $(".stage", el).classList.toggle("peek", peek);
    animate();
  };
  const set = (k, v) => { if (last !== k) { snap = { ...st }; last = k; } st[k] = v; peek = false; paint(); };
  el.addEventListener("input", (e) => {
    const k = e.target.closest("[data-k]")?.dataset.k; if (!k) return; const c = p.inp[k];
    set(k, c.r ? e.target.value * (c.k || 1) : c.n ? +e.target.value : e.target.value);
  });
  const jump = (v) => { snap = { ...st }; last = "*"; Object.assign(st, p.book, v); peek = false; paint(); };
  const answer = (b) => {
    const f = b.closest("[data-q]"), w = f.dataset.q, a = +b.dataset.a, ok = a === (w === "p" ? t.ans : t.qa), fb = $(`[data-fb="${w}"]`, el);
    $$("button", f).forEach((x) => { const on = x === b; x.setAttribute("aria-pressed", String(on)); x.classList.toggle("good", on && ok); x.classList.toggle("bad", on && !ok); });
    fb.innerHTML = `<b>${ok ? T.right : T.wrong}</b> ${w === "p" ? t.why : t.qw[ok ? 0 : 1]}`;
  };
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.pre) jump(p.presets[+b.dataset.pre]);
    else if (b.dataset.act === "reset") { jump({}); }
    else if (b.dataset.act === "peek") { peek = !peek; paint(); }
    else if (b.dataset.a) answer(b);
  });
  api[p.id] = { set, jump, paint };
  paint();
}
function boot(d = {}) {
  Object.assign(state, d.state || {});
  $("#lede").textContent = T.lede; $("h1").textContent = T.title;
  $("#nav").innerHTML = DEF.map((p, k) => `<a href="#${p.id}"><b>${k + 1}</b><span>${T.p[p.id].nav}</span></a>`).join("");
  $("#main").innerHTML = DEF.map(section).join("");
  $("#end").innerHTML = `<div class="in ends"><div><h2>${T.safetyT}</h2><ul>${T.safety.map((x) => `<li>${x}</li>`).join("")}</ul></div><div><h2>${T.coverT}</h2><table class="cov"><tbody>${T.cover.map((r) => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table><h3>${T.leftT}</h3><p>${T.left}</p><h3>${T.mismatchT}</h3><ul>${T.mismatch.map((x) => `<li>${x}</li>`).join("")}</ul></div></div>`;
  DEF.forEach(wire);
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
const root = document.documentElement, dark = matchMedia("(prefers-color-scheme: dark)");
const theme = () => document.body.setAttribute("data-theme", root.dataset.theme || (dark.matches ? "dark" : "light"));
theme(); dark.addEventListener("change", theme); new MutationObserver(theme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
const hot = self.claude?.hot; hot?.snapshot?.(() => ({ state }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data ?? {});
