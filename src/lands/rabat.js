// Rabat before sunrise: rose ramparts over the Bou Regreg, a walled garden, storks asleep on the towers.
import { kit, paint, lift } from '../world.js';
import { horn } from '../demons.js';
import { hex, ramp, mix, tone, hash, noise, clamp, G, sky, layer, floor, blocks, shelves, speck } from './kit.js';

const PISE = ramp('#3c2c30 #6c4a40 #a07058 #cc9870 #ecc498 #fce8c0'), LEAF = ramp('#0e2c28 #1c5040 #3c7c50 #7cac60 #c4d480'), EARTH = ramp('#241c20 #443430 #6c5444 #94785c'), WATER = ramp('#2c5c5c #4c8c80 #84b8a0 #c4dcb4 #fcf4cc'), WOOD = ramp('#241a1c #483430 #745644 #a4805c'), WHITE = ramp('#7c8c80 #b0bca4 #dce0c4 #fffce8'), GOLD = ramp('#7c5010 #c48c20 #f0c448 #fff0a0');
const pise = (x, y) => tone(PISE, 0.56 + (noise(x * 0.035, y * 0.05, 11) - 0.5) * 0.36 - (y % 22 === 0 ? 0.14 : 0) - (y % 22 === 11 && x % 26 < 3 ? 0.3 : 0) - (noise(x * 0.12, y * 0.09, 30) > 0.78 ? 0.16 : 0), x, y, 0.5);
const rampart = (B, x, w, h, o = {}) => { const y0 = G - h; for (let y = y0 - 12; y < G; y++) for (let i = x; i < x + w; i++) { if (y < y0 && (i - x) % 22 > 13) continue; if (y < y0 - 8 && Math.abs(((i - x) % 22) - 6.5) > 4) continue; B.set(i, y, mix(pise(i, y), hex('#3c2c30'), i - x < 8 && o.tower ? 0.35 : 0)); } if (o.tower) { B.rect(x, y0 + 14, w, 3, PISE[1]); B.rect(x, y0 + 17, w, 2, PISE[4]); } };
const nest = (B, x, y) => { for (let k = 0; k < 60; k++) B.line(x - 17 + hash(k, x) * 28, y - hash(k, x, 1) * 9, x - 11 + hash(k, x) * 28, y - 2 - hash(k, x, 2) * 9, WOOD[1 + (k % 3)]); };
// White stork, one leg up, bill tucked.
const stork = (B, x, y, awake) => { B.line(x, y, x, y - 16, hex('#d8603c')); B.line(x + 3, y - 16, x + 6, y - 9, hex('#d8603c')); B.ell(x, y - 21, 9, 5.5, (i, j, u, v) => (u < -0.25 && v > -0.3 ? hex('#1c1c28') : tone(WHITE, 0.8 - v * 0.3))); B.line(x - 9, y - 20, x - 14, y - 16, hex('#1c1c28'), 2); B.line(x + 6, y - 23, x + 8, y - 34, WHITE[3], 3); B.ell(x + 9, y - 35, 3, 2.6, WHITE[3]); B.line(x + 11, y - 35, x + (awake ? 22 : 12), y - (awake ? 33 : 24), hex('#d8603c'), 2); B.set(x + 10, y - 36, hex('#1c1c28')); };
const orange = (B, x, h, sd) => { B.rect(x - 2, G - h, 5, h, (i, y) => tone(WOOD, 0.4 + (i - x) * 0.1)); for (let k = 0; k < 7; k++) { const a = hash(k, sd) * 6.3, r = hash(k, sd, 1) * 15; B.ell(x + Math.cos(a) * r, G - h - 8 + Math.sin(a) * r * 0.7, 17, 14, (i, j, u, v) => (noise(i * 0.4, j * 0.4, sd) > 0.7 ? 0 : tone(LEAF, 0.55 + u * 0.18 - v * 0.34 + (noise(i * 0.22, j * 0.22, k) - 0.5) * 0.4))); } for (let k = 0; k < 11; k++) B.ell(x - 22 + hash(k, sd, 2) * 44, G - h - 24 + hash(k, sd, 3) * 34, 2.8, 2.8, (i, j, u, v) => hex(v < -0.2 ? '#ffc44c' : '#e8842c')); };
const pit = (B, x, w) => { for (let i = -w; i < w; i++) { const h = Math.sqrt(1 - (i / w) ** 2) * 9; B.rect(x + i, G, 1, h + 3, hex('#140e14')); } for (let i = 0; i < 26; i++) { const t = i / 26, h = Math.sin(t * 3.14) * 15; B.rect(x + w + i, G - h, 1, h, (a, y) => tone(EARTH, 0.7 - t * 0.3 + (noise(a * 0.3, y * 0.3) - 0.5) * 0.4)); } B.line(x + w + 12, G - 12, x + w + 22, G - 44, WOOD[3], 2); B.rect(x + w + 19, G - 46, 7, 3, WOOD[2]); };

