// The score, as data. Twelve triplet steps to the bar, 96 BPM, all of it written for this game.
// The guembri carries it: a short low figure that circles while qraqeb and bendir build around it.
// Notes index a five-note scale on D across the instrument's range.
export const GUEMBRI = [55, 65.41, 73.42, 87.31, 98, 110, 130.81, 146.83, 174.61, 196];
const _ = null;
// Two bars each. A number is a plucked note, a string is a muted slap on the skin.
const FIGURES = {
  home: [2, _, _, 7, _, 6, 5, _, 4, 5, _, _, 2, _, _, 3, _, 4, 5, _, 4, 3, _, 1],
  lean: [2, _, _, 5, _, 4, 5, _, _, 6, _, 5, 2, _, 's', 4, _, 3, 4, _, 's', 1, _, _],
  call: [7, _, 6, 7, _, _, 5, _, 6, 5, _, 4, 5, _, 4, 3, _, _, 2, _, 's', 1, _, 1],
  dark: [0, _, _, 0, _, 1, 2, _, _, 's', _, 1, 0, _, _, 3, _, 2, 1, _, 1, 0, _, 's'],
  hunt: [2, _, 2, 5, _, 2, 4, _, 2, 3, _, 1, 2, _, 2, 6, _, 5, 4, _, 3, 1, _, 1],
};
// Eight-figure rounds, sixteen bars, so it turns slowly enough to sink into.
const ROUND = [
  ['home', _, 'home', _, 'lean', _, 'home', 'call'],
  ['home', 'lean', 'home', 'lean', 'call', 'lean', 'home', 'hunt'],
  ['dark', 'dark', 'hunt', 'dark', 'dark', 'call', 'hunt', 'hunt'],
];
// What sounds on step `i` at intensity 0 (walking), 1 (fighting), 2 (the boss): [sound, gain, rate].
export function score(i, level) {
  if (i < 0) return []; // output latency can place the first moments before step zero
  const k = i % 12, bar = Math.floor(i / 12), half = bar % 2, out = [], fig = ROUND[level][Math.floor(bar / 2) % 8], add = (...n) => out.push(n);
  // never fully silent: in the gaps a single low string keeps ringing
  const n = fig ? FIGURES[fig][half * 12 + k] : k === 0 ? (half ? 0 : 2) : _;
  if (n === 's') add('slap', level ? 0.5 : 0.32, 1); else if (n !== _) add('g' + n, (k % 3 === 0 ? 0.72 : 0.55) * (level ? 1 : 0.85), 1);
  // qraqeb: the iron gallop. Long, short, long inside every beat.
  if (level || bar % 8 > 3) { const s = k % 3; add('qraq', [level ? 0.6 : 0.24, level ? 0.24 : 0.08, level ? 0.42 : 0.15][s], s === 0 ? 1 : s === 1 ? 1.12 : 0.94); if (level === 2 && k === 11) add('qraq', 0.3, 0.86); }
  // bendir: the strong beats are the ones the enemies strike on
  if (level === 0) { if (k === 0 && !half) add('bendir', 0.38, 1); }
  else {
    if (k === 0) add('bendir', 0.95, 1); if (k === 6) add('bendir', 0.7, 1.12); if (k === 8 || (half && k === 11)) add('rim', 0.4, 1);
    if (level === 2) { if (k === 3 || k === 9) add('bendir', 0.62, 0.84); if (half && k > 9) add('bendir', 0.5, 1.3); }
  }
  return out;
}
