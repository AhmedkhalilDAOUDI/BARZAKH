import { Buf, hex, ramp, mix, tone, hash, noise, bayer, clamp, lerp } from './pix.js';
import { mosque, twins } from './landmarks.js';
import { G, WORLD_W, WORLD_H, SOLIDS, LEDGES, LAMPS, ARENA } from './level.js';

// Everything is painted in local colour, then lit at runtime by multiply + glows.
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

const lights = [], glow = [], fires = [];
let B;

const wall = (x, y0, w, r, o = {}) => {
  for (let y = y0; y < G; y++) for (let i = x; i < x + w; i++) {
    const big = noise(i * 0.021, y * 0.03, 11), mid = noise(i * 0.09, y * 0.12, 12), sp = hash(i, y, 13);
    const low = clamp((y - (G - 60)) / 60, 0, 1), drip = noise(i * 0.35, y * 0.012, 14);
    let t = 0.68 + (big - 0.5) * 0.34 + (mid - 0.5) * 0.14 - low * 0.16 - (y - y0 < 26 && drip > 0.58 ? 0.12 : 0) - (sp > 0.985 ? 0.15 : 0);
    if (i === x || i === x + 1) t -= 0.24; if (i > x + w - 3) t += 0.08;
    let c = tone(r, t, i, y, 0.45);
    // plaster fallen away to brick
    const gap = noise(i * 0.045 + 3, y * 0.06, 15) + (noise(i * 0.3, y * 0.3, 16) - 0.5) * 0.12, th = 0.79 - low * 0.12;
    if (gap > th) {
      const row = Math.floor(y / 5), bx = (i + (row % 2) * 5) % 10;
      c = y % 5 === 0 || bx === 0 ? tone(C.stone, 0.42) : tone(C.brick, 0.62 + (hash(Math.floor((i + (row % 2) * 5) / 10), row) - 0.5) * 0.5 - (y % 5 === 4 ? 0.15 : 0));
    } else if (gap > th - 0.012) c = tone(r, t + 0.2);
    else if (o.dado && y > G - o.dado) {
      const edge = y === G - o.dado + Math.floor(noise(i * 0.2, 1, 3) * 2);
      if (noise(i * 0.12, y * 0.16, 18) < 0.76) c = edge ? tone(C.plaster, 0.9) : tone(o.dc || C.teal, t - 0.12, i, y, 0.45);
    }
    B.set(i, y, c);
  }
  // hairline cracks
  for (let n = 0; n < w / 70; n++) {
    let cx = x + 12 + hash(x, n, 5) * (w - 24), cy = y0 + 20 + hash(x, n, 6) * 60;
    for (let k = 0; k < 26 + hash(n, x) * 30; k++) { B.set(cx, cy, r[1]); cy++; cx += Math.round((hash(k, n, x) - 0.5) * 2.4); }
  }
};
const cornice = (x, y, w) => {
  // glazed green barrel tiles over a carved plaster band
  for (let i = x - 3; i < x + w + 3; i++) {
    const u = ((i - x + 700) % 7) / 6;
    for (let j = 0; j < 9; j++) {
      const lip = 6 + (Math.abs(u - 0.5) < 0.32 ? 2 : 0);
      if (j <= lip) B.set(i, y + j, tone(C.green, 0.95 - Math.abs(u - 0.42) * 1.3 - j * 0.045 + (hash(Math.floor((i - x + 700) / 7), x) - 0.5) * 0.2));
    }
  }
  for (let i = x; i < x + w; i++) for (let j = 9; j < 18; j++) B.set(i, y + j, j < 11 ? C.plaster[0] : j === 11 || j === 17 ? C.plaster[4] : Math.abs(((i + 600) % 8) - 4) + Math.abs(j - 14) < 3 ? C.plaster[1] : C.plaster[3]);
};
const parapet = (x, y, w, r) => {
  for (let i = x; i < x + w; i++) {
    const m = ((i - x) % 20), st = m < 4 || m > 15 ? 0 : m < 7 || m > 12 ? 5 : 10;
    for (let j = -st; j < 7; j++) B.set(i, y + j, tone(r, 0.78 - (m === 4 || m === 7 ? 0.25 : 0) - (j > 3 ? 0.22 : 0) + (j === -st ? 0.2 : 0)));
  }
};
const archAt = (x, w, h) => (px, py) => {
  // horseshoe arch, foot at G
  const R = w / 2 + 2, cy = G - h + R, dx = px + 0.5 - (x + w / 2), dy = py - cy;
  if (py >= G) return 1e3;
  return dy < R * 0.5 ? Math.hypot(dx, dy) - R : Math.abs(dx) - (w / 2 - 1);
};
const door = (x, w, h, col, o = {}) => {
  const f = archAt(x, w, h), cx = x + w / 2, top = G - h;
  for (let y = top - 15; y < G; y++) for (let i = x - 13; i < x + w + 13; i++) {
    const d = f(i, y), sq = Math.max(x - 11 - i, i - (x + w + 10), top - 12 - y);
    if (d < 0) {
      if (o.open) { B.set(i, y, hex(d > -3 ? '#1a1230' : '#120d24')); continue; }
      const half = i < cx ? 0 : 1, pl = Math.floor((i - x) / 6);
      let t = 0.56 + (hash(pl, x) - 0.5) * 0.25 + (noise(i * 0.8, y * 0.1, 4) - 0.5) * 0.25 - (d > -3 ? 0.3 : 0);
      if (Math.abs(i - cx) < 1) t = 0.1; if ((i - x) % 6 === 0) t -= 0.2;
      let c = tone(col, t);
      const yy = G - y;
      if (yy % 14 < 2) c = tone(col, 0.25);
      if (yy % 14 === 7 && (i - x + half) % 5 === 2 && d < -4) c = C.brass[2];
      B.set(i, y, c);
    } else if (d < 6) {
      const an = Math.floor((Math.atan2(y - (top + w / 2), i - cx) + 4) * 4.2) % 2;
      B.set(i, y, d < 1 ? C.stone[0] : tone(an ? C.stone : C.plaster, (an ? 0.62 : 0.85) - (d > 5 ? 0.35 : 0)));
    } else if (sq < 0 && y < G - 4) B.set(i, y, sq > -2 ? C.plaster[4] : o.tile ? zellige(i, y, 12, o.set || 0) : tone(C.plaster, 0.72 - (Math.abs(((i + y + 800) % 8) - 4) < 1.2 || Math.abs(((i - y + 800) % 8) - 4) < 1.2 ? 0.36 : 0)));
  }
  if (!o.open) { B.ell(cx - 5, G - h * 0.45, 3, 4, C.brass[1]); B.ell(cx - 5, G - h * 0.45, 1.5, 2.5, col[1]); B.set(cx - 6, G - h * 0.45 - 3, C.brass[3]); }
  B.rect(x - 4, G - 4, w + 8, 4, (i, y) => tone(C.stone, 0.85 - (y - G + 4) * 0.12));
};
const shutter = (x, y, w, h, col, lit) => {
  B.rect(x - 3, y - 3, w + 6, h + 6, (i, j) => tone(C.plaster, j < y ? 0.95 : i < x ? 0.4 : 0.8));
  B.rect(x, y, w, h, hex('#1a1330'));
  if (lit) {
    B.rect(x, y, w, h, (i, j) => hex(noise(i * 0.2, j * 0.15, x) > 0.45 ? '#ffc96b' : '#e8963c'));
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) glow.push([i, j, '#8a4c1c']);
    lights.push({ x: x + w / 2, y: y + h / 2, r: 62, k: 0.75 });
    B.rect(x + (w >> 1), y, 1, h, C.wood[1]); B.rect(x, y + (h >> 1), w, 1, C.wood[1]);
  }
  for (const s of [0, 1]) {
    const lw = lit ? 8 : w / 2, lx = s ? (lit ? x + w + 1 : x + w / 2) : lit ? x - 9 : x;
    B.rect(lx, y, lw, h, (i, j) => (i === Math.floor(lx) || i === Math.floor(lx + lw - 1) || j < y + 2 || j > y + h - 3 || Math.abs(j - y - h / 2) < 1 ? tone(col, 0.72) : tone(col, (j - y) % 3 === 0 ? 0.2 : (j - y) % 3 === 1 ? 0.68 : 0.45)));
  }
  B.rect(x - 5, y + h + 3, w + 10, 3, (i, j) => tone(C.plaster, j === y + h + 3 ? 0.98 : 0.35));
};
const grille = (x, y, w, h) => {
  B.rect(x - 2, y - 2, w + 4, h + 4, C.plaster[1]); B.rect(x, y, w, h, hex('#171129'));
  for (let i = 0; i < w; i += 4) B.rect(x + i, y, 1, h, C.iron[3]);
  for (let j = 3; j < h; j += 8) for (let i = 0; i < w; i++) B.set(x + i, y + j + Math.round(Math.sin(i * 0.8) * 1.5), C.iron[3]);
};
const lantern = (x, y, o = {}) => {
  // pierced brass lamp on a scrolled bracket
  if (!o.hang) { B.line(x, y - 5, x + (o.flip ? 11 : -11), y - 5, C.iron[1], 2); B.line(x + (o.flip ? 10 : -10), y - 5, x + (o.flip ? 4 : -4), y - 11, C.iron[2]); }
  else B.line(x, y - 4, x, y - o.hang, C.iron[1]);
  B.map(['....4....', '...343...', '..12221..', '.1233321.', '.2wwwww2.', '2wWwWwWw2', '2wwWWWww2', '2wWwWwWw2', '.2wwwww2.', '.1233321.', '..12221..', '...131...', '....2....'], x - 4, y - 3, { 1: C.brass[0], 2: C.brass[1], 3: C.brass[2], 4: C.brass[3], w: hex('#ffb347'), W: hex('#fff1c2') });
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) glow.push([x - 3 + i, y + 1 + j, '#8a5220']);
  lights.push({ x, y: y + 3, r: o.r || 104, k: 1, beat: 1 });
};
const rug = (x, y, w, h, a, b, sd) => {
  B.rect(x - 2, y - 2, w + 4, 2, C.wood[2]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const bd = i < 3 || i > w - 4 || j < 3 || j > h - 4, u = Math.abs(i - (w - 1) / 2), v = Math.abs(((j + sd) % 22) - 11), d = Math.floor((u + v) / 2.4) % 4;
    let c = bd ? ((i + j) % 4 < 2 ? b[3] : a[1]) : d === 0 ? b[3] : d === 1 ? a[2] : d === 2 ? C.plaster[4] : a[1];
    if (Math.sin(i * 0.55 + sd) > 0.75) c = mix(c, a[0], 0.3);
    B.set(x + i, y + j, c);
  }
  for (let i = 0; i < w; i += 2) B.rect(x + i, y + h, 1, 3, C.plaster[4]);
};
const pot = (x, h, plant) => {
  const w = h * 0.7;
  for (let y = 0; y < h; y++) { const v = y / h, r = (v < 0.16 ? 0.72 : 0.62 + Math.sin(v * 2.6) * 0.4) * w / 2; for (let i = -r; i < r; i++) B.set(x + i, G - h + y, tone(C.brick, 0.5 + (i / r) * 0.36 - (Math.floor(v * 9) === 1 ? 0.3 : 0))); }
  if (plant) for (let k = 0; k < 46; k++) { const a = hash(k, x) * 3.14, l = hash(k, x, 2) * plant; B.ell(x + Math.cos(a) * l * 0.75, G - h - Math.sin(a) * l, 2.2, 1.4, C.green[1 + Math.floor(hash(k, x, 3) * 3.6)]); }
};
const sack = (x, c) => {
  B.ell(x, G - 7, 9, 9, (i, y, u, v) => (y >= G ? 0 : tone(C.plaster, 0.42 + u * 0.24 - v * 0.14 - ((i + y) % 3 === 0 ? 0.1 : 0))));
  B.poly([[x - 7, G - 14], [x, G - 22], [x + 7, G - 14]], (i, y, u) => tone(c, 0.4 + u * 0.5)); B.rect(x - 8, G - 15, 16, 2, C.plaster[4]);
};
const crate = (x, y, w, h) => B.rect(x, y, w, h, (i, j) => {
  const a = i - x, b = j - y, ed = a < 2 || a > w - 3 || b < 2 || b > h - 3, dg = Math.abs(a / w - b / h) < 0.09;
  return a === 0 || b === h - 1 ? C.wood[0] : ed || dg ? tone(C.wood, 0.85 + (hash(a, b) - 0.5) * 0.15) : tone(C.wood, 0.5 + (hash(Math.floor(b / 5), x) - 0.5) * 0.25 - (b % 5 === 0 ? 0.3 : 0));
});
const mashrabiya = (x, y, w, h) => {
  for (let i = 0; i < 4; i++) B.poly([[x + 4 + i * (w - 10) / 3, y + h], [x + 8 + i * (w - 10) / 3, y + h], [x + 6 + i * (w - 10) / 3, y + h + 11]], C.wood[1]);
  B.rect(x, y, w, h, (i, j) => {
    const a = i - x, b = j - y, bay = a % Math.floor(w / 3);
    if (bay < 2 || a > w - 3 || b < 4 || b > h - 5 || Math.abs(b - h * 0.62) < 2) return tone(C.wood, 0.72 + (b < 1 ? 0.2 : 0) - (bay === 0 ? 0.2 : 0));
    const q = Math.abs((a % 4) - 1.5) + Math.abs((b % 4) - 1.5);
    if (q < 1.6) { glow.push([i, j, '#5e3212']); return hex('#e2933c'); }
    return tone(C.wood, 0.5);
  });
  B.rect(x - 4, y - 5, w + 8, 5, (i, j) => tone(C.green, 0.85 - ((i + 70) % 5) * 0.12)); B.rect(x - 2, y + h - 1, w + 4, 3, C.wood[3]);
  lights.push({ x: x + w / 2, y: y + h / 2, r: 60, k: 0.55 });
};
const dish = (x, y) => { B.line(x, y, x, y - 12, C.steel[1], 2); B.ell(x - 2, y - 16, 9, 8, (i, j, u, v) => tone(C.steel, 0.6 - u * 0.22 - v * 0.25)); B.line(x - 2, y - 16, x - 12, y - 21, C.steel[3]); };
const cable = (x0, y0, x1, y1, sag) => { for (let x = x0; x <= x1; x++) { const t = (x - x0) / (x1 - x0); B.set(x, lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag, C.iron[0]); } };
const laundry = (x0, y0, x1, y1) => {
  cable(x0, y0, x1, y1, 9);
  const cs = [C.blue, C.red, C.plaster, C.ochre, C.teal];
  for (let x = x0 + 8, k = 0; x < x1 - 14; k++) {
    const t = (x - x0) / (x1 - x0), w = 9 + Math.floor(hash(x, 3) * 8), h = 13 + Math.floor(hash(x, 4) * 10), y = lerp(y0, y1, t) + Math.sin(t * Math.PI) * 9, r = cs[(k + x0) % 5];
    for (let i = 0; i < w; i++) for (let j = 0; j < h + Math.round(Math.sin(i * 0.7) * 1.2); j++) B.set(x + i, y + j, tone(r, 0.62 + Math.sin(i * 0.9 + j * 0.06) * 0.22 - (j < 2 ? 0.2 : 0)));
    x += w + 4;
  }
};
const building = (x, w, top, r, o) => { wall(x, top, w, r, o); if (o && o.flat) parapet(x, top, w, r); else cornice(x, top - 4, w); };

