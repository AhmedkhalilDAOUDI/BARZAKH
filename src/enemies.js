// Bosses and callers from the Gemini sheets, cut by tools/cut-enemies.py. Every sheet has the same four rows: waiting, first attack, second attack, hurt to fallen.
import { SW, SH, SOX, SOY } from './demons.js';

const CELL = { mule: [170, 160], ghoula: [170, 160], antaeus: [190, 180], aisha: [170, 160], boughattat: [170, 160], warden: [180, 170], caller: [96, 84] };
// Which cell plays which part of the fight. The sheets hold no steps, so walking borrows the waiting row.
const PARTS = {
  mule: { wind: [8, 12], hit: [6, 10], low: [4], up: [9], run: [4, 5], roar: [12], daze: [13, 14] },
  ghoula: { wind: [4, 8], hit: [5, 6], low: [8], up: [9], run: [9], roar: [10], daze: [13, 14] },
  antaeus: { wind: [8, 4], hit: [9, 6], low: [4], up: [5], run: [4], roar: [10], daze: [13, 14] },
  aisha: { wind: [4, 8], hit: [6, 10], low: [5], up: [5], run: [5], roar: [8], daze: [13, 14] },
  boughattat: { wind: [8, 4], hit: [9, 6], low: [4], up: [5], run: [5], roar: [8], daze: [13, 14] },
  warden: { wind: [8, 4], hit: [9, 6], low: [4], up: [10], run: [5], roar: [10], daze: [13, 14] },
};
const pics = {};
export const loadEnemies = () => Promise.all(Object.keys(CELL).map((k) => { const im = pics[k] = new Image(); im.src = `assets/enemies/${k}.png`; return im.decode(); }));
const cells = (k, w, h, dx, dy) => [...Array(16).keys()].map((i) => {
  const n = CELL[k][0], cut = (r) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(pics[k], (i % 4) * n, ((i >> 2) + r) * n, n, n, dx, dy, n, n); return c; };
  return { img: cut(0), fx: cut(4) };
});
const cast = (at, parts) => Object.fromEntries(Object.entries({ idle: [0, 1, 2, 3], walk: [0, 1, 2, 3], ...parts }).map(([k, v]) => [k, v.map((i) => at[i])]));
export const titanSheet = (k) => { const [n, sole] = CELL[k]; return { ...cast(cells(k, n, n, 0, 0), PARTS[k]), ox: n / 2, oy: sole }; };
export const callerSheet = () => cast(cells('caller', SW, SH, SOX - 48, SOY - 84), { walk: [4, 5, 6, 7], wind: [8, 8, 9], cast: [10, 11], hurt: [12, 13] });
