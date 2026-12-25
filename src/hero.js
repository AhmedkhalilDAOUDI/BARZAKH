import { Buf, hex, tone, clamp, bayer, hash, noise } from './pix.js';

// The faqih, from Khalil's sheet of four outfits. tools/cut-heroes.py cuts it to 26 frames a row, feet at SOLE,
// with the blue light repeated four rows down so that it can glow over the night.
export const HW = 152, HH = 136, HOX = 74, HOY = 116;
const CW = 112, CH = 96, SOLE = [56, 90];

export const OUTFITS = {
  alim: { name: 'Classic alim', row: 0, arc: 'smoke' },
  medersa: { name: 'Medersa student', row: 3, arc: 'beads' },
  guerab: { name: 'Guerab, water seller', row: 1, arc: 'water' },
  gnawa: { name: 'Gnawa musician', row: 2, arc: 'sound' },
};
// the first set of outfits, for saves made before these four
export const RENAMED = { night: 'alim', ivory: 'medersa', burgundy: 'guerab', charcoal: 'gnawa' };

let sheet;
export const loadHeroes = async () => { sheet = new Image(); sheet.src = 'assets/heroes.png'; await sheet.decode(); };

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
// One crescent in four materials: torn smoke, a sheet of water with spray, rings of sound, a string of beads.
function arc(F, p, kind) {
  const [a0, a1] = p.sm, dir = Math.sign(a1 - a0), span = Math.abs(a1 - a0), R = 49, py = p.flat ? 0.28 : 1, cx = HOX + 15, cy = p.flat ? HOY - 8 : HOY - 32;
  for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) {
    const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) / py, d = Math.hypot(dx, dy); if (d > R + 5 || d < R * 0.35) continue;
    const g = (Math.atan2(dy, dx) * 180) / Math.PI; let t = null;
    for (const k of [-360, 0, 360]) { const e = ((g + k - a0) * dir) / span; if (e >= 0 && e <= 1) t = e; }
    if (t === null) continue;
    const thin = 1 - clamp((t - 0.8) / 0.2, 0, 1) ** 2 * 0.85, inner = R * (1 - (0.42 * t * t + 0.03) * thin), e = (d - inner) / (R - inner);
    let k = t * 0.75 + clamp(e, 0, 1) * 0.25 - (p.fade ? 0.42 : 0);
    if (kind === 'beads') { const s = ((t * span * Math.PI * R) / 180) % 6; if (Math.abs(d - R + 3) > 2.6 || s < 1.4) { if (Math.abs(d - R + 3) > 1) continue; k -= 0.35; } }
    else if (kind === 'sound') { if (t < 0.4 || (R - d) % 9 > 3.4 || d > R) continue; }
    else if (kind === 'water') { if (d > R ? hash(x >> 1, y >> 1, 3) < 0.9 || t < 0.4 : e < 0) continue; if (noise(d * 0.4, t * 9, 4) > 0.66) k += 0.3; }
    else { const w = (noise(x * 0.11, y * 0.11, 5) - 0.5) * 0.9; if (e + w < 0 || d > R || noise(x * 0.17, y * 0.17, 9) > 0.66) continue; k -= 0.08; }
    if (k < 0.1 + bayer(x, y) * 0.3) continue;
    F.set(x, y, BLUE[k > 0.86 ? 3 : k > 0.62 ? 2 : k > 0.36 ? 1 : 0]);
  }
}

const TIP = (c) => (c > 18 && c < 23 ? [10, -70] : c > 14 && c < 19 ? [26, -34] : c > 22 ? [4, -20] : [12, -26]);
export const bakeHero = (key) => {
  const { row, arc: kind } = OUTFITS[key], made = {};
  const cell = (p, r, base, dim = 1) => {
    const c = document.createElement('canvas'); c.width = HW; c.height = HH; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.globalAlpha = dim; if (base) g.drawImage(base, 0, 0);
    const sq = p.sq || 1, h = Math.round(CH * sq);
    // row by row, so a lean moves whole pixels
    for (let y = 0; y < h; y++) { const up = SOLE[1] * sq - y; g.drawImage(sheet, p.c * CW, r * CH + Math.floor(y / sq), CW, 1, HOX - SOLE[0] + Math.round((Math.max(0, up) / 62) * (p.lean || 0)), HOY - Math.round(up), CW, 1); }
    return c;
  };
  const frame = (p) => { let F; if (p.sm) { const b = new Buf(HW, HH); arc(b, p, kind); F = b.canvas(); } return { img: cell(p, row, F), fx: cell(p, row + 4, F, 0.45), tip: TIP(p.c) }; };
  for (const k in ANIMS) made[k] = ANIMS[k].map(frame);
  return made;
};
