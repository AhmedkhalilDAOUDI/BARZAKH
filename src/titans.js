// The six legends the faqih meets outside Casablanca, one drawn body each.
import { Buf, hex, ramp, mix, tone, lerp, hash, noise } from './pix.js';
import { ik, limb } from './hero.js';
import { horn, claws, fireWave } from './demons.js';

const OUT = hex('#0a0716'), DARK = hex('#120a14');
const TW = 260, TH = 210, OX = 130, OY = 200;
const cv = (B, F, cool, warm) => ({ img: B.finish(OUT, hex(cool), hex(warm), 0.42).canvas(), fx: F.canvas() });
const rag = (B, x, y, n, len, r, sd, q = 0, k = 1) => { for (let i = -n; i < n; i++) { const l = len * (0.45 + hash(i, sd) * 0.7); for (let j = -2; j < l; j++) if (noise(i * 0.35, j * 0.18, sd) > 0.26 || j < 4) B.set(x + i * k - (j / l) * q, y + j, tone(r, 0.42 + (i / n) * 0.2 + Math.sin(i * 0.9) * 0.18 - (j / l) * 0.18)); } };
const drop = (c, f) => { const b = new Buf(34, 34); f(b); return b.finish(OUT, hex(c[0]), hex(c[1]), 0.4).canvas(); };

