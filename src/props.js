import { Buf, hex, ramp, tone, mix, hash, noise, bayer, clamp } from './pix.js';
import { C, zellige } from './world.js';
const OUT = hex('#0d0b1a'), COOL = hex('#7f9bea'), WARM = hex('#ffc67a');
const cv = (b, f) => ({ img: b.canvas(), fx: f && f.canvas() });

// The lamp-post where the faqih rests: brass star cage on a tiled foot.
const lamp = (lit) => {
  const b = new Buf(40, 84), f = new Buf(40, 84), x = 20;
  b.rect(x - 9, 72, 18, 12, (i, y) => (y < 74 ? C.plaster[5] : zellige(i, y, 10, 1))); b.rect(x - 1, 30, 3, 42, (i) => tone(C.brass, 0.25 + (i - x + 1) * 0.25));
  for (const y of [40, 58, 70]) b.rect(x - 3, y, 7, 2, C.brass[2]);
  b.poly([[x - 9, 12], [x + 0.5, 2], [x + 10, 12], [x + 7, 26], [x + 0.5, 32], [x - 6, 26]], (i, y) => { const g = (Math.abs(i - x) + Math.abs(y - 17)) % 6; return g < 2 ? C.brass[lit ? 2 : 1] : lit ? hex(Math.hypot(i - x, y - 18) < 5 ? '#fff6d8' : '#ffc25a') : C.iron[1]; });
  b.rect(x, 0, 1, 4, C.brass[3]); b.line(x - 9, 12, x + 10, 12, C.brass[2]);
  if (lit) f.poly([[x - 7, 13], [x + 0.5, 5], [x + 8, 13], [x + 5, 25], [x + 0.5, 30], [x - 4, 25]], hex('#a5641f'));
  return cv(b.finish(OUT, COOL, WARM, 0.4), f);
};
// Lalla Zhor on her low stool with a brazier and the tray.
const seller = (fr) => {
  const b = new Buf(74, 56), f = new Buf(74, 56), g = 54, y = fr === 1 ? 1 : 0, R = C.teal, S = ramp('#5a2f2b #86493a #b36f4e #d79a6c');
  b.rect(8, g - 9, 22, 9, (i, j) => tone(C.wood, j < g - 7 ? 0.9 : i % 7 < 2 ? 0.6 : 0.2));
  b.poly([[9, g - 10], [12, g - 26 + y], [18, g - 33 + y], [26, g - 30 + y], [31, g - 14], [38, g - 8], [38, g - 1], [16, g - 1]], (i, j, u) => tone(R, 0.32 + u * 0.4 + Math.sin(i * 0.7 + j * 0.25) * 0.12));
  b.poly([[11, g - 14 + y], [13, g - 28 + y], [19, g - 34 + y], [25, g - 31 + y], [27, g - 22 + y], [18, g - 17 + y]], (i, j, u) => ((i + j) % 7 === 0 ? C.ochre[4] : tone(C.red, 0.4 + u * 0.4)));
  b.map(['...dddd...', '..dcccccd.', '.dcccccccd', '.dccbtuuv.', '.dcbbtkuk.', '.dccbtuuvv', '.dccbstuu.', '..dccbstt.', '..ddccccd.', '...dddcc..'], 14, g - 45 + y, { d: C.plaster[2], c: C.plaster[4], b: C.plaster[3], s: S[0], t: S[1], u: S[2], v: S[3], k: S[0] });
  b.poly([[24, g - 27 + y], [28, g - 25 + y], [39, g - 21 + y], [38, g - 17 + y], [25, g - 20 + y]], (i, j) => tone(C.red, 0.7 - (j - g + 26) * 0.06)); b.ell(39, g - 19 + y, 2, 2, S[2]);
  b.rect(42, g - 11, 24, 2, C.brass[2]); b.rect(42, g - 9, 3, 9, C.brass[1]); b.rect(63, g - 9, 3, 9, C.brass[1]); b.rect(45, g - 4, 18, 1, C.brass[0]);
  b.map(['.....g....', '....ggg...', '...ghhgg..', 'g.ghhhggg.', '.gghhggg.g', '..ghhggg.g', '..ggggggg.', '...ggggg..'], 43, g - 19, { g: C.steel[3], h: C.steel[4] });
  for (const q of [55, 60]) { b.rect(q, g - 15, 3, 4, hex('#c98b2f')); b.rect(q, g - 15, 3, 1, hex('#bfe0a0')); }
  b.rect(50, g - 5, 9, 5, C.brick[1]); b.rect(51, g - 6, 7, 2, hex('#ff9a3c')); f.rect(51, g - 6, 7, 2, hex('#c2561c'));
  return cv(b.finish(OUT, COOL, WARM, 0.45), f);
};
const cat = (fr, c) => {
  const b = new Buf(24, 18);
  b.map([['................', '....x.x.........', '....xxxx........', '...xoxox........', '...xxxxx.....x..', '....xxxxx.....x.', '....xxxxxx....x.', '....xxxxxxx..x..', '....xx.xxxxxx...', '....xx.xxxxx....'], ['................', '....x.x.........', '....xxxx........', '...x-x-x........', '...xxxxx........', '....xxxxx.......', '....xxxxxx...xx.', '....xxxxxxx.x...', '....xx.xxxxxx...', '....xx.xxxxx....']][fr], 4, 6, { x: hex(c), o: hex('#d9f08a'), '-': hex('#0d0b1a') });
  return cv(b.finish(OUT, COOL, WARM, 0.35));
};
const star = (b, cx, cy, r, rot, c, th = 1) => { for (let q = 0; q < 2; q++) for (let i = 0; i < 4; i++) { const a = rot + (q * Math.PI) / 4 + (i * Math.PI) / 2, e = a + Math.PI / 2; b.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(e) * r, cy + Math.sin(e) * r, c, th); } };
const barrier = (fr) => {
  const f = new Buf(80, 80), A = hex('#e0953a'), B = hex('#8a4f1e'), W = hex('#ffe9b0');
  for (let y = 0; y < 80; y++) for (let x = 0; x < 80; x++) { const d = Math.hypot(x - 39.5, y - 39.5); if (d > 37 && d < 38.6) f.set(x, y, A); else if (d < 37 && d > 20 && ((d - 20) / 17) ** 2 * 0.55 > bayer(x, y)) f.set(x, y, hex('#4a2a14')); }
  star(f, 39.5, 39.5, 37, fr * 0.26, B); star(f, 39.5, 39.5, 28, -fr * 0.26, A); for (let i = 0; i < 8; i++) { const a = fr * 0.26 + (i * Math.PI) / 4; f.rect(38.5 + Math.cos(a) * 37, 38.5 + Math.sin(a) * 37, 3, 3, W); }
  return f.canvas();
};
const veil = (fr) => {
  const f = new Buf(40, 76);
  for (let y = 0; y < 76; y++) for (let x = 0; x < 40; x++) { const n = noise(x * 0.16, y * 0.05 + fr * 0.55, 3), e = 1 - Math.abs(x - 20 + (n - 0.5) * 9) / 13; if (e > 0 && e + n * 0.35 > 0.32 + bayer(x, y) * 0.6) f.set(x, y, hex(e + n * 0.3 > 1.02 ? '#cffff4' : e > 0.6 ? '#55bfb4' : '#1d5a78')); }
  star(f, 20, 34, 10, fr * 0.2, hex('#aef5e2'));
  return f.canvas();
};
const ringSprite = (r, kind) => {
  const n = r * 2 + 5, f = new Buf(n, n), c = n / 2, col = kind ? ['#ff5a5f', '#8a2438'] : ['#ffd98a', '#a8671f'];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = Math.abs(x + 0.5 - c), dy = Math.abs(y + 0.5 - c), d = kind ? (dx + dy) * 0.8 : Math.hypot(dx, dy); if (Math.abs(d - r) < 0.75) f.set(x, y, hex(col[0])); else if (d < r + 1.9 && d > r) f.set(x, y, hex(col[1])); }
  return f.canvas();
};
const khatim = (r, fill) => { const b = new Buf(r * 2 + 3, r * 2 + 3), c = r + 1; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const u = Math.abs(x - c), v = Math.abs(y - c), d = Math.min(Math.max(u, v) * 1.36, (u + v) * 0.98); if (d <= r) b.set(x, y, d > r - 1.4 ? C.brass[2] : fill(x, y, d / r)); } return b; };

