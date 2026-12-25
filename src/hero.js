import { Buf, hex, ramp, mix, tone, lerp, clamp, bayer } from './pix.js';

// The faqih: a posed skeleton rasterised to pixels, one baked frame at a time.
// Pose units are pixels from the point between the feet; y is negative upwards.
export const HW = 152, HH = 136, HOX = 74, HOY = 116;

const SKIN = ramp('#5a2f2b #86493a #b36f4e #d79a6c #efc08d');
const BEARD = ramp('#1d1418 #3a2a2c #5d4a48');
const WOOD = ramp('#2e1a1c #5b3324 #8f5a33 #c48a4c');
const BRASS = ramp('#5c3417 #a8671f #e2a53a #ffe08a');
const OUT = hex('#0d0b1a');
const COOL = hex('#7f9bea'), WARM = hex('#ffc67a');

export const OUTFITS = {
  night: { name: 'Night djellaba', head: 'hood', cloth: ramp('#141a33 #1f2a4d #2f3f6b #46598a #6a7fae'), trim: hex('#d9a04a'), under: ramp('#3b3450 #5b5170 #8a7f98'), shoe: ramp('#7a4a1c #c98a34 #f2c867'), sleeve: 9, stripe: 1 },
  ivory: { name: 'Ivory djellaba', head: 'turban', cloth: ramp('#5d5268 #8c7c84 #b9a797 #dccdb0 #f7ecd0'), trim: hex('#8a5a34'), under: ramp('#4c4458 #6d6274 #978a90'), shoe: ramp('#6d3a1c #b06a2c #e6a653'), sleeve: 9 },
  burgundy: { name: 'Burgundy gandoura', head: 'cap', cloth: ramp('#2e0d22 #54142f #7f2139 #a93a42 #cf6350'), trim: hex('#f0bd57'), under: ramp('#7a6c74 #b7a698 #ecdcbc'), shoe: ramp('#6b4a1a #c4932f #f5d778'), sleeve: 11, short: 1, chest: 1 },
  charcoal: { name: 'Charcoal coat', head: 'knit', cloth: ramp('#15151f #25262f #393a45 #545560 #787a84'), trim: hex('#3aa39a'), under: ramp('#6e6472 #a5978f #dccbb0'), shoe: ramp('#2a1a18 #55322a #87533c'), sleeve: 6, coat: 1 },
};

// a-e cloth, 1-4 wrap, s-w skin, b/B/c beard, k eye, g trim, h/H knit
const HEADS = {
  hood: [
    '.......aab..........',
    '.....abbccdd........',
    '....abccddeedd......',
    '...abccddeeeedd.....',
    '..abbccdddeeedde....',
    '..abbccddccbbddeg...',
    '.aabbccdcbaaakcdg...',
    '.aabbccdbaauuuvwg...',
    '.aabbccdbasuuvvwg...',
    '.aabbccdbatkkukkw...',
    '.aabbccdbastuuvvw...',
    '.aabbccdbbstuuvwww..',
    '.aabbccccbBstuuvv...',
    '.aaabbcccbbBBBtBB...',
    '..aabbbcccbbBcBBc...',
    '..aaabbbcccbbBcB....',
    '...aaabbbccdbbB.....',
    '...aaaabbbccdd......',
  ],
  turban: [
    '......22333.........',
    '....2233344433......',
    '...122334444333.....',
    '..1222333443322.....',
    '..12332223322334....',
    '..11233322233444....',
    '..1112233334443.....',
    '...11122223332......',
    '...bbstuuvvvww......',
    '...bbstkkuukkw......',
    '...1bsttuuvvvww.....',
    '...12bstuuuvvwww....',
    '..122bBstuuuvv......',
    '..1223bBBBBtBB......',
    '..1233bbBBcBBcc.....',
    '...1233bbBBcBB......',
    '...11233bbBBB.......',
    '....11223.bB........',
  ],
  cap: [
    '......ggggg.........',
    '....33444444........',
    '...3334444444.......',
    '...3g34g44g44g......',
    '...33334444444......',
    '...22g3g33g33g......',
    '...bbbtuuvvvww......',
    '...bbbtuuvvvww......',
    '...bbstkkuukkw......',
    '...tbsttuuvvvww.....',
    '...ttbstuuuvvwww....',
    '....tbBstuuuvv......',
    '....sbBBBBBtBB......',
    '....ssbbBBcBBcc.....',
    '....sssbbBBcBB......',
    '...ssstttbbBB.......',
    '...sssttt...........',
    '..aasstttcc.........',
  ],
  knit: [
    '......hhHHH.........',
    '....hhhHHHHHH.......',
    '...hhHhHHhHHhH......',
    '...hhHhHHhHHhH......',
    '...hhhHHHHHHHH......',
    '...hHhHHhHHhHH......',
    '...bbbtuuvvvww......',
    '...bbbtuuvvvww......',
    '...bbstkkuukkw......',
    '...tbsttuuvvvww.....',
    '...ttbstuuuvvwww....',
    '....tbBstuuuvv......',
    '....sbBBBBBtBB......',
    '....ssbbBBcBBcc.....',
    '..ggggbbBBcBB.......',
    '.ggGGGGGgBBGG.......',
    '.gGGgGGGGGGGGg......',
    '..gggGGGgGGgg.......',
  ],
};