// ---- Baghlat laqbur, the Mule of the Graves: a widow who broke her mourning, made to run in chains until dawn ----
const HIDE = ramp('#151024 #2a2040 #463660 #6e5882 #a48cae'), VEIL = ramp('#6a6490 #9c94bc #cfc6dc #fff6f4'), IRON = ramp('#1d1a28 #3c3a52 #6c6c8c #b4b8d0');
const mule = (p) => {
  const B = new Buf(TW, TH), F = new Buf(TW, TH), X = (a) => [a[0] + OX, a[1] + OY], hp = X(p.h), ch = X(p.c), hd = X(p.d);
  const leg = (root, ft, back, dim) => { const f = X(ft), k = back ? [f[0] - 7, f[1] - 24] : [f[0] - 1, f[1] - 21], [m] = ik(root, k, 22, 20, back ? 1 : -1); limb(B, root, m, 17, 10, HIDE, dim); limb(B, m, k, 10, 7, HIDE, dim); limb(B, k, [f[0], f[1] - 5], 6.5, 6, HIDE, dim - 0.04); B.poly([[f[0] - 5, f[1] - 7], [f[0] + 5, f[1] - 7], [f[0] + 8, f[1]], [f[0] - 6, f[1]]], IRON[dim < -0.1 ? 1 : 2]); B.rect(f[0] - 6, f[1] - 1, 14, 1, hex('#ff9a4c')); F.rect(f[0] - 6, f[1] - 2, 14, 2, hex('#8a3c14')); for (let i = 0; i < 3; i++) B.rect(k[0] - 5 + i * 4, k[1] + 5 + (i % 2), 3, 3, IRON[3 - (i % 2)]); };
  leg([hp[0] + 3, hp[1] + 4], p.b2, 1, -0.2); leg([ch[0] - 2, ch[1] + 8], p.f2, 0, -0.2);
  // tail and barrel, ribs showing
  for (let k = 0; k < 7; k++) B.line(hp[0] - 12, hp[1] - 6 + k, hp[0] - 30 - (p.q || 0) * 1.4 - hash(k, 4) * 8, hp[1] + 20 + k * 4 - (p.q || 0), (i, j, t) => VEIL[t > 0.6 ? 2 : 1], 2);
  limb(B, hp, ch, 31, 34, HIDE, 0); B.ell(hp[0] - 2, hp[1] + 1, 17, 17, (x, y, u, v) => tone(HIDE, 0.52 + u * 0.16 - v * 0.26)); B.ell(ch[0] + 2, ch[1] + 1, 18, 19, (x, y, u, v) => tone(HIDE, 0.54 + u * 0.2 - v * 0.26));
  for (let i = 0; i < 6; i++) { const t = 0.26 + i * 0.1, x = lerp(hp[0], ch[0], t), y = lerp(hp[1], ch[1], t); B.line(x + 3, y - 10, x - 1, y + 13, HIDE[0], 2); B.line(x + 5, y - 10, x + 1, y + 13, HIDE[3]); }
  leg([hp[0] - 4, hp[1] + 6], p.b1, 1, 0.05); leg([ch[0] + 4, ch[1] + 9], p.f1, 0, 0.05);
  // neck, long skull, ears laid back
  limb(B, [ch[0] + 2, ch[1] - 6], [hd[0] - 6, hd[1] + 2], 24, 13, HIDE, 0.05);
  const a = p.a ?? 0.7, ax = Math.cos(a), ay = Math.sin(a), at = (u, v) => [hd[0] + ax * u - ay * v, hd[1] + ay * u + ax * v];
  B.poly([at(-9, -9), at(6, -9), at(30, -5), at(35, 0), at(33, 5), at(8, 7), at(-8, 8)], (x, y, u) => tone(HIDE, 0.5 + u * 0.36)); B.poly([at(2, 7), at(12, 7 + (p.j || 0) * 0.4), at(31, 6 + (p.j || 0)), at(28, 10 + (p.j || 0)), at(8, 11 + (p.j || 0) * 0.5)], HIDE[1]);
  for (let i = 0; i < 6; i++) { const t = at(16 + i * 3, 5), l = at(16 + i * 3, 9); B.line(t[0], t[1], l[0], l[1], VEIL[3]); }
  for (const [o, d] of [[-7, 0], [-2, 1]]) { const e0 = at(o, -7), e1 = at(o - 17 - (p.q || 0) * 0.3, -24 + d * 4); B.poly([[e0[0] - 3, e0[1]], [e0[0] + 4, e0[1]], e1], HIDE[d ? 3 : 1]); }
  const e = at(9, -3); B.ell(e[0], e[1], 3.4, 2.8, DARK); B.rect(e[0] - 1, e[1] - 1, 3, 2, hex('#ffe2a0')); F.rect(e[0] - 2, e[1] - 1, 5, 3, hex('#c2561c')); const no = at(32, -1); B.set(no[0], no[1], hex('#ff7a3c'));
  // the white of mourning, still caught in the bridle
  for (let k = 0; k < 26; k++) { const t = k / 25, x = lerp(hd[0] - 4, ch[0] - 14, t), y = lerp(hd[1] - 10, ch[1] - 16, t), l = 14 + hash(k, 7) * 24 + (p.q || 0); for (let j = 0; j < l; j++) if (noise(k * 0.4, j * 0.14, 5) > 0.24) B.set(x - j * (0.5 + (p.q || 0) * 0.03), y + j * 0.62 + Math.sin(j * 0.2 + k) * 2, tone(VEIL, 0.72 - j / l * 0.5 + Math.sin(k * 0.9) * 0.16)); }
  // chain from the neck to the ground
  for (let i = 0; i < 15; i++) { const t = i / 14, x = lerp(ch[0] + 8, ch[0] - 34 - (p.q || 0) * 1.5, t), y = lerp(ch[1] + 10, OY - 3, Math.min(1, t * 1.5)); B.ell(x, y, 2.6, 1.8, IRON[1 + (i % 3)]); }
  return cv(B, F, '#a99cf0', '#ffb8a0');
};
const M = (o) => ({ h: [-30, -66], c: [22, -70], d: [58, -96], b1: [-38, 0], b2: [-24, 0], f1: [28, 0], f2: [18, 0], ...o });
const MULE = {
  idle: [M(), M({ d: [58, -94], c: [22, -69] })],
  walk: [0, 1, 2, 3].map((i) => { const s = Math.sin(i * 1.571) * 11, c = Math.max(0, Math.cos(i * 1.571)) * 6; return M({ b1: [-36 + s, -c], b2: [-26 - s, 0], f1: [28 - s, -(6 - c)], f2: [20 + s, 0], q: 5 }); }),
  run: [M({ h: [-32, -62], c: [26, -64], d: [68, -76], b1: [-66, -10], b2: [-58, -4], f1: [62, -12], f2: [54, -20], a: 0.35, q: 22, j: 3 }), M({ h: [-30, -68], c: [24, -66], d: [66, -80], b1: [-30, -20], b2: [-16, -14], f1: [40, 0], f2: [28, -4], a: 0.4, q: 20, j: 3 }), M({ h: [-28, -72], c: [22, -64], d: [62, -80], b1: [0, 0], b2: [10, -6], f1: [6, -16], f2: [14, -10], a: 0.45, q: 18, j: 3 }), M({ h: [-30, -64], c: [24, -72], d: [64, -88], b1: [-40, 0], b2: [-28, 0], f1: [44, -30], f2: [36, -24], a: 0.35, q: 22, j: 3 })],
  low: [M({ h: [-34, -68], c: [14, -60], d: [50, -58], f1: [30, -12], a: 0.9, q: -4, j: 2 })],
  wind: [M({ h: [-28, -58], c: [14, -84], d: [38, -118], f1: [44, -56], f2: [32, -44], b1: [-40, 0], a: 0.2, j: 5 }), M({ h: [-30, -60], c: [12, -80], d: [38, -112], f1: [40, -44], f2: [36, -60], b1: [-42, 0], a: 0.3, j: 4 })],
  hit: [M({ h: [-22, -64], c: [32, -64], d: [66, -84], f1: [62, 0], f2: [48, -4], a: 0.8, j: 7, q: 10 }), M({ h: [-20, -66], c: [32, -62], d: [68, -76], f1: [46, 0], f2: [66, -2], a: 0.9, j: 6, q: 10 })],
  up: [M({ h: [-26, -70], c: [22, -78], d: [58, -104], b1: [-36, -26], b2: [-24, -20], f1: [44, -44], f2: [34, -34], a: 0.4, q: 16, j: 6 })],
  daze: [0, 1].map((k) => M({ h: [-30, -58], c: [18, -36 + k], d: [48, -26 + k], f1: [40, 0], f2: [10, 0], a: 0.9, j: 3 })),
  roar: [M({ c: [18, -74], d: [44, -112], a: -0.45, j: 9 }), M({ c: [18, -74], d: [44, -110], a: -0.35, j: 12 })],
};