const ground = () => {
  for (let y = G; y < WORLD_H; y++) for (let x = 0; x < WORLD_W; x++) {
    const d = y - G, pit = x > ARENA.x0 - 20;
    if (d < 13) {
      const row = d < 5 ? 0 : 1, wd = row ? 27 : 21, off = row * 9 + Math.floor(x / 500) * 5, sx = (x + off) % wd, id = Math.floor((x + off) / wd), wear = noise(x * 0.13, y * 0.4, 51);
      let t = 0.72 + (hash(id, row, 7) - 0.5) * 0.26 + (wear - 0.5) * 0.2 - row * 0.2 + (d === 0 ? 0.22 : 0);
      if (sx < 1 || d === 5) t = 0.16; else if (d === 6 || sx === 1) t += 0.12;
      const old = pit && noise(x * 0.05, 4, 8) > 0.4;
      B.set(x, y, old && d > 0 ? zellige(x, y, 12, 1) : tone(C.stone, t, x, y, 0.4));
    } else {
      // buried city: courses of stone, filled arches, forgotten tile
      const row = Math.floor(d / 11), off = (row % 2) * 13, bx = (x + off) % 26, id = Math.floor((x + off) / 26), fade = clamp((d - 13) / 62, 0, 1);
      let t = 0.44 + (hash(id, row, 17) - 0.5) * 0.26 + (noise(x * 0.2, y * 0.2, 6) - 0.5) * 0.18 - fade * 0.3;
      if (bx === 0 || d % 11 === 0) t -= 0.18;
      const ax = ((x + 90) % 210) - 105, ad = Math.hypot(ax, d - 62);
      let c = tone(C.stone, t, x, y, 0.5);
      if (ad < 36 && d > 20) c = ad > 30 ? tone(C.brick, 0.6 - fade * 0.4) : hex('#0d0919');
      if (ad > 36 && ad < 46 && d > 18 && noise(x * 0.08, y * 0.08, 61) > 0.45) c = mix(zellige(x, y, 12), hex('#171025'), 0.35 + fade * 0.35);
      B.set(x, y, mix(c, hex('#0a0716'), fade * 0.6));
    }
  }
  // tram rail set into the stones at the stop
  B.rect(0, G + 2, 400, 2, (x, y) => (y === G + 2 ? C.steel[4] : C.steel[1]));
};

