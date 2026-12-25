import { Buf, hex, ramp, mix, tone, lerp, clamp, hash, noise, bayer } from './pix.js';

const GLAZE = [ramp('#0c2b38 #14545f #238a87 #58c4ae'), ramp('#16204f #26398a #4766c4 #8fa8ee'), ramp('#4c2415 #8f4a22 #cf8436 #f3c56c'), ramp('#5c5360 #94867f #cdbb9b #f4e6c2')];
const STONE = ramp('#251c33 #43344a #6d5661 #9a7f77 #c6a98f #ead2ac');
const OUT = hex('#0a0716');
export const EYE = hex('#d8fff2');

// A broken tile: rotated polygon with a lit bevel, dark lower edge and star inlay.
const shard = (B, x, y, rot, pts, g, bias = 0) => {
  const c = Math.cos(rot), s = Math.sin(rot);
  const q = pts.map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
  const seg = (px, py) => { let m = 1e9, e = 0; q.forEach((a, i) => { const b = q[(i + 1) % q.length], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t); if (d < m) { m = d; e = Math.atan2(dy, dx); } }); return [m, e]; };
  B.poly(q, (px, py) => {
    const [d, e] = seg(px + 0.5, py + 0.5);
    if (d < 1.3) return tone(STONE, 0.45 + bias - Math.cos(e) * -0.32 + Math.sin(e) * 0.12);
    const lx = (px - x) * c + (py - y) * s, ly = -(px - x) * s + (py - y) * c;
    const star = Math.abs(lx) + Math.abs(ly) < 3.4 || Math.max(Math.abs(lx), Math.abs(ly)) < 2.4;
    const gz = star ? GLAZE[3] : GLAZE[g];
    return tone(gz, 0.5 + bias - (ly - lx) * 0.035);
  });
};
const smoke = (B, cx, cy, rx, ry, seed) => {
  for (let y = Math.floor(cy - ry); y < cy + ry; y++) for (let x = Math.floor(cx - rx); x < cx + rx; x++) {
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry) + (noise(x * 0.17, y * 0.17 + seed * 0.9, 5) - 0.5) * 0.7;
    if (d < 0.86) B.set(x, y, hex(d < 0.4 ? '#120d24' : d < 0.66 ? '#231a42' : '#3a2c62'));
  }
};