// ---- the ones that stand like people: one skeleton, separate flesh ----
// g: { arm:[upper, fore, w], leg:[thigh, shin, w], skin, dim, torso, head, hand, cloth, over }
const stand = (g) => (p) => {
  const B = new Buf(TW, TH), F = new Buf(TW, TH), X = (a) => [a[0] + OX, a[1] + OY], h = X(p.h), c = X(p.c), S = g.skin, sh = g.sh || 16;
  const arm = (o, t, dim, near) => { const [e, w] = ik(o, X(t), g.arm[0], g.arm[1], near ? 1 : 1); limb(B, o, e, g.arm[2], g.arm[2] * 0.72, S, dim); limb(B, e, w, g.arm[2] * 0.74, g.arm[2] * 0.6, S, dim); g.sleeve?.(B, o, e, w, dim); g.hand(B, F, w, p.a ?? 1, dim, near); return w; };
  const leg = (o, t, dim) => { const f = X(t), [k, w] = ik(o, [f[0], f[1] - 6], g.leg[0], g.leg[1], -1); limb(B, o, k, g.leg[2], g.leg[2] * 0.74, S, dim); limb(B, k, w, g.leg[2] * 0.72, g.leg[2] * 0.55, S, dim); g.foot(B, f, dim); };
  const n = [c[0] - sh * 0.6, c[1] + 2], r = [c[0] + sh * 0.7, c[1]];
  g.behind?.(B, F, h, c, p); const R = arm(r, p.r, -0.2, 0); leg([h[0] + 5, h[1]], p.b, -0.2); g.torso(B, F, h, c, p); leg([h[0] - 3, h[1]], p.f, 0.02); g.cloth?.(B, F, h, c, p);
  const hd = [c[0] + p.d[0], c[1] + p.d[1]]; g.head(B, F, hd[0], hd[1], p.j || 0, p); const N = arm(n, p.n, 0.08, 1); g.over?.(B, F, h, c, p, N, R, hd);
  return cv(B, F, g.cool || '#8b9df0', g.warm || '#ffc67a');
};
// y squashes the pose, x stretches it, lean pushes the chest forward
const poses = ({ y = 1, x = 1, lean = 0, d = [6, -20], own = {} }) => {
  const P = (o) => { const q = { h: [-4, -62], c: [4, -106], d, n: [36, -54], r: [30, -58], f: [18, 0], b: [-18, 0], ...o }, k = (a, l = 0) => [a[0] * x + l, a[1] * y]; return { ...q, h: k(q.h), c: k(q.c, lean), n: k(q.n, lean), r: k(q.r, lean), f: k(q.f), b: k(q.b) }; }, w = (i) => Math.sin(i * 1.571) * 15, u = (i) => Math.max(0, Math.cos(i * 1.571)) * 8;
  return {
    idle: [P(), P({ c: [4, -104], n: [36, -51], r: [30, -55] })],
    walk: [0, 1, 2, 3].map((i) => P({ f: [16 + w(i), -u(i)], b: [-16 - w(i), -u(i + 2)], n: [30 - w(i), -52], r: [28 + w(i), -56] })),
    run: [0, 1, 2, 3].map((i) => P({ c: [14, -100], f: [18 + w(i) * 1.6, -u(i)], b: [-18 - w(i) * 1.6, -u(i + 2)] })),
    wind: [P({ h: [-10, -56], c: [-10, -100], n: [-26, -150], r: [-8, -156], a: -2, j: 4, f: [16, 0], b: [-26, 0] }), P({ h: [-8, -52], c: [0, -90], n: [-52, -50], r: [30, -70], a: 2.6, j: 4, b: [-26, 0] })],
    hit: [P({ h: [8, -54], c: [26, -88], n: [80, -36], r: [72, -46], a: 0.6, j: 10, f: [38, 0], b: [-24, 0], q: 10 }), P({ h: [6, -58], c: [22, -98], n: [70, -104], r: [10, -60], a: -0.7, j: 10, f: [36, 0], b: [-22, 0], q: 10 })],
    low: [P({ h: [-8, -42], c: [12, -70], n: [38, -14], r: [28, -12], a: 1, j: 5, b: [-26, 0], f: [22, 0] })],
    up: [P({ h: [-2, -66], c: [8, -106], n: [22, -156], r: [40, -150], a: -1.6, j: 9, f: [14, -30], b: [-20, -18], q: 8 })],
    daze: [0, 1].map((i) => P({ h: [-10, -36], c: [12, -66 + i], d: [d[0] + 5, d[1] + 8], n: [34, -6], r: [24, -6], f: [22, 0], b: [-30, 0], j: 3 })),
    roar: [P({ c: [0, -108], n: [40, -134], r: [58, -120], a: -1.2, j: 12 }), P({ c: [0, -109], n: [42, -137], r: [60, -123], a: -1.2, j: 13 })],
    ...own,
  };
};
const ball = (B, x, y, rx, ry, r, b = 0, sd = 0, n = 0.24) => B.ell(x, y, rx, ry, (X, Y, u, v) => tone(r, 0.55 + b + u * 0.2 - v * 0.28 + (noise(X * 0.22, Y * 0.22, sd) - 0.5) * n, X, Y, 0.4));