const tramStop = () => {
  // 2026 street furniture against the old wall: glass, steel, a strip of cold light
  const x = 236, w = 118;
  for (let i = x; i < x + w; i++) for (let y = G - 66; y < G - 10; y++) {
    const ref = (i - y * 0.6 + 900) % 46 < 9; B.set(i, y, mix(B.get(i, y), ref ? C.steel[4] : hex('#5f8fa5'), ref ? 0.42 : 0.24));
  }
  for (const px of [x, x + 58, x + w]) B.rect(px, G - 72, 3, 72, (i) => tone(C.steel, 0.35 + (i - px) * 0.25));
  B.rect(x - 8, G - 78, w + 20, 6, (i, y) => tone(C.steel, y === G - 78 ? 0.98 : 0.45));
  B.rect(x + 6, G - 72, w - 12, 2, hex('#d9f4ff'));
  for (let i = x + 6; i < x + w - 6; i++) { glow.push([i, G - 72, '#6fa6b8']); glow.push([i, G - 71, '#6fa6b8']); }
  lights.push({ x: x + 34, y: G - 60, r: 74, k: 0.7, cold: 1 }, { x: x + 88, y: G - 60, r: 74, k: 0.7, cold: 1 });
  B.rect(x + 12, G - 18, 40, 3, (i, y) => tone(C.wood, 0.9 - (y - G + 18) * 0.25)); B.rect(x + 16, G - 15, 2, 15, C.steel[1]); B.rect(x + 46, G - 15, 2, 15, C.steel[1]);
  // route board: a line of stops, only the first lit
  B.rect(x + 68, G - 62, 42, 28, C.iron[1]); B.rect(x + 70, G - 60, 38, 24, hex('#e9e2cd'));
  B.line(x + 74, G - 44, x + 86, G - 50, C.teal[2], 2); B.line(x + 86, G - 50, x + 104, G - 50, C.teal[2], 2);
  [[74, -44, 1], [86, -50], [95, -50], [104, -50]].forEach(([a, b, on]) => { B.ell(x + a, G + b + 1, 3, 3, on ? C.red[2] : C.iron[2]); if (!on) B.set(x + a, G + b, C.plaster[5]); });
  // stop totem with a tram pictogram
  B.rect(x + 146, G - 92, 4, 92, (i) => tone(C.steel, 0.3 + (i - x - 146) * 0.18)); B.rect(x + 138, G - 104, 20, 22, C.teal[1]); B.rect(x + 139, G - 103, 18, 20, C.teal[2]);
  B.map(['.wwwwwww.', 'ww.....ww', 'w.......w', 'w.......w', 'wwwwwwwww', 'w.ww.ww.w', 'wwwwwwwww', '..w...w..', '.w.....w.'], x + 143, G - 98, { w: C.plaster[5] });
};

