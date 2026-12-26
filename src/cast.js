// Who has a body in the game, and who is waiting for one. Every body comes from the painted sheets; there is no drawn stand-in.
import { TALES } from './tales.js';
import { NEIGHBOURS } from './quests.js';

// Rows in casa/people.png (0 to 4), then regions/people.png (5 to 10): waiting, shifting, talking.
// From 20 up: rows in casa/folk.png, where each person was painted for the part.
export const ROWS = {
  jilali: 1, idder: 2, younes: 5, hamza: 6, mfeddal: 7, idriss: 8,
  fatna: 20, batoul: 21, samira: 22, rahma: 23, allal: 24, hassan: 25, zahra: 26, larbi: 27,
  tamou: 28, rachid: 29, rhimou: 30, abdeslam: 31, yamina: 32, ghita: 33, mehdi: 34, driss: 35,
  bilmawen: 36, itto: 37, hammou: 38, ali: 39, moha: 40, zineb: 41, salem: 42, hmad: 43,
};
// No painted figure matches these people's portraits yet. Their name stands where they do, and they still talk.
export const UNSEEN = ['zhor', 'maalem', 'guerrab', 'aghali'];

const names = { zhor: 'Lalla Zhor', ...Object.fromEntries(Object.entries(NEIGHBOURS).map(([k, v]) => [k, v[0]])) };
for (const t of Object.values(TALES)) for (const k in t.people || {}) names[k] = t.people[k].name;
export const nameOf = (id) => names[id].split(',')[0];
