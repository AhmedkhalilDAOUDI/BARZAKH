// Erg Chebbi at the end of a red day: one enormous dune, and the village it swallowed coming back out.
import { kit, paint, lift } from '../world.js';
import { horn } from '../demons.js';
import { hex, ramp, mix, tone, hash, noise, clamp, G, sky, crest, ridge, layer, floor, blocks, shelves, speck } from './kit.js';

const SAND = ramp('#5c2226 #8e3c2a #c26434 #e8954a #ffc874 #ffe6a4'), MUD = ramp('#3a1a22 #60302c #8c4c36 #b57048 #d99a64 #f0c08a'), PALM = ramp('#1c1420 #3a2424 #5e3c2c #86603a'), FROND = ramp('#14201c #29402a #4c6434 #7e8a40'), BLUE = ramp('#14284e #235082 #3b82b0 #86bcc8');
const sand = (x, y, d) => { const r = Math.sin(x * 0.22 + noise(x * 0.02, y * 0.1, 3) * 9 + y * 0.9); return tone(SAND, 0.74 - d * 0.02 + r * 0.07 + (noise(x * 0.03, y * 0.08, 5) - 0.5) * 0.24, x, y, 0.6); };
const mud = (x, y) => tone(MUD, 0.56 + (noise(x * 0.05, y * 0.07, 12) - 0.5) * 0.4 + (hash(x, y, 4) > 0.96 ? -0.18 : 0) - (y % 11 === 0 && noise(x * 0.1, y, 5) > 0.42 ? 0.14 : 0), x, y, 0.5);
// Packed-earth tower, wider at the foot, with the raised-brick patterns of a ksar.
const ksar = (B, x, w, h, o = {}) => {
  const y0 = G - h;
  for (let y = y0; y < G; y++) { const L = ((y - y0) / h) * 7; for (let i = Math.floor(x - L); i < x + w + L; i++) { const u = (i - x) / w, k = noise(i * 0.12, 2, x) * 5; if (y < y0 + k * (o.ruin ? 5 : 0.6)) continue; B.set(i, y, mix(mud(i, y), hex(u < 0.2 ? '#3a1a22' : '#ffc890'), u < 0.2 ? 0.35 : clamp((u - 0.55) * 0.5, 0, 0.24))); } }
  for (let c = 0; c + 14 < w; c += 14) if (!o.ruin) { B.rect(x + c + 2, y0 - 8, 9, 9, mud); B.rect(x + c + 4, y0 - 12, 5, 4, mud); }
  for (let r = 0; r < 3; r++) for (let i = x + 8; i < x + w - 8; i++) { const z = Math.abs(((i - x) % 12) - 6); if (r % 2 ? z < 2 : z < 6) for (let j = 0; j < 2; j++) B.set(i, y0 + 16 + r * 9 + (r % 2 ? j * 2 : z) + j, r % 2 ? MUD[0] : MUD[1]); }
  for (const [a, b, lit] of o.win || []) { B.poly([[x + a, y0 + b + 16], [x + a, y0 + b + 4], [x + a + 5, y0 + b], [x + a + 10, y0 + b + 4], [x + a + 10, y0 + b + 16]], hex(lit ? '#ffc25a' : '#2a1020')); if (lit) { for (let i = 0; i < 10; i++) for (let j = 4; j < 16; j++) kit.glow.push([x + a + i, y0 + b + j, '#8a4818']); kit.lights.push({ x: x + a + 5, y: y0 + b + 8, r: 76, k: 0.8 }); } }
};
const palm = (B, x, y, h, lean, sd) => { let px = x, py = y; for (let j = 0; j < h; j++) { px = x + Math.sin((j / h) * 1.5) * lean; py = y - j; const w = 7 - (j / h) * 3; B.rect(px - w / 2, py, w, 1, (i) => tone(PALM, 0.4 + ((i - px) / w) * 0.8 + (j % 5 < 2 ? 0.16 : -0.06))); } for (let k = 0; k < 11; k++) { const a = -2.9 + k * 0.27 + hash(k, sd) * 0.14, L = 36 + hash(k, sd, 1) * 18; for (let t = 0; t < L; t++) { const X = px + Math.cos(a) * t, Y = py + Math.sin(a) * t * 0.7 + (t * t) / 58, s = 7 * Math.sin((t / L) * 3); for (let q = 0; q < s; q++) B.set(X - q * 0.4, Y + q, tone(FROND, 0.75 - q * 0.07 - (k % 3) * 0.12)); } } for (const q of [-4, 1, 5]) B.ell(px + q, py + 7, 3, 5, ramp('#5c2226 #a84a2a')[q > 0 ? 1 : 0]); };
const drift = (B, x0, x1, h, sd = 1) => { for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0), t = Math.sin(u * 3.14) ** 1.2 * h + noise(x * 0.05, sd) * 4; for (let j = 0; j < t; j++) B.set(x, G - 1 - j, sand(x, G - j, (t - j) * 0.7 * (u > 0.55 ? 1.5 : 0.5))); } };
// A blue door drowned to its middle.
const deadDoor = (B, x, w, h) => { B.rect(x - 4, G - h - 6, w + 8, 6, PALM[3]); B.rect(x, G - h, w, h, (i, y) => tone(BLUE, 0.55 + (hash(Math.floor((i - x) / 5), x) - 0.5) * 0.4 - ((i - x) % 5 === 0 ? 0.25 : 0) - (noise(i * 0.3, y * 0.2, 4) > 0.7 ? 0.25 : 0))); };

