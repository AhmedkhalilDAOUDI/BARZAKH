// The rooms behind the six regional streets: one painted street and four interiors each. Layout only.
// Every position is read off the painting, on a print 2576 px wide, and turned into game units here. tools/cut-regions.py cuts the pictures with the same numbers.
import { G, MAPS } from './maps.js';

const STREET = 0.4 * 2986 / 2576, INSIDE = 0.4 * 2688 / 2576, R = Math.round;
// left, right: the part of the sheet shown; floor: the line the hero walks on
const sheet = (k, left, right, floor) => {
  const X = (x) => R((x - left) * k), Y = (y) => (y === undefined ? undefined : G - R((floor - y) * k));
  return {
    w: X(right), X, Y,
    ledge: (x0, x1, y) => ({ x: X(x0), y: Y(y), w: X(x1) - X(x0) }), steps: (...q) => q.map(([x0, x1, y]) => ({ x: X(x0), y: Y(y), w: X(x1) - X(x0) })),
    climb: (x, y, y1, k2 = 'ladder', x1 = x) => ({ x: X(x), y: Y(y), x1: X(x1), y1: y1 === undefined ? G : Y(y1), k: k2 }), // x at the top, x1 at the foot
    door: (id, x, to, t, y, more) => ({ id, x: X(x), y: Y(y), to, t, ...more }), glow: (...q) => q.map(([x, y, r]) => [X(x), Y(y), r]), at: (o, x, y) => ({ ...o, x: X(x), y: Y(y) || G }),
  };
};
// Painted steps as ground, each low enough to be walked: from (x0, y0) to (x1, y1), left to right.
const ramp = (x0, y0, x1, y1) => { const n = Math.ceil(Math.abs(y1 - y0) / 4), w = (x1 - x0) / n, d = (y1 - y0) / n; return Array.from({ length: n }, (_, i) => { const y = y0 + d * (y1 > y0 ? i + 1 : i); return { x: x0 + i * w, y, w, h: G - y, step: true }; }).filter((q) => q.h > 0); };
const LIT = [212, 202, 208], shut = (lock, deny) => ({ lock, deny }), bolt = (sets) => ({ sets });

