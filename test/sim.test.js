import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim, step, freshSave, FPB, MAX_HP, spawn, SHOCK_COST } from '../src/sim.js';
import { G, ARENA, VEILS } from '../src/level.js';
import { MAPS } from '../src/maps.js';

const NONE = { x: 0 };
const rig = (o = {}) => {
  const s = createSim({ ...freshSave(), ...o.save }, o.opts); let f = 0;
  s.foes = []; s.p.inv = 0; if (o.x) s.p.x = o.x;
  s.log = [];
  s.run = (n, inp = NONE) => { for (let i = 0; i < n; i++) { step(s, typeof inp === 'function' ? inp(i, s) : i === 0 ? inp : { ...inp, jumpP: 0, atkP: 0, parryP: 0, dodgeP: 0 }, ++f / FPB); s.log.push(...s.ev.map((e) => e.t)); s.ev.length = 0; } return s; };
  return s;
};
const foe = (s, o) => { const f = { id: 0, k: 'ghoul', hx: 0, hy: G, y: G, vx: 0, vy: 0, face: -1, hp: 6, st: 'stalk', t: 0, flash: 0, due: 0, n: 0, cd: 0, ...o }; s.foes.push(f); return f; };

test('run has inertia, jump clears an awning, tap jump is lower', () => {
  const s = rig({ x: 400 }); s.run(3, { x: 1 }); assert.ok(s.p.vx > 0.4 && s.p.vx < 1.2);
  s.run(30, { x: 1 }); const v = s.p.vx; s.run(2); assert.ok(s.p.vx > 0 && s.p.vx < v);
  const peak = (hold) => { const q = rig({ x: 400 }); let m = 0; q.run(60, (i) => ({ x: 0, jump: i < hold, jumpP: i === 0 })); const r = rig({ x: 400 }); for (let i = 0; i < 60; i++) { r.run(1, { x: 0, jump: i < hold, jumpP: i === 0 }); m = Math.max(m, G - r.p.y); } return m; };
  assert.ok(peak(60) > 54 && peak(60) < 80, `full ${peak(60)}`); assert.ok(peak(2) < 40);
});
test('three-strike combo chains from buffered presses and banishes a foe', () => {
  const s = rig({ x: 400 }); foe(s, { x: 436, hp: 4, st: 'daze' }); const seen = [];
  s.run(70, (i) => { if (seen.at(-1) !== s.p.st) seen.push(s.p.st); return { x: 0, atk: i % 11 < 3, atkP: i % 11 === 0 }; });
  assert.deepEqual(seen.filter((k) => k.startsWith('atk')).slice(0, 3), ['atk1', 'atk2', 'atk3']); assert.equal(s.foes.length, 0);
});
test('enemy blows land on a beat; a parry just before it staggers and charges', () => {
  const s = rig({ x: 400 }); const f = foe(s, { x: 440 }); s.run(1);
  assert.equal(f.st, 'wind'); assert.ok(Number.isInteger(f.due)); const en = s.p.en;
  while (f.st === 'wind') s.run(1, { x: 0, parryP: s.beat > f.due - 0.12 && s.p.st !== 'parry' });
  assert.ok(Math.abs(s.beat - f.due) < 0.05); s.run(20);
  assert.equal(f.st, 'daze'); assert.equal(s.p.hp, MAX_HP); assert.ok(s.p.en >= en + 20);
});
test('unanswered blow hurts; dodge slips it; guard spends energy', () => {
  const go = (act, en = 0) => { const s = rig({ x: 400 }); s.p.en = en; const f = foe(s, { x: 440 }); s.run(1); while (s.beat < f.due + 0.5) s.run(1, act(f, s)); return s; };
  assert.equal(go(() => NONE).p.hp, MAX_HP - 1);
  assert.equal(go((f, s) => ({ x: -1, dodgeP: s.beat > f.due - 0.1 && s.beat < f.due - 0.06 })).p.hp, MAX_HP);
  let first = true; const g = go(() => { const r = { x: 0, parry: true, parryP: first }; first = false; return r; }, 100);
  assert.equal(g.p.hp, MAX_HP); assert.ok(g.p.en < 80); assert.ok(g.log.includes('guard'));
});
test('off-beat strikes still work; on-beat ones only add energy; assist counts all', () => {
  const go = (phase, opts) => { const s = rig({ x: 400, opts }); s.p.en = 50; foe(s, { x: 436, st: 'daze' }); while (Math.abs((s.beat % 1) - phase) > 0.02) s.run(1); s.run(16, { x: 0, atkP: 1 }); return [s.p.en, s.foes[0].hp]; };
  const on = go(0.98), off = go(0.5), as = go(0.5, { assist: true });
  assert.equal(on[1], off[1]); assert.ok(on[0] > off[0]); assert.equal(as[0], on[0]);
});
test('resonance shockwave costs energy and breaks the veil, which is solid before', () => {
  const v = VEILS[1], s = rig({ x: v.x - 40, save: { picks: ['resonance'] } }); s.run(40, { x: 1 }); assert.ok(s.p.x < v.x);
  s.p.en = 60; s.run(90, { x: 0, atk: true, atkP: 1 }); assert.equal(s.p.st, 'charge'); s.run(30); assert.ok(s.save.broken.includes('gate')); assert.ok(s.p.en <= 60 - SHOCK_COST + 3);
  s.run(60, { x: 1 }); assert.ok(s.p.x > v.x + 10);
  const n = rig({ x: 400 }); n.p.en = 100; n.run(90, { x: 0, atk: true, atkP: 1 }); assert.notEqual(n.p.st, 'charge');
});
test('a parried flame returns to the caller', () => {
  const s = rig({ x: 400 }); const f = foe(s, { k: 'caller', x: 490, hx: 490, hp: 3, st: 'stand' });
  s.run(400, () => ({ x: 0, parryP: s.shots.some((q) => q.own === 'foe' && Math.abs(q.x - s.p.x) < 28) && s.p.st !== 'parry' }));
  assert.ok(f.hp <= 0); assert.equal(s.p.hp, MAX_HP);
});
test('falling returns the player to the lit lamp with foes restored', () => {
  const s = rig({ x: 400 }); s.p.hp = 1; const f = foe(s, { x: 440 }); s.run(260); assert.ok(s.log.includes('respawn')); s.save.lamp = 'fountain'; spawn(s);
  assert.equal(s.p.hp, MAX_HP); assert.equal(s.p.x, 1034); assert.equal(s.foes.length, 9); assert.ok(f);
});
// A scripted opponent that reads only the telegraphs the player sees.
const fight = (s) => s.run(60 * 240, () => {
  const B = s.boss, p = s.p; if (!B) return NONE; const h = B.hands, i = { x: 0 };
  const near = Math.abs(B.x - p.x);
  if (B.st === 'slam' || B.st === 'knock') { for (const k of h) if (k.due && s.beat > k.due - 0.14 && s.beat < k.due && Math.abs(k.x - p.x) < 80) i.parryP = p.st !== 'parry'; if (h.some((k) => k.hot && s.beat > k.due - 0.6)) return i; }
  if (B.st === 'sweep') { if (B.wave.live && Math.abs(B.wave.x - p.x) < 62) i.jumpP = p.ground; i.jump = true; return i; }
  if (B.st === 'rain') { const nx = B.cols.filter((c) => !c.hit).sort((a, b) => a.due - b.due)[0]; if (nx) { const c = B.cols.filter((q) => q.due === nx.due).find((q) => Math.abs(q.x - p.x) < 30); if (c) i.x = p.x < c.x ? -1 : 1; } return i; }
  if (near > 74) i.x = Math.sign(B.x - p.x); else if (s.tick % 11 === 0) { i.atkP = 1; if (Math.sign(B.x - p.x) !== p.face) i.x = Math.sign(B.x - p.x); }
  return i;
});
test('the boss is beatable by reading its telegraphs, and turns at half strength', () => {
  const s = rig({ x: ARENA.x0 + 40 }); s.run(20, { x: 1 }); assert.ok(s.locked); fight(s); const end = s.log.lastIndexOf('bossdead');

  assert.ok(s.save.beaten.includes('casa'), `boss hp ${s.boss?.hp}, player ${s.p.hp}`); assert.ok(s.log.includes('turn') && s.log.includes('daze')); assert.equal(s.locked, false);
  console.log('boss cleared in', s.log.slice(0, end).filter((e) => e === 'bosstell').length, 'attacks, within', Math.round(s.tick / 60), 's budget;', s.p.hp, 'hp;', s.log.filter((e) => e === 'parry').length, 'parries');
});
test('an idle player loses to the boss', () => { const s = rig({ x: ARENA.x0 + 40 }); s.run(20, { x: 1 }); s.run(60 * 60); assert.ok(s.log.includes('down')); });
test('foes past the sealed gate ignore the player until the veil breaks', () => {
  const v = VEILS[1], go = (broken) => { const s = rig({ x: v.x - 30, save: { broken } }); const f = foe(s, { k: 'caller', x: v.x + 90, hx: v.x + 90, hp: 3, st: 'stand' }); s.run(200); return s.log.includes('kindle'); };
  assert.equal(go([]), false); assert.equal(go(['gate']), true);
});
test('demons never leave the ground, whatever the player does', () => {
  const s = createSim({ ...freshSave(), broken: ['gate'] }); for (let i = 0; i < 1500; i++) { s.p.x = 300 + i * 1.5; s.p.y = G; s.p.hp = MAX_HP; step(s, NONE, i / FPB); s.ev.length = 0; for (const f of s.foes) if (i > 5) assert.ok(Math.abs(f.y - f.hy0) < 1, `${f.k} ${f.id} at ${f.y}`); }
});
test('the boss keeps both hands within reach of its shoulders', () => {
  const s = rig({ x: ARENA.x0 + 40 }); s.run(20, { x: 1 }); let far = 0; for (let i = 0; i < 60 * 60 && s.boss; i++) { s.p.hp = MAX_HP; s.p.inv = 2; s.run(1, { x: Math.sin(i / 90) }); if (s.boss) for (const h of s.boss.hands) far = Math.max(far, Math.abs(h.x - s.boss.x)); } assert.ok(far < 176, `reach ${far}`);
});
test('the tea court is out of the callers\' reach', () => {
  for (const x of [1062, 1130, 1216]) { const s = createSim({ ...freshSave(), broken: ['gate'] }); s.p.x = x; const seen = []; for (let i = 0; i < 600; i++) { step(s, NONE, i / FPB); seen.push(...s.ev.splice(0).map((e) => e.t)); } assert.ok(!seen.includes('kindle') && !seen.includes('wind'), `at ${x}`); }
});