export const level = () => paint((B) => {
  ksar(B, 34, 74, 150, { win: [[16, 50, 1], [46, 76]] }); ksar(B, 236, 92, 122, { win: [[18, 48], [60, 48, 1]] }); deadDoor(B, 266, 28, 46);
  palm(B, 168, G, 132, 26, 1); palm(B, 344, G, 104, -20, 2);
  ksar(B, 736, 92, 118, { ruin: 1, win: [[40, 60]] }); ksar(B, 852, 124, 204, { win: [[24, 70], [84, 70, 1], [52, 116]] }); deadDoor(B, 896, 34, 54); ksar(B, 1000, 100, 110, { ruin: 1 }); deadDoor(B, 1034, 30, 34);
  palm(B, 1136, G, 150, 34, 5);
  // the street that should not be there: a row of open doorways, sand still running out of them
  for (let y = 246; y < G; y++) for (let x = 1286; x < 1756; x++) { const top = 262 + noise(x * 0.016, 8) * 60 + (noise(x * 0.11, 9) - 0.5) * 14; if (y > top) B.set(x, y, mix(mud(x, y), hex('#7a3038'), 0.3)); }
  for (const [x, w, lit] of [[1312, 36], [1396, 40, 1], [1486, 36], [1574, 40], [1662, 36, 1]]) { const f = kit.archAt(x, w, 74); for (let y = G - 90; y < G; y++) for (let i = x - 10; i < x + w + 10; i++) { const d = f(i, y); if (d < 0) B.set(i, y, lit ? hex(noise(i * 0.1, y * 0.1, 3) > 0.5 ? '#5a2220' : '#471a20') : hex('#1c0c18')); else if (d < 7) B.set(i, y, tone(MUD, d < 1 ? 0.1 : 0.85 - (Math.floor(Math.atan2(y - G + 50, i - x - w / 2) * 5) % 2 ? 0.2 : 0))); } B.rect(x - 8, G - 98, w + 16, 5, (i, y) => tone(PALM, 0.8 - (y - G + 98) * 0.12)); drift(B, x - 16, x + w + 24, 15, x); if (lit) kit.lights.push({ x: x + w / 2, y: G - 40, r: 84, k: 0.7 }); }
  blocks(B, mud, (x, y, d) => (d < 3 ? sand(x, y, d) : mud(x, y)), 3);
  for (const [x, w] of [[370, 150], [580, 118]]) { for (let q = 10; q < w - 6; q += 20) B.ell(x + q, G - 34, 2.6, 2.6, PALM[1]); B.rect(x + (w >> 1) - 8, G - 30, 16, 20, hex('#2a1020')); }
  shelves(B, (b, l) => { b.rect(l.x, l.y, l.w, 7, (x, y) => (y === l.y ? SAND[4] : tone(MUD, 0.75 - (y - l.y) * 0.07))); for (let q = 4; q < l.w; q += 11) { b.ell(l.x + q, l.y + 10, 3, 3, PALM[3]); b.ell(l.x + q, l.y + 10, 1.5, 1.5, PALM[1]); } });
  drift(B, 300, 384, 26, 2); drift(B, 500, 596, 34, 3); drift(B, 690, 790, 24, 4); drift(B, 960, 1030, 28, 5); drift(B, 1086, 1190, 16, 6);
  // rails that simply stop
  for (let x = 0; x < 330; x++) if (x < 262 || hash(x, 2) > (x - 262) / 68) { B.rect(x, G + 2, 1, 2, x % 2 ? hex('#8a7a82') : hex('#6a5a68')); }
  floor(B, (x, y, d) => (x < 270 && d > 1 && d < 4 ? hex(d === 2 ? '#c9b4a8' : '#5a4450') : sand(x, y, d)), (x, y, d) => { const v = y + Math.sin(x * 0.02) * 7 + noise(x * 0.02, y * 0.04, 6) * 16; return tone(SAND, 0.36 + (Math.floor(v / 8) % 2 ? 0.09 : 0) + noise(x * 0.1, y * 0.1, 8) * 0.1, x, y, 0.6); }, 14);
  kit.lantern(322, 344, { hang: 10 }); B.rect(322, 330, 1, 70, PALM[2]); B.rect(314, 330, 9, 2, PALM[2]);
  speck(B, 340, G + 3, 1280, G + 8, 40, 9, (x, y) => B.rect(x, y, 4, 1, SAND[5]));
});

