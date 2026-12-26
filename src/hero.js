import { Buf, hex, tone, clamp, bayer, noise } from './pix.js';

// The faqih. The alim has his own two painted sheets, 32 frames in one row, cut by tools/cut-playtest.py.
// The other three outfits come from Khalil's older sheet: tools/cut-heroes.py cuts it to 26 frames a row, feet at SOLE, with the blue light repeated four rows down so that it can glow over the night.
export const HW = 152, HH = 136, HOX = 74, HOY = 116;
const CW = 112, CH = 96, SOLE = [56, 90];

export const OUTFITS = {
  alim: { name: 'Classic alim', own: true, arc: 'smoke' },
  medersa: { name: 'Medersa student', row: 3, arc: 'beads', reach: 36 },
  guerab: { name: 'Guerab, water seller', row: 1 },
  gnawa: { name: 'Gnawa musician', row: 2 },
};
// the first set of outfits, for saves made before these four
export const RENAMED = { night: 'alim', ivory: 'medersa', burgundy: 'guerab', charcoal: 'gnawa' };

let sheet, alim;
export const loadHeroes = async () => {
  const get = (f) => { const im = new Image(); im.src = `assets/${f}.png`; return im.decode().then(() => im); };
  [alim, sheet] = await Promise.all([get('hero-alim'), get('heroes').catch(() => null)]); // without the older sheet, which the upload leaves out, every outfit is drawn as the alim
};

// Columns: 0-3 stand, 4-9 walk, 10-14 jump, 15-18 strike, 19-22 raise the hand, 23-25 hurt and fallen.
// sm sweeps an arc of light between two angles as far as the blow really reaches; lean shears the body, sq presses it down.
const f = (c, o) => ({ c, ...o });
export const ANIMS = {
  idle: [0, 0, 1, 2, 3, 3].map((c) => f(c)), run: [4, 5, 6, 7, 8, 9].map((c) => f(c, { lean: 5 })),
  rise: [f(10), f(11)], fall: [f(11), f(12)], climb: [f(13), f(14)], land: [f(0, { sq: 0.86 }), f(0, { sq: 0.95 })],
  atk1: [f(15), f(15), f(17, { sm: [-165, 5] }), f(17, { sm: [-60, 24], fade: 1 }), f(17), f(0)],
  atk2: [f(17), f(15), f(18, { sm: [70, -85] }), f(18, { sm: [-20, -112], fade: 1 }), f(18), f(0)],
  atk3: [f(18), f(16), f(16), f(18, { sm: [-215, 22], lean: 6 }), f(18, { sm: [-70, 26], fade: 1, lean: 6 }), f(18, { lean: 5 }), f(18, { lean: 3 }), f(0)],
  sweep: [f(15, { sq: 0.9 }), f(15, { sq: 0.86 }), f(17, { sq: 0.86, flat: 1, sm: [178, -4] }), f(17, { sq: 0.86, flat: 1, sm: [80, -8], fade: 1 }), f(17, { sq: 0.86 }), f(0, { sq: 0.93 })],
  air: [f(10), f(11, { sm: [-150, 62] }), f(11, { sm: [-30, 74], fade: 1 }), f(12)],
  parry: [f(22), f(19), f(19), f(22)], guard: [f(20), f(21)],
  dodge: [f(4, { lean: 14 }), f(11, { lean: 24, sq: 0.86 }), f(12, { lean: 28, sq: 0.84 }), f(12, { lean: 28, sq: 0.84 }), f(11, { lean: 22, sq: 0.88 }), f(4, { lean: 8 })],
  hurt: [f(23), f(23), f(24)], charge: [f(19), f(20), f(21)], shock: [f(19), f(19), f(18, { sq: 0.9 }), f(18, { sq: 0.9 }), f(17), f(0)],
  rest: [f(0), f(2)], down: [f(23), f(24), f(25), f(25)],
};

