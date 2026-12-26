// Every place in the game as plain data, shared by the simulation and the painters. No drawing here.
export const G = 400, WORLD_H = 480;
// A place's outer walls and its floor.
export const shell = (w) => [{ x: -40, y: -400, w: 48, h: 900 }, { x: 0, y: G, w, h: 160 }, { x: w - 16, y: -400, w: 60, h: 900 }];

// Roofs, stairs and walls you can stand on, read off the painting: [left, right, top].
const tops = (...q) => q.map(([x, x1, y, art]) => ({ x, y, w: x1 - x, ...(art && { art }) }));

// The three night streets of tools/cut-barzakh.py, side by side: they begin at x 0, 1194 and 2388.
const casa = {
  id: 'casa', w: 3582, arena: { x0: 3110, x1: 3560 }, boss: { k: 'keeper', x: 3370, hp: 100 },
  tint: [176, 174, 206], rage: [186, 146, 190], npc: 1130, cats: [[300, 363, 0], [1560, 222, 1], [2560, 400, 1], [2340, 245, 0]],
  glow: [[108, 88, 70], [212, 212, 90], [234, 288, 90], [310, 330, 90], [513, 244, 130], [843, 280, 70], [886, 270, 100], [1090, 90, 70], [1308, 292, 90], [1375, 212, 80], [1528, 280, 110], [1762, 280, 110], [1858, 300, 90], [1976, 300, 90], [2215, 226, 90],
    [2474, 262, 100], [2606, 240, 120], [2716, 300, 110], [2816, 222, 100], [3026, 234, 100], [2840, 336, 60], [2974, 384, 80], [3198, 274, 100], [3245, 278, 100], [3504, 278, 100], [3557, 272, 100]],
  // the side of the tall house on Trench Road; the way on is under it
  solids: [...shell(3582), { x: 2380, y: -400, w: 16, h: 728 }],
  ledges: tops([250, 346, 360], [240, 378, 292], [230, 394, 239], [312, 394, 157], [392, 636, 143], [636, 780, 148], [745, 793, 354, 'crates'], [1330, 1386, 270], [1369, 1474, 239], [1474, 1834, 222], [1834, 1990, 202], [1928, 1966, 124], [1964, 2114, 110], [2116, 2172, 350], [2205, 2264, 299], [2290, 2380, 245], [2232, 2284, 200], [2116, 2232, 191], [2117, 2212, 264]),
  climbs: [{ x: 347, y: 157, x1: 332, y1: 239, k: 'ladder' }, { x: 1354, y: 270, x1: 1314, y1: G, k: 'stairs' }, { x: 1936, y: 124, x1: 1915, y1: 202, k: 'ladder' }, { x: 2242, y: 299, y1: G, k: 'ladder' },
    { x: 2145, y: 350, x1: 2165, y1: G, k: 'stairs' }, { x: 2218, y: 299, x1: 2162, y1: 350, k: 'stairs' }, { x: 2304, y: 245, x1: 2248, y1: 299, k: 'stairs' }, { x: 2262, y: 200, x1: 2296, y1: 245, k: 'stairs' }, { x: 2178, y: 191, x1: 2192, y1: 264, k: 'ladder' }],
  // Veils only break to the resonance shockwave.
  veils: [
    { id: 'niche', x: 84, y: 336, w: 10, h: 64 },
    { id: 'gate', x: 2382, y: 328, w: 12, h: 72 },
  ],
  lamps: [
    { id: 'gatestop', x: 214, name: 'Old Medina Gate', stop: true },
    { id: 'fountain', x: 1012, name: 'Fountain Court' },
    { id: 'trench', x: 3020, name: 'Trench Road', stop: true },
  ],
  picks: [
    { id: 'resonance', x: 2050, y: 110 },
    { id: 'burgundy', x: 44, y: G },
  ],
  // People still out after dark. Each has something short to say.
  folk: [{ id: 'maalem', x: 400 }, { id: 'guerrab', x: 1062 }, { id: 'rahma', x: 1216 }, { id: 'aghali', x: 3072 }],
  foes: [
    { k: 'ghoul', x: 690 }, { k: 'ghoul', x: 800 },
    { k: 'caller', x: 1640 }, { k: 'ghoul', x: 1790 },
    { k: 'caller', x: 1700, y: 222 }, { k: 'ghoul', x: 1860, y: 202 },
    { k: 'ghoul', x: 2790, twin: true }, { k: 'caller', x: 2850 }, { k: 'ghoul', x: 2910, twin: true },
  ],
  // Hints name actions; the UI swaps in the glyphs for keyboard, gamepad or touch.
  hints: [
    { x0: 230, x1: 420, t: 'Walk: {move}   Climb: {jump}', lack: 'resonance' },
    { x0: 420, x1: 690, t: 'Hit: {strike}   Block as the ring closes: {parry}', lack: 'resonance' },
    { x0: 700, x1: 790, t: 'Hold {jump} to climb higher', lack: 'resonance' },
    { x0: 800, x1: 985, t: 'Low sweep: {down} + {strike}   Slip through a blow: {dodge}', lack: 'resonance' },
    { x0: 1262, x1: 1290, t: 'Barred from the other side. There is a way round behind the houses', lackflag: 'bar' },
    { x0: 1310, x1: 1470, t: 'The stairs of the blue house lead to the roofs' },
    { x0: 1530, x1: 1640, t: 'Parry a flame to send it back, or strike the one who threw it', lack: 'resonance' },
    { x0: 2300, x1: 2382, t: 'Hold {strike} until the ring sings, then let go', need: 'resonance', veil: 'gate' },
    { x0: 2300, x1: 2382, t: 'A veil of cold light. Something on the roofs hums in answer', lack: 'resonance' },
    { x0: 96, x1: 190, t: 'A veil hides this alcove. Nothing you carry has an answer to it yet', lack: 'resonance' },
  ],
};

