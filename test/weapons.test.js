import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim, step, freshSave, spawn, useDoor, wear, movesOf, WEAPONS, FPB, SHOCK_COST } from '../src/sim.js';
import { G, ARENA, VEILS, SOLIDS, WORLD_W } from '../src/level.js';
import { MAPS } from '../src/maps.js';

const ALL = Object.keys(WEAPONS), RANGED = ['guerab', 'gnawa'], MELEE = ['alim', 'medersa'];
const rig = (outfit, o = {}) => {
  const s = createSim({ ...freshSave(), outfits: [...ALL], outfit, ...o.save }); let f = 0;
  s.foes = []; s.p.inv = 0; s.p.x = o.x ?? 400; s.p.face = o.face || 1; s.p.en = o.en ?? 40; s.log = [];
  s.run = (n, inp = {}) => { for (let i = 0; i < n; i++) { step(s, { x: 0, ...(i ? { ...inp, atkP: 0, jumpP: 0, dodgeP: 0, parryP: 0 } : inp) }, ++f / FPB); s.log.push(...s.ev.splice(0)); } return s; };
  return s;
};
// a dummy that never fights back
const foe = (s, x, o = {}) => { const f = { id: s.foes.length, k: 'ghoul', x, y: G, hx: x, hy: G, sp: 1, vx: 0, vy: 0, face: -1, hp: 50, st: 'daze', t: -1e6, flash: 0, due: 0, n: 0, cd: 1e6, ...o }; s.foes.push(f); return f; };
const strike = (s, n = 70, inp = {}) => s.run(n, { atkP: 1, ...inp });
const lost = (f) => 50 - f.hp;
const REACH = { alim: 86, medersa: 72, guerab: 137, gnawa: 156 }; // to the middle of a demon, with the step forward that a swing takes