export const level = () => paint((B) => {
  // the river landing and its boat
  B.poly([[4, G - 26], [84, G - 20], [70, G - 1], [18, G - 1]], (x, y) => (y < G - 19 ? WHITE[3] : y < G - 15 ? hex('#2c6c8c') : tone(WOOD, 0.75 - (y - G + 15) * 0.03)));
  // the great gate of the kasbah, with its towers
  rampart(B, 152, 60, 196, { tower: 1 }); rampart(B, 318, 58, 178, { tower: 1 });
  const g = kit.archAt(236, 58, 108); for (let y = 218; y < G; y++) for (let x = 206; x < 324; x++) { const d = g(x, y); if (d < 0) continue; const a = Math.floor(Math.atan2(y - G + 66, x - 265) * 9); B.set(x, y, d < 2 ? PISE[0] : d < 9 ? tone(PISE, a % 2 ? 0.95 : 0.6) : d < 20 ? tone(PISE, 0.7 + (Math.sin(x * 0.42) * Math.sin(y * 0.42) > 0.1 ? 0.24 : -0.24)) : pise(x, y)); } B.rect(206, 214, 118, 5, PISE[4]);
  nest(B, 184, 192); stork(B, 184, 186); nest(B, 346, 212); stork(B, 344, 206, 1);
  // open ground, dug up
  for (let x = 720; x < 1130; x++) for (let y = 346 + noise(x * 0.03, 4) * 26 | 0; y < G; y++) { const n = noise(x * 0.12, y * 0.14, 8); B.set(x, y, tone(LEAF, 0.2 + n * 0.5 + (y < 356 ? 0.14 : 0), x, y, 0.6)); }
  rampart(B, 1010, 260, 140); rampart(B, 1074, 54, 214, { tower: 1 }); nest(B, 1100, 170); stork(B, 1102, 164);
  // the garden: scalloped arcade, orange trees, a pool
  for (let y = 226; y < G; y++) for (let x = 1262; x < 1740; x++) { const c = 1262 + Math.floor((x - 1262) / 96) * 96, f = kit.archAt(c + 17, 62, 120), d = f(x, y) + Math.abs(Math.sin(Math.atan2(y - 330, x - c - 48) * 7)) * 4; if (d < 3 && y > 262) continue; B.set(x, y, d < 9 && y > 258 ? tone(WHITE, 0.85) : y < 236 ? tone(ramp('#1c5040 #3c8460 #84b878'), 0.7 - (x % 8 === 0 ? 0.4 : 0) - (y - 226) * 0.03) : pise(x, y)); }
  for (let x = 1262; x < 1740; x++) for (let y = 372; y < G; y++) if (noise(x * 0.09, y * 0.12, 5) > 0.3 + (400 - y) * 0.012) B.set(x, y, hash(x, y, 7) > 0.97 ? hex('#f8c4b0') : tone(LEAF, 0.24 + noise(x * 0.2, y * 0.2, 9) * 0.6, x, y, 0.5));
  for (const [x, h, k] of [[738, 76, 1], [900, 60, 6], [1310, 86, 2], [1502, 98, 3], [1694, 84, 4]]) orange(B, x, h, k);
  blocks(B, pise, (x, y, d) => tone(PISE, 0.98 - d * 0.05), 3);
  for (const [x, w, y] of [[376, 96, 350], [472, 180, 300], [652, 70, 350]]) for (let q = 12; q < w - 8; q += 24) B.rect(x + q, y + 18, 3, 12, PISE[0]);
  shelves(B, (b, l) => { b.rect(l.x, l.y, l.w, 6, (x, y) => tone(WOOD, 0.95 - (y - l.y) * 0.13)); for (const q of [6, l.w - 9]) { b.rect(l.x + q, l.y + 6, 3, Math.min(G - l.y - 6, l.y < 260 ? 46 : 200), WOOD[1]); } b.line(l.x + 8, l.y + 34, l.x + l.w - 8, l.y + 8, WOOD[2], 2); nest(b, l.x + 14, l.y + 3); });
  floor(B, (x, y, d) => (x > 1262 ? tone(PISE, 0.7 - d * 0.03 + ((x + (d > 5 ? 9 : 0)) % 18 === 0 || d === 5 ? -0.3 : 0)) : tone(d < 3 ? LEAF : EARTH, d < 3 ? 0.6 + noise(x * 0.2, d) * 0.4 : 0.8 - d * 0.04 + (noise(x * 0.12, y * 0.3, 5) - 0.5) * 0.3, x, y, 0.4)), (x, y, d) => (hash(Math.floor(x / 5), Math.floor(y / 4), 3) > 0.985 ? GOLD[1] : tone(EARTH, 0.4 + (noise(x * 0.05, y * 0.12, 6) - 0.5) * 0.4, x, y, 0.6)), 10);
  for (let x = 330; x < 1240; x++) if (hash(x, 9) > 0.6 && (x < 376 || x > 722)) B.rect(x, G - 1 - hash(x, 8) * 5, 1, 6, LEAF[1 + (x % 3)]);
  pit(B, 770, 17); pit(B, 996, 21); pit(B, 1130, 12); speck(B, 740, G - 3, 1160, G, 30, 6, (x, y) => B.rect(x, y, 2, 1, GOLD[2]));
  kit.lantern(212, 316); kit.lantern(318, 316, { flip: 1 }); for (const x of [1358, 1550]) kit.lantern(x - 1, 318); kit.lights.push({ x: 1410, y: 330, r: 110, k: 0.6 }, { x: 1600, y: 330, r: 110, k: 0.6 });
});

