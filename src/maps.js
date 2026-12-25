// Every place in the game as plain data, shared by the simulation and the painters. No drawing here.
export const G = 400, WORLD_H = 480;
// A place's outer walls and its floor.
export const shell = (w) => [{ x: -40, y: -400, w: 48, h: 900 }, { x: 0, y: G, w, h: 160 }, { x: w - 16, y: -400, w: 60, h: 900 }];

const casa = {
  id: 'casa', w: 3140, arena: { x0: 2670, x1: 3120 }, boss: { k: 'keeper', x: 2930, hp: 100 },
  tint: [122, 120, 172], rage: [118, 96, 150], npc: 1130, cats: [[762, 352, 0], [1520, 302, 1], [2110, 400, 1], [1962, 214, 0]],
  solids: [...shell(3140),
    { x: 716, y: 376, w: 34, h: 24, art: 'crates' },
    { x: 750, y: 352, w: 34, h: 48, art: 'crates2' },
    { x: 2010, y: 96, w: 50, h: 232, art: 'wall' },
    { x: 2250, y: 376, w: 40, h: 24, art: 'crates' },
  ],
  // awnings, balconies and roofs: solid only from above
  ledges: [
    { x: 836, y: 338, w: 66, art: 'awning', c: 0 },
    { x: 1392, y: 350, w: 72, art: 'awning', c: 1 },
    { x: 1488, y: 302, w: 74, art: 'balcony' },
    { x: 1580, y: 254, w: 176, art: 'roof' },
    { x: 1806, y: 254, w: 186, art: 'roof' },
    { x: 2150, y: 344, w: 70, art: 'awning', c: 2 },
    { x: 2330, y: 338, w: 84, art: 'balcony' },
  ],
  // Veils only break to the resonance shockwave.
  veils: [
    { id: 'niche', x: 84, y: 336, w: 10, h: 64 },
    { id: 'gate', x: 2030, y: 328, w: 12, h: 72 },
  ],
  lamps: [
    { id: 'gatestop', x: 214, name: 'Old Medina Gate', stop: true },
    { id: 'fountain', x: 1012, name: 'Fountain Court' },
    { id: 'trench', x: 2560, name: 'Trench Road', stop: true },
  ],
  picks: [
    { id: 'resonance', x: 1930, y: 254 },
    { id: 'burgundy', x: 44, y: G },
  ],
  // People still out after dark. Each has something short to say.
  folk: [{ id: 'maalem', x: 330 }, { id: 'guerrab', x: 1062 }, { id: 'rahma', x: 1216 }, { id: 'aghali', x: 2618 }],
  foes: [
    { k: 'ghoul', x: 610 }, { k: 'ghoul', x: 850 },
    { k: 'caller', x: 1400 }, { k: 'ghoul', x: 1700 },
    { k: 'caller', x: 1700, y: 254 }, { k: 'ghoul', x: 1880, y: 254 },
    { k: 'ghoul', x: 2200, twin: true }, { k: 'caller', x: 2372, y: 338 }, { k: 'ghoul', x: 2400, twin: true },
  ],
  // Hints name actions; the UI swaps in the glyphs for keyboard, gamepad or touch.
  hints: [
    { x0: 230, x1: 420, t: 'Walk: {move}   Climb: {jump}', lack: 'resonance' },
    { x0: 420, x1: 690, t: 'Hit: {strike}   Block as the ring closes: {parry}', lack: 'resonance' },
    { x0: 690, x1: 840, t: 'Hold {jump} to climb higher', lack: 'resonance' },
    { x0: 850, x1: 985, t: 'Low sweep: {down} + {strike}   Slip through a blow: {dodge}', lack: 'resonance' },
    { x0: 1222, x1: 1246, t: 'Barred from the other side. There is a way round behind the houses', lackflag: 'bar' },
    { x0: 1292, x1: 1390, t: 'Parry a flame to send it back, or close in and strike', lack: 'resonance' },
    { x0: 1400, x1: 1560, t: 'Awnings and balconies lead to the roofs' },
    { x0: 1960, x1: 2030, t: 'Hold {strike} until the ring sings, then let go', need: 'resonance', veil: 'gate' },
    { x0: 1960, x1: 2030, t: 'A veil of cold light. Something on the roofs hums in answer', lack: 'resonance' },
    { x0: 96, x1: 190, t: 'A veil hides this alcove. Nothing you carry has an answer to it yet', lack: 'resonance' },
  ],
};

