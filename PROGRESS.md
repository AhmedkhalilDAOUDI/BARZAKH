# Progress

Last updated 26 December 2026. Version 0.4.0, the Casablanca quarter. The seven-place build before it is tagged `baseline-0.3.0`. Local only: nothing published or pushed.

## Implemented

- **The Casablanca quarter** (new): 11 connected rooms instead of one corridor. Four outdoor areas (the original street, Spice street, the back lane, the terraces) and seven interiors (café, spice shop, riad, mason's rooms, canteen, cellars, and a hidden room). Layout and artwork list in LEVEL_GRAPH.md.
- **Routes**: a bar splits the street until it is lifted from the far side. Trench Road can be reached over the roofs with the ring, or through the cellars with a key.
- **Climbing**: ladders, ropes, and rough brick that needs the mason's hooks. Uses the climbing frames in Khalil's sheet.
- **Side stories**: Fatna's account book, Ba Jilali's three marks, Lalla Batoul's sixth room. They give the cellar key, the hooks and a seventh flame of health, and each holds a clue to who laid the bricks. Progress is saved.
- **Exploration map**: shows rooms once visited, ways out as "?", and barred ways in red. Idder's drawing names the rest.
- **Ghoul**: Casablanca's ghouls now use the delivered Gemini sheet.

- **Seven places**: Casablanca, and six single streets of about 1,700 px. Rabat: misty ramparts, garden and river. Tangier: a gale, white town, lighthouse and sea cave. Chefchaouen: blue stairs and the spring. Fes: amber lanes and dye pits. High Atlas: snow, cedars and two lakes. Erg Chebbi: dunes and an uncovered village. Each has its own palette, weather, skyline and ground plan.
- **Story**: skippable intro, an arrival scene and three townspeople in each new place, an ending for each door, and a last scene with Lalla Zhor once all seven are closed. Sources are in LEGENDS.md.
- **Night line**: beating the Doorkeeper opens the other six places in any order. Two tram stops in each place.
- **Bosses**: the Doorkeeper; the Warden of the Hoard (coin armour halves damage until he is on his knees); Antaeus (heals while standing on the ground if left alone); Lalla Aisha (vanishes into water); Boughattat (his blows drain energy); the Mule of the Graves (charges); the Ghoula (goes under the sand). The six new ones share a pool of seven moves.
- **Demons**: the ghoul and the ember-caller, redrawn for each place with their own horns, skin and torn clothes. They fight the same way everywhere, with small changes to speed and toughness.
- **Protagonist**: four outfits from Khalil's sprite sheet: alim, medersa student, guerab, Gnawa musician. 26 frames each, with smoke, bead, water and sound-wave attacks. Same damage and reach. Old saves carry their outfits over.
- **Combat**: three-hit combo, sweep, air strike, parry, barrier, dodge, charged shockwave, on a 90 BPM beat clock that also drives the enemies and the music loops.
- **Keepsakes**: one small object to find in each new place.
- **Screens, input**: title, pause, map, outfits, controls, settings, ending. Keyboard, gamepad and touch. Landscape and portrait.
- **Music**: real recordings, listed in CREDITS.md. All seven places share the same four.

## Tests

All run on 25 and 26 December 2026 against this build.

- **Rules** (`npm test`): 44 of 44 pass. Eight cover the quarter: every door leads back to where you entered, every person, item and lamp can be reached, all three stories can be finished, Trench Road stays reachable with either route removed, and no room is a trap.
- **Quarter, real input** (headless Chromium): every door, ladder, rope, the rough wall, all three stories, a reload in mid-story, and falling far from the last lamp. 91 checks with the keyboard and the same 91 with touch, in six parts, with demons removed.
- **Quarter with demons**: a new game round to the souk and the bar lifted; the cellar route through to the boss and the closing panel; the street and veil route to the same. No falls and no page errors.
- **Other six places**: each played from arrival lamp to closed door with real keys. No falls and no page errors.
- **Screens and devices**: pause, death and restart, menus, tram travel, moving an old save forward, arrival scene, final scene, saved settings, touch and a simulated gamepad all pass.
- **Speed**: 60 frames per second at 1280x720 in all seven boss arenas. The new rooms open in 5 to 12 ms with plain art.

### Not tested

- **No person has played it.** Difficulty and feel are unproven, and the scripted player's times say nothing about a person's.
- No one has played all seven places in one sitting, by script or by hand. The final scene was reached from a prepared save.
- Sound was checked by numbers, not by ear. Beat-to-speaker delay is unmeasured.
- No real phone and no physical gamepad. Both were simulated.
- Only headless Chromium. Safari and Firefox are untested.

## Known limits

- **The new rooms look unfinished on purpose.** They are plain shapes until the Gemini pictures are exported, and their five residents borrow figures from other cities.
- Only cats are visible. A donkey, a pigeon and a gull have places in the data but no sprite.
- The other six places are still single streets.
- Demons return each time you re-enter a street.
- There are no demons on the terraces, because the mosque is in plain view behind them.

- **To decide**: DESIGN_BRIEF.md rules out worship used as a weapon. The medersa student in the supplied sheet strikes with a misbaha, which is prayer beads. It is in the game as drawn.
- The sprite sheet's author and licence are not recorded. Needed before anything is published.
- The sheet has no seated, dodging or landing poses, so those reuse and tilt other frames.
- There is no audio delay calibration. The wider timing windows are the workaround.
- Only Lalla Zhor has a dialogue portrait.
- The name is provisional.

## Next

Nothing below is built.

1. **Playtest** with Khalil and Julia; tune timing, difficulty and sound.
2. **Install the Gemini artwork** room by room as it is exported.
3. **Expand the next region** the same way, with its own shape.
4. **Separate music for each place**, from new recordings Khalil approves.
5. More of Casablanca: Downtown and Finance City.

## Evidence

`evidence/quarter/` shows the new rooms, `evidence/seven-places/` the baseline, and the files directly in `evidence/` the first build. They were set up with the debug link to reach each moment.
