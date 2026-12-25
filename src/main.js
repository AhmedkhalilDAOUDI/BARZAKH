import { createSim, step, spawn, restAt, freshSave, SHOCK_COST } from './sim.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { paintLogo } from './props.js';
import { OUTFITS, HW, HH, HOX, HOY } from './hero.js';
import { G, LAMPS, NPC, FOLK, HINTS, LEDGES, SOLIDS, VEILS, WORLD_W, ARENA } from './level.js';
import { portrait } from './folk.js';
import { hex, Buf } from './pix.js';

const $ = (id) => document.getElementById(id), KEY = 'casa-unseen-v1', body = document.body;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cfg = { master: 0.8, music: 0.7, sfx: 0.8, mute: false, window: 'standard', assist: false, calm: reduced };
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: play on without saving */ } };
const known = (v, like) => Object.fromEntries(Object.entries(like).map(([k, d]) => [k, v && typeof v[k] === typeof d && Array.isArray(v[k]) === Array.isArray(d) ? v[k] : d]));
Object.assign(cfg, known(load(KEY + ':cfg'), cfg));

let save = load(KEY) ? known(load(KEY), freshSave()) : null, sim, R, mode = 'load', stack = [], look = null, fade = 1, fadeTo = 0, sit = true, near = null;
if (save && !OUTFITS[save.outfit]) save.outfit = 'night';
const audio = createAudio(cfg);
const newSim = (sv) => { sim = createSim(sv, { window: cfg.window, assist: cfg.assist }); };
const persist = () => { if (save) store(KEY, save); };

// ---- input: every device writes to the same held set; presses are edges ----
const held = {}, src = { key: new Set(), pad: new Set(), touch: new Set() }; let edges = {}, device = matchMedia('(pointer: coarse)').matches ? 'touch' : 'key';
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down', ArrowUp: 'up', KeyE: 'up', Space: 'jump', KeyW: 'jump', KeyJ: 'atk', KeyX: 'atk', KeyK: 'parry', KeyC: 'parry', KeyL: 'dodge', ShiftLeft: 'dodge', ShiftRight: 'dodge' };
const GLYPH = { key: { move: '← →', jump: 'Space', strike: 'J', parry: 'K', dodge: 'L', down: '↓', up: '↑' }, pad: { move: 'Stick', jump: 'A', strike: 'X', parry: 'Y', dodge: 'B', down: 'Down', up: 'Up' }, touch: { move: '← →', jump: 'Jump', strike: 'Strike', parry: 'Parry', dodge: 'Dodge', down: '↓', up: 'the prompt' } };
const words = (t) => t.replace(/\{(\w+)\}/g, (_, k) => GLYPH[device][k]);
const refresh = (dev) => { for (const k of ['left', 'right', 'up', 'down', 'jump', 'atk', 'parry', 'dodge']) { const on = src.key.has(k) || src.pad.has(k) || src.touch.has(k); if (on && !held[k]) edges[k] = 1; held[k] = on; } if (dev && dev !== device) { device = dev; layout(); } };
const release = () => { for (const k in src) src[k].clear(); refresh(); edges = {}; document.querySelectorAll('#touch .on').forEach((b) => b.classList.remove('on')); };