// ---- every place ----
const SIX = MAPS.filter((m) => m.id !== 'casa'), at = (m, i = 0) => ({ save: { lamp: m.lamps[i].id, lit: [m.lamps[i].id], beaten: ['casa'], picks: ['resonance'] } });
// Reads only what the screen shows: closing rings, diamonds, waves and marked lanes.
const legend = (s) => s.run(60 * 240, () => {
  const B = s.boss, p = s.p, i = { x: 0 }; if (!B) return NONE;
  if (B.waves.some((w) => (p.x - w.x) * w.dir > -8 && Math.abs(w.x - p.x) < 58)) return { x: 0, jump: true, jumpP: p.ground };
  if (!p.ground) i.jump = true;
  const ring = B.blows.find((b) => b.kind === 0 && s.beat > b.due - 0.13 && s.beat < b.due), shot = s.shots.some((q) => q.own === 'foe' && Math.hypot(q.x - p.x, q.y - p.y + 26) < 34);
  if (ring || shot) return { x: 0, parryP: p.st !== 'parry' };
  const mark = B.blows.find((b) => b.kind === 1 && B.st === 'burst' && Math.abs(b.x - p.x) < 60) || B.cols.filter((c) => !c.hit && c.due === Math.min(...B.cols.filter((q) => !q.hit).map((q) => q.due))).find((c) => Math.abs(c.x - p.x) < 30);
  if (mark) return { x: p.x < mark.x !== (p.x < ARENA.x0 + 40 || p.x > ARENA.x1 - 40) ? -1 : 1 };
  if (B.cols.some((c) => !c.hit) || B.hide > 0.4 || B.blows.some((b) => b.due - s.beat < 0.5)) return i;
  const d = B.x - p.x; if (Math.abs(d) > 66) i.x = Math.sign(d); else if (s.tick % 11 === 0) { i.atkP = 1; if (Math.sign(d) !== p.face) i.x = Math.sign(d); }
  return i;
});
test('ids are unique across the whole game', () => {
  const ids = MAPS.flatMap((m) => [...m.lamps, ...m.veils, ...m.picks, ...m.folk].map((q) => q.id)); assert.equal(new Set(ids).size, ids.length);
});
for (const m of SIX) {
  test(`${m.id}: ground plan holds together`, () => {
    const tops = [{ x: 0, y: G, w: m.w }, ...m.solids.slice(3), ...m.ledges], solid = (x, y) => m.solids.some((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
    // each platform has a neighbour a full jump can cross from
    for (const l of [...m.solids.slice(3), ...m.ledges]) assert.ok(tops.some((q) => q !== l && q.y > l.y && q.y - l.y <= 58 && l.x - (q.x + q.w) < 62 && q.x - (l.x + l.w) < 62), `out of reach: ${JSON.stringify(l)}`);
    for (const q of [...m.lamps, ...m.folk]) assert.ok(!solid(q.x, G - 10), `${q.id} is inside a wall`);
    for (const q of [...m.picks, ...m.foes]) assert.ok(tops.some((r) => r.y === (q.y || G) && q.x > r.x && q.x < r.x + r.w), `nothing under ${q.id || q.k} at ${q.x}`);
    assert.equal(m.arena.x1, m.w - 20); assert.ok(m.arena.x0 > m.lamps[1].x + 40);
  });
  test(`${m.id}: people stand out of reach of the demons`, () => {
    for (const q of [...m.folk, ...m.lamps]) { const s = createSim({ ...freshSave(), ...at(m).save, broken: m.veils.map((v) => v.id) }); s.p.x = q.x; const seen = []; for (let i = 0; i < 300; i++) { step(s, NONE, i / FPB); seen.push(...s.ev.splice(0).map((e) => e.t)); } assert.ok(!seen.includes('kindle') && !seen.includes('wind') && !seen.includes('rouse'), `${q.id || 'lamp'} at ${q.x}`); }
  });
  test(`${m.id}: the boss can be read and beaten, and beats someone who does nothing`, () => {
    const go = (f) => { const s = rig(at(m, 1)); s.p.x = m.arena.x0 + 50; s.p.inv = 0; s.run(20, { x: 1 }); assert.ok(s.locked); f(s); return s; };
    const s = go(legend), end = s.log.lastIndexOf('bossdead'); assert.ok(s.save.beaten.includes(m.id), `boss hp ${s.boss?.hp}, falls ${s.save.falls}`);
    for (const k of ['turn', 'daze', 'parry']) assert.ok(s.log.includes(k), k);
    const all = new Set([...m.boss.moves[1], ...m.boss.moves[2]].map((q) => q[0])), used = new Set(); const w = go((q) => { q.run(60 * 60, () => { if (q.boss) used.add(q.boss.st); return NONE; }); }); assert.ok(w.log.includes('down'));
    console.log(m.id, 'cleared with', s.p.hp, 'hp,', s.save.falls, 'falls,', s.log.slice(0, end).filter((e) => e === 'parry').length, 'parries,', s.log.slice(0, end).filter((e) => e === 'bosstell').length, 'attacks; moves', [...all].join(' '));
  });
}
