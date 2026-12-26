import { Buf, hex, ramp, mix, tone, lerp, clamp, hash, noise } from './pix.js';
import { ik, limb } from './hero.js';
import { zellige } from './world.js';

// Demons with bodies: jointed, heavy, always on their feet. Only their fire flies.
const OUT = hex('#0a0716'), COOL = hex('#8b9df0'), WARM = hex('#ffc67a');
let BONE = ramp('#3a2a30 #6e5548 #a88a68 #dcc294 #f6e8c0'), DARK = hex('#120a14');
let EMBER = hex('#ff7a3c'), HOT = hex('#ffe2a0');
let ASH = ramp('#1a1a26 #333a42 #56635f #84917c #b9bd98');
let CHAR = ramp('#17101a #33202a #573440 #80504c #b07c60');
const HIDE = ramp('#1c0f1c #3d1c2a #6a2d35 #96483f #c67652');
let RAG = ramp('#2a0f1e #571b2c #8a2f35 #b9543f'), INK = ramp('#14142e #23264e #394076 #5c66a0');
let SACK = ramp('#2e2026 #57403a #86664c #b39268');

let FIRE = ['#fff4cc', '#ffb347', '#b8431f', '#a8501c', '#e2762f'], SKIN = {};
const OWN = { ash: ASH, rag: RAG, bone: BONE, char: CHAR, ink: INK, sack: SACK, ember: EMBER, fire: FIRE };
// A place dresses its demons: same bodies and moves, its own hide, horns, cloth and fire.
const wear = (k = {}) => { SKIN = k; ({ ash: ASH, rag: RAG, bone: BONE, char: CHAR, ink: INK, sack: SACK, ember: EMBER, fire: FIRE } = { ...OWN, ...k }); };

// A horn: a bezier that thins to a point, ringed with ridges.
export const horn = (B, a, b, c, w, dim = 0) => {
  for (let i = 0; i <= 46; i++) {
    const t = i / 46, q = 1 - t, x = q * q * a[0] + 2 * q * t * b[0] + t * t * c[0], y = q * q * a[1] + 2 * q * t * b[1] + t * t * c[1], r = Math.max(0.6, w * (1 - t * 0.9));
    B.ell(x, y, r, r, (X, Y, u, v) => tone(BONE, 0.58 + t * 0.2 - dim + u * 0.22 - v * 0.26 - (i % 7 < 2 && t < 0.75 ? 0.22 : 0)));
  }
};
export const claws = (B, x, y, a, l, n = 3, c = BONE[3]) => { for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * 0.42; B.line(x, y, x + Math.cos(q) * l, y + Math.sin(q) * l, (X, Y, t) => (t > 0.55 ? c : BONE[1]), 2); } };
// Goat-jointed leg: thigh, reversed shin, long cannon bone, split hoof.
const leg = (B, hip, ft, r, w, bias, k = 1) => {
  const hock = [ft[0] - 6 * k, ft[1] - 11 * k], [kn] = ik(hip, hock, 13 * k, 12 * k, -1);
  limb(B, hip, kn, w, w * 0.68, r, bias); limb(B, kn, hock, w * 0.66, w * 0.42, r, bias); limb(B, hock, [ft[0], ft[1] - 2], w * 0.42, w * 0.4, r, bias - 0.08);
  B.poly([[ft[0] - 3 * k, ft[1] - 4 * k], [ft[0] + 2 * k, ft[1] - 4 * k], [ft[0] + 6 * k, ft[1]], [ft[0] - 3 * k, ft[1]]], BONE[bias < 0 ? 0 : 1]);
};
const smear = (F, x0, y0, R, [a0, a1], cols) => {
  const dir = Math.sign(a1 - a0), span = Math.abs(a1 - a0);
  for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) {
    const d = Math.hypot(x - x0, y - y0); if (d > R || d < R * 0.45) continue;
    const g = (Math.atan2(y - y0, x - x0) * 180) / Math.PI; let t = null;
    for (const k of [-360, 0, 360]) { const e = ((g + k - a0) * dir) / span; if (e >= 0 && e <= 1) t = e; }
    // three separate talon tracks rather than one blade
    if (t === null || d < R * (1 - 0.42 * t) || Math.floor((R - d) / 4) % 2) continue;
    F.set(x, y, hex(cols[t > 0.78 ? 0 : t > 0.45 ? 1 : 2]));
  }
};
// Side-on heads, facing right. The jaw is a separate piece so it can drop.
const SKULL = ['....ddmmm.........', '..ddmmllllm.......', '.ddmmmllllllm.....', '.dmmmmllllllll....', '.dmKKKKmllmlll....', '.dmKeWeKmmmmllm...', '.dmmKKKmmmmmmll...', '.ddmmmmmdmmmKmml..', '..ddmmmddmmmmmmm..', '..dddmKtKtKtKtK...'];
const JAW = ['..ddmKtKtKtKt.....', '..ddmmmmmmmmm.....', '...ddmmmmmmm......', '.....dddmm........'];
const headSide = (B, F, x, y, r, j) => {
  const pal = { d: r[1], m: r[2], l: r[3], K: DARK, e: EMBER, W: HOT, t: BONE[4] };
  if (j) B.rect(x + 5, y + 9, 9, j + 1, hex('#4a1020'));
  B.map(JAW, x - (j > 2 ? 1 : 0), y + 9 + j, pal); B.map(SKULL, x, y, pal);
  F.rect(x + 4, y + 5, 3, 1, EMBER);
};

