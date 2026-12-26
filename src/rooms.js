// Places are made of rooms joined by doors. The seven street maps are rooms too; the ones below belong to a region.
// Everything here is layout only. LEVEL_GRAPH.md explains it and maps the artwork.
import { SHOPS } from './shop.js';
import { G, MAPS, shell } from './maps.js';
import { REGIONS } from './regions.js';
import { DISTRICTS } from './districts.js';

const room = (o) => ({ region: 'casa', solids: [], ledges: [], veils: [], lamps: [], picks: [], folk: [], foes: [], hints: [], cats: [], doors: [], climbs: [], gates: [], finds: [], animals: [], tint: [150, 146, 194], ...o, solids: [...shell(o.w), ...(o.solids || [])] });

// A door leads to its partner and nowhere else, so leaving always returns you where you came in.
// lock: the flag that opens it. sets: the flag that using it raises, for bolts on the far side.
// glow: where the painted lanterns are, [x, y, reach].
const LIT = [212, 202, 208], step = (y, ...at) => at.map(([x, w], i) => ({ x, y: y[i], w }));
const spice = room({
  id: 'spice', w: 820, wall: 0, name: 'Spice street', tint: [122, 118, 170],
  doors: [{ id: 'sp-lane', x: 49, to: 'l-spice', t: 'Old Medina' }, { id: 'sp-cafe', x: 340, to: 'cf-out', t: 'Café' }, { id: 'sp-shop', x: 440, to: 'sh-out', t: 'Spice shop' }, { id: 'sp-back', x: 588, to: 'bk-spice', t: 'Back lane' }, { id: 'sp-up', x: 768, y: 172, to: 'tr-spice', t: 'Terraces' }],
  lamps: [{ id: 'spicelamp', x: 256, name: 'Spice street' }],
  climbs: [{ x: 191, y: 198, x1: 182, y1: 288, k: 'ladder' }, { x: 188, y: 288, x1: 209, y1: G, k: 'ladder' }],
  ledges: [
    ...step([366, 336, 310, 288], [96, 42], [116, 36], [128, 44], [136, 78]), // stone stairs to the first landing
    { x: 162, y: 198, w: 118 }, { x: 278, y: 180, w: 88 }, { x: 404, y: 198, w: 52 }, { x: 456, y: 208, w: 64 }, { x: 520, y: 218, w: 156 }, // over the arch, the balcony, the gallery, the footbridge
    ...step([366, 336, 308, 266], [716, 40], [708, 40], [700, 38], [660, 68]), // wooden stairs
    { x: 676, y: 196, w: 60 }, { x: 736, y: 172, w: 54 }],
  finds: [{ id: 'mark1', x: 322, y: 180 }],
  foes: [{ k: 'ghoul', x: 530 }, { k: 'ghoul', x: 690 }, { k: 'caller', x: 600, y: 218 }],
  hints: [{ x0: 170, x1: 226, t: 'Hold {up} to climb   Let go: {jump}' }],
  animals: [{ k: 'donkey', x: 640, w: 60 }, { k: 'cat', x: 215, y: 198, w: 26 }, { k: 'pigeon', x: 480, y: 208, w: 16 }],
  glow: [[105, 276, 70], [373, 236, 100], [470, 316, 80], [689, 316, 80], [555, 170, 60], [449, 140, 60]],
});
const back = room({
  id: 'back', w: 1194, name: 'Back lane',
  doors: [{ id: 'bk-spice', x: 48, to: 'sp-back', t: 'Spice street' }, { id: 'bk-riad', x: 678, to: 'rd-back', t: 'Riad' }, { id: 'bk-lane', x: 912, to: 'l-back', t: 'Old Medina, past the bar' }, { id: 'bk-up', x: 613, y: 215, to: 'tr-back', t: 'Terraces' }],
  climbs: [{ x: 557, y: 215, y1: G, k: 'rope' }, { x: 785, y: 280, x1: 807, y1: G, k: 'stairs', base: 389 }, { x: 893, y: 104, x1: 905, y1: 210, k: 'ladder' }, { x: 1048, y: 132, x1: 1030, y1: 229, k: 'ladder' }],
  ledges: [{ x: 341, y: 362, w: 146 }, { x: 341, y: 319, w: 137 }, { x: 376, y: 280, w: 102 }, { x: 440, y: 244, w: 50 }, { x: 478, y: 215, w: 159 }, { x: 637, y: 228, w: 135 },
    { x: 768, y: 280, w: 30 }, { x: 796, y: 224, w: 50 }, { x: 846, y: 210, w: 139 }, { x: 780, y: 104, w: 150 }, { x: 983, y: 229, w: 101 }, { x: 1016, y: 132, w: 46 }, { x: 1060, y: 114, w: 42 }, { x: 1100, y: 104, w: 78 }],
  animals: [{ k: 'cat', x: 520, y: 215, w: 20 }, { k: 'dog', x: 230, w: 60 }], foes: [{ k: 'ghoul', x: 420 }, { k: 'ghoul', x: 1040, twin: true }],
  glow: [[119, 264, 80], [314, 264, 120], [603, 127, 90], [872, 162, 80], [973, 272, 110]],
});
const terraces = room({
  id: 'terraces', w: 1194, name: 'The terraces',
  doors: [{ id: 'tr-spice', x: 100, to: 'sp-up', t: 'Spice street' }, { id: 'tr-back', x: 675, to: 'bk-up', t: 'Back lane' }, { id: 'tr-lane', x: 1090, to: 'l-roof', t: 'Roofs over the souk' }, { id: 'tr-sixth', x: 150, y: 270, to: 'sx-window', t: 'A door that nobody opens' }],
  lamps: [{ id: 'rooflamp', x: 380, name: 'The terraces' }],
  ledges: [{ x: 52, y: 270, w: 262 }, { x: 200, y: 172, w: 96 }, { x: 68, y: 182, w: 126 }, { x: 434, y: 250, w: 340 }, { x: 478, y: 141, w: 262 }, { x: 835, y: 322, w: 60 }, { x: 912, y: 296, w: 120 }],
  climbs: [{ x: 253, y: 270, y1: G, k: 'rough', need: 'hooks' }, { x: 224, y: 172, x1: 209, y1: 270, k: 'ladder' }, { x: 244, y: 172, x1: 304, y1: 270, k: 'stairs' }, { x: 470, y: 250, y1: G, k: 'ladder', show: 1 }, { x: 605, y: 141, y1: 250, k: 'ladder' },
    { x: 872, y: 322, x1: 894, y1: G, k: 'stairs' }, { x: 916, y: 296, x1: 884, y1: 322, k: 'stairs' }, { x: 978, y: 296, y1: G, k: 'rough', need: 'hooks' }],
  finds: [{ id: 'ledger', x: 700, y: 141 }, { id: 'mark2', x: 860, y: G }],
  // no demons up here: the mosque stands in plain view behind the terraces, and nobody fights in front of it
  hints: [{ x0: 205, x1: 300, t: 'Broken brick, with old iron rungs. Bare hands will not hold on it', lackflag: 'hooks' }, { x0: 205, x1: 300, t: 'The hooks bite. Hold {up} to climb', needflag: 'hooks' }],
  animals: [{ k: 'pigeon', x: 520, y: 250, w: 30 }, { k: 'pigeon', x: 560, y: 141, w: 30 }, { k: 'pigeon', x: 960, w: 40 }, { k: 'stork', x: 90, y: 270, w: 14 }, { k: 'calico', x: 760, w: 40 }],
  glow: [[139, 336, 110], [182, 205, 90], [240, 116, 80], [545, 186, 90], [623, 312, 110], [726, 312, 110], [911, 225, 90], [1057, 338, 100]],
});
const cafe = room({
  id: 'cafe', w: 480, indoor: true, tint: LIT, name: 'Fatna\'s café',
  doors: [{ id: 'cf-out', x: 30, to: 'sp-cafe', t: 'Spice street' }, { id: 'cf-down', x: 452, to: 'ce-up', t: 'Cellar', lock: 'cellarkey', deny: 'Locked. The key hangs behind Fatna\'s counter.' }],
  ledges: [...step([370, 349, 321, 307, 282, 262], [384, 44], [384, 38], [355, 48], [321, 34], [286, 36], [207, 80]), { x: 322, y: 269, w: 72 }],
  folk: [{ id: 'fatna', x: 196 }], animals: [{ k: 'cat', x: 330, w: 40 }], glow: [[94, 257, 110], [180, 257, 110], [413, 257, 110], [311, 230, 70]],
});
// Two paintings side by side: the vault under the café, then the store with its lofts. They meet at x 392.
const cellar = room({
  id: 'cellar', w: 834, indoor: true, name: 'The old cellars', tint: [168, 160, 190],
  doors: [{ id: 'ce-up', x: 38, to: 'cf-down', t: 'Café' }, { id: 'ce-out', x: 803, to: 'l-cellar', t: 'Unbolt the door', sets: 'cellarbolt' }],
  ledges: [{ x: 392, y: 266, w: 202 }, { x: 585, y: 304, w: 198 }], climbs: [{ x: 487, y: 266, y1: G, k: 'ladder' }, { x: 708, y: 304, y1: G, k: 'ladder' }],
  foes: [{ k: 'ghoul', x: 250 }, { k: 'ghoul', x: 560, twin: true }, { k: 'caller', x: 650, y: 304 }],
  glow: [[374, 300, 80], [255, 300, 90], [138, 300, 90], [590, 215, 110], [678, 215, 110]],
});
const shop = room({
  id: 'shop', w: 436, indoor: true, tint: LIT, name: 'Idder\'s spice shop',
  doors: [{ id: 'sh-out', x: 26, to: 'sp-shop', t: 'Spice street' }], folk: [{ id: 'idder', x: 250 }], animals: [{ k: 'calico', x: 360, w: 30 }], glow: [[135, 242, 110], [216, 238, 100], [160, 252, 90], [340, 300, 120]],
});
const riad = room({
  id: 'riad', w: 486, indoor: true, tint: LIT, name: 'Riad Batoul',
  doors: [{ id: 'rd-front', x: 30, to: 'l-riad', t: 'Old Medina' }, { id: 'rd-back', x: 460, to: 'bk-riad', t: 'Back lane' }, { id: 'rd-sixth', x: 354, y: 275, to: 'sx-door', t: 'Behind the carpet', lock: 'sixth', deny: 'A carpet, with a cold draught behind it. Something holds it shut from the other side.' }],
  climbs: [{ x: 376, y: 275, x1: 416, y1: G, k: 'stairs' }], ledges: [{ x: 78, y: 275, w: 318 }],
  hints: [{ x0: 398, x1: 434, t: 'Hold {up} to take the stairs' }],
  folk: [{ id: 'batoul', x: 160 }], animals: [{ k: 'calico', x: 320, w: 24 }], glow: [[242, 237, 130], [66, 281, 90], [420, 281, 90], [120, 310, 70], [180, 310, 70], [305, 310, 70]],
});
const sixth = room({
  id: 'sixth', w: 450, indoor: true, tint: [176, 168, 196], name: 'The sixth room', secret: true,
  doors: [{ id: 'sx-window', x: 205, to: 'tr-sixth', t: 'Terraces' }, { id: 'sx-door', x: 424, to: 'rd-sixth', t: 'Unhook the carpet', sets: 'sixth' }],
  climbs: [{ x: 357, y: 289, x1: 387, y1: G, k: 'stairs' }], ledges: [{ x: 246, y: 289, w: 134 }],
  hints: [{ x0: 372, x1: 402, t: 'Hold {up} to take the stairs' }],
  finds: [{ id: 'letter', x: 335, y: G }], animals: [{ k: 'calico', x: 310, y: 289, w: 30 }], glow: [[307, 231, 100], [338, 354, 90]],
});
const flat = room({
  id: 'flat', w: 305, indoor: true, tint: [196, 184, 200], name: 'Ba Jilali\'s rooms',
  doors: [{ id: 'fl-out', x: 28, to: 'l-flat', t: 'Old Medina' }], folk: [{ id: 'jilali', x: 190 }], glow: [[120, 320, 150]],
});
const canteen = room({
  id: 'canteen', w: 393, indoor: true, tint: LIT, name: 'The night canteen',
  doors: [{ id: 'cn-out', x: 26, to: 'l-canteen', t: 'Trench Road' }], folk: [{ id: 'samira', x: 262 }], glow: [[109, 285, 110], [219, 273, 110], [324, 275, 110]],
});

