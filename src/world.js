// Colours shared by the small drawn things in props.js, and the soft light everything stands in.
import { Buf, ramp, tone, hash, bayer, clamp } from './pix.js';

export const C = {
  plaster: ramp('#5d4b57 #82685f #a78a72 #c9ab86 #e2caa0 #f3e3bf'),
  rose: ramp('#553447 #7c4a50 #a66a5a #c98f70 #e2b48c #f2d3ae'),
  blue: ramp('#33426b #4a628f #6c89ae #93afc4 #bccfd2 #dfe6da'),
  ochre: ramp('#5a3a30 #855631 #b27c3c #d3a252 #e9c57a #f6e0a4'),
  wood: ramp('#22141b #3f2423 #64402d #8b5c39 #b5814f'),
  teal: ramp('#0e2b38 #164c57 #21747a #3d9f98 #7fcdb9'),
  brick: ramp('#4d2a2e #773f38 #9c5a45 #bd7c5a'),
  stone: ramp('#2c2636 #443a4b #63535f #84706f #a88f82 #c9b196'),
  iron: ramp('#0e0c16 #1d1a28 #35303f #585160'),
  steel: ramp('#1b2233 #333f55 #58687f #8a9aab #c3cfd4'),
  red: ramp('#3b1226 #6c1f35 #a03540 #cf5f4a #eda06c'),
  green: ramp('#10291f #1d4a33 #2f7048 #5a9c5c #9ac97c'),
  brass: ramp('#5c3417 #a8671f #e2a53a #ffe08a'),
};
const Z = [C.teal, ramp('#16204f #26398a #4766c4 #8fa8ee'), C.ochre, C.plaster, C.red];

export const zellige = (x, y, s = 16, set = 0) => {
  const X = x + 8000, Y = y + 8000, u = (X % s) - s / 2 + 0.5, v = (Y % s) - s / 2 + 0.5, k = 16 / s;
  const au = Math.abs(u) * k, av = Math.abs(v) * k, st = Math.min(Math.max(au, av), (au + av) * 0.72);
  const ci = Math.floor(X / s), cj = Math.floor(Y / s), alt = (ci + cj) % 2;
  const g = st < 2.2 ? Z[2] : st < 4.8 ? Z[(set + alt) % 2] : au + av > 12 ? Z[set ? 4 : 1] : Z[3];
  return tone(g, Math.abs(st - 5) < 0.55 ? 0.12 : 0.6 + (hash(X, Y, 3) - 0.5) * 0.1 + (hash(ci, cj, 9) - 0.5) * 0.24);
};

// Banded, dithered light so glows sit on the same grid as the art.
export function glowSprite(r, rgb, k = 1) {
  const b = new Buf(r * 2, r * 2), n = 9;
  for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
    const d = Math.hypot(x + 0.5 - r, y + 0.5 - r) / r;
    if (d >= 1) continue;
    const v = Math.floor((1 - d) ** 1.7 * n + bayer(x, y) * 0.9) / n * k;
    if (v > 0) b.set(x, y, (0xff000000 | (clamp(rgb[2] * v, 0, 255) << 16) | (clamp(rgb[1] * v, 0, 255) << 8) | clamp(rgb[0] * v, 0, 255)) >>> 0);
  }
  return b.canvas();
}