const codes = new Set();
addEventListener('keydown', (e) => {
  audio.unlock();
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = KEYS[e.code], play = mode === 'play';
  if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) escape(); return; }
  if (e.code === 'KeyM' && (play || top() === 'map')) { if (play) { openMenu('pause'); openMenu('map'); } else back(); return; }
  if (play) { if (k) { e.preventDefault(); if (!e.repeat) { codes.add(e.code); src.key.add(k); refresh('key'); } } return; }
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
  const b = (i) => p.buttons[i]?.pressed, [ax, ay] = p.axes, now = { left: b(14) || ax < -0.4, right: b(15) || ax > 0.4, up: b(12) || ay < -0.6, down: b(13) || ay > 0.6, jump: b(0), atk: b(2), parry: b(3) || b(5), dodge: b(1), start: b(9), map: b(8) };
  const hit = (k) => now[k] && !padPrev[k];
  if (Object.values(now).some(Boolean)) audio.unlock();
  if (mode === 'play') { src.pad = new Set(Object.keys(now).filter((k) => now[k])); refresh(Object.values(now).some(Boolean) ? 'pad' : null); if (hit('start')) openMenu('pause'); else if (hit('map')) { openMenu('pause'); openMenu('map'); } }
  else {
    if (src.pad.size) { src.pad.clear(); refresh(); }
    if (mode === 'talk' || mode === 'intro') { if (hit('jump') || hit('atk')) advance(); else if (hit('start') && mode === 'intro') endIntro(); }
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
const PANELS = ['title', 'pause', 'map', 'outfit', 'controls', 'settings', 'rest', 'end'], top = () => stack.at(-1);
const items = () => [...$(top())?.querySelectorAll('button:not(:disabled), input, select') || []].filter((b) => b.offsetParent);
const focusMove = (d) => { const a = items(); if (!a.length) return; const i = a.indexOf(document.activeElement); a[i < 0 ? 0 : (i + d + a.length) % a.length].focus(); audio.play('tick'); };
function show() {
  for (const p of PANELS) $(p).hidden = p !== top();
  const menu = stack.length > 0; body.classList.toggle('busy', menu || mode !== 'play'); $('b-pause').hidden = mode !== 'play'; layout();
  if (menu) items()[0]?.focus({ preventScroll: true }); else document.activeElement?.blur?.();
}
function openMenu(name) {
  release(); codes.clear(); if (mode === 'play') audio.hold(true); mode = 'menu'; stack.push(name);
  if (name === 'map') buildMap(); if (name === 'outfit') buildFits(); show();
}
function back() { if (stack.length > 1) { stack.pop(); if (top() === 'rest') drawRest(); show(); } else if (top() !== 'title') resume(); }
const escape = () => { if (mode === 'play') openMenu('pause'); else if (mode === 'menu') back(); };
function resume() { stack = []; mode = 'play'; sit = false; audio.hold(false); show(); persist(); }
function toTitle() { persist(); stack = []; look = [1610, 172]; sit = true; newSim(save || freshSave()); if (save) sim.save = structuredClone(save); sim.save.outfit = (save || pending).outfit; sim.foes = []; sim.p.x = 1712; sim.p.y = 254; R.clear(); fade = 1; fadeTo = 0; $('b-continue').hidden = !save?.intro; $('b-new').textContent = 'New game'; mode = 'menu'; stack = ['title']; audio.hold(false); R.cam.set = false; show(); }
const pending = { outfit: save?.outfit || 'night' };

const GO = {
  resume, back, title: toTitle, map: () => openMenu('map'), outfit: () => openMenu('outfit'), controls: () => openMenu('controls'), settings: () => openMenu('settings'),
  continue() { newSim(save); R.clear(); look = null; R.cam.set = false; fade = 1; resume(); },
  new() {
    // starting over erases a real save, so it takes a second press
    if (save?.intro && $('b-new').textContent === 'New game') { $('b-new').textContent = 'Erase progress and start again'; return; }
    save = { ...freshSave(), outfit: ['night', 'ivory'].includes(pending.outfit) ? pending.outfit : 'night' }; newSim(save); R.clear(); stack = []; intro();
  },
  lamp() { spawn(sim); R.clear(); R.cam.set = false; fade = 1; resume(); },
};
document.addEventListener('click', (e) => { const g = e.target.closest?.('[data-go]')?.dataset.go; if (g) { audio.play('choose'); GO[g](); } });
$('b-pause').addEventListener('click', () => openMenu('pause'));

for (const k in cfg) { const el = $('s-' + k), chk = el.type === 'checkbox'; if (chk) el.checked = cfg[k]; else el.value = cfg[k]; el.addEventListener('input', () => { cfg[k] = chk ? el.checked : el.type === 'range' ? +el.value : el.value; store(KEY + ':cfg', cfg); audio.apply(); if (sim) { sim.opts.window = cfg.window; sim.opts.assist = cfg.assist; } if (k === 'sfx' || k === 'master') audio.play('parry', { g: 0.6 }); }); }

const HOW = { burgundy: 'Behind the veil by the Old Medina Gate', charcoal: 'Earned from the Doorkeeper' };
function buildFits() {
  const owned = save?.outfits || ['night', 'ivory'], cur = (save || pending).outfit; $('fits').replaceChildren();
  for (const k in OUTFITS) {
    const b = document.createElement('button'), c = document.createElement('canvas'), has = owned.includes(k), n = document.createElement('span'), s = document.createElement('small');
    c.width = 56; c.height = 70; c.getContext('2d').drawImage(R.hero(k).idle[0].img, -(HOX - 24), -(HOY - 64)); n.textContent = OUTFITS[k].name; s.textContent = has ? (k === cur ? 'Wearing' : 'Wear') : HOW[k];
    b.append(c, n, s); b.disabled = !has; b.setAttribute('aria-pressed', k === cur); b.dataset.fit = k;
    b.addEventListener('click', () => { pending.outfit = k; if (save) save.outfit = k; sim.save.outfit = k; persist(); audio.play('choose'); buildFits(); $('fits').querySelector(`[data-fit=${k}]`).focus(); }); $('fits').append(b);
  }
}
function buildMap() {
  const b = new Buf(330, 120), L = hex('#4b4676'), P = hex('#f3e3bf'), D = hex('#6b6488'), Y = hex('#e2a53a'), T = hex('#3d9f98');
  // the line: one lit stop, three dark ones
  b.rect(22, 21, 70, 3, T); for (let x = 92; x < 306; x += 7) b.rect(x, 21, 4, 3, L);
  [[22, 1], [116, 0], [210, 0], [304, 0]].forEach(([x, on]) => { b.ell(x + 0.5, 22.5, 7, 7, on ? P : D); b.ell(x + 0.5, 22.5, 4.4, 4.4, on ? hex('#cf5f4a') : hex('#11102c')); });
  b.poly([[14, 12], [14, 6], [22, 1], [30, 6], [30, 12]], hex('#a66a5a')); b.rect(20, 6, 5, 6, hex('#2f1f3d')); for (const [x, h] of [[108, 9], [114, 12], [120, 7]]) b.rect(x, 12 - h, 5, h, D); for (const [x, h] of [[202, 8], [208, 12], [215, 10]]) b.poly([[x, 12], [x, 14 - h], [x + 5, 11 - h], [x + 5, 12]], D); b.poly([[292, 12], [300, 1], [305, 7], [309, 3], [317, 12]], D);
  // the walked street, to scale
  const X = (x) => 8 + x / 10, Yy = (y) => 112 - (G - y) / 5; b.rect(8, 112, 314, 2, P);
  for (const s of SOLIDS) if (s.art) b.rect(X(s.x), Yy(s.y), Math.max(2, s.w / 10), s.h / 5, D); for (const l of LEDGES) b.rect(X(l.x), Yy(l.y), l.w / 10, 2, D);
  for (const v of VEILS) if (!sim.save.broken.includes(v.id)) b.rect(X(v.x), Yy(v.y), 2, v.h / 5, hex('#8ff0dc'));
  for (const l of LAMPS) { const on = sim.save.lit.includes(l.id); b.rect(X(l.x), 103, 1, 9, on ? Y : D); b.ell(X(l.x) + 0.5, 101, 3, 3, on ? hex('#ffe08a') : D); }
  b.rect(X(ARENA.x0), 88, 1, 24, hex('#cf5f4a')); b.rect(X(ARENA.x1), 88, 1, 24, hex('#cf5f4a'));
  const px = X(sim.p.x), py = Yy(sim.p.y); b.poly([[px - 4, py - 13], [px + 5, py - 13], [px + 0.5, py - 7]], hex('#ffffff'));
  $('mapart').getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.d.buffer), 330, 120), 0, 0);
  const at = LAMPS.find((l) => Math.abs(l.x - sim.p.x) < 60 && sim.p.y > G - 5), box = $('rides'); box.replaceChildren(); $('here').textContent = at ? 'You are at ' + at.name : 'You are here';
  const stops = LAMPS.filter((l) => l.stop && sim.save.lit.includes(l.id));
  if (at?.stop && !sim.locked && stops.length > 1) for (const l of stops) { if (l === at) continue; const r = document.createElement('button'); r.textContent = 'Ride the tram to ' + l.name; r.addEventListener('click', () => { save.lamp = l.id; const en = sim.p.en; spawn(sim); sim.p.en = en; R.clear(); R.cam.set = false; fade = 1; audio.play('charged'); resume(); }); box.append(r); }
  else { const p = document.createElement('p'); p.textContent = stops.length < 2 ? 'Light the lamp at a second tram stop to ride between them.' : 'Stand at a lit tram stop to ride.'; box.append(p); }
}
const drawRest = () => { $('lampname').textContent = LAMPS.find((l) => l.id === save.lamp).name; };

