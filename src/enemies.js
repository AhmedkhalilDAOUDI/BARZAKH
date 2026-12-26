// Every demon and guardian, from the painted sheets cut by tools/cut-jinn.py: 4 x 4 cells of waiting, walking, the blow (raised, landing, through, recovered) and hurt to fallen.
import { airOf } from './demons.js';
import { DISGUISED } from './cast.js';
import { pics as town } from './quarter.js';

// sheet: [cell, sole]
const CELL = { keeper: [190, 180], warden: [190, 180], antaeus: [190, 180], aisha: [180, 170], boughattat: [190, 180], mule: [180, 170], ghoula: [190, 180],
  stalker: [96, 88], ambusher: [96, 88], sentinel: [96, 88], charger: [96, 88], guardian: [108, 98], ash: [96, 88], sand: [104, 94], illusionist: [96, 88] };
const HOOFED = ['fatna', 'batoul', 'zahra', 'hassan', 'driss', 'rachid']; // somebody you know, except for the feet
const pics = {}, none = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
const fetchPic = (k, src) => { const im = pics[k] = new Image(); im.src = src; return im.decode(); };
export const loadEnemies = () => Promise.all([...Object.keys(CELL).concat('key', 'link').map((k) => fetchPic(k, `assets/enemies/${k}.png`)), ...HOOFED.map((k) => fetchPic('h-' + k, `assets/casa/h-${k}.png`))]);
export const chain = () => pics;

const cut = (k, i, r, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(pics[k], -(i % 4) * w, -((i >> 2) + r) * h); return c; };
const POSES = { idle: [0, 1, 2, 3], walk: [4, 5, 6, 7], wind: [8], hit: [9, 10], back: [11], hurt: [12, 13], daze: [13, 14], fall: [15] };
const made = {}, plain = (k) => { const at = [0, 1, 2, 3].map((i) => { const c = document.createElement('canvas'); c.width = 84; c.height = 92; c.getContext('2d').drawImage(town.modern, -i * 84, (44 - DISGUISED[k]) * 92); return { img: c, fx: none }; }); return { idle: [at[0], at[0], at[0], at[0]], walk: [at[1], at[0], at[2], at[0]], talk: [at[0]], ox: 40, oy: 88 }; };
// A sheet as named poses, cut the first time it is asked for. ox and oy: where its feet are.
export const bodyOf = (k) => (made[k] ||= (() => {
  if (DISGUISED[k.slice(2)]) return plain(k.slice(2));
  const man = k.startsWith('h-'), [w, oy] = man ? [84, 88] : CELL[k], h = man ? 92 : w, at = Array.from({ length: 16 }, (_, i) => ({ img: cut(k, i, 0, w, h), fx: man ? none : cut(k, i, 4, w, h) }));
  const P = man ? { ...POSES, talk: [8], wind: [k === 'h-batoul' ? 10 : 11], hit: [12, 12], back: [11], hurt: [13, 14] } : POSES;
  return { ...Object.fromEntries(Object.entries(P).map(([n, v]) => [n, v.map((i) => at[i])])), ox: man ? 40 : w / 2, oy };
})());
export const guardian = (k) => ({ ...bodyOf(k), ...airOf(k) });

// Which demon answers for a place. The body tells you the fight: a sabre strikes twice, armour is slow and hard to bring down, a ram is quick.
export const lookOf = (f, region) => {
  if (f.man) return f.wild && (f.st === 'calm' || !DISGUISED[f.man]) ? 'h-' + f.man : 'stalker';
  if (f.k === 'caller') return { desert: 'sand', fes: 'illusionist', tangier: 'illusionist' }[region] || 'ash';
  return f.twin ? 'sentinel' : f.max >= 7 ? 'guardian' : f.sp > 1 ? 'charger' : f.hy < 400 || f.id % 3 === 1 ? 'ambusher' : 'stalker';
};
export const poseOf = (f, A, s, T) => {
  const two = (a) => A[a][f.t < 8 ? 0 : 1], moving = Math.abs(f.vx) > 0.2;
  switch (f.st) {
    case 'heap': return A.fall[0];
    case 'rouse': return f.t < 9 ? A.daze[1] : f.t < 18 ? A.daze[0] : A.wind[0];
    case 'wind': return f.k === 'ghoul' && f.alt ? A.back[0] : A.wind[0];
    case 'strike': return f.t < 7 ? A.hit[0] : f.t < 24 ? A.hit[1] : A.back[0];
    case 'cast': return A.hit[f.t < 12 ? 1 : 0];
    case 'hurt': case 'daze': return two('hurt');
    case 'calm': return Math.abs(f.x - s.p.x) < 44 && A.talk ? A.talk[0] : A.idle[(T >> 4) % 4];
    default: return moving ? A.walk[(T >> 3) % 4] : A.idle[(T >> 4) % 4];
  }
};
