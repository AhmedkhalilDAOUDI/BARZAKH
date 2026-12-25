// The high pass above Imilchil: snow, cedars, stone granaries and two lakes.
import { kit, paint, lift } from '../world.js';
import { hex, ramp, mix, tone, hash, noise, clamp, G, WORLD_W, sky, crest, ridge, layer, floor, gully, strata, blocks, shelves, speck } from './kit.js';

const SNOW = ramp('#6f6794 #948cb8 #bdb4d4 #e0d6e8 #fff4f2'), ROCK = ramp('#241c38 #3c2f50 #5a4668 #7e6480 #a4879a'), WALL = ramp('#33253a #573f4c #83625f #ac8674 #cfae90');
const CEDAR = ramp('#0f1f2c #1c3640 #2f5552 #4d7a68'), BARK = ramp('#1e1420 #3c2733 #5c3f42 #84604f');
const snowTop = (x, y, d) => tone(SNOW, 0.86 - d * 0.045 + (noise(x * 0.05, y * 0.2, 4) - 0.5) * 0.3, x, y, 0.5);

// An old Atlas cedar: flat plates of branches, each with its load of snow.
const cedar = (B, x, y, h, sd = 1) => {
  for (let j = 0; j < h; j++) { const w = 2 + (j / h) * h * 0.07; B.rect(x - w / 2 + Math.sin(j * 0.05 + sd) * 2, y - h + j, w, 1, (i) => tone(BARK, 0.35 + ((i - x) / w + 0.5) * 0.5)); }
  for (let k = 0; k < 6; k++) {
    const t = k / 5, py = y - h + 4 + t * h * 0.62, L = (0.22 + t * 0.34 + hash(k, sd) * 0.1) * h, side = hash(k, sd, 2) * 0.3 - 0.15;
    for (let i = -L; i < L; i++) { const u = i / L, th = (1 - u * u) * h * 0.055 + 2, yy = py + Math.abs(u) * 5 + noise((x + i) * 0.2, k, sd) * 4 + u * side * 20; for (let j = 0; j < th + 3; j++) if (j < 2 || noise((x + i) * 0.35, (yy + j) * 0.4, 9) > 0.25) B.set(x + i, yy + j, j < 2 + (1 - Math.abs(u)) * 2 ? tone(SNOW, 0.75 - Math.abs(u) * 0.2 + u * 0.1) : tone(CEDAR, 0.72 - j * 0.07 + u * 0.18, x + i, yy + j, 0.6)); }
  }
};
// Dry-stone building with battered walls and stepped corners.
const igherm = (B, x, w, h, o = {}) => {
  const y0 = G - h;
  for (let y = y0; y < G; y++) { const lean = ((y - y0) / h) * 5; for (let i = x - lean; i < x + w + lean; i++) { const row = Math.floor(y / 6), ox = (row % 2) * 7 + Math.floor(hash(row, 4) * 6), id = Math.floor((i + ox) / 13), sx = (Math.floor(i) + ox) % 13, u = (i - x) / w; let t = 0.42 + u * 0.28 + (hash(id, row, 6) - 0.5) * 0.34; if (sx === 0 || y % 6 === 0) t -= 0.24; B.set(i, y, (row % 9 === 4) ? tone(BARK, 0.5 + u * 0.4) : tone(WALL, t, i, y, 0.4)); } }
  for (const q of [x - 1, x + w - 13]) { B.rect(q, y0 - 9, 14, 9, (i, y) => tone(WALL, 0.6 + (i - q) * 0.02)); B.rect(q + 4, y0 - 15, 6, 6, WALL[3]); B.rect(q - 1, y0 - 11, 16, 3, SNOW[3]); B.rect(q + 3, y0 - 17, 8, 2, SNOW[4]); }
  for (let i = x + 12; i < x + w - 12; i++) B.rect(i, y0 - 2, 1, 4 + noise(i * 0.2, 1) * 4, (a, y) => snowTop(a, y, y - y0 + 2));
  for (const [wx, wy, lit] of o.win || []) { B.rect(x + wx - 1, y0 + wy - 1, 12, 15, WALL[4]); B.rect(x + wx, y0 + wy, 10, 13, lit ? (a, y) => hex(noise(a * 0.3, y * 0.2, x) > 0.4 ? '#ffd07a' : '#e8963c') : hex('#1a1330')); for (const q of [3, 6]) B.rect(x + wx + q, y0 + wy, 1, 13, BARK[0]); if (lit) { for (let a = 0; a < 10; a++) for (let b = 0; b < 13; b++) kit.glow.push([x + wx + a, y0 + wy + b, '#7a4418']); kit.lights.push({ x: x + wx + 5, y: y0 + wy + 7, r: 70, k: 0.8 }); } }
  // diamonds of pale stone, the way granaries are marked
  for (let i = x + 8; i < x + w - 8; i++) { const v = Math.abs(((i - x) % 16) - 8); B.set(i, y0 + 10 + v, WALL[4]); B.set(i, y0 + 26 - v, WALL[4]); }
  if (o.door) { const dx = x + o.door; B.rect(dx - 3, G - 46, 30, 46, WALL[4]); B.rect(dx, G - 43, 24, 43, (i, y) => tone(BARK, 0.6 + (hash(Math.floor((i - dx) / 5), x) - 0.5) * 0.4 - ((i - dx) % 5 === 0 ? 0.3 : 0))); for (const [a, b] of [[7, -30], [17, -30], [7, -16], [17, -16]]) for (let q = 0; q < 6.28; q += 0.5) B.set(dx + a + Math.cos(q) * 3.4, G + b + Math.sin(q) * 3.4, WALL[4]); }
};
const cairn = (B, x) => { for (const [y, w] of [[0, 20], [7, 15], [13, 11], [18, 7]]) B.ell(x, G - 4 - y, w / 2 + 2, 4.4, (i, j, u, v) => (v < -0.55 ? SNOW[4] : tone(ROCK, 0.6 + u * 0.3 - v * 0.2))); };

