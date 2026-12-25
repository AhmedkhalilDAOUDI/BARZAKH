// Old Medina, one compact stretch. Pure data shared by the simulation and the painter.
export const G = 400, WORLD_W = 3140, WORLD_H = 480;
export const ARENA = { x0: 2670, x1: 3120 };

export const SOLIDS = [
  { x: -40, y: -400, w: 48, h: 900 },
  { x: 0, y: G, w: WORLD_W, h: 160 },
  { x: 3124, y: -400, w: 60, h: 900 },
  { x: 716, y: 376, w: 34, h: 24, art: 'crates' },
  { x: 750, y: 352, w: 34, h: 48, art: 'crates2' },
  { x: 2010, y: 96, w: 50, h: 232, art: 'wall' },
  { x: 2250, y: 376, w: 40, h: 24, art: 'crates' },
];
export const LEDGES = [
  { x: 836, y: 338, w: 66, art: 'awning', c: 0 },
  { x: 1392, y: 350, w: 72, art: 'awning', c: 1 },
  { x: 1488, y: 302, w: 74, art: 'balcony' },
  { x: 1580, y: 254, w: 176, art: 'roof' },
  { x: 1806, y: 254, w: 186, art: 'roof' },
  { x: 2150, y: 344, w: 70, art: 'awning', c: 2 },
  { x: 2330, y: 338, w: 84, art: 'balcony' },
];
// Veils only break to the resonance shockwave.
export const VEILS = [
  { id: 'niche', x: 84, y: 336, w: 10, h: 64 },
  { id: 'gate', x: 2030, y: 328, w: 12, h: 72 },
];
export const LAMPS = [
  { id: 'gatestop', x: 214, name: 'Old Medina Gate', stop: true },
  { id: 'fountain', x: 1012, name: 'Fountain Court' },
  { id: 'trench', x: 2560, name: 'Trench Road', stop: true },
];
export const PICKUPS = [
  { id: 'resonance', x: 1930, y: 254 },
  { id: 'burgundy', x: 44, y: G },
];
export const NPC = { x: 1130 };
// People still out after dark. Each has something short to say.
export const FOLK = [{ id: 'maalem', x: 330 }, { id: 'guerrab', x: 1062 }, { id: 'rahma', x: 1216 }, { id: 'aghali', x: 2618 }];
export const SPAWNS = [
  { k: 'ghoul', x: 610 }, { k: 'ghoul', x: 850 },
  { k: 'caller', x: 1400 }, { k: 'ghoul', x: 1700 },
  { k: 'caller', x: 1700, y: 254 }, { k: 'ghoul', x: 1880, y: 254 },
  { k: 'ghoul', x: 2200, twin: true }, { k: 'caller', x: 2372, y: 338 }, { k: 'ghoul', x: 2400, twin: true },
];
// Hints name actions; the UI swaps in the glyphs for keyboard, gamepad or touch.
export const HINTS = [
  { x0: 230, x1: 420, t: 'Walk: {move}   Climb: {jump}' },
  { x0: 420, x1: 690, t: 'Hit: {strike}   Block as the ring closes: {parry}' },
  { x0: 690, x1: 840, t: 'Hold {jump} to climb higher' },
  { x0: 850, x1: 985, t: 'Low sweep: {down} + {strike}   Slip through a blow: {dodge}' },
  { x0: 1230, x1: 1390, t: 'Parry a flame to send it back, or close in and strike' },
  { x0: 1400, x1: 1560, t: 'Awnings and balconies lead to the roofs' },
  { x0: 1960, x1: 2030, t: 'Hold {strike} until the staff rings, then let go', need: 'resonance', veil: 'gate' },
  { x0: 1960, x1: 2030, t: 'A veil of cold light. Something on the roofs hums in answer', lack: 'resonance' },
  { x0: 96, x1: 190, t: 'A veil hides this alcove. The staff has no answer to it yet', lack: 'resonance' },
];