// The street of the first build. Its doors are the ones painted on the three night streets. The bar cuts it in two.
Object.assign(MAPS[0], {
  doors: [{ id: 'l-bab', x: 183, to: 'bm-gate', t: 'Bab Marrakech' }, { id: 'l-riad', x: 513, to: 'rd-front', t: 'Riad' }, { id: 'l-spice', x: 886, to: 'sp-lane', t: 'Spice street' }, { id: 'l-back', x: 1428, to: 'bk-lane', t: 'Back lane' }, { id: 'l-flat', x: 1916, to: 'fl-out', t: 'Ba Jilali' }, { id: 'l-roof', x: 1954, y: 202, to: 'tr-lane', t: 'Terraces' },
    { id: 'l-cellar', x: 2590, to: 'ce-out', t: 'Cellar', lock: 'cellarbolt', deny: 'Bolted from the inside.' }, { id: 'l-canteen', x: 2696, to: 'cn-out', t: 'Canteen' }],
  gates: [{ id: 'bar', x: 1290, y: -400, w: 12, h: 800, from: 1316, t: 'Lift the bar' }],
  finds: [{ id: 'mark3', x: 2350, y: G }],
  animals: [{ k: 'dog', x: 380, w: 60 }, { k: 'pigeon', x: 930, w: 30 }, { k: 'pigeon', x: 960, w: 24 }],
});
const districts = DISTRICTS(room), regional = REGIONS(room);
for (const m of MAPS) for (const k of ['doors', 'climbs', 'gates', 'finds', 'animals']) m[k] ||= [];