export const bolt = ([a, b, c]) => { const q = new Buf(15, 15); q.ell(7.5, 7.5, 6, 6, (x, y, u, v) => { const d = Math.hypot(u, v); return hex(d < 0.4 ? a : d < 0.72 ? b : c); }); return q.canvas(); };
export function bakeProps() {
  const flame = (on) => { const b = new Buf(9, 13); b.map(on ? ['....w....', '...wW....', '...wWw...', '..wWWww..', '..wWWWw..', '.owWWWwo.', '.oowWwoo.', '..ooooo..', '.bbbbbbb.', '..bBBBb..', '...bbb...'] : ['.........', '.........', '.........', '.........', '.........', '.........', '.........', '..ddddd..', '.bbbbbbb.', '..bbbbb..', '...bbb...'], 0, 1, { w: hex('#ffc25a'), W: hex('#fff3c4'), o: hex('#e2762f'), b: on ? C.brass[1] : C.iron[2], B: C.brass[3], d: C.iron[1] }); return b.finish(OUT).canvas(); };
  const mote = new Buf(9, 9); mote.map(['....a....', '....b....', '..a.b.a..', '...bwb...', 'abbwwwbba', '...bwb...', '..a.b.a..', '....b....', '....a....'], 0, 0, { a: hex('#8a4f1e'), b: hex('#e59a35'), w: hex('#fff2c8') });
  const chest = new Buf(24, 34); // folded gandoura on a carved stand
  chest.rect(4, 22, 16, 12, (x, y) => tone(C.wood, y < 24 ? 0.95 : (x + y) % 4 ? 0.55 : 0.2)); chest.rect(5, 15, 14, 7, (x, y) => tone(C.red, 0.75 - (y - 15) * 0.05 - (y % 3 === 0 ? 0.2 : 0))); chest.rect(11, 15, 2, 7, C.brass[3]);
  const ring = new Buf(28, 28); // the tuning ring
  for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) { const d = Math.hypot(x - 13.5, y - 13.5); if (d < 10 && d > 6.2) ring.set(x, y, tone(C.brass, 0.6 + (x - y) * 0.025 + (Math.floor(Math.atan2(y - 13.5, x - 13.5) * 4) % 2 ? 0.12 : 0))); } star(ring, 13.5, 13.5, 6, 0.4, C.brass[3]);
  const charm = new Buf(24, 26); // a keepsake: something small, wrapped in light
  star(charm, 11.5, 13, 9, 0.2, C.brass[2]); charm.ell(12, 13.5, 4.5, 4.5, (x, y, u, v) => tone(C.steel, 0.75 + u * 0.2 - v * 0.3)); charm.ell(12, 13.5, 1.8, 1.8, C.red[3]);
  const slab = new Buf(34, 34); slab.poly([[4, 12], [14, 2], [28, 6], [31, 19], [20, 32], [7, 25]], (x, y) => zellige(x, y, 14, 1)); slab.poly([[7, 25], [20, 32], [31, 19], [29, 15], [19, 27], [6, 20]], (x, y) => tone(C.stone, 0.55 - (y - 20) * 0.02));
  const frieze = new Buf(48, 12); frieze.rect(0, 0, 48, 12, (x, y) => (y === 0 || y === 11 ? C.brass[1] : zellige(x, y - 1, 12, 0)));
  const orbs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => khatim(17, (x, y, d) => (y > 35 - k * 3.4 ? hex(d < 0.35 ? '#fff0c0' : (x + y) % 5 ? '#d98632' : '#ffc25a') : hex((x + y) % 5 ? '#17142e' : '#272148'))).canvas());
  return { lamp: [lamp(0), lamp(1)], seller: [seller(0), seller(1)], cat: ['#2b2530', '#c98a4a'].map((c) => [cat(0, c), cat(1, c)]), barrier: [0, 1, 2].map(barrier), veil: [0, 1, 2, 3, 4, 5].map(veil), rings: [0, 1].map((k) => [...Array(34)].map((_, r) => ringSprite(r + 3, k))), flame: [flame(0), flame(1)], mote: mote.canvas(), chest: chest.finish(OUT, COOL, WARM, 0.4).canvas(), ring: ring.finish(OUT, 0, WARM, 0.4).canvas(), charm: charm.finish(OUT, 0, WARM, 0.4).canvas(), slab: slab.finish(OUT, COOL, WARM, 0.45).canvas(), frieze: frieze.canvas(), orbs };
}

