// Game rules at a fixed 60 Hz. No DOM, no audio: `beat` is handed in, events are handed out.
import { G, MAP, LAND, WORLD_W, ARENA, SOLIDS, LEDGES, VEILS, LAMPS, PICKUPS, SPAWNS, useMap } from './level.js';
import { mapOf, doorAt, nodeAt } from './rooms.js';
import { act, bossY } from './bosses.js';
import { crewIn, hiddenIn } from './story.js';
import { isDay, onward, turned } from './clock.js';
import { ITEMS, bonus, count, equip, find, forge, spend } from './shop.js';

export const BPM = 90, SPB = 60 / BPM, FPB = 60 * SPB;
export const maxHp = (s) => MAX_HP + ['flame', 'flame2'].filter((k) => s.save.flags.includes(k)).length + bonus(s.save, 'hp');
export const MAX_HP = 6, SHOCK_COST = 40, BARRIER_COST = 22;
export const WINDOWS = { standard: { parry: 11, beat: 0.1 }, wide: { parry: 17, beat: 0.15 }, widest: { parry: 25, beat: 0.21 } };

// at: first tick of each drawn frame. hit: active ticks. next: earliest cancel into another strike.
export const MOVES = {
  atk1: { dur: 20, at: [0, 2, 4, 7, 10, 15], hit: [4, 8], next: 10, dmg: 1, box: [-6, 62, -72, -2], push: 2.4, then: 'atk2' },
  atk2: { dur: 21, at: [0, 2, 4, 7, 10, 15], hit: [4, 8], next: 10, dmg: 1, box: [-6, 58, -86, -2], push: 2.2, then: 'atk3' },
  atk3: { dur: 32, at: [0, 3, 6, 9, 12, 16, 21, 27], hit: [9, 13], next: 21, dmg: 2, box: [-10, 70, -80, 0], push: 3.6, heavy: 1, then: 'atk1' },
  sweep: { dur: 24, at: [0, 3, 6, 9, 13, 19], hit: [6, 10], next: 15, dmg: 1, box: [-22, 62, -22, 2], push: 1.6, heavy: 1, then: 'atk1' },
  air: { dur: 20, at: [0, 4, 8, 13], hit: [4, 10], next: 14, dmg: 1, box: [-12, 58, -78, 12], push: 0, then: 'air' },
};
// The beads are lighter and shorter than the staff, and quicker.
const BEADS = {
  atk1: { ...MOVES.atk1, dur: 17, at: [0, 1, 3, 6, 9, 13], hit: [3, 7], next: 8, box: [-6, 50, -72, -2], push: 2 },
  atk2: { ...MOVES.atk2, dur: 17, at: [0, 1, 3, 6, 9, 13], hit: [3, 7], next: 8, box: [-6, 48, -82, -2], push: 1.8 },
  atk3: { ...MOVES.atk3, dur: 28, at: [0, 2, 4, 7, 10, 14, 18, 23], hit: [7, 11], next: 18, box: [-10, 54, -78, 0], push: 3 },
  sweep: { ...MOVES.sweep, dur: 21, at: [0, 2, 5, 8, 12, 17], hit: [5, 9], next: 13, box: [-20, 50, -22, 2] },
  air: { ...MOVES.air, dur: 17, at: [0, 3, 7, 11], hit: [3, 9], next: 12, box: [-12, 48, -76, 12] },
};
// Thrown weapons: `up` is how high the hand is, `cost` what the strong form takes from the light above a shockwave's worth.
const thrown = (o) => {
  const shot = (up, more) => ({ up, ...o.fly, ...more }), late = o.rest;
  return {
    atk1: { ...MOVES.atk1, box: null, dur: 22, next: 14, push: 0, cd: late, shot: shot(34) },
    atk2: { ...MOVES.atk2, box: null, dur: 22, next: 14, push: 0, cd: late, shot: shot(34) },
    atk3: { ...MOVES.atk3, box: null, push: 0, cd: late + 8, shot: shot(34, { cost: 12 }) },
    sweep: { ...MOVES.sweep, box: null, push: 0, heavy: 0, cd: late, shot: shot(12, { vy: 0, g: 0 }) },
    air: { ...MOVES.air, box: null, cd: late + 4, shot: shot(16, { vy: 2.2 }) },
  };
};
// What each outfit fights with. Melee reaches as far as its box, and thrown things as far as `range` from the hero.
// `range` stays under the 160 px at which a caller notices the hero, so nothing can be struck down unaware.
export const WEAPONS = {
  alim: { name: 'Staff', use: 'Melee. Long swing', moves: MOVES },
  medersa: { name: 'Beads', use: 'Melee. Short and quick', moves: BEADS },
  guerab: { name: 'Water', use: 'Ranged. Stops at one demon', moves: thrown({ rest: 18, fly: { k: 'water', v: 4.6, vy: -0.9, g: 0.075, r: 7, h: 8, range: 115 } }) },
  gnawa: { name: 'Qraqeb', use: 'Ranged. Passes through', moves: thrown({ rest: 24, fly: { k: 'sound', v: 3.6, vy: 0, g: 0, r: 7, h: 13, range: 135, through: 1 } }) },
};
const FORGED = Object.fromEntries(Object.entries(ITEMS).filter(([, it]) => it.fit).map(([k, it]) => [k, forge(WEAPONS[it.fit].moves, it)]));
export const movesOf = (s) => FORGED[s.save.gear[s.save.outfit]] || (WEAPONS[s.save.outfit] || WEAPONS.alim).moves;
const DODGE_WAIT = 34, GLOW = 40, SALT = 66;
// The numbers a buyer compares, read from the rules themselves.
export function numbers(save, fit = save.outfit) {
  const s = { save: { ...save, outfit: fit } }, m = movesOf(s), shot = m.atk3.shot, add = (k) => bonus(s.save, k);
  return { strong: shot ? 2 + (shot.strong || 0) : m.atk3.dmg, reach: shot ? shot.range : m.atk1.box[1], wide: shot ? shot.h * 2 : 0, wait: m.atk1.cd || 0, light: 5 + add('light'), flames: maxHp(s), barrier: BARRIER_COST - add('guard'), dodge: DODGE_WAIT - add('dodge'), climb: Math.round((1 + add('climb')) * 100), glow: GLOW + add('glow'), coin: Math.round((1 + add('coin')) * 100) };
}
export const PW = 7, PH = 46, clampv = (v, a, b) => Math.max(a, Math.min(b, v));
export const overlap = (a, b) => a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2];

export const freshSave = () => ({ lamp: 'gatestop', lit: ['gatestop'], broken: [], picks: [], beaten: [], outfit: 'alim', outfits: ['alim', 'medersa'], met: [], rooms: [], flags: [], intro: false, time: 0, falls: 0, clock: 21 * 60, purse: 30, bag: {}, gear: {}, hand: '', spell: '', sold: {} });

