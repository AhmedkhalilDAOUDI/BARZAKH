// Walks every place in the game with the real rules and writes down what it found in ROUTES.md.
//   node tools/routes.mjs [room ...]     prints what cannot be reached or left; with no names it covers all rooms and writes the file
// From every surface it tries every ladder, stair and door, and jumps, drops and dashes at every other surface near enough to matter.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createSim, step, freshSave, FPB, climbX } from '../src/sim.js';
import { G, useMap } from '../src/level.js';
import { ROOMS, nodeName } from '../src/rooms.js';
import { CREW, hiddenIn } from '../src/story.js';

// everybody and everything that answers to the same button as a climb, and from how far. The bar is left out: one press lifts it for good
const taken = (m) => [...m.doors.map((q) => [q.id, q.x, q.y, 15]), ...m.lamps.map((q) => [q.id, q.x, G, 20]), ...m.folk.map((q) => [q.id, q.x, q.y, 24]), ...hiddenIn(m.id).map((q) => ['hidden ' + q.id, q.x, G, 24]), ...m.finds.map((q) => [q.id, q.x, q.y, 18]), ...(m.npc ? [['zhor', m.npc, G, 40]] : []), ...CREW.flatMap((q) => [...(q.room === m.id ? [[q.id, q.x, G, 24]] : []), ...(q.man[0] === m.id ? [[q.id + ' himself', q.man[1], G, 24]] : [])])];

