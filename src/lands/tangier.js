// Tangier in a gale: white walls, green sea, a lighthouse, and the cave where the giant lies.
import { kit, paint, lift } from '../world.js';
import { horn } from '../demons.js';
import { hex, ramp, mix, tone, hash, noise, clamp, G, sky, crest, ridge, layer, floor, strata, blocks, shelves, speck } from './kit.js';

const LIME = ramp('#48606a #7a9498 #aec4c0 #d6e2d6 #f6f8ea'), SEA = ramp('#0c2a34 #14444c #1f646a #3c8c88 #86c0ae #e2f4e0'), RK = ramp('#141e26 #26353c #40514f #66756a #96a08a'), DOOR = ramp('#12323a #1c5358 #2f8580 #74c0ac'), OCH = ramp('#4c3428 #7c5838 #b48a4c #dcbc78'), TIM = ramp('#241c20 #453530 #6e5844 #9a8264');
const lime = (x, y) => tone(LIME, 0.68 + (noise(x * 0.04, y * 0.05, 11) - 0.5) * 0.34 - (noise(x * 0.3, y * 0.012, 14) > 0.7 ? 0.14 : 0) - clamp((y - 360) / 40, 0, 1) * 0.16, x, y, 0.5);
const house = (B, x, w, h, o = {}) => {
  const y0 = G - h; B.rect(x, y0, w, h, (i, y) => mix(lime(i, y), hex('#1c3a44'), i - x < 5 ? 0.35 : 0)); B.rect(x - 2, y0 - 5, w + 4, 6, (i, y) => tone(LIME, y === y0 - 5 ? 0.98 : 0.6)); B.rect(x, y0 + 7, w, 2, LIME[1]);
  for (const [a, b, lit] of o.win || []) { B.rect(x + a - 2, y0 + b - 2, 18, 26, LIME[4]); B.rect(x + a, y0 + b, 14, 22, (i, y) => (lit && i > x + a + 3 && i < x + a + 10 ? hex('#ffd27a') : tone(DOOR, (y - y0 - b) % 3 === 0 ? 0.2 : 0.6))); B.rect(x + a - 3, y0 + b + 24, 20, 3, LIME[3]); if (lit) { kit.lights.push({ x: x + a + 7, y: y0 + b + 11, r: 78, k: 0.85 }); for (let i = 4; i < 10; i++) for (let j = 0; j < 22; j++) kit.glow.push([x + a + i, y0 + b + j, '#7a4c18']); } }
  if (o.door) { const f = kit.archAt(x + o.door, 30, 62); for (let y = G - 72; y < G; y++) for (let i = x + o.door - 9; i < x + o.door + 39; i++) { const d = f(i, y); if (d < 0) B.set(i, y, tone(DOOR, 0.55 - ((i - x) % 6 === 0 ? 0.3 : 0) + (noise(i * 0.4, y * 0.1) - 0.5) * 0.3)); else if (d < 6) B.set(i, y, tone(OCH, d < 1 ? 0.1 : 0.8)); } }
};
const rock = strata(RK, -0.5, 10);