const P = (o) => ({ h: [0, -25], c: [1, -43], d: [0, 0], f: [6, 0], b: [-6, 0], n: [11, -28], r: [4, -25], s: -88, g: 28, m: [-9, -4, 9, -4], q: 0, sm: null, gl: 0, ...o });
const T = (a, b, t) => {
  const o = {};
  for (const k in a) o[k] = k === 'sm' ? null : Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : typeof a[k] === 'number' ? lerp(a[k], b[k], t) : null;
  return o;
};

const run = (i) => {
  const foot = [[14, -1], [8, 0], [-1, 0], [-11, -2], [-16, -9], [-8, -12], [4, -9], [13, -5]];
  const hy = [-23, -22, -24, -26][i % 4], sw = Math.cos((i / 8) * Math.PI * 2);
  return P({
    h: [1, hy], c: [6, hy - 17], d: [1, i % 4 === 1 ? 1 : 0], f: foot[i], b: foot[(i + 4) % 8],
    n: [9 - sw * 4, hy - 4 + Math.abs(sw)], r: [6 + sw * 7, hy - 3], s: -26 + sw * 5, g: 27,
    m: [-15 - (i % 4 === 3 ? 3 : i % 4 === 0 ? 2 : 0), -9 - (i % 4 === 3 ? 3 : 0), [9, 8, 6, 5][i % 4], -5], q: 3 + (i % 4 === 3 ? 1 : 0),
  });
};
const idle = [0, 0.5, 1, 1, 0.5, 0].map((k, i) => P({ c: [1, -43 + k], d: [0, k > 0.7 ? 0 : 0], n: [11, -28 + k], g: 28 - k, m: [-9 - (i > 2 ? 1 : 0), -4, 9, -4] }));

const rise = P({ h: [0, -27], c: [3, -45], f: [6, -9], b: [-6, -3], n: [12, -34], r: [-6, -34], s: -60, m: [-7, 0, 7, -5], q: -2 });
const rise2 = P({ h: [0, -28], c: [3, -45], f: [7, -14], b: [-5, -7], n: [13, -35], r: [-7, -36], s: -52, m: [-9, -3, 8, -8], q: 0 });
const fall = P({ h: [0, -28], c: [1, -45], f: [6, -7], b: [-6, -11], n: [13, -40], r: [-9, -41], s: -38, m: [-14, -14, 11, -12], q: 5 });
const fall2 = { ...fall, m: [-15, -17, 13, -13], q: 6, n: [13, -41] };
const land = P({ h: [0, -17], c: [4, -34], d: [2, 1], f: [9, 0], b: [-9, 0], n: [13, -21], r: [8, -18], s: -72, g: 24, m: [-13, -2, 12, -2], q: -2 });