const atlas = {
  id: 'atlas', w: 1750, arena: { x0: 1290, x1: 1730 }, tint: [178, 164, 206], rage: [204, 158, 184], weather: 'snow',
  boss: { k: 'mule', x: 1545, hp: 125, w: 44, h: 96, gap: 150, sp: 1.4, reach: 78, enter: 'fade', moves: { 1: [['charge'], ['combo', 2], ['rake']], 2: [['charge', 2], ['rake', 2], ['leap'], ['combo', 2]] }, shock: 1 },
  cats: [], solids: shell(1750),
  ledges: tops([912, 1000, 343], [1010, 1105, 286], [1062, 1272, 190], [1040, 1200, 145], [866, 1064, 146], [615, 866, 134]),
  climbs: [{ x: 1256, y: 190, y1: G, k: 'ladder', show: true }],
  glow: [[245, 290, 90], [927, 295, 90], [1233, 245, 60], [850, 90, 60], [1503, 60, 60]],
  veils: [], lamps: [{ id: 'imilchil', x: 150, name: 'Imilchil road', stop: true }, { id: 'pass', x: 1112, name: 'The high pass', stop: true }],
  picks: [{ id: 'fibula', x: 700, y: 134 }], folk: [{ id: 'bilmawen', x: 90 }, { id: 'itto', x: 290 }, { id: 'hammou', x: 1160 }],
  foes: [{ k: 'ghoul', x: 480 }, { k: 'ghoul', x: 640 }, { k: 'ghoul', x: 830 }, { k: 'caller', x: 1130, y: 190 }],
  hints: [{ x0: 1210, x1: 1256, t: 'The ladder leads over the roofs to the old tower' }, { x0: 1262, x1: 1330, t: 'It runs. Meet it as the ring closes: {parry}' }],
};

