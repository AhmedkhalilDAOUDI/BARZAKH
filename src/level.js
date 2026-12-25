// The place being played. Everything else imports these names, and they change together when the faqih travels.
import { MAPS, G, WORLD_H } from './maps.js';
export { G, WORLD_H };
export let MAP, WORLD_W, ARENA, SOLIDS, LEDGES, VEILS, LAMPS, PICKUPS, NPC, FOLK, SPAWNS, HINTS;
export const useMap = (m) => { MAP = m; WORLD_W = m.w; ARENA = m.arena; SOLIDS = m.solids; LEDGES = m.ledges; VEILS = m.veils; LAMPS = m.lamps; PICKUPS = m.picks; NPC = m.npc; FOLK = m.folk; SPAWNS = m.foes; HINTS = m.hints; };
useMap(MAPS[0]);