// ---- The Ghoula: ogress of the village that shut its doors ----
const GS = ramp('#2c1218 #5c2a26 #92502f #c08248 #ecbc78'), HAIR = ramp('#180a14 #341a20 #5e3228 #96582e'), WRAP = ramp('#141c3c #24386c #3f6298 #86a4b8'), TUSK = ramp('#6a4a34 #b89468 #f0dca8 #fffbe0');
const ghoula = stand({
  skin: GS, arm: [44, 46, 15], leg: [30, 32, 20], sh: 20, cool: '#c88cc8', warm: '#ffd88a',
  hand: (B, F, w, a, dim) => { ball(B, w[0], w[1], 8, 7, GS, dim); for (let i = 0; i < 4; i++) { const q = a + (i - 1.5) * 0.38; for (let t = 0; t < 20; t++) B.ell(w[0] + Math.cos(q) * t, w[1] + Math.sin(q) * t + (t * t) / 60, 2.8 - t * 0.11, 2.8 - t * 0.11, t > 9 ? TUSK[1 + (t > 14)] : tone(GS, 0.5 + dim)); } },
  foot: (B, f, dim) => { B.poly([[f[0] - 7, f[1] - 9], [f[0] + 5, f[1] - 9], [f[0] + 17, f[1]], [f[0] - 8, f[1]]], tone(GS, 0.4 + dim)); for (const q of [8, 12, 16]) B.rect(f[0] + q, f[1] - 2, 2, 2, TUSK[2]); },
  behind: (B, F, h, c, p) => { for (let k = 0; k < 90; k++) { const a = 1.5 + hash(k, 1) * 3.4, L = 34 + hash(k, 2) * 46, x0 = c[0] + p.d[0] - 4, y0 = c[1] + p.d[1] - 6; for (let t = 0; t < L; t++) B.rect(x0 + Math.cos(a) * t * 0.9 - (p.q || 0) * (t / L), y0 - Math.sin(a) * t * 0.62 + (t * t) / 70 + Math.sin(t * 0.3 + k) * 2, 2, 2, tone(HAIR, 0.3 + (k % 5) * 0.12 + (t / L) * 0.2)); } },
  torso: (B, F, h, c) => { limb(B, [c[0] - 6, c[1] + 4], h, 40, 30, GS, -0.02); ball(B, c[0] - 8, c[1] + 2, 25, 18, GS, 0.02, 3); for (let i = 0; i < 6; i++) B.ell(lerp(c[0] - 22, h[0] - 16, i / 5), lerp(c[1] - 6, h[1], i / 5), 3.4, 3, GS[4]); B.poly([[c[0] - 30, c[1] - 4], [c[0] + 12, c[1] - 12], [h[0] + 17, h[1] + 2], [h[0] - 16, h[1] + 6]], (x, y, u) => (noise(x * 0.18, y * 0.14, 6) > 0.72 ? 0 : (x - y + 400) % 17 < 3 ? hex('#d8a03c') : tone(WRAP, 0.25 + u * 0.5 + Math.sin(x * 0.5) * 0.12))); },
  cloth: (B, F, h, c, p) => { rag(B, h[0], h[1], 20, 42, WRAP, 7, p.q || 0); // every knocker from every door that stayed shut
    for (let i = 0; i < 9; i++) { const t = i / 8, x = lerp(c[0] - 22, c[0] + 18, t), y = c[1] + 2 + Math.sin(t * 3.14) * 17; for (let q = 0; q < 6.3; q += 0.35) B.rect(x + Math.cos(q) * 4, y + Math.sin(q) * 5, 2, 2, hex(q > 3 ? '#ffe08a' : '#a8671f')); } },
  head: (B, F, x, y, j) => { ball(B, x, y, 17, 16, GS, 0.04, 5); B.poly([[x + 2, y - 2], [x + 22, y + 3], [x + 25, y + 9], [x + 16, y + 11], [x, y + 10]], (a, b, u) => tone(GS, 0.45 + u * 0.4)); B.poly([[x - 6, y + 9], [x + 19, y + 11], [x + 17, y + 17 + j], [x + 2, y + 20 + j], [x - 8, y + 15 + j * 0.5]], (a, b, u) => tone(GS, 0.32 + u * 0.36)); if (j) B.poly([[x + 1, y + 11], [x + 18, y + 12], [x + 15, y + 12 + j], [x + 4, y + 13 + j]], hex('#5a1018'));
    for (const [q, l] of [[4, 5], [9, 4], [14, 6], [18, 4]]) B.rect(x + q, y + 11, 2, l, TUSK[2]); for (const q of [6, 15]) for (let t = 0; t < 14; t++) B.ell(x + q + t * 0.35, y + 15 + j - t, 2.4 - t * 0.13, 1.8, TUSK[t > 8 ? 3 : 2]);
    B.ell(x + 5, y - 2, 5, 4, DARK); B.ell(x + 6, y - 2, 2.4, 2.4, hex('#ffd24a')); F.ell(x + 6, y - 2, 3, 3, hex('#a8701c')); B.set(x + 7, y - 2, DARK); B.line(x - 2, y - 8, x + 12, y - 5, HAIR[0], 3); B.rect(x + 21, y + 4, 2, 3, DARK);
    for (let k = 0; k < 34; k++) { const a = 0.8 + k * 0.075, L = 13 + hash(k, 9) * 13; B.line(x + Math.cos(a) * 12, y - 3 - Math.sin(a) * 13, x + Math.cos(a) * (12 + L) - 7, y - 3 - Math.sin(a) * (12 + L * 0.6) + 5, HAIR[1 + (k % 3)], 2); } },
});

