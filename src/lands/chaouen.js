// Chefchaouen under a white moon: blue lanes, wet stairs, and the spring at Ras el-Maa.
import { kit, paint, lift } from '../world.js';
import { horn } from '../demons.js';
import { hex, ramp, mix, tone, hash, noise, clamp, G, sky, crest, ridge, layer, floor, strata, blocks, shelves, speck } from './kit.js';

const BLUE = ramp('#12245c #1f429a #3a70cc #6aa4e8 #a8d2f8'), WHITE = ramp('#5c74ac #94aed8 #c4d8ee #e8f2fa #ffffff'), DEEP = ramp('#0a1440 #152a72 #2248a4 #3f74d0'), TILE = ramp('#4a2230 #7c3c3c #b0604c #d88c68'), RK = ramp('#141c3c #26325c #40507e #6a7ca4 #a0b0c8'), LEAF = ramp('#0e2838 #1c4a4c #3a7460 #74a47c'), WATER = ramp('#16307c #2c5cb8 #5c98e0 #a8d8f8 #ffffff'), WOOD = ramp('#241c34 #44344a #6c5460 #987c7c');
// Limewash: blue up to the shoulder, white above, never quite even.
const wash = (line) => (x, y) => { const up = y < line + (noise(x * 0.05, 3, 9) - 0.5) * 14; return tone(up ? WHITE : BLUE, 0.6 + (noise(x * 0.04, y * 0.05, 11) - 0.5) * 0.36 + (noise(x * 0.25, y * 0.2, 5) - 0.5) * 0.12 - (up ? 0 : clamp((y - 350) / 50, 0, 1) * 0.24), x, y, 0.5); };
const eave = (B, x, w, y) => { for (let i = -4; i < w + 4; i++) { const k = (((i + 4) % 7) - 3) / 3.5; B.rect(x + i, y - 7 + Math.abs(k) * 2, 1, 8, (a, b) => tone(TILE, 0.72 - Math.abs(k) * 0.4 - (b - y + 7) * 0.02)); } };
const door = (B, x, w, h) => { const f = kit.archAt(x, w, h); for (let y = G - h - 9; y < G; y++) for (let i = x - 9; i < x + w + 9; i++) { const d = f(i, y); if (d < 0) B.set(i, y, tone(DEEP, 0.62 - ((i - x) % 7 === 0 ? 0.4 : 0) + ((i - x) % 7 === 3 && (y - G) % 9 === 0 ? 0.4 : 0))); else if (d < 7) B.set(i, y, tone(WHITE, d < 1 ? 0.1 : 0.85)); } };
const home = (B, x, w, h, o = {}) => {
  const y0 = G - h, W = wash(G - (o.line || h * 0.5)); B.rect(x, y0, w, h, (i, y) => mix(W(i, y), hex('#152a72'), i - x < 6 ? 0.4 : 0)); eave(B, x, w, y0);
  for (const [a, b, lit] of o.win || []) { B.rect(x + a - 2, y0 + b - 2, 18, 22, DEEP[2]); B.rect(x + a, y0 + b, 14, 18, lit ? (i, y) => hex(noise(i * 0.3, y * 0.3, x) > 0.45 ? '#ffe2a0' : '#f0b45c') : DEEP[0]); for (const q of [3, 7, 11]) B.rect(x + a + q, y0 + b, 1, 18, DEEP[1]); B.rect(x + a, y0 + b + 8, 14, 1, DEEP[1]); if (lit) { kit.lights.push({ x: x + a + 7, y: y0 + b + 9, r: 74, k: 0.9 }); for (let i = 0; i < 14; i++) for (let j = 0; j < 18; j++) kit.glow.push([x + a + i, y0 + b + j, '#6a4418']); } }
  if (o.door) door(B, x + o.door, 28, 56);
};
const pot = (B, x, y, s = 1) => { B.poly([[x - 6 * s, y - 10 * s], [x + 6 * s, y - 10 * s], [x + 4 * s, y], [x - 4 * s, y]], (i, j, u) => tone([BLUE, TILE][Math.floor(x) % 2], 0.4 + u * 0.5)); for (let k = 0; k < 26; k++) B.rect(x - 9 * s + hash(k, x) * 18 * s, y - 22 * s + hash(k, x, 1) * 13 * s, 2, 2, k % 4 === 0 ? hex('#f0607c') : tone(LEAF, 0.3 + hash(k, 2) * 0.6)); };