const w1 = P({ h: [-3, -24], c: [-3, -42], f: [7, 0], b: [-8, 0], n: [-9, -45], r: [-3, -39], s: -205, g: 24, m: [-9, -4, 8, -3], q: -1 });
const s1 = P({ h: [6, -21], c: [11, -38], d: [1, 1], f: [17, 0], b: [-12, 0], n: [22, -34], r: [17, -31], s: -12, g: 18, m: [-13, -6, 14, -4], q: 4, sm: [-165, 5] });
const e1 = P({ h: [6, -21], c: [11, -38], d: [1, 1], f: [17, 0], b: [-12, 0], n: [21, -26], r: [16, -24], s: 24, g: 20, m: [-10, -3, 15, -3], q: 1 });
const w2 = P({ h: [4, -21], c: [6, -38], f: [15, 0], b: [-11, 0], n: [13, -20], r: [9, -21], s: 62, g: 22, m: [-9, -3, 14, -3], q: 0 });
const s2 = P({ h: [7, -23], c: [10, -41], f: [17, 0], b: [-10, 0], n: [22, -43], r: [17, -38], s: -58, g: 18, m: [-14, -7, 15, -6], q: 5, sm: [70, -85] });
const e2 = P({ h: [7, -23], c: [8, -41], f: [17, 0], b: [-10, 0], n: [15, -50], r: [11, -46], s: -118, g: 20, m: [-10, -4, 14, -4], q: 1 });
const w3 = P({ h: [2, -26], c: [0, -45], d: [-1, 0], f: [12, -3], b: [-9, 0], n: [-3, -56], r: [-1, -51], s: -232, g: 20, m: [-9, -4, 9, -7], q: -2 });
const s3 = P({ h: [11, -18], c: [17, -33], d: [2, 2], f: [23, 0], b: [-13, 0], n: [28, -27], r: [23, -25], s: 14, g: 16, m: [-15, -7, 19, -3], q: 6, sm: [-215, 22] });
const e3 = P({ h: [11, -17], c: [17, -32], d: [2, 2], f: [23, 0], b: [-13, 0], n: [27, -21], r: [22, -19], s: 24, g: 16, m: [-12, -2, 20, -2], q: 1 });
const wl = P({ h: [-2, -17], c: [-2, -34], f: [9, 0], b: [-11, 0], n: [-12, -20], r: [-6, -20], s: 172, g: 20, m: [-14, -2, 9, -2], q: -1 });
const sl = P({ h: [4, -15], c: [9, -30], d: [2, 1], f: [16, 0], b: [-12, 0], n: [23, -14], r: [18, -15], s: 8, g: 16, m: [-17, -4, 17, -4], q: 5, sm: [178, -4], flat: 1 });
const el = P({ h: [4, -15], c: [10, -30], d: [2, 1], f: [16, 0], b: [-12, 0], n: [20, -16], r: [15, -16], s: -14, g: 18, m: [-13, -2, 16, -2], q: 1 });
const wa = P({ h: [-1, -28], c: [0, -45], f: [8, -13], b: [-6, -9], n: [-7, -51], r: [-3, -46], s: -190, g: 22, m: [-11, -10, 9, -11], q: 2 });
const sa = P({ h: [2, -27], c: [7, -42], d: [1, 1], f: [4, -12], b: [-9, -9], n: [19, -30], r: [14, -29], s: 42, g: 18, m: [-15, -15, 9, -8], q: 6, sm: [-150, 62] });
const ea = { ...sa, s: 72, n: [15, -25], r: [11, -25], m: [-13, -13, 9, -8], sm: null, q: 3 };
const pa = P({ h: [-3, -21], c: [-3, -39], d: [-1, 0], f: [9, 0], b: [-12, 0], n: [13, -35], r: [12, -26], s: -80, g: 30, m: [-13, -3, 10, -3], q: -1, gl: 1 });
const pb = { ...pa, h: [-1, -21], c: [0, -39], n: [16, -35], r: [15, -26], s: -74, gl: 2 };
const dg = P({ h: [2, -16], c: [13, -27], d: [3, 2], f: [15, -2], b: [-15, -2], n: [15, -17], r: [18, -20], s: 172, g: 22, m: [-19, -8, 11, -2], q: 7 });
const dg2 = { ...dg, h: [0, -15], c: [10, -26], f: [9, -1], b: [-18, -4], m: [-23, -9, 8, -2], q: 9 };
const hu = P({ h: [-3, -23], c: [-10, -38], d: [-3, 1], f: [8, -1], b: [-8, 0], n: [6, -41], r: [-1, -43], s: -128, g: 24, m: [-7, -3, 13, -7], q: -4 });
const ch = P({ h: [-2, -20], c: [-1, -38], f: [10, 0], b: [-11, 0], n: [11, -39], r: [10, -31], s: -90, g: 38, m: [-14, -5, 13, -5], q: 3, gl: 2 });
const ch2 = { ...ch, m: [-16, -8, 15, -8], q: 5, gl: 3 };
const shUp = P({ h: [0, -27], c: [0, -46], f: [8, 0], b: [-8, 0], n: [9, -53], r: [8, -45], s: -90, g: 38, m: [-13, -6, 13, -6], q: 2, gl: 3 });
const shDn = P({ h: [0, -19], c: [2, -36], d: [1, 1], f: [12, 0], b: [-12, 0], n: [13, -30], r: [12, -22], s: -90, g: 30, m: [-21, -11, 21, -11], q: 8, gl: 4 });
const sit = P({ h: [-3, -12], c: [2, -29], d: [1, 1], f: [11, 0], b: [-8, -2], n: [14, -28], r: [10, -20], s: -86, g: 28, m: [-14, -1, 13, -1], q: 0, gl: 2 });