export const back = () => {
  const s = sky(ramp('#4a1838 #7a2440 #ae3a3c #d85c38 #f08a40 #ffb858 #ffe08c'), { cloud: 0.55, cx: 0.004, cy: 0.07, orb: [560, 206, 46, ramp('#ffb060 #ffd890 #fff4cc')], reach: 210, halo: 0.34 });
  for (let y = 180; y < 250; y += 7) for (let x = 500; x < 620; x++) if (Math.hypot(x - 560, y - 206) < 47 && y > 206) s.rect(x, y, 1, 2, hex('#e8743c'));
  const far = layer(1100, 260), mid = layer(1200, 240), near = layer(1500, 330), DU = ramp('#5e1c34 #8c2f36 #c4552f #ee8c42 #ffc06a');
  const smooth = (w, sd, a) => { const c = crest(w, sd, a, 0); return (x) => { let t = 0; for (let k = -3; k < 4; k++) t += c(x + k * 9); return t / 7; }; }, great = (x) => smooth(1100, 4, 60)(x) + 150 * Math.exp(-(((x - 620) / 250) ** 2)) ;
  // the great dune: a knife edge that wanders down its own face
  for (let x = 0; x < 1100; x++) { const h = great(x) + 24, y0 = Math.floor(262 - h); for (let y = Math.max(0, y0); y < 260; y++) { const d = y - y0, edge = Math.sin(d * 0.035 + 0.4) * 46 + 620 + d * 0.5, lit = x > edge && x < 1000 + Math.sin(d * 0.03) * 34 - d * 0.7; far.set(x, y, tone(DU, (lit ? 0.74 : 0.3) - d * 0.0012 + Math.sin(y * 0.5 + x * 0.06 + noise(x * 0.03, y * 0.03, 2) * 8) * 0.045 + (d < 2 ? 0.2 : 0), x, y, 0.7)); } }
  const low = smooth(1200, 9, 120), MD = ramp('#421428 #6a2230 #a03e30 #d06c3a');
  for (let x = 0; x < 1200; x++) { const h = low(x) + 8, y0 = Math.floor(240 - h), sl = low(x + 4) - low(x - 4); for (let y = y0; y < 240; y++) mid.set(x, y, tone(MD, (sl > 0 ? 0.3 : 0.62) + (y - y0 < 2 ? 0.25 : 0) - (y - y0) * 0.002 + Math.sin(y * 0.6 + x * 0.05) * 0.05, x, y, 0.6)); }
  // a caravan going the other way
  for (let k = 0; k < 7; k++) { const x = 300 + k * 34, y = Math.floor(240 - low(x) - 8), c = hex('#2c0f20'); mid.map(['..............xx.', '.....x........xxx', '....xxx......xx..', '...xxxxx....xx...', '.xxxxxxxxxxxxx...', 'x.xxxxxxxxxxx....', 'x.xx......xx.....', '..xx......xx.....', '..x.......x......', '..x.......x......', '..xx......xx.....'], x, y - 10, { x: c }); if (k % 2 === 0) { mid.rect(x + 5, y - 15, 4, 6, c); mid.ell(x + 7, y - 16, 2, 2, c); } }
  const N = hex('#1e0a18'), N2 = hex('#7a2a34');
  for (const x of [200, 980]) for (let f = 0; f < 9; f++) { const a = 0.2 + f * 0.34; for (let t = 0; t < 120; t++) { const X = x + Math.cos(a) * t, Y = 8 + Math.sin(a) * t * 0.5 + t * t * 0.0052; near.rect(X, Y, 2, 2 + 11 * Math.sin((t / 120) * 3.1), N); if (t % 3 === 0) near.set(X, Y - 1, N2); } }
  for (const x0 of [460, 1240]) for (let i = 0; i < 260; i++) { const h = Math.sin((i / 260) * 3.14) ** 1.4 * 40; near.rect(x0 + i, 330 - h, 1, h, N); near.rect(x0 + i, 330 - h, 1, 2, N2); }
  lift([[s, 1.06], [far, 1.1], [mid, 1.1]], [1, 1.18, 1.3]);
  return { sky: s.canvas(), far: far.canvas(), mid: mid.canvas(), near: near.canvas() };
};

