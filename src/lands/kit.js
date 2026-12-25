import { Buf, hex, ramp, mix, tone, hash, noise, clamp } from '../pix.js';
import { G, WORLD_W, WORLD_H, SOLIDS, LEDGES } from '../level.js';
// Brushes shared by the open-air places.

// A dithered sky. o: moon/sun [x, y, r, ramp], halo, cloud strength and stretch, stars.
export const sky = (r, o = {}) => {
  const W = 900, H = 340, b = new Buf(W, H), [mx, my, mr, mc] = o.orb || [0, -999, 1, r];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = noise(x * (o.cx || 0.012), y * (o.cy || 0.035), 41) * 0.65 + noise(x * 0.04, y * 0.09, 42) * 0.35, d = Math.hypot(x - mx, y - my);
    let c = tone(r, (y / H) * 0.98 + (n > 0.52 ? (n - 0.52) * (o.cloud ?? 0.7) : 0) + clamp(1 - d / (o.reach || 130), 0, 1) * (o.halo ?? 0.24), x, y, 1);
    if (d < mr) c = tone(mc, 0.92 - (o.face && noise(x * 0.13, y * 0.13, 8) > 0.6 ? 0.4 : 0) - (d > mr - 2 ? 0.25 : 0));
    else if (o.stars && n < 0.56 && y < H * 0.72 && hash(x, y, 1) > 1 - o.stars) c = hex(hash(x, y, 2) > 0.6 ? '#fff4d2' : o.star || '#8d9be0');
    b.set(x, y, c);
  }
  return b;
};
// A seamless mountain line: height at x is a sum of ridges that all repeat across `w`.
export const crest = (w, sd, amp, rough = 1) => (x) => { let h = 0; for (const [n, k] of [[3, 0.5], [7, 0.28], [17, 0.14 * rough], [41, 0.08 * rough]]) { const u = ((((x % w) + w) % w) / w) * n, i = Math.floor(u), f = u - i, a = hash(i % n, sd, n), c = hash((i + 1) % n, sd, n); h += (a + (c - a) * f) * k; } return h * amp; };
export const ridge = (b, base, top, paint) => { for (let x = 0; x < b.w; x++) { const y0 = Math.floor(base - top(x)); for (let y = Math.max(0, y0); y < b.h; y++) { const d = y - y0, q = x + d * 0.42 + (noise(x * 0.09, y * 0.07, 33) - 0.5) * Math.min(26, d * 0.7); b.set(x, y, paint(x, y, d, top(q + 4) - top(q - 4))); } } };
// Snow lying in gullies that run down and away from the crest.
export const gully = (x, d, sd = 0) => noise((x - d * 0.5) * 0.075, d * 0.012, 60 + sd) * 0.6 + noise((x + d * 0.32) * 0.17, d * 0.03, 70 + sd) * 0.4;
export const layer = (w, h) => new Buf(w, h);

// The ground slab: `top` colours the walked surface, `deep` the earth under it.
export const floor = (B, top, deep, thick = 9) => { for (let x = 0; x < WORLD_W; x++) { const t = thick + Math.round(noise(x * 0.07, 3, 5) * 5); for (let y = G; y < WORLD_H; y++) { const d = y - G; B.set(x, y, d < t ? top(x, y, d) : mix(deep(x, y, d), hex('#07050f'), clamp((d - 14) / 74, 0, 0.75))); } } };
// Rock that a hill or a step is made of: tilted strata, cracks, a cap on top.
export const strata = (r, tilt = 0.18, th = 9) => (x, y) => { const v = y + x * tilt + noise(x * 0.04, y * 0.05, 21) * 16, row = Math.floor(v / th), f = (v / th) % 1; return tone(r, 0.52 + (hash(row, 3) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.2, 22) - 0.5) * 0.3 - (f < 0.12 ? 0.24 : 0) + (f > 0.86 ? 0.1 : 0) - (noise(x * 0.3, y * 0.045, 23) > 0.78 ? 0.2 : 0), x, y, 0.4); };
export const blocks = (B, rock, cap, capH = 5) => {
  for (const s of SOLIDS) if (s.art) for (let x = s.x; x < s.x + s.w; x++) { const e = Math.min(x - s.x, s.x + s.w - 1 - x), k = capH + Math.round(noise(x * 0.16, s.y, 7) * capH); for (let y = s.y; y < s.y + s.h; y++) { const d = y - s.y; B.set(x, y, d < k ? cap(x, y, d) : e < 2 ? mix(rock(x, y), hex('#0a0716'), 0.45) : rock(x, y)); } }
};
export const shelves = (B, draw) => { for (const l of LEDGES) draw(B, l); };
export const speck = (B, x0, y0, x1, y1, n, sd, f) => { for (let i = 0; i < n; i++) f(Math.floor(x0 + hash(i, sd) * (x1 - x0)), Math.floor(y0 + hash(i, sd, 1) * (y1 - y0)), i); };
export { Buf, hex, ramp, mix, tone, hash, noise, clamp, G, WORLD_W, WORLD_H };
