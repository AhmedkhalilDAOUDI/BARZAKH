import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim, step, freshSave, FPB, MAX_HP, spawn, SHOCK_COST } from '../src/sim.js';
import { G, ARENA, VEILS, useMap } from '../src/level.js';
import { MAPS } from '../src/maps.js';

const NONE = { x: 0 };
// the ends of a climb: its top stands at x, its foot at x1
const ends = (c) => [[c.x, c.y], ...(c.hang ? [] : [[c.x1 ?? c.x, c.y1]])], meets = (c, q) => ends(c).some(([x, y]) => q.y === y && x >= q.x && x <= q.x + q.w);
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
    // jumps, drops and ladders from the street lead to every platform
    const got = new Set([tops[0]]), on = (c, q) => meets(c, q);
    for (const q of got) for (const l of tops) if ((q.y - l.y <= 58 && l.x - (q.x + q.w) < 62 && q.x - (l.x + l.w) < 62) || m.climbs.some((c) => on(c, q) && on(c, l))) got.add(l);
    for (const l of tops) assert.ok(got.has(l), `out of reach: ${JSON.stringify(l)}`);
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

// ---- the Casablanca quarter as a graph ----
import { ROOMS, doorAt, nodeAt, nodeRegion, planOf, mapOf, regionOf, CITY, PLAN, LINKS, waysOf } from '../src/rooms.js';
import { NEIGHBOURS, FINDS } from '../src/quests.js';
import { useDoor, maxHp } from '../src/sim.js';
import { CALM, FLOOR } from '../src/districts.js';
const QUARTER = ROOMS.filter((m) => m.id === 'casa' || m.region === 'casa');
// The floor counts as one platform only as far as the next block too tall to jump onto.
const tops = (m) => {
  const cuts = m.solids.slice(3).filter((q) => q.y + q.h >= G && G - q.y > 58).sort((a, b) => a.x - b.x), floor = []; let x = 0;
  for (const c of [...cuts, { x: m.w, w: 0 }]) { if (c.x > x) floor.push({ x, y: G, w: c.x - x }); x = Math.max(x, c.x + c.w); }
  return [...floor, ...m.solids.slice(3), ...m.ledges];
};
// Every place to stand is a platform; a platform reaches another by a jump, a drop, a climb or a door.
// `open` holds the flags raised so far, `cut` removes a way for good.
const explore = (start, open = [], cut = []) => {
  const flags = new Set(open), has = (k) => flags.has(k), seen = new Set(), plats = {}, things = new Set();
  for (const m of ROOMS) {
    const stops = m.id === 'casa' ? [1290, 2388].filter((x) => !(x === 1290 ? has('bar') : has('gate'))) : [];
    plats[m.id] = tops(m); plats[m.id].stops = stops;
  }
  const side = (m, x) => (m.id === 'casa' ? nodeAt(m, x) : ''), key = (m, i, z) => `${m.id}/${i}/${z}`;
  const crossing = (m) => (a, b) => m.id !== 'casa' || a === b || ([a, b].sort().join() === 'casa-m,casa-w' && has('bar') && !cut.includes('bar')) || ([a, b].sort().join() === 'casa-e,casa-m' && has('gate') && !cut.includes('gate'));
  const zones = (m, q) => (m.id === 'casa' ? [...new Set([q.x + 1, q.x + q.w - 1, 1284, 1304, 2376, 2396].filter((x) => x > q.x && x < q.x + q.w).map((x) => side(m, x)))] : ['']);
  const go = [start];
  for (let more = true; more;) {
    more = false; seen.clear(); const todo = go.slice(); const n0 = flags.size + things.size;
    while (todo.length) {
      const [m, i, z] = todo.pop(), k = key(m, i, z); if (seen.has(k)) continue; seen.add(k); const P = plats[m.id], q = P[i], on = (o) => (o.y || G) === q.y && o.x >= q.x && o.x <= q.x + q.w && side(m, o.x) === z;
      zones(m, q).forEach((b) => crossing(m)(z, b) && todo.push([m, i, b]));
      P.forEach((r, j) => { if (j !== i && !(q.y === G && r.y === G) && q.y - r.y <= 58 && r.x - (q.x + q.w) < 62 && q.x - (r.x + r.w) < 62) for (const b of zones(m, r)) if (b === z) todo.push([m, j, b]); });
      for (const c of m.climbs) if ((!c.need || has(c.need)) && side(m, c.x) === z && meets(c, q)) P.forEach((r, j) => { if (meets(c, r)) todo.push([m, j, side(m, c.x)]); });
      for (const o of [...m.folk, ...m.finds, ...m.lamps, ...m.picks]) if (on(o)) things.add(o.id);
      for (const o of m.finds) if (on(o)) FINDS[o.id].flags.forEach((f) => flags.add(f));
      for (const g of m.gates) if (on({ x: g.from })) flags.add(g.id);
      if (things.has('resonance')) flags.add('gate');
      for (const o of m.folk) if (on(o) && NEIGHBOURS[o.id]) for (let t = 0; t < 2; t++) NEIGHBOURS[o.id][1](has, (...f) => f.forEach((v) => flags.add(v)));
      for (const d of m.doors) if (on(d) && !cut.includes(d.id)) { things.add(d.id); if (d.lock && !has(d.lock)) continue; if (d.sets) flags.add(d.sets); const [n, e] = doorAt(d.to), j = plats[n.id].findIndex((r) => r.y === (e.y || G) && e.x >= r.x && e.x <= r.x + r.w); assert.ok(j >= 0, `${e.id} has nothing under it`); todo.push([n, j, side(n, e.x)]); }
    }
    if (flags.size + things.size > n0) more = true;
  }
  return { flags, things, nodes: new Set([...seen].map((k) => { const [m, , z] = k.split('/'); return z || m; })) };
};
const HOME = [QUARTER[0], 0, 'casa-w'];
test('quarter: every door has a partner that leads straight back, and both stand on something', () => {
  for (const m of ROOMS) for (const d of m.doors) { const [n, e] = doorAt(d.to); assert.equal(e.to, d.id); assert.notEqual(n, m); assert.ok([{ x: 0, y: G, w: m.w }, ...m.solids.slice(3), ...m.ledges].some((q) => q.y === (d.y || G) && d.x >= q.x && d.x <= q.x + q.w), d.id); }
  for (const k of LINKS.flatMap(([a, b]) => [a, b])) assert.ok(PLAN[k] || CITY[k], k);
});
test('quarter: everything can be reached from the first stop, and every story finished', () => {
  const r = explore(HOME); assert.deepEqual(Object.keys(PLAN).filter((k) => nodeRegion(k) === 'casa' && !r.nodes.has(k)), []);
  for (const m of QUARTER) for (const o of [...m.doors, ...m.folk, ...m.finds, ...m.lamps]) assert.ok(r.things.has(o.id), o.id);
  for (const f of ['q-ledger-done', 'q-marks-done', 'q-sixth-done', 'cellarkey', 'hooks', 'flame', 'bar', 'cellarbolt', 'sixth', 'q-crew-done', 'flame2', 'gardenbolt']) assert.ok(r.flags.has(f), f);
});
test('quarter: Trench Road has two separate routes, and needs one of them', () => {
  assert.ok(explore(HOME, [], ['ce-out']).nodes.has('casa-e'), 'by the roofs and the veil'); assert.ok(explore(HOME, [], ['gate']).nodes.has('casa-e'), 'by the cellars');
  assert.ok(!explore(HOME, [], ['gate', 'ce-out']).nodes.has('casa-e')); assert.ok(explore(HOME, [], ['bar']).nodes.has('casa-e'), 'without lifting the bar');
  // either street behind the houses will do, and the terraces have two ways up
  for (const c of [['l-spice'], ['l-riad'], ['sp-up'], ['bk-up']]) assert.ok(explore(HOME, [], c).nodes.has('casa-e') && explore(HOME, [], c).nodes.has('terraces'), c.join());
});
test('quarter: no place is a trap, whatever has or has not been done', () => {
  for (const m of QUARTER) for (const d of m.doors) for (const open of [[], ['cellarkey'], ['hooks'], ['cellarbolt', 'gate'], ['sixth']]) {
    if ((m.id === 'canteen' || (m.id === 'casa' && d.x > 2388)) && !open.includes('gate')) continue; // nobody gets there with both ways still shut
    const j = tops(m).findIndex((q) => q.y === (d.y || G) && d.x >= q.x && d.x <= q.x + q.w); assert.ok(explore([m, j, m.id === 'casa' ? nodeAt(m, d.x) : ''], open).nodes.has('casa-w'), `stuck at ${d.id} with ${open}`);
  }
});
test('quarter: a plain walk through the rules: ladder, door, rope, bolt', () => {
  const s = rig(); const to = (id) => { const [m] = doorAt(id); assert.ok(useDoor(s, m.doors.find((d) => d.id === id)), id); s.foes = []; };
  to('l-spice'); assert.equal(s.p.x, doorAt('sp-lane')[1].x); s.p.x = 202; for (let i = 0; i < 90 && s.p.y > 288; i++) s.run(1, { x: 0, up: true }); assert.equal(s.p.y, 288); assert.equal(s.p.st, 'idle');
  s.run(4, { x: 0, down: true }); assert.equal(s.p.st, 'climb'); s.run(1, { x: 1, jumpP: 1 }); assert.notEqual(s.p.st, 'climb'); s.run(90); assert.ok(s.p.ground);
  s.p.x = 202; s.p.y = G; s.run(30, { x: 0, up: true }); const y = s.p.y; s.run(30); assert.equal(s.p.y, y, 'hangs still');
  const c = doorAt('cf-down')[1]; assert.equal(useDoor(s, c), false); const bolt = doorAt('l-cellar')[1]; assert.equal(useDoor(s, bolt), false); to('ce-out'); assert.ok(s.p.x > 2388); to('l-cellar');
});
test('quarter: the rough wall holds only the hooks', () => {
  const go = (flags) => { const s = rig({ save: { lamp: 'rooflamp', flags } }); s.p.x = 253; s.run(200, { x: 0, up: true }); return s.p.y; }; assert.equal(go([]), G); assert.equal(go(['hooks']), 270);
});
test('quarter: walking into the bar goes nowhere until it is lifted', () => {
  for (const [flags, past] of [[[], false], [['bar'], true]]) { const s = rig({ x: 1230, save: { flags } }); s.run(120, { x: 1 }); assert.equal(s.p.x > 1304, past); }
});
test('quarter: a tall block has a step on both sides', () => {
  for (const m of ROOMS.filter((q) => q.region)) for (const c of m.solids.slice(3)) if (G - c.y > 58) for (const near of [(r) => r.x + r.w === c.x, (r) => r.x === c.x + c.w]) assert.ok(m.solids.slice(3).some((r) => near(r) && G - r.y <= 58), `${m.id} at ${c.x}`);
});

