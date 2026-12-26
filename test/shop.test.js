// Money, goods and what they do. The bare game must stay exactly as it was for whoever never buys anything.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DAY, ITEMS, SHOPS, WORN, buy, count, equip, forge, left, minds, priceOf, refuse, sell, tidy, traderAt, worth } from '../src/shop.js';
import { MOVES, WEAPONS, createSim, dress, freshSave, maxHp, movesOf, numbers, spawn, step, strikePlayer, use } from '../src/sim.js';
import { ROOMS } from '../src/rooms.js';
import { G, useMap } from '../src/level.js';
import { ROWS } from '../src/cast.js';
import { hiddenIn, crewIn } from '../src/story.js';
import { readFileSync } from 'node:fs';

const rich = (o = {}) => ({ ...freshSave(), purse: 9999, outfits: ['alim', 'medersa', 'guerab', 'gnawa'], beaten: ['casa', 'fes', 'rabat'], ...o }), again = (s) => tidy(JSON.parse(JSON.stringify(s)));
const quiet = (save) => { const s = createSim(save); s.foes = []; s.boss = null; return s; }, run = (s, n, o = {}) => { for (let i = 0; i < n; i++) step(s, { x: 0, ...o }, s.tick / 40); };
const demon = (s, dx, o = {}) => { const f = { id: 1, k: 'ghoul', sp: 1, x: s.p.x + dx, y: G, hx: s.p.x + dx, hy: G, vx: 0, vy: 0, face: -1, hp: 6, st: 'stalk', t: 0, flash: 0, due: 0, n: 0, cd: 999, ...o }; s.foes.push(f); return f; };