export const SW = 156, SH = 120, SOX = 72, SOY = 110;
const S = (o) => ({ h: [-3, -27], c: [7, -43], d: [0, 0], f: [9, 0], b: [-10, 0], n: [19, -17], r: [13, -16], a: 1.2, j: 0, q: 0, sm: null, ...o });
// Ghoul: a starved, stooped body with arms too long for it.
const ghoul = (p) => {
  const B = new Buf(SW, SH), F = new Buf(SW, SH), X = (a) => [a[0] + SOX, a[1] + SOY], h = X(p.h), c = X(p.c), n0 = X(p.n), r0 = X(p.r), f = X(p.f), b = X(p.b);
  const [eF, r] = ik([c[0] + 2, c[1] + 4], r0, 21, 21, 1), [eN, n] = ik([c[0] - 4, c[1] + 5], n0, 21, 21, 1);
  limb(B, [c[0] + 2, c[1] + 4], eF, 7, 5, ASH, -0.26); limb(B, eF, r, 5, 4, ASH, -0.26); claws(B, r[0], r[1], p.a, 9, 3, BONE[2]);
  leg(B, [h[0] + 1, h[1]], b, ASH, 10, -0.24);
  // spine and ribcage: chest barrel, hollow belly
  limb(B, [c[0] - 2, c[1] + 3], h, 17, 9, ASH, 0); B.ell(c[0] - 1, c[1] + 6, 11, 9, (x, y, u, v) => tone(ASH, 0.55 + u * 0.28 - v * 0.2));
  for (let i = 0; i < 4; i++) B.line(c[0] - 4 - i, c[1] + 3 + i * 3.4, c[0] + 7 - i * 1.6, c[1] + 5 + i * 3.4, ASH[1]);
  for (let i = 0; i < 5; i++) { const t = i / 5; B.rect(lerp(c[0] - 9, h[0] - 6, t), lerp(c[1], h[1] - 3, t), 2, 2, ASH[4]); }
  leg(B, [h[0] - 1, h[1]], f, ASH, 11, 0.04);
  // torn garment: a shoulder strap and what is left of the skirt
  B.line(c[0] - 6, c[1] - 1, h[0] + 6, h[1] - 3, (x, y, t, k) => RAG[k ? 1 : 2], 4);
  for (let i = -9; i < 9; i++) { const l = 8 + hash(i, 4) * 15 + (i % 5 === 0 ? 5 : 0); for (let j = -3; j < l; j++) if (noise(i * 0.4, j * 0.22, 3) > 0.24 || j < 3) B.set(h[0] + i - (j / l) * p.q, h[1] + j, tone(RAG, 0.4 + i * 0.035 + Math.sin(i * 1.3) * 0.18 - j * 0.012)); }
  const hx = c[0] + p.d[0] - 1, hy = c[1] + p.d[1] - 13;
  if (SKIN.far) SKIN.far(B, hx, hy, p); else horn(B, [hx + 7, hy + 2], [hx - 5, hy - 12], [hx + 8, hy - 21], 2.6, 0.24);
  limb(B, [c[0] - 1, c[1] + 2], [hx + 5, hy + 9], 9, 7, ASH, -0.1);
  headSide(B, F, hx, hy, ASH, p.j); B.poly([[hx + 1, hy + 4], [hx - 8, hy], [hx - 1, hy + 9]], ASH[2]);
  if (SKIN.near) SKIN.near(B, hx, hy, p); else horn(B, [hx + 4, hy + 2], [hx - 12, hy - 10], [hx - 1, hy - 24], 3.3);
  SKIN.back?.(B, F, { c, h, hx, hy }, p);
  limb(B, [c[0] - 4, c[1] + 5], eN, 9, 6, ASH, 0.06); limb(B, eN, n, 6, 5, ASH, 0.1); B.ell(c[0] - 4, c[1] + 4, 5, 5, (x, y, u, v) => tone(ASH, 0.6 + u * 0.2 - v * 0.3));
  B.line(lerp(eN[0], n[0], 0.4), lerp(eN[1], n[1], 0.4), lerp(eN[0], n[0], 0.7), lerp(eN[1], n[1], 0.7), SACK[3], 5); claws(B, n[0], n[1], p.a, 13, 4);
  SKIN.front?.(B, F, { c, h, hx, hy, n, r }, p);
  if (p.sm) smear(F, c[0], c[1] + 8, 54, p.sm, SKIN.smear || ['#fff0c8', '#e8703c', '#5e1f35']);
  return { body: B.finish(OUT, COOL, WARM, 0.45), fx: F };
};
const GHOUL = {
  heap: [S({ h: [-5, -13], c: [4, -21], d: [1, 5], f: [8, 0], b: [-10, 0], n: [15, -3], r: [11, -3], a: 0.3, q: 2 })],
  idle: [0, 1, 1, 0].map((k) => S({ c: [7, -43 + k], d: [0, k], n: [19, -17 + k], j: k })),
  walk: [0, 1, 2, 3, 4, 5].map((i) => { const c = Math.cos((i / 6) * 6.283), s = Math.sin((i / 6) * 6.283); return S({ h: [-3, -27 + Math.abs(s)], c: [9, -42 + Math.abs(s) * 2], d: [1, Math.abs(c)], f: [c * 13, Math.min(0, -s * 7)], b: [-c * 13, Math.min(0, s * 7)], n: [15 - c * 9, -17], r: [14 + c * 9, -17], q: 3 + c * 2 }); }),
  // overhead: both arms hauled back, then thrown down with the whole body
  wind: [S({ h: [-6, -25], c: [1, -43], d: [-1, 0], n: [-10, -58], r: [2, -60], a: -2, j: 1 }), S({ h: [-8, -23], c: [-4, -42], d: [-2, 0], n: [-18, -68], r: [-7, -72], a: -2.2, j: 3, f: [8, 0], b: [-15, 0] }), S({ h: [-9, -22], c: [-6, -42], d: [-2, -1], n: [-20, -71], r: [-9, -75], a: -2.3, j: 6, f: [8, 0], b: [-16, 0], q: -2 })],
  strike: [S({ h: [7, -21], c: [21, -33], d: [2, 2], f: [23, 0], b: [-13, 0], n: [48, -19], r: [45, -24], a: 0.5, j: 6, q: 8, sm: [-125, 25] }), S({ h: [7, -19], c: [21, -29], d: [2, 4], f: [23, 0], b: [-13, 0], n: [42, -4], r: [38, -4], a: 0.9, j: 4, q: 4 }), S({ h: [3, -23], c: [14, -36], d: [1, 2], f: [18, 0], b: [-11, 0], n: [27, -9], r: [22, -9], j: 1 })],
  // backhand: coiled low, then ripped upward
  wind2: [S({ h: [-5, -20], c: [4, -34], d: [1, 2], f: [12, 0], b: [-14, 0], n: [-20, -12], r: [14, -15], a: 2.6, j: 3, q: -3 })],
  strike2: [S({ h: [7, -26], c: [18, -44], d: [1, -2], f: [22, 0], b: [-12, 0], n: [43, -66], r: [2, -27], a: -0.9, j: 6, q: 9, sm: [80, -65] }), S({ h: [6, -26], c: [15, -45], d: [0, -2], f: [21, 0], b: [-12, 0], n: [28, -78], r: [3, -26], a: -1.4, j: 4, q: 5 }), S({ h: [2, -25], c: [11, -41], f: [16, 0], b: [-11, 0], n: [24, -30], j: 1 })],
  hurt: [S({ h: [-4, -25], c: [-8, -41], d: [-4, 1], n: [10, -50], r: [4, -52], a: -1, j: 6, q: -4 }), S({ h: [-5, -19], c: [1, -32], d: [1, 5], n: [11, -6], r: [7, -7], j: 2 })],
};