// ---- Antaeus: strong for as long as he touches the ground ----
const CLAY = ramp('#1a2426 #38484a #61726a #94a088 #d2d6b0'), WEED = ramp('#0e2c28 #1b4c40 #387458 #7cac72');
const slab = (B, a, b, w, dim) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / 11)); for (let i = 0; i <= n; i++) { const t = i / n; ball(B, lerp(a[0], b[0], t) + (hash(i, w | 0) - 0.5) * 4, lerp(a[1], b[1], t), w * (0.54 + hash(i, 3) * 0.12), w * 0.46, CLAY, dim, i, 0.4); } };
const antaeus = stand({
  skin: CLAY, arm: [44, 42, 25], leg: [34, 32, 30], sh: 30, cool: '#6cc0b8', warm: '#e8e8a8',
  sleeve: (B, o, e, w, dim) => { slab(B, o, e, 27, dim); slab(B, e, w, 22, dim + 0.03); for (let k = 0; k < 6; k++) B.line(e[0] - 8 + k * 3, e[1] + 3, e[0] - 10 + k * 3, e[1] + 14 + hash(k, 2) * 12, WEED[1 + (k % 3)]); },
  hand: (B, F, w, a, dim) => { ball(B, w[0], w[1], 16, 14, CLAY, dim, 8, 0.4); for (let i = 0; i < 4; i++) ball(B, w[0] + 9 + Math.cos(a) * 4, w[1] - 9 + i * 6, 6, 4, CLAY, dim + 0.08, i); },
  foot: (B, f, dim) => { B.poly([[f[0] - 15, f[1] - 14], [f[0] + 11, f[1] - 14], [f[0] + 23, f[1]], [f[0] - 17, f[1]]], (x, y, u) => tone(CLAY, 0.36 + dim + u * 0.3 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.3)); },
  torso: (B, F, h, c) => { B.poly([[c[0] - 42, c[1] - 8], [c[0] - 10, c[1] - 20], [c[0] + 34, c[1] - 14], [c[0] + 38, c[1] + 12], [h[0] + 24, h[1] + 8], [h[0] - 24, h[1] + 8], [c[0] - 38, c[1] + 16]], (x, y, u) => { const cr = noise(x * 0.07, y * 0.09, 14); return Math.abs(cr - 0.5) < 0.022 ? CLAY[0] : tone(CLAY, 0.36 + u * 0.36 - (y - c[1]) * 0.003 + (noise(x * 0.13, y * 0.13, 9) - 0.5) * 0.4, x, y, 0.5); }); ball(B, c[0] - 24, c[1] - 6, 20, 17, CLAY, 0.05, 4, 0.4); ball(B, c[0] + 24, c[1] - 5, 17, 15, CLAY, 0, 6, 0.4);
    for (let k = 0; k < 40; k++) { const x = c[0] - 40 + hash(k, 4) * 34, y = c[1] - 22 + hash(k, 5) * 10; B.rect(x, y, 3, 2 + hash(k, 6) * 7, WEED[1 + (k % 3)]); } for (const [x, y] of [[-34, 4], [-28, 9], [20, 8], [26, 3], [14, 13]]) { B.ell(c[0] + x, c[1] + y, 3, 3, CLAY[4]); B.ell(c[0] + x, c[1] + y, 1.3, 1.3, CLAY[0]); } },
  cloth: (B, F, h, c, p) => { rag(B, h[0], h[1] + 2, 25, 36, WEED, 5, p.q || 0); for (let i = -25; i < 25; i++) B.rect(h[0] + i, h[1] + 1 + Math.sin(i * 0.5) * 1.5, 1, 5, i % 7 === 0 ? CLAY[4] : WEED[2]); },
  head: (B, F, x, y, j) => { ball(B, x, y, 17, 17, CLAY, 0.06, 2, 0.34); B.poly([[x - 4, y - 8], [x + 17, y - 6], [x + 19, y - 1], [x - 2, y - 1]], CLAY[3]); B.rect(x + 3, y - 1, 13, 5, CLAY[0]); for (const q of [5, 12]) { B.rect(x + q, y, 3, 2, hex('#e8ffb0')); F.rect(x + q - 1, y, 4, 3, hex('#7a9c3c')); } B.poly([[x + 9, y], [x + 17, y + 8], [x + 9, y + 9]], CLAY[4]); if (j) B.rect(x + 3, y + 11, 11, j * 0.7, hex('#0c1a1c'));
    for (let k = 0; k < 46; k++) { const t = k / 45, L = 16 + Math.sin(t * 3.14) * 22 + hash(k, 3) * 7; B.line(x - 11 + t * 28, y + 9 + Math.sin(t * 3.14) * (3 + j * 0.8), x - 13 + t * 24 + Math.sin(k) * 3, y + 12 + L + j * 0.6, WEED[(k * 7) % 4], 2); } for (let k = 0; k < 26; k++) { const a = 0.5 + k * 0.105; B.line(x + Math.cos(a) * 14, y - Math.sin(a) * 14, x + Math.cos(a) * 21 - 4, y - Math.sin(a) * 20 + 3 + hash(k, 7) * 9, WEED[k % 3], 2); } },
});

