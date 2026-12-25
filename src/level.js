// The place being played. Everything else imports these names, and they change together when the faqih travels.
import { G, WORLD_H } from './maps.js';
import { ROOMS, regionOf } from './rooms.js';
export { G, WORLD_H };
// MAP is the room underfoot, LAND the region it belongs to.
export let MAP, LAND, WORLD_W, ARENA, SOLIDS, LEDGES, VEILS, LAMPS, PICKUPS, NPC, FOLK, SPAWNS, HINTS;
export const useMap = (m) => { MAP = m; LAND = regionOf(m); WORLD_W = m.w; ARENA = m.arena; SOLIDS = m.solids; LEDGES = m.ledges; VEILS = m.veils; LAMPS = m.lamps; PICKUPS = m.picks; NPC = m.npc; FOLK = m.folk; SPAWNS = m.foes; HINTS = m.hints; };
useMap(ROOMS[0]);