const fountain = (x) => {
  // wall fountain: tiled niche under a carved hood
  const w = 84, h = 92;
  B.rect(x - 6, G - h - 10, w + 12, h + 10, (i, y) => tone(C.plaster, 0.86 - (i === x - 6 ? 0.4 : 0) - (y < G - h - 8 ? -0.1 : 0)));
  B.rect(x, G - h, w, h, (i, y) => zellige(i - x, y, 14, 0));
  const f = archAt(x + 18, 48, 70);
  for (let y = G - 80; y < G; y++) for (let i = x + 8; i < x + 76; i++) { const d = f(i, y); if (d < 0) B.set(i, y, d > -3 ? C.teal[0] : tone(C.teal, 0.3 + noise(i * 0.2, y * 0.2, 3) * 0.3)); else if (d < 5) B.set(i, y, tone(C.plaster, d < 1 ? 0.3 : 0.92 - (Math.floor(Math.atan2(y - (G - 44), i - x - 42) * 5) % 2 ? 0.2 : 0))); }
  for (let i = x - 10; i < x + w + 10; i++) { const u = ((i - x + 70) % 7) / 6; for (let j = 0; j < 12; j++) B.set(i, G - h - 21 + j, tone(C.green, 0.95 - Math.abs(u - 0.4) * 1.1 - j * 0.04)); }
  B.rect(x + 40, G - 52, 5, 4, C.brass[2]); B.rect(x + 43, G - 48, 2, 3, C.brass[1]);
  B.rect(x + 4, G - 24, w - 8, 24, (i, y) => (y < G - 20 ? tone(C.plaster, 0.95 - (y - G + 24) * 0.12) : zellige(i, y, 8, 1)));
  B.rect(x + 8, G - 25, w - 16, 2, (i) => (Math.floor(i / 5) % 2 ? hex('#9fe0dc') : hex('#3d9f98')));
  fires.push({ x: x + 44, y: G - 45, water: 1 });
};