test('every outfit strikes what is close, on either side, and never behind', () => {
  for (const k of ALL) for (const face of [1, -1]) for (const d of [16, 40]) {
    const s = rig(k, { face }), a = foe(s, 400 + face * d), b = foe(s, 400 - face * 60); strike(s);
    assert.equal(lost(a), 1, `${k} ${face} ${d}`); assert.equal(lost(b), 0, `${k} behind`);
  }
});
test('each weapon hits just inside its reach and not beyond it', () => {
  for (const k of ALL) for (const face of [1, -1]) {
    const hits = (d) => { const s = rig(k, { face }), f = foe(s, 400 + face * d); strike(s); return lost(f); };
    assert.equal(hits(REACH[k] - 3), 1, `${k} inside`); assert.equal(hits(REACH[k] + 3), 0, `${k} beyond`);
  }
});
test('melee never makes a projectile; thrown weapons always travel to their mark', () => {
  for (const k of MELEE) { const s = rig(k); for (const m of [{}, { down: 1 }]) strike(s, 40, m); assert.ok(!s.log.some((e) => e.t === 'throw')); }
  for (const k of RANGED) { const s = rig(k), f = foe(s, 510); let n = 0; strike(s, 1); while (!lost(f) && n++ < 80) s.run(1); assert.ok(n > 14 && n < 60, `${k} took ${n}`); }
});
test('water stops at the first demon; sound goes through, once each', () => {
  const go = (k) => { const s = rig(k), a = foe(s, 450), b = foe(s, 500); strike(s); return [lost(a), lost(b)]; };
  assert.deepEqual(go('guerab'), [1, 0]); assert.deepEqual(go('gnawa'), [1, 1]);
});
test('nothing strikes through a wall, even standing against it', () => {
  const v = VEILS[0]; assert.ok(v);
  for (const k of ALL) for (const face of [1, -1]) {
    const x = face > 0 ? v.x - 8 : v.x + v.w + 8, over = face > 0 ? v.x + v.w + 12 : v.x - 12;
    const s = rig(k, { x, face }), f = foe(s, over); strike(s); strike(s, 70, { down: 1 }); assert.equal(lost(f), 0, `${k} through the veil`);
    const o = rig(k, { x, face, save: { broken: VEILS.map((q) => q.id) } }), g = foe(o, over); strike(o); assert.equal(lost(g), 1, `${k} once it is gone`);
  }
});
test('a throw ends at its range or at the ground and leaves nothing behind', () => {
  for (const k of RANGED) for (const inp of [{}, { down: 1 }]) { const s = rig(k); strike(s, 20, inp); let far = 0; for (let i = 0; i < 80; i++) { for (const q of s.shots) far = Math.max(far, q.x - 400); s.run(1); } assert.equal(s.shots.length, 0); assert.ok(far > 80 && far < 152, `${k} ${far}`); assert.ok(s.log.some((e) => e.t === 'burst')); }
});
test('thrown weapons are slower to repeat, deal less over time, and cannot be hurried by a dodge or a change of clothes', () => {
  const rate = (k) => { const s = rig(k, { en: 0 }), f = foe(s, 440, { hp: 500 }); for (let i = 0; i < 600; i++) { s.p.x = 400; s.p.face = 1; f.x = 440; s.run(1, { atkP: i % 3 === 0 }); } return 500 - f.hp; };
  const r = Object.fromEntries(ALL.map((k) => [k, rate(k)]));
  for (const k of RANGED) for (const m of MELEE) assert.ok(r[k] < r[m] * 0.75, JSON.stringify(r));
  const s = rig('gnawa'); strike(s, 2); const cd = s.p.cd; assert.ok(cd > 15); wear(s, 'guerab'); assert.equal(s.p.cd, cd); s.run(3, { atkP: 1 }); assert.equal(s.p.st, 'idle');
  const d = rig('gnawa', { en: 0 }); for (let i = 0; i < 300; i++) d.run(1, { atkP: i % 2 === 0, dodgeP: i % 9 === 0 }); assert.ok(d.log.filter((e) => e.t === 'throw').length <= 300 / 24 + 1);
});
test('the strong third throw spends only what is left above a shockwave', () => {
  const third = (k, en) => { const s = rig(k, { en }); let strong = 0; for (let i = 0; i < 90; i++) { s.run(1, { atkP: i % 4 === 0 }); strong ||= s.shots.some((q) => q.strong); } return [strong, s.p.en]; };
  for (const k of RANGED) { assert.deepEqual(third(k, SHOCK_COST).map(Number), [0, 40]); const [strong, en] = third(k, 60); assert.ok(strong && en === 48, `${k} ${en}`); }
});
test('the shockwave still works from exactly its cost in every outfit', () => {
  for (const k of ALL) { const s = rig(k, { x: VEILS[0].x - 30, en: SHOCK_COST, save: { picks: ['resonance'] } }); s.run(80, { atk: 1, atkP: 1 }); s.run(40); assert.ok(s.save.broken.includes(VEILS[0].id), k); }
});
test('light throws do not hold a demon in place, but do wake one', () => {
  const s = rig('guerab'), f = foe(s, 480, { st: 'stalk', t: 0, cd: 0 }); let hurt = 0; for (let i = 0; i < 200 && f.st !== 'wind'; i++) { s.run(1, { atkP: i % 3 === 0 }); hurt += f.st === 'hurt'; }
  assert.equal(hurt, 0); assert.equal(f.st, 'wind'); assert.ok(lost(f) > 0);
  const q = rig('gnawa'), h = foe(q, 540, { st: 'heap', t: 0 }); strike(q, 60); assert.notEqual(h.st, 'heap');
});
test('a throw puts out an ember, and a parried ember still goes home', () => {
  for (const k of RANGED) { const s = rig(k), c = foe(s, 560); s.shots.push({ x: 480, y: G - 34, vx: -1, vy: 0, own: 'foe', from: c, life: 200 }); strike(s, 30); assert.ok(s.log.some((e) => e.t === 'snuff')); assert.equal(s.p.hp, 6); }
  for (const k of ALL) { const s = rig(k), c = foe(s, 560); s.shots.push({ x: 414, y: G - 34, vx: -1, vy: 0, own: 'foe', from: c, life: 200 }); s.run(60, { parryP: 1 }); assert.equal(lost(c), 3, k); }
});
test('dodging, parrying and jumping work the same in every outfit', () => {
  for (const k of ALL) { const go = (inp, n) => rig(k).run(n, inp).p.st; assert.equal(go({ dodgeP: 1 }, 3), 'dodge'); assert.equal(go({ parryP: 1 }, 3), 'parry'); assert.equal(go({ jumpP: 1, jump: 1 }, 3), 'rise');
    const s = rig(k); s.run(12, { jumpP: 1, jump: 1 }); const f = foe(s, 440, { y: G - 20 }); s.run(1, { atkP: 1 }); assert.equal(s.p.st, 'air'); s.run(30); assert.ok(lost(f) >= 1, k); }
});
test('bosses: untouched before the fight and while turning, halved by plate, struck once a throw', () => {
  for (const m of MAPS) for (const k of ALL) {
    const at = (st, o = {}) => { const s = rig(k, { save: { lamp: m.lamps[0].id, lit: [m.lamps[0].id] } }); s.boss.st = st; s.boss.t = 0; s.boss.y = 0; s.foes = []; Object.assign(s.boss, o); const hp = s.boss.hp; s.p.x = s.boss.x - 70; s.p.face = 1; s.p.inv = 1e6; const w = s.boss.o.w || 40; s.p.x = s.boss.x - w - 20; strike(s, 26); return hp - s.boss.hp; };
    for (const st of ['intro', 'turn']) assert.equal(at(st), 0, `${m.id} ${k} ${st}`);
    const plate = m.boss.plate; assert.equal(at('daze'), 2, `${m.id} ${k} on its knees`); assert.equal(at('idle', { t: -1e4 }), plate ? 0.5 : 1, `${m.id} ${k}`);
  }
});
test('no weapon outreaches the distance at which a caller notices', () => { for (const k of ALL) assert.ok(REACH[k] + 3 < 160); });
test('a throw reaches a boss across the arena floor but not from the door', () => {
  for (const k of RANGED) { const go = (d) => { const s = rig(k); s.foes = []; s.boss.st = 'daze'; s.boss.t = -1e4; s.p.x = s.boss.x - d; s.p.inv = 1e6; const hp = s.boss.hp; strike(s, 70); return hp - s.boss.hp; }; assert.equal(go(140), 2, k); assert.equal(go(230), 0, k); }
});
test('changing clothes ends the old blow, clears what was thrown and only gives what is owned', () => {
  for (const a of ALL) for (const b of ALL) if (a !== b) { const s = rig(a), f = foe(s, 440); strike(s, 3); assert.ok(movesOf(s)[s.p.st]); assert.ok(wear(s, b)); assert.equal(s.p.st, 'idle'); s.run(60); assert.equal(lost(f), 0, `${a} to ${b}`); }
  const s = rig('guerab'); strike(s, 8); assert.ok(s.shots.length); s.shots.push({ own: 'foe', x: 900, y: 300, vx: 0, vy: 0, life: 90, from: {} }); wear(s, 'alim'); assert.deepEqual(s.shots.map((q) => q.own), ['foe']);
  const c = rig('alim', { save: { picks: ['resonance'] }, en: 60 }); c.run(60, { atk: 1, atkP: 1 }); assert.equal(c.p.st, 'charge'); wear(c, 'gnawa'); assert.equal(c.p.st, 'idle');
  const n = rig('alim', { save: { outfits: ['alim'] } }); assert.equal(wear(n, 'gnawa'), false); assert.equal(wear(n, 'nobody'), false); assert.equal(n.save.outfit, 'alim');
  const j = rig('gnawa'); j.run(10, { jumpP: 1, jump: 1 }); j.run(2, { atkP: 1 }); wear(j, 'alim'); assert.equal(j.p.st, 'fall');
});
test('nothing thrown follows the hero through a door', () => {
  const s = rig('guerab'); strike(s, 8); assert.ok(s.shots.length); const d = MAPS[0].doors.find((q) => !q.lock); useDoor(s, d); assert.equal(s.shots.length, 0); spawn(s); s.run(5); assert.ok(s.p.x < WORLD_W && SOLIDS && ARENA);
});
