// Places are made of rooms joined by doors. The seven street maps are rooms too; the ones below belong to a region.
// Everything here is layout only. LEVEL_GRAPH.md explains it and lists the artwork each room is waiting for.
import { G, MAPS, shell } from './maps.js';

const room = (o) => ({ region: 'casa', solids: [], ledges: [], veils: [], lamps: [], picks: [], folk: [], foes: [], hints: [], cats: [], doors: [], climbs: [], gates: [], finds: [], animals: [], tint: [158, 152, 196], ...o, solids: [...shell(o.w), ...(o.solids || [])] });

// A door leads to its partner and nowhere else, so leaving always returns you where you came in.
// lock: the flag that opens it. sets: the flag that using it raises, for bolts on the far side.
const spice = room({
  id: 'spice', w: 1060, wall: 96, tone: '#8a5a3c', name: 'Spice street',
  doors: [{ id: 'sp-lane', x: 60, to: 'l-spice', t: 'Old Medina' }, { id: 'sp-shop', x: 300, to: 'sh-out', t: 'Spice shop' }, { id: 'sp-cafe', x: 620, to: 'cf-out', t: 'Café' }, { id: 'sp-back', x: 990, to: 'bk-spice', t: 'Back lane' }, { id: 'sp-up', x: 730, y: 130, to: 'tr-spice', t: 'Terraces' }],
  lamps: [{ id: 'spicelamp', x: 180, name: 'Spice street' }],
  climbs: [{ x: 420, y: 290, y1: G, k: 'ladder' }, { x: 540, y: 130, y1: 236, k: 'ladder' }],
  ledges: [{ x: 380, y: 290, w: 200 }, { x: 500, y: 236, w: 120 }, { x: 500, y: 130, w: 260 }, { x: 780, y: 346, w: 80 }, { x: 612, y: 290, w: 148 }],
  finds: [{ id: 'mark1', x: 730, y: 290 }], cats: [[470, 290, 1], [900, G, 0]],
  foes: [{ k: 'ghoul', x: 500 }, { k: 'ghoul', x: 830 }, { k: 'caller', x: 690, y: 290 }],
  hints: [{ x0: 380, x1: 460, t: 'Hold {up} to climb   Let go: {jump}' }],
  animals: [{ k: 'donkey', x: 880, y: G }],
});
const back = room({
  id: 'back', w: 900, wall: 60, tone: '#4f6a86', name: 'Back lane',
  doors: [{ id: 'bk-spice', x: 60, to: 'sp-back', t: 'Spice street' }, { id: 'bk-riad', x: 330, to: 'rd-back', t: 'Riad' }, { id: 'bk-lane', x: 830, to: 'l-back', t: 'Old Medina, past the bar' }, { id: 'bk-up', x: 640, y: 120, to: 'tr-back', t: 'Terraces' }],
  climbs: [{ x: 540, y: 120, y1: G, k: 'rope' }],
  ledges: [{ x: 510, y: 120, w: 160 }, { x: 590, y: 250, w: 110 }],
  solids: [{ x: 700, y: 352, w: 60, h: 48, art: 'block' }, { x: 640, y: 304, w: 60, h: 96, art: 'block' }, { x: 580, y: 352, w: 60, h: 48, art: 'block' }],
  cats: [[660, 250, 0]], foes: [{ k: 'ghoul', x: 440 }, { k: 'ghoul', x: 790, twin: true }],
});
const terraces = room({
  id: 'terraces', w: 1240, wall: 372, tone: '#6d5f86', name: 'The terraces',
  doors: [{ id: 'tr-spice', x: 60, to: 'sp-up', t: 'Spice street' }, { id: 'tr-back', x: 640, to: 'bk-up', t: 'Back lane' }, { id: 'tr-lane', x: 1160, to: 'l-roof', t: 'Roofs over the souk' }, { id: 'tr-sixth', x: 1110, y: 120, to: 'sx-window', t: 'A shuttered window' }],
  lamps: [{ id: 'rooflamp', x: 200, name: 'The terraces' }],
  solids: [{ x: 360, y: 352, w: 90, h: 48, art: 'block' }, { x: 450, y: 304, w: 80, h: 96, art: 'block' }, { x: 530, y: 352, w: 60, h: 48, art: 'block' }],
  ledges: [{ x: 560, y: 256, w: 110 }, { x: 700, y: 210, w: 120 }, { x: 980, y: 120, w: 180 }],
  climbs: [{ x: 1000, y: 120, y1: G, k: 'rough', need: 'hooks' }],
  finds: [{ id: 'ledger', x: 780, y: 210 }, { id: 'mark2', x: 900, y: G }], cats: [[330, G, 1], [1060, 120, 0]],
  // no demons up here: the mosque stands in plain view behind the terraces, and nobody fights in front of it
  hints: [{ x0: 950, x1: 1050, t: 'Rough old brick, all edges. Bare hands will not hold on it', lackflag: 'hooks' }, { x0: 950, x1: 1050, t: 'The hooks bite. Hold {up} to climb', needflag: 'hooks' }],
  animals: [{ k: 'pigeon', x: 500, y: 304 }, { k: 'gull', x: 1080, y: 120 }],
});
const cafe = room({
  id: 'cafe', w: 480, indoor: true, tone: '#5c4030', name: 'Fatna\'s café',
  doors: [{ id: 'cf-out', x: 60, to: 'sp-cafe', t: 'Spice street' }, { id: 'cf-down', x: 420, to: 'ce-up', t: 'Cellar', lock: 'cellarkey', deny: 'Locked. The key hangs behind Fatna\'s counter.' }],
  folk: [{ id: 'fatna', x: 240, look: 'zahra' }], cats: [[330, G, 1]],
});
const cellar = room({
  id: 'cellar', w: 1000, indoor: true, tone: '#33303f', name: 'The old cellars', haunted: true, tint: [120, 116, 160],
  doors: [{ id: 'ce-up', x: 60, to: 'cf-down', t: 'Café' }, { id: 'ce-out', x: 930, to: 'l-cellar', t: 'Unbolt the door', sets: 'cellarbolt' }],
  solids: [{ x: 300, y: 352, w: 120, h: 48, art: 'block' }, { x: 640, y: 352, w: 50, h: 48, art: 'block' }],
  foes: [{ k: 'ghoul', x: 240 }, { k: 'ghoul', x: 560, twin: true }, { k: 'caller', x: 780 }],
});
const shop = room({
  id: 'shop', w: 420, indoor: true, tone: '#6b4a2c', name: 'Idder\'s spice shop',
  doors: [{ id: 'sh-out', x: 60, to: 'sp-shop', t: 'Spice street' }], folk: [{ id: 'idder', x: 270, look: 'hassan' }],
});
const riad = room({
  id: 'riad', w: 620, indoor: true, tone: '#41685f', name: 'Riad Batoul',
  doors: [{ id: 'rd-front', x: 60, to: 'l-riad', t: 'Old Medina' }, { id: 'rd-back', x: 560, to: 'bk-riad', t: 'Back lane' }, { id: 'rd-sixth', x: 530, y: 250, to: 'sx-door', t: 'Behind the carpet', lock: 'sixth', deny: 'A carpet, with a cold draught behind it. Something holds it shut from the other side.' }],
  climbs: [{ x: 420, y: 250, y1: G, k: 'ladder' }], ledges: [{ x: 380, y: 250, w: 220 }],
  folk: [{ id: 'batoul', x: 240, look: 'rahma' }], cats: [[150, G, 0]],
});
const sixth = room({
  id: 'sixth', w: 380, indoor: true, tone: '#574a63', name: 'The sixth room', secret: true,
  doors: [{ id: 'sx-window', x: 60, to: 'tr-sixth', t: 'Terraces' }, { id: 'sx-door', x: 320, to: 'rd-sixth', t: 'Unhook the carpet', sets: 'sixth' }],
  finds: [{ id: 'letter', x: 190, y: G }],
});
const flat = room({
  id: 'flat', w: 380, indoor: true, tone: '#5a5548', name: 'Ba Jilali\'s rooms',
  doors: [{ id: 'fl-out', x: 60, to: 'l-flat', t: 'Old Medina' }], folk: [{ id: 'jilali', x: 250, look: 'allal' }],
});
const canteen = room({
  id: 'canteen', w: 420, indoor: true, tone: '#4a5560', name: 'The night canteen',
  doors: [{ id: 'cn-out', x: 60, to: 'l-canteen', t: 'Trench Road' }], folk: [{ id: 'samira', x: 260, look: 'zahra' }],
});