// Ember-caller: tall, veiled in torn cloth, a second mouth where the eyes should be.
const caller = (p) => {
  const B = new Buf(SW, SH), F = new Buf(SW, SH), X = (a) => [a[0] + SOX, a[1] + SOY], h = X(p.h), c = X(p.c), f = X(p.f), b = X(p.b);
  const [eF, r] = ik([c[0] + 3, c[1] + 4], X(p.r), 18, 19, 1), [eN, n] = ik([c[0] - 4, c[1] + 4], X(p.n), 18, 19, 1);
  limb(B, [c[0] + 3, c[1] + 4], eF, 5, 4, CHAR, -0.2); limb(B, eF, r, 4, 3, CHAR, -0.2); claws(B, r[0], r[1], p.a, 7, 3, BONE[2]);
  leg(B, [h[0] + 1, h[1]], b, CHAR, 7, -0.22); leg(B, [h[0], h[1]], f, CHAR, 8, 0);
  // robe: shoulders to shins, shredded at the hem
  const top = c[1] - 2, bot = SOY - 7;
  for (let y = Math.floor(top); y < bot; y++) { const v = (y - top) / (bot - top), cx = v < 0.5 ? lerp(c[0], h[0], v * 2) : h[0] - (v - 0.5) * p.q * 2, w = 6 + Math.sin(Math.min(1, v * 4) * 1.57) * 3 + v * 5; for (let x = Math.floor(cx - w); x < cx + w; x++) { const u = (x - cx) / w; if (v > 0.55 && noise(x * 0.42 + p.q * 0.1, y * 0.05, 6) < (v - 0.5) * 1.05) continue; const fold = Math.sin(u * 7 + v * 2) * 0.16 * v; B.set(x, y, Math.floor(v * 17) % 8 === 6 ? tone(SACK, 0.62 + u * 0.3) : tone(INK, 0.45 + u * 0.32 + fold - v * 0.08, x, y, 0.5)); } }
  for (let i = 0; i < 5; i++) B.line(c[0] - 1, c[1] + 6 + i * 4, c[0] + 7 - i * 0.5, c[1] + 5 + i * 4, i % 2 ? CHAR[3] : DARK);
  const hx = c[0] + p.d[0] + 4, hy = c[1] + p.d[1] - 14;
  limb(B, [c[0], c[1] + 2], [hx - 1, hy + 4], 6, 5, CHAR, -0.05);
  // curled ram horn behind, long blank face, ember slits, stitched mouth that tears open
  horn(B, [hx + 1, hy - 7], [hx + 4, hy - 17], [hx + 14, hy - 15], 2.4, 0.22);
  B.poly([[hx - 5, hy - 8], [hx + 4, hy - 9], [hx + 7, hy - 2], [hx + 5, hy + 9 + p.j], [hx + 1, hy + 11 + p.j], [hx - 4, hy + 4]], (x, y, u) => tone(CHAR, 0.4 + u * 0.5 - (y - hy) * 0.012));
  for (const [a, bb] of [[0, -4], [1, -1], [2, 2]]) { B.rect(hx + a, hy + bb, 5 - a, 1, DARK); B.set(hx + a + 2, hy + bb, HOT); B.set(hx + a + 1, hy + bb, EMBER); F.set(hx + a + 2, hy + bb, EMBER); }
  B.rect(hx + 1, hy + 6, 4, 1 + p.j, DARK); if (p.j) F.rect(hx + 2, hy + 6, 2, p.j, hex('#a8401c')); else for (let i = 0; i < 3; i++) B.set(hx + 1 + i * 2, hy + 5, BONE[3]);
  const sp = (t) => { const g = -0.6 - t * 5.2, q = 9.5 * (1 - t * 0.62); return [hx - 6 + Math.cos(g) * q, hy - 3 + Math.sin(g) * q]; };
  for (let i = 0; i <= 40; i++) { const t = i / 40, [x, y] = sp(t), w = 3.2 * (1 - t * 0.7); B.ell(x, y, w, w, (_, __, u, v) => tone(BONE, 0.62 + u * 0.2 - v * 0.28 - (i % 6 < 2 ? 0.2 : 0))); }
  // hood rag and near arm
  B.poly([[hx - 5, hy + 1], [hx - 2, hy + 9], [c[0] + 4, c[1] + 4], [c[0] - 9, c[1] + 7], [c[0] - 9 - p.q, c[1] + 15]], (x, y) => tone(RAG, 0.35 + ((x + y) % 5 === 0 ? 0.3 : 0.12)));
  limb(B, [c[0] - 4, c[1] + 4], eN, 8, 9, INK, 0.12); limb(B, eN, n, 4, 4, CHAR, 0.15); claws(B, n[0], n[1], p.a, 9, 4);
  SKIN.robe?.(B, F, { c, h, hx, hy }, p);
  if (p.fire) { const R = p.fire, fy = Math.min(n[1], r[1]) - R - 1, fx = (n[0] + r[0]) / 2; const col = (x, y, u, v) => { const d = Math.hypot(u, v) + (noise(x * 0.5, y * 0.5, R) - 0.5) * 0.4; return hex(FIRE[d < 0.35 ? 0 : d < 0.7 ? 1 : 2]); }; B.ell(fx, fy, R, R * 1.2, col); F.ell(fx, fy, R * 0.8, R, hex(FIRE[3])); for (let i = 0; i < 3; i++) B.line(fx - 3 + i * 3, fy - R, fx - 4 + i * 3 + p.fk, fy - R - 4 - ((i + p.fk + 3) % 3) * 2, hex(FIRE[4]), 2); }
  return { body: B.finish(OUT, COOL, WARM, 0.45), fx: F };
};
const K = (o) => S({ h: [-1, -30], c: [2, -52], f: [6, 0], b: [-6, 0], n: [11, -31], r: [13, -34], a: 1.2, fk: 0, fire: 0, ...o });
const CALLER = {
  idle: [0, 1, 1, 0].map((k, i) => K({ c: [2, -52 + k], d: [0, k], fire: 3, fk: (i % 3) - 1, a: -0.6, n: [11, -31 + k] })),
  walk: [0, 1, 2, 3].map((i) => { const c = Math.cos((i / 4) * 6.283), s = Math.sin((i / 4) * 6.283); return K({ f: [c * 8, Math.min(0, -s * 5)], b: [-c * 8, Math.min(0, s * 5)], c: [3, -51 + Math.abs(s)], q: 3, fire: 3, fk: (i % 3) - 1, a: -0.6 }); }),
  // both arms rise and the fire swells between them
  wind: [K({ c: [0, -53], n: [5, -76], r: [10, -78], fire: 5, a: -1.5, j: 1 }), K({ c: [-1, -54], n: [3, -80], r: [9, -82], fire: 7, a: -1.5, j: 3, fk: 1 }), K({ c: [-2, -54], d: [-1, -1], n: [2, -80], r: [9, -82], fire: 9, a: -1.5, j: 5, fk: -1 })],
  cast: [K({ h: [3, -27], c: [11, -46], d: [2, 1], f: [16, 0], b: [-11, 0], n: [34, -46], r: [33, -40], a: 0, j: 5, q: 7 }), K({ h: [2, -28], c: [8, -48], f: [14, 0], b: [-9, 0], n: [26, -38], r: [24, -34], a: 0.5, j: 1, q: 3 })],
  hurt: [K({ h: [-3, -29], c: [-9, -49], d: [-4, 2], n: [3, -60], r: [8, -58], a: -1.2, j: 5, q: -4 }), K({ h: [-3, -22], c: [1, -39], d: [2, 5], n: [11, -9], r: [14, -11], j: 1 })],
};