export const REGIONS = (room) => {
  const out = [], add = (region, id, name, s, f) => out.push(room({ region, id: `${region}-${id}`, w: s.w, name, ...f(s) }));
  const street = (region, name, floor, f) => add(region, 'street', name, sheet(STREET, 0, 2576, floor), f);
  const house = (region, id, name, box, f) => add(region, id, name, sheet(INSIDE, ...box), (s) => ({ indoor: true, tint: LIT, ...f(s) }));
  // the two doors on the long street, both painted: into the quarter, and one that only opens from inside
  const main = (id, at0, to0, t0, [x1, y1], to1, t1, more) => {
    const m = MAPS.find((q) => q.id === id);
    Object.assign(m, { doors: [{ id: id + '-in', x: [at0].flat()[0], y: [at0].flat()[1] || G, to: to0, t: t0 }, { id: id + '-far', x: x1, y: y1, to: to1, t: t1, ...more }] });
  };

  // ---- Rabat: a riad court whose gallery joins two houses, and a tower ----
  main('rabat', 88, 'rs-main', 'The kasbah', [836, G], 'rf-far', 'The old battery', shut('rabat-bolt', 'Bolted from the inside.'));
  street('rabat', 'The kasbah', 990, (s) => ({
    tint: [150, 160, 158],
    doors: [s.door('rs-main', 120, 'rabat-in', 'Under the ramparts'), s.door('rs-salon', 645, 'ra-in', 'A house with two doors'), s.door('rs-barber', 685, 'rb-in', 'Barber', 645), s.door('rs-gallery', 1288, 'ra-up', 'The upper rooms', 518), s.door('rs-keep', 2093, 'rf-in', 'The watchtower', 478)],
    lamps: [{ id: 'kasbahlane', x: s.X(420), name: 'The kasbah' }],
    climbs: [s.climb(1536, 518, undefined, 'stairs', 1665), s.climb(1980, 478, undefined, 'ladder', 2032)],
    ledges: [...s.steps([285, 430, 900], [325, 470, 800], [370, 515, 710]), s.ledge(520, 745, 645), s.ledge(935, 1640, 518), s.ledge(745, 915, 505), s.ledge(1885, 2225, 478)],
    finds: [s.at({ id: 'rabat-key' }, 800, 505)], foes: [s.at({ k: 'ghoul' }, 1180), s.at({ k: 'ghoul', twin: true }, 1880), s.at({ k: 'caller' }, 1420, 518)],
    animals: [{ ...s.at({ k: 'cat' }, 300), w: 40 }, { ...s.at({ k: 'stork' }, 2180, 478), w: 14 }, { ...s.at({ k: 'pigeon' }, 2380), w: 40 }], hints: [{ x0: s.X(1628), x1: s.X(1702), t: 'Hold {up} to take the stairs' }],
    glow: s.glow([245, 665, 80], [378, 440, 60], [932, 660, 80], [1288, 630, 80], [1672, 655, 80]),
  }));
  house('rabat', 'salon', 'The house with two doors', [52, 1238, 650], (s) => ({
    doors: [s.door('ra-in', 130, 'rs-salon', 'The kasbah'), s.door('ra-up', 1000, 'rs-gallery', 'The gallery', 392), s.door('ra-store', 1165, 'rc-in', 'Store', undefined, shut('rabat-key2', 'Locked. The plate has a little ship on it.'))],
    climbs: [s.climb(991, 392, undefined, 'stairs', 1053)], ledges: [s.ledge(950, 1085, 392)], animals: [{ ...s.at({ k: 'calico' }, 660), w: 50 }], glow: s.glow([398, 230, 100], [892, 230, 100], [284, 305, 70], [645, 315, 70]),
  }));
  house('rabat', 'barber', 'The barber\'s shop', [1338, 2398, 650], (s) => ({ doors: [s.door('rb-in', 1412, 'rs-barber', 'The kasbah')], folk: [s.at({ id: 'younes' }, 1880)], glow: s.glow([1688, 225, 120], [2287, 260, 90]) }));
  house('rabat', 'fort', 'The old battery', [52, 1238, 1360], (s) => ({
    tint: [176, 170, 186], doors: [s.door('rf-in', 998, 'rs-keep', 'Down to the kasbah wall', 1115), s.door('rf-store', 130, 'rc-out', 'Store', undefined, shut('rabat-key2', 'Locked. The plate has a little ship on it.')), s.door('rf-far', 1165, 'rabat-far', 'Unbolt the door', undefined, bolt('rabat-bolt'))],
    ledges: s.steps([890, 1095, 1275], [890, 1060, 1195], [885, 1015, 1115]), foes: [s.at({ k: 'ghoul' }, 560)], glow: s.glow([232, 1080, 100], [1056, 1080, 100], [724, 1210, 70]),
  }));
  house('rabat', 'store', 'The captains\' store', [1305, 2560, 1360], (s) => ({
    tint: [184, 176, 196], doors: [s.door('rc-in', 1412, 'ra-store', 'The house with two doors'), s.door('rc-out', 2440, 'rf-store', 'The old battery')], climbs: [s.climb(2165, 860, undefined, 'ladder', 2208)], ledges: [s.ledge(2095, 2275, 860)],
    finds: [s.at({ id: 'rabat-tale' }, 1850)], animals: [{ ...s.at({ k: 'cat' }, 2010), w: 30 }], glow: s.glow([1647, 1000, 110], [2050, 1055, 110]),
  }));

  // ---- Tangier: terraces over the port, a café that climbs through the hill, a lighthouse ----
  main('tangier', [245, 238], 'ts-main', 'The port stairs', [548, 208], 'tl-far', 'The old lighthouse', shut('tangier-bolt', 'Bolted from the inside.'));
  street('tangier', 'The port stairs', 1000, (s) => ({
    tint: [120, 132, 164],
    doors: [s.door('ts-main', 2468, 'tangier-in', 'The kasbah gate'), s.door('ts-cafe', 1810, 'tc-in', 'Café'), s.door('ts-blue', 1243, 'tc-up', 'Café, upper door', 735), s.door('ts-home', 885, 'th-out', 'A captain\'s house', 575), s.door('ts-roof', 1562, 'th-in', 'A blue door', 468), s.door('ts-depot', 530, 'td-in', 'The harbour tower', 490)],
    lamps: [{ id: 'portstairs', x: s.X(2250), name: 'The port stairs' }],
    ledges: [...s.steps([1400, 1540, 910], [1310, 1450, 820]), s.ledge(1150, 1400, 735), s.ledge(1050, 1180, 650), s.ledge(660, 1040, 575), s.ledge(430, 690, 490), s.ledge(1150, 1300, 555), s.ledge(1330, 1650, 468)],
    foes: [s.at({ k: 'ghoul', hp: 7, sp: 0.85 }, 1340), s.at({ k: 'ghoul', hp: 7, sp: 0.85, twin: true }, 700), s.at({ k: 'caller' }, 800, 575)],
    animals: [{ ...s.at({ k: 'cat' }, 1950), w: 50 }, { ...s.at({ k: 'pigeon' }, 1450, 468), w: 24 }, { ...s.at({ k: 'pigeon' }, 300), w: 60 }], glow: s.glow([217, 425, 80], [2153, 755, 90], [2247, 735, 90]),
  }));
  house('tangier', 'cafe', 'Café of the two seas', [1322, 2527, 650], (s) => ({ doors: [s.door('tc-in', 1405, 'ts-cafe', 'The port stairs'), s.door('tc-up', 2445, 'ts-blue', 'Up through the hill')], folk: [s.at({ id: 'hamza' }, 2080)], glow: s.glow([1594, 255, 110], [2257, 255, 110]) }));
  house('tangier', 'home', 'The captain\'s house', [50, 1255, 650], (s) => ({
    doors: [s.door('th-in', 140, 'ts-roof', 'The roofs'), s.door('th-out', 1190, 'ts-home', 'The sea wall')], climbs: [s.climb(968, 360, undefined, 'stairs', 1049)], ledges: [s.ledge(930, 1050, 360)],
    finds: [s.at({ id: 'tangier-key' }, 962, 360)], animals: [{ ...s.at({ k: 'calico' }, 640), w: 60 }], glow: s.glow([382, 280, 100], [622, 260, 100], [671, 240, 60]),
  }));
  house('tangier', 'depot', 'The harbour store', [50, 1255, 1360], (s) => ({
    tint: [186, 176, 192], doors: [s.door('td-in', 130, 'ts-depot', 'The sea wall'), s.door('td-light', 1180, 'tl-in', 'The lighthouse', undefined, shut('tangier-key2', 'Locked. Salt has eaten the plate, but not the lock.'))],
    foes: [s.at({ k: 'ghoul', hp: 7 }, 780)], glow: s.glow([462, 940, 110], [787, 985, 110]),
  }));
  house('tangier', 'lighthouse', 'The old lighthouse', [1322, 2527, 1360], (s) => ({
    tint: [186, 184, 204], doors: [s.door('tl-in', 1405, 'td-light', 'The harbour store'), s.door('tl-far', 2445, 'tangier-far', 'Unbolt the door', undefined, bolt('tangier-bolt'))],
    ledges: [...s.steps([1500, 1690, 1265], [1560, 1730, 1165], [1690, 1840, 1070]), s.ledge(1850, 2065, 968)], finds: [s.at({ id: 'tangier-tale' }, 1980, 968)], glow: s.glow([2311, 1070, 110], [2200, 1100, 60]),
  }));

  // ---- Chefchaouen: two bridges, stairs on both sides, and a spring behind an iron grille ----
  main('chaouen', 85, 'cs-main', 'The blue stairs', [616, G], 'cv-far', 'A low iron door', shut('chaouen-bolt', 'Bolted from the inside.'));
  // The street lies lower than the landings at its two ends, and the painted steps between them can be walked.
  street('chaouen', 'The blue stairs', 1020, (s) => ({
    tint: [130, 142, 186], solids: [{ x: 0, y: 368, w: 120, h: 32, step: true }, ...ramp(120, 368, 175, G), ...ramp(832, G, 884, 376), { x: 884, y: 376, w: 136, h: 24, step: true }, ...ramp(1020, 376, 1060, 362), { x: 1060, y: 362, w: 134, h: 38, step: true }],
    doors: [s.door('cs-main', 690, 'chaouen-in', 'The blue gate'), s.door('cs-house', 210, 'ch-in', 'A blue house', 705), s.door('cs-window', 825, 'ch-up', 'A small blue door', 548), s.door('cs-side', 1600, 'ch-out', 'A brown door'), s.door('cs-weaver', 1865, 'cw-in', 'Weaver', 645), s.door('cs-loft', 205, 'cl-in', 'The highest door', 350), s.door('cs-roof', 1597, 'cw-up', 'A door over the bridge', 380), s.door('cs-spring', 1265, 'cv-in', 'The iron grille', undefined, shut('chaouen-key2', 'An iron grille. Behind it, water, a long way in.'))],
    lamps: [{ id: 'bluestairs', x: s.X(890), name: 'The blue stairs' }],
    climbs: [s.climb(789, 548, 680, 'ladder', 770), s.climb(1598, 380, 480, 'ladder', 1632)],
    ledges: [...s.steps([120, 330, 840], [170, 370, 760]), s.ledge(170, 430, 705), ...s.steps([360, 560, 640], [440, 620, 590]), s.ledge(490, 848, 548), s.ledge(570, 850, 680), ...s.steps([440, 590, 500], [400, 530, 450], [340, 480, 400]), s.ledge(100, 345, 350),
      s.ledge(850, 1080, 500), s.ledge(945, 1640, 380), s.ledge(1390, 1745, 480), s.ledge(1050, 1450, 765), ...s.steps([1850, 2140, 850], [1750, 1960, 760]), s.ledge(1745, 2000, 645)],
    foes: [s.at({ k: 'ghoul' }, 1380), { k: 'ghoul', twin: true, x: 960, y: 376 }, s.at({ k: 'caller' }, 1250, 765)],
    animals: [{ ...s.at({ k: 'cat' }, 1100, 380), w: 40 }, { ...s.at({ k: 'calico' }, 700, 548), w: 30 }, { ...s.at({ k: 'pigeon' }, 1500, 480), w: 24 }, { k: 'cat', x: 1120, y: 362, w: 30 }], glow: s.glow([320, 170, 70], [290, 530, 80], [890, 270, 80], [997, 615, 80], [1497, 605, 80], [1987, 470, 70]),
  }));
  house('chaouen', 'house', 'The house on three levels', [82, 1246, 645], (s) => ({
    doors: [s.door('ch-in', 145, 'cs-house', 'The stairs'), s.door('ch-out', 1190, 'cs-side', 'The lower lane'), s.door('ch-up', 770, 'cs-window', 'The upper lane', 415)], climbs: [s.climb(964, 415, undefined, 'stairs', 1047)], ledges: [s.ledge(715, 1060, 415)],
    animals: [{ ...s.at({ k: 'calico' }, 480), w: 40 }], glow: s.glow([521, 310, 130]),
  }));
  house('chaouen', 'weaver', 'The weaver\'s room', [1328, 2495, 640], (s) => ({ doors: [s.door('cw-in', 1388, 'cs-weaver', 'The upper path'), s.door('cw-up', 2435, 'cs-roof', 'The bridge')], folk: [s.at({ id: 'mfeddal' }, 1880)], glow: s.glow([1811, 285, 110], [2202, 275, 110]) }));
  house('chaouen', 'loft', 'The room at the top', [82, 1162, 1345], (s) => ({
    doors: [s.door('cl-in', 145, 'cs-loft', 'The stairs')], ledges: [...s.steps([840, 1060, 1255]), s.ledge(905, 1100, 1165)], finds: [s.at({ id: 'chaouen-key' }, 1010, 1165)], animals: [{ ...s.at({ k: 'cat' }, 560), w: 40 }], glow: s.glow([532, 1010, 110], [853, 1010, 110]),
  }));
  house('chaouen', 'spring', 'The spring under the hill', [1328, 2495, 1270], (s) => ({
    tint: [170, 184, 204], doors: [s.door('cv-in', 1412, 'cs-spring', 'The lower lane'), s.door('cv-far', 2420, 'chaouen-far', 'Unbolt the door', undefined, bolt('chaouen-bolt'))], ledges: [s.ledge(2150, 2320, 1175), s.ledge(1975, 2230, 1082)], finds: [s.at({ id: 'chaouen-tale' }, 2090, 1082)], glow: s.glow([1600, 990, 110], [2260, 990, 110]),
  }));

  // ---- Fes: three floors of galleries over the souk. The street itself comes out by the tanneries ----
  main('fes', 572, 'fs-main', 'The covered souk', [994, 262], 'fs-far', 'The covered souk', shut('fes-bolt', 'Bolted from the inside.'));
  street('fes', 'The covered souk', 1000, (s) => ({
    tint: [164, 146, 156],
    doors: [s.door('fs-main', 100, 'fes-in', 'The upper lane'), s.door('fs-far', 2490, 'fes-far', 'Unbolt the door', undefined, bolt('fes-bolt')), s.door('fs-riad', 790, 'fr-in', 'A riad', 675), s.door('fs-side', 1520, 'fr-out', 'A side door', 685), s.door('fs-high', 1640, 'fr-up', 'The upper gallery', 410), s.door('fs-salon', 938, 'ft-in', 'Tea room', 410), s.door('fs-tan', 1995, 'fv-in', 'The hide loft', 685), s.door('fs-books', 2500, 'fb-out', 'A brick arch', 455, shut('fes-key2', 'Locked. Someone has written on the wood: silence, please.'))],
    lamps: [{ id: 'coveredsouk', x: s.X(400), name: 'The covered souk' }],
    climbs: [s.climb(636, 760, undefined, 'ladder', 595), s.climb(1529, 410, 685, 'ladder', 1600), s.climb(1825, 410, 685, 'ladder', 1926), s.climb(1518, 760, undefined, 'ladder', 1484)],
    ledges: [s.ledge(600, 800, 760), s.ledge(640, 830, 675), ...s.steps([600, 690, 600], [570, 650, 530]), s.ledge(262, 568, 470), s.ledge(888, 1720, 685), ...s.steps([1590, 1700, 920], [1550, 1650, 840], [1500, 1600, 760]), s.ledge(895, 1680, 410), s.ledge(1740, 2285, 685), ...s.steps([2310, 2420, 920], [2270, 2370, 840], [2220, 2320, 760]), s.ledge(1740, 1945, 410), s.ledge(1990, 2310, 500), s.ledge(2315, 2565, 455)],
    foes: [s.at({ k: 'ghoul' }, 1250), s.at({ k: 'ghoul', twin: true }, 2050), s.at({ k: 'caller' }, 1200, 685)],
    animals: [{ ...s.at({ k: 'donkey' }, 900), w: 50 }, { ...s.at({ k: 'cat' }, 400, 470), w: 40 }, { ...s.at({ k: 'pigeon' }, 1840, 410), w: 20 }], glow: s.glow([255, 620, 80], [315, 650, 70], [588, 650, 80], [1044, 230, 80], [1533, 230, 80], [1960, 550, 70], [2373, 680, 90]),
  }));
  house('fes', 'riad', 'The riad of the two galleries', [73, 1243, 640], (s) => ({
    doors: [s.door('fr-in', 165, 'fs-riad', 'The souk'), s.door('fr-out', 1155, 'fs-side', 'The side door'), s.door('fr-up', 970, 'fs-high', 'The high gallery', 408)], climbs: [s.climb(964, 408, undefined, 'stairs', 1067)], ledges: [s.ledge(290, 1040, 408)],
    animals: [{ ...s.at({ k: 'calico' }, 420), w: 30 }], glow: s.glow([375, 300, 90], [643, 295, 120], [921, 300, 90]),
  }));
  house('fes', 'salon', 'The tea room', [73, 1115, 1310], (s) => ({
    doors: [s.door('ft-in', 165, 'fs-salon', 'The high gallery'), s.door('ft-books', 965, 'fb-in', 'Library', 1110, shut('fes-key2', 'Locked. Someone has written on the wood: silence, please.'))], climbs: [s.climb(986, 1110, undefined, 'stairs', 1072)], ledges: [s.ledge(920, 1045, 1110)],
    folk: [s.at({ id: 'idriss' }, 630)], glow: s.glow([410, 970, 120], [627, 1005, 90], [845, 970, 120]),
  }));
  house('fes', 'tannery', 'The hide loft', [1334, 2370, 655], (s) => ({
    doors: [s.door('fv-in', 1412, 'fs-tan', 'The gallery')], climbs: [s.climb(2259, 428, undefined, 'ladder', 2321)], ledges: [s.ledge(1980, 2310, 428)], finds: [s.at({ id: 'fes-key' }, 2050, 428)], foes: [s.at({ k: 'ghoul' }, 1980)], glow: s.glow([1918, 380, 120], [1700, 600, 60], [2130, 600, 60]),
  }));
  house('fes', 'library', 'The quiet library', [1334, 2503, 1320], (s) => ({
    doors: [s.door('fb-in', 1425, 'ft-books', 'The tea room'), s.door('fb-out', 2425, 'fs-books', 'The souk')], climbs: [s.climb(1631, 1055, undefined, 'ladder', 1600), s.climb(2216, 1055, undefined, 'stairs', 2304)], ledges: [s.ledge(1440, 2270, 1055)], finds: [s.at({ id: 'fes-tale' }, 1920, 1055)],
    animals: [{ ...s.at({ k: 'cat' }, 1930), w: 30 }], glow: s.glow([1694, 935, 110], [2142, 935, 110], [1800, 1115, 70], [2035, 1115, 70]),
  }));

  // ---- High Atlas: a village on one side, a cliff on the other, a rope bridge to the tower ----
  main('atlas', 1207, 'as-main', 'The village path', [806, 134], 'ar-far', 'The tower of the pass', shut('atlas-bolt', 'Bolted from the inside.'));
  street('atlas', 'The village and the cliff', 1000, (s) => ({
    tint: [146, 140, 190], weather: 'snow',
    doors: [s.door('as-main', 735, 'atlas-in', 'Imilchil road'), s.door('as-low', 312, 'ah-in', 'A house of earth', 870), s.door('as-mid', 420, 'ah-out', 'A house of earth, upper door', 560), s.door('as-top', 190, 'ak-in', 'A kitchen', 438), s.door('as-cave', 1120, 'av-in', 'A cave', undefined, shut('atlas-key2', 'An old net hangs across it, and every knot is frozen. You would need to know which one to pull.')), s.door('as-high', 1460, 'av-out', 'The upper cave', 625, shut('atlas-key2', 'An old net hangs across it, and every knot is frozen. You would need to know which one to pull.')), s.door('as-tower', 2195, 'ar-in', 'The tower', 580)],
    lamps: [{ id: 'villagepath', x: s.X(600), name: 'The village path' }],
    climbs: [s.climb(498, 560, 645, 'ladder', 522), s.climb(278, 298, 438, 'ladder', 319), s.climb(1033, 745), s.climb(1330, 360, 625)],
    ledges: [s.ledge(245, 350, 940), s.ledge(100, 610, 870), s.ledge(90, 200, 800), s.ledge(40, 130, 735), s.ledge(100, 385, 682), s.ledge(215, 300, 625), s.ledge(270, 630, 560), s.ledge(440, 650, 645), s.ledge(215, 310, 500), s.ledge(0, 530, 438), s.ledge(65, 320, 298),
      s.ledge(1250, 1360, 925), s.ledge(1290, 1560, 860), s.ledge(1170, 1290, 800), s.ledge(850, 1180, 745), s.ledge(1150, 1260, 690), s.ledge(1270, 1860, 625), s.ledge(1240, 1350, 560), s.ledge(870, 1250, 505), s.ledge(1200, 1650, 360), s.ledge(1230, 1320, 305), s.ledge(880, 1230, 250), s.ledge(1860, 2215, 580)],
    finds: [s.at({ id: 'atlas-key' }, 960, 250)], foes: [s.at({ k: 'ghoul' }, 1450), s.at({ k: 'ghoul', twin: true }, 2150), s.at({ k: 'caller' }, 1700, 625)],
    animals: [{ ...s.at({ k: 'goat' }, 200, 870), w: 40 }, { ...s.at({ k: 'goat' }, 1000, 505), w: 40 }, { ...s.at({ k: 'sheep' }, 480), w: 60 }, { ...s.at({ k: 'eagle' }, 1500, 360), w: 14 }], glow: s.glow([1660, 835, 90], [2492, 850, 90]),
  }));
  house('atlas', 'house', 'The house of earth', [70, 1252, 640], (s) => ({ doors: [s.door('ah-in', 185, 'as-low', 'The yard'), s.door('ah-out', 1140, 'as-mid', 'The upper terrace')], animals: [{ ...s.at({ k: 'cat' }, 560), w: 50 }], glow: s.glow([661, 290, 140]) }));
  house('atlas', 'kitchen', 'The kitchen', [1324, 2342, 635], (s) => ({ doors: [s.door('ak-in', 1445, 'as-top', 'The roofs')], climbs: [s.climb(1597, 285, undefined, 'ladder', 1554)], ledges: [s.ledge(1440, 1640, 285)], lamps: [], animals: [{ ...s.at({ k: 'calico' }, 1950), w: 40 }], glow: s.glow([1755, 530, 130], [1968, 280, 110]) }));
  house('atlas', 'refuge', 'The refuge in the tower', [70, 1252, 1325], (s) => ({
    doors: [s.door('ar-in', 185, 'as-tower', 'The rope bridge'), s.door('ar-far', 1130, 'atlas-far', 'Unbolt the door', undefined, bolt('atlas-bolt'))], climbs: [{ ...s.climb(897, 1000, undefined, 'stairs', 544), base: 366 }], ledges: [s.ledge(860, 1097, 1000)], folk: [s.at({ id: 'ali' }, 480)], glow: s.glow([281, 1060, 100], [613, 1070, 100], [1048, 1100, 100]),
  }));
  house('atlas', 'cave', 'The shepherds\' cave', [1340, 2500, 1310], (s) => ({
    tint: [184, 174, 194], doors: [s.door('av-in', 1405, 'as-cave', 'The foot of the cliff'), s.door('av-out', 2425, 'as-high', 'The ledge')], ledges: [...s.steps([2050, 2220, 1220], [2110, 2290, 1130], [2090, 2240, 1060]), s.ledge(1975, 2160, 990)], finds: [s.at({ id: 'atlas-tale' }, 2050, 990)],
    animals: [{ ...s.at({ k: 'sheep' }, 1650), w: 40 }, { ...s.at({ k: 'goat' }, 2300), w: 20 }], glow: s.glow([1830, 1250, 170]),
  }));

  // ---- Erg Chebbi: roofs, an oasis, ruins, and a tent that opens on the uncovered street ----
  main('desert', 590, 'ds-main', 'The ksar', [858, 288], 'dt-far', 'A tent', shut('desert-bolt', 'Laced shut from the inside.'));
  street('desert', 'The ksar and the oasis', 1000, (s) => ({
    tint: [190, 160, 160], weather: 'sand',
    doors: [s.door('ds-main', 120, 'desert-in', 'The last rail'), s.door('ds-low', 645, 'dh-in', 'A house of earth'), s.door('ds-mid', 590, 'dh-out', 'The first roof', 735), s.door('ds-high', 615, 'dh-up', 'The second roof', 480), s.door('ds-inn', 972, 'di-in', 'Caravan inn', 690), s.door('ds-ruin', 1655, 'di-out', 'A broken house', 500), s.door('ds-hall', 2380, 'dl-in', 'A stone doorway', 815, shut('desert-key2', 'Sand to the lintel. There is a cord, and it runs down into the dark.')), s.door('ds-tent', 2510, 'dt-in', 'A tent behind the dune')],
    lamps: [{ id: 'ksar', x: s.X(480), name: 'The ksar' }],
    climbs: [s.climb(123, 520, 745), s.climb(1490, 500, 690), s.climb(1877, 765)],
    ledges: [s.ledge(315, 420, 920), s.ledge(360, 480, 850), s.ledge(400, 500, 805), s.ledge(0, 360, 745), s.ledge(505, 1000, 735), s.ledge(0, 275, 520), s.ledge(130, 220, 450), s.ledge(175, 350, 385), s.ledge(350, 510, 345), s.ledge(430, 860, 480), s.ledge(705, 850, 358), s.ledge(515, 905, 270),
      s.ledge(935, 1240, 690), s.ledge(1205, 1395, 675), s.ledge(1350, 1740, 690), s.ledge(1430, 1860, 500), s.ledge(1560, 1990, 765), s.ledge(1800, 2240, 615), s.ledge(2150, 2520, 815)],
    finds: [s.at({ id: 'desert-key' }, 600, 270)], foes: [s.at({ k: 'ghoul', sp: 1.25 }, 1150), s.at({ k: 'ghoul', sp: 1.25, twin: true }, 2150), s.at({ k: 'caller' }, 1650, 690)],
    animals: [{ ...s.at({ k: 'camel' }, 900), w: 50 }, { ...s.at({ k: 'horse' }, 1980), w: 40 }, { ...s.at({ k: 'eagle' }, 2000, 615), w: 14 }], glow: s.glow([37, 870, 80], [664, 620, 80]),
  }));
  house('desert', 'house', 'The house that was let in', [54, 1260, 640], (s) => ({
    doors: [s.door('dh-in', 130, 'ds-low', 'The well street'), s.door('dh-out', 1190, 'ds-mid', 'The first roof'), s.door('dh-up', 1045, 'ds-high', 'The second roof', 385)], ledges: [...s.steps([700, 830, 545], [770, 890, 465]), s.ledge(850, 1085, 385)], animals: [{ ...s.at({ k: 'cat' }, 620), w: 50 }], glow: s.glow([457, 250, 130], [857, 250, 130]),
  }));
  house('desert', 'inn', 'The caravan inn', [1315, 2522, 635], (s) => ({ doors: [s.door('di-in', 1410, 'ds-inn', 'The oasis'), s.door('di-out', 2435, 'ds-ruin', 'The broken house')], folk: [s.at({ id: 'hmad' }, 1960)], glow: s.glow([1649, 285, 90], [1917, 285, 90], [2186, 285, 90], [2170, 545, 90]) }));
  house('desert', 'tent', 'The striped tent', [54, 1260, 1350], (s) => ({
    doors: [s.door('dt-in', 150, 'ds-tent', 'The dunes'), s.door('dt-far', 1165, 'desert-far', 'Untie the flap', undefined, bolt('desert-bolt'))], ledges: [s.ledge(925, 1090, 1260), s.ledge(925, 1065, 1180)], glow: s.glow([448, 990, 130], [865, 990, 130]),
  }));
  house('desert', 'hall', 'The hall under the sand', [1315, 2355, 1345], (s) => ({
    tint: [188, 172, 180], doors: [s.door('dl-in', 1410, 'ds-hall', 'The ruins')], ledges: [s.ledge(1950, 2070, 1240), s.ledge(2020, 2290, 1145)], finds: [s.at({ id: 'desert-tale' }, 2180, 1145)], glow: s.glow([1492, 1080, 110], [1920, 900, 110]),
  }));
  return out;
};
