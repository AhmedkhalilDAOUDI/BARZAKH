// How the Casablanca rooms look. Painted rooms are pictures in assets/casa, cut by tools/cut-casa.py; their collision in rooms.js was fitted to them.
// The back lane and the terraces go the other way: their collision came first, and pieces from the same sheets are laid on it here.
import { paint, kit as house, C } from './world.js';
import { hex, hash } from './pix.js';
import { G, MAP, WORLD_W, SOLIDS, LEDGES } from './level.js';

const PAINTED = ['spice', 'cafe', 'cellar', 'shop', 'riad', 'sixth', 'flat', 'canteen'];
const KIT = ['door', 'gate', 'shutter', 'lattice', 'plank', 'slab', 'stone', 'cope', 'crates', 'barrels', 'sacks', 'plant', 'bloom', 'lantern', 'awning', 'merlon', 'ladder', 'rope', 'holds', 'rubble'];
export const pics = {};
export const loadQuarter = () => Promise.all([...PAINTED, ...KIT.map((k) => 'kit-' + k), 'people', 'animals'].map((k) => { const im = pics[k] = new Image(); im.src = `assets/casa/${k}.png`; return im.decode(); }));

// people with their own sprites: waiting, shifting, talking
const ROWS = { fatna: 0, jilali: 1, idder: 2, batoul: 3, samira: 4 };
const none = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }); // nothing of its own shines
export const sitter = (id) => {
  if (!(id in ROWS)) return null;
  return [0, 1, 2].map((i) => { const c = document.createElement('canvas'); c.width = 84; c.height = 92; c.getContext('2d').drawImage(pics.people, -i * 84, -ROWS[id] * 92); return { img: c, fx: none }; });
};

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
  if (pics[MAP.id]) return { img: pics[MAP.id], fx: none, fires: [], lights: MAP.glow.map(([x, y, r]) => ({ x, y, r, k: 0.55, beat: 1 })) };
  const { img, lights } = paint(WALLS[MAP.id]); return dress(img, lights.slice());
};
