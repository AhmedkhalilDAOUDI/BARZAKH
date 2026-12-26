// Who has a body in the game, and who is waiting for one. Every body comes from the painted sheets; there is no drawn stand-in.
import { TALES } from './tales.js';
import { NEIGHBOURS } from './quests.js';

// Rows in casa/people.png (0 to 4), then regions/people.png (5 to 10): waiting, shifting, talking.
export const ROWS = {
  fatna: 0, jilali: 1, idder: 2, batoul: 3, samira: 4, younes: 5, hamza: 6, mfeddal: 7, idriss: 8, ali: 9, hmad: 10,
  rahma: 0, zahra: 0, ghita: 0, driss: 1, mehdi: 2, hassan: 7, hammou: 7, abdeslam: 8,
};
// No painted figure matches these people's portraits yet. Their name stands where they do, and they still talk.
export const UNSEEN = ['zhor', 'maalem', 'guerrab', 'aghali', 'allal', 'larbi', 'tamou', 'rachid', 'rhimou', 'yamina', 'bilmawen', 'itto', 'moha', 'zineb', 'salem'];

const names = { zhor: 'Lalla Zhor', ...Object.fromEntries(Object.entries(NEIGHBOURS).map(([k, v]) => [k, v[0]])) };
for (const t of Object.values(TALES)) for (const k in t.people || {}) names[k] = t.people[k].name;
export const nameOf = (id) => names[id].split(',')[0];