export const level = () => paint((B) => {
  const rock = strata(ROCK, 0.22, 8);
  // cliffs behind the climb and at the pass
  for (const [x0, x1, h, sd] of [[360, 1010, 190, 3], [1176, 1316, 190, 8], [0, 40, 150, 5]]) for (let x = x0; x < x1; x++) { const e = Math.min(x - x0, x1 - x) / 60, top = G - Math.min(1, e + 0.12) * (h * 0.62 + noise(x * 0.018, sd) * h * 0.55) - noise(x * 0.11, sd) * 12; for (let y = Math.floor(top); y < G; y++) { const d = y - top; B.set(x, y, d < 5 + noise(x * 0.09, sd) * 9 || (gully(x, d, sd) > 0.62 && d < 130) ? tone(SNOW, 0.5 + noise(x * 0.1, y * 0.1, 3) * 0.24, x, y, 0.5) : mix(rock(x, y), hex('#4c4278'), 0.4)); } }
  igherm(B, 40, 104, 126, { win: [[18, 46, 1], [70, 46], [44, 74]], door: 36 }); igherm(B, 236, 78, 96, { win: [[14, 40], [52, 40, 1]] });
  cedar(B, 176, G, 118, 2); cedar(B, 350, G, 150, 4); cedar(B, 838, G, 108, 6); cedar(B, 1064, G, 160, 9); cedar(B, 1150, G, 104, 3);
  cedar(B, 1676, G, 170, 12);
  // the frozen shore the bride and groom wept
  for (let x = 1262; x < 1660; x++) for (let y = G - 26; y < G; y++) { const e = Math.min(x - 1262, 1660 - x), v = (y - G + 26) / 26; if (e < (1 - v) * 90) continue; const n = noise(x * 0.05, y * 0.7, 14); B.set(x, y, n > 0.68 ? hex('#e8d8ec') : n > 0.46 ? hex('#8fa4d4') : tone(ramp('#4a5a9c #6478b4 #8794c8 #c49cc0'), v * 0.8 + noise(x * 0.02, 5) * 0.3, x, y, 0.7)); }
  blocks(B, rock, snowTop, 6);
  shelves(B, (b, l) => { for (let i = -3; i < l.w + 3; i++) { const u = i / l.w, t = 9 + Math.sin(u * 3.1) * 12 + noise((l.x + i) * 0.2, l.y) * 6; for (let j = 0; j < t; j++) b.set(l.x + i, l.y + j, j < 5 ? snowTop(l.x + i, l.y + j, j) : rock(l.x + i, l.y + j)); if (hash(l.x + i, 5) > 0.86) for (let j = 0; j < 4 + hash(i, 6) * 9; j++) b.set(l.x + i, l.y + t + j, hex('#b8c4ec')); } });
  cairn(B, 1036); cairn(B, 1204); cairn(B, 424);
  floor(B, (x, y, d) => (x > 1262 && x < 1660 ? tone(ramp('#5a6cae #8394cc #b4c0e4 #eef0fa'), 0.82 - d * 0.06 - (noise(x * 0.4, y * 0.05, 3) > 0.8 ? 0.4 : 0)) : snowTop(x, y, d)), strata(ROCK, 0.12, 10));
  // drifts against every step, and prints that stop halfway across
  for (const x0 of [380, 460, 540, 860, 920]) { const s = { 380: 400, 460: 360, 540: 320, 860: 400, 920: 356 }[x0]; for (let i = 0; i < 34; i++) for (let j = 0; j < (1 - i / 34) ** 2 * 15; j++) B.set(x0 - i, s - 1 - j, snowTop(x0 - i, s - j, 6 - j * 0.4)); }
  speck(B, 330, G + 2, 1240, G + 6, 46, 3, (x, y) => B.rect(x, y, 3, 1, SNOW[0]));
  kit.lantern(326, 340, { hang: 14 }); B.rect(326, 322, 1, 78, BARK[2]); B.rect(318, 322, 9, 2, BARK[2]);
});