const trench = () => {
  // the excavation: hoarding, scaffold, floodlights, and a wall opened onto old tile
  const x0 = 2596, x1 = 3124;
  for (let y = 210; y < G; y++) for (let x = x0 + 60; x < x1; x++) {
    const cut = noise(x * 0.03, y * 0.03, 71) + (noise(x * 0.2, y * 0.2, 72) - 0.5) * 0.1, ragged = 224 + noise(x * 0.03, 2, 73) * 56;
    if (y < ragged) continue;
    const row = Math.floor(y / 10), bx = (x + (row % 2) * 12) % 24;
    let c = bx === 0 || y % 10 === 0 ? C.stone[1] : tone(C.stone, 0.56 + (hash(Math.floor((x + (row % 2) * 12) / 24), row, 5) - 0.5) * 0.24 - (y - 250) / 700 + (noise(x * 0.3, y * 0.3, 8) - 0.5) * 0.16, x, y, 0.4);
    if (cut > 0.62) c = mix(zellige(x, y, 16, 0), C.stone[1], 0.28); else if (cut > 0.6) c = C.stone[4];
    if (y < ragged + 2) c = C.stone[5];
    B.set(x, y, c);
  }
  // three sealed arches; the middle one is torn out — the boss's own doorway
  for (const [cx, torn] of [[2766, 0], [2896, 1], [3032, 0]]) {
    const R = torn ? 40 : 27, f = (x, y) => { const dx = x - cx, dy = y - (G - (torn ? 92 : 62)); return dy < R * 0.5 ? Math.hypot(dx, dy) - R + (torn ? noise(x * 0.25, y * 0.25, 9) * 9 : 0) : Math.abs(dx) - R * 0.86 + (torn ? noise(x * 0.3, y * 0.2, 9) * 8 : 0); };
    for (let y = G - 150; y < G; y++) for (let x = cx - 60; x < cx + 60; x++) {
      const d = f(x, y);
      if (d < 0) B.set(x, y, torn ? (hash(x, y, 91) > 0.994 ? hex('#8fb4d8') : hex(noise(x * 0.06, y * 0.06, 92) > 0.55 ? '#1d1746' : '#0e0a26')) : tone(C.brick, 0.42 + (hash(Math.floor((x + (Math.floor(y / 6) % 2) * 6) / 12), Math.floor(y / 6)) - 0.5) * 0.3 - (y % 6 === 0 || (x + (Math.floor(y / 6) % 2) * 6) % 12 === 0 ? 0.2 : 0)));
      else if (d < (torn ? 3 : 7)) B.set(x, y, tone(C.plaster, 0.62 - (d < 1 ? 0.4 : 0) + (Math.floor(Math.atan2(y - G + 62, x - cx) * 5) % 2 ? 0.14 : 0)));
    }
  }
  const pole = (x, y0) => B.rect(x, y0, 3, G - y0, (i) => tone(C.steel, 0.3 + (i - x) * 0.25));
  for (const s of [2676, 3064]) {
    pole(s, 236); pole(s + 46, 236);
    for (const y of [262, 320]) { B.rect(s - 6, y, 60, 4, (x, j) => tone(C.wood, j === y ? 0.95 : 0.4)); B.rect(s, y - 18, 48, 1, C.steel[2]); }
    B.line(s + 2, 318, s + 46, 268, C.steel[2]); B.line(s + 46, 398, s + 2, 326, C.steel[1]);
  }
  for (const [x, y] of [[2718, 236], [3066, 236]]) {
    B.rect(x - 6, y - 9, 14, 10, C.iron[2]); B.rect(x - 4, y - 7, 10, 6, hex('#f2fbff'));
    for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) glow.push([x - 4 + i, y - 7 + j, '#a9c4cc']);
    lights.push({ x, y: y + 14, r: 150, k: 0.85, cold: 1 });
  }
  // hoarding panels and barrier tape
  for (let p = 0; p < 2; p++) for (let y = G - 74; y < G; y++) for (let i = 0; i < 34; i++) { const x = 2606 + p * 36 + i; B.set(x, y, i < 2 || i > 31 ? C.steel[2] : tone(C.teal, 0.42 + (i % 6 < 1 ? -0.16 : 0) + noise(x * 0.1, y * 0.05) * 0.25)); if (y > G - 62 && y < G - 52) B.set(x, y, (i + y) % 12 < 6 ? C.ochre[4] : C.iron[1]); }
};

