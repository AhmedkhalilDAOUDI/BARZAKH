// How the Casablanca rooms look. Painted rooms are pictures in assets/casa, cut by tools/cut-casa.py; their collision in rooms.js was fitted to them.
// The back lane and the terraces go the other way: their collision came first, and pieces from the same sheets are laid on it here.
import { ROWS } from './cast.js';
import { paint, kit as house, C } from './world.js';
import { ROOMS } from './rooms.js';
import { G, MAP, WORLD_W, SOLIDS, LEDGES } from './level.js';

const PAINTED = ['spice', 'cafe', 'cellar', 'shop', 'riad', 'sixth', 'flat', 'canteen', 'bab', 'marche', 'ville', 'twin', 'cathedrale', 'corniche', 'cfc'];
const KIT = ['door', 'gate', 'shutter', 'lattice', 'plank', 'slab', 'stone', 'cope', 'crates', 'barrels', 'sacks', 'plant', 'bloom', 'lantern', 'awning', 'merlon', 'ladder', 'rope', 'holds', 'rubble'];
export const pics = {};
// what the picture of a room in one of the six regions is called; the sheets spell two regions out
const LONG = { chaouen: 'chefchaouen', desert: 'erg-chebbi' }, file = (id) => id.replace(/^\w+/, (r) => LONG[r] || r);
const fetchAll = (dir, names) => names.map(([k, f]) => { const im = pics[k] = new Image(); im.src = `assets/${dir}/${f}.png`; return im.decode(); });
export const loadQuarter = () => Promise.all([...fetchAll('casa', [...PAINTED, ...KIT.map((k) => 'kit-' + k), 'people', 'folk', 'crew', 'animals'].map((k) => [k, k])),
  ...fetchAll('regions', [...ROOMS.filter((m) => m.id === 'casa' || m.region !== 'casa').map((m) => [m.id, file(m.id)]), ['people2', 'people'], ['wildlife', 'wildlife'], ['faces', 'faces'], ['keepsakes', 'keepsakes'], ['morocco', 'morocco']]), ...fetchAll('.', [['vfx', 'vfx']])]);

// painted portraits, silent and speaking, in the order tools/cut-regions.py lays them down
const FACES = ['hassan', 'zahra', 'allal', 'driss', 'mehdi', 'ghita', 'yamina', 'abdeslam', 'rhimou', 'larbi', 'rachid', 'tamou', 'hammou', 'itto', 'bilmawen', 'moha', 'zineb', 'salem', 'zhor', 'maalem', 'guerrab', 'rahma', 'aghali'];
export const hasFace = (id) => FACES.includes(id);
export const drawPortrait = (g, id, open) => { g.clearRect(0, 0, 84, 88); g.drawImage(pics.faces, open ? 84 : 0, FACES.indexOf(id) * 88, 84, 88, 0, 0, 84, 88); };

// people with their own sprites: waiting, shifting, talking
const none = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }); // nothing of its own shines
const cell = (sheet, i, r) => { const c = document.createElement('canvas'); c.width = 84; c.height = 92; c.getContext('2d').drawImage(sheet, -i * 84, -r * 92); return { img: c, fx: none }; };
export const sitter = (id) => {
  if (!(id in ROWS)) return null;
  const r = ROWS[id]; if (r >= 20) return [0, 0, r < 24 ? 1 : 3].map((i) => cell(pics.folk, i, r - 20));
  return [0, 1, 2].map((i) => cell(r < 5 ? pics.people : pics.people2, i, r % 5 + (r > 9 ? 5 : 0)));
};
const crew = []; // the night crew: waiting (2), walking (3), talking to the right (1) and the left (2)
export const crewman = (row) => (crew[row] ||= Array.from({ length: 8 }, (_, i) => cell(pics.crew, i, row)));