export function createSim(save, opts = {}) {
  const s = { save, opts: { window: 'standard', assist: false, ...opts }, tick: 0, beat: 0, stop: 0, ev: [], foes: [], shots: [], boss: null, locked: false, over: false };
  s.p = { x: 0, y: G, vx: 0, vy: 0, face: 1, st: 'idle', t: 0, hp: MAX_HP, en: 0, ground: true, coyote: 0, inv: 0, dodgeCd: 0, cd: 0, airDodge: true, hold: 0, combo: null, comboT: 0, buf: null, bufT: 0, on: false, buffs: {}, sip: 0, spared: false, hitSet: null, drop: 0, step: 0 };
  spawn(s);
  return s;
}
export function spawn(s) {
  useMap(mapOf(s.save.lamp));
  const l = LAMPS.find((q) => q.id === s.save.lamp) || LAMPS[0], p = s.p;
  Object.assign(p, { x: l.x + 22, y: G, vx: 0, vy: 0, face: 1, st: 'idle', t: 0, hp: maxHp(s), en: Math.max(p.en, 40), inv: 60, buf: null, hold: 0, ground: true, buffs: {}, sip: 0, spared: false });
  wake(s);
}
function wake(s) { s.salt = null; s.day = isDay(s.save.clock); resetFoes(s); s.locked = false; s.stop = 0; stir(s); }
// The Doorkeeper stands up once more when Lalla Zhor has told the last of it.
const again = (s) => MAP.id === 'casa' && s.save.flags.includes('last') && !s.save.flags.includes('lastwon');
export function stir(s) { s.boss = !MAP.boss || s.day || (s.save.beaten.includes(MAP.id) && !again(s)) ? null : makeBoss(again(s) ? { ...MAP.boss, hp: Math.round(MAP.boss.hp * 1.25) } : MAP.boss); }
const doubles = (s) => crewIn(MAP.id, (k) => s.save.flags.includes(k), s.save.beaten).filter((q) => q.double && q.fight);
// Through a door and out of its partner. Answers false when it is locked.
export function useDoor(s, d) {
  const h = s.save.flags; if (d.lock && !h.includes(d.lock)) return false;
  if (d.sets && !h.includes(d.sets)) h.push(d.sets);
  const [m, e] = doorAt(d.to); useMap(m);
  Object.assign(s.p, { x: e.x, y: e.y || G, vx: 0, vy: 0, st: 'idle', t: 0, buf: null, hold: 0, ground: true, drop: 0, inv: Math.max(s.p.inv, 45) });
  wake(s); for (const f of s.foes) if (Math.abs(f.x - e.x) < 200) f.cd = 130; // whoever waits by a door gives you two seconds
  return true;
}
export function resetFoes(s) {
  s.shots = [];
  s.foes = (s.day ? [] : SPAWNS).map((q, i) => ({ id: i, k: q.k, sp: q.sp || 1, twin: q.twin, x: q.x, y: q.y || G, hx: q.x, hy: q.y || G, vx: 0, vy: 0, face: -1, hp: q.hp || (q.k === 'caller' ? 3 : 6), max: q.hp || 0, st: q.k === 'caller' ? 'stand' : 'heap', t: 0, flash: 0, due: 0, n: 0, cd: 60 }));
  for (const q of [...doubles(s), ...(s.day ? [] : hiddenIn(MAP.id))]) s.foes.push({ id: SPAWNS.length + q.row, k: 'ghoul', man: q.id, row: q.row, wild: q.wild, sp: 1, x: q.x, y: G, hx: q.x, hy: G, vx: 0, vy: 0, face: -1, hp: 6, st: 'calm', t: 0, flash: 0, due: 0, n: 0, cd: 60 });
}
// A double fights only if somebody means it: two separate blows, with no demon about that they could have been meant for.
function provoke(s, f) {
  if (s.foes.some((o) => o.hp > 0 && o.st !== 'calm' && o.st !== 'heap' && Math.abs(o.x - f.x) < 220)) return;
  const since = f.struckAt === undefined ? Infinity : s.tick - f.struckAt; if (since < 40) return;
  if (since > 300 || s.day) { f.struckAt = s.tick; emit(s, 'flinch', { x: f.x, y: f.y - 26 }); return; }
  const k = 'hit-' + f.man; if (!f.wild && !s.save.flags.includes(k)) s.save.flags.push(k);
  f.st = 'rouse'; f.t = 0; f.cd = 40; emit(s, 'provoked', { x: f.x, y: f.y });
}
// Day or night falls on the room: demons go with the dark and come back with it, but never within reach of whoever is standing there.
function turn(s) {
  s.day = isDay(s.save.clock); const gone = s.foes.filter((f) => f.st !== 'calm' && f.st !== 'heap'); resetFoes(s); s.foes = s.foes.filter((f) => f.st === 'calm' || Math.abs(f.x - s.p.x) > 170); stir(s);
  for (const f of gone) emit(s, 'fade', { x: f.x, y: f.y - 26 }); emit(s, s.day ? 'dawn' : 'dusk', { x: s.p.x, y: s.p.y });
}
// The switch. A guardian's fight has to be finished in the dark it began in.
export function turnClock(s) { if (s.locked || s.p.hp <= 0) return false; s.save.clock = turned(s.save.clock); turn(s); return true; }
const makeBoss = (o) => ({ k: o.k, o, x: o.x, y: 0, vy: 0, hide: 0, blows: [], waves: [], st: 'sleep', t: 0, hp: o.hp, max: o.hp, phase: 1, posture: 0, face: -1, flash: 0, i: 0, due: 0, hits: 0, cols: [], walk: 0, plate: !!o.plate, wave: { x: 0, live: false }, hands: o.k !== 'keeper' ? [] : [0, 1].map((n) => ({ n, x: o.x + (n ? 60 : -60), y: G - 40, kind: 'palm', hot: 0, down: 0, live: false })) });

export const emit = (s, t, o = {}) => s.ev.push({ t, ...o });
const solids = (s) => {
  const a = SOLIDS.concat(VEILS.filter((v) => !s.save.broken.includes(v.id)));
  for (const g of MAP.gates) if (!s.save.flags.includes(g.id)) a.push(g);
  if (s.locked) a.push({ x: ARENA.x0 - 16, y: -400, w: 12, h: 900 });
  return a;
};
export const beatError = (beat) => Math.abs(beat - Math.round(beat)) * SPB;
const win = (s) => WINDOWS[s.opts.window];
const gain = (s, n) => { s.p.en = clampv(s.p.en + n, 0, 100); };

const STEP = 5; // how high a painted step may be and still be walked up
function move(s, b, w, h) {
  const sol = solids(s);
  b.x += b.vx; const over = (r) => b.x + w > r.x && b.x - w < r.x + r.w;
  if (b.vy >= 0) for (const r of sol) if (r.step && over(r) && b.y > r.y && b.y - r.y <= STEP) b.y = r.y;
  for (const r of sol) if (over(r) && b.y > r.y && b.y - h < r.y + r.h) { b.x = b.vx > 0 || (b.vx === 0 && b.x < r.x + r.w / 2) ? r.x - w : r.x + r.w + w; b.vx = 0; }
  const py = b.y; b.y += b.vy; let g = false;
  for (const r of sol) if (b.x + w > r.x && b.x - w < r.x + r.w && b.y > r.y && b.y - h < r.y + r.h) { if (py <= r.y + 0.01) { b.y = r.y; b.vy = 0; g = true; } else if (b.vy < 0) { b.y = r.y + r.h + h; b.vy = 0; } }
  if (b.vy >= 0 && !b.drop) for (const l of LEDGES) if (b.x + w > l.x && b.x - w < l.x + l.w && py <= l.y + 0.01 && b.y >= l.y) { b.y = l.y; b.vy = 0; g = true; }
  // walking down painted steps keeps the feet on them
  if (!g && b.ground && b.vy >= 0) { const y = Math.min(...sol.filter((r) => over(r) && r.y > b.y && r.y - b.y <= STEP).map((r) => r.y)); if (y < Infinity) { b.y = y; b.vy = 0; g = true; } }
  return g;
}