export const BW = 216, BH = 200, BOX = 108, BOY = 188;
export const SHOULDER = [37, -103];
// The Doorkeeper: the thing behind the wall, still wearing the arch it tore loose.
const keeper = (step, o) => {
  const B = new Buf(BW, BH), F = new Buf(BW, BH), cx = BOX, dy = o.y || 0, hipY = BOY - 54 + dy, chY = BOY - 100 + dy;
  // horseshoe arch across the back, half its stones gone
  const ay = chY - 14;
  for (let y = ay - 58; y < ay + 34; y++) for (let x = cx - 60; x < cx + 60; x++) {
    const d = Math.hypot(x + 0.5 - cx, y - ay), an = Math.atan2(y - ay, x + 0.5 - cx), v = Math.floor((an + 4) * 5.6);
    if (d < 41 || d > 57 - hash(v, 3) * 6 || y > ay + 30 || (hash(v, 7) < 0.16 + o.rage * 0.14 && d > 45)) continue;
    const seam = ((an + 4) * 5.6) % 1 < 0.1; B.set(x, y, seam || d < 42.5 ? BONE[0] : d < 50 ? zellige(x, y, 9, v % 2) : tone(ramp('#43344a #6d5661 #9a7f77 #c6a98f'), 0.62 + (x - cx) * 0.004 - (y - ay) * 0.004 + (noise(x * 0.3, y * 0.3, 4) - 0.5) * 0.3));
  }
  const ph = [[0, 0], [6, -5], [0, 0], [-6, 0]][step], ph2 = [[0, 0], [-6, 0], [0, 0], [6, -5]][step];
  for (const [s, q] of [[-1, ph], [1, ph2]]) {
    const hip = [cx + s * 15, hipY], ft = [cx + s * 34 + q[0], BOY + q[1]], kn = [cx + s * (38 + dy * 0.5) + q[0] * 0.6, hipY + 19 + q[1] * 0.5 + dy * 0.2], hk = [ft[0] - s * 8, ft[1] - 17];
    limb(B, hip, kn, 26, 18, HIDE, s * 0.07 - 0.08); limb(B, kn, hk, 17, 11, HIDE, s * 0.07 - 0.1); limb(B, hk, [ft[0], ft[1] - 4], 11, 12, HIDE, -0.16);
    B.poly([[ft[0] - 9, ft[1]], [ft[0] - 6, ft[1] - 9], [ft[0] + 6, ft[1] - 9], [ft[0] + 9, ft[1]]], (x, y, u) => (Math.abs(u - 0.5) < 0.07 ? DARK : tone(BONE, 0.2 + u * 0.25)));
  }
  // torso: a wedge of muscle, starved belly, ribs split round a keyhole of light
  B.poly([[cx - 43, chY - 9], [cx - 20, chY - 18], [cx + 20, chY - 18], [cx + 43, chY - 9], [cx + 37, chY + 16], [cx + 18, hipY - 4], [cx + 22, hipY + 9], [cx - 22, hipY + 9], [cx - 18, hipY - 4], [cx - 37, chY + 16]], (x, y, u) => tone(HIDE, 0.5 + (u - 0.5) * 0.42 - Math.abs(u - 0.5) * 0.35 - (y - chY) * 0.004 + (noise(x * 0.16, y * 0.16, 15) - 0.5) * 0.26, x, y, 0.5));
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y = chY + 3 + i * 7; B.line(cx + s * 11, y, cx + s * (31 - i * 2.6), y - 5 + i, HIDE[0], 2); B.line(cx + s * 11, y - 1, cx + s * (31 - i * 2.6), y - 6 + i, HIDE[4]); }
  const kw = o.rage ? 7.5 : o.open ? 9 : 4.5, ky = chY + 8;
  for (let y = ky - 12; y < ky + 30; y++) for (let x = cx - 16; x < cx + 16; x++) {
    const dx = Math.abs(x + 0.5 - cx), key = (g) => Math.hypot(dx, y - ky) < kw + g || (y > ky && y < ky + 19 + g && dx < kw * 0.34 + g + (y - ky) * 0.16);
    if (key(0)) { const core = Math.hypot(dx, y - ky) < kw * 0.6; B.set(x, y, hex(core ? '#fff6d8' : o.rage ? '#ff6a45' : '#ffb347')); F.set(x, y, hex(core ? '#b98a4a' : o.rage ? '#9a2c22' : '#8a4c16')); } else if (key(2.5)) B.set(x, y, DARK);
  }
  // what is left of a striped robe, belted with chain
  for (let i = -23; i < 23; i++) { const l = 20 + hash(i >> 1, 8) * 26 + (Math.abs(i) < 9 ? 9 : 0); for (let j = 0; j < l && hipY + j < BOY - 7; j++) if (j < 8 || noise(i * 0.24, j * 0.13, 17) > 0.27) B.set(cx + i + Math.round(Math.sin(j * 0.12 + step) * j * 0.05), hipY + 3 + j, tone(Math.floor((i + 30) / 5) % 3 === 0 ? SACK : RAG, 0.5 + i * 0.009 + Math.sin(i * 0.8) * 0.16 - j * 0.006)); }
  for (let i = -24; i < 24; i++) B.rect(cx + i, hipY + 1 + Math.round(Math.cos(i / 15) * 3), 1, 3, i % 5 === 0 ? DARK : i % 5 < 3 ? BONE[3] : hex('#a8671f'));
  B.poly([[cx - 40, chY - 11], [cx - 16, chY - 18], [cx - 6, chY + 1], [cx - 22, chY + 24], [cx - 26, chY + 14], [cx - 33, chY + 22], [cx - 36, chY + 7]], (x, y) => ((x + y) % 9 < 2 ? RAG[0] : tone(RAG, 0.55 - (y - chY) * 0.012)));
  // head: sunk between the shoulders, too wide at the mouth
  const hx = cx + (o.hx || 0), hy = chY - 23 + (o.hd || 0), j = o.jaw || 0;
  for (const s of [-1, 1]) { horn(B, [hx + s * 10, hy - 8], [hx + s * 42, hy - 6], [hx + s * 35, hy - 44], 6, s < 0 ? 0.1 : 0); horn(B, [hx + s * 6, hy - 12], [hx + s * 14, hy - 22], [hx + s * 9, hy - 30], 2.6, 0.12); }
  B.ell(hx, hy + 1, 16, 15, (x, y, u, v) => tone(HIDE, 0.58 + u * 0.22 - v * 0.22 + (noise(x * 0.3, y * 0.3, 5) - 0.5) * 0.2));
  B.poly([[hx - 15, hy + 6], [hx + 15, hy + 6], [hx + 12, hy + 16 + j], [hx + 5, hy + 20 + j], [hx - 5, hy + 20 + j], [hx - 12, hy + 16 + j]], (x, y, u) => tone(HIDE, 0.36 + u * 0.36 - Math.abs(u - 0.5) * 0.2));
  for (const s of [-1, 1]) {
    B.poly([[hx + s * 3, hy], [hx + s * 13, hy - 6], [hx + s * 14, hy - 1], [hx + s * 6, hy + 4]], DARK); B.line(hx + s * 3, hy - 3, hx + s * 14, hy - 9, HIDE[4], 2);
    if (!o.open) { B.rect(hx + s * 8 - 2, hy - 2, 4, 2, EMBER); B.rect(hx + s * 8 - 1, hy - 2, 2, 2, HOT); F.rect(hx + s * 8 - 2, hy - 2, 4, 2, EMBER); }
    B.rect(hx + s * 2 - 1, hy + 5, 2, 3, DARK);
  }
  B.rect(hx - 12, hy + 10, 25, 5 + j, hex(j > 3 ? '#5a1420' : '#1c0a14')); if (j > 3) F.rect(hx - 7, hy + 13, 15, j, hex('#5e1c10'));
  for (let i = -12; i <= 12; i += 3) { const l = 2 + (hash(i, 3) * 3 | 0) + (Math.abs(i) === 9 ? 3 : 0); B.rect(hx + i, hy + 10, 2, l, BONE[4]); B.rect(hx + i + 1, hy + 15 + j - Math.max(2, l - 1), 1, Math.max(2, l - 1), BONE[3]); }
  if (o.rage) for (const [x0, y0, sd] of [[-34, -6, 1], [29, 0, 2], [-20, 26, 3], [17, 30, 4]]) { let x = cx + x0, y = chY + y0; for (let i = 0; i < 20; i++) { x += Math.round((hash(i, sd) - 0.5) * 3); y++; if (B.get(x, y)) { B.set(x, y, EMBER); F.set(x, y, hex('#a8401c')); } } }
  return { body: B.finish(OUT, COOL, WARM, 0.4), fx: F };
};

