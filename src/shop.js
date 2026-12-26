// What is sold, who sells it, and what it does once it is owned. Rules only: no DOM, no drawing.
import { isDay } from './clock.js';

// fit: the outfit whose weapon it replaces. need: how many doors must be shut before anybody will sell it.
// heavy, reach, wide, quick, light, hp, guard, dodge, climb, glow, coin, last: what sim.js adds to the bare numbers.
export const ITEMS = {
  olive: { name: 'Olive-wood staff', kind: 'weapon', fit: 'alim', price: 60, reach: 6, light: 2, t: 'Longer, and it hums when it lands.' },
  shod: { name: 'Iron-shod staff', kind: 'weapon', fit: 'alim', price: 170, need: 1, reach: 6, heavy: 1, t: 'Jinn do not care for iron.' },
  cedar: { name: 'Cedar beads', kind: 'weapon', fit: 'medersa', price: 60, light: 3, t: 'Light in the hand. They give more back.' },
  amber: { name: 'Amber beads', kind: 'weapon', fit: 'medersa', price: 170, need: 1, reach: 4, heavy: 1, t: 'Heavy drops of old resin on a new cord.' },
  spout: { name: 'Narrow-necked skin', kind: 'weapon', fit: 'guerab', price: 70, quick: 5, t: 'It fills the cup sooner.' },
  copper: { name: 'Copper cups', kind: 'weapon', fit: 'guerab', price: 170, need: 1, quick: 3, heavy: 1, t: 'Water stays cold in them, and hits harder.' },
  thin: { name: 'Thin qraqeb', kind: 'weapon', fit: 'gnawa', price: 80, quick: 6, t: 'Quicker to close.' },
  steel: { name: 'Steel qraqeb', kind: 'weapon', fit: 'gnawa', price: 180, need: 1, wide: 4, heavy: 1, t: 'A wide, hard ring.' },

  waistcoat: { name: 'Quilted waistcoat', kind: 'body', price: 75, hp: 1, t: 'Worn under everything else.' },
  hide: { name: 'Tanned hide coat', kind: 'body', price: 150, need: 1, hp: 1, guard: 8, t: 'Leather from the vats of Fes.' },
  burnous: { name: 'Camel-hair burnous', kind: 'body', price: 260, need: 3, hp: 2, guard: 4, t: 'Woven tight enough to keep sand out.' },
  soles: { name: 'Soft belgha', kind: 'feet', price: 55, dodge: 7, t: 'Quiet, and quick to turn.' },
  rope: { name: 'Rope soles', kind: 'feet', price: 65, climb: 0.5, dodge: 3, t: 'Sailors wear them on wet ladders.' },
  belt: { name: 'Coin belt', kind: 'charm', price: 90, coin: 0.5, t: 'Nothing you pick up falls out again.' },
  pendant: { name: 'Amber pendant', kind: 'charm', price: 95, glow: 20, t: 'It stays warm all night.' },
  khamsa: { name: 'Silver khamsa', kind: 'charm', price: 190, need: 1, last: 1, t: 'It takes one last blow for you, then wants a rest at a lamp.' },

  tea: { name: 'Mint tea', short: 'Tea', kind: 'drink', price: 8, heal: 2, t: 'Gives back two flames.' },
  honey: { name: 'Thyme honey', short: 'Honey', kind: 'drink', price: 18, heal: 4, t: 'Gives back four flames.' },
  blossom: { name: 'Orange-flower water', short: 'Blossom', kind: 'drink', price: 12, fill: 55, t: 'Fills half your light.' },
  coffee: { name: 'Spiced coffee', short: 'Coffee', kind: 'drink', price: 16, buff: 'beat', secs: 15, t: 'For fifteen seconds every blow counts as on the beat.' },
  rue: { name: 'Sprig of rue', short: 'Rue', kind: 'drink', price: 24, buff: 'ward', secs: 45, t: 'The next blow within forty-five seconds does nothing.' },

  smoke: { name: 'Harmel smoke', short: 'Smoke', kind: 'spell', price: 60, cost: 35, t: 'Wild rue on the coals. Demons close by lose their footing.' },
  salt: { name: 'Ring of salt', short: 'Salt', kind: 'spell', price: 80, cost: 40, secs: 6, t: 'For six seconds no small demon and no thrown fire can cross it.' },
  benzoin: { name: 'Benzoin and warm milk', short: 'Benzoin', kind: 'spell', price: 120, cost: 60, heal: 2, t: 'Old women set it by a sickbed. Gives back two flames.' },
  henna: { name: 'Henna for the hands', short: 'Henna', kind: 'spell', price: 140, need: 1, cost: 45, buff: 'henna', secs: 10, t: 'For ten seconds every blow lands one harder.' },

  horn: { name: 'Broken horn', kind: 'find', price: 12, t: 'Demons leave them. Button makers ask no questions.' },
  cinder: { name: 'Cold cinder', kind: 'find', price: 18, t: 'It was thrown at somebody. It never burned out.' },
};
export const KINDS = { weapon: 'Weapon', body: 'Under the robe', feet: 'Feet', charm: 'Charm', drink: 'Carried', spell: 'Spell', find: 'To sell' };
export const WORN = ['weapon', 'body', 'feet', 'charm'], CARRY = 3, HOARD = 20; // of each drink, and of each thing found
export const many = (it) => (it.kind === 'drink' ? CARRY : it.kind === 'find' ? HOARD : 1);