// The street of the first build. Its doors were already painted on the houses. The bar cuts it in two.
Object.assign(MAPS[0], {
  doors: [{ id: 'l-riad', x: 495, to: 'rd-front', t: 'Riad' }, { id: 'l-spice', x: 868, to: 'sp-lane', t: 'Spice street' }, { id: 'l-back', x: 1308, to: 'bk-lane', t: 'Back lane' }, { id: 'l-flat', x: 1679, to: 'fl-out', t: 'Ba Jilali' }, { id: 'l-roof', x: 1846, y: 254, to: 'tr-lane', t: 'Terraces', mark: true },
    { id: 'l-cellar', x: 2111, to: 'ce-out', t: 'Cellar', lock: 'cellarbolt', deny: 'Bolted from the inside.' }, { id: 'l-canteen', x: 2366, to: 'cn-out', t: 'Canteen' }],
  gates: [{ id: 'bar', x: 1246, y: -400, w: 12, h: 800, from: 1276, t: 'Lift the bar' }],
  finds: [{ id: 'mark3', x: 1996, y: G }],
});
for (const m of MAPS) for (const k of ['doors', 'climbs', 'gates', 'finds', 'animals']) m[k] ||= [];

export const ROOMS = [...MAPS, spice, back, terraces, cafe, cellar, shop, riad, sixth, flat, canteen];
export const mapOf = (lamp) => ROOMS.find((m) => m.lamps.some((l) => l.id === lamp)) || MAPS[0];
export const regionOf = (m) => (m.region ? MAPS.find((q) => q.id === m.region) : m);
export const doorAt = (id) => { for (const m of ROOMS) { const d = m.doors.find((q) => q.id === id); if (d) return [m, d]; } };

