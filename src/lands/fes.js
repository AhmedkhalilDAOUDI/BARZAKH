// Fes in lamp smoke: lanes like wells, the house of the water clock, and the dye pits below.
import { kit, paint, lift } from '../world.js';
import { horn } from '../demons.js';
import { hex, ramp, mix, tone, hash, noise, clamp, G, sky, layer, floor, blocks, shelves, speck } from './kit.js';

const PLAS = ramp('#2c1a14 #54341e #84562c #b4803e #dcac5c #f4d48c'), WOOD = ramp('#1c100e #38201a #5c3622 #865430 #b07c48'), GREEN = ramp('#10281c #1e4c30 #3a7c48 #78b468'), ZEL = ['#1e5c58', '#e8d8a4', '#c07828', '#244078'].map(hex), DYE = [ramp('#5c1410 #a82c1c #e0583c'), ramp('#6c4008 #c48414 #f4c43c'), ramp('#10204c #24488c #4c80c4'), ramp('#123c24 #287048 #60ac70'), ramp('#6c5c4c #b4a488 #ece0c4'), ramp('#3c1c10 #74401c #a86c34')], STONE = ramp('#241814 #463226 #6e5440 #9c7e5c #c8aa7c');
const plas = (x, y) => tone(PLAS, 0.5 + (noise(x * 0.04, y * 0.05, 11) - 0.5) * 0.4 + (noise(x * 0.3, y * 0.014, 14) > 0.7 ? -0.12 : 0) - (noise(x * 0.09, y * 0.12, 31) > 0.76 ? 0.2 : 0) - clamp((y - 350) / 50, 0, 1) * 0.16, x, y, 0.6);
const lit = (x, y, w, h, r = 78) => { kit.lights.push({ x: x + w / 2, y: y + h / 2, r, k: 0.9 }); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if ((i + j) % 3) kit.glow.push([x + i, y + j, '#7a4814']); };
// Tall blind walls with a few high lattice windows.
const wall = (B, x, w, h, o = {}) => {
  const y0 = G - h; B.rect(x, y0, w, h, (i, y) => mix(plas(i, y), hex('#1c100e'), i - x < 6 ? 0.4 : 0));
  if (o.green) for (let i = -5; i < w + 5; i++) { const k = Math.abs((((i + 5) % 8) - 4) / 4); B.rect(x + i, y0 - 10 + k * 3, 1, 12, (a, b) => tone(GREEN, 0.8 - k * 0.5 - (b - y0 + 10) * 0.02)); } else B.rect(x - 2, y0 - 3, w + 4, 5, (i, y) => tone(PLAS, y < y0 - 1 ? 0.95 : 0.4));
  for (const [a, b, on] of o.win || []) { B.rect(x + a - 3, y0 + b - 3, 22, 30, WOOD[2]); B.rect(x + a, y0 + b, 16, 24, (i, y) => ((i + y) % 4 === 0 || (i - y + 400) % 4 === 0 ? WOOD[1] : hex(on ? '#ffc860' : '#140a0c'))); B.rect(x + a - 5, y0 + b + 27, 26, 3, WOOD[3]); if (on) lit(x + a, y0 + b, 16, 24); }
};
const gate = (B, x, w, h, zel) => { const f = kit.archAt(x, w, h); for (let y = G - h - 20; y < G; y++) for (let i = x - 16; i < x + w + 16; i++) { const d = f(i, y); if (d < 0) B.set(i, y, tone(WOOD, 0.6 - ((i - x) % 8 === 0 ? 0.35 : 0) + ((i - x) % 8 === 4 && (G - y) % 8 === 4 ? 0.5 : 0))); else if (d < 3) B.set(i, y, WOOD[0]); else if (d < 14 && zel) { const u = Math.floor(i / 4), v = Math.floor(y / 4); B.set(i, y, ZEL[(u * 3 + v * 5 + (u ^ v)) & 3]); } else if (d < 8) B.set(i, y, PLAS[4]); } };
const vat = (B, x, y, rx, ry, c, k) => { B.ell(x, y, rx, ry, (i, j, u, v) => { const q = Math.hypot(u, v); return q > 0.8 ? tone(STONE, 0.75 - v * 0.3 + (hash(Math.floor(i / 4), k) - 0.5) * 0.2) : q > 0.72 ? STONE[0] : tone(c, 0.35 + noise(i * 0.16, j * 0.5, k) * 0.6 + (noise(i * 0.06, j * 0.9, k + 4) > 0.7 ? 0.25 : 0)); }); };
const hide = (B, x, y, h, c, k) => { for (let j = 0; j < h; j++) { const w = 9 + Math.sin((j / h) * 6.2 + k) * 2.4 + (j < 5 || j > h - 6 ? 3 : 0); B.rect(x - w, y + j, w * 2, 1, (i) => tone(c, 0.5 + ((i - x) / w) * 0.25 + (noise(i * 0.2, j * 0.1, k) - 0.5) * 0.4)); } };