export const GW = 76, GH = 68, GOX = 38, GOY = 34;
// Hands seen as hands: open to slam, closed on a brass knocker, hooked to rake the ground.
const hand = (kind, hot) => {
  const B = new Buf(GW, GH), F = new Buf(GW, GH), c = GOX, m = GOY;
  const blk = (x, y, rx, ry, b = 0) => B.ell(x, y, rx, ry, (X, Y, u, v) => tone(HIDE, 0.56 + b + u * 0.18 - v * 0.3 + (noise(X * 0.3, Y * 0.3, 12) - 0.5) * 0.24, X, Y, 0.4));
  const nail = (x, y, a, l) => { for (let i = 0; i < l; i++) B.ell(x + Math.cos(a) * i, y + Math.sin(a) * i, 2.6 * (1 - i / l) + 0.6, 2.6 * (1 - i / l) + 0.6, tone(BONE, 0.45 + i / l / 2)); };
  if (kind === 'palm') { blk(c, m - 2, 17, 11); for (let i = 0; i < 4; i++) { const x = c - 18 + i * 12; limb(B, [c - 11 + i * 7.5, m + 2], [x, m + 12], 9, 7, HIDE, i * 0.04 - 0.04); nail(x, m + 13, 1.57 + (1.5 - i) * 0.12, 9); } limb(B, [c + 14, m - 2], [c + 25, m + 7], 9, 6, HIDE, 0.05); nail(c + 25, m + 8, 1.1, 8); }
  if (kind === 'fist') { blk(c + 2, m, 16, 15); for (let i = 0; i < 4; i++) { blk(c - 12 + (i % 3 ? -2 : 0), m - 11 + i * 7.6, 8, 5, 0.06 - i * 0.05); B.ell(c - 17 + (i % 3 ? -2 : 0), m - 12 + i * 7.6, 2, 2, HIDE[4]); } for (let q = 0; q < 6.28; q += 0.04) B.rect(c - 13 + Math.cos(q) * 13, m + 6 + Math.sin(q) * 15, 3, 3, hex(Math.sin(q) < -0.3 ? '#ffe08a' : Math.cos(q) > 0 ? '#5c3417' : '#c98a34')); blk(c - 5, m - 1, 8, 8, 0.1); }
  if (kind === 'blade') { blk(c + 8, m - 2, 15, 11); for (let i = 0; i < 4; i++) { const y = m - 9 + i * 6; limb(B, [c - 2, y], [c - 16, y + 3], 7, 5, HIDE, 0.08 - i * 0.06); nail(c - 17, y + 3, 2.7 - i * 0.05, 13); } }
  if (hot) for (let i = 0; i < GW * GH; i++) if (B.d[i]) { const x = i % GW, y = (i / GW) | 0; if (noise(x * 0.22, y * 0.22, 40) > 0.66) { B.d[i] = hex(hot === 1 ? '#ffd58a' : '#ff7a55'); F.d[i] = hex(hot === 1 ? '#7a4a18' : '#6e2030'); } }
  return { body: B.finish(OUT, COOL, WARM, 0.4), fx: F };
};
// The arms are drawn live, since the hands go where the fight sends them.
export const AW = 380, AH = 230, AOX = 190, AOY = 218;
export const drawArms = (hands, bx, G, dy) => {
  const B = new Buf(AW, AH);
  for (const h of hands) {
    const s = h.n ? 1 : -1, a = [AOX + s * SHOULDER[0], AOY + SHOULDER[1] + dy], t = [AOX + h.x - bx, AOY + h.y - G], d = Math.hypot(t[0] - a[0], t[1] - a[1]), l = Math.max(44, d * 0.54);
    const [e] = ik(a, t, l, l, (t[0] - a[0]) * s < -20 ? s : -s);
    limb(B, a, e, 25, 17, HIDE, s * 0.05); limb(B, e, t, 18, 14, HIDE, s * 0.05 + 0.03);
    B.ell(e[0], e[1], 9, 9, (x, y, u, v) => tone(HIDE, 0.6 + u * 0.2 - v * 0.3)); B.ell(a[0], a[1], 15, 14, (x, y, u, v) => tone(HIDE, 0.58 + u * 0.2 - v * 0.32 + (noise(x * 0.25, y * 0.25, 3) - 0.5) * 0.2));
    // iron cuff and a trailing rag on the forearm
    const q = [lerp(e[0], t[0], 0.66), lerp(e[1], t[1], 0.66)], q2 = [lerp(e[0], t[0], 0.8), lerp(e[1], t[1], 0.8)]; limb(B, q, q2, 19, 18, ramp('#1d1a28 #35303f #585160 #8a8494'), 0.05);
    for (let i = -6; i < 6; i++) for (let j = 0; j < 10 + hash(i, h.n) * 14; j++) if (noise(i * 0.5, j * 0.2, 4) > 0.3) B.set(lerp(a[0], e[0], 0.55) + i, lerp(a[1], e[1], 0.55) + 4 + j, tone(RAG, 0.5 + i * 0.04 - j * 0.015));
  }
  return B.finish(OUT, COOL, WARM, 0.4);
};
export const fireWave = (fr, cols = ['#fff0c8', '#ff7a45', '#7a1f38']) => {
  const F = new Buf(52, 38);
  for (let y = 0; y < 38; y++) for (let x = 0; x < 52; x++) { const h = (x < 40 ? (x / 40) ** 1.6 : 1 - ((x - 40) / 12) ** 2) * 30 + noise(x * 0.3 + fr * 2, 1, 4) * 5 - 2, v = (37 - y) / (h + 1); if (v < 1 && noise(x * 0.2 - fr, y * 0.2 + fr * 3, 6) > v * 0.45) F.set(x, y, hex(cols[v < 0.4 && x > 26 ? 0 : v < 0.72 ? 1 : 2])); }
  return F.canvas();
};