// Every blow aimed at the player is settled here.
export function strikePlayer(s, o) {
  const p = s.p;
  if (p.hp <= 0 || p.st === 'down') return 'miss';
  if (p.st === 'dodge' && p.t >= 1 && p.t <= 16) { if (!p.slip) { p.slip = true; gain(s, 6); emit(s, 'slip', { x: p.x, y: p.y - 24 }); } return 'dodge'; }
  if (p.inv > 0 || (p.st === 'shock' && p.t < 14)) return 'dodge';
  if (o.parry && p.st === 'parry' && p.t <= win(s).parry) {
    const perfect = p.t <= 6 || s.opts.assist;
    p.face = o.x < p.x ? -1 : 1; p.parried = true; p.inv = 16; p.vx = -p.face * 1.4; s.stop = perfect ? 9 : 6;
    gain(s, perfect ? 30 : 20); emit(s, 'parry', { x: p.x + p.face * 18, y: p.y - 34, perfect });
    return 'parry';
  }
  if (p.st === 'guard' && p.en > 0) {
    p.en = Math.max(0, p.en - BARRIER_COST + bonus(s.save, 'guard')); p.inv = 14; p.vx = (o.x < p.x ? 1 : -1) * 2; s.stop = 4; emit(s, 'guard', { x: p.x, y: p.y - 28 });
    if (p.en <= 0) set(p, 'idle');
    return 'guard';
  }
  if (p.buffs.ward) { delete p.buffs.ward; p.inv = 72; s.stop = 4; emit(s, 'guard', { x: p.x, y: p.y - 28 }); return 'guard'; }
  if (p.hp === 1 && !p.spared && bonus(s.save, 'last')) { p.spared = true; p.hp++; emit(s, 'mend', { x: p.x, y: p.y - 30 }); }
  p.hp--; p.inv = 72; p.vx = (o.x < p.x ? 1 : -1) * 3.2; p.vy = p.ground ? -2 : -1; p.buf = null; p.hold = 0; s.stop = 7;
  set(p, p.hp <= 0 ? 'down' : 'hurt'); emit(s, 'hurt', { x: p.x, y: p.y - 28 });
  if (p.hp <= 0) { emit(s, 'down', { x: p.x, y: p.y }); s.save.falls++; }
  return 'hit';
}
const set = (p, st) => { p.st = st; p.t = 0; };
// Ladders, ropes, rough brick and stairs. A climb is a line from its top (x, y) to its foot (x1, y1), as slanted as the painted one.
// Its top always meets a ledge; so does its foot, unless it hangs.
// base: where the painted steps stop, when the picture has open floor between them and the walking line.
export const climbX = (c, y) => c.x + ((c.x1 ?? c.x) - c.x) * clampv((y - c.y) / (c.y1 - c.y), 0, 1);
// The nearest one within reach that leads the way asked for: -1 up, 1 down.
export const climbAt = (s, dir) => {
  const p = s.p, far = (c) => Math.abs(p.x - climbX(c, p.y));
  return MAP.climbs.filter((c) => far(c) < 14 && (!c.need || s.save.flags.includes(c.need)) && (dir < 0 ? p.y > c.y + 1 && p.y - PH < c.y1 : p.ground && Math.abs(p.y - c.y) < 2)).sort((a, b) => far(a) - far(b))[0];
};
function climb(s, inp) {
  const p = s.p, c = p.way, along = c.k === 'stairs' && inp.x ? Math.sign((c.x - (c.x1 ?? c.x)) * inp.x) : 0, dy = inp.up || (!inp.down && along > 0) ? -1.9 * (1 + bonus(s.save, 'climb')) : inp.down || along < 0 ? 2.4 : 0;
  p.vx = p.vy = 0; p.ground = false; if (p.buf !== 'jump') p.buf = null;
  if (p.buf === 'jump' || p.buf === 'dodge') { p.buf = null; p.noClimb = 16; if (inp.x) p.face = Math.sign(inp.x); p.vx = inp.x * 2.4; p.vy = inp.down ? 0 : -4.6; set(p, inp.down ? 'fall' : 'rise'); emit(s, 'jump', { x: p.x, y: p.y }); return; }
  p.y += dy; p.step += Math.abs(dy); if (p.step > 24) { p.step -= 24; emit(s, 'step', { x: p.x, y: p.y }); }
  if (dy && c.k === 'stairs' && c.x1 !== undefined && c.x1 !== c.x) p.face = Math.sign(c.x - c.x1) * -Math.sign(dy);
  p.x += clampv(climbX(c, p.y) - p.x, -3.5, 3.5);
  if (p.y >= c.y1 && c.hang && dy > 0) { p.noClimb = 16; return set(p, 'fall'); }
  // near the foot a step to the side is enough to be off
  if (p.y <= c.y || (p.y >= c.y1 && !c.hang) || (inp.x && !inp.up && !along && !c.hang && c.y1 - p.y < 12)) { p.y = p.y <= c.y ? c.y : c.y1; p.ground = true; p.airDodge = true; set(p, 'idle'); }
}
const GRAB = 13; // how far under a lip his hands still reach it
const FREE = new Set(['idle', 'run', 'rise', 'fall', 'land']);

function startMove(s, name) {
  const p = s.p, m = movesOf(s)[name];
  set(p, name); p.hitSet = new Set(); p.buf = null;
  p.on = s.opts.assist || !!p.buffs.beat || p.pressErr <= win(s).beat; p.cd = m.cd || 0;
  if (p.ground && m.push) p.vx = p.face * m.push;
  emit(s, 'swing', { x: p.x, y: p.y - 30, heavy: !!m.heavy, on: p.on });
}