// ---- speech ----
let lines = [], li = 0, shown = 0, lineT = 0, onDone = null;
function say(ls, done) { release(); lines = ls; li = 0; onDone = done; mode = mode === 'intro' ? 'intro' : 'talk'; audio.duck(true); show(); putLine(); $('talk').hidden = false; }
function putLine() { const l = lines[li]; shown = 0; lineT = 0; drawFace(l.who, true); $('who').textContent = l.who || ''; $('who').hidden = !l.who; $('line').textContent = ''; $('liveline').textContent = (l.who ? l.who + ': ' : '') + l.t; if (l.look) look = l.look; }
function advance() { const l = lines[li]; if (!l || lineT < 0.18) return; if (shown < l.t.length) { shown = l.t.length; $('line').textContent = l.t; return; } if (++li < lines.length) return putLine(); $('talk').hidden = true; audio.duck(false); lines = []; const d = onDone; onDone = null; d?.(); }
$('next').addEventListener('click', advance);
function tickTalk(dt) {
  const l = lines[li]; if (!l) return; drawFace(l.who, shown < l.t.length); lineT += dt; if (shown >= l.t.length) return;
  // commas and full stops breathe
  shown = Math.min(l.t.length, shown + dt * (/[.?!]/.test(l.t[Math.floor(shown) - 1] || '') ? 4 : /,/.test(l.t[Math.floor(shown) - 1] || '') ? 9 : 42)); $('line').textContent = l.t.slice(0, Math.floor(shown));
}
const F = 'The faqih', Z = 'Lalla Zhor';
const faces = {};
function drawFace(name, talking) {
  const c = $('face'), on = name === Z; if (c.hidden === on) c.hidden = !on; if (!on) return;
  const n = performance.now(), blink = n % 3700 < 130, open = talking && Math.floor(n / 110) % 2 === 1, k = +blink + 2 * open; if (drawFace.k === k) return; drawFace.k = k;
  const g = c.getContext('2d'); g.clearRect(0, 0, 84, 88); g.drawImage((faces[k] ||= portrait(blink, open)), 0, 0);
}
const PEOPLE = {
  maalem: { name: 'Maalem Barka', first: ['Hear that? The iron, then the skin, then the string underneath. They walk on it too.', 'When the ring closes, they strike. So do I. Answer on the beat and it will hold you up.'], again: ['My guembri is with a friend tonight. You can still hear it, no?'], done: ['The street is keeping its own time again. Listen to it.'] },
  guerrab: { name: 'Ba Hmad', first: ['Thirty years I carry water here. This month nobody crosses the court after dark.', 'The robed ones never come close. They throw their fire and step back. Send it home to them.'], again: ['Rest by the lamp. The dark does not like it.'], done: ['Tomorrow I will need a bigger skin. Everybody will be out.'] },
  rahma: { name: 'Mi Rahma', first: ['Mint. Forty bundles, and no one to sell it to but Lalla Zhor.', 'One of them stands in the lane ahead with fire in its hands. I am old. I am not walking past that.'], again: ['Go on. I will wait for the lane to clear.'], done: ['Quiet. Good. The mint will not keep until morning.'] },
  aghali: { name: 'Aghali', first: ['I have slept in empty places all my life. None of them breathed.', 'It wears the arch it broke. Three times it can be answered. After the third it kneels.'], again: ['It is awake. It has been listening to your steps.'], done: ['So. It knelt. I will sleep here tonight, then.'] },
};
function talkFolk(q) {
  const w = PEOPLE[q.id], m = save.met, ls = save.bossDead ? w.done : m.includes(q.id) ? w.again : w.first; if (!m.includes(q.id)) m.push(q.id);
  sim.p.face = q.x > sim.p.x ? 1 : -1; say(ls.map((t) => ({ who: w.name, t })), resume);
}
function intro() {
  mode = 'intro'; body.classList.add('intro'); look = [2330, 130]; R.cam.set = false; fade = 1; audio.hold(false); $('skip').hidden = false;
  say([
    { t: 'Casablanca, 2026. The last tram of the night runs empty.', look: [2420, 165] },
    { t: 'Three weeks ago, crews widening Trench Road opened a wall that was on no plan.', look: [2700, 270] },
    { t: 'Behind it stood a doorway, bricked shut. The bricks had been laid from this side.', look: [2896, 320] },
    { t: 'They packed up and went home. That night, something began to knock.', look: [2880, 330] },
    { t: 'Since then the Old Medina has not kept its shape after dark. Walls wander, and horned things walk the alleys.', look: [1500, 250] },
    { t: 'A travelling faqih heard of it, and stayed on past the last stop.', look: [330, 320] },
  ], endIntro);
}
function endIntro() { if (mode !== 'intro') return; lines = []; $('talk').hidden = true; $('skip').hidden = true; body.classList.remove('intro'); look = null; audio.duck(false); save.intro = true; resume(); toast('Old Medina'); }
$('skip').addEventListener('click', endIntro);
function talkZhor() {
  const m = save.met, res = save.picks.includes('resonance');
  const ls = save.bossDead ? [{ who: Z, t: 'Listen. Do you hear that?' }, { who: Z, t: 'No. Neither do I. Sit, the tea is still hot.' }]
    : res && !m.includes('ring') ? [{ who: Z, t: 'So that was the humming. An old ring, off an old staff.' }, { who: Z, t: 'Let it ring at the veil by the wall. And at the one near the tram, if you are curious.' }]
    : m.includes('zhor') ? [{ who: Z, t: res ? 'Three knocks. Answer all three. It is only good manners.' : 'The roofs, past the red awning. Mind my laundry.' }]
    : [{ who: Z, t: 'You came off the last tram. Nobody gets off here at night. Not this month.' }, { who: F, t: 'I was told the street knocks.' }, { who: Z, t: 'It does. Three times, then it waits. As if it had been taught.' }, { who: Z, t: 'They opened that wall, and now there are things in the alleys with horns on their heads and our washing on their backs.' }, { who: F, t: 'Then something is asking to be let in.' }, { who: Z, t: 'Or to be shut out, properly this time. The way there is veiled, past the souk wall.' }, { who: Z, t: 'Something hums up on the roofs, though. By my laundry. Take the red awning.' }, { who: Z, t: 'And when it knocks, answer. Three answers, and any door must open. It is only good manners.' }];
  if (!m.includes('zhor')) m.push('zhor'); else if (res && !m.includes('ring')) m.push('ring');
  sim.p.face = NPC.x > sim.p.x ? 1 : -1; say(ls, resume);
}
let toastT = 0; const toast = (t, s = 3) => { $('toast').textContent = t; $('toast').classList.add('on'); toastT = s; };

