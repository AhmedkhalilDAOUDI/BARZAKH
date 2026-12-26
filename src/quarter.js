// How the Casablanca rooms look. Painted rooms are pictures in assets/casa, cut by tools/cut-casa.py; their collision in rooms.js was fitted to them.
import { ROWS } from './cast.js';
import { daylight } from './day.js';
import { ROOMS } from './rooms.js';
import { MAP, LEDGES } from './level.js';
import { drawRail } from './marks.js';

const PAINTED = ['spice', 'cafe', 'cellar', 'shop', 'riad', 'sixth', 'flat', 'canteen', 'bab', 'marche', 'ville', 'twin', 'cathedrale', 'corniche', 'cfc', 'back', 'terraces'];
const KIT = ['door', 'gate', 'crates', 'sacks', 'holds', 'slab', 'plank'];
export const pics = {};
// what the picture of a room in one of the six regions is called; the sheets spell two regions out
const LONG = { chaouen: 'chefchaouen', desert: 'erg-chebbi' }, file = (id) => id.replace(/^\w+/, (r) => LONG[r] || r);
const fetchAll = (dir, names) => names.map(([k, f]) => { const im = pics[k] = new Image(); im.src = `assets/${dir}/${f}.png`; return im.decode(); });
export const loadQuarter = () => Promise.all([...fetchAll('casa', [...PAINTED, ...KIT.map((k) => 'kit-' + k), 'people', 'folk', 'crew', 'animals', 'modern', 'climb', 'faces-new'].map((k) => [k, k])),
  ...fetchAll('regions', [...ROOMS.filter((m) => m.id === 'casa' || m.region !== 'casa').map((m) => [m.id, file(m.id)]), ['people2', 'people'], ['wildlife', 'wildlife'], ['faces', 'faces'], ['keepsakes', 'keepsakes'], ['morocco', 'morocco']]), ...fetchAll('.', [['vfx', 'vfx']])]);

// painted portraits, silent and speaking, in the order tools/cut-regions.py lays them down
const FACES = ['hassan', 'zahra', 'allal', 'driss', 'mehdi', 'ghita', 'yamina', 'abdeslam', 'rhimou', 'larbi', 'rachid', 'tamou', 'hammou', 'itto', 'bilmawen', 'moha', 'zineb', 'salem', 'zhor', 'maalem', 'guerrab', 'rahma', 'aghali'];
export const hasFace = (id) => FACES.includes(id);
const NEW = ['maalem', 'guerrab']; // their portraits come from the same sheet as their bodies, with one expression each
export const drawPortrait = (g, id, open) => { g.clearRect(0, 0, 84, 88); if (NEW.includes(id)) return g.drawImage(pics['faces-new'], 0, NEW.indexOf(id) * 88, 84, 88, 0, 0, 84, 88); g.drawImage(pics.faces, open ? 84 : 0, FACES.indexOf(id) * 88, 84, 88, 0, 0, 84, 88); };

// people with their own sprites: waiting, shifting, talking
const none = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }); // nothing of its own shines
const cell = (sheet, i, r) => { const c = document.createElement('canvas'); c.width = 84; c.height = 92; c.getContext('2d').drawImage(sheet, -i * 84, -r * 92); return { img: c, fx: none }; };
const SAYS = { bilmawen: 1, itto: 1, hammou: 1, ali: 1, moha: 2, zineb: 2, salem: 2 }; // the cell in which each one speaks, where the sheet puts it elsewhere
export const sitter = (id) => {
  if (!(id in ROWS)) return null;
  const r = ROWS[id]; if (r >= 44) return [0, 0, 0].map((i) => cell(pics.modern, i, r - 44)); if (r >= 20) return [0, 0, SAYS[id] ?? (r < 24 ? 1 : 3)].map((i) => cell(pics.folk, i, r - 20));
  return [0, 1, 2].map((i) => cell(r < 5 ? pics.people : pics.people2, i, r % 5 + (r > 9 ? 5 : 0)));
};
const crew = []; // the night crew: waiting (2), walking (3), talking to the right (1) and the left (2). Seven rows down, the same men on goat feet
// somebody out in the street by day: standing, then two steps
export const walker = (id) => { if (ROWS[id] >= 44) return [0, 1, 0].map((k) => cell(pics.modern, k, ROWS[id] - 44)); // the painted strides all lead with the same leg, so the standing pose is the step between
  const r = ROWS[id] - 20, i = r < 4 || (r > 15 && r < 20) ? [0, 2, 3] : [0, 1, 2]; return i.map((k) => cell(pics.folk, k, r)); };
export const crewman = (row) => (crew[row] ||= Array.from({ length: 8 }, (_, i) => cell(pics.crew, i, row)));

const canvasOf = (im) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return [c, g]; };
export const paintRoom = () => {
  let img = pics[MAP.id]; const up = img.height - 480, rails = MAP.climbs.filter((q) => q.show), more = LEDGES.filter((l) => l.art).map((l) => [pics['kit-' + l.art], l.x + l.w / 2, l.y, pics['kit-' + l.art].height, l.w]);
  if (more.length || rails.length) { // the few ways up that the picture itself does not have
    const [c, g] = canvasOf(img); img = c; for (const q of rails) drawRail(g, pics.climb, q, up);
    for (const [im, x, y, h, w = im.width] of more) { g.save(); g.beginPath(); g.rect(Math.round(x - w / 2), y + up, w, h); g.clip(); for (let j = 0; j < h; j += im.height) for (let i = 0; i < w; i += im.width) g.drawImage(im, Math.round(x - w / 2) + i, y + up + j); g.restore(); }
  }
  return { img, up, fx: none, fires: [], lights: (MAP.glow || []).map(([x, y, r]) => ({ x, y, r, k: 0.55, beat: 1 })) };
};
// The same picture by day, made the first time somebody sees it.
export const dayOf = (level) => (level.day ||= (() => { const [c, g] = canvasOf(level.img), d = g.getImageData(0, 0, c.width, c.height), o = daylight(d.data, c.width, c.height); if (o !== d.data) g.putImageData(new ImageData(o, c.width, c.height), 0, 0); return c; })());