function player(s, inp) {
  const p = s.p, w = win(s);
  p.t++; if (p.inv) p.inv--; if (p.dodgeCd) p.dodgeCd--; if (p.cd) p.cd--; if (p.comboT) p.comboT--; if (p.drop) p.drop--; if (p.bufT && !--p.bufT) p.buf = null;
  p.hold = inp.atk ? p.hold + 1 : 0;
  if (p.sip) p.sip--; for (const k in p.buffs) if (!--p.buffs[k]) delete p.buffs[k];
  const glow = GLOW + bonus(s.save, 'glow'); if (p.en < glow && p.st !== 'guard') p.en = Math.min(glow, p.en + 0.05);
  if (p.st === 'down') { p.vx *= 0.86; p.vy += 0.3; p.ground = move(s, p, PW, PH); if (p.t === 130) emit(s, 'respawn'); return; }
  if (p.noClimb) p.noClimb--; if (p.noGrab) p.noGrab--;
  if (p.st === 'climb') return climb(s, inp);
  const c = !p.noClimb && !s.locked && FREE.has(p.st) && (inp.up ? climbAt(s, -1) : inp.down && !p.buf && climbAt(s, 1));
  if (c) { if (!inp.up) p.y = c.y + 3; p.step = 0; p.way = c; set(p, 'climb'); return climb(s, inp); }

  const m = movesOf(s)[p.st], steer = inp.x;
  // cancels: dodge and parry always answer quickly, strikes chain once the blow has landed
  const loose = FREE.has(p.st) || (m && p.t >= m.hit[1]) || (p.st === 'parry' && (p.parried || p.t > w.parry + 4)) || p.st === 'guard' || p.st === 'charge' || (p.st === 'hurt' && p.t > 14) || (p.st === 'dodge' && p.t > 15);
  const canHit = FREE.has(p.st) || (m && p.t >= m.next) || (p.st === 'parry' && (p.parried || p.t > w.parry + 6)) || (p.st === 'dodge' && p.t > 12) || (p.st === 'hurt' && p.t > 18);
  if (p.buf === 'dodge' && loose && !p.dodgeCd && (p.ground || p.airDodge)) {
    if (steer) p.face = Math.sign(steer);
    set(p, 'dodge'); p.buf = null; p.dodgeCd = DODGE_WAIT - bonus(s.save, 'dodge'); p.slip = false; if (!p.ground) p.airDodge = false; p.vx = p.face * 5.4; emit(s, 'dodge', { x: p.x, y: p.y });
  } else if (p.buf === 'parry' && loose && p.st !== 'guard') {
    if (steer) p.face = Math.sign(steer);
    set(p, 'parry'); p.buf = null; p.parried = false; emit(s, 'raise', { x: p.x, y: p.y });
  } else if (p.buf === 'atk' && canHit && !p.cd) {
    if (steer) p.face = Math.sign(steer);
    startMove(s, !p.ground ? 'air' : inp.down ? 'sweep' : m && m.then !== 'air' ? m.then : p.comboT && p.combo ? p.combo : 'atk1');
  } else if (p.buf === 'jump' && (loose || p.st === 'charge') && (p.ground || p.coyote > 0)) {
    if (inp.down && LEDGES.some((l) => Math.abs(p.y - l.y) < 1 && p.x + PW > l.x && p.x - PW < l.x + l.w)) { p.drop = 9; p.noGrab = 26; p.y += 1; }
    else { p.vy = -6.25; emit(s, 'jump', { x: p.x, y: p.y }); }
    p.buf = null; p.ground = false; p.coyote = 0; set(p, 'rise');
  }

  const st = p.st, m0 = movesOf(s)[st];
  if (m0) {
    const mv = m0;
    p.vx *= p.ground ? 0.86 : 0.985;
    if (st === 'air') { p.vx += steer * 0.12; p.vx = clampv(p.vx, -2.7, 2.7); if (p.ground) set(p, 'land'); }
    if (p.t >= mv.hit[0] && p.t <= mv.hit[1] && p.st === st) { if (mv.shot) { if (p.t === mv.hit[0]) launch(s, mv); } else playerHits(s, mv); }
    if (p.t >= mv.dur) { p.combo = mv.then; p.comboT = 16; set(p, 'idle'); }
  } else if (st === 'dodge') {
    p.vx = p.face * (p.t < 12 ? 5.4 - p.t * 0.16 : 3.4 - (p.t - 12) * 0.3); if (p.t < 12) p.vy = Math.min(p.vy, 0.4);
    if (p.t >= 21) set(p, p.ground ? 'idle' : 'fall');
  } else if (st === 'parry') {
    p.vx *= 0.8;
    if (inp.parry && p.t > 14 && !p.parried && p.en >= 15) { set(p, 'guard'); emit(s, 'barrier', { x: p.x, y: p.y - 26 }); }
    else if (p.t >= w.parry + 12) set(p, 'idle');
  } else if (st === 'guard') {
    p.vx *= 0.8; p.en -= 0.3; if (!inp.parry || p.en <= 0) { p.en = Math.max(0, p.en); set(p, 'idle'); }
  } else if (st === 'charge') {
    p.vx *= 0.8;
    if (p.t === 36) emit(s, 'charged', { x: p.x, y: p.y - 40 });
    if (!inp.atk) { if (p.t >= 36) { set(p, 'shock'); p.en -= SHOCK_COST; p.hitSet = new Set(); emit(s, 'shockup', { x: p.x, y: p.y }); } else set(p, 'idle'); }
  } else if (st === 'shock') {
    p.vx *= 0.7;
    if (p.t === 9) shockwave(s);
    if (p.t >= 30) set(p, 'idle');
  } else if (st === 'hurt') { p.vx *= 0.93; if (p.t >= 24) set(p, p.ground ? 'idle' : 'fall'); }
  else {
    // grounded inertia: quick to start, a little weight when stopping or turning
    const max = 2.75, ac = p.ground ? (Math.sign(steer) !== Math.sign(p.vx) && p.vx ? 0.52 : 0.3) : 0.22;
    if (steer) { p.vx = clampv(p.vx + steer * ac, -Math.max(max, Math.abs(p.vx) - 0.2), Math.max(max, Math.abs(p.vx) - 0.2)); p.face = Math.sign(steer); } else p.vx *= p.ground ? 0.8 : 0.95;
    if (Math.abs(p.vx) < 0.08) p.vx = 0;
    if (p.ground) {
      if (p.hold > 24) {
        if (s.save.picks.includes('resonance') && p.en >= SHOCK_COST) { set(p, 'charge'); emit(s, 'chargeup', { x: p.x, y: p.y }); }
        else if (p.hold === 26 && s.save.picks.includes('resonance')) emit(s, 'dry', { x: p.x, y: p.y - 40 });
      }
      if (FREE.has(p.st)) { if (p.st === 'land' && p.t < 7 && !steer) ; else { const n = Math.abs(p.vx) > 0.5 && steer ? 'run' : 'idle'; if (p.st !== n) set(p, n); } }
      if (p.st === 'run') { p.step += Math.abs(p.vx); if (p.step > 38) { p.step -= 38; emit(s, 'step', { x: p.x, y: p.y }); } }
    } else if (p.st !== 'rise' && p.vy < 0) set(p, 'rise'); else if (p.vy >= 0 && p.st !== 'fall') set(p, 'fall');
  }
  // variable jump height, soft apex, faster fall
  if (!(p.st === 'dodge' && p.t < 12)) p.vy += p.vy < 0 ? (inp.jump || p.st === 'hurt' ? 0.3 : 0.72) : Math.abs(p.vy) < 0.8 ? 0.22 : 0.36;
  p.vy = Math.min(p.vy, 7.5);
  // a jump that falls just short of a ledge ends with hands on its lip, and he pulls himself up
  if (!p.ground && !p.noGrab && !inp.down && (steer || inp.up || inp.jump) && FREE.has(p.st) && p.vy > -1) { const l = LEDGES.find((q) => p.y > q.y && p.y - q.y <= GRAB && p.x + PW > q.x && p.x - PW < q.x + q.w); if (l) { p.vy = 0; p.y = Math.max(l.y, p.y - 3); } }
  const was = p.ground, fell = p.vy;
  p.ground = move(s, p, PW, PH);
  if (p.ground) { p.coyote = 6; p.airDodge = true; if (!was) { emit(s, 'land', { x: p.x, y: p.y, v: fell }); if (FREE.has(p.st)) set(p, 'land'); } } else if (p.coyote) p.coyote--;
  p.x = clampv(p.x, 12, WORLD_W - 24);
}

