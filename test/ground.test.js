// Everybody stands on something. A person, an animal or the foot of a ladder that hangs in the air is a fault.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOMS } from '../src/rooms.js';
import { G, useMap } from '../src/level.js';
import { createSim, freshSave, step } from '../src/sim.js';

const tops = (m) => [...m.solids.filter((q) => q.y > -400), ...m.ledges], inside = (m, x, y) => m.solids.some((q) => x > q.x && x < q.x + q.w && y - 1 > q.y && y - 1 < q.y + q.h);
const stands = (m, x, y = G) => !inside(m, x, y) && tops(m).some((q) => Math.abs(q.y - y) < 1 && x >= q.x - 7 && x <= q.x + q.w + 7);
test('people, animals, lamps, doors and demons all begin with their feet on a surface', () => {
  for (const m of ROOMS) for (const q of [...m.folk, ...m.animals, ...m.lamps, ...m.doors, ...m.foes, ...m.finds]) assert.ok(stands(m, q.x, q.y), `${m.id} ${q.id || q.k} ${q.x},${q.y || G}`);
});
test('passers-by and animals keep to level ground along the whole of their way', async () => {
  globalThis.document = { createElement: () => ({}) }; const { walkers } = await import('../src/crowd.js'); let n = 0; // where they walk needs no pictures
  for (const m of ROOMS) { useMap(m); for (const q of walkers(m, () => null)) { n++; for (let x = q.a; x <= q.b; x += 4) assert.ok(stands(m, x), `${m.id} passer-by at ${x}`); }
    for (const q of m.animals) for (let x = q.x - (q.w || 0); x <= q.x + (q.w || 0); x += 4) assert.ok(stands(m, x, q.y), `${m.id} ${q.k} at ${x}`); }
  assert.ok(n > 60, `${n}`);
});
test('every way up ends on a surface at both ends', () => {
  for (const m of ROOMS) for (const c of m.climbs) { assert.ok(stands(m, c.x, c.y), `${m.id} top ${c.x}`); if (!c.hang) assert.ok(stands(m, c.x1 ?? c.x, c.y1), `${m.id} foot ${c.x1 ?? c.x}`); }
});
test('the painted steps in Chefchaouen are walked up and down with the feet on them', () => {
  const m = ROOMS.find((q) => q.id === 'chaouen-street'), s = createSim({ ...freshSave(), lamp: 'bluestairs', clock: 720 }); useMap(m); s.foes = [];
  const go = (x, ticks) => { for (let i = 0; i < ticks; i++) { step(s, { x }, i / 40); assert.ok(s.p.ground, `${s.p.x} ${s.p.y}`); } };
  go(1, 330); assert.equal(s.p.y, 362); assert.ok(s.p.x > 1100); go(-1, 480); assert.equal(s.p.y, 368); assert.ok(s.p.x < 60); go(1, 90); assert.equal(s.p.y, G);
});