test('ids of doors, people, finds and lamps are unique across every room', () => {
  for (const k of ['doors', 'folk', 'finds', 'lamps', 'gates']) { const ids = ROOMS.flatMap((m) => m[k].map((q) => q.id)); assert.deepEqual(ids.filter((q, i) => ids.indexOf(q) !== i), []); }
});
test('the map lists every way out of a place, says why a way is shut, and keeps the sixth room to itself', () => {
  const v = { flags: [], broken: [], rooms: [] }, all = [...Object.keys(PLAN), ...Object.keys(CITY)], to = (k, o = v) => waysOf(k, o).map((q) => q.to);
  for (const [a, b] of LINKS) if (![a, b].includes('sixth')) { assert.ok(to(a).includes(b), a + b); assert.ok(to(b).includes(a), b + a); }
  for (const k of all) { assert.ok(!to(k).includes('sixth') && waysOf(k, v).length, k); for (const q of waysOf(k, v)) if (!q.to) assert.ok(q.shut); }
  assert.ok(to('riad', { ...v, rooms: ['sixth'] }).includes('sixth')); const bar = (o) => waysOf('casa-w', o).find((q) => q.to === 'casa-m').shut; assert.ok(bar(v)); assert.equal(bar({ ...v, flags: ['bar'] }), '');
});
test('stairs are walked along their slope, and a ladder is left by a step at its foot', () => {
  const m = ROOMS.find((q) => q.id === 'twin'), c = m.climbs[0], s = rig({ save: { lamp: 'twinlamp', lit: ['twinlamp'] } }); s.p.x = c.x1; s.p.y = G;
  s.run(1, { x: 0, up: true }); assert.equal(s.p.st, 'climb'); let seen = 0;
  for (let i = 0; i < 90 && s.p.st === 'climb'; i++) { s.run(1, { x: 1 }); if (s.p.st === 'climb') { seen++; assert.ok(Math.abs(s.p.x - (c.x + (c.x1 - c.x) * (s.p.y - c.y) / (c.y1 - c.y))) < 4, `off the steps at ${s.p.x},${s.p.y}`); } }
  assert.ok(seen > 20); assert.equal(s.p.y, c.y); assert.ok(s.p.ground);
});
test('a climb goes up with a direction held as well, and a hanging ladder can be caught from below', () => {
  for (const m of ROOMS) for (const c of m.climbs) for (const x of [-1, 0, 1]) {
    const s = rig({ save: { lamp: 'gatestop', flags: ['hooks'], beaten: ['casa'] } }); useMap(m); s.foes = []; s.boss = null; Object.assign(s.p, { x: c.x1 ?? c.x, y: c.hang ? G : c.y1, ground: true });
    let top = false; for (let i = 0; i < 160 && !top; i++) { s.run(1, { x: s.p.st === 'climb' || !c.hang ? x : 0, up: true, jump: !!c.hang && s.p.st !== 'climb', jumpP: !!c.hang && i === 0 }); s.foes = []; top = s.p.y <= c.y + 0.5; }
    assert.ok(top, `${m.id} ${c.k} ${c.x},${c.y} with ${x}: stopped at ${s.p.x},${s.p.y} ${s.p.st}`);
  }
});
test('a jump that falls just short of a ledge is saved by the hands, unless he asks to go down', () => {
  const go = (inp, n = 30) => { const s = rig({ x: 700 }); s.p.y = 366; s.p.x = 768; s.p.vy = 0.2; s.p.ground = false; s.p.coyote = 0; s.p.st = 'fall'; s.run(n, inp); return s.p.y; };
  assert.equal(go({ x: 1 }, 8), 354); assert.equal(go({ x: 0, down: true }), G); assert.equal(go(NONE), G);
});
test('every surface in the game can be reached and left again with the real rules, and every climb arrives', async () => {
  const { audit } = await import('../tools/routes.mjs'); for (const m of ROOMS) assert.deepEqual(audit(m).bad, [], m.id);
  const c = structuredClone(ROOMS.find((q) => q.id === 'twin')); c.ledges.push({ x: 300, y: 90, w: 40 }); assert.equal(audit(c).bad.length, 1, 'the audit can see a fault');
});
// ---- the seven districts ----
const DISTRICT = ROOMS.filter((m) => m.id in FLOOR);
test('districts: all seven can be walked to from the first stop, and lead nowhere past the bar', () => {
  assert.equal(DISTRICT.length, 7); const shut = ['bar', 'l-riad', 'l-spice'], r = explore(HOME, [], shut);
  for (const m of DISTRICT) assert.ok(r.nodes.has(m.id), m.id); for (const k of ['casa-m', 'casa-e']) assert.ok(!r.nodes.has(k), k);
  for (const m of DISTRICT) for (const d of m.doors) { const [n, e] = doorAt(d.to); assert.ok(n.id in FLOOR || nodeAt(n, e.x) === 'casa-w', d.id); }
  assert.ok(explore(HOME, [], ['l-bab']).nodes.has('casa-e'), 'the story does not need them');
});
test('districts: every place to stand has a way up, and everything stands on something', () => {
  for (const m of DISTRICT) {
    const T = tops(m), got = new Set([T[0]]), on = (c, q) => meets(c, q);
    for (const q of got) for (const l of T) if ((q.y - l.y <= 58 && l.x - (q.x + q.w) < 62 && q.x - (l.x + l.w) < 62) || m.climbs.some((c) => on(c, q) && on(c, l))) got.add(l);
    for (const l of T) assert.ok(got.has(l), `${m.id}: out of reach ${JSON.stringify(l)}`);
    for (const c of m.climbs) for (const [x, y] of ends(c)) assert.ok(T.some((q) => q.y === y && x >= q.x && x <= q.x + q.w), `${m.id}: climb at ${x} ends in the air at ${y}`);
    for (const q of [...m.foes, ...m.finds, ...m.lamps, ...m.doors]) assert.ok(T.some((t) => t.y === (q.y || G) && q.x > t.x && q.x < t.x + t.w), `${m.id}: nothing under ${q.id || q.k}`);
    const spots = [...m.doors, ...m.lamps, ...m.finds]; for (const a of spots) for (const b of spots) if (a !== b && (a.y || G) === (b.y || G)) assert.ok(Math.abs(a.x - b.x) >= 30, `${m.id}: ${a.id} and ${b.id} overlap`);
  }
});
test('districts: no demons by the mosque or the cathedral, and none within reach of a lamp or a door', () => {
  assert.deepEqual(DISTRICT.filter((m) => !m.foes.length).map((m) => m.id).sort(), [...CALM].sort());
  for (const m of DISTRICT) for (const q of [...m.lamps, ...m.doors]) {
    const s = rig({ save: { lamp: m.lamps[0].id, lit: [m.lamps[0].id] } }); s.p.x = q.x; const seen = []; for (let i = 0; i < 300; i++) { step(s, NONE, i / FPB); seen.push(...s.ev.splice(0).map((e) => e.t)); }
    assert.ok(!['kindle', 'wind', 'rouse'].some((k) => seen.includes(k)), `${m.id}: ${q.id}`);
  }
});
test('districts: their lamps save the place, and the errand adds one flame', () => {
  for (const m of DISTRICT) { assert.equal(mapOf(m.lamps[0].id), m); assert.equal(regionOf(m).id, 'casa'); assert.equal(planOf(m.id), CITY); }
  assert.equal(planOf('casa-w'), PLAN); assert.equal(maxHp(rig({ save: { flags: ['flame', 'flame2'] } })), maxHp(rig()) + 2);
});
// ---- the six regions as graphs ----
for (const main of SIX) {
  const r = main.id, own = ROOMS.filter((m) => m.id === r || m.region === r), start = [main, 0, ''], out = main.doors.find((d) => d.id === r + '-far');
  test(`${r}: every room, person and find can be reached, and the errand finished`, () => {
    const e = explore(start); for (const m of own) { assert.ok(e.nodes.has(m.id), m.id); assert.ok(PLAN[m.id], m.id); for (const o of [...m.doors, ...m.folk, ...m.finds, ...m.lamps, ...m.picks]) assert.ok(e.things.has(o.id), o.id); }
    for (const f of ['-q', '-key', '-key2', '-tale', '-bolt']) assert.ok(e.flags.has(r + f), r + f);
  });
  test(`${r}: the locked room stays locked until the errand is done`, () => {
    const e = explore(start, [], own.flatMap((m) => m.doors).filter((d) => d.lock === r + '-key2').map((d) => d.id)); assert.ok(!e.flags.has(r + '-tale'));
    assert.ok(own.some((m) => m.doors.some((d) => d.lock === r + '-key2')));
  });
  test(`${r}: the way round to the boss opens from inside, and then works from both sides`, () => {
    assert.equal(out.lock, r + '-bolt'); assert.equal(doorAt(out.to)[1].sets, r + '-bolt'); assert.ok(out.x > main.lamps[0].x && out.x < main.arena.x0);
  });
  test(`${r}: no room is a trap`, () => {
    for (const m of own) for (const d of m.doors) for (const open of [[], [r + '-key2'], [r + '-bolt']]) { const j = tops(m).findIndex((q) => q.y === (d.y || G) && d.x >= q.x && d.x <= q.x + q.w); const seen = explore([m, j, ''], open).things; assert.ok(seen.has(r + '-in') || main.lamps.some((l) => l.stop && seen.has(l.id)), `stuck at ${d.id}`); }
  });
  test(`${r}: every platform stands on a route up, and nobody waits in a wall`, () => {
    for (const m of own.filter((q) => q.region)) {
      const T = tops(m); for (const l of m.ledges) assert.ok(T.some((q) => q !== l && q.y > l.y && q.y - l.y <= 58 && l.x - (q.x + q.w) < 62 && q.x - (l.x + l.w) < 62) || T.some((q) => q.y < l.y && l.x - (q.x + q.w) < 62 && q.x - (l.x + l.w) < 62) || m.climbs.some((c) => meets(c, l)), `${m.id}: out of reach ${JSON.stringify(l)}`);
      for (const c of m.climbs) for (const [x, y] of ends(c)) assert.ok(T.some((q) => q.y === y && x >= q.x && x <= q.x + q.w), `${m.id}: climb at ${x} ends in the air at ${y}`);
      for (const q of [...m.foes, ...m.finds, ...m.folk, ...m.lamps]) assert.ok(T.some((t) => t.y === (q.y || G) && q.x > t.x && q.x < t.x + t.w), `${m.id}: nothing under ${q.id || q.k}`);
      for (const q of [...m.doors, ...m.lamps, ...m.folk, ...m.finds]) assert.ok(q.x > 12 && q.x < m.w - 20, `${m.id}: ${q.id} is in the wall`);
      const spots = [...m.doors, ...m.lamps, ...m.folk, ...m.finds]; for (const a of spots) for (const b of spots) if (a !== b && (a.y || G) === (b.y || G)) assert.ok(Math.abs(a.x - b.x) >= 30, `${m.id}: ${a.id} and ${b.id} overlap`);
    }
  });
}
test('nobody is struck in the first two seconds after a door', () => {
  const flags = ROOMS.flatMap((m) => m.doors.flatMap((d) => [d.lock, d.sets])).filter(Boolean);
  for (const m of ROOMS) for (const d of m.doors) { const s = rig({ save: { flags: [...flags], broken: ['gate', 'niche'], beaten: ['casa'], picks: ['resonance'] } }); useDoor(s, { to: d.id }); s.p.inv = 0; for (let i = 0; i < 120; i++) { step(s, NONE, i / FPB); assert.ok(!s.ev.splice(0).some((e) => ['wind', 'kindle', 'hurt'].includes(e.t)), d.id); } }
});

test('everybody has a painted body or a name to walk up to, and no drawn body is left', async () => {
  const { ROWS, UNSEEN, nameOf } = await import('../src/cast.js'), { readdirSync, readFileSync } = await import('node:fs');
  const all = [...new Set([...MAPS, ...ROOMS].flatMap((m) => [...(m.folk || []).map((q) => q.id), ...(m.npc ? ['zhor'] : [])]))];
  assert.equal(all.length, 34);
  for (const id of all) { assert.notEqual(id in ROWS, UNSEEN.includes(id), id); assert.ok(nameOf(id), id); }
  for (const f of readdirSync('src', { recursive: true }).filter((n) => String(n).endsWith('.js'))) assert.doesNotMatch(readFileSync('src/' + f, 'utf8'), /bakeFolk|folk\.js|PEOPLE\b|seller\(|props\.(seller|cat)\b/, String(f));
});