const foeBox = (f) => (f.k === 'caller' ? [f.x - 13, f.x + 13, f.y - 62, f.y] : [f.x - 14, f.x + 14, f.y - (f.st === 'heap' ? 22 : 46), f.y]);
// Something solid stands between the two at both heights. A low crate does not count: a blow goes over it.
const walled = (s, x0, y0, x1, y1) => { const a = Math.min(x0, x1), b = Math.max(x0, x1), W = solids(s).filter((r) => r.x < b && r.x + r.w > a); return [y0, y1].every((y) => W.some((r) => y > r.y && y < r.y + r.h)); };
// Settles a blow in box `a`, swung or thrown, and answers with what it touched. `o.seen` holds whoever this blow has already struck.
function touch(s, a, o) {
  const got = []; // the first in line comes first, for things that stop there
  for (const f of [...s.foes].sort((m, n) => (m.x - n.x) * o.dir)) if (f.hp > 0 && !o.seen.has(f) && overlap(a, foeBox(f)) && !walled(s, o.x, o.y, f.x, f.y - 24)) { o.seen.add(f); if (f.st === 'calm') { provoke(s, f); continue; } hurtFoe(s, f, o.dmg, o.heavy, o.dir, o.thrown); got.push('foe'); if (o.one) return got; }
  for (const q of s.shots) if (q.own === 'foe' && !q.dead && overlap(a, [q.x - 5, q.x + 5, q.y - 5, q.y + 5]) && !walled(s, o.x, o.y, q.x, q.y)) { q.dead = true; emit(s, 'snuff', { x: q.x, y: q.y }); got.push('fire'); if (o.one) return got; }
  const B = s.boss;
  if (B && B.hp > 0 && B.st !== 'sleep' && B.st !== 'turn' && B.st !== 'intro' && B.hide < 0.5) for (const t of [B, ...B.hands.filter((h) => h.down)]) {
    const bx = t === B ? [B.x - (B.o.w || 40), B.x + (B.o.w || 40), G - B.y - (B.o.h || 136), G - B.y] : [t.x - 24, t.x + 24, t.y - 22, t.y + 22];
    if (!o.seen.has('boss') && overlap(a, bx)) { o.seen.add('boss'); hurtBoss(s, o.dmg, clampv(o.at, bx[0], bx[1]), t === B ? o.y : t.y, o.dir); got.push('boss'); }
  }
  return got;
}
function playerHits(s, mv) {
  const p = s.p, b = mv.box, a = p.face > 0 ? [p.x + b[0], p.x + b[1], p.y + b[2], p.y + b[3]] : [p.x - b[1], p.x - b[0], p.y + b[2], p.y + b[3]];
  if (!touch(s, a, { seen: p.hitSet, dmg: mv.dmg + (p.buffs.henna ? 1 : 0), heavy: mv.heavy, dir: p.face, x: p.x, y: p.y - 36, at: p.x + p.face * 40 }).some((k) => k !== 'fire')) return;
  gain(s, (p.on ? 11 : 5) + bonus(s.save, 'light')); s.stop = mv.heavy ? 6 : 3; if (p.st === 'air') p.vy = Math.min(p.vy, -2.2); if (p.on) emit(s, 'onbeat', { x: p.x + p.face * 44, y: p.y - 32 });
}
// ---- what the guerab and the Gnawa musician send out ----
function launch(s, mv) {
  const p = s.p, o = mv.shot, strong = !!o.cost && p.en >= SHOCK_COST + o.cost; if (strong) p.en -= o.cost;
  const q = { own: 'hero', k: o.k, x: p.x, y: p.y - o.up, x0: p.x, vx: p.face * o.v, vy: o.vy, g: o.g, r: o.r, h: strong ? o.h + 4 : o.h, range: o.range, through: o.through, strong, dmg: (strong ? 2 + (o.strong || 0) : 1) + (p.buffs.henna ? 1 : 0), on: p.on, seen: new Set(), life: 90 };
  s.shots.push(q); emit(s, 'throw', { x: p.x + p.face * 20, y: q.y, k: q.k });
  // it leaves the body, not the hand, so nothing standing close is skipped and no thin wall is reached through
  fly(s, q, p.face * 18, 0);
}
function fly(s, q, dx, dy) {
  const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 3), dir = Math.sign(q.vx), sol = solids(s), end = () => { q.dead = true; emit(s, 'burst', { x: q.x, y: Math.min(q.y, G - 2), k: q.k }); };
  for (let i = 0; i < n; i++) {
    q.x += dx / n; q.y += dy / n;
    if (q.y > G || sol.some((r) => q.x > r.x && q.x < r.x + r.w && q.y > r.y && q.y < r.y + r.h)) return end();
    const got = touch(s, [q.x - q.r, q.x + q.r, q.y - q.h, q.y + q.h], { seen: q.seen, dmg: q.dmg, heavy: q.strong, dir, x: q.x, y: q.y, at: q.x, thrown: !q.strong, one: !q.through });
    if (got.some((k) => k !== 'fire') && !q.paid) { q.paid = true; gain(s, q.on ? 6 : 3); s.stop = Math.max(s.stop, q.strong ? 4 : 2); if (q.on) emit(s, 'onbeat', { x: q.x, y: q.y }); }
    if (got.length && (!q.through || got.includes('boss') || got.includes('fire'))) return end();
    if ((q.x - q.x0) * dir >= q.range) return end();
  }
}
// Changing clothes ends whatever the old weapon was doing. The wait before the next blow stays.
export function wear(s, k) {
  if (!WEAPONS[k] || !s.save.outfits.includes(k)) return false;
  if (k === s.save.outfit) return true;
  const p = s.p; if (movesOf(s)[p.st] || p.st === 'charge') set(p, p.ground ? 'idle' : 'fall');
  Object.assign(p, { buf: null, bufT: 0, combo: null, comboT: 0, hold: 0, hitSet: null }); s.shots = s.shots.filter((q) => q.own !== 'hero');
  s.save.outfit = k; return true;
}
// Demons carry what they took from people. Nobody is paid for striking somebody down who was only standing there.
const earn = (s, n, x, y) => { n = Math.round(n * (1 + bonus(s.save, 'coin'))); s.save.purse += n; emit(s, 'coins', { x, y, n }); };
function reward(s, f) { earn(s, f.k === 'caller' ? 6 : f.twin ? 7 : 4, f.x, f.y); if (f.id % 3 === 0) find(s.save, f.k === 'caller' ? 'cinder' : 'horn'); }
// Anything drunk or cast answers with why it did not work, or with nothing when it did.
export function use(s, id) {
  const p = s.p, it = ITEMS[id], spell = it?.kind === 'spell';
  if (!it || !count(s.save, id) || (!spell && it.kind !== 'drink')) return 'There is none left';
  if (p.hp <= 0 || p.sip || p.st === 'hurt' || p.st === 'climb') return 'Not now';
  if (it.heal && p.hp >= maxHp(s)) return 'Every flame is lit already';
  if (it.fill && p.en >= 100) return 'You are full of light already';
  if (spell && p.en < it.cost) return `It takes ${it.cost} light. You have ${Math.floor(p.en)}`;
  if (spell) p.en -= it.cost; else spend(s.save, id);
  p.sip = 45; if (it.heal) p.hp = Math.min(maxHp(s), p.hp + it.heal); if (it.fill) gain(s, it.fill); if (it.buff) p.buffs[it.buff] = it.secs * 60;
  if (id === 'salt') s.salt = { x: p.x, y: p.y, t: it.secs * 60 };
  if (id === 'smoke') for (const f of s.foes) if (f.hp > 0 && f.st !== 'calm' && f.st !== 'heap' && Math.abs(f.x - p.x) < 120 && Math.abs(f.y - p.y) < 90) { f.st = 'daze'; f.t = 0; }
  emit(s, 'used', { id, x: p.x, y: p.y - 26 }); return '';
}
export const quick = (s, id) => { const no = id ? use(s, id) : 'Nothing is ready. Choose something in the bag'; if (no) emit(s, 'cannot', { x: s.p.x, y: s.p.y, why: no }); };
// Taking off something warm can leave more flames than there is room for.
export const dress = (s, id) => { const no = equip(s.save, id); s.p.hp = Math.min(s.p.hp, maxHp(s)); return no; };
// A ring of salt lies where it was poured. The small ones cannot step over it, nor can what they throw. Guardians do not notice it.
function salted(s) {
  const q = s.salt; if (!q) return; if (--q.t <= 0) { s.salt = null; return; }
  if (q.t % 12 === 0) for (const d of [-SALT, SALT]) emit(s, 'grain', { x: q.x + d, y: q.y - 2 });
  for (const f of s.foes) if (f.hp > 0 && f.st !== 'calm' && Math.abs(f.y - q.y) < 30 && Math.abs(f.x - q.x) < SALT) { f.vx = 0; f.x += (f.x < q.x ? -1 : 1) * 3; }
  for (const o of s.shots) if (o.own === 'foe' && o.from !== s.boss && Math.abs(o.x - q.x) < SALT && Math.abs(o.y - q.y + 30) < 50) { o.dead = true; emit(s, 'snuff', { x: o.x, y: o.y }); }
}
function hurtFoe(s, f, dmg, heavy, dir, thrown) {
  f.hp -= dmg; f.flash = 6; emit(s, 'hit', { x: f.x - dir * 6, y: f.y - (f.k === 'caller' ? 36 : 26), heavy, dir });
  if (f.hp <= 0) { emit(s, 'banish', { x: f.x, y: f.y - 26, k: f.k, f }); gain(s, 8); if (!f.man) reward(s, f); if (f.man && !f.wild) { s.save.flags.push('dead-' + f.man); emit(s, 'mandown', { x: f.x, y: f.y, id: f.man }); } return; }
  if (f.st === 'heap') { f.st = 'stalk'; f.t = 0; }
  if (f.st === 'daze') { f.vx = dir * 1; return; }
  if (thrown) return; // a light throw stings but does not stop it, or it could be held at a distance for ever
  if (heavy || f.st !== 'wind') { f.st = 'hurt'; f.t = heavy ? -14 : 0; f.vx = dir * (heavy ? 3.6 : 1.9); }
}
export function hurtBoss(s, dmg, x, y, dir = s.p.face) {
  const B = s.boss; if (B.st === 'dying') return;
  if (B.plate && B.st !== 'daze') dmg /= 2; // gilded: only a dazed Warden takes full blows
  B.hp -= B.st === 'daze' ? dmg * 2 : dmg; B.flash = 5; B.hurtAt = s.tick; emit(s, 'hit', { x, y, dir, stone: true, heavy: dmg > 1 });
  if (B.hp <= 0) { B.hp = 0; B.st = 'dying'; B.t = 0; s.shots = []; s.p.inv = 400; emit(s, 'bossfall', { x: B.x, y: G - 70 }); } else if (B.phase === 1 && B.hp <= B.max / 2) { B.phase = 2; B.st = 'turn'; B.t = 0; B.posture = 0; B.i = 0; rest(B); emit(s, 'turn', { x: B.x, y: G - 70 }); }
}
function shockwave(s) {
  const p = s.p; emit(s, 'shock', { x: p.x, y: p.y - 14 }); s.stop = 5;
  for (const f of s.foes) if (f.hp > 0 && f.st !== 'calm' && Math.abs(f.x - p.x) < 130 && Math.abs(f.y - p.y) < 90) hurtFoe(s, f, 5, true, Math.sign(f.x - p.x) || 1);
  for (const q of s.shots) if (q.own === 'foe' && Math.hypot(q.x - p.x, q.y - p.y) < 130) q.dead = true;
  for (const v of VEILS) if (!s.save.broken.includes(v.id) && Math.abs(v.x + 5 - p.x) < 100 && p.y > v.y) { s.save.broken.push(v.id); emit(s, 'veil', { x: v.x + 5, y: v.y + v.h / 2, id: v.id }); }
  const B = s.boss;
  if (B && Math.abs(B.x - p.x) < 170 && !['sleep', 'turn', 'intro', 'dying'].includes(B.st)) { hurtBoss(s, 5, B.x, G - 60); posture(s, 1); }
}

