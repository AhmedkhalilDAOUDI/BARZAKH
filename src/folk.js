import { Buf, hex, ramp, mix, tone, lerp, hash, noise } from './pix.js';
import { limb, ik } from './hero.js';
import { C } from './world.js';
// People of the Old Medina, drawn for this game. All face right; the renderer turns them.
export const PW_ = 84, PH_ = 92, POX = 40, POY = 88;
const OUT = hex('#0d0b1a'), COOL = hex('#7f9bea'), WARM = hex('#ffc67a'), SKIN = ramp('#4a2826 #7a4336 #a96a4a #d0966a #ecc08e');
const ROBE = { red: ramp('#4a1020 #7c1c2a #b32f33 #d9553f #f08c5a'), green: ramp('#0e2f2c #17524a #2a7d66 #56a883 #9ad0a0'), cream: ramp('#6a5a66 #998579 #c9b293 #ead8b4 #fff4d6'), sky: ramp('#1c2c5c #2c4a8c #3f70b8 #6b9fd8 #a8cdee'), plum: ramp('#2c1238 #4c1d50 #742f68 #9d4c80 #c67c9c') };
const GOLD = C.brass;
const folk = (fr, o) => {
  const B = new Buf(PW_, PH_), g = POY, x = POX, y = fr ? 1 : 0, R = o.robe, stoop = o.stoop || 0, cy = g - 44 + y + stoop, cx = x + stoop * 0.8;
  if (o.back) o.back(B, cx, cy, fr);
  const arm = (t, far) => { const [e, h] = ik([cx + (far ? 3 : -3), cy + 5], [cx + t[0], cy + t[1]], 12, 13, 1); limb(B, [cx + (far ? 3 : -3), cy + 5], e, 7, 7, R, far ? -0.25 : 0.1); limb(B, e, h, 6, o.cuff || 8, R, far ? -0.22 : 0.14); B.ell(h[0], h[1], 2.4, 2.4, SKIN[far ? 1 : 3]); return h; };
  for (const [q, d] of [[-4, -0.2], [3, 0]]) { limb(B, [x + q, g - 22], [x + q, g - 3], 7, 5, o.under, d); B.map(['.22....', '122233.', '1222233'], x + q - 3, g - 3, { 1: o.shoe[0], 2: o.shoe[1], 3: o.shoe[2] }); }
  const f = arm(o.far(fr), 1);
  const hem = g - o.hem;
  for (let j = Math.floor(cy); j < hem; j++) { const v = (j - cy) / (hem - cy), mx = lerp(cx, x, Math.min(1, v * 1.6)), w = 5.5 + Math.sin(Math.min(1, v * 6) * 1.57) * 3 + v * (o.flare - 2); for (let i = Math.floor(mx - w); i < mx + w; i++) { const u = (i - mx + w) / (2 * w), fold = Math.sin(u * 11 + v * 2.4 + fr * 0.3) * 0.16 * Math.min(1, v * 2); let c = tone(R, 0.28 + u * 0.55 + fold - v * 0.08, i, j, 0.5); if (o.deco) c = o.deco(u, v, i, j, c) || c; if (hem - j < 2) c = mix(c, o.trim, 0.6); B.set(i, j, c); } }
  B.rect(cx - 2, cy - 5, 6, 7, SKIN[1]); o.head(B, Math.round(cx) + 1, Math.round(cy) + 1, fr);
  B.ell(cx - 3, cy + 4, 4, 4, (a, b, u, v) => tone(R, 0.6 + u * 0.2 - v * 0.25)); const n = arm(o.near(fr)); if (o.held) o.held(B, n, f, fr, cx, cy);
  return { img: B.finish(OUT, COOL, WARM, 0.45).canvas(), fx: null };
};
const face = (B, x, y, o = {}) => {
  B.map(['..stuuvv..', '.sttuuvvw.', '.stkkuukk.', '.sttuuvvww', '.sttuuuvw.', '..stuuuv..', '..sstuu...'], x - 5, y - 11, { s: SKIN[0], t: SKIN[1], u: SKIN[2], v: SKIN[3], w: SKIN[4], k: hex('#1a1014') });
  if (o.beard) B.map(['.bb.BBBB.', '.bbBB.BB.', '..bbBBB..', '...bbB...'], x - 5, y - 7, { b: o.beard[0], B: o.beard[1] });
};
const PEOPLE = {
  // Gnawa musician: cowrie cap, spinning tassel, iron qraqeb in both hands
  maalem: { robe: ROBE.green, under: ROBE.cream, shoe: ramp('#6b4a1a #c4932f #f5d778'), hem: 13, flare: 6, trim: GOLD[2], cuff: 10,
    deco: (u, v, i, j) => (v < 0.45 && u > 0.35 && u < 0.72 ? (Math.abs(u - 0.53) < 0.05 ? GOLD[3] : (i + j) % 5 === 0 ? GOLD[2] : 0) : (v > 0.86 && (i % 5 < 2) ? ROBE.red[2] : 0)),
    head(B, x, y, fr) { face(B, x, y, { beard: ramp('#1a1216 #33262a') }); B.poly([[x - 6, y - 10], [x - 5, y - 18], [x + 1, y - 21], [x + 6, y - 17], [x + 6, y - 10]], (i, j) => (j === y - 12 || j === y - 16 ? (i % 2 ? hex('#fff4dc') : ROBE.red[1]) : tone(ROBE.red, 0.5 + (i - x) * 0.05))); const s = fr ? 1 : -1; B.line(x, y - 21, x + s * 9, y - 25, GOLD[2]); B.line(x + s * 9, y - 25, x + s * 13, y - 20, GOLD[3], 2); },
    near: (f) => [f ? 13 : 16, f ? 9 : 12], far: (f) => [f ? 19 : 17, f ? 6 : 3],
    held(B, n, f, fr) { for (const [h, d] of [[n, 0], [f, 1]]) { const S = C.steel; for (const s of fr ? [0] : [0, 3]) { B.ell(h[0] + 1 + s, h[1] - 4, 2.4, 2.4, S[4 - d]); B.ell(h[0] + 1 + s, h[1] + 3, 2.4, 2.4, S[3 - d]); B.rect(h[0] + s, h[1] - 2, 2, 4, S[2]); } } } },
  // Water seller: fringed hat, brass cups across the chest, goatskin and bell
  guerrab: { robe: ROBE.red, under: ramp('#4c4458 #6d6274 #978a90'), shoe: ramp('#6b4a1a #c4932f #f5d778'), hem: 17, flare: 5, trim: GOLD[2],
    back(B, x, y) { B.poly([[x - 9, y + 12], [x - 18, y + 16], [x - 20, y + 30], [x - 12, y + 35], [x - 6, y + 26]], (i, j) => tone(ramp('#17121a #2f2529 #51403b #7a6152'), 0.5 + (noise(i * 0.4, j * 0.4) - 0.5) * 0.6)); B.line(x - 17, y + 31, x - 21, y + 37, GOLD[2], 2); },
    head(B, x, y, fr) { face(B, x, y, { beard: ramp('#4a4046 #8a7f80') }); B.poly([[x - 11, y - 10], [x + 1, y - 27], [x + 12, y - 10]], (i, j) => [ROBE.red[3], ROBE.red[2], GOLD[3], ROBE.green[2], ROBE.red[2], ROBE.sky[2]][Math.floor((j - y + 27) / 3) % 6]); for (let i = -11; i < 12; i += 2) if (i < -5 || i > 6) B.rect(x + i, y - 10, 1, 3 + ((i + fr + 20) % 3), i % 4 ? GOLD[2] : ROBE.green[3]); B.ell(x + 1, y - 27, 2, 2, GOLD[3]); },
    near: (f) => [15, f ? 5 : 8], far: () => [12, 17],
    held(B, n, f, fr, x, y) { B.line(x - 8, y + 2, x + 8, y + 20, C.wood[2], 2); for (const [a, b] of [[-4, 7], [1, 11], [5, 5], [6, 14], [-1, 17]]) { B.ell(x + a, y + b, 2.6, 2.3, GOLD[2]); B.rect(x + a - 1, y + b - 1, 2, 1, GOLD[3]); } B.poly([[n[0] - 1, n[1] - 1], [n[0] + 2, n[1] - 1], [n[0] + 3 + fr, n[1] + 5], [n[0] - 2 + fr, n[1] + 5]], GOLD[3]); B.set(n[0] + 1 + fr, n[1] + 6, GOLD[1]); } },
  // Mi Rahma, bringing mint in from the edge of town
  rahma: { robe: ROBE.plum, under: ROBE.plum, shoe: ramp('#2a1a18 #55322a #87533c'), hem: 5, flare: 7, trim: C.ochre[3], stoop: 5,
    deco: (u, v) => (v < 0.6 && u < 0.62 - v * 0.6 && Math.floor(v * 26) % 4 === 0 ? ROBE.cream[3] : 0),
    back(B, x, y) { for (let k = 0; k < 60; k++) { const a = 2.5 + hash(k, 1) * 1.5, r = 12 + hash(k, 2) * 16; B.line(x - 7, y + 6, x - 6 + Math.cos(a) * r, y + 4 + Math.sin(a) * r * 0.9, C.green[1 + (k % 4)], 2); } B.ell(x - 9, y + 7, 9, 10, (i, j, u, v) => ((i + j) % 6 === 0 ? ROBE.red[2] : tone(ROBE.cream, 0.6 + u * 0.3 - v * 0.2))); },
    head(B, x, y) { face(B, x + 2, y + 1); B.map(['....ggggg...', '..ggGGGGGg..', '.gGGGGGGGGg.', '.gGGGg......', 'gGGGg.......', 'gGGg........', 'gGGg........', 'gGGGg.......', '.gGGGgg.....', '..gGGGGgg...'], x - 6, y - 14, { g: ROBE.sky[1], G: ROBE.sky[3] }); },
    near: () => [18, 17], far: () => [12, 15], held(B, n) { B.line(n[0], n[1] - 7, n[0] + 4, POY - 1, (i, j, t, k) => C.wood[k ? 2 : 4], 2); } },
  // Aghali, a traveller from far south, veiled in indigo
  aghali: { robe: ROBE.sky, under: ROBE.cream, shoe: ramp('#3a261c #6d4a30 #a67a4c'), hem: 9, flare: 9, trim: ROBE.sky[4], cuff: 13,
    deco: (u, v, i, j) => (v < 0.4 && u > 0.5 && u < 0.85 && ((i + j) % 4 === 0 || (i - j + 90) % 6 === 0) ? GOLD[2] : 0),
    head(B, x, y, fr) { B.map(['....1222.....', '..11222332...', '.1122233332..', '.1222333333..', '.11222222333.', '.12stkuuk....', '.122tuuuv2...', '.1122233333..', '.11222333332.', '..1122223333.', '.11222333332.', '.1122222333..', '..111222.....'], x - 6, y - 13, { 1: hex('#101a44'), 2: hex('#22357a'), 3: hex('#4560b0'), s: SKIN[0], t: SKIN[1], u: SKIN[2], v: SKIN[3], k: hex('#1a1014') }); B.poly([[x - 6, y - 2], [x - 3, y + 3], [x - 13 - fr, y + 17], [x - 16 - fr, y + 12]], (i, j) => hex((i + j) % 5 ? '#22357a' : '#101a44')); },
    near: () => [9, 16], far: () => [12, 14] },
};
// Everyone else on the night line: the same way of standing, their own clothes, hats and work.
const R2 = { brown: ramp('#2a1a1c #4a302a #6f4c3a #977050 #c39a70'), slate: ramp('#1a2030 #303a4c #4f5d6e #7a8a94 #aebcbc'), white: ramp('#70688a #a09ab0 #cfc8cc #ece4d8 #fffaf0'), saffron: ramp('#5a2a14 #8f4a18 #c97a20 #eaa93c #ffdc84'), rose: ramp('#4a1838 #7a2c50 #b04c6a #d87e88 #f4b8a8'), hair: ramp('#1a1216 #33262a'), grey: ramp('#5a5260 #a49ca0') };
const SHOE = ramp('#3a261c #6d4a30 #a67a4c');
const hood = (r, beard) => (B, x, y) => { face(B, x + 1, y, { beard }); B.map(['...1223....', '..122333...', '.12233333..', '.1223..33..', '1223.......', '1223.......', '1223.......', '12233......', '.12333.....', '..1233333..'], x - 7, y - 14, { 1: r[1], 2: r[2], 3: r[3] }); B.poly([[x - 6, y - 12], [x - 1, y - 14], [x - 8, y - 20]], r[2]); };
const scarf = (r, coins) => (B, x, y) => { face(B, x + 1, y); B.map(['....ggggg...', '..ggGGGGGg..', '.gGGGGGGGGg.', '.gGGGg......', 'gGGGg.......', 'gGGg........', 'gGGg........', 'gGGGg.......', '.gGGGgg.....', '..gGGGGgg...'], x - 7, y - 15, { g: r[1], G: r[3] }); if (coins) for (let i = 0; i < 4; i++) B.set(x + 1 + i * 2, y - 11, GOLD[3]); };
const turban = (r, beard) => (B, x, y) => { face(B, x, y, { beard }); for (let k = 0; k < 4; k++) B.ell(x + 1 - (k % 2), y - 12 - k * 2, 7.5 - k * 0.9, 2.4, (i, j, u, v) => tone(r, 0.62 + u * 0.24 - v * 0.24 - (k % 2) * 0.12)); };
// the Jebala straw hat, wool pompoms and all
const straw = (B, x, y) => { scarf(ROBE.cream)(B, x, y); B.poly([[x - 6, y - 12], [x - 3, y - 20], [x + 5, y - 20], [x + 8, y - 12]], (i, j) => tone(R2.saffron, 0.75 + ((i + j) % 3 ? 0 : -0.2))); B.ell(x + 1, y - 11.5, 15, 2.6, (i, j, u, v) => tone(R2.saffron, 0.86 - v * 0.2 + (Math.floor(i) % 2 ? 0.08 : 0))); for (const q of [-12, -5, 3, 10, 14]) B.ell(x + q, y - 11 + Math.abs(q) * 0.12, 2, 2, [ROBE.sky[2], ROBE.red[2]][(q + 12) % 2]); };
const stick = (B, n) => B.line(n[0], n[1] - 22, n[0] + 3, POY - 1, (i, j, t, k) => C.wood[k ? 2 : 4], 2);
const hang = { near: (f) => [8, 17 + f], far: () => [10, 15] }, out = { near: (f) => [17, 9 + f], far: () => [13, 13] };
const stripes = (r, w = 4) => (u, v, i, j) => (Math.floor(j / w) % 3 === 0 ? r[2 + (i % 5 === 0 ? 1 : 0)] : 0);
Object.assign(PEOPLE, {
  // Bilmawen: a young man in goatskins and a horned mask, bells at the belt. A feast-day costume, and it should look like one.
  bilmawen: { robe: R2.brown, under: R2.brown, shoe: SHOE, hem: 12, flare: 9, trim: R2.brown[4], cuff: 11, deco: (u, v, i, j) => { const q = noise(i * 0.55, j * 0.16, 7); return q > 0.62 ? R2.brown[4] : q < 0.3 ? R2.brown[0] : 0; },
    head(B, x, y, f) { face(B, x + 1, y + 1); B.poly([[x - 8, y - 6], [x - 5, y - 17], [x + 5, y - 17], [x + 8, y - 9], [x + 1, y - 9], [x - 3, y - 2]], (i, j) => tone(R2.brown, 0.45 + noise(i * 0.6, j * 0.3) * 0.5)); for (const s of [-1, 1]) for (let t = 0; t < 14; t++) B.ell(x + s * (3 + Math.sin(t * 0.17) * 8), y - 17 - t * 0.8 + (s > 0 ? 1 : 0), 2.4 - t * 0.12, 2.2 - t * 0.12, t % 4 ? R2.white[2] : R2.white[0]); B.rect(x + 1, y - 13, 2, 2, ROBE.red[3]); B.rect(x + 5, y - 13, 2, 2, ROBE.red[3]); },
    near: (f) => (f ? [15, -8] : [17, -2]), far: (f) => [16, f ? 8 : 4], held(B, n, f, fr, x, y) { B.line(n[0], n[1] + 2, n[0] + 4, n[1] - 13, R2.white[2], 3); B.rect(n[0] + 3, n[1] - 16, 4, 4, R2.hair[1]); for (const q of [-7, -2, 3, 8]) { B.ell(x + q, y + 19 + ((q + fr) & 1), 2.2, 2.6, GOLD[2]); B.set(x + q - 1, y + 18, GOLD[3]); } } },
  // Itto holds Taghonja, the ladle dressed as a bride
  itto: { robe: R2.white, under: ROBE.red, shoe: SHOE, hem: 8, flare: 7, trim: ROBE.red[2], deco: stripes(ROBE.red, 3), head: scarf(ROBE.red, 1), near: (f) => [16, 6 - f], far: () => [14, 12],
    held(B, n, f, fr) { const x = n[0] + 1, y = n[1]; B.rect(x, y - 22, 2, 28, C.wood[3]); B.ell(x + 1, y - 25, 5, 5, C.wood[4]); B.ell(x + 2, y - 25, 3, 3, C.wood[2]); B.poly([[x - 1, y - 18], [x + 3, y - 18], [x + 8, y - 2], [x - 6, y - 2]], (i, j) => (j % 4 === 0 ? GOLD[2] : tone(ROBE.sky, 0.6 + (i - x) * 0.05))); B.rect(x - 6, y - 16, 14, 2, C.wood[4]); B.line(x - 4, y - 28, x + 6, y - 28, ROBE.red[3], 2); for (const q of [-3, 1, 5]) B.set(x + q, y - 14, GOLD[3]); } },
  hammou: { robe: R2.brown, under: ROBE.cream, shoe: SHOE, hem: 9, flare: 8, trim: R2.brown[4], stoop: 4, deco: (u, v, i) => (i % 9 === 0 ? R2.brown[1] : 0), head: hood(R2.brown, R2.grey), near: () => [15, 9], far: () => [10, 16], held: stick },
  moha: { robe: ROBE.sky, under: ROBE.cream, shoe: SHOE, hem: 11, flare: 9, trim: GOLD[2], cuff: 12, deco: (u, v, i, j) => (v < 0.3 && u > 0.5 && (i + j) % 5 === 0 ? GOLD[3] : 0), head: turban(R2.saffron, R2.hair), ...hang, held(B, n) { B.line(n[0], n[1], n[0] + 5, n[1] + 12, C.wood[3], 1); B.ell(n[0] + 5, n[1] + 14, 3, 2, C.wood[2]); } },
  zineb: { robe: ROBE.plum, under: ROBE.plum, shoe: SHOE, hem: 5, flare: 8, trim: GOLD[2], deco: (u, v, i, j) => ((i * 3 + j * 5) % 23 === 0 ? GOLD[3] : 0), head: scarf(R2.hair.concat(R2.hair, ROBE.plum), 1), ...out, held(B, n) { B.rect(n[0] - 1, n[1] - 3, 10, 4, C.brass[2]); B.ell(n[0] + 4, n[1] - 6, 3.4, 3.6, C.steel[3]); B.line(n[0] + 7, n[1] - 6, n[0] + 11, n[1] - 9, C.steel[3]); B.rect(n[0] + 3, n[1] - 11, 2, 2, C.steel[4]); } },
  salem: { robe: R2.white, under: R2.white, shoe: SHOE, hem: 12, flare: 7, trim: ROBE.red[2], cuff: 10, deco: (u, v, i, j) => (Math.abs(u - 0.2 - v * 0.7) < 0.07 ? ROBE.red[2] : 0), head: turban(R2.white, R2.hair), near: (f) => [f ? 13 : 16, f ? 9 : 12], far: (f) => [f ? 19 : 17, f ? 6 : 3], held: PEOPLE.maalem.held },
  larbi: { robe: ROBE.sky, under: R2.slate, shoe: ramp('#1a1a28 #303448 #565c70'), hem: 20, flare: 5, trim: R2.white[3], deco: (u, v, i, j) => (j % 6 < 2 ? R2.white[3] : 0), head(B, x, y) { face(B, x, y, { beard: R2.grey }); B.poly([[x - 6, y - 9], [x - 5, y - 16], [x + 5, y - 16], [x + 7, y - 9]], (i, j) => tone(ROBE.red, 0.6 + (i % 2) * 0.12 - (j > y - 12 ? 0.25 : 0))); }, near: () => [15, 8], far: () => [12, 14], held(B, n) { B.line(n[0], n[1] + 6, n[0] + 16, n[1] - 34, C.wood[3], 1); B.line(n[0] + 16, n[1] - 34, n[0] + 20, n[1] + 8, C.steel[3], 1); } },
  tamou: { robe: R2.saffron, under: ROBE.cream, shoe: SHOE, hem: 7, flare: 7, trim: ROBE.green[2], deco: (u, v, i, j) => (v > 0.7 && (i + j) % 6 === 0 ? ROBE.green[2] : 0), head: scarf(ROBE.green), near: (f) => [15, 3 - f * 2], far: () => [9, 16] },
  rachid: { robe: R2.slate, under: R2.brown, shoe: SHOE, hem: 21, flare: 4, trim: R2.slate[4], cuff: 6, head(B, x, y) { face(B, x, y, { beard: R2.hair }); B.poly([[x - 6, y - 8], [x - 6, y - 13], [x, y - 17], [x + 6, y - 14], [x + 6, y - 10]], (i, j) => tone(R2.saffron, 0.4 + (j % 2) * 0.12)); }, near: () => [16, 7], far: () => [10, 15], held(B, n) { B.rect(n[0], n[1] - 1, 8, 4, C.iron[3]); B.rect(n[0] + 7, n[1] - 2, 3, 6, hex('#fff2c8')); } },
  rhimou: { robe: ROBE.red, under: R2.white, shoe: SHOE, hem: 9, flare: 8, trim: R2.white[3], deco: (u, v, i) => (v > 0.35 && Math.floor(i / 3) % 3 === 0 ? R2.white[3] : 0), head: straw, near: () => [16, 10], far: () => [13, 14], held(B, n) { for (let k = 0; k < 3; k++) B.ell(n[0] + 2, n[1] + 1 - k * 3, 10 - k, 2.2, (i, j, u) => tone(R2.saffron, 0.6 + u * 0.3 + (k % 2) * 0.1)); } },
  abdeslam: { robe: ROBE.cream, under: ROBE.cream, shoe: ramp('#6b4a1a #c4932f #f5d778'), hem: 10, flare: 8, trim: R2.brown[2], deco: (u, v, i) => (i % 6 === 0 ? ROBE.cream[1] : 0), stoop: 3, head: hood(ROBE.cream, R2.grey), near: () => [15, 9], far: () => [10, 15], held: stick },
  yamina: { robe: ROBE.green, under: R2.slate, shoe: ramp('#1a1a28 #303448 #565c70'), hem: 16, flare: 5, trim: ROBE.green[4], cuff: 6, head: scarf(R2.rose), near: () => [12, 10], far: () => [15, 9], held(B, n) { B.rect(n[0] - 2, n[1] - 8, 10, 12, ROBE.red[1]); B.rect(n[0] - 1, n[1] - 7, 9, 10, ROBE.red[2]); B.rect(n[0] + 7, n[1] - 7, 1, 10, R2.white[4]); } },
  driss: { robe: R2.saffron, under: R2.brown, shoe: ramp('#201820 #3a2c30 #5a4840'), hem: 22, flare: 4, trim: ROBE.red[1], cuff: 6, deco: (u, v, i, j) => (noise(i * 0.3, j * 0.3, 5) > 0.7 ? ROBE.red[2] : noise(i * 0.3, j * 0.3, 9) > 0.74 ? ROBE.sky[1] : 0), head: turban(ROBE.red, R2.hair), near: (f) => [15, 10 + f], far: () => [13, 7], held(B, n, f) { B.line(f[0] - 2, f[1] - 24, n[0] + 4, POY - 2, C.wood[3], 2); } },
  ghita: { robe: ROBE.green, under: ROBE.green, shoe: SHOE, hem: 4, flare: 8, trim: GOLD[2], stoop: 4, deco: (u, v) => (Math.abs(u - 0.6) < 0.04 ? GOLD[2] : 0), head: scarf(R2.white), near: () => [16, 8], far: () => [12, 14], held(B, n, f, fr) { B.poly([[n[0] - 2, n[1] - 2], [n[0] + 10, n[1] - 2], [n[0] + 7, n[1] + 4], [n[0] + 1, n[1] + 4]], C.brick[2]); B.rect(n[0] + 1, n[1] - 3, 6, 1, hex('#ff9a3c')); for (let k = 0; k < 16; k++) if ((k + fr * 2) % 5) B.set(n[0] + 4 + Math.sin(k * 0.6 + fr * 2) * (1 + k * 0.16), n[1] - 5 - k * 1.5, R2.white[k > 9 ? 1 : 2]); } },
  mehdi: { robe: R2.slate, under: R2.slate, shoe: ramp('#6b4a1a #c4932f #f5d778'), hem: 11, flare: 6, trim: GOLD[2], deco: (u, v, i) => (i % 7 === 0 ? R2.slate[1] : 0), head(B, x, y) { face(B, x, y, { beard: R2.hair }); B.poly([[x - 5, y - 9], [x - 4, y - 18], [x + 5, y - 18], [x + 6, y - 9]], (i) => tone(ROBE.red, 0.42 + (i - x) * 0.05)); B.line(x, y - 18, x - 6, y - 14, R2.hair[1]); B.ell(x + 3, y - 6, 2, 2, GOLD[2]); B.set(x + 3, y - 6, R2.white[4]); }, near: () => [15, 7], far: () => [13, 9], held(B, n) { B.ell(n[0] + 4, n[1] - 3, 4.5, 4.5, (i, j, u, v) => { const q = Math.hypot(u, v); return q > 0.6 ? GOLD[2] : q < 0.3 ? GOLD[0] : GOLD[3]; }); } },
  allal: { robe: R2.brown, under: ROBE.sky, shoe: SHOE, hem: 15, flare: 7, trim: R2.brown[4], cuff: 7, head: turban(R2.white, R2.grey), near: () => [14, 8], far: () => [15, 2], held(B, n, f) { B.line(f[0], f[1] - 26, n[0] - 2, POY - 1, C.wood[3], 2); B.ell(f[0], f[1] - 28, 3, 7, C.wood[4]); } },
  hassan: { robe: ROBE.green, under: ROBE.cream, shoe: SHOE, hem: 16, flare: 5, trim: ROBE.cream[3], cuff: 6, head(B, x, y) { face(B, x, y, { beard: R2.hair }); B.poly([[x - 6, y - 9], [x - 5, y - 15], [x + 5, y - 15], [x + 6, y - 9]], (i, j) => ((i + j) % 3 ? R2.white[3] : R2.white[1])); }, ...out, held(B, n) { B.poly([[n[0] - 4, n[1] - 1], [n[0] + 13, n[1] - 1], [n[0] + 10, n[1] + 6], [n[0] - 1, n[1] + 6]], (i, j) => tone(R2.saffron, 0.45 + ((i + j) % 3) * 0.14)); for (const q of [0, 4, 8]) B.ell(n[0] + q, n[1] - 3, 2.2, 2.8, R2.white[4]); B.ell(n[0] + 5, n[1] - 6, 2.2, 2.8, R2.white[3]); } },
  zahra: { robe: R2.rose, under: R2.rose, shoe: ramp('#2a1a18 #55322a #87533c'), hem: 6, flare: 7, trim: GOLD[2], deco: (u, v) => (Math.abs(u - 0.58) < 0.035 ? GOLD[2] : 0), head(B, x, y) { B.ell(x - 2, y - 7, 7, 8, (i, j) => tone(ramp('#1a1016 #2e1c22 #4c2f30'), 0.5 + Math.sin(i * 0.9) * 0.4)); B.ell(x - 6, y - 1, 4, 5, hex('#2e1c22')); face(B, x + 1, y); B.line(x - 4, y - 11, x + 4, y - 12, hex('#2e1c22'), 2); B.set(x - 3, y - 4, GOLD[3]); }, near: (f) => [16, 1 - f], far: () => [9, 16], held(B, n) { for (let i = 0; i < 4; i++) B.rect(n[0] - 1 + i, n[1] - 5 + Math.abs(i - 1), 1, 4, SKIN[3]); B.line(n[0] - 1, n[1] - 1, n[0] + 2, n[1] - 1, SKIN[1]); } },
});
export const bakeFolk = (ids) => Object.fromEntries(ids.map((k) => [k, [folk(0, PEOPLE[k]), folk(1, PEOPLE[k])]]));