const desert = {
  id: 'desert', w: 1760, arena: { x0: 1290, x1: 1740 }, tint: [214, 158, 128], rage: [204, 116, 104], weather: 'sand',
  boss: { k: 'ghoula', x: 1560, hp: 130, w: 42, h: 112, gap: 100, sp: 1, reach: 96, moves: { 1: [['burst', 1], ['combo', 2], ['rake', 2]], 2: [['burst', 2], ['rake', 3], ['combo', 3], ['burst', 1]] } },
  cats: [], solids: shell(1760),
  ledges: tops([178, 322, 236], [322, 505, 250], [498, 765, 122], [765, 893, 192], [905, 965, 238], [955, 1015, 296], [825, 900, 288], [985, 1050, 353]),
  climbs: [{ x: 265, y: 236, y1: G, k: 'ladder' }, { x: 501, y: 122, y1: 250, k: 'rope', show: true }],
  glow: [[158, 250, 90], [730, 285, 90], [1400, 345, 110], [1628, 345, 110]],
  veils: [], lamps: [{ id: 'lastrail', x: 200, name: 'The last rail', stop: true }, { id: 'street', x: 1200, name: 'The uncovered street', stop: true }],
  picks: [{ id: 'bone', x: 690, y: 122 }], folk: [{ id: 'moha', x: 118 }, { id: 'zineb', x: 330 }, { id: 'salem', x: 1250 }],
  foes: [{ k: 'ghoul', x: 420, y: 250, sp: 1.25 }, { k: 'caller', x: 830, y: 192 }, { k: 'ghoul', x: 860, sp: 1.25 }, { k: 'ghoul', x: 1000, twin: true, sp: 1.25 }],
  hints: [{ x0: 310, x1: 372, t: 'The roofs are still solid: {jump}' }, { x0: 1262, x1: 1320, t: 'When she goes under, do not stay where you are' }],
};
const tangier = {
  id: 'tangier', w: 1720, arena: { x0: 1250, x1: 1700 }, tint: [132, 164, 166], rage: [150, 150, 128], weather: 'spray',
  boss: { k: 'antaeus', x: 1520, hp: 130, w: 44, h: 128, gap: 100, sp: 0.75, reach: 100, shock: 1, moves: { 1: [['combo', 2], ['leap'], ['shower', 2]], 2: [['leap', 2], ['combo', 3], ['shower', 3], ['rake', 2]] } },
  cats: [[230, 238, 0], [92, 400, 1]], solids: shell(1720),
  ledges: tops([178, 310, 238], [310, 490, 250], [490, 670, 222], [500, 625, 208], [625, 662, 190], [660, 702, 165], [700, 772, 140], [720, 1190, 358]),
  climbs: [{ x: 260, y: 238, y1: G, k: 'ladder' }],
  glow: [[155, 250, 90], [470, 105, 70], [1415, 305, 90], [1638, 305, 90]],
  veils: [], lamps: [{ id: 'kasbah', x: 200, name: 'The kasbah gate', stop: true }, { id: 'caves', x: 1158, name: 'The cave road', stop: true }],
  picks: [{ id: 'clay', x: 748, y: 140 }], folk: [{ id: 'larbi', x: 112 }, { id: 'tamou', x: 320 }, { id: 'rachid', x: 1212 }],
  foes: [{ k: 'ghoul', x: 700, hp: 7, sp: 0.85 }, { k: 'ghoul', x: 820, hp: 7, sp: 0.85 }, { k: 'ghoul', x: 960, hp: 7, sp: 0.85, twin: true }, { k: 'caller', x: 930, y: 358 }],
  hints: [{ x0: 236, x1: 296, t: 'There is a door at the top of the ladder' }, { x0: 600, x1: 690, t: 'Along the sea wall, or over the stalls and up the white stairs' }, { x0: 1224, x1: 1290, t: 'The ground feeds him. Three answers lift him off it: {parry}' }],
};