export const back = () => {
  const s = sky(ramp('#241f55 #3a2f74 #5b4490 #875aa2 #b873a8 #e294a4 #f6bd9e #ffe0ae'), { stars: 0.0011, cloud: 0.5, cx: 0.006, cy: 0.05, orb: [470, 60, 13, ramp('#d8c4d8 #f4e6e6 #fffaf0')], face: 1, reach: 90, halo: 0.12 });
  const far = layer(1100, 260), mid = layer(1200, 240), near = layer(1500, 330);
  const PK = ramp('#54467c #75598e #a2759e #d59aa4 #ffd0b0'), top = crest(1100, 5, 235, 1.5);
  ridge(far, 268, top, (x, y, d, sl) => { const lit = sl > 0 ? 0.3 : 0, snow = d < 14 + noise(x * 0.07, 2) * 16 || gully(x, d) > 0.4 + d * 0.0017; return snow ? tone(PK, 0.45 + lit * 1.5 - d * 0.001, x, y, 0.5) : tone(ramp('#3b2f66 #4d3c78 #69508a'), 0.4 + lit - d * 0.001, x, y, 0.7); });
  // Isli and Tislit, side by side and never touching
  for (const [cx, rx] of [[330, 105], [580, 82]]) for (let y = 0; y < 16; y++) for (let x = -rx; x < rx; x++) if ((x / rx) ** 2 + ((y - 8) / 8) ** 2 < 1) far.set(cx + x, 222 + y, noise(x * 0.06, y * 0.9, cx) > 0.66 ? hex('#ffd9c4') : tone(ramp('#5f6cb4 #8f86c4 #d29cb8'), y / 16, x, y, 0.8));
  const HL = ramp('#2b2350 #3c3064 #52407a'), hl = crest(1200, 11, 150);
  ridge(mid, 262, hl, (x, y, d) => (d < 3 + noise(x * 0.1, 7) * 8 ? hex('#a693c2') : tone(HL, 0.75 - d * 0.006 + (noise(x * 0.07, y * 0.09, 6) - 0.5) * 0.5, x, y, 0.6)));
  for (const [x, w, h] of [[250, 26, 40], [282, 34, 28], [320, 22, 48], [820, 30, 34], [856, 24, 52], [884, 38, 26]]) { const b = Math.floor(262 - hl(x + w / 2)) + 10; mid.rect(x, b - h, w, h + 14, (i, y) => tone(ramp('#3a2a50 #553e62 #765670'), 0.4 + ((i - x) / w) * 0.5)); mid.rect(x - 1, b - h - 2, w + 2, 3, hex('#cbb6d6')); for (let q = 5; q < w - 5; q += 9) mid.rect(x + q, b - h + 10, 3, 5, hex(hash(x, q) > 0.45 ? '#ffc266' : '#2a1f44')); }
  for (let k = 0; k < 40; k++) { const x = hash(k, 3) * 1200, y = 262 - hl(x) + 4 + hash(k, 5) * 30, h = 14 + hash(k, 4) * 14; for (let j = 0; j < h; j++) { const w = (j / h) * h * 0.42 * (0.6 + (j % 5) / 9); mid.rect(x - w, y - h + j, w * 2, 1, j % 5 === 0 ? hex('#9d8bbc') : hex('#1c2346')); } }
  const N = hex('#120d26'), N2 = hex('#6a5f92');
  for (const x0 of [120, 900]) for (let k = 0; k < 7; k++) { const y0 = 6 + k * 13, L = 150 - k * 15; for (let i = 0; i < L; i++) { const y = y0 + i * 0.16 + noise((x0 + i) * 0.14, k) * 7; near.rect(x0 + i, y, 1, 7 + noise(i * 0.5, k) * 9 * (1 - i / L), N); near.rect(x0 + i, y - 1, 1, 2, N2); } }
  for (const x0 of [520, 1290]) for (let i = 0; i < 150; i++) { const h = Math.sin((i / 150) * 3.14) * 34 + noise(i * 0.12, x0) * 14; near.rect(x0 + i, 330 - h, 1, h, N); near.rect(x0 + i, 330 - h, 1, 3, N2); }
  lift([[s, 1.2], [far, 1.18], [mid, 1.2]], [1, 1.05, 0.95]);
  return { sky: s.canvas(), far: far.canvas(), mid: mid.canvas(), near: near.canvas() };
};

