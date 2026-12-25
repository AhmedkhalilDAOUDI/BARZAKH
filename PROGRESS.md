# Progress

Last updated 25 December 2026. Version 0.3.0, seven places. Local only: nothing published or pushed.

## Implemented

- **Seven places**: Casablanca (about 3,100 px), and six shorter ones of about 1,700 px. Rabat: misty ramparts, garden and river. Tangier: a gale, white town, lighthouse and sea cave. Chefchaouen: blue stairs and the spring. Fes: amber lanes and dye pits. High Atlas: snow, cedars and two lakes. Erg Chebbi: dunes and an uncovered village. Each has its own palette, weather, skyline and ground plan.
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

All run on 25 December 2026 against this build.

- **Rules** (`npm test`): 36 of 36 pass. For every place they check the ground plan, that people stand out of the demons' reach, and that the boss can be beaten by a scripted reader and beats a player who does nothing.
- **Real browser, real key events** (headless Chromium): Casablanca from title to ending in 1:02 of game time. Each of the other six from arrival lamp to closed door in 43 to 55 seconds. No falls and no page errors in those runs. The six were started with the debug link.
- **Screens and devices**: pause, death and restart, menus, tram travel, moving an old save forward, arrival scene, final scene, saved settings, touch and a simulated gamepad all pass.
- **Speed**: 60 frames per second at 1280x720 in the six new boss arenas (median 16.7 ms, slowest frame 16.8 ms).

### Not tested

- **No person has played it.** Difficulty and feel are unproven, and the scripted player's times say nothing about a person's.
- No one has played all seven places in one sitting, by script or by hand. The final scene was reached from a prepared save.
- Sound was checked by numbers, not by ear. Beat-to-speaker delay is unmeasured.
- No real phone and no physical gamepad. Both were simulated.
- Only headless Chromium. Safari and Firefox are untested.

## Known limits

- **To decide**: DESIGN_BRIEF.md rules out worship used as a weapon. The medersa student in the supplied sheet strikes with a misbaha, which is prayer beads. It is in the game as drawn.
- The sprite sheet's author and licence are not recorded. Needed before anything is published.
- The sheet has no seated, dodging or landing poses, so those reuse and tilt other frames.
- There is no audio delay calibration. The wider timing windows are the workaround.
- Only Lalla Zhor has a dialogue portrait.
- The name is provisional.

## Next

Nothing below is built.

1. **Playtest** with Khalil and Julia; tune timing, difficulty and sound.
2. **Separate music for each place**, from new recordings Khalil approves.
3. More of Casablanca: Downtown and Finance City.

## Evidence

Screenshots of this build are in `evidence/seven-places/`; the ones directly in `evidence/` show the earlier build with the old protagonist. They were set up with the debug link to reach each moment.