const atlas = {
  id: 'atlas', w: 1700, arena: { x0: 1230, x1: 1680 }, tint: [178, 164, 206], rage: [204, 158, 184], weather: 'snow',
  boss: { k: 'mule', x: 1500, hp: 125, w: 44, h: 96, gap: 150, sp: 1.4, reach: 78, enter: 'fade', moves: { 1: [['charge'], ['combo', 2], ['rake']], 2: [['charge', 2], ['rake', 2], ['leap'], ['combo', 2]] }, shock: 1 },
  cats: [], solids: [...shell(1700),
    { x: 380, y: 360, w: 420, h: 40, art: 'rock' }, { x: 460, y: 320, w: 260, h: 40, art: 'rock' }, { x: 540, y: 280, w: 120, h: 40, art: 'rock' },
    { x: 860, y: 356, w: 170, h: 44, art: 'rock' }, { x: 920, y: 312, w: 74, h: 44, art: 'rock' },
  ],
  ledges: [{ x: 690, y: 236, w: 66, art: 'shelf' }, { x: 796, y: 192, w: 96, art: 'shelf' }],
  veils: [], lamps: [{ id: 'imilchil', x: 200, name: 'Imilchil road', stop: true }, { id: 'pass', x: 1112, name: 'The high pass', stop: true }],
  picks: [{ id: 'fibula', x: 856, y: 192 }], folk: [{ id: 'bilmawen', x: 120 }, { id: 'itto', x: 290 }, { id: 'hammou', x: 1160 }],
  foes: [{ k: 'ghoul', x: 500, y: 320 }, { k: 'ghoul', x: 620, y: 280 }, { k: 'ghoul', x: 770, y: 360 }, { k: 'caller', x: 940, y: 312 }],
  hints: [{ x0: 310, x1: 420, t: 'The shelves above the hill hold: {jump}' }, { x0: 1185, x1: 1240, t: 'It runs. Meet it as the ring closes: {parry}' }],
};

