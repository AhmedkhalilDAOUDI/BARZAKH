// Every place in the game as plain data, shared by the simulation and the painters. No drawing here.
export const G = 400, WORLD_H = 480;
// A place's outer walls and its floor.
const shell = (w) => [{ x: -40, y: -400, w: 48, h: 900 }, { x: 0, y: G, w, h: 160 }, { x: w - 16, y: -400, w: 60, h: 900 }];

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
    { x0: 1230, x1: 1390, t: 'Parry a flame to send it back, or close in and strike', lack: 'resonance' },
    { x0: 1400, x1: 1560, t: 'Awnings and balconies lead to the roofs' },
    { x0: 1960, x1: 2030, t: 'Hold {strike} until the staff rings, then let go', need: 'resonance', veil: 'gate' },
    { x0: 1960, x1: 2030, t: 'A veil of cold light. Something on the roofs hums in answer', lack: 'resonance' },
    { x0: 96, x1: 190, t: 'A veil hides this alcove. The staff has no answer to it yet', lack: 'resonance' },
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
  veils: [], lamps: [{ id: 'imilchil', x: 200, name: 'Imilchil road', stop: true }, { id: 'pass', x: 1112, name: 'The high pass' }],
  picks: [{ id: 'fibula', x: 856, y: 192 }], folk: [{ id: 'bilmawen', x: 120 }, { id: 'itto', x: 290 }, { id: 'hammou', x: 1160 }],
  foes: [{ k: 'ghoul', x: 500, y: 320 }, { k: 'ghoul', x: 620, y: 280 }, { k: 'ghoul', x: 770, y: 360 }, { k: 'caller', x: 940, y: 312 }],
  hints: [{ x0: 310, x1: 420, t: 'The shelves above the hill hold: {jump}' }, { x0: 1185, x1: 1240, t: 'It runs. Meet it as the ring closes: {parry}' }],
};

export const MAPS = [casa, atlas];
export const mapOf = (lamp) => MAPS.find((m) => m.lamps.some((l) => l.id === lamp)) || casa;