// ---- Lalla Aisha: a countess's bearing, a spring's voice, and hooves where the hem lifts ----
const PALE = ramp('#2c4888 #5c84bc #98c0dc #d4ecf0 #ffffff'), GOWN = ramp('#0c1c54 #1c3c94 #3c70cc #80b4f0 #dcf0ff'), LOCK = ramp('#060c28 #101c4c #20387c #4468b4'), SILV = ramp('#445c94 #90acd4 #e8f4ff');
const aisha = stand({
  skin: PALE, arm: [36, 38, 8], leg: [31, 32, 12], sh: 13, cool: '#6c94f0', warm: '#e0f0ff',
  sleeve: (B, o, e, w, dim) => { limb(B, o, e, 14, 17, GOWN, dim); limb(B, e, [lerp(e[0], w[0], 0.7), lerp(e[1], w[1], 0.7)], 15, 19, GOWN, dim); const m = [lerp(e[0], w[0], 0.62), lerp(e[1], w[1], 0.62)]; for (let k = -8; k < 9; k++) { const L = 14 + Math.cos(k * 0.2) * 16; for (let j = 0; j < L; j++) B.set(m[0] + k + Math.sin(j * 0.2) * 1.6, m[1] + j, tone(GOWN, 0.6 + dim + k * 0.02 - (j > L - 3 ? -0.4 : 0))); } },
  hand: (B, F, w, a, dim) => { ball(B, w[0], w[1], 4, 4, PALE, dim); for (let i = 0; i < 4; i++) { const q = a + (i - 1.5) * 0.22; B.line(w[0], w[1], w[0] + Math.cos(q) * 13, w[1] + Math.sin(q) * 13, PALE[dim < 0 ? 2 : 3], 2); } F.ell(w[0], w[1], 3, 3, hex('#28549c')); },
  foot: (B, f, dim) => { B.poly([[f[0] - 4, f[1] - 13], [f[0] + 3, f[1] - 13], [f[0] + 4, f[1] - 7], [f[0] - 5, f[1] - 7]], LOCK[2]); B.poly([[f[0] - 6, f[1] - 7], [f[0] + 5, f[1] - 7], [f[0] + 9, f[1]], [f[0] - 7, f[1]]], (x, y, u) => tone(SILV, 0.2 + u * 0.5 + dim)); B.rect(f[0] + 1, f[1] - 5, 1, 5, LOCK[0]); },
  behind: (B, F, h, c, p) => { for (let k = 0; k < 54; k++) { const t = k / 53, x0 = c[0] + p.d[0] - 10 + t * 12, y0 = c[1] + p.d[1] - 8 + t * 4, L = 78 + hash(k, 3) * 40; for (let j = 0; j < L; j++) B.rect(x0 - 5 - Math.sin(j * 0.035 + t) * (7 + (p.q || 0)) - j * 0.1 - (p.q || 0) * (j / L), y0 + j, 2, 1, tone(LOCK, 0.3 + (k % 5) * 0.14 + (j / L) * 0.15)); } },
  torso: (B, F, h, c) => { B.poly([[c[0] - 13, c[1] - 6], [c[0] + 11, c[1] - 6], [c[0] + 13, c[1] + 12], [h[0] + 12, h[1]], [h[0] - 12, h[1]], [c[0] - 14, c[1] + 12]], (x, y, u) => tone(GOWN, 0.4 + u * 0.36 + (noise(x * 0.12, y * 0.05, 4) - 0.5) * 0.3)); for (let j = 0; j < 38; j++) B.rect(lerp(c[0] + 2, h[0] + 2, j / 38), c[1] - 4 + j, 2, 1, SILV[1 + (j % 4 === 0 ? 1 : 0)]); },
  cloth: (B, F, h, c, p) => { const y1 = Math.min(OY - 9, h[1] + 56), H = y1 - h[1] + 6; for (let j = 0; j < H; j++) { const t = j / H, w = 13 + t * 21 + Math.sin(t * 3) * 3; B.rect(h[0] - w - (p.q || 0) * t * 1.6, h[1] - 6 + j, w * 2 + (p.q || 0) * t, 1, (x, y) => { const f = Math.sin((x - h[0]) * (0.42 - t * 0.2) + t * 2); return t > 0.9 ? tone(SILV, 0.5 + f * 0.4) : tone(GOWN, 0.46 + f * 0.2 + ((x - h[0]) / w) * 0.2 - t * 0.1 + (noise(x * 0.1, y * 0.03, 8) > 0.68 ? 0.2 : 0), x, y, 0.4); }); } B.rect(h[0] - 14, h[1] - 8, 28, 7, (x, y) => ((x + y) % 5 === 0 ? SILV[0] : SILV[2])); },
  head: (B, F, x, y, j) => { B.poly([[x - 4, y + 6], [x + 4, y + 6], [x + 3, y + 18], [x - 6, y + 18]], PALE[1]); ball(B, x, y, 9, 11, PALE, 0.1, 3, 0.06); B.poly([[x + 6, y + 1], [x + 11, y + 3], [x + 7, y + 5]], PALE[3]); B.rect(x + 2, y - 1, 6, 2, LOCK[0]); B.rect(x + 4, y - 1, 3, 2, hex('#c8fff8')); F.rect(x + 3, y - 1, 4, 3, hex('#4cb4c4')); B.line(x + 1, y - 4, x + 8, y - 4, LOCK[1]); B.rect(x + 5, y + 7, 4, 1 + (j > 6 ? 3 : 0), hex('#5c3c84')); B.ell(x - 4, y - 5, 10, 9, (a, b) => (a > x + 3 && b > y - 5 ? 0 : tone(LOCK, 0.5 + Math.sin((a + b) * 0.8) * 0.3)));
    for (let k = 0; k < 9; k++) { const a = 0.35 + k * 0.29; B.rect(x - 1 + Math.cos(a) * 11, y - 5 - Math.sin(a) * 9, 2, 3 + (k % 2) * 2, SILV[1 + (k % 2)]); } B.ell(x + 3, y - 11, 2, 2.4, hex('#58d4e8')); for (const q of [0, 4]) B.rect(x - 4, y + 5 + q, 2, 3, SILV[2]); },
});