export const back = () => {
  const s = sky(ramp('#1c4448 #346864 #5c9080 #94b48c #d0cc8c #f8d888 #fff0b8'), { stars: 0.0003, star: '#c4dcb4', cloud: 0.4, cx: 0.005, cy: 0.06, orb: [500, 214, 24, ramp('#ffd078 #fff0b0 #fffce4')], reach: 230, halo: 0.3 });
  const far = layer(1100, 260), mid = layer(1200, 240), near = layer(1500, 330);
  // Salé across the water, the unfinished tower and its columns on this side: skyline only
  for (let x = 0; x < 1100; x++) { const h = 30 + Math.floor(hash(Math.floor(x / 17), 3) * 20) + Math.sin(x * 0.0057 * 2) * 6; far.rect(x, 172 - h, 1, h, (i, y) => tone(ramp('#6c9484 #94b090 #bcc898'), 0.5 + (hash(Math.floor(x / 17), 5) - 0.5) * 0.5, i, y, 0.6)); }
  for (const x of [170, 830]) { far.rect(x, 84, 9, 60, hex('#7c9c84')); far.rect(x + 2, 76, 5, 8, hex('#7c9c84')); }
  far.rect(560, 58, 46, 114, (x, y) => tone(ramp('#6c6c5c #a48c68 #d8b880'), 0.35 + ((x - 560) / 46) * 0.5 - (y > 74 && y < 130 && (Math.abs(((x - 560) % 15) - 7) < 3) ? 0.22 : 0), x, y, 0.5)); for (let k = 0; k < 13; k++) { const x = 624 + k * 13; far.rect(x, 172 - (24 + hash(k, 2) * 12), 5, 38, hex(k % 2 ? '#a48c68' : '#8c8068')); }
  for (let y = 172; y < 260; y++) for (let x = 0; x < 1100; x++) { const v = (y - 172) / 88, n = noise(x * 0.03, y * (0.7 - v * 0.4), 3), sun = Math.abs(x - 560) < 24 + v * 90; far.set(x, y, tone(WATER, 0.62 - v * 0.34 + n * 0.24 + (sun && n > 0.45 ? 0.4 : 0), x, y, 0.8)); }
  for (const [x, y, k] of [[300, 196, 1], [446, 214, 1.5], [860, 204, 1.2]]) { far.poly([[x - 15 * k, y - 4 * k], [x + 17 * k, y - 5 * k], [x + 11 * k, y + 2 * k], [x - 10 * k, y + 2 * k]], hex('#2c4c4c')); far.line(x, y - 4 * k, x + 2, y - 26 * k, hex('#2c4c4c')); far.poly([[x + 2, y - 26 * k], [x + 16 * k, y - 8 * k], [x + 2, y - 7 * k]], hex('#f0dca4')); }
  // reeds and mist
  for (let x = 0; x < 1200; x++) { const h = 26 + noise(x * 0.012, 4) * 60 * Math.min(1, x / 90, (1200 - x) / 90); mid.rect(x, 240 - h, 1, h, (i, y) => tone(ramp('#1c4840 #346450 #5c8c60'), 0.5 - (y - 240 + h) * 0.006 + (noise(i * 0.16, y * 0.16, 5) - 0.5) * 0.4, i, y, 0.5)); if (hash(x, 2) > 0.72) mid.rect(x, 240 - h - hash(x, 3) * 18, 1, 20, hex('#3c6c50')); }
  for (let y = 176; y < 232; y++) for (let x = 0; x < 1200; x++) if (noise(x * 0.012, y * 0.09, 17) * Math.sin(((y - 176) / 56) * 3.14) > 0.36 && ((x + y) & 1) === 0) mid.set(x, y, hex('#d8dcac'));
  for (let k = 0; k < 7; k++) { const x = 420 + k * 26, y = 48 + Math.abs(k - 3) * 11; mid.line(x - 9, y - 4, x, y, hex('#2c4c4c'), 2); mid.line(x, y, x + 9, y - 5, hex('#2c4c4c'), 2); mid.line(x, y, x + 6, y + 2, hex('#e0e4c0')); }
  const N = hex('#0c201c'), N2 = hex('#5c8c60');
  for (const x0 of [30, 800]) for (let k = 0; k < 44; k++) { const x = x0 + hash(k, x0) * 210, y = hash(k, x0, 1) * 44; near.ell(x, y, 13, 7, k % 6 ? N : N2); if (k % 9 === 0) near.ell(x, y + 9, 4, 4, hex('#a4581c')); }
  for (const x0 of [380, 1160]) for (let i = 0; i < 90; i++) { const h = 20 + hash(i, x0) * 50 * Math.sin((i / 90) * 3.14); near.line(x0 + i * 2.2, 330, x0 + i * 2.2 + (hash(i, 3) - 0.5) * 12, 330 - h, i % 7 ? N : N2, 2); }
  lift([[s, 1.05], [far, 1.02], [mid, 1.08]], [1, 1, 1]);
  return { sky: s.canvas(), far: far.canvas(), mid: mid.canvas(), near: near.canvas() };
};

