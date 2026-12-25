import { hex, ramp, tone, noise, hash, bayer } from './pix.js';
// Two real silhouettes on the horizon, drawn from scratch and lit for the night.
// Both stay scenery: nothing in the story touches them.
const SAND = ramp('#4a3f63 #7d6574 #b08f84 #dcbc98 #f6e2bb'), GLZ = ramp('#123a3d #1c6354 #319072 #7cc79c'), GOLD = hex('#ffd98a'), LIT = hex('#ffc66e'), DK = hex('#241f45');
const horseshoe = (x, y, cx, w, top, bot) => { const r = w / 2, dy = y - (top + r); return y < bot && (dy < 0 ? Math.hypot(x + 0.5 - cx, dy) < r : Math.abs(x + 0.5 - cx) < r - (dy < 2 ? 0 : 0.6)); };

// The Hassan II Mosque on its shore. `x` is the minaret's left edge, `b` the baseline.
export const mosque = (B, x, b) => {
  const top = b - 172, w = 34, side = 11;
  // sea under the esplanade
  for (let j = b - 62; j < b; j++) for (let i = x - 130; i < x + 250; i++) B.set(i, j, hex(noise(i * 0.07, j * 0.9, 4) > 0.68 ? '#5b78a8' : bayer(i, j) < (j - b + 62) / 90 ? '#263a6b' : '#31497c'));
  // prayer hall: stepped walls, arcades, green pyramid roofs
  const block = (l, wd, h, roof, inset) => {
    for (let j = b - h; j < b; j++) for (let i = l; i < l + wd; i++) { const u = (i - l) / wd, k = (i - l) % 15, on = horseshoe(i, j, l + Math.floor((i - l) / 15) * 15 + 7.5, 9, b - h + 9, b - h + 27); B.set(i, j, on ? hex(hash(Math.floor((i - l) / 15), h) > 0.3 ? '#e8a552' : '#5d4663') : tone(SAND, 0.66 - u * 0.12 - (j - b + h) * 0.002 - (j - b + h < 2 ? -0.2 : j - b + h === 4 ? 0.2 : 0) - (k === 0 ? 0.1 : 0), i, j, 0.4)); }
    for (let j = 0; j < roof; j++) { const q = (roof - j) / roof * (wd / 2 - inset); for (let i = l + wd / 2 - inset - q; i < l + wd / 2 + inset + q; i++) B.set(i, b - h - 1 - j, tone(GLZ, 0.62 - ((i - l) / wd) * 0.35 + (Math.floor(i) % 3 === 0 ? -0.12 : 0) + (j === roof - 1 ? 0.3 : 0))); }
  };
  block(x - 34, 34, 46, 9, 6); block(x + 30, 150, 54, 12, 48); block(x + 52, 104, 74, 16, 26);
  // minaret: lit face and shaded side
  for (let j = top; j < b; j++) for (let i = x; i < x + w + side; i++) {
    const s = i >= x + w, wd = s ? side : w, u = s ? i - x - w : i - x, m = s ? side / 2 : w / 2, y = j - top;
    let t = (s ? 0.34 : 0.74) - y * 0.0011 + (u < 1 ? 0.14 : 0), c = null;
    if (y < 4 && Math.floor(u / 3) % 2) continue;
    if (y > 5 && y < 25) c = tone(GLZ, (s ? 0.35 : 0.68) + ((u + y) % 4 === 0 ? 0.22 : (u - y + 40) % 4 === 0 ? -0.18 : 0));
    else if (y === 4 || y === 5 || y === 25 || y === 26) t += 0.2;
    else if (y > 30 && y < 74 && horseshoe(u, y, m, wd - 6, 31, 74)) { const inn = horseshoe(u, y, m, wd * 0.36, 42, 66); c = inn ? hex(s ? '#a8703f' : '#ffc66e') : tone(GLZ, (s ? 0.3 : 0.56) + ((u + y) % 3 === 0 ? 0.25 : 0)); if (!inn && !horseshoe(u, y, m, wd - 9, 33, 74)) c = SAND[s ? 2 : 4]; }
    else if (y > 80 && y < 136 && u > 3 && u < wd - 3) { const a = Math.abs(((u + 40) % 8) - 4) + Math.abs((y % 10) - 5); t += a < 2.4 ? -0.3 : a > 5.4 ? 0.12 : -0.06; if (!s && horseshoe(u, y, m, 7, 98, 114)) c = LIT; }
    B.set(i, j, c || tone(SAND, t, i, j, 0.3));
  }
  // lantern, dome and the three globes
  for (let j = top - 27; j < top; j++) for (let i = x + 11; i < x + 32; i++) { const s = i > x + 26, y = j - top + 27; if (y < 2 && (i - x) % 4 < 2) continue; B.set(i, j, horseshoe(i, j, x + 19, 6, top - 20, top - 6) ? LIT : y > 3 && y < 9 ? GLZ[s ? 1 : 2] : tone(SAND, s ? 0.36 : 0.78)); }
  B.ell(x + 21, top - 28, 8, 8, (i, j, u, v) => tone(SAND, 0.7 - u * 0.25 - v * 0.15)); B.rect(x + 20, top - 50, 1, 18, GOLD); for (const [y, r] of [[38, 2.4], [43, 1.9], [47, 1.4]]) B.ell(x + 20.5, top - y, r, r, GOLD);
};
// The Twin Center: two square towers, ribbed facades, crowned with open frames.
export const twins = (B, x, b) => {
  const P = ramp('#34346a #565586 #8982a4 #c0b2b8 #ecdcca');
  for (const [k, l] of [[0, x], [1, x + 47]]) {
    const top = b - 150 + k * 4, w = 25, side = 9;
    for (let j = top; j < b; j++) for (let i = 0; i < w + side; i++) {
      const s = i >= w, u = s ? i - w : i, y = j - top, wd = s ? side : w, mid = !s && u > 9 && u < 15; let t = (s ? 0.34 : 0.72) - y * 0.0012, c = null;
      if (y < 13) { if (y > 2 && y < 11 && u % 5 > 1 && u < wd - 1) c = hex(s ? '#7a5b63' : '#ffd08a'); }
      else if (mid) c = y % 4 === 0 ? P[1] : hex(hash(u >> 1, y >> 2, k + 3) > 0.52 ? '#ffd891' : '#3b5b8c');
      else if (u % 4 > 1 && y % 4 > 0 && u < wd - 1) c = hash((u >> 2) + k * 9 + (s ? 5 : 0), y >> 2, 8) > 0.7 ? hex(s ? '#b98352' : '#ffcf86') : hex(s ? '#23285a' : '#36437c');
      if (y % 34 === 14) { c = null; t += 0.18; }
      B.set(l + i, j, c || tone(P, t));
    }
    B.rect(l + 3, top - 5, w - 6, 5, P[2]); B.rect(l + 12, top - 20, 1, 15, P[3]); B.set(l + 12, top - 21, hex('#ff6b6b')); B.set(l + 1, top - 1, hex('#ff6b6b'));
  }
  for (let j = b - 34; j < b; j++) for (let i = x - 12; i < x + 94; i++) B.set(i, j, (j - b + 34) % 8 > 2 && i % 6 > 1 ? hex(hash(i / 6 | 0, j / 8 | 0) > 0.45 ? '#f2b86e' : '#39406f') : P[2]);
};
