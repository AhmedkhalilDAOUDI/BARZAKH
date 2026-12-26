// Daylight for paintings that were made at night: an interim look until day paintings exist. The night picture is never changed.
// Works on plain RGBA bytes, so it can be tried outside a browser.
const LIFT = Uint8ClampedArray.from({ length: 256 }, (_, v) => { const u = 255 * (v / 255) ** 0.52; return 128 + (u - 128) * 1.14; });
export function daylight(d, W, H) {
  const n = W * H, l = new Uint8Array(n); let sum = 0, seen = 0;
  for (let i = 0, q = 0; i < n; i++, q += 4) { l[i] = 0.3 * d[q] + 0.59 * d[q + 1] + 0.11 * d[q + 2]; if (d[q + 3] > 128) { sum += l[i]; seen++; } }
  if (sum / Math.max(1, seen) > 105) return d; // already painted by day
  // the sky: everything dark and deep blue (a wall in moonlight is greyer) that can be reached from the top edge
  const sky = new Uint8Array(n), todo = [], blue = (i) => { const q = i * 4; return d[q + 3] < 128 || (d[q + 2] > d[q] * 1.7 + 6 && d[q + 2] > d[q + 1] + 8 && l[i] < 92); };
  const reach = (i) => { if (!sky[i] && blue(i)) { sky[i] = 1; todo.push(i); } };
  for (let x = 0; x < W; x++) reach(x);
  while (todo.length) { const i = todo.pop(), x = i % W; if (x) reach(i - 1); if (x < W - 1) reach(i + 1); if (i >= W) reach(i - W); if (i < n - W) reach(i + W); }
  // stars and wires shut in by it go too
  for (let y = 0; y < H; y++) for (let x = 0, last = -9; x < W; x++) if (sky[y * W + x] === 1) { if (x - last > 1 && x - last < 5) for (let k = last + 1; k < x; k++) if (l[y * W + k] > 60) sky[y * W + k] = 2; last = x; }
  const o = new Uint8ClampedArray(d.length);
  for (let i = 0, q = 0; i < n; i++, q += 4) {
    o[q + 3] = d[q + 3];
    if (sky[i]) {
      // hills and roofs far off stay as pale shapes in the haze
      const t = Math.min(1, i / n / 0.62), e = Math.max(-34, Math.min(8, (l[i] - 46) * 0.9)) * (sky[i] === 2 ? 0 : 1);
      o[q] = 116 + 108 * t + e; o[q + 1] = 172 + 58 * t + e; o[q + 2] = 226 + 4 * t + e * 0.6;
    } else {
      const r = LIFT[d[q]], g = LIFT[d[q + 1]], b = LIFT[d[q + 2]], m = 0.3 * r + 0.59 * g + 0.11 * b;
      o[q] = m + (r - m) * 0.9 + 14; o[q + 1] = m + (g - m) * 0.9 + 9; o[q + 2] = m + (b - m) * 0.9 - 4;
    }
  }
  return o;
}