const desert = {
  id: 'desert', w: 1760, arena: { x0: 1290, x1: 1740 }, tint: [214, 158, 128], rage: [204, 116, 104], weather: 'sand',
  boss: { k: 'ghoula', x: 1560, hp: 130, w: 42, h: 112, gap: 100, sp: 1, reach: 96, moves: { 1: [['burst', 1], ['combo', 2], ['rake', 2]], 2: [['burst', 2], ['rake', 3], ['combo', 3], ['burst', 1]] } },
  cats: [], solids: [...shell(1760), { x: 370, y: 352, w: 150, h: 48, art: 'roof' }, { x: 580, y: 346, w: 118, h: 54, art: 'roof' }, { x: 618, y: 300, w: 80, h: 46, art: 'roof' }],
  ledges: [{ x: 740, y: 256, w: 84, art: 'beam' }, { x: 866, y: 208, w: 96, art: 'beam' }, { x: 1010, y: 346, w: 84, art: 'beam' }],
  veils: [], lamps: [{ id: 'lastrail', x: 200, name: 'The last rail', stop: true }, { id: 'street', x: 1200, name: 'The uncovered street', stop: true }],
  picks: [{ id: 'bone', x: 916, y: 208 }], folk: [{ id: 'moha', x: 118 }, { id: 'zineb', x: 290 }, { id: 'salem', x: 1250 }],
  foes: [{ k: 'ghoul', x: 480, y: 352, sp: 1.25 }, { k: 'caller', x: 660, y: 300 }, { k: 'ghoul', x: 800, sp: 1.25 }, { k: 'ghoul', x: 940, twin: true, sp: 1.25 }],
  hints: [{ x0: 310, x1: 372, t: 'The roofs are still solid: {jump}' }, { x0: 1262, x1: 1320, t: 'When she goes under, do not stay where you are' }],
};
const tangier = {
  id: 'tangier', w: 1720, arena: { x0: 1250, x1: 1700 }, tint: [132, 164, 166], rage: [150, 150, 128], weather: 'spray',
  boss: { k: 'antaeus', x: 1520, hp: 130, w: 44, h: 128, gap: 100, sp: 0.75, reach: 100, shock: 1, moves: { 1: [['combo', 2], ['leap'], ['shower', 2]], 2: [['leap', 2], ['combo', 3], ['shower', 3], ['rake', 2]] } },
  cats: [[486, 300, 0], [92, 400, 1]], solids: [...shell(1720), { x: 340, y: 350, w: 90, h: 50, art: 'white' }, { x: 430, y: 300, w: 120, h: 100, art: 'white' }, { x: 550, y: 350, w: 84, h: 50, art: 'white' }],
  ledges: [{ x: 700, y: 344, w: 74, art: 'plank' }, { x: 806, y: 294, w: 74, art: 'plank' }, { x: 912, y: 244, w: 92, art: 'plank' }],
  veils: [], lamps: [{ id: 'kasbah', x: 200, name: 'The kasbah gate', stop: true }, { id: 'caves', x: 1158, name: 'The cave road', stop: true }],
  picks: [{ id: 'clay', x: 968, y: 244 }], folk: [{ id: 'larbi', x: 112 }, { id: 'tamou', x: 286 }, { id: 'rachid', x: 1212 }],
  foes: [{ k: 'ghoul', x: 490, y: 300, hp: 7, sp: 0.85 }, { k: 'ghoul', x: 690, hp: 7, sp: 0.85 }, { k: 'ghoul', x: 830, hp: 7, sp: 0.85, twin: true }, { k: 'caller', x: 940, y: 244 }],
  hints: [{ x0: 646, x1: 712, t: 'Planks hang over the drop: {jump}' }, { x0: 1224, x1: 1290, t: 'The ground feeds him. Three answers lift him off it: {parry}' }],
};

