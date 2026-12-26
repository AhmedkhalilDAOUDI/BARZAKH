// What demons leave in the air: ground fire and falling things. Their bodies are painted: see enemies.js.
import { Buf, hex, ramp, tone, clamp, lerp, hash, noise } from './pix.js';

const BONE = ramp('#3a2a30 #6e5548 #a88a68 #dcc294 #f6e8c0'), DARK = hex('#120a14'), OUT = hex('#0a0716');
// A horn: a bezier that thins to a point, ringed with ridges. The skylines of the regions use it.
export const horn = (B, a, b, c, w, dim = 0) => {
  for (let i = 0; i <= 46; i++) {
    const t = i / 46, q = 1 - t, x = q * q * a[0] + 2 * q * t * b[0] + t * t * c[0], y = q * q * a[1] + 2 * q * t * b[1] + t * t * c[1], r = Math.max(0.6, w * (1 - t * 0.9));
    B.ell(x, y, r, r, (X, Y, u, v) => tone(BONE, 0.58 + t * 0.2 - dim + u * 0.22 - v * 0.26 - (i % 7 < 2 && t < 0.75 ? 0.22 : 0)));
  }
};
export const fireWave = (fr, cols = ['#fff0c8', '#ff7a45', '#7a1f38']) => {
  const F = new Buf(52, 38);
  for (let y = 0; y < 38; y++) for (let x = 0; x < 52; x++) { const h = (x < 40 ? (x / 40) ** 1.6 : 1 - ((x - 40) / 12) ** 2) * 30 + noise(x * 0.3 + fr * 2, 1, 4) * 5 - 2, v = (37 - y) / (h + 1); if (v < 1 && noise(x * 0.2 - fr, y * 0.2 + fr * 3, 6) > v * 0.45) F.set(x, y, hex(cols[v < 0.4 && x > 26 ? 0 : v < 0.72 ? 1 : 2])); }
  return F.canvas();
};

const CLAY = ramp('#1a2426 #38484a #61726a #94a088 #d2d6b0'), GOWN = ramp('#0c1c54 #1c3c94 #3c70cc #80b4f0 #dcf0ff'), QUILT = [ramp('#4c1c14 #8c3c20 #c47034'), ramp('#54380c #94681c #d4a43c'), ramp('#143034 #285858 #4c8c80')], GILT = ramp('#4c2c0c #946014 #d8a42c #f8dc6c #fffce0');
const drop = (c, f) => { const b = new Buf(34, 34); f(b); return b.finish(OUT, hex(c[0]), hex(c[1]), 0.4).canvas(); };
// each guardian's low wave, and what falls when it calls something down
const LIST = {
  keeper: () => ({ wave: [0, 1, 2].map((i) => fireWave(i)) }),
  mule: () => ({ wave: [0, 1, 2].map((i) => fireWave(i, ['#ffffff', '#a8c8ff', '#4a5cb0'])), drop: null }),
  aisha: () => ({ cold: 1, wave: [0, 1, 2].map((i) => fireWave(i, ['#ffffff', '#8cd4ff', '#2450b4'])), drop: drop(['#8cb4ff', '#ffffff'], (b) => { b.ell(17, 21, 8, 9, (x, y, u, v) => tone(GOWN, 0.6 + u * 0.3 - v * 0.3)); b.poly([[10, 17], [17, 2], [24, 17]], GOWN[3]); }) }),
  boughattat: () => ({ wave: [0, 1, 2].map((i) => fireWave(i, ['#fff0c0', '#b484d4', '#44285c'])), drop: drop(['#a474c8', '#ffc468'], (b) => b.poly([[5, 9], [29, 7], [31, 25], [4, 27]], (x, y) => ((x + y) % 7 === 0 ? QUILT[1][2] : tone(QUILT[0], 0.6 + (x - 17) * 0.02)))) }),
  warden: () => ({ wave: [0, 1, 2].map((i) => fireWave(i, ['#fffce0', '#f0c448', '#7c5414'])), drop: drop(['#74c4a4', '#fff0a0'], (b) => b.ell(17, 17, 12, 12, (x, y, u, v) => { const q = Math.hypot(u, v); return tone(GILT, q > 0.8 ? 0.3 : q < 0.35 ? 0.4 : 0.7 + u * 0.2 - v * 0.2); })) }),
  ghoula: () => ({ wave: [0, 1, 2].map((i) => fireWave(i, ['#fff0b8', '#e8a048', '#8c3c28'])) }),
  antaeus: () => ({ cold: 1, wave: [0, 1, 2].map((i) => fireWave(i, ['#f0ffe8', '#6cc4b0', '#1c5458'])), drop: drop(['#6cc0b8', '#e8e8a8'], (b) => b.poly([[5, 13], [13, 3], [26, 5], [31, 18], [22, 31], [8, 26]], (x, y, u) => tone(CLAY, 0.4 + u * 0.4 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.5))) }),
};
export const airOf = (k) => LIST[k]();