export const level = () => paint((B) => {
  wall(B, 0, 92, 262, { win: [[36, 50, 1], [36, 140]] }); wall(B, 92, 84, 206, { win: [[32, 44]], green: 1 }); gate(B, 40, 34, 66); gate(B, 122, 30, 62, 1);
  // the house of the water clock: thirteen little doors, and a corbel under each for its bowl
  wall(B, 206, 172, 250, {}); for (let k = 0; k < 13; k++) { const x = 212 + k * 12.4; B.rect(x, 186, 9, 14, WOOD[3]); B.rect(x + 1, 187, 7, 13, (i, y) => (y < 189 ? WOOD[1] : hex(k % 4 === 1 ? '#ffc860' : '#140a0c'))); B.rect(x + 2, 212, 5, 16, (i, y) => tone(WOOD, 0.9 - (y - 212) * 0.04)); if (k !== 6) { B.ell(x + 4, 209, 5, 3, (i, j, u, v) => (v < -0.2 ? PLAS[1] : tone(ramp('#6c4410 #c48c28 #ffe08c'), 0.5 + u * 0.4))); } }
  B.rect(204, 230, 176, 4, WOOD[3]); lit(224, 187, 7, 13, 60); lit(274, 187, 7, 13, 60); lit(324, 187, 7, 13, 60); gate(B, 252, 36, 78, 1);
  for (const [x, w, h, win, green] of [[492, 104, 236, [[20, 40, 1], [66, 40], [66, 116, 1]]], [596, 88, 292, [[34, 60], [34, 132, 1]], 1], [860, 118, 248, [[22, 34], [78, 34, 1]]], [978, 140, 292, [[26, 44, 1], [94, 44], [26, 128]], 1], [1118, 134, 218, [[30, 40, 1], [86, 40]]]]) wall(B, x, w, h, { win, green });
  gate(B, 520, 34, 68); gate(B, 632, 32, 64, 1); gate(B, 890, 34, 66); gate(B, 1056, 38, 76, 1);
  // beams across the lane hold the houses apart
  for (const [x, y, w] of [[378, 168, 116], [684, 150, 178], [684, 206, 178]]) for (let j = 0; j < 2; j++) { B.rect(x, y + j * 14, w, 5, (i, q) => tone(WOOD, 0.8 - (q - y - j * 14) * 0.14)); }
  for (let k = 0; k < 6; k++) hide(B, 706 + k * 27, 211, 34 + hash(k, 3) * 14, DYE[k % 6], k);
  // the pits, stacked up the slope
  for (let y = 176; y < G; y++) for (let x = 1252; x < 1740; x++) B.set(x, y, y < 214 + noise(x * 0.05, 3) * 8 ? plas(x, y) : tone(STONE, 0.4 + (noise(x * 0.06, y * 0.12, 5) - 0.5) * 0.3, x, y, 0.5));
  for (let i = 1252; i < 1740; i += 54) { B.rect(i + 6, 184, 42, 30, (x, y) => (y < 188 ? WOOD[3] : hex('#1c100e'))); hide(B, i + 27, 186, 26, DYE[(i / 54 | 0) % 6], i); }
  for (let r = 0; r < 5; r++) { const y = 232 + r * r * 3.6 + r * 21, rx = 17 + r * 4.4, st = rx * 2 + 4; for (let k = -1; k < 500 / st; k++) vat(B, 1258 + k * st + (r % 2) * rx, y, rx, 7 + r * 2, DYE[Math.floor(hash(k, r, 8) * 6)], k + r * 20); }
  B.rect(1252, 172, 488, 6, WOOD[2]); for (const x of [1300, 1500, 1694]) kit.lights.push({ x, y: 300, r: 130, k: 0.8 });
  blocks(B, (x, y) => { const row = Math.floor(y / 9), q = (x + (row % 2) * 8) % 17; return tone(STONE, 0.5 + (hash(Math.floor((x + (row % 2) * 8) / 17), row) - 0.5) * 0.34 - (q === 0 || y % 9 === 0 ? 0.24 : 0), x, y, 0.3); }, (x, y, d) => tone(STONE, 0.95 - d * 0.05), 3);
  for (const [x, y, k] of [[408, 360, 0], [448, 360, 1], [690, 360, 2], [722, 360, 3], [778, 314, 1], [824, 314, 0]]) for (let j = 0; j < 22; j++) { const w = 7 - j * 0.24; if (w > 0) B.rect(x - w / 2 + Math.sin(j) * 1, y - 4 + j, w, 1, DYE[k][1 + (j % 5 === 0 ? 1 : 0)]); }
  shelves(B, (b, l) => { b.rect(l.x, l.y, l.w, 6, (x, y) => tone(WOOD, 0.95 - (y - l.y) * 0.13 - ((x - l.x) % 15 === 0 ? 0.3 : 0))); for (let q = 7; q < l.w; q += 15) b.rect(l.x + q, l.y + 6, 5, 4, WOOD[1]); for (let q = 14; q < l.w - 8; q += 26) hide(b, l.x + q, l.y + 9, 22 + (q % 3) * 5, DYE[(l.x + q) % 6], q); });
  floor(B, (x, y, d) => { const r = d < 5 ? 0 : 1, id = Math.floor((x + r * 7) / 15), wet = x > 1252 && noise(x * 0.03, 4) > 0.5; return (x + r * 7) % 15 === 0 || d === 5 ? STONE[0] : wet ? tone(DYE[Math.floor(x / 60) % 4], 0.6 - d * 0.03 + (d === 0 ? 0.3 : 0)) : tone(STONE, 0.6 + (hash(id, r) - 0.5) * 0.3 + (d === 0 ? 0.3 : 0) - d * 0.02); }, (x, y, d) => tone(PLAS, 0.26 + noise(x * 0.06, y * 0.08, 6) * 0.2 + (hash(Math.floor(x / 11), Math.floor(y / 7)) > 0.8 ? 0.1 : 0), x, y, 0.6), 10);
  speck(B, 20, G + 1, 1240, G + 3, 24, 4, (x, y) => B.rect(x, y, 8, 1, PLAS[5]));
  kit.lantern(176, 306); kit.lantern(596, 300); kit.lantern(978, 300); kit.lantern(1118, 306, { flip: 1 });
});