export const SW = 128, SH = 96, SOX = 60, SOY = 86;
// Shardling: glazed tile fragments held around a knot of shadow. Faces right.
const shardling = (p, seed) => {
  const B = new Buf(SW, SH), F = new Buf(SW, SH), X = SOX + p.x, Y = SOY, by = Y - 25 + p.y;
  const leg = (fx, fy, b) => {
    const hx = X + (b ? -4 : 3), kx = (hx + SOX + fx) / 2 + 5, ky = (by + Y + fy) / 2 - 1;
    shard(B, (hx + kx) / 2, (by + 4 + ky) / 2, Math.atan2(ky - by - 4, kx - hx), [[-7, -2.5], [6, -3.5], [8, 1], [-5, 3]], b ? 1 : 0, b ? -0.25 : 0);
    shard(B, (kx + SOX + fx) / 2, (ky + Y + fy) / 2, Math.atan2(Y + fy - ky, SOX + fx - kx), [[-7, -3], [2, -2.5], [9, 0], [0, 3]], 3, b ? -0.3 : -0.1);
  };
  leg(p.b[0], p.b[1], 1);
  smoke(B, X, by - 3, 14, 16, seed);
  shard(B, X - 9, by - 5, p.r - 0.5, [[-7, -9], [5, -6], [6, 6], [-4, 9]], 1, -0.18);
  leg(p.f[0], p.f[1], 0);
  shard(B, X + 1, by + 3, p.r + 0.2, [[-8, -5], [7, -6], [9, 3], [0, 8], [-7, 5]], 2, -0.05);
  shard(B, X + 2, by - 9, p.r, [[-10, -7], [6, -9], [11, -1], [4, 8], [-8, 6]], 0, 0.05);
  // head: a split star tile around one hollow light
  const hx = X + 11 + p.h[0], hy = by - 20 + p.h[1];
  shard(B, hx, hy, p.r * 0.6 + 0.1, [[-8, -3], [-5, -9], [1, -6], [6, -10], [8, -3], [12, 1], [6, 4], [4, 9], [-3, 6], [-8, 6]], 3, -0.02);
  B.ell(hx + 3, hy, 4, 3.4, hex('#150d28'));
  B.map(['.ee', 'eWe', 'ee.'], hx + 2, hy - 2, { e: hex('#58c9b4'), W: EYE });
  F.ell(hx + 3.5, hy, 3, 2, hex('#2a7d72')); F.set(hx + 3, hy - 1, hex('#aef5e2'));
  // blade arm
  const [sx, sy] = [X + 5, by - 8], a = p.a, L = p.l, ex = sx + Math.cos(a) * 11, ey = sy + Math.sin(a) * 11;
  shard(B, (sx + ex) / 2, (sy + ey) / 2, a, [[-7, -3], [6, -4], [7, 3], [-6, 3]], 1, 0);
  shard(B, ex + Math.cos(a + p.w) * L * 0.45, ey + Math.sin(a + p.w) * L * 0.45, a + p.w, [[-L * 0.48, -4], [L * 0.1, -6], [L * 0.62, 0], [L * 0.05, 3.5], [-L * 0.45, 4]], p.g ? 2 : 0, p.g ? 0.25 : 0.08);
  shard(B, sx - 1, sy - 2, a * 0.3, [[-6, -5], [5, -6], [7, 2], [-3, 6]], 0, 0.1);
  // loose chips orbit the shadow
  for (let i = 0; i < 4; i++) { const q = seed * 0.8 + i * 1.7; B.rect(X + Math.cos(q) * 19 - 3, by - 6 + Math.sin(q) * 15, 2, 2, GLAZE[i % 4][2]); }
  if (p.sm) for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const dx = x - sx, dy = (y - sy) * 1.1, d = Math.hypot(dx, dy), t = (Math.atan2(dy, dx) + 2) / 2.5;
    if (t < 0 || t > 1 || d > 47 || d < 47 - 17 * t) continue;
    F.set(x, y, hex(t > 0.8 ? '#e8fff8' : t > 0.5 ? '#63d6c0' : '#205a68'));
  }
  return { body: B.finish(OUT, hex('#8b9df0'), hex('#ffc67a'), 0.45), fx: F };
};
const S = (o) => ({ x: 0, y: 0, r: 0, h: [0, 0], f: [9, 0], b: [-8, 0], a: 1.0, w: 0.25, l: 27, ...o });
const SHARD = {
  heap: [S({ y: 13, r: 0.5, h: [4, 9], a: 0.35, w: 0.2, f: [12, 0], b: [-13, 0] })],
  idle: [0, 1, 1, 0].map((k) => S({ y: k, h: [0, k] })),
  walk: [0, 1, 2, 3, 4, 5].map((i) => { const c = Math.cos((i / 6) * 6.283), s = Math.sin((i / 6) * 6.283); return S({ y: Math.abs(s) * 2 - 1, r: c * 0.06, h: [1, Math.abs(c)], f: [3 + c * 11, Math.min(0, -s * 6)], b: [-2 - c * 11, Math.min(0, s * 6)], a: 1 + c * 0.15 }); }),
  wind: [S({ x: -3, y: 2, r: -0.12, a: -0.6, w: -0.9, h: [-2, 1] }), S({ x: -6, y: 4, r: -0.24, a: -1.5, w: -1.1, h: [-3, 1], l: 30, f: [8, 0], b: [-14, 0] }), S({ x: -7, y: 5, r: -0.28, a: -1.7, w: -1.2, h: [-3, 2], l: 31, g: 1, f: [8, 0], b: [-14, 0] })],
  strike: [S({ x: 9, y: 4, r: 0.24, a: 0.1, w: 0.1, l: 34, h: [4, 2], f: [20, 0], b: [-12, 0], sm: 1 }), S({ x: 10, y: 6, r: 0.3, a: 0.6, w: 0.2, l: 30, h: [4, 4], f: [20, 0], b: [-12, 0] }), S({ x: 6, y: 5, r: 0.2, a: 0.9, w: 0.2, h: [3, 3], f: [16, 0], b: [-10, 0] })],
  hurt: [S({ x: -6, y: 1, r: -0.35, h: [-7, 2], a: 1.9, w: 0.7 }), S({ x: -4, y: 4, r: -0.2, h: [-4, 4], a: 1.6, w: 0.5 })],
};