export const ANIMS = {
  idle, run: [0, 1, 2, 3, 4, 5, 6, 7].map(run),
  rise: [rise, rise2], fall: [fall, fall2], land: [land, T(land, idle[0], 0.55)],
  atk1: [T(idle[0], w1, 0.8), w1, s1, T(s1, e1, 0.6), e1, T(e1, idle[0], 0.5)].map((p, i) => (i === 3 ? { ...p, sm: [-60, 24], fade: 1 } : p)),
  atk2: [w2, T(w2, s2, 0.12), s2, T(s2, e2, 0.6), e2, T(e2, idle[0], 0.55)].map((p, i) => (i === 3 ? { ...p, sm: [-20, -112], fade: 1 } : { ...p, sm: i === 2 ? s2.sm : null })),
  atk3: [T(e2, w3, 0.5), w3, { ...w3, s: -240, c: [-1, -46] }, s3, T(s3, e3, 0.6), e3, e3, T(e3, idle[0], 0.55)].map((p, i) => (i === 4 ? { ...p, sm: [-70, 26], fade: 1 } : { ...p, sm: i === 3 ? s3.sm : null })),
  sweep: [T(land, wl, 0.7), wl, sl, T(sl, el, 0.5), el, T(el, land, 0.6)].map((p, i) => (i === 3 ? { ...p, sm: [80, -8], flat: 1, fade: 1 } : { ...p, sm: i === 2 ? sl.sm : null, flat: 1 })),
  air: [wa, sa, T(sa, ea, 0.5), ea].map((p, i) => (i === 2 ? { ...p, sm: [-30, 74], fade: 1 } : p)),
  parry: [pa, pb, pb, T(pb, idle[0], 0.5)], guard: [pa, { ...pa, m: [-14, -4, 11, -4], q: 1 }],
  dodge: [T(idle[0], dg, 0.6), dg, dg2, dg2, dg, T(dg, land, 0.7)],
  hurt: [hu, T(hu, idle[0], 0.3), T(hu, idle[0], 0.65)],
  charge: [ch, ch2, { ...ch, m: [-13, -7, 15, -6], q: 4, gl: 3 }], shock: [shUp, shUp, shDn, shDn, T(shDn, land, 0.5), T(land, idle[0], 0.5)],
  rest: [sit, { ...sit, c: [2, -28] }], down: [hu, T(hu, sit, 0.5), sit, { ...sit, c: [4, -27], d: [2, 3] }],
};

export const ik = (a, t, l1, l2, bend) => {
  let dx = t[0] - a[0], dy = t[1] - a[1];
  const d = Math.min(Math.hypot(dx, dy) || 1, l1 + l2 - 0.5), k = d / (Math.hypot(dx, dy) || 1);
  dx *= k; dy *= k;
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m));
  return [[a[0] + (dx * m) / d - (dy * h * bend) / d, a[1] + (dy * m) / d + (dx * h * bend) / d], [a[0] + dx, a[1] + dy]];
};
// A tapered limb shaded across its width.
export const limb = (B, a, b, wa_, wb, r, bias = 0) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  B.poly([[a[0] + nx * wa_ / 2, a[1] + ny * wa_ / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2], [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa_ / 2, a[1] - ny * wa_ / 2]],
    (x, y) => {
      const side = ((x + 0.5 - a[0]) * nx + (y + 0.5 - a[1]) * ny) / (Math.max(wa_, wb) / 2);
      const lit = side * (nx * 0.7 - ny * 0.7);
      return tone(r, 0.5 + bias + lit * 0.42);
    });
};
const curve = (pts, y) => {
  if (y <= pts[0][1]) return pts[0][0];
  for (let i = 1; i < pts.length; i++) if (y <= pts[i][1]) {
    const a = pts[i - 1], b = pts[i], t = (y - a[1]) / (b[1] - a[1] || 1);
    return lerp(a[0], b[0], i === 1 ? Math.sqrt(t) : t * t * 0.35 + t * 0.65);
  }
  return pts[pts.length - 1][0];
};