test('buying takes the price, gives the thing, and empties the shelf', () => {
  const s = rich({ purse: 20 }); assert.equal(buy(s, 'm-khadija', 'tea'), ''); assert.deepEqual([s.purse, count(s, 'tea'), left(s, 'm-khadija', 'tea')], [12, 1, 3]); assert.equal(s.hand, 'tea');
});
test('too little money buys nothing and costs nothing', () => {
  const s = rich({ purse: 7 }), was = JSON.stringify([s.purse, s.bag]); assert.equal(buy(s, 'm-khadija', 'tea'), 'You are 1 dh short'); assert.equal(JSON.stringify([s.purse, s.bag]), was);
});
test('an empty shelf stays empty until the next day', () => {
  const s = rich(); buy(s, 'm-khadija', 'honey'); buy(s, 'm-khadija', 'honey'); const p = s.purse; assert.equal(buy(s, 'm-khadija', 'honey'), 'Sold out until tomorrow'); assert.equal(s.purse, p);
  s.clock = 720; assert.equal(left(s, 'm-khadija', 'honey'), 0, 'the day switch does not fill it'); s.time += DAY; assert.equal(left(s, 'm-khadija', 'honey'), 2);
});
test('nobody carries more than three of a drink, or two of the same coat', () => {
  const s = rich({ bag: { tea: 3 } }); assert.equal(refuse(s, 'm-khadija', 'tea'), 'You cannot carry more'); buy(s, 'm-kenza', 'waistcoat'); assert.equal(buy(s, 'm-saadia', 'waistcoat'), 'You have it');
});
test('better goods wait for doors to be shut, and for the outfit they belong to', () => {
  const s = rich({ beaten: [] }); assert.match(refuse(s, 'm-omar', 'shod'), /door/); s.beaten = ['casa']; assert.equal(refuse(s, 'm-omar', 'shod'), ''); s.outfits = ['alim']; assert.match(refuse(s, 'm-omar', 'thin'), /outfit/); assert.match(refuse(s, 'm-saadia', 'burnous'), /3 doors/);
});
test('selling pays half, takes the thing off, and puts it back on the shelf', () => {
  const s = rich({ purse: 100 }); buy(s, 'm-kenza', 'waistcoat'); equip(s, 'waistcoat'); assert.equal(left(s, 'm-kenza', 'waistcoat'), 0); assert.equal(sell(s, 'm-kenza', 'waistcoat'), '');
  assert.deepEqual([s.purse, s.gear, count(s, 'waistcoat'), left(s, 'm-kenza', 'waistcoat')], [62, {}, 0, 1]); assert.equal(sell(s, 'm-kenza', 'waistcoat'), 'You have none'); assert.equal(s.purse, 62);
});
test('no merchant can be made to buy back for more than anybody asks', () => {
  for (const shop in SHOPS) for (const id in SHOPS[shop].goods) { assert.ok(ITEMS[id], id); assert.ok(worth(id) < priceOf(shop, id), `${shop} ${id}`); }
  for (const id in ITEMS) if (ITEMS[id].kind !== 'find') assert.ok(Object.values(SHOPS).some((q) => id in q.goods), `nobody sells ${id}`);
});
test('with nothing bought, every number is the one the game had before', () => {
  for (const k in WEAPONS) assert.equal(movesOf({ save: { ...freshSave(), outfit: k } }), WEAPONS[k].moves); assert.equal(maxHp({ save: freshSave() }), 6);
  assert.deepEqual(numbers(freshSave()), { strong: 2, reach: 62, wide: 0, wait: 0, light: 5, flames: 6, barrier: 22, dodge: 34, climb: 100, glow: 40, coin: 100 });
});
test('a better weapon keeps its own way of fighting, and thrown things reach no further than before', () => {
  const bare = JSON.stringify(MOVES);
  for (const id in ITEMS) if (ITEMS[id].fit) { const from = WEAPONS[ITEMS[id].fit].moves, to = forge(from, ITEMS[id]); for (const k in from) { assert.equal(!!to[k].shot, !!from[k].shot, id); assert.equal(to[k].shot?.range, from[k].shot?.range); assert.equal(to[k].dur, from[k].dur); if (k !== 'atk3') assert.equal(to[k].dmg, from[k].dmg, id); } }
  assert.equal(JSON.stringify(MOVES), bare);
  const s = quiet(rich({ bag: { shod: 1 }, gear: { alim: 'shod' } })); assert.equal(movesOf(s).atk3.dmg, 3); s.save.outfit = 'medersa'; assert.equal(movesOf(s), WEAPONS.medersa.moves);
});
test('clothes add flames without lighting them, and taking them off never leaves too many', () => {
  const s = quiet(rich({ bag: { burnous: 1 } })); dress(s, 'burnous'); assert.deepEqual([maxHp(s), s.p.hp], [8, 6]); s.p.hp = 8; dress(s, 'burnous'); assert.deepEqual([maxHp(s), s.p.hp], [6, 6]);
});
test('drinks do what they say, once each, and are not wasted', () => {
  const s = quiet(rich({ bag: { tea: 2, blossom: 1, rue: 1, coffee: 1 } })); assert.match(use(s, 'tea'), /lit already/); assert.equal(count(s.save, 'tea'), 2);
  s.p.hp = 1; assert.equal(use(s, 'tea'), ''); assert.deepEqual([s.p.hp, count(s.save, 'tea')], [3, 1]); assert.equal(use(s, 'tea'), 'Not now'); run(s, 50);
  s.p.en = 10; use(s, 'blossom'); assert.equal(s.p.en, 65); assert.equal(use(s, 'blossom'), 'There is none left'); run(s, 50);
  use(s, 'rue'); s.p.inv = 0; assert.equal(strikePlayer(s, { x: 0 }), 'guard'); assert.equal(s.p.hp, 3); s.p.inv = 0; assert.equal(strikePlayer(s, { x: 0 }), 'hit'); assert.equal(s.p.hp, 2);
  run(s, 60); assert.equal(use(s, 'coffee'), ''); s.p.pressErr = 9; step(s, { x: 0, atkP: 1, atk: 1 }, 0.5); assert.equal(s.p.on, true); run(s, 15 * 60 + 60); assert.ok(!s.p.buffs.beat);
});
test('the quick buttons work in the middle of a fight, and say why when they cannot', () => {
  const s = quiet(rich({ bag: { tea: 1, smoke: 1 }, hand: 'tea', spell: 'smoke' })); s.p.hp = 2; s.stop = 5; step(s, { x: 0, itemP: 1 }, 0); assert.equal(s.p.hp, 4); assert.equal(s.save.hand, ''); run(s, 60);
  s.p.en = 5; s.ev.length = 0; step(s, { x: 0, castP: 1 }, 0); assert.match(s.ev.find((e) => e.t === 'cannot').why, /35 light/);
});
test('smoke dazes demons, salt keeps them out, henna hits harder, and quiet people are left alone', () => {
  const s = quiet(rich({ bag: { smoke: 1, salt: 1, henna: 1, benzoin: 1 } })), f = demon(s, 60), calm = demon(s, 80, { st: 'calm' }); s.p.en = 100; assert.equal(use(s, 'smoke'), ''); assert.equal(s.p.en, 65); assert.equal(f.st, 'daze'); assert.equal(calm.st, 'calm');
  s.foes = []; run(s, 60); s.p.en = 100; use(s, 'salt'); const g = demon(s, 30, { cd: 0 }); run(s, 200); assert.ok(Math.abs(g.x - s.p.x) > 60, `${g.x - s.p.x}`); assert.equal(s.p.hp, 6); run(s, 200); assert.equal(s.salt, null);
  s.foes = []; const h = demon(s, 40); s.p.en = 100; s.p.face = 1; use(s, 'henna'); step(s, { x: 0, atkP: 1, atk: 1 }, 0.5); run(s, 12); assert.equal(h.hp, 4);
  s.p.hp = 1; s.p.en = 100; s.p.sip = 0; s.p.st = 'idle'; use(s, 'benzoin'); assert.deepEqual([s.p.hp, Math.floor(s.p.en)], [3, 40]);
});
test('the khamsa takes one last blow, and then only after a rest', () => {
  const s = quiet(rich({ bag: { khamsa: 1 }, gear: { charm: 'khamsa' } })); s.p.hp = 1; s.p.inv = 0; strikePlayer(s, { x: 0 }); assert.equal(s.p.hp, 1); s.p.inv = 0; s.p.st = 'idle'; strikePlayer(s, { x: 0 }); assert.equal(s.p.hp, 0);
});
test('demons leave coins. People, and jinn who only stood there, do not', () => {
  const pay = (o) => { const s = quiet(rich({ purse: 0, outfit: 'alim' })); const f = demon(s, 40, { hp: 1, ...o }); s.p.face = 1; step(s, { x: 0, atkP: 1, atk: 1 }, 0.5); run(s, 12); assert.ok(f.hp <= 0); return s.save.purse; };
  assert.equal(pay({}), 4); assert.equal(pay({ man: 'suit', wild: true }), 0); assert.equal(pay({ man: 'karim' }), 0);
});
test('money, goods, gear and shelves come back out of a save as they went in', () => {
  const s = rich({ purse: 500 }); buy(s, 'm-omar', 'olive'); buy(s, 'm-khadija', 'honey'); buy(s, 'm-mbarka', 'smoke'); equip(s, 'olive'); const b = again(s);
  assert.deepEqual([b.purse, b.bag, b.gear, b.hand, b.spell], [s.purse, s.bag, { alim: 'olive' }, 'honey', 'smoke']); assert.equal(left(b, 'm-khadija', 'honey'), 1); assert.equal(movesOf({ save: b }).atk1.box[1], 68);
});
test('a damaged save cannot break the shop or mint goods', () => {
  const b = tidy({ ...freshSave(), purse: 'lots', bag: { tea: 99, shod: 3, gone: 1, olive: -2, toString: 4 }, gear: { alim: 'tea', body: 'shod', feet: 7, alimx: 'shod' }, hand: 'shod', spell: 'tea', sold: null }); assert.deepEqual([b.purse, b.bag, b.gear, b.hand, b.spell], [0, { tea: 3, shod: 1 }, {}, '', '']); assert.equal(left(b, 'm-khadija', 'tea'), 4);
  for (const v of [null, [], 'x', 4]) assert.deepEqual(tidy({ ...freshSave(), bag: v, gear: v }).bag, {});
});
test('every merchant stands on open ground, clear of everything else that answers to the same button', () => {
  const spots = [...Object.entries(SHOPS).filter(([, q]) => q.x).map(([id, q]) => [id, q.room, q.x]), ['trader', 'cafe', traderAt({ ...freshSave(), clock: 1300 }).x], ...Array.from({ length: 9 }, (_, i) => { const t = traderAt({ ...freshSave(), beaten: ['casa'], clock: 720, time: i * DAY }); return ['trader', t.room, t.x]; })];
  assert.equal(new Set(spots.map((q) => q[1] + q[2])).size, 21);
  for (const [id, room, x] of spots) { const m = ROOMS.find((q) => q.id === room), men = crewIn(room, () => false, []).concat(crewIn(room, () => true, ['casa', 'rabat', 'fes', 'tangier', 'chaouen', 'atlas', 'desert']));
    const near = [...m.doors, ...m.lamps, ...m.finds, ...m.folk.filter((q) => q.id !== id), ...hiddenIn(room), ...men, ...m.climbs.map((c) => ({ id: 'climb', x: c.x1 ?? c.x, y: c.y1 })), ...m.gates.map((g) => ({ id: g.id, x: g.from }))].filter((q) => (q.y || G) === G && Math.abs(q.x - x) < 40);
    assert.deepEqual(near.map((q) => q.id), [], `${id} in ${room}`); assert.ok(m.solids.every((q) => q.y >= G || x < q.x - 12 || x > q.x + q.w + 12), `${id} in a wall`); assert.ok(!m.arena || x < m.arena.x0 - 80, `${id} in an arena`); assert.ok(id in ROWS, id); assert.ok(room !== 'cathedrale'); }
});
test('merchants keep their hours, and the trader keeps moving but never past a shut line', () => {
  assert.deepEqual([minds('m-omar', true), minds('m-omar', false), minds('m-mbarka', true), minds('m-mbarka', false), minds('m-tuda', false)], [true, false, false, true, true]);
  const at = (d, beaten, clock = 720) => traderAt({ ...freshSave(), beaten, clock, time: d * DAY }).room; assert.equal(new Set(Array.from({ length: 9 }, (_, d) => at(d, ['casa']))).size, 9); for (let d = 0; d < 9; d++) { assert.ok(['casa', 'ville', 'corniche'].includes(at(d, []))); assert.equal(at(d, [], 1300), 'cafe'); }
});
test('every kind of merchant can be met in Casablanca before the first door is shut', () => {
  const casa = Object.values(SHOPS).filter((q) => ROOMS.find((m) => m.id === q.room)?.region === 'casa'), s = { ...freshSave(), purse: 999 }; const kinds = new Set(casa.flatMap((q) => Object.keys(q.goods)).filter((id) => !ITEMS[id].need).map((id) => ITEMS[id].kind)); for (const k of [...WORN, 'drink', 'spell']) assert.ok(kinds.has(k), k);
});
test('everything that is sold is made of letters the game can print', () => { const f = readFileSync(new URL('../tools/font.mjs', import.meta.url), 'utf8'); for (const t of [...Object.values(ITEMS).flatMap((q) => [q.name, q.t]), ...Object.values(SHOPS).flatMap((q) => [q.name, q.trade, q.says])]) for (const c of t) assert.ok(/[ -~é]/.test(c), `${c} in ${t}`); assert.ok(f.includes('é')); });