export const MW = 84, MH = 72, MOX = 42, MOY = 38;
// Wick-moth: loom-patterned wings around a stolen lantern flame. Faces right.
const moth = (ph, glow) => {
  const B = new Buf(MW, MH), F = new Buf(MW, MH), lift = [-1, -0.35, 0.45, 0][ph], RED = ramp('#2a0f26 #5a1c35 #93323c #ce6a45 #f0b069');
  const wing = (far) => {
    const w = far ? 24 : 30, k = far ? -0.22 : 0, base = MOX - 2 + (far ? 5 : 0), y0 = MOY - 5;
    for (let i = 0; i < w; i++) {
      const u = i / w, x = base - i + (far ? 4 : 0), cy = y0 + lift * i * 0.85 + u * u * 5, half = 3 + Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62) * 13 * (1 - u * 0.35) * Math.sqrt(1 - u ** 4);
      for (let j = -half; j < half * (0.9 + 0.35 * u); j++) {
        const v = j / half, dia = Math.abs(((i + 3) % 12) - 6) + Math.abs(((Math.round(j) + 24) % 10) - 5);
        let c = tone(RED, 0.62 - v * 0.24 + k - u * 0.1);
        if (dia < 2) c = hex('#f3dfae'); else if (dia < 3.6) c = hex(far ? '#1b4a58' : '#2a8583');
        if (Math.abs(v) > 0.84 || u > 0.93) c = tone(RED, 0.15 + (v < 0 ? 0.35 : 0));
        if (far) c = mix(c, RED[0], 0.4);
        B.set(x, cy + j, c);
      }
    }
  };
  wing(1);
  B.ell(MOX + 2, MOY + 7, 6, 9, (x, y, u, v) => tone(ramp('#5c2a1c #a8591f #e9a13a #ffe08a #fff6d0'), 0.75 - Math.hypot(u, v) * 0.6 + glow * 0.3));
  for (let j = 0; j < 4; j++) B.line(MOX - 4, MOY + 2 + j * 4, MOX + 7, MOY + 3 + j * 4, hex('#3b1d1f'));
  F.ell(MOX + 2, MOY + 7, 4 + glow * 3, 6 + glow * 3, hex(glow ? '#c8761f' : '#6e3b12'));
  B.ell(MOX + 3, MOY - 5, 6, 6, (x, y, u, v) => tone(STONE, 0.55 + u * 0.25 - v * 0.25 + (hash(x, y) - 0.5) * 0.25));
  B.ell(MOX + 8, MOY - 8, 4, 4, (x, y, u, v) => tone(STONE, 0.6 + u * 0.2 - v * 0.2));
  B.map(['eW', 'We'], MOX + 9, MOY - 9, { e: hex('#58c9b4'), W: EYE });
  B.line(MOX + 10, MOY - 11, MOX + 18, MOY - 19, STONE[4]); B.line(MOX + 8, MOY - 11, MOX + 12, MOY - 21, STONE[3]);
  B.set(MOX + 18, MOY - 20, hex('#f0b069')); B.set(MOX + 12, MOY - 22, hex('#f0b069'));
  wing(0);
  return { body: B.finish(OUT, hex('#8b9df0'), hex('#ffc67a'), 0.4), fx: F };
};

