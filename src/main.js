import { turnClock, createSim, step, spawn, restAt, useDoor, climbAt, freshSave, maxHp, wear, stir, WEAPONS } from './sim.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { OUTFITS, RENAMED, loadHeroes, HW, HH, HOX, HOY } from './hero.js';
import { G, MAP, LAND, LAMPS, NPC, FOLK, HINTS, SOLIDS, WORLD_W, ARENA } from './level.js';
import { MAPS } from './maps.js';
import { mapOf, nodeAt, nodeName, nodeRegion, PLAN, CITY, planOf, spanOf, roomOf, waysOf, LINKS, ROOMS, regionOf } from './rooms.js';
import { NEIGHBOURS, FINDS, NOTES } from './quests.js';
import { TALES, KNOWN, SIGHTS, KEEPS, FINALE, LAST, F, Z } from './tales.js';
import { isDay, hour, DUSK } from './clock.js';
import { loadEnemies } from './enemies.js';
import { nameOf } from './cast.js';
import { crewIn, hiddenIn, crewTalk, title, rahma, rule, reveal, lastDoor, later, released, goals, journal, clues, epilogue, allSettled, ENDINGS } from './story.js';
import { SHOPS, ITEMS, count, minds, tidy, traderAt } from './shop.js';
import { createCounter } from './counter.js';
import { loadQuarter, hasFace, drawPortrait, pics } from './quarter.js';

const $ = (id) => document.getElementById(id), KEY = 'casa-unseen-v1', body = document.body;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cfg = { master: 0.8, music: 0.7, sfx: 0.8, mute: false, window: 'standard', assist: false, calm: reduced, contrast: matchMedia('(prefers-contrast: more)').matches };
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: play on without saving */ } };
const known = (v, like) => Object.fromEntries(Object.entries(like).map(([k, d]) => [k, v && typeof v[k] === typeof d && Array.isArray(v[k]) === Array.isArray(d) ? v[k] : d]));
Object.assign(cfg, known(load(KEY + ':cfg'), cfg));

const old = load(KEY);
let trial = false, save = old ? known(old, freshSave()) : null, sim, R, mode = 'load', stack = [], look = null, fade = 1, fadeTo = 0, sit = true, near = null;
if (old?.bossDead && !save.beaten.includes('casa')) save.beaten.push('casa'); // saves from before the night line
if (save) { save.outfits = [...new Set(save.outfits.map((k) => RENAMED[k] || k))]; save.outfit = RENAMED[save.outfit] || save.outfit; if (!OUTFITS[save.outfit]) save.outfit = 'alim'; }
// the bar in the lane came later: nobody who had already passed that way should find it shut
const mend = (v) => { if ((v.lit.includes('trench') || v.beaten.includes('casa')) && !v.flags.includes('bar')) v.flags.push('bar'); }; if (save) mend(save);
if (save) { if (!('purse' in old)) save.purse += 60 * save.beaten.length; tidy(save); } // whoever shut doors before there were coins is paid for them
const audio = createAudio(cfg);
const newSim = (sv) => { sim = createSim(sv, { window: cfg.window, assist: cfg.assist }); };
const counter = createCounter({ sim: () => sim, audio, persist: () => persist(), outfit: (k) => OUTFITS[k].name });
const persist = () => { if (save && !trial) store(KEY, save); };

// ---- input: every device writes to the same held set; presses are edges ----
const held = {}, src = { key: new Set(), pad: new Set(), touch: new Set() }; let edges = {}, device = matchMedia('(pointer: coarse)').matches ? 'touch' : 'key';
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down', ArrowUp: 'up', KeyE: 'up', Space: 'jump', KeyW: 'jump', KeyJ: 'atk', KeyX: 'atk', KeyK: 'parry', KeyC: 'parry', KeyL: 'dodge', ShiftLeft: 'dodge', ShiftRight: 'dodge', KeyQ: 'item', KeyF: 'cast' };
const GLYPH = { key: { move: '← →', jump: 'Space', strike: 'J', parry: 'K', dodge: 'L', down: '↓', up: '↑' }, pad: { move: 'Stick', jump: 'A', strike: 'X', parry: 'Y', dodge: 'B', down: 'Down', up: 'Up' }, touch: { move: '← →', jump: 'Jump', strike: 'Strike', parry: 'Parry', dodge: 'Dodge', down: '↓', up: 'the prompt' } };
const words = (t) => t.replace(/\{(\w+)\}/g, (_, k) => GLYPH[device][k]);
const refresh = (dev) => { for (const k of ['left', 'right', 'up', 'down', 'jump', 'atk', 'parry', 'dodge', 'item', 'cast']) { const on = src.key.has(k) || src.pad.has(k) || src.touch.has(k); if (on && !held[k]) edges[k] = 1; held[k] = on; } if (dev && dev !== device) { device = dev; layout(); } };
const release = () => { for (const k in src) src[k].clear(); refresh(); edges = {}; document.querySelectorAll('#touch .on').forEach((b) => b.classList.remove('on')); };

const codes = new Set();
addEventListener('keydown', (e) => {
  audio.unlock();
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = KEYS[e.code], play = mode === 'play';
  if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) escape(); return; }
  if (e.code === 'KeyM' && (play || top() === 'map')) { if (play) { openMenu('pause'); openMenu('map'); } else back(); return; }
  if (e.code === 'KeyT' && play) { if (!e.repeat) turnDay(); return; }
  if (e.code === 'KeyB' && (play || top() === 'bag')) { if (play) { openMenu('pause'); openMenu('bag'); } else back(); return; }
  if (e.code === 'KeyN' && (play || top() === 'journal')) { if (play) { openMenu('pause'); openMenu('journal'); } else back(); return; }
  if (play) { if (k) { e.preventDefault(); if (!e.repeat) { codes.add(e.code); src.key.add(k); refresh('key'); } } return; }
  if (asking()) { if (e.code.startsWith('Arrow')) { e.preventDefault(); askMove(e.code === 'ArrowUp' || e.code === 'ArrowLeft' ? -1 : 1); } else if (!e.repeat && ['Space', 'Enter', 'KeyJ', 'KeyX'].includes(e.code)) { e.preventDefault(); askTake(); } return; }
  if (mode === 'talk' || mode === 'intro') { if (!e.repeat && ['Space', 'Enter', 'KeyJ', 'KeyX'].includes(e.code) && document.activeElement !== $('skip')) { e.preventDefault(); advance(); } return; }
  const tag = document.activeElement?.tagName;
  if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { if (tag !== 'SELECT' && tag !== 'INPUT' || tag === 'INPUT') { e.preventDefault(); focusMove(e.code === 'ArrowDown' ? 1 : -1); } }
  else if ((e.code === 'ArrowLeft' || e.code === 'ArrowRight') && tag === 'BUTTON') { e.preventDefault(); focusMove(e.code === 'ArrowRight' ? 1 : -1); }
});
addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (!k) return; codes.delete(e.code); if (![...codes].some((c) => KEYS[c] === k)) src.key.delete(k); refresh(); });
const lost = () => { release(); codes.clear(); if (mode === 'play') openMenu('pause'); audio.hold(true); };
addEventListener('blur', lost);
document.addEventListener('visibilitychange', () => { if (document.hidden) lost(); else audio.hold(mode === 'load' || (mode === 'menu' && !!sim && stack[0] !== 'title')); });
addEventListener('focus', () => audio.hold(mode === 'menu' && stack[0] !== 'title'));