const chaouen = {
  id: 'chaouen', w: 1700, arena: { x0: 1236, x1: 1680 }, tint: [142, 164, 214], rage: [128, 144, 204], weather: 'drops',
  boss: { k: 'aisha', x: 1500, hp: 125, w: 34, h: 116, gap: 150, sp: 1.1, reach: 88, enter: 'fade', moves: { 1: [['spit', 2], ['burst'], ['rake', 2]], 2: [['burst'], ['shower', 3], ['spit', 3], ['combo', 2]] } },
  cats: [[230, 203, 0], [690, 400, 1]], solids: shell(1700),
  ledges: tops([195, 290, 350], [290, 335, 318], [335, 375, 290], [375, 405, 262], [400, 485, 240], [330, 400, 243], [270, 330, 222], [175, 270, 203], [408, 484, 186], [485, 742, 140], [490, 552, 256, 'plank'], [780, 890, 352], [770, 870, 304], [738, 888, 172], [910, 1055, 205]),
  climbs: [{ x: 511, y: 256, y1: G, k: 'ladder' }],
  glow: [[152, 255, 90], [465, 100, 60], [745, 275, 90], [885, 245, 90], [1408, 260, 90], [1548, 260, 90]],
  veils: [], lamps: [{ id: 'bluegate', x: 200, name: 'The blue gate', stop: true }, { id: 'raselmaa', x: 1130, name: 'Ras el-Maa', stop: true }],
  picks: [{ id: 'khamsa', x: 990, y: 205 }], folk: [{ id: 'rhimou', x: 140 }, { id: 'abdeslam', x: 262 }, { id: 'yamina', x: 1186 }],
  foes: [{ k: 'ghoul', x: 450 }, { k: 'ghoul', x: 780, twin: true }, { k: 'caller', x: 830, y: 304 }, { k: 'ghoul', x: 950 }],
  hints: [{ x0: 310, x1: 362, t: 'The stairs climb to the roofs: {jump}' }, { x0: 1206, x1: 1262, t: 'She goes where the water goes. Watch the ground' }],
};
const fes = {
  id: 'fes', w: 1740, arena: { x0: 1270, x1: 1720 }, tint: [196, 164, 116], rage: [176, 116, 92], weather: 'motes',
  boss: { k: 'boughattat', x: 1540, hp: 130, w: 52, h: 96, gap: 90, sp: 0.8, reach: 90, shock: 1, drain: 25, moves: { 1: [['leap'], ['combo', 2], ['leap']], 2: [['leap', 3], ['combo', 3], ['shower', 2], ['rake', 2]] } },
  cats: [[590, 246, 0], [1050, 400, 1]], solids: shell(1740),
  ledges: tops([178, 315, 236], [315, 497, 250], [497, 655, 246], [655, 1096, 262], [660, 722, 342], [1095, 1145, 342], [1070, 1105, 312], [1045, 1080, 286], [1100, 1262, 256]),
  climbs: [{ x: 262, y: 236, y1: G, k: 'ladder' }, { x: 683, y: 262, y1: 342, k: 'ladder' }, { x: 1120, y: 342, y1: G, k: 'ladder' }],
  glow: [[68, 305, 60], [157, 245, 90], [372, 305, 70], [642, 285, 70], [1062, 185, 80], [1438, 320, 90], [1612, 320, 90]],
  veils: [], lamps: [{ id: 'bluedoor', x: 200, name: 'The upper lane', stop: true }, { id: 'tanneries', x: 1168, name: 'The tanneries', stop: true }],
  picks: [{ id: 'bowl', x: 1215, y: 256 }], folk: [{ id: 'ghita', x: 114 }, { id: 'mehdi', x: 320 }, { id: 'driss', x: 1226 }],
  foes: [{ k: 'ghoul', x: 800 }, { k: 'caller', x: 690, y: 342 }, { k: 'ghoul', x: 900 }, { k: 'ghoul', x: 980, twin: true }],
  hints: [{ x0: 320, x1: 382, t: 'Climb out of the lane: {jump}' }, { x0: 1240, x1: 1300, t: 'His weight takes your strength. Do not be under him' }],
};
const rabat = {
  id: 'rabat', w: 1740, arena: { x0: 1270, x1: 1720 }, tint: [170, 184, 150], rage: [190, 160, 104], weather: 'flies',
  boss: { k: 'warden', x: 1550, hp: 120, w: 46, h: 122, gap: 96, sp: 0.85, reach: 98, plate: 1, moves: { 1: [['combo', 2], ['charge'], ['rake', 2]], 2: [['combo', 3], ['shower', 3], ['charge', 2], ['rake', 3]] } },
  cats: [[30, 400, 0]], solids: shell(1740),
  ledges: tops([178, 342, 238], [318, 360, 350], [360, 400, 318], [400, 565, 284], [345, 395, 260], [315, 352, 212], [352, 520, 186], [520, 765, 158], [768, 1168, 230], [1060, 1140, 365]),
  climbs: [{ x: 262, y: 238, y1: G, k: 'ladder' }, { x: 1090, y: 230, y1: 365, k: 'ladder' }],
  glow: [[155, 285, 90], [1055, 285, 90], [1435, 335, 110], [1615, 335, 110]],
  veils: [], lamps: [{ id: 'oudaya', x: 200, name: 'The rampart gate', stop: true }, { id: 'garden', x: 1166, name: 'The walled garden', stop: true }],
  picks: [{ id: 'feather', x: 568, y: 158 }], folk: [{ id: 'allal', x: 140 }, { id: 'hassan', x: 420 }, { id: 'zahra', x: 1222 }],
  foes: [{ k: 'ghoul', x: 480, y: 284 }, { k: 'ghoul', x: 650 }, { k: 'ghoul', x: 1000, twin: true }, { k: 'caller', x: 960, y: 230 }],
  hints: [{ x0: 290, x1: 390, t: 'Up onto the wall: {jump}' }, { x0: 1240, x1: 1300, t: 'Gold turns half of every blow. Bring him to his knees first: {parry}' }],
};

export const MAPS = [casa, rabat, tangier, chaouen, fes, atlas, desert];