// Rime ghouls: frost-pale, ram-horned, a ridge of ice down the spine.
import { horn } from '../demons.js';
const ICE = ['#ffffff', '#c8dcff', '#7c98dc'];
const spikes = (B, a, b, n) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), x = a[0] + (b[0] - a[0]) * t - 8, y = a[1] + (b[1] - a[1]) * t, l = 8 + (i % 2) * 6; B.poly([[x + 5, y - 3], [x + 5, y + 4], [x - l, y - 5 - l * 0.4]], (X, Y, u) => hex(ICE[u < 0.35 ? 2 : u < 0.7 ? 1 : 0])); } };
export const skin = {
  ash: ramp('#28305c #465488 #7684b4 #a9b4d6 #e6eaf8'), rag: ramp('#2a1a30 #4c3044 #775060 #a47c80'), bone: ramp('#2c2640 #51486a #8c7f9c #c4b6c4 #f4e8e4'), char: ramp('#232a52 #3a4678 #5f70a4 #92a2cc #c8d2ec'), ink: ramp('#3a2a40 #5e4658 #8a6c78 #baa0a0'), sack: ramp('#4a4068 #6e6490 #9c93b8 #d2cade'),
  ember: hex('#7fd8ff'), fire: ['#ffffff', '#a8d8ff', '#4a78d0', '#3a6cb0', '#7cb4f0'], bolt: ['#ffffff', '#a8d8ff', '#4a78d0'], smear: ['#ffffff', '#9cc8ff', '#3d4f98'],
  far(B, x, y) { horn(B, [x + 8, y + 1], [x + 20, y - 12], [x + 20, y + 6], 2.8, 0.24); },
  near(B, x, y) { horn(B, [x + 4, y + 1], [x - 16, y - 18], [x - 14, y + 8], 4.2); horn(B, [x - 14, y + 8], [x - 10, y + 16], [x - 2, y + 11], 2.4, 0.1); },
  back(B, F, { c, h }) { spikes(B, [c[0] - 6, c[1]], [h[0] - 4, h[1] - 4], 5); },
  robe(B, F, { c }) { spikes(B, [c[0] - 5, c[1] - 2], [c[0] - 9, c[1] + 22], 4); },
};