// Paints one place: `fn` gets the buffer, and the brushes below draw into the same one.
export function paint(fn) {
  B = new Buf(WORLD_W, WORLD_H); lights.length = glow.length = fires.length = 0; fn(B, lights);
  const img = B.canvas(), F = new Buf(WORLD_W, WORLD_H); for (const [x, y, c] of glow) F.set(x, y, hex(c));
  B = null; return { img, fx: F.canvas(), lights: lights.slice(), fires: fires.slice() };
}
export const kit = { wall, building, cornice, parapet, archAt, door, shutter, grille, lantern, rug, pot, sack, crate, mashrabiya, cable, laundry, lights, glow, fires };
export const paintLevel = () => paint(() => {
  // facades, west to east
  building(0, 176, 196, C.rose, { dado: 44, dc: C.red });
  building(176, 254, 224, C.plaster, { dado: 38, flat: 1 });
  building(430, 150, 176, C.blue, { dado: 52, dc: ramp('#1d2c5e #2f4a8c #4a6db0 #7898c8 #a9c0da #d5e0e2') });
  building(580, 206, 212, C.ochre, { dado: 40, dc: C.brick });
  building(786, 150, 188, C.plaster, { dado: 48 });
  building(936, 300, 232, C.rose, { flat: 1, dado: 36, dc: C.teal });
  building(1236, 146, 182, C.blue, { dado: 44 });
  building(1382, 196, 206, C.plaster, { dado: 42, dc: C.red });
  building(1578, 180, 252, C.ochre, { flat: 0, dado: 40 });
  building(1758, 46, 300, C.stone, {});
  building(1804, 190, 252, C.rose, { dado: 44, dc: C.teal });
  building(2060, 176, 190, C.ochre, { dado: 46, dc: C.red });
  building(2236, 194, 216, C.plaster, { dado: 40 });
  building(2430, 166, 186, C.blue, { dado: 50 });

  // alcove behind the first veil
  { const f = archAt(18, 58, 72); for (let y = G - 90; y < G; y++) for (let x = 8; x < 92; x++) { const d = f(x, y); if (d < 0) B.set(x, y, d > -4 ? C.stone[0] : tone(C.stone, 0.26 + noise(x * 0.1, y * 0.1) * 0.16)); else if (d < 6) B.set(x, y, tone(C.plaster, 0.86 - (Math.floor(Math.atan2(y - G + 42, x - 47) * 5) % 2 ? 0.26 : 0))); } }
  shutter(36, 236, 26, 34, C.teal); shutter(112, 232, 26, 36, C.teal, 1);
  shutter(206, 264, 24, 30, C.green); shutter(306, 262, 24, 32, C.green, 1); shutter(380, 264, 24, 30, C.green);
  tramStop(); lantern(172, 316);
  door(472, 46, 88, C.teal, { tile: 1 }); mashrabiya(462, 212, 64, 54); lantern(556, 322, { flip: 1 }); pot(446, 20, 15); pot(538, 15, 10);
  rug(598, 262, 34, 66, C.red, C.ochre, 3); rug(640, 256, 30, 74, Z[1], C.red, 9); shutter(698, 238, 24, 34, C.teal, 1); rug(742, 276, 30, 50, C.teal, C.ochre, 6);
  lantern(690, 306, { flip: 1 }); sack(604, C.ochre); sack(625, C.red); sack(646, C.green); pot(676, 24);
  door(846, 44, 80, C.wood, { set: 1 }); shutter(806, 226, 22, 32, C.blue); shutter(894, 228, 22, 32, C.blue, 1); pot(916, 22, 14); pot(812, 26);
  fountain(1034); grille(962, 280, 26, 36); shutter(1156, 268, 26, 34, C.teal, 1); shutter(1200, 270, 24, 32, C.teal); lantern(980, 330, { flip: 1 }); lantern(1196, 326); pot(1222, 26, 20); pot(952, 18, 12);
  door(1284, 48, 92, C.red, { tile: 1, set: 1 }); mashrabiya(1276, 214, 66, 52); lantern(1364, 318, { flip: 1 });
  shutter(1408, 250, 24, 32, C.green, 1); grille(1412, 372 - 60, 28, 26); door(1500, 40, 74, C.teal); shutter(1514, 232, 24, 30, C.green); lantern(1470, 330); rug(1552, 296, 20, 58, C.ochre, C.red, 4);
  shutter(1606, 294, 24, 32, C.blue, 1); door(1656, 46, 82, C.wood, { tile: 1 }); grille(1722, 306, 22, 34); lantern(1640, 336, { flip: 1 }); pot(1738, 24, 16); sack(1610, C.brick); sack(1592, C.ochre);
  grille(1770, 336, 22, 24); door(1838, 44, 78, C.teal, { set: 1 }); shutter(1906, 292, 24, 32, C.teal, 1); rug(1950, 290, 28, 70, Z[1], C.ochre, 2); lantern(1896, 336); pot(1816, 20, 12);
  // the sealed gate wall
  { const s = SOLIDS.find((q) => q.art === 'wall');
    for (let y = s.y; y < G; y++) for (let x = s.x - 4; x < s.x + s.w + 4; x++) { const op = y > s.y + s.h, row = Math.floor(y / 9), bx = (x + (row % 2) * 8) % 16; if (op) { B.set(x, y, hex(y < s.y + s.h + 3 ? '#0c0918' : '#171029')); continue; } B.set(x, y, y > s.y + s.h - 22 && y < s.y + s.h - 5 ? zellige(x, y - 4, 16, 1) : tone(C.stone, 0.66 + (hash(Math.floor((x + (row % 2) * 8) / 16), row, 2) - 0.5) * 0.24 - (bx === 0 || y % 9 === 0 ? 0.26 : 0) + ((x - s.x) / s.w) * 0.14 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12, x, y, 0.4)); }
    parapet(s.x - 4, s.y, s.w + 8, C.stone); lantern(2000, 330); lantern(2076, 330, { flip: 1 }); }
  door(2090, 42, 80, C.green, { tile: 1 }); shutter(2084, 232, 24, 34, C.red, 1); rug(2160, 226, 36, 78, C.red, C.teal, 5); rug(2204, 232, 26, 62, C.ochre, C.red, 1);
  shutter(2258, 252, 24, 34, C.teal); lantern(2306, 316); door(2344, 44, 58, C.wood); sack(2312, C.red); sack(2330, C.ochre); pot(2410, 28, 18); shutter(2390, 256, 24, 32, C.teal, 1);
  mashrabiya(2456, 226, 70, 54); door(2466, 46, 86, C.teal, { tile: 1, set: 1 }); lantern(2540, 322); pot(2582, 20, 13);
  trench();

  // rooftop life
  for (const [x, y] of [[214, 218], [648, 206], [874, 182], [1116, 226], [1316, 176], [1552, 200], [2126, 184], [2394, 210]]) dish(x, y);
  B.rect(700, 186, 30, 22, (x, y) => tone(C.steel, 0.5 + (x - 700) / 90 - ((y - 186) % 6 === 0 ? 0.15 : 0)));
  laundry(1586, 208, 1690, 214); B.rect(1584, 206, 2, 46, C.wood[1]); B.rect(1690, 212, 2, 40, C.wood[1]);
  laundry(1816, 206, 1908, 212); B.rect(1814, 204, 2, 48, C.wood[1]); B.rect(1908, 210, 2, 42, C.wood[1]);
  B.rect(1952, 214, 34, 38, (x, y) => tone(C.blue, 0.6 + (x - 1952) / 110 - (y < 217 ? -0.2 : 0) - ((y - 214) % 12 === 0 ? 0.2 : 0)));
  cable(430, 214, 786, 210, 30); cable(936, 246, 1382, 230, 40); cable(936, 252, 1240, 240, 28); cable(2060, 214, 2596, 220, 38);

  // solids and ledges with bodies of their own
  for (const s of SOLIDS) if (s.art === 'crates') { crate(s.x, s.y, s.w, s.h); } else if (s.art === 'crates2') { crate(s.x, s.y + 24, s.w, 24); crate(s.x + 2, s.y, s.w - 2, 24); }
  for (const l of LEDGES) {
    if (l.art === 'awning') {
      const col = [C.teal, C.red, C.ochre][l.c];
      for (let i = 0; i < l.w; i++) { const st = Math.floor(i / 8) % 2; for (let j = 0; j < 15 + (Math.abs((i % 8) - 3.5) < 2.6 ? 3 : 0); j++) B.set(l.x + i, l.y + j, tone(st ? C.plaster : col, 0.82 - j * 0.03 - (j === 11 ? 0.35 : 0) + (j === 0 ? 0.15 : 0))); }
      for (const q of [3, l.w - 5]) B.line(l.x + q, l.y + 14, l.x + q, l.y + 30, C.iron[2], 2);
    } else if (l.art === 'balcony') {
      B.rect(l.x, l.y, l.w, 5, (x, y) => tone(C.stone, y === l.y ? 0.98 : 0.55)); B.rect(l.x + 3, l.y + 5, l.w - 6, 3, C.stone[1]);
      for (const q of [6, l.w - 12]) B.poly([[l.x + q, l.y + 8], [l.x + q + 7, l.y + 8], [l.x + q + 3, l.y + 20]], C.stone[2]);
      for (let i = 2; i < l.w; i += 6) { B.rect(l.x + i, l.y - 20, 1, 20, C.iron[1]); if (i + 3 < l.w) B.ell(l.x + i + 3, l.y - 10, 2, 3, C.iron[2]); } B.rect(l.x, l.y - 21, l.w, 2, C.iron[2]);
    } else for (let i = 0; i < l.w; i++) for (let j = 0; j < 4; j++) B.set(l.x + i, l.y + j, tone(C.stone, j ? 0.6 : 0.99));
  }
  ground();
});