const chaouen = {
  id: 'chaouen', w: 1700, arena: { x0: 1236, x1: 1680 }, tint: [142, 164, 214], rage: [128, 144, 204], weather: 'drops',
  boss: { k: 'aisha', x: 1500, hp: 125, w: 34, h: 116, gap: 150, sp: 1.1, reach: 88, enter: 'fade', moves: { 1: [['spit', 2], ['burst'], ['rake', 2]], 2: [['burst'], ['shower', 3], ['spit', 3], ['combo', 2]] } },
  cats: [[452, 312, 0], [690, 400, 1]], solids: [...shell(1700), { x: 360, y: 356, w: 60, h: 44, art: 'step' }, { x: 420, y: 312, w: 70, h: 88, art: 'step' }, { x: 490, y: 268, w: 130, h: 132, art: 'step' }, { x: 620, y: 324, w: 60, h: 76, art: 'step' }],
  ledges: [{ x: 540, y: 216, w: 84, art: 'roof' }, { x: 736, y: 346, w: 86, art: 'roof' }, { x: 860, y: 296, w: 88, art: 'roof' }, { x: 984, y: 346, w: 80, art: 'roof' }],
  veils: [], lamps: [{ id: 'bluegate', x: 200, name: 'The blue gate', stop: true }, { id: 'raselmaa', x: 1130, name: 'Ras el-Maa', stop: true }],
  picks: [{ id: 'khamsa', x: 584, y: 216 }], folk: [{ id: 'rhimou', x: 116 }, { id: 'abdeslam', x: 288 }, { id: 'yamina', x: 1186 }],
  foes: [{ k: 'ghoul', x: 560, y: 268 }, { k: 'ghoul', x: 760, twin: true }, { k: 'caller', x: 900, y: 296 }, { k: 'ghoul', x: 960 }],
  hints: [{ x0: 310, x1: 362, t: 'The stairs climb to the roofs: {jump}' }, { x0: 1206, x1: 1262, t: 'She goes where the water goes. Watch the ground' }],
};
const fes = {
  id: 'fes', w: 1740, arena: { x0: 1270, x1: 1720 }, tint: [196, 164, 116], rage: [176, 116, 92], weather: 'motes',
  boss: { k: 'boughattat', x: 1540, hp: 130, w: 52, h: 96, gap: 90, sp: 0.8, reach: 90, shock: 1, drain: 25, moves: { 1: [['leap'], ['combo', 2], ['leap']], 2: [['leap', 3], ['combo', 3], ['shower', 2], ['rake', 2]] } },
  cats: [[700, 352, 0], [1050, 400, 1]], solids: [...shell(1740), { x: 380, y: 352, w: 110, h: 48, art: 'vat' }, { x: 660, y: 352, w: 90, h: 48, art: 'vat' }, { x: 750, y: 306, w: 110, h: 94, art: 'vat' }],
  ledges: [{ x: 524, y: 302, w: 96, art: 'beam' }, { x: 896, y: 258, w: 84, art: 'beam' }, { x: 1012, y: 212, w: 92, art: 'beam' }],
  veils: [], lamps: [{ id: 'bluedoor', x: 200, name: 'The upper lane', stop: true }, { id: 'tanneries', x: 1168, name: 'The tanneries', stop: true }],
  picks: [{ id: 'bowl', x: 1062, y: 212 }], folk: [{ id: 'ghita', x: 114 }, { id: 'mehdi', x: 268 }, { id: 'driss', x: 1226 }],
  foes: [{ k: 'ghoul', x: 440, y: 352 }, { k: 'caller', x: 574, y: 302 }, { k: 'ghoul', x: 800, y: 306 }, { k: 'ghoul', x: 940, twin: true }],
  hints: [{ x0: 320, x1: 382, t: 'Climb out of the lane: {jump}' }, { x0: 1240, x1: 1300, t: 'His weight takes your strength. Do not be under him' }],
};
const rabat = {
  id: 'rabat', w: 1740, arena: { x0: 1270, x1: 1720 }, tint: [170, 184, 150], rage: [190, 160, 104], weather: 'flies',
  boss: { k: 'warden', x: 1550, hp: 120, w: 46, h: 122, gap: 96, sp: 0.85, reach: 98, plate: 1, moves: { 1: [['combo', 2], ['charge'], ['rake', 2]], 2: [['combo', 3], ['shower', 3], ['charge', 2], ['rake', 3]] } },
  cats: [[92, 400, 0]], solids: [...shell(1740), { x: 376, y: 350, w: 96, h: 50, art: 'wall' }, { x: 472, y: 300, w: 180, h: 100, art: 'wall' }, { x: 652, y: 350, w: 70, h: 50, art: 'wall' }],
  ledges: [{ x: 540, y: 248, w: 92, art: 'nest' }, { x: 790, y: 346, w: 84, art: 'nest' }, { x: 914, y: 296, w: 90, art: 'nest' }],
  veils: [], lamps: [{ id: 'oudaya', x: 200, name: 'The rampart gate', stop: true }, { id: 'garden', x: 1166, name: 'The walled garden', stop: true }],
  picks: [{ id: 'feather', x: 586, y: 248 }], folk: [{ id: 'allal', x: 114 }, { id: 'hassan', x: 290 }, { id: 'zahra', x: 1222 }],
  foes: [{ k: 'ghoul', x: 520, y: 300 }, { k: 'ghoul', x: 700, y: 350 }, { k: 'ghoul', x: 850, twin: true }, { k: 'caller', x: 960, y: 296 }],
  hints: [{ x0: 316, x1: 378, t: 'Up onto the wall: {jump}' }, { x0: 1240, x1: 1300, t: 'Gold turns half of every blow. Bring him to his knees first: {parry}' }],
};

export const MAPS = [casa, rabat, tangier, chaouen, fes, atlas, desert];