// The exploration map. The long street counts as three places, because the bar and the veil divide it.
export const PLAN = {
  terraces: [1, 0, 3], sixth: [0, 1, 1], spice: [1, 1, 1], back: [2, 1, 1], flat: [3, 1, 1], riad: [0, 2, 1], shop: [1, 2, 1], cafe: [2, 2, 1], cellar: [3, 2, 1], canteen: [4, 2, 1], 'casa-w': [0, 3, 2], 'casa-m': [2, 3, 2], 'casa-e': [4, 3, 1],
};
const STREET = { 'casa-w': 'Old Medina', 'casa-m': 'The souk', 'casa-e': 'Trench Road' };
export const nodeAt = (m, x) => (m.id !== 'casa' ? m.id : x < 1246 ? 'casa-w' : x < 2036 ? 'casa-m' : 'casa-e');
export const nodeName = (id) => STREET[id] || ROOMS.find((m) => m.id === id).name;
export const LINKS = [['casa-w', 'casa-m', 'bar'], ['casa-m', 'casa-e', 'gate']];
for (const m of ROOMS) for (const d of m.doors) { const [n, e] = doorAt(d.to), a = nodeAt(m, d.x), b = nodeAt(n, e.x); if (a < b) LINKS.push([a, b, d.lock || d.sets || e.lock || e.sets]); }