export const ROOMS = [...MAPS, spice, back, terraces, cafe, cellar, shop, riad, sixth, flat, canteen, ...districts, ...regional];
for (const id in SHOPS) if (SHOPS[id].x) ROOMS.find((m) => m.id === SHOPS[id].room).folk.push({ id, x: SHOPS[id].x, stall: SHOPS[id].stall });
export const mapOf = (lamp) => ROOMS.find((m) => m.lamps.some((l) => l.id === lamp)) || MAPS[0];
export const regionOf = (m) => (m.region ? MAPS.find((q) => q.id === m.region) : m);
export const doorAt = (id) => { for (const m of ROOMS) { const d = m.doors.find((q) => q.id === id); if (d) return [m, d]; } };

// The exploration map, one grid for each region. Casablanca's long street counts as three places, because the bar and the veil divide it.
export const PLAN = {
  terraces: [1, 0, 3], sixth: [0, 1, 1], spice: [1, 1, 1], back: [2, 1, 1], flat: [3, 1, 1], riad: [0, 2, 1], shop: [1, 2, 1], cafe: [2, 2, 1], cellar: [3, 2, 1], canteen: [4, 2, 1], 'casa-w': [0, 3, 2], 'casa-m': [2, 3, 2], 'casa-e': [4, 3, 1],
  'rabat-fort': [3, 0, 2], 'rabat-barber': [0, 0, 1], 'rabat-salon': [1, 0, 2], 'rabat-street': [0, 1, 4], 'rabat-store': [2, 2, 2], rabat: [0, 3, 5],
  'tangier-home': [2, 0, 2], 'tangier-depot': [0, 0, 1], 'tangier-street': [0, 1, 4], 'tangier-lighthouse': [0, 2, 2], 'tangier-cafe': [3, 2, 2], tangier: [0, 3, 5],
  'chaouen-loft': [0, 0, 1], 'chaouen-house': [1, 0, 2], 'chaouen-weaver': [3, 0, 2], 'chaouen-street': [0, 1, 5], 'chaouen-spring': [2, 2, 2], chaouen: [0, 3, 5],
  'fes-riad': [0, 0, 1], 'fes-salon': [1, 0, 1], 'fes-library': [2, 0, 2], 'fes-tannery': [4, 0, 1], 'fes-street': [0, 1, 5], fes: [0, 3, 5],
  'atlas-kitchen': [0, 0, 1], 'atlas-house': [1, 0, 1], 'atlas-cave': [2, 0, 1], 'atlas-refuge': [3, 0, 2], 'atlas-street': [0, 1, 4], atlas: [0, 3, 5],
  'desert-house': [0, 0, 1], 'desert-inn': [1, 0, 2], 'desert-hall': [3, 0, 2], 'desert-street': [0, 1, 4], 'desert-tent': [3, 2, 2], desert: [0, 3, 5],
};
// The seven districts have a map of their own, which starts at the Old Medina.
export const CITY = { corniche: [1, 0, 2], bab: [0, 1, 2], marche: [2, 1, 1], ville: [3, 1, 1], twin: [4, 1, 1], 'casa-w': [0, 2, 2], cathedrale: [2, 2, 2], cfc: [3, 3, 2] };
export const planOf = (node) => (node in CITY && node !== 'casa-w' ? CITY : PLAN);
const STREET = { 'casa-w': 'Old Medina', 'casa-m': 'The souk', 'casa-e': 'Trench Road' };
export const nodeAt = (m, x) => (m.id !== 'casa' ? m.id : x < 1290 ? 'casa-w' : x < 2388 ? 'casa-m' : 'casa-e');
const LONG = { rabat: 'Under the ramparts', tangier: 'The kasbah road', chaouen: 'The wet lanes', fes: 'The upper lane', atlas: 'The high pass', desert: 'The uncovered street' };
export const nodeName = (id) => STREET[id] || LONG[id] || ROOMS.find((m) => m.id === id).name;
// the region a place on the map belongs to
export const nodeRegion = (id) => (id in STREET ? 'casa' : ROOMS.find((m) => m.id === id).region || id);
export const LINKS = [['casa-w', 'casa-m', 'bar'], ['casa-m', 'casa-e', 'gate']];
for (const m of ROOMS) for (const d of m.doors) { const [n, e] = doorAt(d.to), a = nodeAt(m, d.x), b = nodeAt(n, e.x); if (a < b) LINKS.push([a, b, d.lock || d.sets || e.lock || e.sets]); }
// The ways out of a place, for the map: where each leads, whether it is up off the street, and what still bars it. A room nobody knows of is left out.
export const spanOf = (node) => ({ 'casa-w': [0, 1290], 'casa-m': [1290, 2388], 'casa-e': [2388, MAPS[0].w] }[node]);
export const roomOf = (node) => (node in STREET ? MAPS[0] : ROOMS.find((m) => m.id === node));
export function waysOf(node, save) {
  const m = roomOf(node), has = (k) => save.flags.includes(k), ways = [];
  if (node === 'casa-w') ways.push({ to: 'casa-m', x: 1284, y: G, shut: has('bar') ? '' : 'Barred from the far side. Another way round leads behind it.' });
  if (node === 'casa-m') ways.push({ to: 'casa-w', x: 1296, y: G, shut: has('bar') ? '' : 'The bar can be lifted from this side.' });
  if (node === 'casa-m' || node === 'casa-e') ways.push({ to: node === 'casa-m' ? 'casa-e' : 'casa-m', x: node === 'casa-m' ? 2382 : 2394, y: G, shut: save.broken.includes('gate') ? '' : 'A veil. Only Resonance breaks it.' });
  for (const d of m.doors) { const [n, e] = doorAt(d.to), to = nodeAt(n, e.x); if (nodeAt(m, d.x) === node && (to !== 'sixth' || save.rooms.includes('sixth'))) ways.push({ to, x: d.x, y: d.y || G, shut: d.lock && !has(d.lock) ? d.deny : '' }); }
  for (const c of m.climbs) if (c.need && !has(c.need)) ways.push({ x: c.x1 ?? c.x, y: c.y1, shut: 'Rough brick. It takes a mason\'s hooks to climb.' });
  return ways.sort((a, b) => a.x - b.x);
}