// A blow lands on a beat at least `lead` beats away that no other foe has claimed.
export function claimBeat(s, lead, self) {
  let d = Math.ceil(s.beat + lead);
  while (s.foes.some((f) => f !== self && f.hp > 0 && f.st === 'wind' && f.due === d)) d++;
  return d;
}
function foes(s) {
  const p = s.p, shut = [...VEILS.filter((v) => !s.save.broken.includes(v.id)), ...MAP.gates.filter((g) => !s.save.flags.includes(g.id))];
  if (s.foes.some((f) => f.st === 'calm')) { const here = doubles(s); s.foes = s.foes.filter((f) => f.st !== 'calm' || f.wild || here.some((q) => q.id === f.man && q.x === f.x)); }
  for (const f of s.foes) {
    if (f.hp <= 0 || f.st === 'calm') continue;
    f.t++; if (f.flash) f.flash--;
    const dx = p.x - f.x, dy = p.y - f.y, near = Math.abs(dx) < 280 && p.st !== 'down' && !shut.some((v) => (f.x > v.x) !== (p.x > v.x));
    if (f.k === 'ghoul') {
      const aware = near && Math.abs(dy) < 70;
      if (f.st === 'heap') { if (aware && Math.abs(dx) < 150) { f.st = 'rouse'; f.t = 0; emit(s, 'rouse', { x: f.x, y: f.y }); } }
      else if (f.st === 'rouse') { f.face = Math.sign(dx) || 1; if (f.t > 26) { f.st = 'stalk'; f.t = 0; f.cd = Math.max(f.cd, 14); } }
      else if (f.st === 'stalk') {
        if (f.cd) f.cd--;
        if (Math.abs(dx) > 6) f.face = Math.sign(dx);
        const crowd = s.foes.some((o) => o !== f && o.hp > 0 && o.k === f.k && (o.st === 'wind' || o.st === 'strike') && Math.abs(o.x - f.x) < 160), want = !aware ? 0 : crowd ? 92 : 44;
        f.vx = !aware ? 0 : Math.abs(dx) > want + 6 ? f.face * 1.15 * f.sp : Math.abs(dx) < want - 14 ? -f.face * 0.7 : 0;
        if (aware && !crowd && !f.cd && Math.abs(dx) < 58) { f.st = 'wind'; f.t = 0; f.n = f.twin ? 2 : 1; f.alt = 0; f.due = claimBeat(s, 1.1, f); f.from = s.beat; emit(s, 'wind', { x: f.x, y: f.y }); }
      } else if (f.st === 'wind') { f.vx = 0; if (s.beat < f.due - 0.35 && Math.abs(dx) > 6) f.face = Math.sign(dx); if (s.beat >= f.due) { f.st = 'strike'; f.t = 0; f.struck = false; f.vx = f.face * 3.4; emit(s, 'slash', { x: f.x, y: f.y - 24 }); } }
      else if (f.st === 'strike') {
        f.vx *= 0.8;
        // the blow bites two ticks after the beat, so a slightly late parry still counts
        if (!f.struck && f.t >= 2 && f.t <= 7 && overlap([Math.min(f.x, f.x + f.face * 56), Math.max(f.x, f.x + f.face * 56), f.y - 54, f.y], [p.x - PW, p.x + PW, p.y - PH, p.y])) {
          f.struck = true; const r = strikePlayer(s, { x: f.x, parry: true });
          if (r === 'parry') { f.st = 'daze'; f.t = 0; f.vx = -f.face * 2.6; }
        }
        if (f.st === 'strike' && f.t > 14) { if (--f.n > 0) { f.st = 'wind'; f.alt = 1; f.t = 20; f.from = f.due; f.due += 1; if (f.due < s.beat + 0.3) f.due = Math.ceil(s.beat + 0.3); } else if (f.t > 44) { f.st = 'stalk'; f.t = 0; f.cd = 34 + ((f.id * 17) % 30); } else f.n = 0; }
      } else if (f.st === 'hurt') { f.vx *= 0.86; if (f.t > 16) { f.st = 'stalk'; f.t = 0; f.cd = 20; } }
      else if (f.st === 'daze') { f.vx *= 0.88; if (f.t > 80) { f.st = 'stalk'; f.t = 0; f.cd = 30; } }
    } else {
      f.face = Math.sign(dx) || 1; if (f.cd) f.cd--;
      const aware = near && Math.abs(dy) < 190 && Math.abs(p.x - f.hx) < 160, far = Math.abs(dx); // each one guards its own patch
      if (f.st === 'stand') {
        // keeps its distance on foot: gives ground when crowded, closes when out of range
        f.vx = !aware ? 0 : far < 62 ? -f.face * 0.75 : far > 120 ? f.face * 0.6 : 0;
        if (Math.abs(f.x + f.vx - f.hx) > 40) f.vx = 0;
        if (aware && !f.cd && far < 185) { f.st = 'wind'; f.t = 0; f.due = claimBeat(s, 1.2, f); f.from = s.beat; emit(s, 'kindle', { x: f.x, y: f.y - 60 }); }
      } else if (f.st === 'wind') {
        f.vx = 0;
        if (s.beat >= f.due) { const x = f.x + f.face * 18, y = f.y - 46, a = Math.atan2(p.y - 28 - y, p.x - x); s.shots.push({ x, y, vx: Math.cos(a) * 2.9, vy: Math.sin(a) * 2.9, own: 'foe', from: f, life: 150 }); f.st = 'cast'; f.t = 0; f.cd = 105; emit(s, 'spit', { x, y }); }
      } else { f.vx *= 0.88; if (f.t > (f.st === 'daze' ? 90 : 24)) { f.st = 'stand'; f.t = 0; f.cd = Math.max(f.cd, 50); } }
    }
    f.vy = Math.min(7, f.vy + 0.34); const ox = f.x; move(s, f, 11, 40);
    // stay on the ledge it was raised on
    if (f.hy0 === undefined) f.hy0 = f.y;
    if (f.y > f.hy0 + 4) f.x = ox;
    const lg = LEDGES.find((l) => l.y === f.hy0 && f.hx >= l.x && f.hx <= l.x + l.w); if (lg) f.x = clampv(f.x, lg.x + 12, lg.x + lg.w - 12);
  }
  s.foes = s.foes.filter((f) => f.hp > 0);
}
function shots(s) {
  const p = s.p;
  for (const q of s.shots) {
    if (q.dead) continue;
    q.life--;
    if (q.own === 'hero') { q.vy += q.g; fly(s, q, q.vx, q.vy); if (q.life <= 0) q.dead = true; continue; }
    if (q.own === 'p') { const f = q.from; if (f === s.boss && f.hp > 0) { const by = bossY(f) - 50, a = Math.atan2(by - q.y, f.x - q.x); q.vx = Math.cos(a) * 6.4; q.vy = Math.sin(a) * 6.4; if (Math.hypot(f.x - q.x, by - q.y) < 24) { q.dead = true; hurtBoss(s, 3, q.x, q.y); posture(s, 1); } } else if (f.hp > 0) { const fy = f.y - 36, a = Math.atan2(fy - q.y, f.x - q.x); q.vx = Math.cos(a) * 6.4; q.vy = Math.sin(a) * 6.4; if (Math.hypot(f.x - q.x, fy - q.y) < 14) { q.dead = true; hurtFoe(s, f, 3, true, Math.sign(q.vx)); } } }
    q.x += q.vx; q.y += q.vy;
    if (q.own === 'foe' && overlap([q.x - 4, q.x + 4, q.y - 4, q.y + 4], [p.x - PW - 2, p.x + PW + 2, p.y - PH, p.y])) {
      const r = strikePlayer(s, { x: q.x, parry: true });
      if (r === 'parry') { q.own = 'p'; q.life = 200; } else if (r === 'hit' || r === 'guard') q.dead = true;
    }
    if (q.life <= 0 || q.y > G || solids(s).some((r) => q.x > r.x && q.x < r.x + r.w && q.y > r.y && q.y < r.y + r.h)) { q.dead = true; emit(s, 'snuff', { x: q.x, y: Math.min(q.y, G - 2) }); }
  }
  s.shots = s.shots.filter((q) => !q.dead);
}