function onEvent(e) {
  R.onEvent(e, sim); const pan = Math.max(-0.7, Math.min(0.7, ((e.x ?? sim.p.x) - R.cam.x - R.size[0] / 2) / 300)); audio.play(e.t, { pan });
  switch (e.t) {
    case 'onbeat': audio.answer(false); break;
    case 'parry': audio.answer(true); break;
    case 'swing': if (e.heavy) audio.play('swing', { r: 0.7 }); break;
    case 'lamp': audio.play('charged', { r: 0.8 }); toast(LAMPS.find((l) => l.id === e.id).name + ' lamp lit'); persist(); break;
    case 'saved': case 'veil': persist(); break;
    case 'respawn': fadeTo = 1; break;
    case 'bosswake': toast('The Doorkeeper', 3.4); break;
    case 'daze': toast('It is on its knees. Strike!', 2.4); break;
    case 'pickup': persist(); audio.play('charged'); if (e.id === 'resonance') say([{ t: 'A brass ring, still humming. It fits the staff as if it had been cast for it.' }, { t: words('Resonance: hold {strike} until the staff rings, then let go. The shockwave spends stored light and breaks veils.') }], resume); else { toast('Burgundy gandoura found. Change in Outfits', 4); } break;
    case 'bossdead': if (!save.outfits.includes('charcoal')) save.outfits.push('charcoal'); persist(); setTimeout(ending, 1900); break;
  }
}
function ending() {
  if (mode !== 'play' || !sim.save.bossDead) { if (mode === 'menu' && stack[0] !== 'title') setTimeout(ending, 600); return; }
  if (!sim.p.ground) { setTimeout(ending, 30); return; } // let a jump land before the scene freezes
  say([{ who: F, t: 'It never wanted to come in. It wanted to be closed.' }, { who: F, t: 'But those bricks were laid from this side. Someone here knew what it was, and forgot to tell anyone.' }, { t: 'Far off, a tram bell rings. The board at the stop shows a line that has not run for sixty years.' }], () => { const m = Math.floor(save.time / 3600), s = Math.floor(save.time / 60) % 60; $('stats').textContent = `Time ${m}:${String(s).padStart(2, '0')}. Falls: ${save.falls}. Veils broken: ${save.broken.length} of ${VEILS.length}.`; openMenu('end'); });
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
  if (sig === layout.sig) return; layout.sig = sig; R.layout(view); $('game').style.width = (view.w * k) / dpr + 'px'; $('game').style.height = (view.h * k) / dpr + 'px';
}
addEventListener('resize', layout);