// x: where in the room. stall: what stands beside them. hours: when there is somebody at the counter. rate: what they put on the price. goods: item and how many a day.
export const SHOPS = {
  'm-omar': { name: 'Maalem Omar', trade: 'Weapons', room: 'bab', x: 330, hours: 'day', says: 'Hold it before you buy it. The hand decides.', goods: { olive: 1, cedar: 1, spout: 1, thin: 1, shod: 1 } },
  'm-kenza': { name: 'Kenza', trade: 'Clothes that stop a blow', room: 'twin', x: 680, hours: 'day', says: 'It is for motorbikes. What you do in it is your business.', goods: { waistcoat: 1, hide: 1 } },
  'm-mourad': { name: 'Mourad', trade: 'Shoes and belts', room: 'marche', x: 430, stall: 'kit-crates', hours: 'day', says: 'Everything for the feet, and something for the pocket.', goods: { soles: 1, belt: 1, coffee: 2 } },
  'm-khadija': { name: 'Lalla Khadija', trade: 'Remedies', room: 'spice', x: 520, stall: 'kit-sacks', hours: 'day', says: 'Tell me where it hurts. No, do not. I can see it.', goods: { tea: 4, honey: 2, blossom: 3, rue: 1 } },
  'm-mbarka': { name: 'Lalla Mbarka', trade: 'Smoke and salt', room: 'riad', x: 358, hours: 'night', says: 'Batoul lends me the court after dark. My mother did this, and hers.', goods: { smoke: 1, salt: 1, benzoin: 1, henna: 1, rue: 2 } },
  'm-saadia': { name: 'Lalla Saadia', trade: 'Wool and leather', room: 'rabat-street', x: 600, stall: 'kit-sacks', hours: 'day', says: 'Feel the weight. Now imagine something hitting it.', goods: { waistcoat: 1, hide: 1, burnous: 1 } },
  'm-benaissa': { name: 'Si Benaissa', trade: 'Ship\'s chandler', room: 'tangier-street', x: 640, stall: 'kit-crates', hours: 'day', says: 'If it is good on a wet deck, it is good on a wall.', goods: { rope: 1, pendant: 1, coffee: 3, tea: 2 } },
  'm-hiba': { name: 'Hiba', trade: 'Mountain herbs', room: 'chaouen-street', x: 500, stall: 'kit-sacks', hours: 'day', rate: 0.9, says: 'I picked the thyme this morning. I walked up for it.', goods: { honey: 3, rue: 2, blossom: 3, tea: 4 } },
  'm-jamal': { name: 'Maalem Jamal', trade: 'Brass and iron', room: 'fes-street', x: 520, hours: 'day', says: 'My grandfather\'s hammer. My grandfather\'s prices, nearly.', goods: { shod: 1, amber: 1, copper: 1, steel: 1, khamsa: 1 } },
  'm-tuda': { name: 'Mother Tuda', trade: 'Smoke and salt', room: 'atlas-house', x: 240, hours: 'both', rate: 0.9, says: 'Shut the door, the heat is going out. Now. What is following you?', goods: { smoke: 1, salt: 1, benzoin: 1, henna: 1, honey: 2 } },
  'm-moussa': { name: 'Moussa', trade: 'Caravan goods', room: 'desert-street', x: 345, hours: 'day', says: 'Water first. Then we talk about money.', goods: { burnous: 1, steel: 1, copper: 1, blossom: 4, tea: 3 } },
  trader: { name: 'Bouih', trade: 'Whatever is in the pack', hours: 'both', rate: 1.2, says: 'I was somewhere else yesterday, and I will be somewhere else tomorrow.', goods: { honey: 1, coffee: 2, rue: 1, khamsa: 1, pendant: 1, amber: 1, rope: 1, salt: 1 } },
};
// The travelling trader: one place a day, and the café in the spice street every night. He goes no further than the night line does.
export const DAY = 57600, today = (save) => Math.floor((save.time || 0) / DAY);
const STOPS = [['casa', 700], ['ville', 520], ['corniche', 560], ['rabat', 620], ['tangier', 740], ['fes', 860], ['atlas', 700], ['desert', 860], ['chaouen', 760]];
export const traderAt = (save) => { if (!isDay(save.clock)) return { id: 'trader', room: 'cafe', x: 372 }; const L = save.beaten.includes('casa') ? STOPS : STOPS.slice(0, 3), [room, x] = L[today(save) % L.length]; return { id: 'trader', room, x }; };
export const minds = (id, day) => { const h = SHOPS[id].hours; return h === 'both' || (h === 'day') === day; };