// ---- The Doorkeeper ----
export const PATTERN = { 1: ['slam', 'sweep', 'knock'], 2: ['slam', 'rain', 'knock', 'sweep'] };
export const rest = (B) => { B.wave.live = false; B.blows = []; B.waves = []; B.cols = []; B.y = 0; B.hide = 0; B.hands.forEach((h) => { h.live = false; h.down = 0; h.hot = 0; h.kind = 'palm'; }); };
export function posture(s, n) {
  const B = s.boss; if (['daze', 'turn', 'dying', 'sleep', 'intro'].includes(B.st)) return;
  B.posture += n; if (B.posture >= 3) { B.posture = 0; B.st = 'daze'; B.t = 0; rest(B); emit(s, 'daze', { x: B.x, y: G - 80 }); }
}
const ease = (h, x, y, k, cap = 9) => { h.x += clampv((x - h.x) * k, -cap, cap); h.y += clampv((y - h.y) * k, -cap, cap); };
function boss(s) {
  const B = s.boss, p = s.p; if (!B) return;
  B.t++; if (B.flash) B.flash--;
  const P = [p.x - PW, p.x + PW, p.y - PH, p.y], idleHand = (h) => ease(h, B.x + (h.n ? 62 : -62), G - 38 + Math.sin(s.tick * 0.045 + h.n * 2) * 3, 0.09);
  // the arms are long but not endless, so it has to walk
  const reach = (x) => clampv(x, B.x - 150, B.x + 150), stride = (v) => { const x = B.x; B.x = clampv(B.x + clampv(p.x + (x < p.x ? -100 : 100) - x, -v, v), ARENA.x0 + 60, ARENA.x1 - 60); B.walk += Math.abs(B.x - x); };
  if (B.st === 'sleep') { if (p.x > ARENA.x0 + 48 && p.st !== 'down') { B.st = 'intro'; B.t = 0; s.locked = true; emit(s, 'bosswake', { x: B.x, y: G - 70 }); } return; }
  if (p.st === 'down') { B.hands.forEach(idleHand); rest(B); return; }
  if (B.st === 'intro') { B.hands.forEach(idleHand); if (B.t >= 190) { B.st = 'idle'; B.t = 0; } return; }
  if (B.st === 'turn') { B.hands.forEach((h) => ease(h, B.x + (h.n ? 96 : -96), G - 130, 0.08)); if (B.t === 60) { p.hp = Math.min(maxHp(s), p.hp + 2); emit(s, 'mend', { x: p.x, y: p.y - 30 }); } if (B.t > 150) { B.st = 'idle'; B.t = 0; } return; }
  if (B.st === 'daze') { B.hands.forEach((h) => ease(h, B.x + (h.n ? 62 : -62), G - 18, 0.1)); if (B.t > 210) { B.st = 'idle'; B.t = 0; } return; }
  if (B.st === 'dying') { B.hands.forEach((h) => ease(h, B.x + (h.n ? 70 : -70), G - 14, 0.05)); if (B.t % 14 === 0 && B.t < 190) emit(s, 'crumble', { x: B.x + Math.sin(B.t * 7) * 40, y: G - 20 - ((B.t * 5) % 110) }); if (B.t === 210) { if (again(s)) s.save.flags.push('lastwon'); if (!s.save.beaten.includes(MAP.id)) { s.save.beaten.push(MAP.id); earn(s, 60, B.x, G); } s.locked = false; s.boss = null; emit(s, 'bossdead', { x: B.x, y: G - 60 }); } return; }

  if (B.k !== 'keeper') return act(s, B);
  if (B.st === 'idle') {
    const tx = clampv(p.x + (B.x < p.x ? -112 : 112), ARENA.x0 + 70, ARENA.x1 - 70); const dxb = clampv(tx - B.x, -0.8, 0.8); B.x += dxb; B.walk += Math.abs(dxb); B.hands.forEach(idleHand);
    if (B.t > (B.phase === 2 ? 34 : 54)) {
      const L = PATTERN[B.phase]; B.st = L[B.i++ % L.length]; B.t = 0; B.hits = 0; B.from = s.beat; B.due = Math.ceil(s.beat + (B.st === 'sweep' ? 1.9 : 1.5)); B.dir = p.x > B.x ? 1 : -1;
      // it leads with the arm nearest the player
      if ((B.hands[0].n ? 1 : -1) !== B.dir) B.hands.reverse();
      for (const h of B.hands) { h.due = B.due; h.struck = false; h.back = 0; }
      emit(s, 'bosstell', { k: B.st, x: B.x });
    }
    return;
  }
  if ((B.st === 'slam' || B.st === 'knock') && s.beat < B.due - 0.4) stride(1.5);
  const end = () => { B.st = 'idle'; B.t = 0; rest(B); };
  if (B.st === 'slam') {
    const n = B.phase === 2 ? 2 : 1; let done = true;
    B.hands.forEach((h, i) => {
      if (i >= n) return idleHand(h);
      const due = B.due + i; h.kind = 'palm'; h.due = due;
      if (s.beat < due - 0.4) { h.live = false; h.hot = 1; ease(h, reach(clampv(p.x, ARENA.x0 + 20, ARENA.x1 - 10)), G - 122, 0.16, 7); h.lx = h.x; done = false; }
      else if (s.beat < due - 0.1) { h.y += (G - 138 - h.y) * 0.3; done = false; }
      else if (s.beat < due) { h.y = Math.min(G - 22, h.y + 26); done = false; }
      else {
        h.y = h.back ? h.y : G - 20;
        if (!h.live) { h.live = true; h.hot = 0; h.down = 1; h.back = 0; h.age = 0; emit(s, 'slam', { x: h.x, y: G }); }
        h.age++;
        if (h.age >= 2 && h.age <= 6 && !h.struck && overlap([h.x - 30, h.x + 30, G - 46, G + 1], P)) { h.struck = true; const r = strikePlayer(s, { x: h.x, parry: true }); if (r === 'parry') { h.back = 1; posture(s, 1); } }
        if (h.back) ease(h, h.x, G - 70, 0.2);
        if (s.beat < due + 1.5) done = false;
      }
    });
    if (done && B.st === 'slam') { B.hands.forEach((h) => { h.struck = false; h.back = 0; }); end(); }
  } else if (B.st === 'sweep') {
    // it rakes the ground on the beat and a low wave of fire runs on from its claws
    const h = B.hands[0], w = B.wave; h.kind = 'blade'; h.dir = B.dir; h.due = B.due; idleHand(B.hands[1]);
    if (s.beat < B.due) { h.hot = 2; ease(h, B.x - B.dir * 26, G - 74, 0.12, 12); w.live = false; w.struck = false; }
    else {
      if (!w.live) { w.live = true; w.x = B.x + B.dir * 24; h.hot = 0; emit(s, 'scythe', { x: w.x, y: G }); }
      // claws and fire arrive together until the arm runs out
      w.x += B.dir * 5.8; h.x = B.x + B.dir * Math.min(118, Math.abs(w.x - B.x)); h.y += (G - 16 - h.y) * 0.5;
      if (!w.struck && overlap([w.x - 20, w.x + 20, G - 25, G], P)) { if (strikePlayer(s, { x: w.x - B.dir * 30 }) !== 'dodge') w.struck = true; }
      if (w.x < ARENA.x0 - 20 || w.x > ARENA.x1 + 10) end();
    }
  } else if (B.st === 'knock') {
    const h = B.hands[0], side = B.x < p.x ? -1 : 1, due = B.due + B.hits; h.kind = 'fist'; h.dir = -side; h.due = due; idleHand(B.hands[1]);
    const cx = clampv(reach(p.x + side * 54), ARENA.x0 + 6, ARENA.x1 - 6);
    if (s.beat < due - 0.3) { h.hot = 1; ease(h, cx + side * 14, G - 30, 0.17, 6); h.live = false; }
    else if (s.beat < due - 0.06) h.x += side * 0.8;
    else if (s.beat < due) h.x -= side * 9;
    else {
      if (!h.live) { h.live = true; h.age = 0; h.struck = false; emit(s, 'knock', { x: h.x, y: h.y, n: B.hits }); }
      h.age++; h.hot = 0; if (h.age < 4) h.x -= side * 4;
      if (h.age >= 2 && h.age <= 6 && !h.struck && overlap([h.x - 36, h.x + 36, G - 56, G - 6], P)) { h.struck = true; if (strikePlayer(s, { x: h.x, parry: true }) === 'parry') { h.x += side * 26; posture(s, 1); if (B.st !== 'knock') return; } }
      if (h.age > 13) { if (++B.hits >= 3) end(); else h.live = false; }
    }
  } else if (B.st === 'rain') {
    B.hands.forEach((h) => { h.kind = 'fist'; ease(h, B.x + (h.n ? 60 : -60), G - 132 + Math.sin(s.tick * 0.5) * 2, 0.12); h.hot = 2; });
    // lanes alternate each beat: stand where the last tiles fell
    if (B.t === 1) { B.cols = []; for (let w = 0; w < 3; w++) for (let x = ARENA.x0 + 24 + (w % 2) * 44; x < ARENA.x1; x += 88) B.cols.push({ x, due: B.due + w, hit: false }); }
    for (const c of B.cols) if (!c.hit && s.beat >= c.due) { c.hit = true; emit(s, 'tile', { x: c.x, y: G }); if (overlap([c.x - 19, c.x + 19, G - 60, G], P)) strikePlayer(s, { x: c.x }); }
    if (s.beat > B.due + 2.6) { B.cols = []; end(); }
  }
}