const FLAGS = [...new Set(ROOMS.flatMap((m) => [...m.doors.flatMap((d) => [d.lock, d.sets]), ...m.climbs.map((c) => c.need), ...m.gates.map((g) => g.id)]).filter(Boolean))];
export const surfaces = (m) => [{ x: 0, y: G, w: m.w - 16 }, ...m.solids.slice(3).filter((q) => q.y > -400 && !(q.step && q.w < 20)), ...m.ledges];
const under = (S, x, y) => S.findIndex((q) => Math.abs(q.y - y) < 1 && x + 7 > q.x && x - 7 < q.x + q.w);
// One attempt: stand at (x, y), follow the plan, say where he comes to rest.
function attempt(m, S, flags, x, y, plan, ticks = 150) {
  const s = attempt.sim; s.save.flags = flags; s.foes = []; s.boss = null; s.locked = false;
  Object.assign(s.p, { x, y, vx: 0, vy: 0, st: 'idle', t: 0, buf: null, hold: 0, ground: true, coyote: 6, drop: 0, noGrab: 0, noClimb: 0, dodgeCd: 0, airDodge: true, inv: 99, hp: 5 });
  let left = false;
  for (let i = 0; i < ticks; i++) { s.p.inv = 99; step(s, plan(i, s.p), i / FPB); s.ev.length = 0; s.foes.length = 0; s.boss = null; s.locked = false; if (!s.p.ground) left = true; else if (left && i > 4) return under(S, s.p.x, s.p.y); }
  return under(S, s.p.x, s.p.y);
}
export function walk(m, flags = FLAGS) {
  attempt.sim = createSim({ ...freshSave(), flags: [...flags], broken: ['gate', 'niche'], beaten: ['casa'] }); attempt.sim.day = true; useMap(m);
  const S = surfaces(m), way = S.map(() => new Map()), add = (a, b, how) => { if (b >= 0 && b !== a && !way[a].has(b)) way[a].set(b, how); };
  for (const c of m.climbs) {
    if (c.need && !flags.includes(c.need)) continue; const foot = c.x1 ?? c.x, a = under(S, c.x, c.y), b = under(S, foot, c.y1), n = Math.ceil((c.y1 - c.y) / 1.9) + 12;
    if (c.hang) { const g = under(S, foot, G), got = attempt(m, S, flags, foot, G, (i, p) => ({ x: 0, up: true, jump: p.st !== 'climb', jumpP: i === 0 }), n + 90); add(g, got, c.k); if (got !== a) way[0].set(-1, c.k + ' not caught'); }
    if (b >= 0) { const got = attempt(m, S, flags, foot, c.y1, (i, p) => ({ x: 0, up: p.y > c.y + 0.5 }), n); add(b, got, c.k); }
    if (a >= 0) add(a, attempt(m, S, flags, c.x, c.y, () => ({ x: 0, down: true }), n + 60), c.k);
  }
  S.forEach((q, a) => S.forEach((r, b) => {
    if (a === b || way[a].has(b) || (q.y === G && r.y === G)) return; const gap = Math.max(r.x - (q.x + q.w), q.x - (r.x + r.w), 0), up = q.y - r.y; if (gap > 190 || up > 90) return;
    const goal = Math.max(r.x + 9, Math.min(r.x + r.w - 9, Math.max(q.x + 2, Math.min(q.x + q.w - 2, r.x + r.w / 2)))), dir = gap ? (r.x > q.x ? 1 : -1) : 0, from = [];
    if (dir) for (const back of [4, 24, 48]) from.push(dir > 0 ? Math.max(q.x + 2, q.x + q.w - back) : Math.min(q.x + q.w - 2, q.x + back)); else from.push(goal);
    const steer = (p) => (Math.abs(p.x - goal) < 4 ? 0 : Math.sign(goal - p.x)), edge = (p) => (dir > 0 ? p.x > q.x + q.w + 1 : p.x < q.x - 1);
    for (const x of from) for (const dash of [0, 1]) {
      if (x < 12 || x > m.w - 24) continue; let jumped = false, t0 = 0;
      const got = attempt(m, S, flags, x, q.y, (i, p) => { if (!jumped && (!dir || edge(p) || (dir > 0 ? p.x > q.x + q.w - 3 : p.x < q.x + 3))) { jumped = true; t0 = i; return { x: dir, jump: true, jumpP: 1 }; } return { x: jumped && !dash ? steer(p) : dir || steer(p), jump: true, dodgeP: dash && jumped && i - t0 === 16 }; });
      if (got >= 0) add(a, got, dash ? 'jump and dash' : got === b && up < 0 ? 'drop' : 'jump'); if (way[a].has(b)) return; if (!dir) break;
    }
    if (up < 0) for (const d of [-1, 1]) add(a, attempt(m, S, flags, Math.max(13, Math.min(m.w - 25, d < 0 ? q.x + 3 : q.x + q.w - 3)), q.y, () => ({ x: d })), 'drop');
    if (up < 0 && q.y < G) add(a, attempt(m, S, flags, goal, q.y, (i) => ({ x: 0, down: i < 6, jumpP: i === 1 })), 'drop through');
  }));
  return { S, way };
}
const flood = (way, from) => { const got = new Set([from]); for (const a of got) for (const b of way[a].keys()) got.add(b); return got; };
export function audit(m, flags) {
  const { S, way } = walk(m, flags), from = flood(way, 0), bad = [], at = (q) => under(S, q.x, q.y || G), name = (q) => `${q.x},${q.y} to ${q.x + q.w}`;
  S.forEach((q, i) => { if (!from.has(i)) bad.push(`cannot reach ${name(q)}`); else if (i && !flood(way, i).has(0)) bad.push(`cannot leave ${name(q)}`); });
  for (const q of [...m.doors, ...m.finds, ...m.picks, ...m.lamps, ...m.folk]) if (!from.has(at(q))) bad.push(`cannot reach ${q.id}`);
  for (const c of m.climbs) if (!c.need || !flags || flags.includes(c.need)) { const a = under(S, c.x, c.y), b = under(S, c.x1 ?? c.x, c.y1); if (a < 0) bad.push(`climb ${c.x},${c.y} has no top`); if (b < 0 && !c.hang) bad.push(`climb ${c.x},${c.y} has no foot`); if (b >= 0 && way[b].get(a) !== c.k && !way[b].has(a) || (c.hang && way[0].has(-1))) bad.push(`climb ${c.x},${c.y} does not arrive`);
    if (!c.hang) for (const [id, x, y, r] of taken(m)) if (Math.abs((y || G) - c.y1) < 4 && Math.abs(x - (c.x1 ?? c.x)) < r + 2) bad.push(`the foot of climb ${c.x1 ?? c.x},${c.y1} is taken by ${id}`); }
  return { S, way, bad, ways: way.flatMap((w) => [...w.values()]) };
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const only = process.argv.slice(2), rows = []; let wrong = 0;
  for (const m of ROOMS) {
    if (only.length && !only.includes(m.id)) continue; const r = audit(m), n = (k) => r.ways.filter((w) => w === k).length; wrong += r.bad.length; for (const b of r.bad) console.log(m.id + ': ' + b);
    rows.push(`| ${nodeName(m.id === 'casa' ? 'casa-w' : m.id)} (\`${m.id}\`) | ${m.ledges.length} | ${m.climbs.filter((c) => c.k === 'ladder').length} | ${m.climbs.filter((c) => c.k === 'stairs').length} | ${m.climbs.filter((c) => c.k === 'rope' || c.k === 'rough').length} | ${m.doors.length} | ${n('jump')} | ${n('jump and dash')} | ${n('drop') + n('drop through')} | ${r.bad.length ? r.bad.join('; ') : 'all reached, none a trap'} |`);
  }
  console.log(rows.length + ' rooms, ' + wrong + ' faults');
  if (!only.length) writeFileSync(new URL('../ROUTES.md', import.meta.url), `# Every route, walked\n\nWritten by \`node tools/routes.mjs\`, which plays each room with the game's own rules: from every surface it climbs, jumps, drops and dashes at the others, with every lock open. A surface that cannot be reached from the ground, or left again, is a fault. The locks are checked separately by the tests. Painted steps and ladders that lead nowhere in the game are listed in section 9 of ART_REQUESTS.md; they carry no mark in the game.\n\n| Place | Surfaces | Ladders | Stairs | Ropes and brick | Doors | Jumps | Need a dash | Drops | Result |\n|---|---|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`);
  process.exitCode = wrong ? 1 : 0;
}