// ---- Boughattat: the weight on a sleeper's chest ----
const SOOT = ramp('#0c0810 #1c1420 #342838 #544458 #84708c'), QUILT = [ramp('#4c1c14 #8c3c20 #c47034'), ramp('#54380c #94681c #d4a43c'), ramp('#143034 #285858 #4c8c80')];
const bough = stand({
  skin: SOOT, arm: [40, 40, 24], leg: [22, 22, 26], sh: 30, cool: '#a474c8', warm: '#ffc468',
  hand: (B, F, w, a, dim) => { ball(B, w[0], w[1], 17, 13, SOOT, dim + 0.04, 5); for (let i = 0; i < 4; i++) { const q = a + (i - 1.5) * 0.36; for (let t = 0; t < 15; t++) B.ell(w[0] + Math.cos(q) * (t + 7), w[1] + Math.sin(q) * (t + 7), 5 - t * 0.13, 4.4 - t * 0.12, tone(SOOT, 0.56 + dim - t * 0.008)); } },
  foot: (B, f, dim) => { B.ell(f[0] + 3, f[1] - 5, 17, 6, (x, y, u, v) => tone(SOOT, 0.45 + dim + u * 0.2 - v * 0.2)); },
  torso: (B, F, h, c) => { const mx = (c[0] + h[0]) / 2, my = (c[1] + h[1]) / 2 + 4; B.ell(mx, my, 52, 46, (x, y, u, v) => { if (noise(x * 0.12, y * 0.12, 7) > 0.62 + (1 - Math.hypot(u, v)) * 1.4) return 0; return tone(SOOT, 0.46 + u * 0.2 - v * 0.32 + (noise(x * 0.3, y * 0.07, 9) - 0.5) * 0.4, x, y, 0.5); });
    // the faces of the people under him, pressed from inside
    for (const [x, y, r] of [[-18, 6, 8], [12, 16, 9], [2, -10, 7], [26, -4, 7], [-6, 26, 7]]) { B.ell(mx + x, my + y, r, r * 1.2, (i, j, u, v) => tone(SOOT, 0.75 + u * 0.2 - v * 0.2)); B.rect(mx + x - r * 0.5, my + y - 2, 3, 1, SOOT[0]); B.rect(mx + x + r * 0.2, my + y - 2, 3, 1, SOOT[0]); B.ell(mx + x, my + y + r * 0.5, 2, 2.6, SOOT[0]); } },
  cloth: (B, F, h, c, p) => { for (let k = -5; k < 6; k++) { const x = h[0] + k * 9, L = 26 + hash(k + 9, 4) * 14; for (let j = -4; j < L; j++) B.rect(x - 5 - (j / L) * (p.q || 0), h[1] + 6 + j, 10, 1, (i, y) => tone(QUILT[(k + 9) % 3], 0.5 + Math.sin(i * 0.7) * 0.16 + ((i + y) % 9 === 0 ? 0.35 : 0) - (j / L) * 0.2)); } },
  head: (B, F, x, y, j) => { ball(B, x, y + 4, 20, 16, SOOT, 0.06, 4); for (const [s, d] of [[-1, 0], [1, -0.1]]) horn(B, [x + s * 11, y - 4], [x + s * 30, y - 10], [x + s * 26, y - 30], 6, d < 0 ? 0.2 : 0); for (const q of [-3, 10]) { B.ell(x + q, y + 1, 6, 5, hex('#0c0810')); B.ell(x + q + 1, y + 2, 3.4, 2.6, hex('#fff4c0')); B.rect(x + q + 1, y + 2, 2, 2, hex('#0c0810')); F.ell(x + q + 1, y + 2, 4, 3, hex('#8c6c24')); B.rect(x + q - 5, y - 3, 11, 3, SOOT[3]); } B.ell(x + 4, y + 14, 12, 2.5 + j * 0.55, hex('#2c0c14')); for (let k = 0; k < 6; k++) B.rect(x - 5 + k * 3.6, y + 12, 2, 3, hex('#e8d8b0')); },
});

// ---- The Warden of the Hoard: armour made of what everyone wanted, and nobody in it ----
const GILT = ramp('#4c2c0c #946014 #d8a42c #f8dc6c #fffce0'), VOID = ramp('#0c1414 #1c2c28 #34504c');
const coins = (B, x0, x1, y0, y1, dim = 0) => { for (let r = 0, y = y0; y < y1; y += 5, r++) for (let x = x0(y) + (r % 2) * 4; x < x1(y); x += 8) B.ell(x, y, 4.6, 4, (i, j, u, v) => (Math.hypot(u, v) > 0.76 ? tone(GILT, 0.24 + dim) : tone(GILT, 0.62 + dim + ((x - x0(y)) / Math.max(1, x1(y) - x0(y)) - 0.5) * 0.4 - v * 0.24 + (hash(Math.floor(x), r) - 0.5) * 0.2))); };
const scale = (B, a, b, w, dim) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 6); for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t); for (const q of [-0.5, 0, 0.5]) B.ell(x + q * w, y + Math.abs(q) * 2, 4.4, 4, (r, s, u, v) => tone(GILT, 0.56 + dim + q * 0.3 - v * 0.3 - (Math.hypot(u, v) > 0.76 ? 0.34 : 0))); } };
const warden = stand({
  skin: VOID, arm: [42, 42, 18], leg: [33, 32, 22], sh: 26, cool: '#74c4a4', warm: '#fff0a0',
  sleeve: (B, o, e, w, dim) => { scale(B, o, e, 18, dim); scale(B, e, w, 14, dim); B.ell(o[0], o[1] - 3, 17, 12, (x, y, u, v) => tone(GILT, 0.6 + dim + u * 0.24 - v * 0.34 - (Math.abs(Math.hypot(u, v) - 0.72) < 0.08 ? 0.3 : 0))); },
  hand: (B, F, w, a, dim, near) => { ball(B, w[0], w[1], 9, 8, GILT, dim, 4); for (let i = 0; i < 3; i++) { const q = a + (i - 1) * 0.3; B.line(w[0], w[1], w[0] + Math.cos(q) * 15, w[1] + Math.sin(q) * 15, GILT[2], 3); } if (near) { const ex = w[0] + Math.cos(a - 0.5) * 50, ey = w[1] + Math.sin(a - 0.5) * 50; B.line(w[0] - Math.cos(a - 0.5) * 22, w[1] - Math.sin(a - 0.5) * 22, ex, ey, GILT[1], 4); for (let t = 0; t < 1; t += 0.05) { const q = a - 0.5 + (t - 0.5) * 2.6; B.ell(ex + Math.cos(q) * 15, ey + Math.sin(q) * 15, 5 - Math.abs(t - 0.5) * 6, 5 - Math.abs(t - 0.5) * 6, GILT[t < 0.5 ? 3 : 2]); } } },
  foot: (B, f, dim) => { B.poly([[f[0] - 10, f[1] - 13], [f[0] + 8, f[1] - 13], [f[0] + 21, f[1]], [f[0] - 11, f[1]]], (x, y, u) => tone(GILT, 0.3 + dim + u * 0.4 - ((y - f[1]) % 4 === 0 ? 0.2 : 0))); },
  torso: (B, F, h, c) => { B.poly([[c[0] - 30, c[1] - 10], [c[0] + 28, c[1] - 10], [c[0] + 30, c[1] + 16], [h[0] + 18, h[1] + 4], [h[0] - 18, h[1] + 4], [c[0] - 30, c[1] + 16]], VOID[1]); const e = (s) => (y) => { const t = Math.max(0, Math.min(1, (y - c[1] + 8) / (h[1] - c[1] + 8))); return lerp(c[0] + s * 29, h[0] + s * 17, t * t); }; coins(B, e(-1), e(1), c[1] - 8, h[1] + 2); for (const [x, y] of [[-6, 6], [9, 20], [-12, 26]]) { B.ell(c[0] + x, c[1] + y, 6, 5, VOID[0]); F.ell(c[0] + x, c[1] + y, 2, 2, hex('#1c6c54')); } B.ell(c[0] + 4, c[1] + 4, 6, 6, hex('#1c7c58')); B.ell(c[0] + 3, c[1] + 2, 2, 2, hex('#a8f8c8')); },
  cloth: (B, F, h, c, p) => { for (let k = 0; k < 12; k++) { const x = h[0] - 20 + k * 3.7, L = 22 + hash(k, 5) * 16; for (let j = 0; j < L; j += 4) B.ell(x - (j / L) * (p.q || 0), h[1] + 4 + j, 2.4, 2.2, GILT[1 + ((j / 4 + k) % 3)]); } },
  head: (B, F, x, y, j) => { B.poly([[x - 13, y - 9], [x + 11, y - 11], [x + 15, y + 4], [x + 6, y + 17], [x - 10, y + 15]], (a, b, u) => tone(GILT, 0.32 + u * 0.44 - ((a + b * 2) % 9 < 1 ? 0.2 : 0))); B.poly([[x - 1, y - 3], [x + 13, y - 4], [x + 12, y + 3], [x + 1, y + 4]], VOID[0]); for (const q of [3, 9]) { B.rect(x + q, y - 1, 3, 3, hex('#7cffc0')); F.rect(x + q - 1, y - 1, 5, 4, hex('#2c9c6c')); } for (let k = 0; k < 4; k++) B.rect(x + 1 + k * 3, y + 8, 1, 5 + (j ? 3 : 0), VOID[0]); if (j) B.rect(x + 1, y + 9, 10, j * 0.5, VOID[0]);
    for (let k = 0; k < 7; k++) { const a = 0.4 + k * 0.39; B.poly([[x - 1 + Math.cos(a) * 12 - 3, y - 7 - Math.sin(a) * 6], [x - 1 + Math.cos(a) * 12 + 3, y - 7 - Math.sin(a) * 6], [x - 1 + Math.cos(a) * 22, y - 9 - Math.sin(a) * 20]], GILT[2 + (k % 2)]); } },
});