// ---- loop ----
let last = 0, acc = 0, lastBeat = 0;
const boxed = (el, prop, v) => { if (el[prop] !== v) el[prop] = v; };
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000); last = now; if (Math.abs(dt - 1 / 60) < 0.0025) dt = 1 / 60;
  pollPad();
  const p = sim.p, B = sim.boss, fighting = !!(B && B.st !== 'sleep') || sim.foes.some((f) => f.st !== 'heap' && Math.abs(f.x - p.x) < 260 && Math.abs(f.y - p.y) < 120);
  const beat = audio.tick(dt, mode === 'menu' && ['title', 'end'].includes(stack[0]) ? -1 : mode === 'play' && B && B.st !== 'sleep' && B.st !== 'dying' ? 2 : mode === 'play' && fighting ? 1 : 0);
  if (mode === 'play') {
    acc += dt; const n = Math.min(6, Math.floor(acc * 60 + 1e-6)); acc = n === 6 ? 0 : acc - n / 60;
    for (let i = 0; i < n && mode === 'play'; i++) {
      if (edges.up && near) { edges = {}; near.go(); break; }
      step(sim, { x: (held.right ? 1 : 0) - (held.left ? 1 : 0), down: held.down, jump: held.jump, jumpP: edges.jump, atk: held.atk, atkP: edges.atk, parry: held.parry, parryP: edges.parry, dodgeP: edges.dodge }, lastBeat + ((beat - lastBeat) * (i + 1)) / n);
      edges = {}; const ev = sim.ev.splice(0); for (const e of ev) onEvent(e);
    }
    const lamp = LAMPS.find((l) => Math.abs(l.x - p.x) < 20 && sim.save.lit.includes(l.id)), calm = p.ground && !sim.locked && p.y > G - 4;
    near = !calm ? null : Math.abs(NPC.x - p.x) < 40 ? { t: 'Talk', go: talkZhor } : FOLK.some((q) => Math.abs(q.x - p.x) < 24) ? { t: 'Talk', go: () => talkFolk(FOLK.find((q) => Math.abs(q.x - p.x) < 24)) } : lamp ? { t: 'Rest', go: () => { restAt(sim); sim.ev.splice(0).forEach(onEvent); persist(); drawRest(); sit = true; openMenu('rest'); } } : null;
    let h = near ? (device === 'touch' ? '' : words(`{up}: ${near.t.toLowerCase()}`)) : ''; if (!h && !sim.locked) { const q = HINTS.find((q) => p.x > q.x0 && p.x < q.x1 && (!q.need || save.picks.includes(q.need)) && (!q.lack || !save.picks.includes(q.lack)) && (!q.veil || !save.broken.includes(q.veil)) && !(q.x0 < 1400 && q.x0 > 200 && save.picks.includes('resonance'))); if (q) h = words(q.t); }
    $('hint').classList.toggle('on', !!h); if (h) boxed($('hint'), 'textContent', h); boxed($('t-act'), 'hidden', !near); if (near) boxed($('t-act'), 'textContent', near.t);
  } else { acc = 0; edges = {}; near = null; $('hint').classList.remove('on'); if (mode === 'talk' || mode === 'intro') tickTalk(dt); sim.beat = beat; if (mode !== 'menu' || stack[0] === 'title') sim.tick++; }
  lastBeat = beat;
  const bar = mode === 'play' && B && !['sleep', 'dying'].includes(B.st); boxed($('bossbar'), 'hidden', !bar); if (bar) { $('bosshp').style.width = (B.hp / B.max) * 100 + '%'; $('bossposture').style.width = (B.st === 'daze' ? 1 - B.t / 210 : B.posture / 3) * 100 + '%'; }
  if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.remove('on');
  fade += Math.sign(fadeTo - fade) * Math.min(Math.abs(fadeTo - fade), dt * (fadeTo ? 2.2 : 1.3));
  if (fadeTo === 1 && fade >= 1) { spawn(sim); R.clear(); R.cam.set = false; persist(); fadeTo = 0; }
  if (mode === 'menu' && stack[0] !== 'title' && !fade && frame.still === sig()) return; frame.still = sig();
  // on narrow screens the title camera slides over to keep the seated hero in view
  const view = stack[0] === 'title' ? [Math.max(look[0], sim.p.x + 34 - R.size[0] / 2), look[1]] : look;
  R.draw(sim, { beat, look: view, title: stack[0] === 'title', fade, sit: sit && mode !== 'play', hud: mode === 'play' || mode === 'talk', hideHero: false, fight: mode === 'play' && fighting });
}
// a paused picture only needs repainting when the outfit or the window changes
const sig = () => layout.sig + sim.save.outfit + stack.length;

async function boot() {
  await document.fonts.load('20px "Medina Pixel"').catch(() => {}); await new Promise((r) => setTimeout(r, 30));
  R = createRenderer($('game'), cfg); $('logo').getContext('2d').drawImage(paintLogo(), 0, 0);
  const c = document.createElement('canvas'), f = R.art.props.frieze; c.width = f.width; c.height = f.height; c.getContext('2d').drawImage(f, 0, 0); body.style.setProperty('--frieze', `url(${c.toDataURL()})`);
  R.hero((save || pending).outfit); $('loading').hidden = true; toTitle(); last = performance.now(); requestAnimationFrame(frame);
  if (new URLSearchParams(location.search).has('debug')) globalThis.__casa = { get sim() { return sim; }, get mode() { return mode; }, get stack() { return stack; }, get held() { return held; }, get beat() { return audio.beat; }, get audio() { return audio.running; }, R, cfg };
}
boot().catch((e) => { console.error(e); $('loading').hidden = false; $('loading').textContent = 'The game could not start in this browser. ' + e.message; });