export const level = () => paint((B) => {
  home(B, 0, 86, 176, { win: [[20, 34], [48, 34, 1]], line: 96 }); home(B, 86, 96, 142, { win: [[60, 30, 1]], door: 18, line: 78 });
  // the arch over the lane
  const W = wash(300), A = kit.archAt(214, 60, 100); for (let y = 212; y < G; y++) for (let x = 182; x < 312; x++) { const d = A(x, y); if (d < 0) continue; B.set(x, y, d < 6 ? tone(WHITE, d < 1 ? 0.2 : 0.9) : W(x, y)); } eave(B, 182, 130, 212);
  for (const [x, w, h, wins] of [[690, 80, 150, [[16, 30], [46, 30, 1]]], [770, 104, 214, [[20, 36, 1], [66, 36], [20, 92]]], [874, 80, 168, [[30, 34, 1]]], [954, 118, 196, [[22, 34], [70, 34, 1], [70, 92]]]]) home(B, x, w, h, { win: wins, line: h * 0.55 });
  door(B, 716, 28, 56); door(B, 900, 26, 54); door(B, 1010, 30, 60);
  // Ras el-Maa: the rock the spring comes out of
  const rock = strata(RK, -0.3, 11);
  for (let x = 1072; x < 1700; x++) { const top = 330 - Math.min(1, (x - 1072) / 150) * 150 + noise(x * 0.022, 4) * 60 + noise(x * 0.11, 5) * 12; for (let y = Math.floor(top); y < G; y++) B.set(x, y, y - top < 5 + noise(x * 0.1, 2) * 9 ? tone(LEAF, 0.3 + noise(x * 0.24, y * 0.24) * 0.7) : rock(x, y)); }
  for (const [x0, w, y0, sd] of [[1322, 40, 214, 1], [1452, 78, 196, 2], [1610, 34, 226, 3]]) { for (let x = x0 - 9; x < x0 + w + 9; x++) for (let y = y0; y < G; y++) { const e = Math.min(x - x0, x0 + w - x) + (noise(y * 0.06, sd) - 0.5) * 16 + (y - y0) * 0.03; if (e < 0) continue; const n = noise(x * 0.35, y * 0.035 + (e < 3 ? 4 : 0), sd); B.set(x, y, e < 2 ? WATER[1] : tone(WATER, 0.3 + n * 0.7 - (Math.floor((y - y0) / 46) % 2 ? 0.08 : 0), x, y, 0.5)); } for (let k = 0; k < 70; k++) B.ell(x0 + hash(k, sd) * w, G - 4 - hash(k, sd, 1) * 12, 4, 2.4, WATER[3 + (k % 2)]); kit.lights.push({ x: x0 + w / 2, y: 320, r: 120, k: 0.8, cold: 1 }); }
  // the washhouse, its basins still wet
  for (let x = 1236; x < 1312; x++) for (let y = 306; y < G; y++) { const d = Math.min(kit.archAt(1244, 26, 60)(x, y), kit.archAt(1280, 26, 60)(x, y)); B.set(x, y, d < 0 ? hex('#0c1638') : d < 4 ? WHITE[3] : wash(340)(x, y)); } eave(B, 1236, 76, 306);
  blocks(B, (x, y) => wash(200)(x, y), (x, y, d) => tone(d < 2 ? WHITE : BLUE, d < 2 ? 1 : 0.95), 4);
  // each stair riser is painted, the treads worn white
  for (const [x, y, w] of [[360, 356, 60], [420, 312, 70], [490, 268, 130], [620, 324, 60]]) { for (let j = y + 11; j < G; j += 11) B.rect(x + 2, j, w - 4, 1, BLUE[1]); pot(B, x + w - 10, y); } home(B, 516, 78, 0); B.rect(536, 288, 18, 24, DEEP[1]); B.rect(538, 290, 14, 22, DEEP[0]); pot(B, 340, G); pot(B, 326, G, 0.8); pot(B, 1100, G, 1.2);
  shelves(B, (b, l) => { eave(b, l.x + 4, l.w - 8, l.y + 7); b.rect(l.x, l.y, l.w, 2, TILE[3]); b.rect(l.x + 4, l.y + 8, l.w - 8, 3, WOOD[1]); for (const q of [8, l.w - 12]) b.line(l.x + q, l.y + 11, l.x + q + (q < 20 ? 8 : -5), l.y + 24, WOOD[2], 2); });
  floor(B, (x, y, d) => { if (x > 1236) return tone(WATER, 0.42 - d * 0.03 + (noise(x * 0.05, y * 0.9, 5) > 0.62 ? 0.4 : 0), x, y, 0.4); const r = d < 5 ? 0 : 1, id = Math.floor((x + r * 6) / 13); return (x + r * 6) % 13 === 0 || d === 5 ? RK[1] : tone(BLUE, 0.6 + (hash(id, r) - 0.5) * 0.3 + (d === 0 ? 0.3 : 0) - d * 0.02); }, rock, 10);
  speck(B, 10, G + 1, 1230, G + 4, 50, 4, (x, y) => B.rect(x, y, 10, 1, WATER[4]));
  kit.lantern(182, 318); kit.lantern(312, 318, { flip: 1 }); kit.lantern(874, 316);
});