const WALLS = {
  back: () => {
    house.building(0, 232, 96, C.plaster, { dado: 44, dc: C.blue }); house.building(232, 214, 150, C.rose, { dado: 40, dc: C.teal, flat: 1 }); house.building(446, 270, 60, C.ochre, { dado: 42, dc: C.brick }); house.building(716, 184, 120, C.plaster, { dado: 44, flat: 1 });
    house.laundry(236, 128, 446, 116);
  },
  terraces: () => { house.building(0, 640, 372, C.plaster, { flat: 1 }); house.building(640, 330, 372, C.rose, { flat: 1 }); house.building(0, 124, 286, C.ochre, { dado: 30, dc: C.teal }); house.building(552, 126, 264, C.plaster, { dado: 34, dc: C.blue }); house.building(678, 156, 218, C.rose, { dado: 34, dc: C.teal }); house.building(1052, 134, 18, C.plaster, { flat: 1 }); house.building(970, 270, 120, C.ochre, { dado: 40, dc: C.brick }); house.laundry(124, 300, 236, 306); },
};
// [piece, middle x, foot y, mirrored]
const DRESS = {
  back: [['shutter', 150, 250], ['lattice', 190, 340], ['shutter', 280, 262], ['shutter', 400, 262], ['lattice', 480, 206], ['shutter', 800, 246], ['bloom', 118, 400], ['barrels', 412, 400], ['plant', 292, 400], ['sacks', 474, 400], ['crates', 868, 400], ['plant', 662, 250], ['awning', 330, 330],
    ['lantern', 230, 330], ['lantern', 430, 320, 1], ['lantern', 790, 330, 1], ['lantern', 600, 90, 1]],
  terraces: [['plant', 130, 400], ['crates', 258, 400], ['plant', 586, 400], ['shutter', 740, 330], ['lattice', 790, 372], ['bloom', 856, 400], ['shutter', 1070, 300], ['shutter', 1200, 300], ['sacks', 805, 210], ['lantern', 1130, 320, 1], ['barrels', 940, 400]],
};
// Laid on the canvas once the walls are painted.
function dress(img, lights) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0);
  const put = (k, x, y, flip) => { const im = pics['kit-' + k]; g.save(); g.translate(Math.round(x), y - im.height); if (flip) g.scale(-1, 1); g.drawImage(im, -(im.width >> 1), 0); g.restore(); };
  // one piece repeated over a rectangle and cut off at its edge
  const fill = (k, x, y, w, h) => { const im = pics['kit-' + k]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let j = 0; j < h; j += im.height) for (let i = 0; i < w; i += im.width) g.drawImage(im, x + i, y + j); g.restore(); };
  for (const [k, x, y, flip] of DRESS[MAP.id]) { put(k, x, y, flip); if (k === 'lantern') lights.push({ x: x + (flip ? -8 : 8), y: y - 14, r: 112, k: 0.9, beat: 1 }); }
  for (const d of MAP.doors) { put(d.id.length % 2 ? 'gate' : 'door', d.x, d.y || G); lights.push({ x: d.x, y: (d.y || G) - 40, r: 74, k: 0.6 }); }
  for (const s of SOLIDS) if (s.art) { fill('stone', s.x, s.y, s.w, s.h); fill('slab', s.x, s.y, s.w, 18); }
  for (const l of LEDGES) { fill('slab', l.x, l.y, l.w, 18); for (const x of [l.x + 8, l.x + l.w - 12]) { g.fillStyle = '#4a2c1c'; g.fillRect(x, l.y + 18, 4, 9); } }
  for (const q of MAP.climbs) fill({ ladder: 'ladder', rope: 'rope', rough: 'holds' }[q.k], q.x - (pics['kit-' + { ladder: 'ladder', rope: 'rope', rough: 'holds' }[q.k]].width >> 1), q.y, pics['kit-' + { ladder: 'ladder', rope: 'rope', rough: 'holds' }[q.k]].width, q.y1 - q.y);
  fill('cope', 0, G, WORLD_W, 30); g.fillStyle = '#1a1420'; g.fillRect(0, G + 30, WORLD_W, 50);
  return { img: c, lights, fx: none, fires: [] };
}

export const paintRoom = () => {
  if (pics[MAP.id]) {
    let img = pics[MAP.id]; const up = img.height - 480, more = [...MAP.climbs.filter((q) => q.show).map((q) => [pics['kit-' + q.k], q.x, q.y, q.y1 - q.y]), ...LEDGES.filter((l) => l.art).map((l) => [pics['kit-' + l.art], l.x + l.w / 2, l.y, pics['kit-' + l.art].height, l.w])];
    if (more.length) { // the few ways up that the picture itself does not have
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); img = c;
      for (const [im, x, y, h, w = im.width] of more) { g.save(); g.beginPath(); g.rect(Math.round(x - w / 2), y + up, w, h); g.clip(); for (let j = 0; j < h; j += im.height) for (let i = 0; i < w; i += im.width) g.drawImage(im, Math.round(x - w / 2) + i, y + up + j); g.restore(); }
    }
    return { img, up, fx: none, fires: [], lights: (MAP.glow || []).map(([x, y, r]) => ({ x, y, r, k: 0.55, beat: 1 })) };
  }
  const { img, lights } = paint(WALLS[MAP.id]); return dress(img, lights.slice());
};
