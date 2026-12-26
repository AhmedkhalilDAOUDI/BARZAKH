// Passers-by and stallholders in the streets by day. Like the animals, they are only seen: no rule knows about them.
import { G, SOLIDS } from './level.js';
import { ROWS } from './cast.js';
import { walker, pics } from './quarter.js';
import { hash } from './pix.js';

const FACES = Object.keys(ROWS).filter((k) => ROWS[k] >= 20 && ROWS[k] < 44 && !['bilmawen', 'itto', 'salem', 'zineb'].includes(k)); // nobody in a costume of their own
// Who is about in the modern districts. Anywhere else it is the people of the old quarters.
const CITY = {
  cfc: ['clerk', 'banker', 'architect', 'analyst', 'guard', 'rider', 'student', 'neighbour'], ville: ['waiter', 'clerk', 'student', 'retired', 'shopper', 'rider', 'neighbour', 'analyst'],
  twin: ['shopper', 'banker', 'neighbour', 'vendor', 'guard', 'student', 'retired', 'analyst'], marche: ['vendor', 'shopper', 'waiter', 'retired', 'fatna', 'samira', 'hassan', 'rider'],
  cathedrale: ['student', 'retired', 'shopper', 'neighbour', 'analyst', 'architect', 'yamina'], corniche: ['neighbour', 'student', 'retired', 'shopper', 'vendor', 'clerk', 'larbi'],
};
export function walkers(map) {
  if (map.indoor) return [];
  const here = map.folk.map((q) => q.id), sd = map.id.length * 7 + map.w, pool = (CITY[map.id] || FACES).filter((k) => !here.includes(k)).sort((a, b) => hash(ROWS[a], sd) - hash(ROWS[b], sd));
  // stretches of open ground: people turn round at a wall
  const cuts = [30, map.w - 30]; for (const q of SOLIDS) if (q.y < G && q.y + q.h > G - 60) cuts.push(q.x - 14, q.x + q.w + 14); cuts.sort((a, b) => a - b);
  const inside = (x) => SOLIDS.some((q) => q.y < G && q.y + q.h > G - 60 && x > q.x - 13 && x < q.x + q.w + 13), runs = cuts.slice(1).map((b, i) => [cuts[i], b]).filter(([a, b]) => b - a > 140 && !inside((a + b) / 2));
  if (!runs.length) return [];
  const n = Math.min(pool.length, Math.max(5, Math.round(map.w / 190)));
  return pool.slice(0, n).map((id, i) => { const [a, b] = runs[i % runs.length], x = a + 20 + hash(i, sd, 3) * (b - a - 40); return { x, a, b, face: i % 2 ? 1 : -1, v: 0.38 + hash(i, sd, 5) * 0.3, n: 0, f: walker(id), wait: 0, stall: ROWS[id] < 44 && i % 4 === 3 && ['kit-crates', 'kit-sacks'][(i >> 2) % 2] }; });
}
// light: 1 at noon, 0 at night. At dusk they go home one after another, not all at once.
export function stroll(all, light, both, put, fade) {
  for (const [i, q] of all.entries()) {
    const here = Math.max(0, Math.min(1, (light - (i / all.length) * 0.8) * 6)); if (!here) continue; fade(here);
    if (q.stall) { const im = pics[q.stall]; put(im, q.x + 26, G - im.height, false, im.width >> 1); both(q.f[0], q.x, G - 88, false, 40); continue; }
    if (q.wait) q.wait--; else { q.x += q.face * q.v; q.n += q.v; if (q.x < q.a || q.x > q.b) { q.x = Math.max(q.a, Math.min(q.b, q.x)); q.face *= -1; } else if (Math.random() < 0.0015) q.wait = 120 + Math.random() * 200; }
    both(q.wait ? q.f[0] : q.f[1 + (Math.floor(q.n / 9) % 2)], q.x, G - 88, q.face < 0, 40);
  }
  fade(1);
}