let padPrev = {};
function pollPad() {
  const p = [...(navigator.getGamepads?.() || [])].find((q) => q?.connected && q.mapping === 'standard') || null; if (!p) { if (src.pad.size) { src.pad.clear(); refresh(); } return; }
  const b = (i) => p.buttons[i]?.pressed, [ax, ay] = p.axes, now = { left: b(14) || ax < -0.4, right: b(15) || ax > 0.4, up: b(12) || ay < -0.6, down: b(13) || ay > 0.6, jump: b(0), atk: b(2), parry: b(3) || b(5), dodge: b(1), item: b(4), cast: b(6), start: b(9), map: b(8) };
  const hit = (k) => now[k] && !padPrev[k];
  if (Object.values(now).some(Boolean)) audio.unlock();
  if (mode === 'play') { src.pad = new Set(Object.keys(now).filter((k) => now[k])); refresh(Object.values(now).some(Boolean) ? 'pad' : null); if (hit('start')) openMenu('pause'); else if (hit('map')) { openMenu('pause'); openMenu('map'); } }
  else {
    if (src.pad.size) { src.pad.clear(); refresh(); }
    if (asking()) { if (hit('down') || hit('right')) askMove(1); if (hit('up') || hit('left')) askMove(-1); if (hit('jump') || hit('atk')) askTake(); }
    else if (mode === 'talk' || mode === 'intro') { if (hit('jump') || hit('atk')) advance(); else if (hit('start') && mode === 'intro') endIntro(); }
    else { if (hit('down') || hit('right')) focusMove(1); if (hit('up') || hit('left')) focusMove(-1); if (hit('jump')) document.activeElement?.click?.(); if (hit('dodge') || hit('start')) escape(); }
  }
  padPrev = now;
}