export const level = () => paint((B) => {
  house(B, 0, 80, 170, { win: [[30, 34], [30, 90, 1]] }); house(B, 80, 92, 128, { win: [[20, 30, 1], [58, 30]], door: 32 });
  // the kasbah gate and its rampart
  for (let x = 172; x < 336; x++) for (let y = 236 + (Math.floor((x - 172) / 11) % 2 ? 9 : 0); y < G; y++) { const f = kit.archAt(214, 56, 104)(x, y); if (f < 0) continue; const row = Math.floor(y / 9), bx = (x + (row % 2) * 9) % 18; B.set(x, y, f < 7 ? tone(OCH, 0.85 - (Math.floor(Math.atan2(y - G + 70, x - 242) * 6) % 2 ? 0.25 : 0)) : tone(OCH, 0.52 + (hash(Math.floor((x + (row % 2) * 9) / 18), row) - 0.5) * 0.3 - (bx === 0 || y % 9 === 0 ? 0.2 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.2, x, y, 0.4)); }
  // a cliff going down, then the headland that holds the cave
  for (let x = 640; x < 1250; x++) { const top = 372 - (x > 1010 ? Math.min(1, (x - 1010) / 200) * 170 : 0) + noise(x * 0.03, 3) * 34 - noise(x * 0.12, 4) * 10; for (let y = Math.floor(top); y < G; y++) B.set(x, y, y - top < 4 ? tone(ramp('#2f4a34 #55764a #8aa060'), noise(x * 0.3, y * 0.3)) : rock(x, y)); }
  // inside the cave. The mouth opens on the sea, cut like a map
  const M = [[1392, 250], [1424, 232], [1470, 236], [1500, 248], [1522, 276], [1546, 284], [1536, 304], [1512, 316], [1504, 344], [1488, 372], [1468, 380], [1456, 356], [1452, 324], [1430, 308], [1396, 306], [1378, 282]];
  const inside = (x, y) => { let q = false; for (let i = 0, j = M.length - 1; i < M.length; j = i++) { const [a, b] = M[i], [c, d] = M[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) q = !q; } return q; };
  for (let x = 1222; x < 1720; x++) for (let y = 60; y < G; y++) { const w = (noise(x * 0.09, y * 0.09, 6) - 0.5) * 12; if (inside(x + w, y + w * 0.6)) continue; const edge = inside(x + w - 5, y) || inside(x + w + 5, y) || inside(x + w, y - 5) || inside(x + w, y + 6), chip = noise(x * 0.12, y * 0.3, 17) > 0.6; if (x < 1240 && y < 200 + (1240 - x) * 9) continue; B.set(x, y, edge ? tone(RK, 0.95) : tone(RK, 0.3 + (chip ? 0.14 : 0) + (noise(x * 0.03, y * 0.05, 8) - 0.5) * 0.4 + ((x + y * 2) % 23 < 2 ? -0.12 : 0), x, y, 0.6)); }
  kit.lights.push({ x: 1460, y: 300, r: 150, k: 0.95, cold: 1 }, { x: 1300, y: 330, r: 96, k: 0.7 }, { x: 1636, y: 330, r: 96, k: 0.7 });
  for (const x of [1300, 1636]) { B.rect(x - 1, 340, 3, 60, TIM[2]); B.rect(x - 5, 334, 11, 7, RK[1]); B.ell(x, 330, 4, 7, hex('#ffb347')); B.ell(x, 332, 2, 4, hex('#fff1c2')); for (let i = -4; i < 5; i++) for (let j = -6; j < 7; j++) if (i * i * 3 + j * j < 40) kit.glow.push([x + i, 330 + j, '#9a5418']); }
  // half-cut millstones left in the wall
  for (const [x, y, r] of [[1340, 372, 15], [1586, 362, 18], [1672, 384, 13]]) { B.ell(x, y, r, r, (i, j, u, v) => (Math.hypot(u, v) > 0.88 ? RK[0] : tone(RK, 0.7 - v * 0.2 + (Math.floor((Math.atan2(v, u) + 4) * 5) % 2 ? 0.08 : 0)))); B.ell(x, y, 3, 3, RK[0]); }
  blocks(B, lime, (x, y, d) => tone(LIME, d < 2 ? 0.98 : 0.7), 3);
  for (const [x, y] of [[366, 372], [474, 330], [474, 368], [582, 372]]) { B.rect(x, y, 16, 18, DOOR[0]); B.rect(x + 1, y + 1, 14, 17, (i, j) => tone(DOOR, (j - y) % 3 ? 0.6 : 0.2)); }
  shelves(B, (b, l) => { b.rect(l.x, l.y, l.w, 5, (x, y) => tone(TIM, 0.9 - (y - l.y) * 0.14 - ((x - l.x) % 13 === 0 ? 0.4 : 0))); for (const q of [5, l.w - 7]) { b.rect(l.x + q, l.y - 22, 3, 30, TIM[2]); for (let j = 0; j < 90 && l.y + 8 + j < G; j++) if (b.get(l.x + q, l.y + 8 + j) === 0 || j < 26) b.set(l.x + q + 1, l.y + 8 + j, TIM[1]); } for (let i = 5; i < l.w - 5; i++) b.set(l.x + i, l.y - 20 + Math.sin(((i - 5) / (l.w - 10)) * 3.14) * 7, OCH[2]); });
  // nets, a hauled-up boat, a gun that has not fired in a century
  B.poly([[20, G - 22], [86, G - 18], [76, G - 1], [32, G - 1]], (x, y) => (y < G - 16 ? LIME[4] : y < G - 12 ? hex('#c2452f') : tone(DOOR, 0.6 + (x - 50) * 0.006)));
  B.poly([[302, G - 20], [332, G - 25], [332, G - 17], [304, G - 9]], RK[1]); B.ell(306, G - 7, 7, 7, TIM[1]);
  floor(B, (x, y, d) => { const row = d < 5 ? 0 : 1, wd = 17, id = Math.floor((x + row * 8) / wd); if (x > 640) return tone(RK, 0.7 - d * 0.04 + (noise(x * 0.1, y * 0.3, 5) - 0.5) * 0.4 + (d === 0 ? 0.2 : 0), x, y, 0.5); return (x + row * 8) % wd === 0 || d === 5 ? RK[1] : tone(LIME, 0.5 + (hash(id, row) - 0.5) * 0.3 + (d === 0 ? 0.25 : 0) - d * 0.02); }, rock, 10);
  // puddles hold the sky
  speck(B, 20, G + 1, 1220, G + 3, 34, 4, (x, y) => B.rect(x, y, 12, 1, hex('#8fc4bc')));
  kit.lantern(176, 320); kit.lantern(334, 324, { flip: 1 }); kit.lantern(640, 330, { hang: 10 }); B.rect(640, 316, 1, 84, TIM[2]);
});

export const back = () => {
  const s = sky(ramp('#0f2028 #1a343c #284c52 #3c686a #5c8a84 #8cb0a0 #c8d8bc'), { cloud: 1.25, cx: 0.008, cy: 0.028, orb: [330, 190, 1, ramp('#c8d8bc')], reach: 260, halo: 0.3 });
  const far = layer(1100, 260), mid = layer(1200, 240), near = layer(1500, 330);
  const co = crest(1100, 6, 60, 0.6); ridge(far, 172, co, (x, y, d) => (y < 172 ? tone(ramp('#2c4c54 #3e6266 #527a78'), 0.7 - d * 0.01, x, y, 0.6) : 0));
  for (let y = 150; y < 260; y++) for (let x = 0; x < 1100; x++) { const v = (y - 150) / 110, n = noise(x * (0.05 - v * 0.03), y * (0.6 - v * 0.35), 3); if (y > 153 || n > 0.4) far.set(x, y, n > 0.76 - v * 0.05 ? SEA[5] : n > 0.6 ? SEA[3] : tone(SEA, 0.2 + v * 0.28 + n * 0.2, x, y, 0.7)); }
  // the light on the cape, its beam reaching both seas
  { const lx = 560, ly = 40; for (let d = 0; d < 520; d++) for (const [sg, sl] of [[1, -0.05], [-1, 0.09]]) { const w = 3 + d * 0.055; for (let j = -w; j < w; j++) { const x = lx + sg * d, y = ly + sl * d + j; if (y < 0 || x < 0 || x > 1099) continue; if (hash(Math.floor(x), Math.floor(y), 5) < 0.75 - d / 700) { const c = far.get(x, y); far.set(x, y, c ? mix(c, hex('#f4f0c0'), 0.3) : hex(d < 120 ? '#a8bca0' : '#6e9088')); } } }
    far.poly([[lx - 60, 176], [lx - 20, 128], [lx + 30, 126], [lx + 80, 176]], (x, y) => tone(RK, 0.4 + noise(x * 0.1, y * 0.1) * 0.3)); far.poly([[lx - 11, 134], [lx - 7, 54], [lx + 8, 54], [lx + 12, 134]], (x, y, u) => tone(LIME, 0.35 + u * 0.6)); for (const q of [72, 92, 112]) far.rect(lx - 9, q, 19, 5, hex('#3a7a74')); far.rect(lx - 10, 50, 21, 4, RK[1]); far.rect(lx - 6, 36, 13, 14, hex('#fffbd4')); far.poly([[lx - 8, 36], [lx + 0.5, 25], [lx + 9, 36]], hex('#2f6a66')); }
  // the white town climbing its hill
  const hill = (x) => 30 + 118 * Math.exp(-(((x - 330) / 190) ** 2)) + 70 * Math.exp(-(((x - 900) / 130) ** 2));
  for (let r = 9; r >= 0; r--) for (let k = 0; k < 46; k++) { const x = k * 26 + (r % 2) * 13 + hash(k, r) * 8, h = hill(x), y = 240 - h * (r / 9); if (h < 46 && r > 1) continue; const w = 20 + hash(k, r, 2) * 14, t = 18 + hash(k, r, 3) * 14; mid.rect(x, y - t, w, t + 24, (i, j) => tone(ramp('#2e4c56 #547880 #86a8a4 #b8ccbc'), 0.34 + r * 0.03 + ((i - x) / w) * 0.4 - (j < y - t + 2 ? -0.2 : 0), i, j, 0.4)); if (hash(k, r, 4) > 0.45) { const on = hash(k, r, 5) > 0.6; mid.rect(x + 6, y - t + 7, 4, 6, hex(on ? '#ffd27a' : '#24424c')); mid.rect(x + 14, y - t + 7, 4, 6, hex('#24424c')); } }
  const N = hex('#0a161c'), N2 = hex('#4c7470');
  for (const x0 of [90, 860]) { near.line(x0, 330, x0 + 24, 0, N, 5); near.line(x0 + 16, 110, x0 + 190, 40, N, 3); for (let k = 0; k < 6; k++) near.line(x0 + 22, 20, x0 + 40 + k * 28, 330, N, 1); near.poly([[x0 + 30, 104], [x0 + 184, 42], [x0 + 150, 76], [x0 + 60, 118]], N); }
  for (const x0 of [380, 1160]) for (let i = 0; i < 190; i++) { const h = Math.sin((i / 190) * 3.14) * 40 + noise(i * 0.09, x0) * 24; near.rect(x0 + i, 330 - h, 1, h, N); near.rect(x0 + i, 330 - h, 1, 2, N2); }
  lift([[s, 1.35], [far, 1.3], [mid, 1.2]], [1.1, 1, 1]);
  return { sky: s.canvas(), far: far.canvas(), mid: mid.canvas(), near: near.canvas() };
};

// Stone-born: the hill's own rubble standing up, shells and weed in the joints.
export const skin = {
  ash: ramp('#1c2628 #37474a #5c6e66 #8c9a82 #c4caa4'), rag: ramp('#12302c #1f5044 #3a7a5c #78a874'), bone: ramp('#26343a #4a5c5c #869488 #bcc4a8 #eef0d2'), char: ramp('#14282e #234248 #3c6464 #6a9084 #a8c0a4'), ink: ramp('#0e2c34 #18484e #2c6c6c #64a094'), sack: ramp('#4c3428 #7c5838 #b48a4c #dcbc78'),
  ember: hex('#b8ff8a'), fire: ['#f6ffe8', '#a4f0d0', '#2a8c84', '#1f7468', '#5cc4b0'], bolt: ['#f6ffe8', '#a4f0d0', '#2a8c84'], smear: ['#f6ffe8', '#9cd8b8', '#28585c'],
  far(B, x, y) { for (const [a, b, r] of [[9, -4, 5], [4, -8, 4]]) B.ell(x + a, y + b, r, r, (i, j, u, v) => tone(skin.ash, 0.4 + u * 0.2 - v * 0.2)); },
  near(B, x, y) { for (const [a, b, r] of [[0, -3, 6], [-6, 2, 5], [5, -6, 5], [-1, -10, 4], [4, -13, 3]]) B.ell(x + a, y + b, r, r * 0.9, (i, j, u, v) => tone(skin.ash, 0.62 + u * 0.24 - v * 0.3)); for (let k = 0; k < 7; k++) B.line(x - 9 + k * 2, y + 2, x - 12 + k * 2.2, y + 14 + hash(k, 3) * 10, skin.rag[1 + (k % 3)]); },
  back(B, F, { c, h }) { for (let k = 0; k < 6; k++) { const t = k / 5, X = c[0] - 6 + (h[0] - c[0]) * t, Y = c[1] + 1 + (h[1] - c[1]) * t, r = 7 - k * 0.6; B.ell(X, Y, r, r * 0.8, (i, j, u, v) => tone(skin.ash, 0.55 + u * 0.24 - v * 0.34 + (noise(i * 0.4, j * 0.4, 3) - 0.5) * 0.3)); } B.ell(c[0] - 10, c[1] - 3, 3, 3, skin.bone[4]); B.ell(c[0] - 6, c[1] - 7, 2, 2, skin.bone[3]); },
  robe(B, F, { c }) { horn(B, [c[0] - 6, c[1] + 6], [c[0] - 18, c[1] + 2], [c[0] - 14, c[1] - 10], 5); },
};