export const back = () => {
  const s = sky(ramp('#241810 #44301a #6c4a20 #986c28 #c4943c #e8c468'), { stars: 0.0006, star: '#e8c468', cloud: 0.9, cx: 0.006, cy: 0.05, orb: [600, 96, 20, ramp('#e8b450 #ffe49c #fff6d0')], reach: 170, halo: 0.36 });
  const far = layer(1100, 260), mid = layer(1200, 240), near = layer(1500, 330);
  const roofs = (B, r, H, base, seed, glow) => { for (let q = 7; q >= 0; q--) for (let k = 0; k < 40; k++) { const x = (k * B.w) / 40 + (q % 2) * 12 + hash(k, q, seed) * 9, y = base - q * H, w = 24 + hash(k, q, seed + 1) * 16, t = 16 + hash(k, q, seed + 2) * 20; for (const o of [0, -B.w]) B.rect(x + o, y - t, w, t + 30, (i, j) => tone(r, 0.24 + q * 0.05 + ((i - x - o) / w) * 0.34 + (j < y - t + 2 ? 0.2 : 0), i, j, 0.5)); if (hash(k, q, 5) > glow) B.rect(x + 9, y - t + 8, 3, 6, hex('#ffd070')); if (hash(k, q, 6) > 0.8) B.rect(x - 1, y - t - 4, w + 2, 4, hex(seed > 5 ? '#44582c' : '#7c7434')); } };
  roofs(far, ramp('#6c4820 #946628 #bc8c3c #dcb45c'), 15, 262, 2, 0.8);
  // towers stay on the skyline
  for (const [x, h] of [[240, 128], [560, 160], [900, 116]]) { far.rect(x, 250 - h, 22, h, (i, y) => tone(ramp('#6c4820 #a47830 #d0a450'), 0.3 + ((i - x) / 22) * 0.5 - ((i + y) % 8 < 2 && y > 262 - h && y < 292 - h ? 0.25 : 0))); far.rect(x - 1, 248 - h, 24, 3, hex('#54743c')); far.rect(x + 6, 234 - h, 10, 14, hex('#a47830')); far.poly([[x + 5, 234 - h], [x + 11, 226 - h], [x + 17, 234 - h]], hex('#54743c')); }
  roofs(mid, ramp('#341e14 #563418 #7c5024 #a87434'), 17, 238, 8, 0.6);
  for (let k = 0; k < 9; k++) { const x = hash(k, 31) * 1160, y = 60 + hash(k, 32) * 80; for (let j = 0; j < 90; j++) if (hash(k, j, 3) > 0.35) mid.rect(x + Math.sin(j * 0.08 + k) * (4 + j * 0.12), y - j + 40, 3 + j * 0.09, 1, hex(j > 50 ? '#8c6830' : '#b08c48')); }
  const N = hex('#120a08'), N2 = hex('#7c5424');
  for (const x0 of [40, 780]) { near.rect(x0, 0, 200, 10, N); near.rect(x0, 10, 200, 1, N2); for (let k = 0; k < 7; k++) { const h = 40 + hash(k, x0) * 50; near.rect(x0 + 12 + k * 26, 10, 18, h, N); near.rect(x0 + 12 + k * 26, 10, 1, h, N2); } }
  for (const x0 of [400, 1180]) for (let k = 0; k < 3; k++) { near.ell(x0 + k * 58, 326, 32, 14, N); near.ell(x0 + k * 58, 318, 28, 5, N2); near.ell(x0 + k * 58, 320, 27, 5, N); }
  lift([[s, 1.15], [far, 1.1], [mid, 1.15]], [1, 1, 1]);
  return { sky: s.canvas(), far: far.canvas(), mid: mid.canvas(), near: near.canvas() };
};