export const back = () => {
  const s = sky(ramp('#0a1238 #12205c #1e3888 #3458b4 #5c88d4 #9cc0ec'), { stars: 0.0026, star: '#a8c4f4', cloud: 0.4, orb: [520, 78, 34, ramp('#b8cce8 #e0ecf8 #ffffff')], face: 1, reach: 190, halo: 0.42 });
  const far = layer(1100, 260), mid = layer(1200, 240), near = layer(1500, 330), RG = ramp('#1a2c6c #2c4690 #4a6cb4 #88acdc');
  // the two peaks the town is named after
  const base = crest(1100, 3, 60, 1), top = (x) => base(x) + 158 * Math.max(0, 1 - Math.abs(x - 420) / 190) + 138 * Math.max(0, 1 - Math.abs(x - 640) / 170) + 90 * Math.max(0, 1 - Math.abs(x - 980) / 110);
  ridge(far, 262, top, (x, y, d, sl) => tone(RG, 0.42 + (sl < 0 ? 0.28 : -0.12) - d * 0.0016 + (d < 3 ? 0.2 : 0), x, y, 0.6));
  const hill = (x) => 34 + 128 * Math.exp(-(((x - 380) / 220) ** 2)) + 92 * Math.exp(-(((x - 960) / 160) ** 2));
  for (let r = 10; r >= 0; r--) for (let k = 0; k < 44; k++) { const x = k * 27.5 + (r % 2) * 13 + hash(k, r) * 8, h = hill(x); if (h < 52 && r > 2) continue; const y = 240 - h * (r / 10), w = 20 + hash(k, r, 2) * 14, t = 18 + hash(k, r, 3) * 14, bl = hash(k, r, 7) > 0.4; mid.rect(x, y - t, w, t + 24, (i, j) => tone(bl ? ramp('#1c3888 #3460bc #5c90dc #94c0f0') : ramp('#40589c #7090c8 #a4c0e4 #d4e4f6'), 0.3 + ((i - x) / w) * 0.45 + r * 0.02, i, j, 0.4)); mid.rect(x - 1, y - t - 3, w + 2, 3, hex(bl ? '#5c3c5c' : '#7c4c5c')); if (hash(k, r, 4) > 0.5) mid.rect(x + 7, y - t + 7, 4, 5, hex(hash(k, r, 5) > 0.55 ? '#ffdc94' : '#14245c')); }
  const N = hex('#070e2c'), N2 = hex('#3c60b0');
  for (const x0 of [60, 820]) { for (let i = 0; i < 230; i++) { const y = 12 + Math.sin((i / 230) * 3.14) * 24; near.rect(x0 + i, y, 1, 2, N); if (i % 9 === 0) for (let k = 0; k < 12; k++) near.ell(x0 + i + (hash(i, k) - 0.5) * 20, y + hash(k, i) * 26, 4, 3, k % 5 ? N : N2); } }
  for (const x0 of [420, 1200]) { near.rect(x0, 268, 120, 62, N); near.rect(x0, 268, 120, 2, N2); near.rect(x0 + 120, 294, 60, 36, N); near.rect(x0 + 120, 294, 60, 2, N2); }
  lift([[s, 1.2], [far, 1.25], [mid, 1.15]], [1, 1.02, 1.08]);
  return { sky: s.canvas(), far: far.canvas(), mid: mid.canvas(), near: near.canvas() };
};

// The drowned: blanched, antlered with roots, weed for hair.
export const skin = {
  ash: ramp('#122a50 #28548a #5088b0 #8cbccc #d0ece4'), rag: ramp('#0e2440 #1c4668 #3c7488 #7cacac'), bone: ramp('#28345c #50648c #8ca0b8 #c8d8dc #f8ffff'), char: ramp('#102248 #24467c #44749c #7cacc0 #bcdcdc'), ink: ramp('#0c1c4c #1c3c88 #3868bc #7cacec'), sack: ramp('#34487c #5c78ac #94b0d0 #d0e4f0'),
  ember: hex('#b4fff0'), fire: ['#ffffff', '#a8f0ff', '#3478d4', '#2c60b4', '#7cc4f0'], bolt: ['#ffffff', '#a8f0ff', '#3478d4'], smear: ['#ffffff', '#a4e0ff', '#28489c'],
  far(B, x, y) { horn(B, [x + 7, y + 1], [x + 14, y - 16], [x + 8, y - 24], 2, 0.2); },
  near(B, x, y) { horn(B, [x + 3, y + 1], [x - 10, y - 14], [x - 4, y - 28], 2.6); horn(B, [x - 4, y - 12], [x - 14, y - 16], [x - 16, y - 24], 1.8); for (let k = 0; k < 11; k++) B.line(x - 9 + k * 1.6, y - 1, x - 15 + k * 1.7, y + 18 + hash(k, 3) * 16, skin.rag[k % 3], 2); },
  back(B, F, { c, h }) { for (let k = 0; k < 9; k++) { const t = k / 8, X = c[0] - 8 + (h[0] - c[0]) * t, Y = c[1] + (h[1] - c[1]) * t; B.line(X, Y, X - 9 - (k % 3) * 3, Y + 16, skin.rag[1 + (k % 3)], 2); } },
  front(B, F, { n, r }) { for (const q of [n, r]) for (let i = 0; i < 6; i++) B.rect(q[0] - 4 + i * 2, q[1] + 5 + hash(i, 2) * 18, 1, 3, hex('#a8f0ff')); },
};
