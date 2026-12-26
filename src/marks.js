// What can be stood on and climbed, said in one language everywhere and read off the colliders themselves, so a mark can never be wrong:
// a painted sill with a pale upper edge and a brass stop at each end for a surface, a painted ladder with brass at its sides, a bright nosing on a stair. No mark: only a picture.
import { G, MAP, LEDGES } from './level.js';
import { climbX } from './sim.js';
import { hash } from './pix.js';

export const CHALK = '#fff0c0', BRASS = '#ffc85a';
// Where tools/cut-playtest.py lays each painted piece in assets/casa/climb.png: x, y, width, height.
const KIT = { stone: [0, 0, 40, 7], wood: [0, 8, 42, 6], steel: [0, 15, 68, 6], ladder: [0, 22, 20, 16], ropes: [0, 39, 16, 15], steps: [0, 55, 16, 29], rung: [0, 85, 13, 4] };
const STEEL = ['cfc', 'ville', 'twin'];
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// One ladder or rope, row by row so that it leans with the painted one behind it.
const rail = (g, sheet, c, up, steel) => {
  const [sx, sy, w, h] = KIT[c.k === 'rope' ? 'ropes' : steel ? 'steps' : 'ladder'];
  for (let y = c.y; y < (c.base ?? c.y1); y++) g.drawImage(sheet, sx, sy + ((y - c.y) % h), w, 1, Math.round(climbX(c, y) - w / 2), y + up, w, 1);
};
export const drawRail = (g, sheet, c, up) => rail(g, sheet, c, up, STEEL.includes(MAP.id));

// Two pictures the size of the room, made once for each room and again when a new climb opens: the marks, and their outline in the colour that lights them at night.
export const marksOf = (sheet, flags, strong, up) => {
  const [img, g] = canvas(MAP.w, 480 + up), add = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y) + up, w, h); }, steel = STEEL.includes(MAP.id), climbs = MAP.climbs.filter((c) => !c.need || flags.includes(c.need));
  for (const c of climbs) if (c.k === 'ladder' || c.k === 'rope') rail(g, sheet, c, up, steel);
    else if (c.k === 'rough') { const [x, y, w, h] = KIT.rung; for (let q = c.y + 8, i = 0; q < c.y1 - 6; q += 9, i++) g.drawImage(sheet, x, y, w, h, Math.round(climbX(c, q) - w / 2 + (i % 2 ? 4 : -4)), q + up, w, h); }
  for (const l of LEDGES) {
    const [sx, sy, sw, sh] = KIT[steel ? 'steel' : MAP.indoor || l.y > G - 125 ? 'wood' : 'stone']; // counters, crates and awnings are low, and get wood; roofs and walls get stone
    for (let x = 0; x < l.w; x += sw) { const w = Math.min(sw, l.w - x); g.drawImage(sheet, sx, sy, w, sh, Math.round(l.x + x), l.y + up, w, sh); }
    for (let x = l.x; x < l.x + l.w; x += 11) if (strong || hash(x, l.y) >= 0.22) add(x, l.y, Math.min(11, l.x + l.w - x), strong ? 2 : 1, CHALK);
    if (strong) add(l.x, l.y + 2, l.w, 2, BRASS);
    for (const x of [l.x, l.x + l.w - 2]) add(x, l.y, 2, strong ? 9 : sh, BRASS);
  }
  for (const c of climbs) {
    const flat = c.k === 'stairs', half = c.k === 'rope' ? 6 : 8;
    for (let y = c.y + (flat ? 7 : 9); y < (c.base ?? c.y1) - 3; y += flat ? 9 : 12) {
      const x = climbX(c, y);
      if (flat) { add(x - 9, y, 18, strong ? 2 : 1, CHALK); add(x - 9, y + (strong ? 2 : 1), 18, 1, '#3a1f14'); add(x - 9, y + 1, 3, 2, BRASS); add(x + 6, y + 1, 3, 2, BRASS); }
      else for (const d of [-half - 1, half - 1]) { add(x + d, y, strong ? 3 : 2, strong ? 7 : 5, BRASS); add(x + d, y, strong ? 3 : 2, 1, CHALK); }
    }
  }
  const [glow, l] = canvas(img.width, img.height); l.drawImage(img, 0, 0); l.globalCompositeOperation = 'source-in'; l.fillStyle = '#8c7a5a'; l.fillRect(0, 0, glow.width, glow.height);
  if (strong) { const [c, o] = canvas(img.width, img.height), [dark, d] = canvas(img.width, img.height); d.drawImage(img, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#140c1e'; d.fillRect(0, 0, c.width, c.height); for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) o.drawImage(dark, x, y); o.drawImage(img, 0, 0); return { img: c, glow }; }
  return { img, glow };
};