// The alim's own columns. Sheet A, 0-15: stand (4), walk, run (5), jump, fall (2), climb (2), fists up. Sheet B, 16-31, head covered and staff in hand:
// raised, swung, thrust, ready, parry, crouched run, long stride, struck (2), thrown, on his back, bent over, rising (2), seated, kneeling. A name that ends in 2 is used while he is armed.
// 27 and 31 are left out: on screen they read as prayer, and nobody prays in a fight here.
const ALIM = {
  idle: [0, 0, 1, 2, 3, 3].map((c) => f(c)), run: [5, 6, 8, 7, 6, 9].map((c) => f(c)), rise: [f(10), f(10)], fall: [f(11), f(12)], climb: [f(13), f(14)], land: [f(12, { sq: 0.95 }), f(0, { sq: 0.95 })],
  idle2: [19, 19, 19, 19, 19, 19].map((c, i) => f(c, { sq: i > 1 && i < 5 ? 0.985 : 1 })), run2: [22, 22, 21, 22, 22, 21].map((c) => f(c)), rise2: [f(21), f(22)], fall2: [f(22), f(22)], land2: [f(19, { sq: 0.88 }), f(19, { sq: 0.95 })],
  atk1: [f(16), f(16), f(17, { sm: [-165, 5] }), f(17, { sm: [-60, 24], fade: 1 }), f(17), f(19)],
  atk2: [f(17), f(19), f(18, { sm: [70, -85] }), f(18, { sm: [-20, -112], fade: 1 }), f(18), f(19)],
  atk3: [f(19), f(16), f(16), f(17, { sm: [-215, 22], lean: 6 }), f(17, { sm: [-70, 26], fade: 1, lean: 6 }), f(17, { lean: 5 }), f(17, { lean: 3 }), f(19)],
  sweep: [f(19, { sq: 0.9 }), f(19, { sq: 0.84 }), f(17, { sq: 0.86, flat: 1, sm: [178, -4] }), f(17, { sq: 0.86, flat: 1, sm: [80, -8], fade: 1 }), f(17, { sq: 0.86 }), f(19, { sq: 0.93 })],
  air: [f(22), f(17, { sm: [-150, 62] }), f(17, { sm: [-30, 74], fade: 1 }), f(22)],
  parry: [f(19), f(19), f(20), f(19)], guard: [f(19), f(19, { sq: 0.98 })], dodge: [21, 22, 22, 22, 22, 21].map((c, i) => f(c, { lean: [6, 12, 14, 14, 10, 4][i], sq: 0.92 })),
  hurt: [f(23), f(23), f(24)], charge: [f(16), f(16, { sq: 0.98 }), f(16)], shock: [f(16), f(16), f(17, { sq: 0.9 }), f(17, { sq: 0.9 }), f(17), f(19)],
  rest: [f(30), f(30, { sq: 0.98 })], down: [f(24), f(25), f(26), f(26)],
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

const BLUE = ['#16467c', '#2c86c8', '#7cccf4', '#f0fcff'].map(hex);
// One crescent in two materials: torn smoke, a string of beads. What the other two throw comes from assets/vfx.png.
function arc(F, p, kind, R) {
  const [a0, a1] = p.sm, dir = Math.sign(a1 - a0), span = Math.abs(a1 - a0), py = p.flat ? 0.28 : 1, cx = HOX + 15, cy = p.flat ? HOY - 8 : HOY - 32;
  for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) {
    const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) / py, d = Math.hypot(dx, dy); if (d > R + 5 || d < R * 0.35) continue;
    const g = (Math.atan2(dy, dx) * 180) / Math.PI; let t = null;
    for (const k of [-360, 0, 360]) { const e = ((g + k - a0) * dir) / span; if (e >= 0 && e <= 1) t = e; }
    if (t === null) continue;
    const thin = 1 - clamp((t - 0.8) / 0.2, 0, 1) ** 2 * 0.85, inner = R * (1 - (0.42 * t * t + 0.03) * thin), e = (d - inner) / (R - inner);
    let k = t * 0.75 + clamp(e, 0, 1) * 0.25 - (p.fade ? 0.42 : 0);
    if (kind === 'beads') { const s = ((t * span * Math.PI * R) / 180) % 6; if (Math.abs(d - R + 3) > 2.6 || s < 1.4) { if (Math.abs(d - R + 3) > 1) continue; k -= 0.35; } }
    else { const w = (noise(x * 0.11, y * 0.11, 5) - 0.5) * 0.9; if (e + w < 0 || d > R || noise(x * 0.17, y * 0.17, 9) > 0.66) continue; k -= 0.08; }
    if (k < 0.1 + bayer(x, y) * 0.3) continue;
    F.set(x, y, BLUE[k > 0.86 ? 3 : k > 0.62 ? 2 : k > 0.36 ? 1 : 0]);
  }
}

const HELD = (c) => (c === 16 ? [10, -76] : c === 17 ? [32, -20] : c === 18 ? [36, -46] : c === 19 || c === 20 ? [18, -56] : c > 23 ? [0, -20] : [10, -30]); // where the lamplight rests on the alim
const TIP = (c) => (c > 18 && c < 23 ? [10, -70] : c > 14 && c < 19 ? [26, -34] : c > 22 ? [4, -20] : [12, -26]);
const NONE = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
export const bakeHero = (key) => {
  if (!sheet) key = 'alim';
  const { row = 0, own, arc: kind, reach = 49 } = OUTFITS[key], made = {}, from = own ? alim : sheet, set = own ? ALIM : ANIMS;
  const cell = (p, r, base, dim = 1) => {
    const c = document.createElement('canvas'); c.width = HW; c.height = HH; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.globalAlpha = dim; if (base) g.drawImage(base, 0, 0);
    const sq = p.sq || 1, h = Math.round(CH * sq);
    // row by row, so a lean moves whole pixels
    for (let y = 0; y < h; y++) { const up = SOLE[1] * sq - y; g.drawImage(from, p.c * CW, r * CH + Math.floor(y / sq), CW, 1, HOX - SOLE[0] + Math.round((Math.max(0, up) / 62) * (p.lean || 0)), HOY - Math.round(up), CW, 1); }
    return c;
  };
  const frame = (p) => { let F; if (p.sm && kind) { const b = new Buf(HW, HH); arc(b, p, kind, reach); F = b.canvas(); } return { img: cell(p, row, F), fx: own ? F || NONE : cell(p, row + 4, F, 0.45), tip: own ? HELD(p.c) : TIP(p.c) }; };
  for (const k in set) made[k] = set[k].map(frame);
  return made;
};