export const BW = 168, BH = 172, BOX = 84, BOY = 160;
// The Knocking Gate: a doorway that tore itself out of the wall. `open` 0..1, `rage` cracks it.
const gate = (open, rage, fr) => {
  const B = new Buf(BW, BH), F = new Buf(BW, BH), cx = BOX, base = BOY - 12, W = 45, top = BOY - 138;
  smoke(B, cx, BOY - 10, 58, 17, fr * 1.3);
  // masonry block with a ruined top edge
  for (let y = top; y < base + 4; y++) for (let x = cx - W - 6; x < cx + W + 6; x++) {
    const e = Math.abs(x + 0.5 - cx), ru = noise(x * 0.12, 3, 7) * 16 + (x > cx + 14 ? 9 : 0) + rage * noise(x * 0.3, 9, 2) * 10;
    const sideR = noise(y * 0.16, x > cx ? 1 : 2, 8) * 7;
    if (y < top + ru || e > W + 6 - sideR || (y > base - 6 && noise(x * 0.2, y * 0.2, fr) < 0.45)) continue;
    const row = Math.floor((y - top) / 9), off = row % 2 ? 8 : 0, mx = (x + off + 200) % 17, my = (y - top) % 9;
    let t = 0.56 + ((x - cx) / W) * 0.2 - ((y - top) / 140) * 0.16 + (hash(Math.floor((x + off + 200) / 17), row, 4) - 0.5) * 0.2 + (noise(x * 0.4, y * 0.4, 3) - 0.5) * 0.14;
    if (mx === 0 || my === 0) t -= 0.26; else if (my === 1 || mx === 16) t += 0.1;
    B.set(x, y, tone(STONE, t, x, y, 0.4));
  }
  // glazed frieze and jamb panels
  const zl = (x, y) => {
    const u = ((x + 400) % 14) - 6.5, v = ((y + 400) % 14) - 6.5, au = Math.abs(u), av = Math.abs(v), sq = Math.max(au, av), di = (au + av) * 0.72;
    const st = Math.min(sq, di), g = st < 2 ? GLAZE[2] : st < 4.2 ? GLAZE[0] : au + av > 10.5 ? GLAZE[1] : GLAZE[3];
    return tone(g, Math.abs(st - 4.4) < 0.45 ? 0.1 : 0.62 + (x - cx) * 0.003 - (hash(Math.floor((x + 400) / 14), Math.floor((y + 400) / 14)) * 0.28));
  };
  for (let y = top + 24; y < base - 10; y++) for (let x = cx - W + 1; x < cx + W - 1; x++) {
    const e = Math.abs(x + 0.5 - cx), fr_ = y < top + 40;
    if ((fr_ || e > 32) && noise(x * 0.14, y * 0.14, 21) > 0.27 + rage * 0.12) B.set(x, y, y === top + 24 || y === top + 39 ? STONE[1] : zl(x, y));
  }
  // horseshoe opening
  const ay = top + 72, R = 28, inside = (x, y) => { const dx = x + 0.5 - cx, dy = y - ay; return dy < 12 ? Math.hypot(dx, dy) < R : Math.abs(dx) < 23 + 0 * dy && y < base - 1; };
  for (let y = ay - R - 6; y < base; y++) for (let x = cx - 36; x < cx + 36; x++) {
    if (inside(x, y)) {
      const n = noise(x * 0.09 + fr * 0.4, y * 0.09 - fr * 0.3, 31), s = hash(x, y, 77);
      B.set(x, y, s > 0.992 ? hex('#a9d9e8') : hex(n > 0.68 ? '#3d2f78' : n > 0.5 ? '#241d52' : n > 0.3 ? '#151238' : '#0c0a24'));
    } else {
      const dx = x + 0.5 - cx, d = Math.hypot(dx, y - ay);
      if ((y < ay + 13 && d < R + 6) || (y >= ay + 12 && Math.abs(dx) < 28)) {
        const vs = Math.floor(((Math.atan2(y - ay, dx) + 4) * 11) / 3.14) % 2;
        B.set(x, y, y < ay + 13 ? tone(vs ? GLAZE[2] : STONE, (vs ? 0.52 : 0.72) + dx * 0.004 - (d > R + 4.6 || d < R + 1 ? 0.25 : 0)) : tone(STONE, 0.75 - (Math.abs(dx) < 24 ? 0.4 : 0)));
      }
    }
  }
  // keyhole eye
  const ew = lerp(3, 9, open), eh = 13, blink = fr === 3 ? 0.35 : 1;
  const eye = (x, y) => { const dx = Math.abs(x + 0.5 - cx), dy = (y + 0.5 - ay) / blink; return Math.hypot(dx, dy) < ew || (dy > 0 && dy < ew + 14 && dx < ew * 0.38 + dy * 0.22); };
  for (let y = ay - eh; y < ay + 32; y++) for (let x = cx - 16; x < cx + 16; x++) if (eye(x, y)) {
    const core = Math.hypot(x + 0.5 - cx, y - ay) < ew * 0.62;
    B.set(x, y, hex(core ? '#f4fff9' : rage ? '#ff9d86' : '#8ff0dc')); F.set(x, y, hex(core ? '#9be8d8' : rage ? '#b13a45' : '#2f9c8c'));
  }
  // cedar door leaves swing back as it wakes
  for (const s of [-1, 1]) {
    const lw = Math.round(lerp(21, 5, open));
    for (let y = ay - R; y < base - 1; y++) for (let i = 0; i < lw; i++) {
      const x = s < 0 ? cx - 24 + i : cx + 23 - i;
      if (!inside(x, y)) continue;
      const pl = Math.floor((i / lw) * 4), yy = y - ay + R;
      let c = tone(ramp('#24121c #4a2622 #7a4129 #a8653a'), 0.55 + s * 0.1 + (hash(pl, 1, s + 2) - 0.5) * 0.2 + (noise(i, y * 0.12, 6) - 0.5) * 0.3 - ((i * 4) / lw - pl < 0.2 ? 0.3 : 0));
      if (yy % 13 < 2) c = tone(ramp('#24121c #4a2622 #7a4129'), 0.4);
      if (yy % 13 === 6 && Math.floor((i / lw) * 8) % 2 === 1) c = hex('#e2a53a');
      B.set(x, y, c);
    }
  }
  if (rage) for (const [x0, y0, sd] of [[cx - 38, top + 50, 1], [cx + 36, top + 66, 2], [cx - 22, top + 22, 3]]) {
    let x = x0, y = y0;
    for (let i = 0; i < 34; i++) { x += Math.round((hash(i, sd) - 0.5) * 3); y++; if (B.get(x, y)) { B.set(x, y, hex('#ff8d7d')); F.set(x, y, hex('#a8323f')); } }
  }
  return { body: B.finish(OUT, hex('#8b9df0'), hex('#ffc67a'), 0.4), fx: F };
};

