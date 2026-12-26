// Seven more places in Casablanca, each one painting wide. Layout only, read off the pictures that tools/cut-districts.py makes.
// They join the quarter at the Old Medina and nowhere else, so none of them is a way round the bar, the veil or the cellars.
// Nobody fights on the waterfront or by the cathedral: the mosque and the cathedral stand in plain view there.
import { G } from './maps.js';

export const FLOOR = { bab: 456, marche: 424, ville: 462, twin: 458, cathedrale: 452, corniche: 400, cfc: 474 };
export const CALM = ['cathedrale', 'corniche'];
// Heights below are rows of the picture; the walking line of each picture becomes G.
export const DISTRICTS = (room) => {
  const add = (id, name, o) => {
    const Y = (y) => (y === undefined ? undefined : G + y - FLOOR[id]), low = (q) => (q.y === undefined ? q : { ...q, y: Y(q.y) });
    return room({ id, name, w: 1194, ...o, ledges: o.tops.map(([x0, x1, y]) => ({ x: x0, y: Y(y), w: x1 - x0 })), climbs: (o.climbs || []).map((c) => ({ k: 'ladder', ...c, y: Y(c.y), y1: c.y1 ? Y(c.y1) : G })),
      doors: o.doors.map(low), finds: o.finds.map(low), foes: (o.foes || []).map(low), animals: (o.animals || []).map(low), glow: o.glow.map(([x, y, r]) => [x, Y(y), r]) });
  };
  return [
    // over the gate: stalls, the blue stairs, the rampart walk, and down the other side
    add('bab', 'Bab Marrakech', {
      tint: [186, 170, 190], lamps: [{ id: 'bablamp', x: 700, name: 'Bab Marrakech' }],
      doors: [{ id: 'bm-gate', x: 598, to: 'l-bab', t: 'Old Medina' }, { id: 'bm-marche', x: 883, to: 'mc-bab', t: 'Marché Central' }, { id: 'bm-sea', x: 1115, to: 'co-bab', t: 'The waterfront' }],
      tops: [[230, 298, 412], [336, 412, 420], [158, 230, 352], [222, 315, 352], [325, 415, 357], [68, 322, 325], [322, 434, 318], [148, 200, 250], [175, 283, 223],
        [282, 436, 248], [434, 492, 255], [518, 676, 212], [704, 760, 255], [758, 880, 248], [745, 838, 318], [838, 925, 320], [757, 838, 352], [880, 1070, 250], [885, 965, 198], [950, 1055, 178]],
      climbs: [{ x: 160, y: 250, x1: 240, y1: 325, k: 'stairs' }, { x: 414, y: 248, x1: 404, y1: 318 }, { x: 456, y: 255, x1: 428, y1: 318, k: 'stairs' }, { x: 734, y: 255, x1: 762, y1: 318, k: 'stairs' }, { x: 775, y: 248, x1: 790, y1: 318 }, { x: 902, y: 250, x1: 887, y1: 320 }],
      finds: [{ id: 'crew1', x: 1015, y: 178 }], foes: [{ k: 'ghoul', x: 180 }, { k: 'ghoul', x: 340, twin: true }, { k: 'caller', x: 300, y: 248 }],
      animals: [{ k: 'cat', x: 100, y: 325, w: 38 }, { k: 'pigeon', x: 590, y: 212, w: 50 }, { k: 'donkey', x: 1000, w: 40 }], glow: [[52, 362, 90], [226, 258, 80], [455, 357, 100], [497, 335, 90], [696, 335, 90], [726, 357, 100], [1158, 345, 100]],
    }),
    // the hall with its gallery in the middle, the arcade roofs on one side and a painted stair on the other
    add('marche', 'Marché Central', {
      tint: [180, 172, 200], lamps: [{ id: 'marchelamp', x: 60, name: 'Marché Central' }],
      doors: [{ id: 'mc-bab', x: 270, to: 'bm-marche', t: 'Bab Marrakech' }, { id: 'mc-hall', x: 600, to: 'cv-hall', t: 'Centre-ville' }, { id: 'mc-sea', x: 862, to: 'co-marche', t: 'The waterfront' }],
      tops: [[62, 375, 272], [132, 300, 215], [145, 230, 158], [0, 110, 119], [492, 552, 296], [550, 647, 312], [645, 702, 296], [950, 1090, 322], [1000, 1190, 268], [820, 905, 276], [955, 1085, 226], [965, 1065, 188]],
      climbs: [{ x: 224, y: 272, show: true }, { x: 520, y: 296 }, { x: 1089, y: 322, x1: 1036, k: 'stairs' }, { x: 1069, y: 226, x1: 1081, y1: 268 }, { x: 148, y: 215, x1: 112, y1: 272, k: 'stairs' }],
      finds: [{ id: 'crew2', x: 40, y: 119 }, { id: 'salt', x: 268, y: 215 }], foes: [{ k: 'ghoul', x: 490 }, { k: 'ghoul', x: 740, twin: true }, { k: 'ghoul', x: 1120 }, { k: 'caller', x: 1010, y: 322 }],
      animals: [{ k: 'cat', x: 690, y: 296, w: 14 }, { k: 'calico', x: 330, y: 272, w: 40 }, { k: 'pigeon', x: 1120, y: 268, w: 50 }], glow: [[35, 318, 100], [272, 335, 90], [437, 337, 90], [472, 325, 80], [597, 227, 120], [560, 266, 70], [634, 266, 70], [722, 325, 80], [757, 337, 90], [1158, 318, 100]],
    }),
    // fire escapes and balconies on both banks of the tram line
    add('ville', 'Centre-ville', {
      tint: [172, 164, 192], lamps: [{ id: 'villestop', x: 690, stop: true, name: 'Centre-ville' }],
      doors: [{ id: 'cv-hall', x: 78, to: 'mc-hall', t: 'Marché Central' }, { id: 'cv-twin', x: 240, to: 'tw-ville', t: 'Twin Center' }, { id: 'cv-cath', x: 1035, to: 'ca-ville', t: 'Cathédrale', lock: 'gardenbolt', deny: 'Bolted from the other side.' }],
      tops: [[174, 213, 345], [174, 213, 283], [174, 213, 213], [174, 213, 151], [258, 292, 265], [258, 292, 330], [315, 350, 249], [358, 448, 249], [463, 499, 249], [315, 350, 320], [358, 448, 320], [463, 499, 320], [248, 300, 138], [298, 495, 168],
        [625, 732, 372], [838, 886, 444], [764, 815, 386], [820, 870, 353], [822, 960, 328], [822, 958, 254], [820, 960, 180], [978, 1095, 285], [1090, 1190, 253], [1090, 1190, 333], [206, 264, 330]],
      climbs: [{ x: 184, y: 345, show: true }, { x: 204, y: 283, x1: 191, y1: 345, k: 'stairs' }, { x: 205, y: 213, x1: 190, y1: 283, k: 'stairs' }, { x: 200, y: 151, x1: 188, y1: 213, k: 'stairs' }, { x: 270, y: 265, x1: 286, y1: 330, k: 'stairs' }, { x: 925, y: 254, x1: 900, y1: 328 }, { x: 868, y: 180, y1: 254 }, { x: 917, y: 180, y1: 254 }],
      finds: [{ id: 'crew3', x: 440, y: 168 }], foes: [{ k: 'ghoul', x: 460 }, { k: 'ghoul', x: 905, twin: true }, { k: 'caller', x: 850, y: 254 }],
      animals: [{ k: 'pigeon', x: 340, y: 168, w: 40 }, { k: 'cat', x: 930, y: 180, w: 30 }], glow: [[159, 318, 110], [247, 295, 60], [310, 296, 80], [453, 296, 80], [507, 298, 80], [312, 379, 80], [387, 379, 80], [451, 379, 80], [632, 324, 60], [810, 324, 60], [867, 298, 60], [1143, 318, 110]],
    }),
    // terraces that climb to the roofs under the two towers
    add('twin', 'Twin Center', {
      tint: [186, 172, 196], lamps: [{ id: 'twinlamp', x: 290, name: 'Twin Center' }],
      doors: [{ id: 'tw-ville', x: 178, to: 'cv-twin', t: 'Centre-ville' }, { id: 'tw-cath', x: 913, to: 'ca-twin', t: 'Cathédrale' }, { id: 'tw-cfc', x: 1105, to: 'cf-twin', t: 'Finance City' }],
      tops: [[145, 345, 350], [12, 125, 345], [345, 523, 328], [525, 713, 283], [600, 700, 210], [700, 942, 234], [615, 700, 164], [702, 808, 160], [940, 1078, 203], [958, 1003, 283], [1020, 1068, 283], [958, 1068, 353], [725, 888, 357]],
      climbs: [{ x: 268, y: 350, x1: 230, k: 'stairs' }, { x: 547, y: 283, y1: 366, hang: true }, { x: 704, y: 234, x1: 656, y1: 283, k: 'stairs' }],
      finds: [{ id: 'crew4', x: 760, y: 160 }], foes: [{ k: 'ghoul', x: 510 }, { k: 'ghoul', x: 680, twin: true }, { k: 'caller', x: 640, y: 283 }],
      animals: [{ k: 'calico', x: 70, y: 345, w: 40 }, { k: 'pigeon', x: 1010, y: 203, w: 40 }], glow: [[225, 369, 80], [276, 290, 60], [354, 392, 80], [411, 392, 80], [465, 392, 80], [619, 361, 110], [726, 394, 80], [778, 394, 80], [829, 394, 80], [881, 394, 80], [1088, 358, 80], [1131, 356, 80]],
    }),
    // quiet: the garden wall, then over the lane arch and the balconies to the roofs
    add('cathedrale', 'Cathédrale', {
      tint: [180, 178, 200], lamps: [{ id: 'gardenlamp', x: 350, name: 'Cathédrale' }],
      doors: [{ id: 'ca-twin', x: 665, to: 'tw-cath', t: 'Twin Center' }, { id: 'ca-ville', x: 955, to: 'cv-cath', t: 'Unbolt the gate to Centre-ville', sets: 'gardenbolt' }],
      tops: [[1002, 1060, 384], [912, 995, 342], [1065, 1190, 357], [1025, 1190, 278], [970, 1025, 262], [808, 900, 298], [808, 900, 365], [632, 806, 285], [632, 765, 239], [750, 910, 160], [715, 790, 353]],
      climbs: [{ x: 1024, y: 384, x1: 1060, k: 'stairs' }, { x: 1091, y: 278, y1: 357 }, { x: 738, y: 239, y1: 285 }, { x: 785, y: 160, x1: 766, y1: 285 }],
      finds: [{ id: 'crew5', x: 870, y: 160 }],
      animals: [{ k: 'cat', x: 690, y: 285, w: 30 }, { k: 'pigeon', x: 480, w: 60 }, { k: 'calico', x: 1130, y: 357, w: 30 }], glow: [[91, 355, 120], [216, 270, 80], [309, 277, 60], [435, 355, 120], [711, 402, 70], [789, 402, 70], [917, 355, 120]],
    }),
    // quiet: the sea, two flights of stairs, and the longest view in the game
    add('corniche', 'Hassan II waterfront', {
      tint: [186, 180, 200], lamps: [{ id: 'sealamp', x: 400, name: 'The waterfront' }],
      doors: [{ id: 'co-bab', x: 212, to: 'bm-sea', t: 'Bab Marrakech' }, { id: 'co-marche', x: 897, to: 'mc-sea', t: 'Marché Central' }],
      tops: [[485, 860, 288], [915, 1082, 292], [1072, 1190, 208], [925, 1066, 212], [1090, 1175, 154], [1092, 1130, 246]],
      climbs: [{ x: 509, y: 288, x1: 482, k: 'stairs' }, { x: 770, y: 288 }, { x: 967, y: 292 }, { x: 1034, y: 292, x1: 1069, k: 'stairs' }, { x: 1108, y: 246, x1: 1054, y1: 292, k: 'stairs' }, { x: 1090, y: 208, x1: 1112, y1: 246, k: 'stairs' }],
      finds: [{ id: 'crew6', x: 1030, y: 212 }, { id: 'prints', x: 1125 }],
      animals: [{ k: 'pigeon', x: 620, y: 288, w: 60 }, { k: 'pigeon', x: 330, w: 50 }, { k: 'cat', x: 1130, y: 208, w: 30 }], glow: [[95, 325, 110], [174, 328, 70], [212, 318, 70], [527, 233, 70], [571, 233, 70], [617, 233, 70], [664, 233, 70], [702, 231, 70], [610, 324, 80], [664, 324, 80], [716, 324, 80], [975, 247, 70], [957, 162, 70], [1063, 164, 70], [1137, 330, 120]],
    }),
    // glass and concrete: a deck over the tram, and a fire escape to the last roof
    add('cfc', 'Finance City', {
      tint: [178, 190, 206], lamps: [{ id: 'cfcstop', x: 450, stop: true, name: 'Finance City' }],
      doors: [{ id: 'cf-twin', x: 1112, to: 'tw-cfc', t: 'Twin Center' }],
      tops: [[252, 770, 352], [790, 1030, 380], [1030, 1150, 374], [68, 255, 315], [60, 157, 196], [940, 988, 330], [940, 988, 298], [940, 988, 258], [840, 1030, 207]],
      climbs: [{ x: 263, y: 352, x1: 184, k: 'stairs', base: 367 }, { x: 746, y: 352, x1: 792, k: 'stairs', base: 333 }, { x: 146, y: 196, x1: 138, y1: 315 }, { x: 973, y: 330, y1: 380 }, { x: 967, y: 298, x1: 969, y1: 330, k: 'stairs' }, { x: 976, y: 258, x1: 963, y1: 298, k: 'stairs' }, { x: 956, y: 207, y1: 258 }],
      finds: [{ id: 'crew7', x: 880, y: 207 }], foes: [{ k: 'ghoul', x: 690 }, { k: 'ghoul', x: 860, twin: true }, { k: 'caller', x: 640, y: 352 }],
      animals: [{ k: 'pigeon', x: 130, y: 315, w: 50 }, { k: 'cat', x: 400, y: 352, w: 40 }], glow: [[165, 380, 130], [390, 300, 90], [615, 372, 110], [930, 420, 110], [1090, 420, 110], [570, 468, 60], [785, 468, 60], [1010, 468, 60]],
    }),
  ];
};