// The diggers: men who went down for gold and came up as something with claws. Clods, roots, coin eyes.
export const skin = {
  ash: ramp('#241c1c #4c3830 #7c6048 #ac8c64 #dcc490'), rag: ramp('#1c3830 #345c48 #5c8c64 #a0bc88'), bone: ramp('#3c3028 #6c5844 #a08c68 #d4c498 #fcf4d0'), char: ramp('#1c2420 #344038 #586454 #8c947c #c4c4a4'), ink: ramp('#3c2424 #6c4038 #a06c54 #d4a480'), sack: ramp('#544430 #84704c #b8a474 #e8d8a8'),
  ember: hex('#ffe45c'), fire: ['#fffce0', '#ffe070', '#c48c20', '#947018', '#e8b840'], bolt: ['#fffce0', '#ffe070', '#c48c20'], smear: ['#fffce0', '#e8c860', '#6c5430'],
  far(B, x, y) { horn(B, [x + 8, y + 2], [x + 18, y - 4], [x + 27, y - 1], 3.4, 0.24); },
  near(B, x, y) { horn(B, [x + 2, y + 2], [x + 8, y - 13], [x + 23, y - 12], 4.4); for (let k = 0; k < 9; k++) B.ell(x - 9 + hash(k, 1) * 11, y - 3 + hash(k, 2) * 9, 3, 2.4, skin.ash[k % 3]); },
  back(B, F, { c, h }) { for (let k = 0; k < 14; k++) { const t = hash(k, 1), X = c[0] - 9 + (h[0] - c[0]) * t + hash(k, 2) * 7, Y = c[1] - 1 + (h[1] - c[1]) * t; if (k % 3) B.ell(X, Y, 4, 3, skin.ash[1 + (k % 3)]); else B.line(X, Y, X - 11, Y + 5 - hash(k, 4) * 13, WOOD[2]); } },
  front(B, F, { c }) { for (const [a, b] of [[2, 6], [6, 11], [0, 14]]) { B.ell(c[0] + a, c[1] + b, 2, 2, GOLD[2]); F.set(c[0] + a, c[1] + b, GOLD[1]); } },
};
