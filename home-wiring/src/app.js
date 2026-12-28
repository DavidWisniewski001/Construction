// Controls, state, rendering. Numbers come from M, pictures from DRAW, words from T.
const R = (k, min, max, step, fmt) => ({ k, type: 'range', min, max, step, fmt }), S = (k, opts) => ({ k, type: 'seg', opts }), B = (k, words) => ({ k, type: 'bool', words });
const W_ = (x) => n1(x, 0) + ' W', A_ = (x) => n1(x, 1) + ' A', V_ = (x) => n1(x, 0) + ' V', FT = (x) => n1(x, 2) + ' ft', gauge = (g) => [g, '#' + g];
const word = (f) => ({ text: f });
const SPEC = {
  switch1: { v: { brk: 1, sw: 1, feed: 'switch', watts: 60 }, c: [B('sw', 'on'), S('feed', 'feed'), R('watts', 5, 300, 5, W_), B('brk', 'on')],
    r: { amps: (o) => n1(o.amps, 2) + ' A', hotSwitch: (o) => o.hotSwitch, hotLight: (o) => o.hotLight, whiteHot: word((o) => o.whiteHot ? 'Hot' : 'Neutral') }, head: 'amps' },
  threeway: { v: { brk: 1, s1: 0, s2: 1, s3: 0, four: 0 }, c: [B('s1', 'on'), { ...B('s3', 'on'), when: (v) => v.four }, B('s2', 'on'), B('four', 'four'), B('brk', 'brk')],
    r: { lit: word((o) => o.lit ? 'On' : 'Off'), leaves: word((o) => ['None', 'Black', 'Red'][o.leaves + 1]), arrives: word((o) => ['None', 'Black', 'Red'][o.arrives + 1]), places: (o) => o.places } },
  breaker: { v: { watts: 1500, awg: 12, size: 20 }, c: [R('watts', 0, 4800, 100, W_), S('awg', [14, 12, 10, 8].map(gauge)), S('size', [15, 20, 30, 40].map((a) => [a, a + ' A']))],
    r: { amps: (o) => A_(o.amps), ampacity: (o) => o.ampacity + ' A', state: word((o) => o.trips ? '!Trips' : 'Holds'), heat: (o) => n1(o.heat, 0) + '%' + (o.over ? '!' : ''), matched: word((o) => o.matched ? 'Yes' : '!No, too big') } },
  heat240: { v: { n: 3, each: 1000, blower: 1, volts: 240 }, c: [R('n', 0, 4, 1, (x) => x), R('each', 250, 1500, 50, W_), S('volts', [[240, '240 V'], [120, '120 V']]), B('blower', 'on')],
    r: { watts: (o) => W_(o.watts), amps: (o) => A_(o.amps), sized: (o) => A_(o.sized), fits: word((o) => o.trips ? '!Trips' : o.fits ? 'Fits' : '!Overloaded') } },
  shared: { v: { a: 1200, b: 600, neutral: 1, legs: 'opposite' }, c: [R('a', 100, 1800, 100, W_), R('b', 100, 1800, 100, W_), B('neutral', 'neutral'), S('legs', 'legs')],
    r: { ia: (o) => A_(o.ia), ib: (o) => A_(o.ib), n: (o) => A_(o.n) + (o.over ? '!' : ''), va: (o) => V_(o.va) + (o.va > 126.5 ? '!' : ''), vb: (o) => V_(o.vb) + (o.vb > 126.5 ? '!' : '') } },
  gfci: { v: { leak: 0, where: 'down', wiring: 'load' }, c: [R('leak', 0, 30, 1, (x) => x + ' mA'), S('where', 'where'), S('wiring', 'wiring')],
    r: { out: (o) => n1(o.out, 3) + ' A', back: (o) => n1(o.back, 3) + ' A', diff: (o) => o.diff + ' mA', state: word((o) => o.trip ? 'Tripped' : 'On'), down: word((o) => o.downOn ? 'Live' : 'Dead'), leakOn: (o) => o.leakOn + ' mA' + (o.leakOn >= 5 ? '!' : '') } },
  spacing: { v: { rule: 'room', len: 24, n: 2, shift: 0 }, c: [S('rule', 'rule'), R('len', 4, 30, 1, FT), R('n', 1, 8, 1, (x) => x), R('shift', -4, 4, 0.5, (x) => (x > 0 ? '+' : '') + n1(x) + ' ft')],
    r: { far: (o) => FT(o.far), gap: (o) => o.gap ? FT(o.gap) : 'One only', need: (o) => o.need, ok: word((o) => o.ok ? 'Passes' : '!Too far') } },
  boxfill: { v: { awg: 14, c2: 2, c3: 0, dev: 1, clamp: 0, box: 'c' }, c: [S('awg', [14, 12, 10].map(gauge)), R('c2', 1, 5, 1, (x) => x), R('c3', 0, 2, 1, (x) => x), R('dev', 0, 2, 1, (x) => x), { k: 'box', type: 'select', opts: Object.entries(BOXES).map(([k, b]) => [k, b.name]) }, B('clamp', 'clamp')],
    r: { units: (o) => o.units, max: (o) => o.max, vol: (o) => n1(o.vol, 2) + ' in³', ok: word((o) => o.ok ? 'Fits' : '!Too full'), now: (o) => n1(o.now, 2) + (o.okNow ? '' : '!') } },
  subpanel: { v: { watts: 4970, size: 30, awg: 10, bond: 0 }, c: [R('watts', 1000, 16000, 10, W_), S('size', FEEDER_SIZES.map((a) => [a, a + ' A'])), S('awg', [10, 8, 6, 4, 2].map((g) => [g, g + '/3'])), B('bond', 'bond')],
    r: { amps: (o) => A_(o.amps), least: (o) => o.least ? o.least + ' A' : 'Over 90 A', brkOk: word((o) => o.brkOk ? 'Big enough' : '!Too small'), wireOk: word((o) => o.wireOk ? 'Suits it' : '!Too thin'), stray: (o) => A_(o.stray) + (o.stray > 0 ? '!' : '') } },
  ground: { v: { fault: 1, path: 'bond', svc: 200, space: 6 }, c: [B('fault', 'fault'), S('path', 'path'), S('svc', [[60, '60 A'], [100, '100 A'], [200, '200 A']]), R('space', 1, 10, 0.5, FT)],
    r: { amps: (o) => n1(o.amps, 1) + ' A', state: word((o) => o.trips ? 'Trips' : 'Stays on'), pipe: (o) => V_(o.pipe) + (o.pipe > 50 ? '!' : ''), rods: (o) => n1(o.rods, 1) + ' Ω', bondAwg: word((o) => '#' + o.bondAwg + ' copper'), rodAwg: word((o) => '#' + o.rodAwg + ' copper'), space: word((o) => o.spaceOk ? 'Meets 6 ft' : '!Too close') } },
  generator: { v: { fridge: 1, furnace: 1, sump: 1, garage: 0, tv: 0, bulbs: 4, gen: 5000, surge: 1, start: 'one', link: 'transfer' }, c: [...['fridge', 'furnace', 'sump', 'garage', 'tv'].map((k) => ({ ...B(k, 'on'), type: 'check' })), R('bulbs', 0, 12, 1, (x) => x), R('gen', 2000, 20000, 500, W_), R('surge', 1, 2, 0.25, (x) => n1(x, 2) + ' × size'), S('start', 'start'), S('link', 'link')],
    r: { run: (o) => W_(o.run), need: (o) => W_(o.need), peak: (o) => W_(o.peak), limit: (o) => W_(o.limit), verdict: word((o) => o.sizeOk && o.startOk ? 'Carries the load' : o.sizeOk ? '!Stalls on starting' : '!Too small'), line: (o) => n1(o.line, 0) + ' V' + (o.line ? '!' : '') } },
  solar: { v: { panel: 60, sun: 4.5, n: 3, w: 5, h: 8, ah: 60 }, c: [R('panel', 20, 120, 10, W_), R('sun', 1, 7, 0.5, (x) => n1(x) + ' h'), R('n', 1, 6, 1, (x) => x), R('w', 1, 20, 1, W_), R('h', 1, 14, 1, (x) => x + ' h'), R('ah', 20, 200, 10, (x) => x + ' Ah')],
    r: { use: (o) => n1(o.use, 0) + ' Wh', make: (o) => n1(o.make, 0) + ' Wh', days: (o) => n1(o.days, 1) + ' days', autoOk: word((o) => o.autoOk ? 'Met' : '!Missed'), makeOk: word((o) => o.makeOk ? 'Yes' : '!No'), amps: (o) => n1(o.amps, 2) + ' A' } },
  short: { v: { n: 8, fault: 6, tests: [] }, c: [R('n', 4, 12, 1, (x) => x), { k: 'pick', type: 'pick' }],
    r: { state: word((o) => o.toward === null ? 'Not tested' : o.toward ? 'Shorted' : 'Clear'), range: word((o) => o.found ? 'Run ' + o.lo : `Runs ${o.lo} to ${o.hi}`), left: (o) => o.left, count: (o) => o.count, best: (o) => o.best } },
};
const IDS = Object.keys(SPEC), $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), store = { get() { try { return JSON.parse(localStorage.getItem('wiring-done')) || []; } catch { return []; } }, add(id) { try { localStorage.setItem('wiring-done', JSON.stringify([...new Set([...this.get(), id])])); } catch { /* private window */ } } };
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/,\s*[A-Zn]\w?$/, '').replace(/,\s*I × 1\.25$/, '');
const app = $('#app'); let cur = null;

