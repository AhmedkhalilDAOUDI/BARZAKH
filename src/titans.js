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

const bake = (set, f) => Object.fromEntries(Object.entries(set).map(([k, a]) => [k, a.map(f)]));
const LIST = {
  mule: () => ({ ...bake(MULE, mule), wave: [0, 1, 2].map((i) => fireWave(i, ['#ffffff', '#a8c8ff', '#4a5cb0'])), drop: null }),
};
export const bakeTitan = (k) => ({ ox: OX, oy: OY, ...LIST[k]() });