export const count = (save, id) => save.bag[id] || 0;
const put = (save, id, n) => { const c = count(save, id) + n; if (c > 0) save.bag[id] = c; else delete save.bag[id]; return c; };
export const slotOf = (id) => (ITEMS[id].kind === 'weapon' ? ITEMS[id].fit : ITEMS[id].kind); // each outfit keeps its own weapon
export const wears = (save, id) => save.gear[slotOf(id)] === id;
export const worn = (save) => [save.outfit, 'body', 'feet', 'charm'].map((k) => ITEMS[save.gear[k]]).filter(Boolean);
export const bonus = (save, k) => worn(save).reduce((n, it) => n + (it[k] || 0), 0);

const sold = (save) => { if (save.sold.day !== today(save)) save.sold = { day: today(save) }; return save.sold; }; // shelves are full again every day
export const left = (save, shop, id) => (SHOPS[shop].goods[id] || 0) - (sold(save)[`${shop}:${id}`] || 0);
export const priceOf = (shop, id) => Math.round(ITEMS[id].price * (SHOPS[shop].rate || 1));
export const worth = (id) => Math.floor(ITEMS[id].price / 2); // the same everywhere, and always under the lowest price

// Why something cannot be bought, or '' when it can.
export function refuse(save, shop, id) {
  const it = ITEMS[id], doors = it.need || 0;
  if (!(id in SHOPS[shop].goods)) return 'Not sold here';
  if (many(it) === 1 && count(save, id)) return 'You have it';
  if (save.beaten.length < doors) return doors === 1 ? 'Once a door has been shut' : `Once ${doors} doors have been shut`;
  if (it.fit && !save.outfits.includes(it.fit)) return 'You do not have that outfit yet';
  if (left(save, shop, id) < 1) return 'Sold out until tomorrow';
  if (count(save, id) >= many(it)) return 'You cannot carry more';
  if (save.purse < priceOf(shop, id)) return `You are ${priceOf(shop, id) - save.purse} dh short`;
  return '';
}
export function buy(save, shop, id) {
  const no = refuse(save, shop, id); if (no) return no;
  save.purse -= priceOf(shop, id); put(save, id, 1); const s = sold(save), k = `${shop}:${id}`; s[k] = (s[k] || 0) + 1;
  // the first of its sort is ready to use at once; nothing already chosen is replaced
  if (ITEMS[id].kind === 'drink') save.hand ||= id; if (ITEMS[id].kind === 'spell') save.spell ||= id;
  return '';
}
export function sell(save, shop, id) {
  if (!count(save, id)) return 'You have none';
  save.purse += worth(id); if (!put(save, id, -1)) unhand(save, id);
  const s = sold(save), k = `${shop}:${id}`; if (s[k]) s[k]--; // back on the shelf it came from
  return '';
}
const unhand = (save, id) => { if (wears(save, id)) delete save.gear[slotOf(id)]; if (save.hand === id) save.hand = Object.keys(ITEMS).find((k) => save.bag[k] && ITEMS[k].kind === 'drink') || ''; if (save.spell === id) save.spell = Object.keys(ITEMS).find((k) => save.bag[k] && ITEMS[k].kind === 'spell') || ''; };
export const spend = (save, id) => { if (!put(save, id, -1)) unhand(save, id); };
export const find = (save, id) => { if (count(save, id) < many(ITEMS[id])) put(save, id, 1); };
// Puts a thing on, takes it off again, or makes it the one the quick button uses.
export function equip(save, id) {
  if (!count(save, id)) return 'You do not have it';
  const it = ITEMS[id]; if (it.kind === 'drink') save.hand = id; else if (it.kind === 'spell') save.spell = id; else if (!WORN.includes(it.kind)) return 'It is only good for selling';
  else if (wears(save, id)) delete save.gear[slotOf(id)]; else save.gear[slotOf(id)] = id;
  return '';
}
// A save is a file on somebody's machine: whatever is in it, the shop only ever sees goods it knows and whole numbers.
export function tidy(save) {
  const own = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}), whole = (n) => (Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0);
  save.purse = whole(save.purse); save.sold = own(save.sold); save.gear = own(save.gear);
  save.bag = Object.fromEntries(Object.entries(own(save.bag)).filter(([k, n]) => Object.hasOwn(ITEMS, k) && whole(n)).map(([k, n]) => [k, Math.min(whole(n), many(ITEMS[k]))]));
  save.gear = Object.fromEntries(Object.entries(save.gear).filter(([k, id]) => typeof id === 'string' && save.bag[id] && WORN.includes(ITEMS[id].kind) && slotOf(id) === k));
  for (const [k, kind] of [['hand', 'drink'], ['spell', 'spell']]) if (!save.bag[save[k]] || ITEMS[save[k]].kind !== kind) save[k] = '';
  return save;
}

// The same blows with a better weapon in the hand. The bare moves are never touched.
export const forge = (moves, it) => Object.fromEntries(Object.entries(moves).map(([k, m]) => { const o = { ...m };
  if (o.box && it.reach) o.box = [o.box[0], o.box[1] + it.reach, o.box[2], o.box[3]];
  if (k === 'atk3' && it.heavy && !o.shot) o.dmg += it.heavy;
  if (o.shot) { o.shot = { ...o.shot, h: o.shot.h + (it.wide || 0), strong: it.heavy || 0 }; o.cd = Math.max(0, o.cd - (it.quick || 0)); }
  return [k, o]; }));