// What walked out of the vats: raw hides stitched over nothing, every one a different dye.
export const skin = {
  ash: ramp('#3c1810 #742c18 #b0502c #d88448 #f4c484'), rag: ramp('#14244c #28508c #4c84bc #94bcd0'), bone: ramp('#3c2818 #74542c #ac8848 #dcc07c #fcf0b8'), char: ramp('#3c2408 #74480c #b07c18 #dcac34 #fce080'), ink: ramp('#143020 #285c38 #509058 #94c080'), sack: ramp('#5c1410 #942c1c #cc5438 #ec9870'),
  ember: hex('#f4ff70'), fire: ['#fffce0', '#f4e060', '#8c9c24', '#64781c', '#c4c440'], bolt: ['#fffce0', '#f4e060', '#8c9c24'], smear: ['#fffce0', '#ecc850', '#7c4418'],
  far(B, x, y) { horn(B, [x + 8, y + 2], [x + 20, y], [x + 24, y - 14], 3, 0.24); },
  near(B, x, y) { horn(B, [x + 1, y + 2], [x - 14, y + 1], [x - 17, y - 16], 4); for (let k = 0; k < 4; k++) B.line(x - 2 + k * 3, y + 1, x + k * 3, y + 5, hex('#1c0c08')); },
  back(B, F, { c, h }) { for (let k = 0; k < 6; k++) { const t = k / 5, X = c[0] - 4 + (h[0] - c[0]) * t, Y = c[1] + 4 + (h[1] - c[1]) * t; B.ell(X, Y, 6, 5, [skin.rag, skin.ink, skin.char][k % 3][2]); B.line(X - 5, Y - 3, X + 5, Y - 4, hex('#1c0c08')); } },
  front(B, F, { n, r }) { for (const q of [n, r]) for (let i = 0; i < 5; i++) B.rect(q[0] - 3 + i * 2, q[1] + 5, 1, 4 + hash(i, 4) * 12, skin.rag[2]); },
};
