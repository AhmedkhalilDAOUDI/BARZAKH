import test from 'node:test';
import assert from 'node:assert/strict';
import { CREW, crewIn, crewTalk, title, rahma, rule, reveal, lastDoor, later, released, goals, journal, clues, epilogue, allSettled, ENDINGS } from '../src/story.js';
import { ROOMS, CITY, PLAN, doorAt } from '../src/rooms.js';
import { MAPS, G } from '../src/maps.js';
import { FINDS } from '../src/quests.js';
import { CALM } from '../src/districts.js';
import { createSim, step, freshSave, useDoor, stir, FPB } from '../src/sim.js';

const NONE = {}, REGIONS = MAPS.map((m) => m.id), room = (id) => [...MAPS, ...ROOMS].find((m) => m.id === id);
const book = (flags = []) => { const f = new Set(flags); return { f, h: (k) => f.has(k), set: (...k) => k.forEach((q) => f.add(q)) }; };
// Hears a talk to its end, picking one answer each time, and returns every word of it.
const hear = (ls, pick) => ls.flatMap((l) => {
  const t = typeof l === 'string' ? l : Array.isArray(l) ? l[1] : l.t; assert.ok(t && !/undefined|\[object/.test(t), JSON.stringify(l));
  if (!l.ask) return [t]; assert.ok(l.ask.length > 1 && l.ask.length < 4); const i = Math.min(pick(l.ask.map((a) => a[0])), l.ask.length - 1); return [t, ...hear(l.ask[i][1](), pick)];
});
const at = (q, h, beaten = []) => { for (const m of new Set([...MAPS, ...ROOMS])) { const d = crewIn(m.id, h, beaten).find((c) => c.id === q.id && c.double); if (d) return { ...d, room: m.id }; } };

test('the crew: seven men, seven doors, seven places, and each one stands clear of everything else', () => {
  assert.deepEqual(CREW.map((q) => q.door).sort(), [...REGIONS].sort()); assert.equal(new Set(CREW.map((q) => q.room)).size, 7);
  const spots = [...CREW.map((q) => [q.room, q.x]), ...CREW.map((q) => q.man), ['casa', 330], ['cfc', 415]];
  for (const [id, x] of spots) {
    const m = room(id); assert.ok(x > 30 && x < m.w - 30);
    for (const o of [...m.doors, ...m.lamps, ...m.finds, ...m.folk]) if ((o.y || G) === G) assert.ok(Math.abs(o.x - x) >= 30, `${id}: ${x} by ${o.id}`);
    for (const s of m.solids.slice(3)) assert.ok(x < s.x || x > s.x + s.w, `${id}: ${x} in a block`);
    if (id !== 'casa') for (const f of m.foes) assert.ok(Math.abs(f.x - x) > 150 || (f.y && G - f.y > 190), `${id}: ${f.k} at ${f.x} would come for whoever talks at ${x}`);
  }
});

// The whole campaign on paper. `fate` answers what becomes of a double: 0 stay, 1 go back.
const play = (fate, last, dead = [], order = 'men first') => {
  const b = book(), save = { met: ['zhor'], beaten: [], picks: [], broken: [], flags: [] }, seen = [], places = new Set([...Object.keys(PLAN), ...Object.keys(CITY), ...REGIONS]);
  const look = () => { const g = goals(b.h, save); assert.ok(g.length); for (const [t, k] of g) { assert.ok(t && places.has(k), `${t} -> ${k}`); } seen.push(g[0][0]); clues(b.h).forEach((c) => assert.ok(c)); journal(b.h, save.beaten).flat().forEach((c) => assert.ok(c && !/undefined/.test(c), c)); return g; };
  const speak = (q, pick = 0) => { const d = at(q, b.h, save.beaten); assert.ok(d, q.id); assert.ok(title(d, b.h)); return hear(crewTalk(d, b.h, b.set), (o) => (/stay/.test(o[0]) ? fate : pick)); };
  const doors = () => REGIONS.forEach((r) => { if (save.beaten.includes(r)) return; look(); save.beaten.push(r); hear(released(r), () => 0); const q = CREW.find((c) => c.door === r); const [id, x] = q.man; const m = crewIn(id, b.h, save.beaten).find((c) => !c.double && c.x === x); assert.equal(m.id, q.id); assert.ok(hear(crewTalk(m, b.h, b.set), () => 0).length); });
  look(); assert.equal(at(CREW[0], b.h).room, 'casa'); speak(CREW[0]); assert.equal(at(CREW[0], b.h).room, 'bab'); look();
  assert.deepEqual(rule(b.h, b.set), []); hear(rahma(b.h, b.set, []), () => 0); look(); hear(rule(b.h, b.set), () => 0); assert.deepEqual(rule(b.h, b.set), []);
  if (order === 'doors first') doors();
  for (const q of CREW) {
    if (dead.includes(q.id)) { b.set('dead-' + q.id); assert.ok(!at(q, b.h)); continue; }
    for (let i = 0; i < 6 && !b.h('n-' + q.id); i++) { look(); speak(q, q.id === 'hachem' || q.id === 'taher' ? 1 : 0); if (q.id === 'bouchaib') b.set('salt'); if (q.id === 'said') b.set('crew4'); if (q.id === 'lahcen') b.set('prints'); if (q.id === 'hachem') b.set('crew7'); }
    assert.ok(b.h('n-' + q.id), q.id + ' is never named'); assert.ok(b.h('stay-' + q.id) !== b.h('home-' + q.id)); assert.ok(speak(q).length);
  }
  assert.ok(allSettled(b.h)); doors(); hear(rahma(b.h, b.set, save.beaten), () => 0); assert.match(look()[0][0], /stand up/); hear(reveal(b.h, b.set), () => 0); look(); b.set('lastwon'); look();
  let end; const words = hear(lastDoor(b.h, b.set, (e) => { end = e; }), () => last); assert.ok(b.h(end)); assert.ok(ENDINGS[end]); look(); hear(later(b.h), () => 0);
  assert.equal(epilogue(b.h).length, 7); return { ...b, end, words: words.join(' '), seen, save };
};
test('the campaign can be finished in either order, and every step says what to do next', () => {
  for (const o of ['men first', 'doors first']) { const r = play(0, 0, [], o); assert.equal(r.end, 'end-open'); assert.ok(new Set(r.seen).size > 8, o); for (const q of CREW) assert.ok(at(q, r.h, r.save.beaten), q.id + ' was told he may stay'); }
});
test('what was promised and what was done decide the ending', () => {
  const back = play(1, 0); assert.equal(back.end, 'end-open'); for (const q of CREW) assert.ok(!at(q, back.h, back.save.beaten), q.id + ' has gone back');
  const owed = play(0, 0, ['nabil']); assert.equal(owed.end, 'end-owed'); assert.match(owed.words, /struck down Nabil/); assert.match(epilogue(owed.h).join(), /Nabil: the man came home\. He says the house is quiet/);
  const all = play(0, 0, CREW.map((q) => q.id)); assert.equal(all.end, 'end-owed'); assert.equal(play(1, 1).end, 'end-shut'); assert.equal(play(0, 1, ['said']).end, 'end-shut');
});
test('the things the crew need can be found where the journal says', () => {
  for (const [k, id] of [['salt', 'marche'], ['prints', 'corniche'], ['crew4', 'twin'], ['crew7', 'cfc']]) { assert.ok(room(id).finds.some((f) => f.id === k), k); assert.ok(FINDS[k].flags.includes(k)); }
});
test('an old save can enter the last act', () => {
  const s = { ...freshSave(), beaten: [...REGIONS], met: ['zhor', 'rahma', 'finale'] }, b = book(); assert.match(goals(b.h, s)[0][0], /lost/);
  crewTalk(at(CREW[0], b.h, s.beaten), b.h, b.set); assert.match(rahma(b.h, b.set, s.beaten).join(), /Both of them/); assert.ok(rule(b.h, b.set).length); assert.equal(goals(b.h, s)[0][1], 'bab');
});

// ---- the rules of the street ----
const inRoom = (id, flags) => { const m = room(id), d = m.doors[0], s = createSim({ ...freshSave(), flags: [...flags, 'gardenbolt'] }); assert.ok(useDoor(s, { to: d.id })); s.foes = s.foes.filter((f) => f.man); s.log = []; s.go = (n, i = NONE) => { for (let k = 0; k < n; k++) { step(s, k ? { ...i, atkP: 0 } : i, s.tick / FPB); s.log.push(...s.ev.splice(0).map((e) => e.t)); } }; return s; };
const near = (s, f) => { s.p.x = f.x - 34; s.p.y = G; s.p.face = 1; s.p.inv = 1e6; };
test('a double never starts a fight, and one stray blow is forgiven', () => {
  const s = inRoom('marche', ['k-seen']), [f] = s.foes; assert.equal(f.man, 'bouchaib'); near(s, f); s.go(600); assert.equal(f.st, 'calm');
  s.go(60, { atk: 1, atkP: 1 }); assert.equal(f.st, 'calm'); assert.ok(s.log.includes('flinch')); assert.equal(f.hp, 6); s.go(400); near(s, f); s.go(60, { atk: 1, atkP: 1 }); assert.equal(f.st, 'calm', 'the first blow is long forgotten');
  near(s, f); s.go(60, { atk: 1, atkP: 1 }); assert.notEqual(f.st, 'calm'); assert.ok(s.save.flags.includes('hit-bouchaib')); assert.ok(!s.save.flags.includes('dead-bouchaib'));
});
test('a quick combo or a shockwave does not provoke one, nor a blow meant for a demon', () => {
  const s = inRoom('marche', ['k-seen']), [f] = s.foes; near(s, f); for (let i = 0; i < 3; i++) s.go(12, { atk: 1, atkP: 1 }); s.go(30); assert.equal(f.st, 'calm');
  s.save.picks.push('resonance'); s.p.en = 100; s.go(60, { atk: 1, atkP: 1 }); near(s, f); const t = s.p.en; s.go(80, { atk: 1, atkP: 1 }); s.go(40); assert.ok(f.hp === 6 || f.st !== 'calm'); assert.ok(t >= 0);
  const r = inRoom('marche', ['k-seen']), [g] = r.foes; r.foes.push({ ...g, id: 99, man: undefined, st: 'daze', t: -1e6, x: g.x + 60, hp: 50 }); near(r, g); for (let i = 0; i < 4; i++) { near(r, g); r.go(60, { atk: 1, atkP: 1 }); } assert.equal(g.st, 'calm');
});
test('striking one down is kept in the save, and he is gone from the street', () => {
  const s = inRoom('marche', ['k-seen']), [f] = s.foes; near(s, f); s.go(60, { atk: 1, atkP: 1 }); near(s, f); s.go(60, { atk: 1, atkP: 1 }); f.hp = 1; for (let i = 0; i < 8 && f.hp > 0; i++) { s.p.x = f.x - 30; s.p.face = 1; s.go(40, { atk: 1, atkP: 1 }); }
  assert.ok(s.log.includes('mandown')); assert.ok(s.save.flags.includes('dead-bouchaib')); useDoor(s, { to: 'mc-bab' }); assert.ok(!s.foes.some((q) => q.man && !q.wild)); assert.ok(!crewIn('marche', (k) => s.save.flags.includes(k), []).length);
});
test('nobody can be struck in the calm places or in the Old Medina street', () => {
  for (const id of CALM) assert.ok(!inRoom(id, ['k-seen']).foes.length, id); assert.ok(!createSim(freshSave()).foes.some((f) => f.man));
});
test('Nabil goes on ahead, and is not left behind as somebody to hit', () => {
  const s = inRoom('ville', ['k-seen']), crew = () => s.foes.filter((f) => !f.wild).length; assert.equal(crew(), 1); s.save.flags.push('nabil1'); s.go(1); assert.equal(crew(), 0); assert.ok(inRoom('cfc', ['k-seen', 'nabil1']).foes.some((f) => f.man === 'nabil'));
});
test('the Doorkeeper stands up once more, falls once more, and the count of doors stays seven', () => {
  const s = createSim({ ...freshSave(), beaten: [...REGIONS], flags: ['bar'], broken: ['gate'], lamp: 'trench', lit: ['trench'] }); assert.equal(s.boss, null);
  s.save.flags.push('last'); stir(s); assert.ok(s.boss.hp > MAPS[0].boss.hp); s.boss.st = 'dying'; s.boss.t = 0; for (let i = 0; i < 300; i++) step(s, NONE, i / FPB);
  assert.equal(s.save.beaten.length, 7); assert.ok(s.save.flags.includes('lastwon')); stir(s); assert.equal(s.boss, null); assert.ok(doorAt('l-bab'));
});