function figureCard(id) {
  const s = SPEC[id], p = T.P[id], ctl = s.c.map((c) => {
    const l = p.labels[c.k], cid = `${id}-${c.k}`, pairs = typeof c.opts === 'string' ? Object.entries(p.opts[c.opts]) : c.type === 'bool' ? p.opts[c.words].map((w, i) => [i, w]) : c.opts;
    if (c.type === 'range') return `<div class="ctl"><label for="${cid}">${l}</label><output for="${cid}"></output><input type="range" id="${cid}" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.step}"></div>`;
    if (c.type === 'check') return `<label class="chk"><input type="checkbox" id="${cid}" data-k="${c.k}">${l}</label>`;
    if (c.type === 'select') return `<div class="ctl one"><label for="${cid}">${l}</label><select id="${cid}" data-k="${c.k}">${pairs.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>`;
    if (c.type === 'pick') return `<fieldset class="ctl one"><legend>${l}</legend><div class="pick"></div></fieldset><button type="button" class="plain" data-act="fresh">${p.labels.fresh}</button>`;
    return `<fieldset class="ctl one" data-f="${c.k}"><legend>${l}</legend><div class="seg">${pairs.map(([v, t]) => `<label><input type="radio" name="${cid}" id="${cid}-${v}" data-k="${c.k}" value="${v}"><span>${t}</span></label>`).join('')}</div></fieldset>`;
  }).join('');
  const tall = s.c.length > 5, reads = `<table class="reads"><thead><tr><th scope="col">${T.ui.reading}</th><th scope="col">${T.ui.now}</th><th scope="col">${T.ui.start}</th></tr></thead><tbody>${Object.keys(s.r).map((k) => `<tr data-r="${k}"><th scope="row">${p.outs[k]}</th><td></td><td></td></tr>`).join('')}</tbody></table>`;
  return `<div class="lab"><div class="left"><div class="fig"><div class="iso" id="figure"></div></div><p class="key">${T.ui.key}</p><p class="cause" aria-live="polite">${T.ui.first}</p>${tall ? reads : ''}</div><div class="right"><div class="controls">${ctl}<button type="button" class="plain" data-act="reset">${T.ui.reset}</button></div>
  ${tall ? '' : reads}</div></div>`;
}
const ask = (q, kind) => `<fieldset class="ask" data-ask="${kind}"><legend>${q.q}</legend>${q.a.map((a, i) => `<label><input type="radio" name="${kind}" value="${i}"><span>${a}</span></label>`).join('')}<div class="say" aria-live="polite"></div></fieldset>`;