export function drawHero(p, o) {
  const B = new Buf(HW, HH), F = new Buf(HW, HH);
  const X = (a) => [a[0] + HOX, a[1] + HOY];
  const h = X(p.h), c = X(p.c), n0 = X(p.n), r0 = X(p.r), f = X(p.f), b = X(p.b);
  const [mbx, mby, mfx, mfy] = [p.m[0] + HOX, p.m[1] + HOY, p.m[2] + HOX, p.m[3] + HOY];
  const shN = [c[0] - 2, c[1] + 5], shF = [c[0] + 4, c[1] + 5];
  const [elN, n] = ik(shN, n0, 12, 12, 1), [elF, r] = ik(shF, r0, 12, 12, 1);
  const cl = o.cloth, sw = o.sleeve;

  // staff geometry
  const a = (p.s * Math.PI) / 180, ca = Math.cos(a), sa_ = Math.sin(a), L = 58;
  const tail = [n[0] - ca * p.g, n[1] - sa_ * p.g], tip = [n[0] + ca * (L - p.g), n[1] + sa_ * (L - p.g)];
  const staff = () => {
    const steep = Math.abs(sa_) > Math.abs(ca);
    B.line(tail[0], tail[1], tip[0], tip[1], (x, y, t, k) => (Math.floor(t * 58) % 13 === 0 ? WOOD[1] : k ? WOOD[steep ? 3 : 1] : WOOD[steep ? 1 : 3]), 2);
    for (const t of [0.72, 0.75, 0.9]) B.line(lerp(tail[0], tip[0], t), lerp(tail[1], tip[1], t), lerp(tail[0], tip[0], t + 0.012), lerp(tail[1], tip[1], t + 0.012), BRASS[2], 3);
    const tx = Math.round(tip[0]) - 4, ty = Math.round(tip[1]) - 4;
    B.map(['....3....', '..2.3.2..', '.2.333.3.', '..3.w.3..', '3.3www3.3', '..2.w.3..', '.1.222.2.', '..1.2.1..', '....1....'], tx, ty, { 1: BRASS[0], 2: BRASS[1], 3: BRASS[2], w: BRASS[3] });
    // hanging bead trails the swing
    const hx = tx + 4 - Math.sign(ca) * Math.min(3, p.q > 2 ? 3 : 0), hy = ty + 9;
    B.set(hx, hy, BRASS[1]); B.set(hx, hy + 1, BRASS[3]); B.set(hx + 1, hy + 1, BRASS[2]);
    F.map(['..a..', '.aba.', 'abwba', '.aba.', '..a..'], tx + 2, ty + 2, { a: hex(p.gl > 1 ? '#c8781e' : '#6b3a14'), b: hex('#e59a35'), w: hex('#ffeec0') });
  };

  // legs
  const leg = (hip, ft, bias, near) => {
    const [kn, an] = ik(hip, [ft[0], ft[1] - 3], 13, 13, -1);
    limb(B, hip, kn, 8, 7, o.under, bias); limb(B, kn, an, 7, 4, o.under, bias);
    const s = o.shoe, x = Math.round(ft[0]) - 3, y = Math.round(ft[1]) - 4, k = near ? 1 : 0;
    B.map(['.22.....', '122233..', '12222333', '.111111.'], x, y, { 1: s[0], 2: s[k], 3: s[1 + k] });
  };
  const knee = ik([h[0], h[1]], [f[0], f[1] - 3], 13, 13, -1)[0];
  leg([h[0] + 2, h[1]], b, -0.2, 0);
  leg([h[0] - 1, h[1]], f, 0.05, 1);

  // far arm
  limb(B, shF, elF, 7, 7, cl, -0.28); limb(B, elF, r, o.short ? 5 : 7, o.short ? 4 : sw - 1, o.short ? o.under : cl, -0.25);
  B.ell(r[0], r[1], 2, 2, SKIN[1]);

  // robe
  const back = [[c[0] - 3, c[1] - 1], [c[0] - 7, c[1] + 5], [h[0] - 6.5, h[1] - 3], [lerp(h[0] - 8, mbx, 0.5), lerp(h[1], mby, 0.5)], [mbx, mby]];
  const front = [[c[0] + 3, c[1] - 1], [c[0] + 6, c[1] + 5], [h[0] + 6, h[1] - 3], [lerp(h[0] + 7, mfx, 0.45), lerp(h[1], mfy, 0.5)], [mfx, mfy]];
  if (!o.coat) { front[3] = [Math.max(front[3][0], knee[0] + 4), knee[1]]; if (mfy < knee[1] + 6) front.splice(3, 1); }
  const top = c[1] - 1, bot = Math.max(mby, mfy), len = bot - top;
  for (let y = Math.floor(top); y <= bot; y++) {
    const l = Math.round(curve(back, y)), rr = Math.round(curve(front, y));
    for (let x = l; x < rr; x++) {
      const u = (x - l + 0.5) / (rr - l), v = (y - top) / len, hem = lerp(mby, mfy, u) + Math.round(Math.sin(u * 9 + p.q) * 0.8);
      if (y > hem) continue;
      // folds fan out from the belt and deepen toward the hem
      const fold = Math.sin((u * (2.1 + v * 0.8) + p.q * 0.07 + v * 0.35) * Math.PI * 2) * 0.2 * clamp((v - 0.28) * 2, 0, 1);
      const chest = v < 0.34 ? 0.07 : 0;
      let t = 0.2 + u * 0.62 - Math.max(0, u - 0.86) * 1.4 + fold + chest - v * 0.06;
      if (o.stripe && Math.floor(u * 11 + 0.5) % 3 === 0) t -= 0.07;
      let k = tone(cl, t, x, y, 0.55);
      if (o.coat && v > 0.02 && u > 0.6 && u < 0.6 + 0.12 + v * 0.22) k = tone(o.under, 0.35 + u * 0.4 + fold);
      const seam = Math.abs(x - (l + (rr - l) * (o.coat ? 0.58 : 0.7)));
      if (!o.coat && seam < 0.6 && v < 0.93) k = y % 3 === 0 ? o.trim : mix(o.trim, cl[1], 0.45);
      if (o.coat && seam < 0.6) k = cl[4];
      if (o.chest && v < 0.36 && u > 0.5 && u < 0.92 && (Math.floor(x) + Math.floor(y)) % 2 === 0) k = o.trim;
      if (hem - y < 1.6 && !o.coat) k = mix(o.trim, k, u < 0.3 ? 0.7 : 0.35);
      B.set(x, y, k);
    }
  }
  // satchel strap and bag
  B.line(c[0] + 3, c[1] + 2, h[0] - 5, h[1] - 1, WOOD[1], 2);
  B.map(['.2222.', '233332', '223322', '122g21', '.1111.'], h[0] - 10 - (p.q > 4 ? 1 : 0), h[1] - 1 - (p.q > 4 ? 2 : 0), { 1: WOOD[0], 2: WOOD[1], 3: WOOD[2], g: BRASS[2] });

  // hood lying down the back, or its drooping point
  const q = p.q;
  if (o.head === 'hood') B.poly([[c[0] - 7, c[1] - 13], [c[0] - 5, c[1] + 2], [c[0] - 9 - q * 0.8, c[1] + 6 - q * 0.9], [c[0] - 12 - q, c[1] + 2 - q * 1.3]], (x, y, u) => tone(cl, 0.12 + u * 0.4));
  else if (o.head === 'turban' || o.head === 'cap') B.poly([[c[0] - 4, c[1] - 3], [c[0] + 1, c[1] + 2], [c[0] - 5, c[1] + 9], [c[0] - 11 - q * 0.6, c[1] + 6 - q * 0.6], [c[0] - 9, c[1]]], (x, y, u) => tone(cl, 0.15 + u * 0.55));
  else B.poly([[c[0] - 4, c[1] - 2], [c[0], c[1] + 1], [c[0] - 8 - q * 1.3, c[1] + 12 - q * 1.5], [c[0] - 12 - q * 1.3, c[1] + 9 - q * 1.6]], (x, y) => mix(o.trim, cl[0], (x + y) % 4 < 2 ? 0.25 : 0.5));

  const pal = { a: cl[0], b: cl[0], 1: 0, s: SKIN[0], t: SKIN[1], u: SKIN[2], v: SKIN[3], w: SKIN[4], k: BEARD[0], g: o.trim };
  if (o.head === 'hood') Object.assign(pal, { a: cl[0], b: cl[1], c: cl[2], d: cl[3], e: cl[4], B: BEARD[1], k: BEARD[0] });
  else {
    const wr = o.head === 'cap' ? ramp('#54142f #7f2139 #a93a42 #cf6350') : ramp('#7d6c78 #b0a096 #ddd0b8 #fff6de');
    Object.assign(pal, { 1: wr[0], 2: wr[1], 3: wr[2], 4: wr[3], b: BEARD[0], B: BEARD[1], c: BEARD[2], a: cl[1], h: hex('#7a3b2c'), H: hex('#b5613a'), g: o.head === 'cap' ? o.trim : mix(o.trim, cl[0], 0.45), G: o.trim });
  }
  const rows = HEADS[o.head], hdx = Math.round(c[0] + p.d[0]) - 9, hdy = Math.round(c[1] + p.d[1]) - 16;
  B.map(rows, hdx, hdy, pal);

  staff();
  // near arm over the staff
  limb(B, shN, elN, 8, 8, cl, 0.05);
  if (o.short) { limb(B, elN, n, 6, 6, o.under, 0); limb(B, shN, elN, 8, sw, cl, 0.05); limb(B, elN, [lerp(elN[0], n[0], 0.5), lerp(elN[1], n[1], 0.5)], sw - 2, sw, cl, 0.08); }
  else limb(B, elN, n, 7, sw, cl, 0.08);
  B.ell(shN[0], shN[1], 4, 4, (x, y, u, v) => tone(cl, 0.5 + u * 0.2 - v * 0.25));
  B.ell(n[0] + ca, n[1] + 0.5, 2.4, 2.4, (x, y, u, v) => tone(SKIN, 0.62 + u * 0.2 - v * 0.2));

  // smear: a hard-edged crescent that thins toward its tail
  if (p.sm) {
    const [a0, a1] = p.sm, dir = Math.sign(a1 - a0), span = Math.abs(a1 - a0), R = L - p.g + 10, py = p.flat ? 0.28 : 1;
    const px = lerp(c[0], n[0], 0.55), pyy = p.flat ? HOY - 8 : lerp(c[1] + 6, n[1], 0.5);
    for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) {
      const dx = x + 0.5 - px, dy = (y + 0.5 - pyy) / py, d = Math.hypot(dx, dy);
      if (d > R || d < R * 0.35) continue;
      let g = (Math.atan2(dy, dx) * 180) / Math.PI, t = null;
      for (const kk of [-360, 0, 360]) { const e = ((g + kk - a0) * dir) / span; if (e >= 0 && e <= 1) t = e; }
      if (t === null) continue;
      const taper = 1 - clamp((t - 0.8) / 0.2, 0, 1) ** 2 * 0.85, inner = R * (1 - (0.42 * t * t + 0.03) * taper) , e = (d - inner) / (R - inner);
      if (e < 0) continue;
      const k = t * 0.75 + e * 0.25 - (p.fade ? 0.42 : 0);
      if (k < 0.1 + bayer(x, y) * 0.3) continue;
      F.set(x, y, hex(k > 0.86 ? '#fff6d8' : k > 0.66 ? '#ffd27a' : k > 0.45 ? '#d98632' : '#7a3a2a'));
    }
  }
  return { body: B.finish(OUT, COOL, WARM, 0.55), fx: F, tip: [tip[0] - HOX, tip[1] - HOY] };
}

export const bakeHero = (key) => {
  const out = {};
  for (const k in ANIMS) out[k] = ANIMS[k].map((p) => { const f = drawHero(p, OUTFITS[key]); return { img: f.body.canvas(), fx: f.fx.canvas(), tip: f.tip }; });
  return out;
};