// Lalla Zhor up close: silver, coral, a chin mark, and a look that has seen the street change.
export const portrait = (blink, talk) => {
  const W = 84, H = 88, B = new Buf(W, H), S = ramp('#4a2628 #7a4035 #a5664a #c98b62 #e3b184 #f3cda0'), T = C.teal, cx = 45, cy = 42;
  const SV = C.steel, HAIR = ramp('#2a2028 #4d4048 #7e7074');
  // shawl, dress and the fall of the scarf
  B.poly([[4, 88], [9, 70], [24, 60], [60, 60], [76, 70], [82, 88]], (x, y, u) => tone(T, 0.25 + u * 0.5 + Math.sin(x * 0.32 + y * 0.12) * 0.12, x, y, 0.5));
  B.poly([[14, 66], [16, 30], [24, 12], [40, 5], [56, 8], [66, 20], [66, 40], [70, 62], [58, 70], [28, 72]], (x, y, u) => ((y + Math.round(Math.abs(x - 42) * 0.35)) % 13 < 2 ? C.ochre[4] : tone(C.red, 0.3 + u * 0.42 + Math.sin(x * 0.4 - y * 0.09) * 0.13, x, y, 0.5)));
  B.poly([[34, 54], [57, 54], [60, 72], [46, 80], [32, 72]], (x, y, u) => tone(S, 0.22 + u * 0.4 - (y < 62 ? 0.12 : 0)));
  // hair, face in three-quarter light, broad cheekbones
  B.poly([[26, 40], [28, 24], [44, 18], [60, 24], [63, 40], [58, 52], [28, 54]], (x, y) => tone(HAIR, 0.45 + Math.sin(x * 0.9 + y * 0.2) * 0.35));
  B.poly([[31, 30], [40, 24], [54, 24], [61, 31], [62, 42], [59, 50], [53, 58], [48, 63], [44, 61], [35, 51], [31, 42]], (x, y, u) => { const nx = (x - cx) / 17, ny = (y - cy) / 20; return tone(S, 0.62 + nx * 0.24 - ny * 0.1 - Math.max(0, -nx - 0.45) * 0.55 + Math.exp(-(((x - 56) / 5) ** 2 + ((y - 45) / 4) ** 2)) * 0.14 - Math.exp(-(((x - 37) / 4) ** 2 + ((y - 51) / 5) ** 2)) * 0.16, x, y, 0.35); });
  // brow band of coins
  for (let x = 28; x < 63; x++) { const y = 26 - Math.round(Math.sin(((x - 28) / 35) * 3.14) * 4); B.rect(x, y - 2, 1, 4, x % 6 < 3 ? C.ochre[3] : C.red[1]); if (x % 5 === 0) { B.ell(x + 0.5, y + 4, 1.8, 1.8, SV[3]); B.set(x, y + 3, SV[4]); } }
  // brows, eyes, lids
  const eye = (x, w) => { B.line(x, x < 45 ? 37 : 35, x + 3, 35, HAIR[1]); B.line(x + 3, 35, x + w - 1, x < 45 ? 35 : 37, HAIR[1]); if (!blink) { B.line(x - 1, 41, x, 39, S[0]); B.line(x, 39, x + w - 1, 39, S[0]); } if (blink) { B.line(x, 42, x + w - 1, 42, S[0]); B.line(x + 1, 43, x + w - 2, 43, S[1]); } else { B.rect(x, 40, w, 1, S[0]); B.rect(x, 41, w, 2, hex('#efe2cf')); B.rect(x + (w >> 1), 40, 3, 3, hex('#3a2119')); B.set(x + (w >> 1) + 1, 41, hex('#ffe6b0')); B.rect(x + 1, 43, w - 2, 1, S[1]); } };
  eye(35, 8); eye(50, 8);
  B.line(46, 39, 49, 48, S[3]); B.line(45, 40, 45, 48, S[2]); B.rect(45, 49, 5, 1, S[1]); B.set(44, 48, S[1]); B.set(50, 48, S[4]); B.rect(48, 45, 1, 3, S[5]);
  B.line(40, 51, 39, 54, S[2]);
  if (talk) { B.poly([[42, 54], [47, 53], [53, 54], [50, 58], [45, 58]], hex('#3a1018')); B.rect(45, 54, 5, 1, S[5]); B.line(43, 53, 52, 53, hex('#8e3a38')); B.rect(45, 58, 5, 1, hex('#b5524a')); } else { B.rect(44, 53, 3, 1, hex('#a8433f')); B.rect(48, 53, 3, 1, hex('#a8433f')); B.rect(42, 54, 11, 1, hex('#6e2228')); B.rect(44, 55, 7, 2, hex('#c25a50')); B.rect(46, 55, 3, 1, hex('#e08a74')); B.rect(45, 57, 5, 1, hex('#a8433f')); }
  // indigo marks: chin line and dots, one between the brows
  const I = hex('#2c4660'); B.rect(47, 59, 1, 4, I); B.set(45, 60, I); B.set(49, 60, I); B.rect(46, 32, 1, 3, I); B.set(45, 33, I); B.set(47, 33, I);
  // earring, braid wrapped in thread, coral and silver
  B.ell(30, 55, 5, 6, SV[3]); B.ell(30.5, 55, 3, 4, C.red[1]); for (let i = 0; i < 3; i++) B.rect(27 + i * 3, 61, 1, 4, SV[4]);
  for (let i = 0; i < 11; i++) B.ell(62 - i * 0.3, 48 + i * 3.4, 3, 2.4, i % 3 === 2 ? SV[4] : HAIR[1 + (i % 2)]);
  for (let i = 0; i <= 14; i++) { const t = i / 14, x = 30 + t * 32, y = 68 + Math.sin(t * 3.14) * 9; B.ell(x, y, 2.2, 2.2, (a, b, u, v) => tone(i % 3 === 1 ? ramp('#7a2020 #c2452f #f08a5a') : i % 3 ? C.ochre : SV, 0.65 + u * 0.2 - v * 0.3)); }
  // a silver brooch either side, joined by chain
  for (const x of [18, 71]) { B.poly([[x, 70], [x + 6, 80], [x - 6, 80]], (i, j) => ((i + j) % 3 ? SV[3] : SV[1])); B.ell(x + 0.5, 77, 1.6, 1.6, C.red[3]); B.line(x, 64, x, 72, SV[4]); }
  for (let i = 0; i < 48; i += 2) B.set(20 + i, 80 + Math.sin((i / 48) * 3.14) * 5, SV[4]);
  return B.finish(OUT, COOL, WARM, 0.4).canvas();
};
