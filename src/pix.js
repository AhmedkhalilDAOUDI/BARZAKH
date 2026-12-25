// Hard-edged pixel rasteriser. All game art is painted through this buffer, never
// through canvas arcs or strokes, so no antialiased edge ever reaches the screen.
export const hex = (s) => {
  const n = parseInt(s.slice(1), 16);
  return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
};
export const ramp = (s) => s.split(' ').map(hex);
export const mix = (a, b, t) => {
  const f = (sh) => Math.round(((a >>> sh) & 255) * (1 - t) + ((b >>> sh) & 255) * t) << sh;
  return (0xff000000 | f(16) | f(8) | f(0)) >>> 0;
};
export const hash = (x, y = 0, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const noise = (x, y, s = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const l = (p, q, t) => p + (q - p) * t;
  return l(l(hash(xi, yi, s), hash(xi + 1, yi, s), a), l(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), a), b);
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => (BAYER[(x & 3) + ((y & 3) << 2)] + 0.5) / 16;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
// Pick a tone from a ramp; `d` is how much ordered dither softens the band edge.
export const tone = (r, t, x = 0, y = 0, d = 0) =>
  r[clamp(Math.floor(t * r.length + (d ? (bayer(x, y) - 0.5) * d : 0)), 0, r.length - 1)];

export class Buf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  set(x, y, c) {
    x = Math.floor(x); y = Math.floor(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = typeof c === 'function' ? c(x, y) : c;
  }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  poly(pts, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], cy = y + 0.5;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= cy) !== (b[1] <= cy)) xs.push(a[0] + ((cy - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const l = Math.round(xs[k]), r = Math.round(xs[k + 1]);
        for (let x = l; x < r; x++) this.set(x, y, typeof c === 'function' ? c(x, y, (x - l + 0.5) / (r - l)) : c);
      }
    }
  }
  ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      if (u * u + v * v <= 1) this.set(x, y, typeof c === 'function' ? c(x, y, u, v) : c);
    }
  }
  line(x0, y0, x1, y1, c, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), steep = Math.abs(y1 - y0) > Math.abs(x1 - x0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n), y = Math.round(y0 + ((y1 - y0) * i) / n);
      for (let k = 0; k < th; k++) this.set(x + (steep ? k : 0), y + (steep ? 0 : k), typeof c === 'function' ? c(x, y, i / n, k) : c);
    }
  }
  map(rows, x, y, pal, flip) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) this.set(x + (flip ? r.length - 1 - i : i), y + j, c); } });
  }
  blit(b, x, y, flip) {
    for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const c = b.d[j * b.w + i]; if (c) this.set(x + (flip ? b.w - 1 - i : i), y + j, c); }
  }
  // Rim light on the silhouette, then a dark contour just outside it.
  finish(out, back, front, k = 0.5) {
    const src = this.d.slice(), at = (x, y) => (x >= 0 && y >= 0 && x < this.w && y < this.h ? src[y * this.w + x] : 0);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = at(x, y);
      if (c) {
        if (back && !at(x - 1, y)) this.set(x, y, mix(c, back, k));
        else if (front && (!at(x + 1, y) || !at(x, y - 1))) this.set(x, y, mix(c, front, k * 0.8));
      } else if (out && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.set(x, y, out);
    }
    return this;
  }
  canvas() {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h), 0, 0);
    return c;
  }
}
