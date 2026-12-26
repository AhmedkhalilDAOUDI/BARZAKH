// Real recordings, cut to whole beats at the players' own tempo of 90 a minute. Sources and licences: CREDITS.md.
export const LEAD = 0.03; // every loop file opens this long before its first beat
export const TRACKS = {
  woven: { file: 'BARZAKH_Nahawand_Woven_v7.ogg', beats: 96, lead: 0 }, // the streets at night
  sunlit: { file: 'BARZAKH_Sunlit_Medina.ogg', beats: 96, lead: 0 }, // the streets by day
  walk: { file: 'walk.wav', beats: 32 }, // guembri, alone: heard only where a browser cannot play the two above
  fight: { file: 'fight.wav', beats: 32 }, // guembri, a denser riff
  iron: { file: 'iron.wav', beats: 16 }, // qraqeb, filtered to the iron alone
  skin: { file: 'skin.wav', beats: 16 }, // bendir
  cafe: { file: 'cafe.mp3', beats: 0 }, // a live Marrakesh session, off the beat clock: menus and endings only
};
// loudness by intensity: -1 title and endings, 0 walking, 1 fighting, 2 a boss
const MIX = { walk: [0, 0.95, 0, 0], fight: [0, 0, 0.95, 1], iron: [0, 0, 0.34, 0.46], skin: [0, 0, 0.5, 0.75], cafe: [0.9, 0, 0, 0] };
// The walking music goes by the hour, and falls back to the guembri if its own file is not there.
const OUT = { woven: 0.62, sunlit: 0.58 };
export const mix = (track, level, day = false, ready = () => true) => {
  const now = day ? 'sunlit' : 'woven'; if (track in OUT) return level === 0 && track === now && ready(now) ? OUT[track] : 0;
  return track === 'walk' && ready(now) ? 0 : MIX[track][level + 1];
};
