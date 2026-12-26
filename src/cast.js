// Who has which body in the game. Every body comes from the painted sheets; there is no drawn stand-in.
import { TALES } from './tales.js';
import { NEIGHBOURS } from './quests.js';
import { SHOPS } from './shop.js';

// Rows in casa/people.png (0 to 4), then regions/people.png (5 to 10): waiting, shifting, talking.
// From 20 to 43: rows in casa/folk.png, where each person was painted for the part.
export const ROWS = {
  jilali: 1, idder: 2, younes: 5, hamza: 6, mfeddal: 7, idriss: 8,
  fatna: 20, batoul: 21, samira: 22, rahma: 23, allal: 24, hassan: 25, zahra: 26, larbi: 27,
  tamou: 28, rachid: 29, rhimou: 30, abdeslam: 31, yamina: 32, ghita: 33, mehdi: 34, driss: 35,
  bilmawen: 36, itto: 37, hammou: 38, ali: 39, moha: 40, zineb: 41, salem: 42, hmad: 43,
  // rows of casa/modern.png, from 44 up. The first twelve are passers-by without a name
  clerk: 44, analyst: 45, banker: 46, architect: 47, student: 48, neighbour: 49, shopper: 50, retired: 51, waiter: 52, rider: 53, guard: 54, vendor: 55,
  zhor: 60, maalem: 61, guerrab: 62, aghali: 63,
  // Merchants, until they have bodies of their own: painted people who are not otherwise in that room. ART_REQUESTS.md asks for the real ones.
  'm-khadija': 0, trader: 9, 'm-omar': 10, 'm-kenza': 50, 'm-mourad': 55, 'm-benaissa': 51, 'm-hiba': 48, 'm-mbarka': 26, 'm-saadia': 28, 'm-tuda': 33, 'm-jamal': 61, 'm-moussa': 63,
};
// Rows of the same picture: jinn dressed like the modern city. They have a walk and no blow, so once struck they show what they are.
export const DISGUISED = { blazer: 56, suit: 57, coat: 58, hoodie: 59 };

const names = { zhor: 'Lalla Zhor', ...Object.fromEntries(Object.entries(NEIGHBOURS).map(([k, v]) => [k, v[0]])) };
for (const k in SHOPS) names[k] = SHOPS[k].name;
for (const t of Object.values(TALES)) for (const k in t.people || {}) names[k] = t.people[k].name;
export const nameOf = (id) => names[id].split(',')[0];