// Title: Latin letters cut the way square Kufic is, one even stroke on a grid, coming apart below.
export function paintLogo() {
  const U = 7, rows = { C: ['#####', '#....', '#....', '#....', '#....', '#....', '#####'], A: ['#####', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], S: ['#####', '#....', '#....', '#####', '....#', '....#', '#####'] };
  const b = new Buf(190, 74); let x0 = 3;
  for (const ch of 'CASA') {
    rows[ch].forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] === '#') for (let v = 0; v < U; v++) for (let u = 0; u < U; u++) {
      const X = x0 + i * U + u, Y = 3 + j * U + v, fall = clamp((Y - 32) / 26, 0, 1), cell = hash(X >> 1, Y >> 1, 5);
      if (fall > 0 && cell < fall * 0.62) { if (cell < fall * 0.12) b.set(X + (hash(X, Y) - 0.5) * 8, Y + 4 + hash(Y, X) * 14, C.ochre[2]); continue; }
      const gi = zellige(X - x0, Y - 3, 14, 0), ed = (u === 0 && r[i - 1] !== '#') || (v === 0 && (!rows[ch][j - 1] || rows[ch][j - 1][i] !== '#'));
      b.set(X, Y, ed ? C.plaster[5] : j < 1 ? mix(C.brass[3], C.plaster[5], 0.3) : fall > 0.25 ? mix(gi, C.ochre[3], 0.25) : tone(C.ochre, 0.98 - (Y - 3) * 0.012));
    } });
    x0 += 5 * U + 11;
  }
  return b.finish(hex('#0b0920')).canvas();
}