export const lift = (list, [r, g, b]) => { for (const [q, k] of list) for (let i = 0; i < q.d.length; i++) { const c = q.d[i]; if (c) q.d[i] = (0xff000000 | (Math.min(255, ((c >>> 16) & 255) * k * b) << 16) | (Math.min(255, ((c >>> 8) & 255) * k * g) << 8) | Math.min(255, (c & 255) * k * r)) >>> 0; } };
// ---- backdrops: sky, modern skyline, medina roofs, near shadow layer ----
export function paintBackdrops() {
  const W = 900, H = 340, sky = new Buf(W, H), far = new Buf(1100, 260), mid = new Buf(1200, 240), near = new Buf(1500, 330);
  const SK = ramp('#0b0e2a #11163b #1a2150 #283066 #3d3f7c #5a4f8c #7d6296 #a67a98');
  const mx = 610, my = 70;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const cl = noise(x * 0.012, y * 0.035, 41) * 0.65 + noise(x * 0.04, y * 0.09, 42) * 0.35, md = Math.hypot(x - mx, y - my);
    let t = (y / H) * 0.98 + (cl > 0.55 ? (cl - 0.55) * 0.7 : 0) + clamp(1 - md / 130, 0, 1) * 0.24;
    let c = tone(SK, t, x, y, 1);
    if (md < 19) c = tone(ramp('#b9a9b8 #d9cbc0 #f1e6cc #fff8e2'), 0.9 - (noise(x * 0.13, y * 0.13, 8) > 0.6 ? 0.45 : 0) - (md > 17 ? 0.2 : 0));
    else if (cl < 0.56 && y < 210 && hash(x, y, 1) > 0.9984) c = hex(hash(x, y, 2) > 0.6 ? '#fff4d2' : '#8d9be0');
    sky.set(x, y, c);
  }
  // Finance-district glass and cranes, far off and hazed
  const HZ = ramp('#232b5e #2c3670 #384584 #4a5998');
  for (let x = 0, k = 0; x < 1100; k++) {
    const w = 18 + Math.floor(hash(k, 1, 6) * 30), dist = Math.exp(-(((x - 560) / 210) ** 2)), h = 36 + hash(k, 2, 6) * 44 + dist * 62 * (0.5 + hash(k, 3, 6) * 0.5), st = Math.floor(hash(k, 4, 6) * 4);
    for (let i = 0; i < w; i++) {
      const cap = st === 0 ? i * 0.5 : st === 1 ? -Math.abs(i - w / 2) * 0.9 + w * 0.45 : st === 2 ? (i < w / 3 ? -10 : 0) : 0, tp = Math.floor(260 - h - cap);
      for (let y = tp; y < 260; y++) {
        const win = i % 4 > 1 && (y - tp) % 5 > 2 && i > 1 && i < w - 2;
        let c = tone(HZ, 0.25 + (i / w) * 0.4 + ((y - tp) / 260) * 0.5 + (i < 1 ? -0.2 : 0));
        if (win) { const q = hash(Math.floor(i / 4) + k * 31, Math.floor((y - tp) / 5), 6); c = q > 0.8 ? hex('#e8b468') : q > 0.7 ? hex('#8fc7d8') : mix(c, SK[1], 0.4); }
        far.set(x + i, y, c);
      }
      if (st === 3 && i === w >> 1) for (let y = tp - 20; y < tp; y++) far.set(x + i, y, HZ[2]);
    }
    if (st === 3) far.set(x + (w >> 1), Math.floor(260 - h) - 21, hex('#ff6b6b'));
    x += w + Math.floor(hash(k, 5, 6) * 8) - 1;
  }
  for (const cx of [120, 820]) { far.rect(cx, 100, 3, 160, HZ[1]); far.rect(cx - 18, 106, 80, 2, HZ[1]); far.line(cx + 1, 94, cx + 60, 106, HZ[1]); far.line(cx + 1, 94, cx - 17, 106, HZ[1]); far.rect(cx + 44, 108, 1, 34, HZ[2]); far.set(cx + 1, 93, hex('#ff6b6b')); }
  // placed so the mosque belongs to the streets and roofs, and the arena faces only the towers
  mosque(far, 238, 226); twins(far, 598, 232);
  // medina roofscape
  const MD = ramp('#1b1c45 #262654 #353062 #4a3d70 #64507c');
  for (let x = 0, k = 0; x < 1200; k++) {
    const w = 34 + Math.floor(hash(k, 1, 8) * 56), h = 66 + hash(k, 2, 8) * 74, tp = Math.floor(240 - h);
    for (let i = 0; i < w; i++) { const mer = i % 12 < 6 && hash(k, 3) > 0.4 ? 3 : 0; for (let y = tp - mer; y < 240; y++) mid.set(x + i, y, tone(MD, 0.42 + (i / w) * 0.26 + (y < tp + 1 ? 0.3 : 0) - ((y - tp) / 200) * 0.3 + (noise((x + i) * 0.05, y * 0.05, 9) - 0.5) * 0.25, x + i, y, 0.6)); }
    for (let n = 0; n < 4; n++) { const wx = x + 6 + Math.floor(hash(k, n, 11) * (w - 16)), wy = tp + 14 + Math.floor(hash(k, n, 12) * 50), on = hash(k, n, 13) > 0.5; for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) if (j > 1 || (i > 0 && i < 5)) mid.set(wx + i, wy + j, on ? hex(j < 5 ? '#ffc266' : '#d9853a') : MD[0]); }
    if (hash(k, 7) > 0.55) { const ax = x + (w >> 1); mid.rect(ax, tp - 16, 1, 16, MD[1]); mid.rect(ax - 5, tp - 14, 11, 1, MD[1]); mid.rect(ax - 3, tp - 10, 7, 1, MD[1]); }
    x += w - 2;
  }
  // near silhouettes: columns, hanging lamps, palms. Kept off the play line.
  const N = hex('#090718'), N2 = hex('#141030');
  for (const x of [40, 790]) {
    for (let y = 0; y < 330; y++) { const w = 26 + (y > 296 ? 8 : 0) + (y < 60 ? (60 - y) * 0.8 : 0); for (let i = 0; i < w; i++) near.set(x + 13 - w / 2 + i, y, i > w - 3 ? N2 : N); }
    for (let i = -150; i < 176; i++) { const a = Math.abs(((i + 200) % 188) - 94) / 94, h = 14 + (1 - Math.sqrt(1 - a * a)) * 34; for (let y = 0; y < h; y++) near.set(x + i, y, y > h - 2 ? N2 : N); }
  }
  for (const x of [330, 1180]) { near.rect(x, 0, 1, 46, N); near.poly([[x - 6, 48], [x, 40], [x + 7, 48], [x + 5, 62], [x, 68], [x - 5, 62]], N); near.rect(x - 2, 50, 5, 9, hex('#6b3a1c')); }
  for (const x of [480, 1330]) for (let f = 0; f < 9; f++) { const a = Math.PI * (0.08 + f * 0.105); for (let t = 0; t < 72; t++) { const px = x + Math.cos(a) * t, py = 330 - Math.sin(a) * t * 0.75 + t * t * 0.007; near.rect(px, py, 2, 2 + Math.round(6 * Math.sin((t / 72) * 3.14)), N); } }
  // the whole frame is multiplied by night light later, so lift the backdrops to compensate
  lift([[sky, 1.5], [far, 1.3], [mid, 1.4]], [1, 1, 0.86]);
  return { sky: sky.canvas(), far: far.canvas(), mid: mid.canvas(), near: near.canvas() };
}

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
