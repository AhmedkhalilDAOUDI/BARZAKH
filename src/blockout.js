// Plain stand-in for a room whose artwork has not been delivered: flat shapes drawn straight from the collision data.
// shortcut: no decoration on purpose; ROOM_ART replaces it room by room as finished pictures arrive.
import { paint } from './world.js';
import { hex, mix, hash } from './pix.js';
import { G, MAP, WORLD_W, WORLD_H, SOLIDS, LEDGES } from './level.js';

// Finished pictures by room id, e.g. spice: 'assets/casa/spice.png' (room width x 480, floor line at 400).
// Add an entry only once the file is in the folder.
export const ROOM_ART = {};

export const blockout = () => paint((B, lights) => {
  const base = hex(MAP.tone), dark = hex('#0e0b1c'), lite = hex('#f3e3bf'), at = (k) => mix(base, dark, k), top = MAP.indoor ? 0 : MAP.wall;
  B.rect(0, top, WORLD_W, G - top, (x, y) => at(0.42 + ((G - y) / (G - top)) * 0.2 + (hash(x >> 1, y >> 1, 3) - 0.5) * 0.02));
  if (!MAP.indoor) B.rect(0, top, WORLD_W, 3, at(0.1));
  for (const s of SOLIDS) if (s.art) { B.rect(s.x, s.y, s.w, s.h, at(0.2)); B.rect(s.x, s.y, s.w, 3, mix(base, lite, 0.5)); }
  for (const l of LEDGES) { B.rect(l.x, l.y, l.w, 7, at(0.12)); B.rect(l.x, l.y, l.w, 2, mix(base, lite, 0.6)); }
  for (const c of MAP.climbs) for (let y = c.y; y < c.y1; y++) {
    if (c.k === 'rope') { B.rect(c.x - 1, y, 3, 1, y % 5 < 3 ? hex('#c9a86a') : hex('#7d6338')); continue; }
    if (c.k === 'ladder') { for (const q of [-8, 7]) B.rect(c.x + q, y, 2, 1, hex('#a8783f')); if ((y - c.y) % 10 === 5) B.rect(c.x - 6, y, 13, 2, hex('#c9975a')); continue; }
    for (let q = -11; q < 12; q++) if (hash((c.x + q) >> 2, y >> 1, 5) > 0.55) B.set(c.x + q, y, mix(base, lite, 0.35));
  }
  for (const d of MAP.doors) {
    const y = d.y || G; B.rect(d.x - 17, y - 66, 34, 66, mix(base, lite, 0.45)); B.rect(d.x - 14, y - 63, 28, 63, dark); B.rect(d.x + 8, y - 32, 3, 3, hex('#e2a53a'));
    lights.push({ x: d.x, y: y - 40, r: 58, k: 0.5 });
  }
  if (MAP.indoor && !MAP.haunted) for (let x = 110; x < WORLD_W; x += 200) lights.push({ x, y: 330, r: 150, k: 0.8 });
  B.rect(0, G, WORLD_W, WORLD_H - G, (x, y) => at(0.35 + ((y - G) / 80) * 0.5)); B.rect(0, G, WORLD_W, 3, mix(base, lite, 0.45));
  for (const x of [0, WORLD_W - 16]) B.rect(x, top, 8 + (x ? 8 : 0), G - top, at(0.75));
});