const cv = (f) => ({ img: f.body.canvas(), fx: f.fx.canvas() }), set = (A, f) => Object.fromEntries(Object.keys(A).map((k) => [k, A[k].map((p) => cv(f(p)))]));
// The Old Medina ghoul comes from its own sheet: assets/ghoul-medina.png, cut by tools/cut-ghoul.py.
let ghoulSheet;
export const loadGhoul = async () => { ghoulSheet = new Image(); ghoulSheet.src = 'assets/ghoul-medina.png'; await ghoulSheet.decode(); };
export const medinaGhoul = () => {
  const cell = (i, r) => { const c = document.createElement('canvas'); c.width = SW; c.height = SH; c.getContext('2d').drawImage(ghoulSheet, (i % 4) * 96, ((i >> 2) + r) * 90, 96, 90, SOX - 48, SOY - 84, 96, 90); return c; };
  const at = Object.fromEntries([...Array(16).keys()].map((i) => [i, { img: cell(i, 0), fx: cell(i, 4) }]));
  return Object.fromEntries(Object.entries({ idle: [0, 1, 2, 3], walk: [4, 5, 6, 7], wind: [11, 8, 8], strike: [9, 10, 11], wind2: [8], strike2: [10, 10, 11], hurt: [12, 13], heap: [15] }).map(([k, v]) => [k, v.map((i) => at[i])]));
};
export const bakeFoes = (skin) => { wear(skin); const a = { ghoul: set(GHOUL, ghoul), caller: set(CALLER, caller) }; wear(); return a; };
export const bakeKeeper = () => ({
  keeper: { calm: [0, 1, 2, 3].map((i) => cv(keeper(i, { rage: 0 }))), roar: [cv(keeper(0, { rage: 0, jaw: 9 }))], rage: [0, 1, 2, 3].map((i) => cv(keeper(i, { rage: 1, jaw: 3 }))), howl: [cv(keeper(0, { rage: 1, jaw: 11 }))], daze: [0, 1].map((i) => cv(keeper(0, { rage: 0, open: 1, y: 17 + i, hd: 7, jaw: 5 }))) },
  hand: Object.fromEntries(['palm', 'fist', 'blade'].map((k) => [k, [0, 1, 2].map((h) => cv(hand(k, h)))])), wave: [0, 1, 2].map((i) => fireWave(i)),
});