// The buried: wrapped, dried out, long-skulled, sand still running from the sleeves.
export const skin = {
  ash: ramp('#38161e #6a3428 #a05c38 #cc8c54 #f0c488'), rag: ramp('#5a4038 #8c6c54 #baa07c #e4d0a4'), bone: ramp('#4a2c28 #7e5a44 #b48e66 #dcbc8a #fae6b8'), char: ramp('#2c1420 #54242a #84463a #b4704c #dca070'), ink: ramp('#1c2c50 #2c4a7c #4a74a4 #8aaac0'), sack: ramp('#5a4038 #8c6c54 #baa07c #e4d0a4'),
  ember: hex('#ffd24a'), fire: ['#fffbe0', '#ffd878', '#c87a2c', '#a8641c', '#e8a848'], bolt: ['#fffbe0', '#ffd878', '#b8682a'], smear: ['#fff6d0', '#e8a848', '#8c3c2a'],
  far(B, x, y) { horn(B, [x + 7, y + 1], [x + 1, y - 18], [x + 13, y - 25], 2.2, 0.24); },
  near(B, x, y) { horn(B, [x + 3, y + 1], [x - 5, y - 18], [x + 6, y - 29], 2.6); B.poly([[x + 11, y + 4], [x + 22, y + 7], [x + 21, y + 10], [x + 10, y + 11]], (i, j, u) => tone(skin.bone, 0.55 + u * 0.3 - (j - y) * 0.02)); B.rect(x + 18, y + 7, 2, 1, hex('#38161e')); },
  back(B, F, { c, h }) { for (let k = 0; k < 7; k++) { const t = k / 6, X = c[0] + (h[0] - c[0]) * t, Y = c[1] + 2 + (h[1] - c[1] - 4) * t; B.line(X - 9, Y + 3, X + 9, Y - 1, skin.rag[2 + (k % 2)], 2); } },
  front(B, F, { n, r }) { for (const q of [n, r]) for (let i = 0; i < 7; i++) B.set(q[0] - 3 + i * 0.6, q[1] + 5 + i * 3, skin.smear && hex('#e8a848')); },
};
