import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim, freshSave, step, turnClock, spawn } from '../src/sim.js';
import { ROOMS } from '../src/rooms.js';
import { isDay, hour, DAWN, DUSK } from '../src/clock.js';
import { useMap } from '../src/level.js';
import { daylight } from '../src/day.js';

const still = { x: 0 }, run = (s, n) => { for (let i = 0; i < n; i++) step(s, still, s.tick / 40); };
const lamps = ROOMS.flatMap((m) => m.lamps.map((l) => [m, l.id]));
const at = (lamp, clock, o = {}) => createSim({ ...freshSave(), lamp, clock, ...o });

test('no demon and no guardian is anywhere by day, and both are back at night', () => {
  let night = 0;
  for (const [m, id] of lamps) {
    const d = at(id, 12 * 60); assert.ok(d.foes.every((f) => f.st === 'calm'), id); assert.equal(d.boss, null, id);
    const n = at(id, 23 * 60); night += n.foes.filter((f) => f.st !== 'calm').length; assert.equal(!!n.boss, !!m.boss, id);
  }
  assert.ok(night > 20);
});
test('the switch works both ways, at once, and nothing gets up beside you', () => {
  for (const [, id] of lamps) {
    const s = at(id, 23 * 60); assert.ok(turnClock(s)); assert.ok(isDay(s.save.clock) && s.foes.every((f) => f.st === 'calm') && !s.boss && !s.shots.length);
    assert.ok(turnClock(s)); assert.ok(!isDay(s.save.clock)); for (const f of s.foes) assert.ok(f.st === 'calm' || Math.abs(f.x - s.p.x) > 170, id);
  }
});
test('night falls and day breaks by themselves, once each, and the hour is kept in the save', () => {
  const s = at('gatestop', DUSK - 0.5), seen = []; for (let i = 0; i < 60; i++) { run(s, 1); seen.push(...s.ev.splice(0).map((e) => e.t)); }
  assert.deepEqual(seen.filter((t) => t === 'dusk' || t === 'dawn'), ['dusk']); assert.ok(s.foes.some((f) => f.st !== 'calm'));
  s.save.clock = DAWN - 0.5; run(s, 60); assert.ok(s.day && s.foes.every((f) => f.st === 'calm'));
  const again = createSim(JSON.parse(JSON.stringify(s.save))); assert.equal(again.day, true); assert.equal(hour(s.save.clock), '06:00');
  assert.equal(at('gatestop', undefined, { clock: freshSave().clock }).day, false); // a save from before there was an hour begins at night
});
test('a guardian\'s fight stops the clock and refuses the switch', () => {
  const s = at('trench', DUSK + 1); s.locked = true; const c = s.save.clock; run(s, 200); assert.equal(s.save.clock, c); assert.equal(turnClock(s), false);
});
test('the hidden jinn are out only at night, do nothing, and leave no mark on the story', () => {
  const s = at('gatestop', 23 * 60); useMap(ROOMS.find((m) => m.id === 'rabat')); s.save.lamp = ROOMS.find((m) => m.id === 'rabat').lamps[0].id; spawn(s);
  const h = s.foes.filter((f) => f.wild); assert.equal(h.length, 2); s.p.x = h[0].x; run(s, 400); assert.equal(h[0].st, 'calm');
  turnClock(s); assert.equal(s.foes.filter((f) => f.wild).length, 0); assert.ok(!s.save.flags.some((k) => /^(hit|dead)-/.test(k)));
});
test('each modern district has one disguised jinn by night, clear of doors, and none by day', () => {
  for (const [id, who] of [['cfc', 'suit'], ['twin', 'blazer'], ['ville', 'coat'], ['marche', 'hoodie']]) {
    const m = ROOMS.find((q) => q.id === id), s = at(m.lamps[0].id, 23 * 60), wild = () => s.foes.filter((f) => f.wild); useMap(m); spawn(s); assert.deepEqual(wild().map((f) => f.man), [who]);
    run(s, 300); assert.equal(wild()[0].st, 'calm'); assert.ok(m.doors.every((d) => Math.abs(d.x - wild()[0].x) > 40), id); turnClock(s); assert.equal(wild().length, 0);
  }
});
test('daylight lifts a night picture, turns its sky, and leaves a day picture as it was painted', () => {
  const W = 8, H = 8, px = (f) => Uint8ClampedArray.from({ length: W * H * 4 }, (_, i) => f(Math.floor(i / 4 / W), i % 4));
  const night = px((y, c) => (y < 4 ? [20, 24, 60, 255] : [70, 55, 40, 255])[c]), o = daylight(night, W, H);
  assert.ok(o[2] > 200 && o[0] < o[2]); assert.ok(o[(7 * W) * 4] > 120); assert.equal(night[0], 20);
  const day = px((y, c) => [200, 190, 170, 255][c]); assert.equal(daylight(day, W, H), day);
});
test('nobody can be struck by the cathedral or on the waterfront, whatever the hour', () => {
  for (const lamp of ['gardenlamp', 'sealamp']) for (const clock of [12 * 60, 23 * 60]) assert.equal(at(lamp, clock, { flags: ['k-seen', 'k-told'] }).foes.length, 0, lamp);
});
