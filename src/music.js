// Real recordings, cut to whole beats at the players' own tempo of 90 a minute. Sources and licences: CREDITS.md.
export const LEAD = 0.03; // every loop file opens this long before its first beat
export const TRACKS = {
  walk: { file: 'walk.wav', beats: 32 }, // guembri, alone
  fight: { file: 'fight.wav', beats: 32 }, // guembri, a denser riff
  iron: { file: 'iron.wav', beats: 16 }, // qraqeb, filtered to the iron alone
  skin: { file: 'skin.wav', beats: 16 }, // bendir
  cafe: { file: 'cafe.mp3', beats: 0 }, // a live Marrakesh session, off the beat clock: menus and endings only
};
// loudness by intensity: -1 title and endings, 0 walking, 1 fighting, 2 a boss
const MIX = { walk: [0, 0.95, 0, 0], fight: [0, 0, 0.95, 1], iron: [0, 0, 0.34, 0.46], skin: [0, 0, 0.5, 0.75], cafe: [0.9, 0, 0, 0] };
export const mix = (track, level) => MIX[track][level + 1];