function places(s) {
  const p = s.p; if (p.st === 'down') return;
  { const n = nodeAt(MAP, p.x); if (!s.save.rooms.includes(n)) { s.save.rooms.push(n); emit(s, 'room', { id: n }); } }
  for (const l of LAMPS) if (Math.abs(p.x - l.x) < 18 && p.ground && p.y > G - 4) {
    if (!s.save.lit.includes(l.id)) { s.save.lit.push(l.id); p.hp = maxHp(s); emit(s, 'lamp', { x: l.x, y: G - 60, id: l.id, first: true }); }
    if (s.save.lamp !== l.id) { s.save.lamp = l.id; emit(s, 'saved', { id: l.id }); }
  }
  for (const k of PICKUPS) if (!s.save.picks.includes(k.id) && Math.abs(p.x - k.x) < 16 && Math.abs(p.y - k.y) < 20) {
    s.save.picks.push(k.id); p.en = 100; emit(s, 'pickup', { x: k.x, y: k.y - 30, id: k.id });
    if (k.id === 'burgundy') s.save.outfits.push('guerab');
  }
}
export function restAt(s) { s.p.hp = maxHp(s); s.p.en = Math.max(s.p.en, 60); s.p.spared = false; resetFoes(s); emit(s, 'rest', { x: s.p.x, y: s.p.y }); }

export function step(s, inp, beat) {
  s.tick++; s.beat = beat;
  const p = s.p;
  // presses are remembered even through hitstop, so nothing the player does is swallowed
  for (const [k, on] of [['jump', inp.jumpP], ['atk', inp.atkP], ['parry', inp.parryP], ['dodge', inp.dodgeP]]) if (on) { p.buf = k; p.bufT = 9; p.pressErr = beatError(beat); }
  if (inp.itemP) quick(s, s.save.hand); if (inp.castP) quick(s, s.save.spell);
  if (s.stop > 0) { s.stop--; return; }
  s.save.time++; if (!s.locked) { s.save.clock = onward(s.save.clock); if (isDay(s.save.clock) !== s.day) turn(s); }
  player(s, inp); foes(s); shots(s); salted(s); boss(s); places(s);
}