const bake = (set, f) => Object.fromEntries(Object.entries(set).map(([k, a]) => [k, a.map(f)]));
const LIST = {
  mule: () => ({ ...bake(MULE, mule), wave: [0, 1, 2].map((i) => fireWave(i, ['#ffffff', '#a8c8ff', '#4a5cb0'])), drop: null }),
  aisha: () => ({ ...bake(poses({ y: 1, d: [2, -26] }), aisha), cold: 1, wave: [0, 1, 2].map((i) => fireWave(i, ['#ffffff', '#8cd4ff', '#2450b4'])), drop: drop(['#8cb4ff', '#ffffff'], (b) => { b.ell(17, 21, 8, 9, (x, y, u, v) => tone(GOWN, 0.6 + u * 0.3 - v * 0.3)); b.poly([[10, 17], [17, 2], [24, 17]], GOWN[3]); }) }),
  boughattat: () => ({ ...bake(poses({ y: 0.82, x: 1.12, d: [12, -14] }), bough), wave: [0, 1, 2].map((i) => fireWave(i, ['#fff0c0', '#b484d4', '#44285c'])), drop: drop(['#a474c8', '#ffc468'], (b) => b.poly([[5, 9], [29, 7], [31, 25], [4, 27]], (x, y) => ((x + y) % 7 === 0 ? QUILT[1][2] : tone(QUILT[0], 0.6 + (x - 17) * 0.02)))) }),
  warden: () => ({ ...bake(poses({ y: 1.02, d: [4, -28] }), warden), wave: [0, 1, 2].map((i) => fireWave(i, ['#fffce0', '#f0c448', '#7c5414'])), drop: drop(['#74c4a4', '#fff0a0'], (b) => b.ell(17, 17, 12, 12, (x, y, u, v) => { const q = Math.hypot(u, v); return tone(GILT, q > 0.8 ? 0.3 : q < 0.35 ? 0.4 : 0.7 + u * 0.2 - v * 0.2); })) }),
  ghoula: () => ({ ...bake(poses({ y: 0.88, lean: 12, d: [18, -10] }), ghoula), wave: [0, 1, 2].map((i) => fireWave(i, ['#fff0b8', '#e8a048', '#8c3c28'])) }),
  antaeus: () => ({ ...bake(poses({ y: 1.04, x: 1.06, d: [6, -30] }), antaeus), cold: 1, wave: [0, 1, 2].map((i) => fireWave(i, ['#f0ffe8', '#6cc4b0', '#1c5458'])), drop: drop(['#6cc0b8', '#e8e8a8'], (b) => b.poly([[5, 13], [13, 3], [26, 5], [31, 18], [22, 31], [8, 26]], (x, y, u) => tone(CLAY, 0.4 + u * 0.4 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.5))) }),
};
export const bakeTitan = (k) => ({ ox: OX, oy: OY, ...LIST[k]() });