export const GW = 72, GH = 64, GOX = 36, GOY = 32;
// Stone hands: 'palm' slams flat, 'fist' knocks, 'blade' scythes along the ground.
const hand = (kind, hot) => {
  const B = new Buf(GW, GH), F = new Buf(GW, GH);
  const blk = (cx, cy, rx, ry, b = 0) => {
    for (let y = Math.floor(cy - ry); y < cy + ry; y++) for (let x = Math.floor(cx - rx); x < cx + rx; x++) {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, d = u ** 4 + v ** 4;
      if (d > 1) continue;
      B.set(x, y, tone(STONE, 0.56 + b + u * 0.14 - v * 0.3 - (d > 0.72 ? 0.16 : 0) + (noise(x * 0.3, y * 0.3, 12) - 0.5) * 0.28, x, y, 0.4));
    }
  };
  const band = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (B.get(x, y)) { const a = (y - y0) % (h - 1) === 0; B.set(x, y, a ? hex('#a8671f') : tone((x + y) % 6 < 3 ? GLAZE[0] : GLAZE[3], 0.7 - (x - x0) / w * 0.3)); } };
  const c = GOX, m = GOY;
  if (kind === 'palm') { smoke(B, c, m - 18, 12, 13, 2); blk(c, m, 19, 10); band(c - 14, m - 9, 28, 5); for (let i = 0; i < 4; i++) blk(c - 20 + i * 12, m + 13, 6, 10, i * 0.03 - 0.03); blk(c + 25, m + 4, 6, 9, 0.02); }
  if (kind === 'fist') { smoke(B, c + 20, m, 15, 12, 3); blk(c + 2, m, 16, 16); band(c + 10, m - 15, 5, 30); for (let i = 0; i < 4; i++) blk(c - 14 + (i % 3 ? 0 : 2), m - 13 + i * 8.6, 8, 5, 0.04 - i * 0.05); blk(c - 3, m - 1, 7, 10, 0.08); }
  if (kind === 'blade') { smoke(B, c + 24, m, 11, 11, 4); blk(c + 9, m, 17, 11); band(c + 16, m - 10, 5, 21); for (let i = 0; i < 4; i++) blk(c - 17 - (i === 1 || i === 2 ? 4 : 0), m - 9 + i * 6.4, 16, 4, 0.05 - i * 0.05); blk(c + 2, m - 13, 9, 5, 0.1); }
  if (hot) for (let i = 0; i < GW * GH; i++) if (B.d[i]) { const x = i % GW, y = (i / GW) | 0; if (noise(x * 0.22, y * 0.22, 40) > 0.68) { B.d[i] = hex(hot === 1 ? '#ffd58a' : '#ff8d7d'); F.d[i] = hex(hot === 1 ? '#7a4a18' : '#6e2030'); } }
  return { body: B.finish(OUT, hex('#8b9df0'), hex('#ffc67a'), 0.4), fx: F };
};

const cv = (f) => ({ img: f.body.canvas(), fx: f.fx.canvas() });
export const bakeFoes = () => {
  const shardlings = {};
  let n = 0;
  for (const k in SHARD) shardlings[k] = SHARD[k].map((p) => cv(shardling(p, n++)));
  return {
    shardling: shardlings,
    moth: [0, 1].map((g) => [0, 1, 2, 3].map((i) => cv(moth(i, g)))),
    gate: { shut: [0, 1, 2, 3].map((i) => cv(gate(0.18, 0, i))), open: [0, 1, 2, 3].map((i) => cv(gate(1, 1, i))), daze: [0, 1].map((i) => cv(gate(0.75, 0, i))) },
    hand: Object.fromEntries(['palm', 'fist', 'blade'].map((k) => [k, [0, 1, 2].map((h) => cv(hand(k, h)))])),
  };
};
