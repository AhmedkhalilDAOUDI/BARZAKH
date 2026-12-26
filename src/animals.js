// Animals that live in the rooms. They only wander and rest: nothing in the rules knows about them, and no fight touches them.
import { G } from './level.js';
import { pics } from './quarter.js';

// Each sheet row holds eight poses. rest: poses to settle in, walk: the stride, fly: birds only.
const KINDS = {
  cat: { row: 0, rest: [0, 1, 5, 6, 7], walk: [2, 3, 4, 3], v: 0.35 }, calico: { row: 1, rest: [1, 5, 6, 7], walk: [2, 3, 4, 3], v: 0.3 }, dog: { row: 2, rest: [0, 1, 5, 6, 7], walk: [2, 3, 4, 3], v: 0.55 },
  donkey: { row: 3, rest: [0, 1, 5], walk: [2, 3, 4, 3], v: 0.3 }, pigeon: { row: 4, rest: [0, 1, 0, 1], walk: [2, 3], v: 0.25, fly: [4, 5, 6, 5] }, stork: { row: 5, rest: [0, 1, 7], walk: [2, 3, 4, 3], v: 0.25, fly: [5, 6] },
  camel: { wild: 0, rest: [0, 1, 6, 7], walk: [2, 3, 4, 3], v: 0.3 }, goat: { wild: 1, rest: [0, 1, 5, 6, 7], walk: [2, 3, 4, 3], v: 0.35 }, sheep: { wild: 2, rest: [0, 1, 5, 6, 7], walk: [2, 3, 4, 3], v: 0.25 }, horse: { wild: 3, rest: [0, 1, 5, 6, 7], walk: [2, 3, 4, 3], v: 0.4 }, eagle: { wild: 4, rest: [0, 1, 0, 1], walk: [0, 1], v: 0.1, fly: [3, 4, 5, 6] },
};
const any = (a) => a[Math.floor(Math.random() * a.length)];
export const herd = (list) => list.map((q) => ({ ...KINDS[q.k], home: q.x, y: q.y || G, w: q.w, x: q.x, face: Math.random() < 0.5 ? 1 : -1, goal: null, t: 60 + Math.random() * 200, pose: any(KINDS[q.k].rest), up: 0, air: 0 }));

export function graze(all, p, tick, put) {
  for (const a of all) {
    // a bird takes off when the hero comes close, and drops back to its place once they have gone
    if (a.fly && !a.air && Math.abs(p.x - a.x) < 40 && Math.abs(p.y - a.y) < 50) { a.air = 1; a.face = p.x < a.x ? 1 : -1; }
    if (a.air) {
      a.air++; if (a.air < 200) { a.x += a.face * 2.2; a.up += 1.5; } else if (Math.abs(p.x - a.home) > 120) { a.x = a.home; a.up = Math.max(0, (a.up > 160 ? 160 : a.up) - 1.4); if (!a.up) { a.air = 0; a.pose = 0; a.t = 200; } }
      if (a.air < 200 || a.up <= 160) frame(a, a.fly[(tick >> 2) % a.fly.length], put); continue;
    }
    if (a.goal === null) { if (--a.t < 0) { a.goal = a.home + (Math.random() * 2 - 1) * a.w; a.face = a.goal > a.x ? 1 : -1; a.n = 0; } } else { a.x += a.face * a.v; a.n += a.v; if ((a.goal - a.x) * a.face <= 0) { a.goal = null; a.t = 160 + Math.random() * 400; a.pose = any(a.rest); } }
    frame(a, a.goal === null ? a.pose : a.walk[Math.floor(a.n / 4) % a.walk.length], put);
  }
}
const frame = (a, i, put) => (a.wild === undefined ? put(cell(a.row, i), a.x, a.y - 66 - a.up, a.face < 0, 44) : put(wild(a.wild, i), a.x, a.y - 98 - a.up, a.face < 0, 64));
const cells = {}, cut = (k, sheet, w, h, r, i) => (cells[k + r + '/' + i] ||= (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(pics[sheet], -i * w, -r * h); return c; })());
const cell = (r, i) => cut('a', 'animals', 88, 72, r, i), wild = (r, i) => cut('w', 'wildlife', 128, 104, r, i);