function problem(id) {
  const i = IDS.indexOf(id), p = T.P[id], s = SPEC[id], prev = IDS[i - 1], next = IDS[i + 1], last = !next || T.P[next].part !== p.part, pt = T.parts[p.part];
  document.title = p.name + ' – ' + T.home.title;
  app.innerHTML = `<nav class="top" aria-label="Problems"><a href="#home">${T.ui.all}</a><span>${i + 1} ${T.ui.of} ${IDS.length}: ${pt[0]}</span>${prev ? `<a href="#${prev}">${T.ui.prev}</a>` : ''}<a href="#${next || 'home'}">${next ? T.ui.next : T.ui.finish}</a></nav>
  <header class="phead"><div class="wrap"><h1 tabindex="-1">${p.name}</h1><p class="ref">${p.ref}, ${/\D/.test(p.pages) ? T.ui.pages : T.ui.page} ${p.pages}</p></div></header>
  <main class="wrap"><section class="two intro"><div><h2>${T.ui.problem}</h2><p>${p.problem}</p></div><div><h2>${T.ui.predict}</h2>${ask(p.predict, 'predict')}</div></section>
  <section><h2>${T.ui.lab}</h2>${figureCard(id)}</section>
  <section class="two"><div><h2>${T.ui.theory}</h2><h3>${p.law}</h3><p class="eq">${p.eq}</p><p>${p.theory}</p><dl>${p.sym.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>
  <div><h2>${T.ui.work}</h2><ol class="steps"></ol><h2>${T.ui.check}</h2>${ask(p.check, 'check')}</div></section>
  ${p.note ? `<section class="note"><h2>${T.ui.differs}</h2><p>${p.note}</p></section>` : ''}
  ${last ? `<section class="recap"><h2>${T.ui.recap}</h2><p>${pt[1]}</p></section>` : ''}
  <p class="safe"><strong>${T.home.safe}</strong> ${T.home.safe2}</p><p class="onward"><a class="btn" href="#${next || 'home'}">${next ? T.ui.next + ': ' + T.P[next].name : T.ui.finish}</a></p></main>`;
  const v0 = { ...s.v, tests: s.v.tests && [] }, o0 = M[id](v0);
  cur = { id, p, s, v: { ...v0 }, v0, o: o0, o0, e: null, raf: 0 };
  $$('.ask').forEach((f) => f.addEventListener('change', () => answer(f)));
  const lab = $('.lab');
  lab.addEventListener('input', (ev) => { const t = ev.target, k = t.dataset.k; if (!k) return; const x = t.type === 'checkbox' ? +t.checked : t.type === 'radio' && isNaN(t.value) || t.tagName === 'SELECT' ? t.value : +t.value; change(k === 'n' && id === 'short' ? { n: x, fault: Math.min(cur.v.fault, x), tests: [] } : { [k]: x }); });
  lab.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.box) change({ tests: [...cur.v.tests, +b.dataset.box] });
    else if (b.dataset.act === 'fresh') change({ fault: 1 + Math.floor(Math.random() * cur.v.n), tests: [] });
    else if (b.dataset.act === 'reset') { change({ ...cur.v0, tests: cur.v0.tests && [] }); $('.cause').textContent = T.ui.kept; }
  });
  sync(); paint(true);
}
function answer(f) {
  const q = cur.p[f.dataset.ask], pick = +$('input:checked', f).value, ok = pick === q.ok, say = $('.say', f);
  $$('label', f).forEach((l, i) => { l.className = i === q.ok ? 'good' : i === pick ? 'bad' : ''; });
  say.innerHTML = `<p><strong>${ok ? T.ui.right : T.ui.wrong}</strong> ${q.why}</p>${q.set ? `<button type="button" class="plain">${T.ui.show}</button>` : ''}`;
  if (q.set) $('button', say).onclick = () => { change({ ...cur.v0, ...q.set }); $('.lab').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); };
  if (f.dataset.ask === 'check') store.add(cur.id);
}
const show = (k) => { const f = cur.s.r[k]; return String((f.text || f)(cur.o)); };
const text = (k, o) => { const f = cur.s.r[k]; return String((f.text || f)(o)); };
function change(d) {
  const before = cur.o; Object.assign(cur.v, d); cur.o = M[cur.id](cur.v);
  const moved = { up: [], down: [], set: [], same: [] };
  for (const k of Object.keys(cur.s.r)) {
    const a = text(k, before), b = text(k, cur.o), nm = strip(cur.p.outs[k]);
    if (a === b) moved.same.push(nm); else if (cur.s.r[k].text || isNaN(parseFloat(a)) || isNaN(parseFloat(b))) moved.set.push(`${nm}: ${b.replace('!', '').replace(/^\w/, (c) => c.toLowerCase())}`);
    else { const num = (t) => parseFloat(t.replace(/,/g, '')); moved[num(b) > num(a) ? 'up' : 'down'].push(nm); }
  }
  const low = (l) => l.map((x, i) => i ? x[0].toLowerCase() + x.slice(1) : x).join('; '), bits = [];
  if (moved.up.length) bits.push(`${low(moved.up)} ${T.ui.up}.`); if (moved.down.length) bits.push(`${low(moved.down)} ${T.ui.down}.`); for (const m of moved.set) bits.push(m + '.');
  if (bits.length || Object.keys(d).length) $('.cause').textContent = bits.length ? bits.join(' ') + (moved.same.length ? ` ${T.ui.unchanged}: ${low(moved.same)[0].toLowerCase() + low(moved.same).slice(1)}.` : '') : T.ui.same;
  sync(); paint();
}
function sync() {
  const { s, v, id, p } = cur;
  for (const c of s.c) {
    if (c.type === 'range') { const i = $(`#${id}-${c.k}`); i.value = v[c.k]; const t = String(c.fmt(v[c.k])); i.closest('.ctl').querySelector('output').textContent = t; i.setAttribute('aria-valuetext', t); i.style.setProperty('--f', `${100 * (v[c.k] - c.min) / (c.max - c.min)}%`); }
    else if (c.type === 'check') $(`#${id}-${c.k}`).checked = !!v[c.k];
    else if (c.type === 'select') $(`#${id}-${c.k}`).value = v[c.k];
    else if (c.type === 'pick') { const done = cur.o.found; $('.pick').innerHTML = Array.from({ length: v.n }, (_, i) => `<button type="button" data-box="${i + 1}" ${v.tests.includes(i + 1) || done ? 'disabled' : ''}>${i + 1}</button>`).join(''); }
    else { $$(`[name="${id}-${c.k}"]`).forEach((r) => { r.checked = r.value === String(v[c.k]); }); if (c.when) $(`[data-f="${c.k}"]`).hidden = !c.when(v); }
  }
  for (const k of Object.keys(s.r)) {
    const [, a, b] = $(`[data-r="${k}"]`).children, x = show(k), y = text(k, cur.o0), num = (t) => parseFloat(t.replace(/,/g, '')), bad = x.includes('!');
    const dir = s.r[k].text || x === y || isNaN(num(x)) || isNaN(num(y)) ? '' : num(x) > num(y) ? '▲ ' : '▼ ';
    a.innerHTML = (dir ? `<span class="dir" aria-label="${dir === '▲ ' ? T.ui.up : T.ui.down}">${dir}</span>` : '') + x.replace('!', ''); a.className = bad ? 'bad' : x === y ? '' : 'moved'; b.textContent = y.replace('!', '');
  }
  $('.steps').innerHTML = p.steps(v, cur.o).filter(Boolean).map((l) => `<li>${l}</li>`).join('');
}
const flat = (x) => Object.fromEntries(Object.entries(x).filter(([, y]) => typeof y === 'number' || typeof y === 'boolean').map(([k, y]) => [k, Number.isFinite(+y) ? +y : 0]));
function paint(now) { // ease the picture from the old state to the new one
  cancelAnimationFrame(cur.raf); const me = cur, to = { v: flat(me.v), o: flat(me.o) }, from = me.e || to, t0 = performance.now(), long = now || calm.matches ? 0 : 260;
  const alt = T.P[me.id].name + '. ' + Object.keys(me.s.r).map((k) => strip(me.p.outs[k]) + ' ' + show(k).replace('!', '')).join('; ');
  const tick = (t) => {
    if (cur !== me) return; const q = long ? Math.min(1, Math.max(0, (t - t0) / long)) : 1, w = 1 - (1 - q) ** 3, mix = (k) => Object.fromEntries(Object.keys(to[k]).map((n) => [n, lerp(from[k][n] ?? to[k][n], to[k][n], w)]));
    me.e = { v: mix('v'), o: mix('o') }; $('#figure').innerHTML = DRAW[me.id](me.v, me.o, me.e).html(alt.replace(/"/g, '')); if (q < 1) me.raf = requestAnimationFrame(tick);
  };
  tick(t0);
}
function home() {
  cur = null; document.title = T.home.title; const done = store.get(), first = IDS.find((k) => !done.includes(k)) || IDS[0];
  app.innerHTML = `<header class="hero"><div class="wrap"><div class="lead"><h1 tabindex="-1">${T.home.title}</h1><p>${T.home.sub}</p><a class="btn" href="#${first}">${done.length ? T.home.cont + ': ' + T.P[first].name : T.home.start}</a></div><div class="iso house">${HOUSE()}</div></div></header>
  <main class="wrap"><p class="safe"><strong>${T.home.safe}</strong> ${T.home.safe2}</p>${T.parts.map(([h], g) => `<section class="group"><h2>${h}</h2><ul>${IDS.map((k, i) => T.P[k].part === g ? `<li><a href="#${k}"><span class="no">${i + 1}</span><span class="nm">${T.P[k].name}</span><span class="ln">${T.P[k].learn}</span>${done.includes(k) ? `<span class="dn">${T.ui.done}</span>` : ''}</a></li>` : '').join('')}</ul></section>`).join('')}<p class="src">${T.home.src}</p></main>`;
}
function route(ev) { const id = location.hash.slice(1); SPEC[id] ? problem(id) : home(); if (ev) { scrollTo(0, 0); $('h1').focus({ preventScroll: true }); } }
addEventListener('hashchange', route); route();