// touch: a finger may slide between buttons without lifting
const fingers = new Map(), touch = $('touch');
const under = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#touch [data-k]')?.dataset.k;
const syncTouch = () => { src.touch = new Set([...fingers.values()].filter(Boolean)); refresh(); touch.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('on', src.touch.has(b.dataset.k))); };
touch.addEventListener('pointerdown', (e) => { e.preventDefault(); audio.unlock(); fingers.set(e.pointerId, under(e)); syncTouch(); });
addEventListener('pointermove', (e) => { if (fingers.has(e.pointerId)) { const k = under(e); if (k !== fingers.get(e.pointerId)) { fingers.set(e.pointerId, k); syncTouch(); } } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { if (fingers.delete(e.pointerId)) syncTouch(); });
addEventListener('pointerdown', (e) => { audio.unlock(); const d = e.pointerType === 'mouse' ? 'key' : 'touch'; if (d !== device && !(d === 'key' && device === 'pad')) { device = d; layout(); } }, true);
addEventListener('contextmenu', (e) => e.preventDefault());

// ---- screens ----
const PANELS = ['title', 'pause', 'map', 'journal', 'bag', 'shop', 'outfit', 'controls', 'settings', 'rest', 'end'], top = () => stack.at(-1);
const items = () => [...$(top())?.querySelectorAll('button:not(:disabled), input, select') || []].filter((b) => b.offsetParent);
const focusMove = (d) => { if (top() === 'journal') return $('journal').scrollBy(0, d * 90); const a = items(); if (!a.length) return; const i = a.indexOf(document.activeElement); a[i < 0 ? 0 : (i + d + a.length) % a.length].focus(); audio.play('tick'); };
function show() {
  for (const p of PANELS) $(p).hidden = p !== top();
  const menu = stack.length > 0; body.classList.toggle('busy', menu || mode !== 'play'); $('city').hidden = stack[0] !== 'title'; $('b-pause').hidden = $('b-day').hidden = $('kit').hidden = mode !== 'play'; layout();
  if (menu) { toastT = 0; $('toast').classList.remove('on'); $(top()).scrollTop = 0; items()[0]?.focus({ preventScroll: true }); } else document.activeElement?.blur?.();
}
function openMenu(name) {
  release(); codes.clear(); if (mode === 'play') audio.hold(true); mode = 'menu'; stack.push(name);
  if (name === 'map') buildMap(); if (name === 'journal') buildJournal(); if (name === 'outfit') buildFits(); if (name === 'bag') counter.drawBag(); if (name === 'shop') counter.drawShop(); show(); if (name === 'map') $('plan').querySelector('.here')?.scrollIntoView({ block: 'nearest' });
}
function back() { if (stack.length > 1) { stack.pop(); if (top() === 'rest') drawRest(); show(); } else if (top() !== 'title') resume(); }
const escape = () => { if (mode === 'play') openMenu('pause'); else if (mode === 'menu') back(); };
function resume() { stack = []; mode = 'play'; sit = false; audio.hold(false); show(); persist(); }
function toTitle() { persist(); stack = []; look = [1610, 172]; sit = true; newSim({ ...structuredClone(save || freshSave()), lamp: 'gatestop' }); sim.boss = null; sim.save.outfit = (save || pending).outfit; sim.foes = []; sim.p.x = 1712; sim.p.y = 222; R.load(); R.clear(); fade = 1; fadeTo = 0; $('b-continue').hidden = !save?.intro; $('b-new').textContent = 'New game'; mode = 'menu'; stack = ['title']; audio.hold(false); R.cam.set = false; show(); }
const pending = { outfit: save?.outfit || 'alim' };

const GO = {
  resume, back, day() { resume(); turnDay(); }, title: toTitle, map: () => openMenu('map'), journal: () => openMenu('journal'), bag: () => openMenu('bag'), outfit: () => openMenu('outfit'), controls: () => openMenu('controls'), settings: () => openMenu('settings'),
  continue() { newSim(save); enter(); },
  new() {
    // starting over erases a real save, so it takes a second press
    if (save?.intro && $('b-new').textContent === 'New game') { $('b-new').textContent = 'Erase progress and start again'; return; }
    save = { ...freshSave(), outfit: ['alim', 'medersa'].includes(pending.outfit) ? pending.outfit : 'alim' }; newSim(save); R.clear(); stack = []; intro();
  },
  lamp() { spawn(sim); R.load(); R.clear(); R.cam.set = false; fade = 1; resume(); },
};
document.addEventListener('click', (e) => { const g = e.target.closest?.('[data-go]')?.dataset.go; if (g) { audio.play('choose'); GO[g](); } });
// Painting a new place takes a moment, so it happens behind a black screen with a line of text.
function enter(then = resume) {
  R.clear(); look = null; R.cam.set = false; fade = 1; if (R.art.id === LAND.id) { R.load(); return then(); }
  stack = []; mode = 'load'; show(); $('loading').textContent = 'On the way to ' + TALES[LAND.id].name + '…'; $('loading').hidden = false;
  setTimeout(() => { R.load(); $('loading').hidden = true; last = performance.now(); then(); }, 60);
}
function ride(l) {
  const from = MAP.id, en = sim.p.en; if (!save.lit.includes(l.id)) save.lit.push(l.id); save.lamp = l.id; spawn(sim); sim.p.en = en; audio.play('charged');
  const T = TALES[MAP.id] || MAP, first = MAP.id !== from && T.arrive && !save.met.includes(MAP.id);
  enter(() => { if (!first) { resume(); if (MAP.id !== from) toast(T.name); return; } save.met.push(MAP.id); say(T.arrive, () => { look = null; resume(); toast(T.name); }); });
}
$('b-pause').addEventListener('click', () => openMenu('pause'));
function turnDay() { if (mode !== 'play') return; if (!turnClock(sim)) return toast('Not until this fight is over'); audio.play('charged', { g: 0.5 }); persist(); }
$('b-day').addEventListener('click', () => { turnDay(); $('b-day').blur(); });

for (const k in cfg) { const el = $('s-' + k), chk = el.type === 'checkbox'; if (chk) el.checked = cfg[k]; else el.value = cfg[k]; el.addEventListener('input', () => { cfg[k] = chk ? el.checked : el.type === 'range' ? +el.value : el.value; store(KEY + ':cfg', cfg); audio.apply(); if (sim) { sim.opts.window = cfg.window; sim.opts.assist = cfg.assist; } if (k === 'sfx' || k === 'master') audio.play('parry', { g: 0.6 }); }); }

const HOW = { guerab: 'Behind the veil by the Old Medina Gate', gnawa: 'Earned from the Doorkeeper' };
function buildFits() {
  const owned = save?.outfits || ['alim', 'medersa'], cur = (save || pending).outfit; $('fits').replaceChildren();
  for (const k in OUTFITS) {
    const b = document.createElement('button'), c = document.createElement('canvas'), has = owned.includes(k), n = document.createElement('span'), s = document.createElement('small'), u = document.createElement('small');
    c.width = 56; c.height = 70; c.getContext('2d').drawImage(R.hero(k).idle[0].img, -(HOX - 24), -(HOY - 64)); n.textContent = OUTFITS[k].name; u.textContent = `${WEAPONS[k].name}. ${WEAPONS[k].use}`; s.textContent = has ? (k === cur ? 'Wearing' : 'Wear') : HOW[k];
    b.append(c, n, u, s); b.disabled = !has; b.setAttribute('aria-pressed', k === cur); b.dataset.fit = k;
    b.addEventListener('click', () => { pending.outfit = k; wear(sim, k); if (save) save.outfit = k; persist(); audio.play('choose'); buildFits(); $('fits').querySelector(`[data-fit=${k}]`).focus(); }); $('fits').append(b);
  }
}
// where each region lies on the painted map
const STOP = { casa: [53, 137], rabat: [125, 102], tangier: [172, 20], chaouen: [207, 66], fes: [245, 140], atlas: [156, 178], desert: [326, 212] };
function buildMap() {
  const aim = goals(has, save), c = $('mapart'), g = c.getContext('2d'), open = save.beaten.includes('casa'); g.drawImage(pics.morocco, 0, 0);
  // red where you are, gold where the door is shut again, pale where the line runs, dark where it does not
  for (const m of MAPS) { const done = save.beaten.includes(m.id); for (const [r, col] of [[7, '#11102c'], [5.5, '#f3e3bf'], [4, m === LAND ? '#cf5f4a' : done ? '#e2a53a' : open ? '#3d9f98' : '#4b4676']]) { g.fillStyle = col; g.beginPath(); g.arc(...STOP[m.id], r, 0, 7); g.fill(); } }
  for (const [, k] of aim) if (STOP[k]) { g.strokeStyle = '#ffe08a'; g.lineWidth = 2; g.beginPath(); g.arc(...STOP[k], 10, 0, 7); g.stroke(); }
  $('goal').textContent = aim[0][0]; buildPlan(aim.map((q) => q[1]));
  const at = LAMPS.find((l) => Math.abs(l.x - sim.p.x) < 60 && sim.p.y > G - 5 && sim.save.lit.includes(l.id)), box = $('rides'); box.replaceChildren();
  $('districts').replaceChildren(...MAPS.map((m) => { const li = document.createElement('li'), n = document.createElement('b'), t = document.createElement('span'), done = save.beaten.includes(m.id); n.textContent = TALES[m.id].name; t.textContent = [m === LAND ? 'You are here' : '', done ? 'Door closed' : m === LAND || open ? 'Door open' : 'The line is not running'].filter(Boolean).join('. '); li.classList.toggle('open', m === LAND || open); li.append(n, t); return li; }));
  $('morocco').hidden = !open;
  const stops = ROOMS.filter((m) => regionOf(m) === LAND).flatMap((m) => m.lamps).filter((l) => l.stop), go = at?.stop && !sim.locked ? [...stops.filter((l) => l !== at && save.lit.includes(l.id)).map((l) => [l, l.name]), ...(open ? MAPS.filter((m) => m !== LAND).map((m) => [m.lamps[0], TALES[m.id].name]) : [])] : [];
  for (const [l, t] of go) { const r = document.createElement('button'); r.textContent = 'Ride to ' + t; r.addEventListener('click', () => ride(l)); box.append(r); }
  if (!go.length) { const p = document.createElement('p'); p.textContent = stops.filter((l) => save.lit.includes(l.id)).length < 2 && !open ? 'Light the lamp at a second tram stop to ride between them.' : 'Stand at a lit tram stop to ride.'; box.append(p); }
}
// Each region as a graph of rooms: the ones you have walked, the ways between them, and what still bars each way.
// Choosing a place opens its floor plan below, drawn from the same surfaces the game is walked on.
let view = null, pick = null, aims = [];
const NS = 'http://www.w3.org/2000/svg', shape = (tag, o) => { const e = document.createElementNS(NS, tag); for (const k in o) e.setAttribute(k, o[k]); return e; }, tag = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t) e.textContent = t; return e; };
const seen = (k) => save.rooms.includes(k), hereNode = () => nodeAt(MAP, sim.p.x);
function buildPlan(aim, plan = planOf(hereNode())) {
  aims = aim; view = plan; const here = hereNode(), old = plan === PLAN && LAND.id === 'casa', sketch = old && has('sketch'), secret = (k) => k === 'sixth' && !seen(k), edge = (k) => LINKS.some(([a, b]) => (a === k && seen(b)) || (b === k && seen(a))), known = (k) => k in plan && nodeRegion(k) === LAND.id && !secret(k) && (seen(k) || sketch || edge(k));
  const svg = shape('svg', { viewBox: '0 0 5 4', preserveAspectRatio: 'none', 'aria-hidden': 'true' }), mid = ([x, y, w]) => [x + w / 2, y + 0.5];
  for (const [a, b, bar] of LINKS) if (known(a) && known(b) && (seen(a) || seen(b) || sketch)) { const [x1, y1] = mid(plan[a]), [x2, y2] = mid(plan[b]), l = shape('line', { x1, y1, x2, y2 }); if (bar && !has(bar) && !save.broken.includes(bar)) l.setAttribute('class', 'shut'); svg.append(l); }
  pick = known(here) ? here : Object.keys(plan).find((k) => known(k) && seen(k));
  const boxes = Object.keys(plan).filter(known).map((k) => {
    const d = tag('button', [seen(k) ? 'seen' : '', k === here ? 'here' : '', aim.includes(k) ? 'goal' : ''].join(' ').trim()), [x, y, w] = plan[k], [x0, x1] = spanOf(k) || [0, 1e4], stop = seen(k) && roomOf(k).lamps.find((l) => l.stop && l.x >= x0 && l.x < x1);
    d.style.gridArea = `${y + 1} / ${x + 1} / auto / span ${w}`; d.append(tag('span', '', seen(k) ? nodeName(k) : sketch ? nodeName(k) + ' ?' : '?')); if (stop) d.append(tag('small', save.lit.includes(stop.id) ? 'lit' : '', 'Tram')); if (k === here) d.setAttribute('aria-current', 'location'); if (!seen(k)) d.setAttribute('aria-label', (sketch ? nodeName(k) + ', ' : '') + 'not walked yet');
    d.dataset.node = k; d.addEventListener('click', () => { audio.play('tick'); pick = k; drawPlace(); }); return d;
  });
  $('plan').replaceChildren(svg, ...boxes);
  $('views').hidden = LAND.id !== 'casa'; $('views').replaceChildren(...[[PLAN, 'Old Medina'], [CITY, 'The whole city']].map(([p, t]) => { const b = tag('button', '', t); b.setAttribute('aria-pressed', p === plan); b.addEventListener('click', () => { audio.play('tick'); buildPlan(aims, p); $('views').children[p === PLAN ? 0 : 1].focus({ preventScroll: true }); }); return b; }));
  $('notes').replaceChildren(...NOTES(has).map((t) => tag('li', '', t))); drawPlace();
}
function drawPlace() {
  for (const b of $('plan').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.node === pick);
  const box = $('place'); if (!pick) return box.replaceChildren(); const been = seen(pick), here = pick === hereNode(), name = been ? nodeName(pick) : 'Not walked yet';
  if (!been) { const from = LINKS.filter(([a, b]) => (a === pick && seen(b)) || (b === pick && seen(a))).map(([a, b]) => (a === pick ? b : a)); return box.replaceChildren(tag('h3', '', name), tag('p', '', from.length ? 'The way in is from ' + from.map(nodeName).join(' or ') + '.' : 'Idder drew it, but you have not found the way yet.')); }
  const m = roomOf(pick), [x0, x1] = spanOf(pick) || [0, m.w], ways = waysOf(pick, save), inside = (x) => x >= x0 && x <= x1, top = Math.min(300, ...m.ledges.filter((l) => l.x < x1 && l.x + l.w > x0).map((l) => l.y)) - 56, w = x1 - x0, h = G + 14 - top;
  const fig = tag('div', 'floor'), svg = shape('svg', { viewBox: `${x0} ${top} ${w} ${h}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }), put = (e, x, y) => { e.style.left = (x - x0) / w * 100 + '%'; e.style.top = (y - top) / h * 100 + '%'; fig.append(e); };
  fig.style.aspectRatio = `${w} / ${Math.max(h, w * 0.2)}`; svg.append(shape('line', { class: 'ground', x1: x0, y1: G, x2: x1, y2: G }));
  for (const l of m.ledges) svg.append(shape('line', { x1: l.x, y1: l.y, x2: l.x + l.w, y2: l.y }));
  for (const c of m.climbs) svg.append(shape('line', { class: c.need && !has(c.need) ? 'shut' : c.k === 'stairs' ? 'stairs' : 'rungs', x1: c.x, y1: c.y, x2: c.x1 ?? c.x, y2: c.y1 }));
  fig.append(svg); for (const l of m.lamps) if (inside(l.x)) put(tag('i', 'lamp' + (save.lit.includes(l.id) ? ' lit' : '')), l.x, G);
  ways.forEach((q, i) => put(tag('b', q.shut ? 'shut' : '', String(i + 1)), q.x, q.y)); if (here) put(tag('i', 'me'), sim.p.x, sim.p.y);
  const ol = tag('ol'); for (const q of ways) { const li = tag('li', q.shut ? 'shut' : ''), up = q.y < G - 4 && q.to ? ', from the upper level' : ''; li.append(tag('span', '', q.to ? (seen(q.to) ? nodeName(q.to) : 'Somewhere new') + up : 'A climb')); if (q.shut) li.append(tag('small', '', q.shut)); ol.append(li); }
  box.replaceChildren(tag('h3', '', name + (here ? ': you are here' : '')), fig, ol);
}
const list = (id, a) => $(id).replaceChildren(...a.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
function buildJournal() {
  const men = journal(has, save.beaten), known = clues(has), notes = NOTES(has);
  list('goals', goals(has, save).map((q) => q[0])); list('clues', known); list('promises', notes); $('j-crew').hidden = !men.length; $('j-clues').hidden = !known.length; $('j-notes').hidden = !notes.length;
  $('crew').replaceChildren(...men.map(([name, double, man]) => { const d = document.createElement('div'), dt = document.createElement('dt'); dt.textContent = name; d.append(dt, ...[double, man].map((t) => { const dd = document.createElement('dd'); dd.textContent = t; return dd; })); return d; }));
}
const drawRest = () => { $('lampname').textContent = LAMPS.find((l) => l.id === save.lamp).name; };

// ---- speech ----
function passDoor(d) {
  const locked = d.sets && !save.flags.includes(d.sets);
  if (!useDoor(sim, d)) { audio.play('tick'); return toast(d.deny, 3.6); }
  release(); audio.play('choose'); if (locked) toast('Open. This way works from both sides now', 3.6);
  R.load(); R.clear(); R.cam.set = false; fade = 1; persist();
}
const raise = (...f) => { for (const k of f) if (!save.flags.includes(k)) save.flags.push(k); }, has = (k) => save.flags.includes(k);
const REWARD = { cellarkey: 'You have the cellar key', hooks: 'You have the mason\'s hooks. Rough brick can be climbed', flame: 'One more flame of health', flame2: 'One more flame of health', sketch: 'Idder\'s drawing is on your map', ...Object.fromEntries(MAPS.slice(1).map((m) => [m.id + '-key2', 'A locked door is open to you now'])) };
// Flags are saved when the talk ends, so a reload in mid-sentence simply lets you have it again.
function sayFor(name, talk) {
  const was = [...save.flags], ls = talk(has, raise), won = save.flags.find((k) => !was.includes(k) && REWARD[k]);
  say(voice(ls, name), () => { resume(); if (won) { if (won.startsWith('flame')) sim.p.hp = maxHp(sim); audio.play('charged'); toast(REWARD[won], 4); } });
}
// Lines may be plain words, [who, words], or an object with `ask`: answers to choose from, each bringing its own lines.
const voice = (ls, who, face) => ls.map((t) => (typeof t === 'string' ? { who, t, face } : Array.isArray(t) ? { who: t[0], t: t[1] } : { ...t, more: (x) => voice(x, who, face) }));
let lines = [], li = 0, shown = 0, lineT = 0, onDone = null;
function say(ls, done) { release(); lines = ls; li = 0; onDone = done; mode = mode === 'intro' ? 'intro' : 'talk'; audio.duck(true); show(); putLine(); $('talk').hidden = false; }
const asking = () => mode === 'talk' && !$('asks').hidden, answers = () => [...$('asks').children]; let askT = 0;
const askMove = (d) => { const a = answers(), i = a.indexOf(document.activeElement); a[i < 0 ? 0 : (i + d + a.length) % a.length].focus(); audio.play('tick'); };
const askTake = () => { const b = answers().find((q) => q === document.activeElement); if (b) b.click(); else answers()[0].focus(); };
function putAsks(l) {
  $('asks').replaceChildren(...l.ask.map(([t, go]) => { const b = document.createElement('button'); b.textContent = t; b.addEventListener('click', () => { if (performance.now() - askT < 300) return; audio.play('choose'); lines.splice(li + 1, 0, ...l.more(go())); onward(); }); return b; }));
  askT = performance.now(); $('asks').hidden = false; $('next').hidden = true; answers()[0].focus({ preventScroll: true });
}
function onward() { if (++li < lines.length) return putLine(); $('talk').hidden = true; audio.duck(false); lines = []; const d = onDone; onDone = null; d?.(); }
function putLine() { const l = lines[li]; $('asks').hidden = true; $('next').hidden = false; shown = 0; lineT = 0; drawFace(l, true); $('who').textContent = l.who || ''; $('who').hidden = !l.who; $('line').textContent = ''; $('liveline').textContent = (l.who ? l.who + ': ' : '') + l.t; if (l.look) look = l.look; l.act?.(); }
function advance() { const l = lines[li]; if (!l || lineT < 0.18) return; if (shown < l.t.length) { shown = l.t.length; $('line').textContent = l.t; if (l.ask) putAsks(l); return; } if (!l.ask) onward(); }
$('next').addEventListener('click', advance);
function tickTalk(dt) {
  const l = lines[li]; if (!l) return; drawFace(l, shown < l.t.length); lineT += dt; if (shown >= l.t.length) return;
  // commas and full stops breathe
  shown = Math.min(l.t.length, shown + dt * (/[.?!]/.test(l.t[Math.floor(shown) - 1] || '') ? 4 : /,/.test(l.t[Math.floor(shown) - 1] || '') ? 9 : 42)); $('line').textContent = l.t.slice(0, Math.floor(shown)); if (l.ask && shown >= l.t.length) putAsks(l);
}
function drawFace(l, talking) {
  const c = $('face'), id = l.face || (l.who === Z ? 'zhor' : ''), on = hasFace(id); if (c.hidden === on) c.hidden = !on; if (!on) return;
  const open = talking && Math.floor(performance.now() / 150) % 2 === 1, k = id + open; if (drawFace.k === k) return; drawFace.k = k;
  drawPortrait(c.getContext('2d'), id, open);
}
function talkFolk(q) {
  sim.p.face = q.x > sim.p.x ? 1 : -1; if (SHOPS[q.id]) { counter.open(q.id); return openMenu('shop'); } if (NEIGHBOURS[q.id]) return sayFor(...NEIGHBOURS[q.id]);
  const kin = q.id === 'rahma' && rahma(has, raise, save.beaten); if (kin) { if (!save.met.includes('rahma')) save.met.push('rahma'); return say(voice(kin, 'Mi Rahma', 'rahma'), resume); }
  const w = TALES[MAP.id].people[q.id], m = save.met, ls = save.beaten.includes(MAP.id) ? w.done : m.includes(q.id) ? w.again : w.first; if (!m.includes(q.id)) m.push(q.id);
  say(ls.map((t) => ({ who: w.name, t, face: q.id })), resume);
}
const NIGHT = 21 * 60; let scene = null; // the opening: who is on the street, and nobody else
function intro() {
  mode = 'intro'; body.classList.add('intro'); look = [430, 345]; R.cam.set = false; fade = 1; audio.hold(false); $('skip').hidden = false;
  // It opens on the market with the light still on it, and lets that go. The man who comes up the street is the one waiting there when play begins.
  sim.save.clock = DUSK - 60; scene = { men: [] };
  R.art.crowd.slice(0, 10).forEach((q, i) => { q.a = 60; q.b = 1240; q.x = 250 + i * 44; }); // the whole street's passers-by, gathered where the camera is
  say([
    { t: 'Casablanca, 2026. The last hour of the market, and everybody is on the way home.', look: [430, 345] },
    { t: 'The light goes. One shutter comes down, and then the next.', act: () => { sim.save.clock = NIGHT; } },
    { t: 'By nine there is one lamp, and a travelling faqih who stayed on past the last stop.', look: [300, 345] },
    { t: 'A man comes up the street. The whole quarter knows him. Nobody would look at him twice.', act: () => { scene.men = [{ id: 'karim', row: 0, double: true, x: 560, to: 330 }]; }, look: [380, 345] },
    { t: 'He stops in the light. It is his face, and his robe. Those are not his feet.', act: () => { if (scene.men[0]) scene.men[0].x = Math.min(scene.men[0].x, 400); }, look: [310, 345] },
    { who: F, t: 'He does not know that I can see them. I wonder if he can.' },
    { t: 'Three weeks ago, crews widening Trench Road opened a wall that was on no plan.', look: [2960, 270] },
    { t: 'Behind it stood a doorway, bricked shut from this side. That night, something began to knock.', look: [3140, 300] },
    { t: 'The seven men of the night crew went home. They had the right faces and the right names, and one by one their families lowered their voices.', look: [2790, 300] },
  ], endIntro);
}
function endIntro() { if (mode !== 'intro') return; lines = []; $('talk').hidden = true; $('skip').hidden = true; body.classList.remove('intro'); look = null; scene = null; sim.save.clock = NIGHT; audio.duck(false); save.intro = true; resume(); toast('Old Medina'); }
$('skip').addEventListener('click', endIntro);
function talkZhor() {
  const m = save.met, res = save.picks.includes('resonance'), all = save.beaten.length === MAPS.length, over = ['end-open', 'end-owed', 'end-shut'].some(has); sim.p.face = NPC > sim.p.x ? 1 : -1;
  if (has('end-shut')) return say(voice(['She is quieter tonight. She heard him.', [F, 'It is not too late to open it.'], ...lastDoor(has, raise, theEnd).slice(2)], Z), () => theEnd.close());
  if (over) return say(voice(later(has), Z), resume);
  if (has('lastwon')) return say(voice(lastDoor(has, raise, theEnd), Z), () => theEnd.close());
  if (has('last')) return say(voice(['It is standing in front of her door again. Go and say so, faqih.'], Z), resume);
  if (all && allSettled(has)) { const ls = m.includes('finale') ? [] : FINALE; if (!m.includes('finale')) m.push('finale'); return say(voice([...ls, ...reveal(has, raise)], Z), () => { stir(sim); resume(); }); }
  if (all && !m.includes('finale')) { m.push('finale'); say([...FINALE, { who: Z, t: 'The seven who came home, though. Have you spoken to every one of them? Do that, and then come and ask me to stand up.' }], () => closing('Seven doors', ['The tea lasts until morning. She corrects him twice.', 'All seven doors are closed, and somebody knows why.'])); return; }
  const told = rule(has, raise), ls = told.length && m.includes('zhor') ? [] : save.beaten.includes('casa') ? [{ who: Z, t: 'Listen. Do you hear that?' }, { who: Z, t: 'No. Neither do I. Sit, the tea is still hot.' }]
    : res && !m.includes('ring') ? [{ who: Z, t: 'So that was the humming. An old brass ring.' }, { who: Z, t: 'Let it ring at the veil by the wall. And at the one near the tram, if you are curious.' }]
    : m.includes('zhor') ? [{ who: Z, t: res ? 'Three knocks. Answer all three. It is only good manners.' : 'The roofs, up the stairs of the blue house. Mind my laundry.' }, ...(has('bar') ? [] : [{ who: Z, t: 'They barred the lane behind me. Go round: the spice street, or through Batoul\'s riad.' }])]
    : [{ who: Z, t: 'You came off the last tram. Nobody gets off here at night. Not this month.' }, { who: F, t: 'I was told the street knocks.' }, { who: Z, t: 'It does. Three times, then it waits. As if it had been taught.' }, { who: Z, t: 'They opened that wall, and now there are things in the alleys with horns on their heads and our washing on their backs.' }, { who: F, t: 'Then something is asking to be let in.' }, { who: Z, t: 'Or to be shut out, properly this time. The way there is veiled, past the souk wall.' }, { who: Z, t: 'Something hums up on the roofs, though. By my laundry. Take the stairs of the blue house.' }, { who: Z, t: 'You will have to go round to reach it. They have barred the lane behind me. Try the spice street, or ask Batoul if you may walk through her riad.' }, { who: Z, t: 'And when it knocks, answer. Three answers, and any door must open. It is only good manners.' }];
  if (!m.includes('zhor')) m.push('zhor'); else if (res && !m.includes('ring')) m.push('ring');
  say(voice([...ls, ...told], Z), resume);
}
function talkCrew(q) { sim.p.face = q.x > sim.p.x ? 1 : -1; sayFor(title(q, has), (h, set) => crewTalk(q, h, set)); }
// Only one ending is kept: opening the door later replaces having shut it.
const theEnd = (e) => { save.flags = save.flags.filter((k) => !k.startsWith('end-') || k === e); theEnd.close = () => closing(ENDINGS[e][0], [ENDINGS[e][1], ...epilogue(has)]); };
let card = false; // a guardian is getting up: its name is on screen and the camera is on it, until it is ready or a button is pressed
let toastT = 0; const toast = (t, s = 3) => { if (toastT > 3 && $('toast').textContent === aimed) aimed = ''; $('toast').textContent = t; $('toast').classList.add('on'); toastT = s; };

function onEvent(e) {
  R.onEvent(e, sim); const pan = Math.max(-0.7, Math.min(0.7, ((e.x ?? sim.p.x) - R.cam.x - R.size[0] / 2) / 300)); audio.play(e.t, { pan });
  switch (e.t) {
    case 'onbeat': audio.answer(false); break;
    case 'parry': audio.answer(true); break;
    case 'swing': if (sim.save.outfit === 'gnawa') audio.play('tek', { g: 0.7 }); if (e.heavy) audio.play('swing', { r: 0.7 }); break;
    case 'lamp': audio.play('charged', { r: 0.8 }); toast(LAMPS.find((l) => l.id === e.id).name + ' lamp lit'); persist(); break;
    case 'saved': case 'veil': persist(); break;
    case 'used': audio.play('charged', { r: 1.2, g: 0.7 }); toast(ITEMS[e.id].name, 1.4); persist(); break;
    case 'cannot': audio.play('tick'); toast(e.why, 1.8); break;
    case 'room': persist(); toast(nodeName(e.id)); if (SIGHTS[e.id] && !sim.locked) say(SIGHTS[e.id], () => { look = null; resume(); toast(nodeName(e.id)); }); break;
    case 'respawn': fadeTo = 1; break;
    case 'dawn': toast('Morning. The shutters go up, and nothing with horns is about', 3.6); persist(); break;
    case 'dusk': toast('Night. People have gone in, and something else is coming out', 3.6); persist(); break;
    case 'bosswake': $('bossname').textContent = $('cardname').textContent = TALES[MAP.id].boss; $('cardline').textContent = KNOWN[MAP.id]; toastT = 0; $('toast').classList.remove('on'); card = true; break;
    case 'daze': toast(MAP.boss.k === 'antaeus' ? 'He has left the ground. Strike!' : 'It is on its knees. Strike!', 2.4); break;
    case 'pickup': persist(); audio.play('charged'); if (e.id === 'resonance') say([{ t: 'A brass ring, still humming. It fits his finger as if it had been cast for it.' }, { t: words('Resonance: hold {strike} until the ring sings, then let go. The shockwave spends stored light and breaks veils.') }], resume); else if (KEEPS[e.id]) say([{ t: KEEPS[e.id][0] + '.' }, { t: KEEPS[e.id][1] }], resume); else toast('A water seller\'s costume. Change in Outfits', 4); break;
    case 'flinch': audio.play('tap'); toast('A step back, and not a hand raised.'); break;
    case 'provoked': audio.play('rouse'); toast('It has stopped pretending to be anybody.'); persist(); break;
    case 'mandown': toast('An empty robe, and nobody in it. He had only wanted to stay.', 4.5); persist(); break;
    case 'bossdead': if (MAP.id === 'casa' && !save.outfits.includes('gnawa')) save.outfits.push('gnawa'); persist(); falling = true; setTimeout(ending, 1900); break;
  }
}
const clock = () => { const m = Math.floor(save.time / 3600), s = Math.floor(save.time / 60) % 60; return `Time ${m}:${String(s).padStart(2, '0')}. Falls: ${save.falls}. Doors closed: ${save.beaten.length} of ${MAPS.length}. Keepsakes: ${Object.keys(KEEPS).filter((k) => save.picks.includes(k)).length} of ${Object.keys(KEEPS).length}.`; };
function closing(head, text) { falling = false; persist(); $('endhead').textContent = head; $('endtext').replaceChildren(...text.map((t) => { const p = document.createElement('p'); p.textContent = t; return p; })); $('stats').textContent = clock(); $('b-coat').hidden = LAND.id !== 'casa'; openMenu('end'); }
function ending() {
  if (stack[0] === 'title') falling = false;
  if (mode !== 'play' || !save.beaten.includes(LAND.id)) { if (mode === 'menu' && stack[0] !== 'title') setTimeout(ending, 600); return; }
  if (!sim.p.ground) { setTimeout(ending, 30); return; } // let a jump land before the scene freezes
  if (LAND.id === 'casa' && has('lastwon')) return say(voice(lastDoor(has, raise, theEnd)), () => theEnd.close());
  const T = TALES[LAND.id], all = save.beaten.length === MAPS.length, home = voice(released(LAND.id));
  say(all ? [...T.end, ...home, { t: LAST }] : [...T.end, ...home], () => (T.after ? closing(T.after[0], T.after.slice(1)) : closing('The door is shut', [all ? 'That was the last of them. Go back to Lalla Zhor in the Old Medina.' : 'The night line is still running. Take it from any lit stop.'])));
}

// ---- picture size: whole device pixels per art pixel, so nothing blurs ----
function layout() {
  if (!R) return;
  const tch = device === 'touch', vw = innerWidth, vh = innerHeight, tall = tch && vh > vw, busy = body.classList.contains('busy');
  body.classList.toggle('touch', tch); body.classList.toggle('tall', tall); touch.hidden = !tch;
  const h = tall && !busy ? Math.round(vh - Math.max(236, vh * 0.32)) : vh, dpr = devicePixelRatio || 1, dw = vw * dpr, dh = h * dpr;
  let k = Math.max(1, Math.round(dh / 270)); if (dw / k < 290) k = Math.max(1, Math.floor(dw / 290)); while (dw / k > 860 || dh / k > 440) k++;
  const view = { w: Math.ceil(dw / k), h: Math.ceil(dh / k), floor: tch && !tall ? 0.66 : 0.77 }, sig = JSON.stringify([view, h]);
  $('stage').style.height = tall ? h + 'px' : ''; body.style.setProperty('--gameh', h + 'px');
  if (sig === layout.sig) return; layout.sig = sig; R.layout(view); body.style.setProperty('--hud', (38 * k) / dpr + 'px'); $('game').style.width = (view.w * k) / dpr + 'px'; $('game').style.height = (view.h * k) / dpr + 'px';
}
addEventListener('resize', layout);

// Who is out: townspeople by day, merchants in their hours, and the trader if this is his place today. He does not come or go while you watch, only with the light.
let roam = null;
function about(day) {
  if (!roam || roam.map !== MAP.id || roam.day !== day) { const T = traderAt(sim.save); roam = { map: MAP.id, day, who: T.room === MAP.id ? [T] : [] }; }
  return [...FOLK.filter((q) => (SHOPS[q.id] ? minds(q.id, day) : MAP.indoor || day || q.id === 'rahma')), ...roam.who];
}
// The purse, what is ready, and what is still working. On touch the two ready things are buttons.
const BUFFS = { beat: 'Coffee', ward: 'Rue', henna: 'Henna' };
function kit() {
  const S = sim.save, p = sim.p, tch = device === 'touch', item = ITEMS[S.hand], spell = ITEMS[S.spell], key = { key: ['Q', 'F'], pad: ['LB', 'LT'], touch: [] }[device];
  const on = [...Object.keys(p.buffs).map((k) => `${BUFFS[k]} ${Math.ceil(p.buffs[k] / 60)}`), ...(sim.salt ? [`Salt ${Math.ceil(sim.salt.t / 60)}`] : [])];
  boxed($('kit'), 'textContent', [`${S.purse} dh`, ...(tch ? [] : [item && `${key[0]}: ${item.short} ${count(S, S.hand)}`, spell && `${key[1]}: ${spell.short}`]), ...on].filter(Boolean).join('   '));
  for (const [id, it, t] of [['t-item', item, item && `${item.short} ${count(S, S.hand)}`], ['t-cast', spell, spell && spell.short]]) { boxed($(id), 'hidden', !it); if (it) { boxed($(id), 'textContent', t); $(id).classList.toggle('dim', id === 't-cast' && p.en < it.cost); } }
}

// ---- loop ----
let last = 0, acc = 0, lastBeat = 0, men = [], aimed = '', falling = false; // falling: a guardian is down and its last scene is still to come
const boxed = (el, prop, v) => { if (el[prop] !== v) el[prop] = v; };
function frame(now) {
  requestAnimationFrame(frame); if (mode === 'load') { last = now; return; }
  let dt = Math.min(0.1, (now - last) / 1000); last = now; if (Math.abs(dt - 1 / 60) < 0.0025) dt = 1 / 60;
  pollPad();
  const p = sim.p, B = sim.boss, day = isDay(sim.save.clock), out = about(day), fighting = !!(B && B.st !== 'sleep') || sim.foes.some((f) => f.st !== 'heap' && f.st !== 'calm' && Math.abs(f.x - p.x) < 260 && Math.abs(f.y - p.y) < 120);
  const beat = audio.tick(dt, mode === 'menu' && ['title', 'end'].includes(stack[0]) ? -1 : mode === 'play' && B && B.st !== 'sleep' && B.st !== 'dying' ? 2 : mode === 'play' && fighting ? 1 : 0, day);
  if (scene) { men = scene.men; for (const q of men) { q.walking = Math.abs(q.x - q.to) > 1; if (q.walking) q.x += Math.sign(q.to - q.x) * Math.min(1, 55 * dt); } men.at = ''; }
  else if (stack[0] === 'title') men = []; else if (mode !== 'talk' || men.at !== MAP.id) { men = [...crewIn(MAP.id, has, save.beaten), ...(day ? [] : hiddenIn(MAP.id))].filter((q) => q.wild ? sim.foes.some((f) => f.man === q.id && f.st === 'calm') : !q.double || !sim.foes.some((f) => f.man === q.id && f.st !== 'calm')); men.at = MAP.id; }
  if (mode === 'play' && toastT <= 0 && !falling && !fighting && !sim.locked) { const [t] = goals(has, save)[0]; if (t !== aimed) { aimed = t; toast(t, 5); } }
  if (mode === 'play') {
    acc += dt; const n = Math.min(6, Math.floor(acc * 60 + 1e-6)); acc = n === 6 ? 0 : acc - n / 60;
    for (let i = 0; i < n && mode === 'play'; i++) {
      if (card && (edges.jump || edges.atk)) card = false;
      if (edges.up && near) { edges = {}; near.go(); break; }
      step(sim, { x: (held.right ? 1 : 0) - (held.left ? 1 : 0), up: held.up, down: held.down, jump: held.jump, jumpP: edges.jump, atk: held.atk, atkP: edges.atk, parry: held.parry, parryP: edges.parry, dodgeP: edges.dodge, itemP: edges.item, castP: edges.cast }, lastBeat + ((beat - lastBeat) * (i + 1)) / n);
      edges = {}; const ev = sim.ev.splice(0); for (const e of ev) onEvent(e);
    }
    const calm = p.ground && !sim.locked, at = (q, r) => Math.abs(q.x - p.x) < r && Math.abs((q.y || G) - p.y) < 4;
    const door = calm && MAP.doors.find((d) => at(d, 15)), who = calm && out.find((q) => at(q, 24)), away = calm && FOLK.find((q) => !out.includes(q) && at(q, 24)), guard = calm && day && MAP.boss && p.x > ARENA.x0 - 70 && p.x < ARENA.x0 + 90 && (!save.beaten.includes(MAP.id) || (MAP.id === 'casa' && has('last') && !has('lastwon'))), man = calm && men.filter((q) => at(q, 24)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0], find = calm && MAP.finds.find((q) => at(q, 18) && !(FINDS[q.id].gone && has(q.id))), gate = calm && MAP.gates.find((q) => !has(q.id) && Math.abs(q.from - p.x) < 17), lamp = calm && LAMPS.find((l) => at(l, 20) && sim.save.lit.includes(l.id));
    near = !calm ? null : NPC && at({ x: NPC }, 40) ? { t: 'Talk to Lalla Zhor', go: talkZhor } : who ? { t: `${SHOPS[who.id] ? 'Trade with' : 'Talk to'} ${nameOf(who.id)}`, go: () => talkFolk(who) } : man ? { t: `Talk to ${title(man, has).replace(/^(A|The) /, (w) => w.toLowerCase())}`, go: () => talkCrew(man) } : door ? { t: door.t, go: () => passDoor(door) } : gate ? { t: gate.t, go: () => { raise(gate.id); persist(); audio.play('knock'); toast('The bar is off. The lane is open again', 3.6); } }
      : find ? { t: FINDS[find.id].t, go: () => { const F = FINDS[find.id]; raise(...F.flags); audio.play('charged', { g: 0.6 }); say(F.lines.map((t) => ({ t })), resume); } } : lamp ? { t: 'Rest', go: () => { restAt(sim); sim.ev.splice(0).forEach(onEvent); persist(); drawRest(); sit = true; openMenu('rest'); } } : away ? { t: day ? `${nameOf(away.id)} comes after dark. Wait for nightfall` : `${nameOf(away.id)} is indoors. Wait for morning`, go: turnDay } : guard ? { t: 'Nothing knocks by day. Wait for nightfall', go: turnDay } : null;
    const says = `${day ? 'Day' : 'Night'} ${hour(sim.save.clock)}`; boxed($('hour'), 'textContent', says); boxed($('turn'), 'textContent', (device === 'key' ? 'T: ' : '') + (day ? 'make it night' : 'make it day').replace(/^m/, device === 'key' ? 'm' : 'M'));
    let h = near ? (device === 'touch' ? '' : words(`{up}: ${near.t}`)) : ''; if (!h && !sim.locked) { const q = HINTS.find((q) => p.x > q.x0 && p.x < q.x1 && (!q.need || save.picks.includes(q.need)) && (!q.lack || !save.picks.includes(q.lack)) && (!q.veil || !save.broken.includes(q.veil)) && (!q.needflag || has(q.needflag)) && (!q.lackflag || !has(q.lackflag))); if (q) h = words(q.t); }
    const rise = !near && climbAt(sim, -1), down = !near && !rise && climbAt(sim, 1), WAY = { stairs: 'Take the stairs', ladder: 'Climb the ladder', rope: 'Climb the rope', rough: 'Climb the wall' }; if (!h && p.ground && !sim.locked && Math.abs(p.vx) < 0.5 && (rise || down) && device !== 'touch') h = words(rise ? `{up}: ${WAY[rise.k]}` : `{down}: Go down`);
    $('hint').classList.toggle('on', !!h); if (h) boxed($('hint'), 'textContent', h); const act = $('t-act'); if (!act.classList.contains('on')) { boxed(act, 'hidden', !near && !rise && !down); if (near || rise || down) { boxed(act, 'textContent', near ? near.t : rise ? WAY[rise.k] : 'Go down'); boxed(act.dataset, 'k', down ? 'down' : 'up'); } }
    kit();
  } else { acc = 0; edges = {}; near = null; $('hint').classList.remove('on'); if (mode === 'talk' || mode === 'intro') tickTalk(dt); sim.beat = beat; if (mode !== 'menu' || stack[0] === 'title') sim.tick++; }
  lastBeat = beat;
  if (card && B?.st !== 'intro') card = false; const shown = card && mode === 'play'; boxed($('card'), 'hidden', !shown); body.classList.toggle('framed', shown);
  const bar = mode === 'play' && !shown && B && !['sleep', 'dying'].includes(B.st); boxed($('bossbar'), 'hidden', !bar); if (bar) { $('bosshp').style.width = (B.hp / B.max) * 100 + '%'; $('bossposture').style.width = (B.st === 'daze' ? 1 - B.t / 210 : B.posture / 3) * 100 + '%'; }
  if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.remove('on');
  fade += Math.sign(fadeTo - fade) * Math.min(Math.abs(fadeTo - fade), dt * (fadeTo ? 2.2 : 1.3));
  if (fadeTo === 1 && fade >= 1) { spawn(sim); R.load(); R.clear(); R.cam.set = false; persist(); fadeTo = 0; }
  if (mode === 'menu' && stack[0] !== 'title' && !fade && frame.still === sig()) return; frame.still = sig();
  // on narrow screens the title camera slides over to keep the seated hero in view
  const view = stack[0] === 'title' ? [Math.max(look[0], sim.p.x + 34 - R.size[0] / 2), look[1]] : shown && !cfg.calm && B.t < 130 ? [B.x, G - 70] : look;
  R.draw(sim, { beat, men, scene: !!scene, quick: shown, folk: scene ? FOLK : out, look: view, title: stack[0] === 'title', fade, sit: sit && mode !== 'play', hud: (mode === 'play' && !shown) || (mode === 'talk' && !look), plain: !!scene || (mode === 'talk' && !!look), hideHero: false, fight: mode === 'play' && fighting });
}
// a paused picture only needs repainting when the outfit or the window changes
const sig = () => layout.sig + sim.save.outfit + stack.length;

async function boot() {
  await Promise.all([loadHeroes(), loadQuarter(), loadEnemies(), document.fonts.load('20px "Medina Pixel"').catch(() => {})]); await new Promise((r) => setTimeout(r, 30));
  R = createRenderer($('game'), cfg);
  const c = document.createElement('canvas'), f = R.art.props.frieze; c.width = f.width; c.height = f.height; c.getContext('2d').drawImage(f, 0, 0); body.style.setProperty('--frieze', `url(${c.toDataURL()})`);
  R.hero((save || pending).outfit); $('loading').hidden = true; const ask = new URLSearchParams(location.search), jump = ask.has('debug') && MAPS.find((m) => m.id === ask.get('map'));
  // ?debug&map=fes drops you straight into a place with the ring in hand. Nothing is saved.
  if (jump) { trial = true; save = { ...freshSave(), intro: true, beaten: ask.get('beaten')?.split(',') || ['casa'], picks: ['resonance'], broken: ['gate'], outfits: Object.keys(OUTFITS), outfit: OUTFITS[ask.get('outfit')] ? ask.get('outfit') : 'alim', lamp: jump.lamps[+ask.get('lamp') || 0].id, lit: jump.lamps.map((l) => l.id) }; }
  toTitle(); if (jump) GO.continue(); last = performance.now(); requestAnimationFrame(frame);
  if (ask.has('debug')) globalThis.__casa = { get sim() { return sim; }, get mode() { return mode; }, get stack() { return stack; }, get held() { return held; }, get beat() { return audio.beat; }, get audio() { return audio.running; }, get playing() { return audio.playing; }, R, cfg };
}
boot().catch((e) => { console.error(e); $('loading').hidden = false; $('loading').textContent = 'The game could not start in this browser. ' + e.message; });
