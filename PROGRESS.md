# Progress

Last updated 26 December 2026. Version 0.8.0: the story campaign, the painted guardians, demons and townspeople, day and night, and new music for the streets. Earlier versions: 0.7.0 seven Casablanca districts, 0.6.0 the name BARZAKH and a weapon for each outfit. `baseline-0.5.0` and `baseline-0.3.0` are tagged.

## Implemented

- **The Casablanca quarter** (new): 11 connected rooms instead of one corridor. Four outdoor areas (the original street, Spice street, the back lane, the terraces) and seven interiors (café, spice shop, riad, mason's rooms, canteen, cellars, and a hidden room). Layout and artwork list in LEVEL_GRAPH.md.
- **Routes**: a bar splits the street until it is lifted from the far side. Trench Road can be reached over the roofs with the ring, or through the cellars with a key.
- **Climbing**: ladders, ropes, and rough brick that needs the mason's hooks. Climbing borrows two jump frames, because the hero's sheet has none for it.
- **Side stories**: Fatna's account book, Ba Jilali's three marks, Lalla Batoul's sixth room. They give the cellar key, the hooks and a seventh flame of health, and each holds a clue to who laid the bricks. Progress is saved.
- **Exploration map**: every place shows the rooms you have visited, ways out as "?", barred ways in red, and open errands. Idder's drawing names the rest of Casablanca.
- **Rooms in the other six places** (new): 30 rooms, six to a place counting the long street. Each place has an errand, a locked room with a story, and a door that opens from inside. Layout in LEVEL_GRAPH.md.
- **Artwork** (new): 41 of the first 43 Gemini sheets and 12 of the 15 newer ones are in use: streets, interiors, bosses, the ember-caller, portraits, side-story people, animals, keepsakes and the map. ASSETS.md lists each one.

- **Seven places**: Casablanca, Rabat, Tangier, Chefchaouen, Fes, the High Atlas and Erg Chebbi, each with its own light, weather and ground plan.
- **Story**: skippable intro, an arrival scene and three townspeople in each new place, an ending for each door, and a last scene with Lalla Zhor once all seven are closed. Sources are in LEGENDS.md.
- **Night line**: beating the Doorkeeper opens the other six places in any order. Two tram stops in each place.
- **Bosses**: the Doorkeeper; the Warden of the Hoard (coin armour halves damage until he is on his knees); Antaeus (heals while standing on the ground if left alone); Lalla Aisha (vanishes into water); Boughattat (his blows drain energy); the Mule of the Graves (charges); the Ghoula (goes under the sand). The six new ones share a pool of seven moves.
- **Demons** (new pictures): eight painted ones. The claw fighters and the fire throwers behave as before; which picture stands where depends on the place, the roof and how tough it is.
- **Guardians** (new pictures): all seven, with walking, striking, hurt and fallen poses. Their moves are unchanged.
- **Day and night** (new): 16 minutes for a whole day, a clock button, and a way to wait on the spot. No demon and no guardian by day; people outdoors only by day. The hour is saved.
- **The campaign** (new): an opening incident, a journal, seven doubles to recognise and name or strike down, a revelation once the seven doors are closed, a last fight at the first door, and three endings.
- **Hidden jinn** (new): six, at night only. They look like somebody, do nothing until struck, and leave no mark on the story.
- **Protagonist**: four outfits from Khalil's sprite sheet: alim, medersa student, guerab, Gnawa musician. 26 frames each. Old saves carry their outfits over.
- **Seven Casablanca districts** (new): Bab Marrakech, Marché Central, Centre-ville, Twin Center, Finance City, Cathédrale and the Hassan II waterfront, joined to the Old Medina and to each other, with a map page of their own, a lamp in each, two more tram stops, and an errand for Samira. No demons on the waterfront or by the cathedral.
- **Casablanca's long street** (new): the three painted night streets, joined. Doors, stairs, ladders, roofs, the cellar hatch, the canteen and the arena follow the painting. Lamps keep their names, so older saves still open at the right lamp.
- **Weapons** (new): each outfit has its own. Measured to the middle of a demon, a strike reaches 86 px with the censer, 72 with the beads, 137 with water and 155 with sound. Damage per second on a target standing still: 4.5, 5.25, 3.25 and 2.6. Throws are real moving objects that solids stop, the light ones do not interrupt demons, and none can outreach the 160 px at which a caller notices you. No upward aim: jump to throw higher.
- **Combat**: three-hit combo, sweep, air strike, parry, barrier, dodge, charged shockwave, on a 90 BPM beat clock that also drives the enemies and the music loops.
- **Keepsakes**: one small object to find in each new place.
- **Screens, input**: title, pause, map, outfits, controls, settings, ending. Keyboard, gamepad and touch. Landscape and portrait.
- **Music**: two original pieces for walking, one by night and one by day. Menu, fights and guardians keep the real recordings listed in CREDITS.md. All seven places share the same music.

## Tests

**Weapons**, run on 26 December 2026: 17 rule tests cover all four outfits near, at the edge of their reach, beyond it, facing both ways, against veils, on all seven bosses, and changing outfit in mid blow or mid flight. In the browser, both thrown weapons were checked by touch at five distances. With real keys, the scripted player beat Rabat and the High Atlas as the guerab, Fes and the Doorkeeper as the Gnawa musician, Erg Chebbi as the medersa student, and the Doorkeeper as the alim. Rabat as the guerab was much the hardest: 2 minutes 19 and one fall, because the Warden's coin armour halves blows that are already light.

**The new long street**, same day: 103 checks of errands, doors, climbs, reloads and falls passed with the keyboard and again by touch. One balcony jump on Spice street sometimes fails in the touch script. The version before this one fails at the same step in the same way, and both jump equally high at the same frame rate, so the cause is the script's timing. The way round the bar, the cellar route and the roof route were each played through, the last two up to the closed door. 60 frames per second in the arena.

**The seven districts**, same day: every door, every climb used on the way up and every sack passed with the keyboard and by touch, as did the tram, the bolt, reloads, an older save and Samira's reward. A script stood on every platform and reached the next one through the real rules. The street demons in all five fighting districts were beaten with the alim, and with the Gnawa musician too. The demons up on the roofs were not fought by script. Falling wakes you at that district's lamp. 60 frames per second in the three measured. None of the 152 doors in the game opens onto an attack.

**Everything else** was run on 26 December 2026. After the last changes to demons and doors, these were repeated: the rules, the errands in Rabat, Tangier, Chefchaouen and Fes, their four bosses, and one Casablanca route.

- **Rules** (`npm test`): 94 of 94 pass. Nobody is struck in the first two seconds after a door. For all seven places: every door leads back to where you entered, every person, item and lamp can be reached, every errand can be finished, and no room is a trap.
- **Jumps**: a script stood on every platform of the 36 regional rooms and long streets and jumped, dropped or climbed to the next one through the real rules. All of them can be reached.
- **Regional errands, real input** (headless Chromium): asked, found, returned, locked room, bolt, reload, in all six places. No failures with the keyboard. No failures with touch either, and both runs entered every room. Demons were removed.
- **Casablanca, real input**: 101 checks in six parts, with the keyboard and again with touch. No failures. Demons were removed.
- **Bosses**: all six regions played from the first lamp to the closed door with real keys. No falls and no page errors. Casablanca was cleared the same way by both of its routes.
- **Screens and devices**: pause, death and restart, menus, tram travel, arrival scene, final scene, saved settings, touch and a simulated gamepad all pass.
- **Speed**: 60 frames per second at 1280x720 in the Rabat, Atlas and Casablanca arenas. The game reaches its menu in about 0.9 seconds from this computer and loads 13 MB.

### Not tested

- **No person has played it.** Difficulty and feel are unproven, and the scripted player's times say nothing about a person's.
- No one has played all seven places in one sitting, by script or by hand. The final scene was reached from a prepared save.
- Portrait was looked at in six places in the regions, not played through there.
- Sound was checked by numbers, not by ear. Beat-to-speaker delay is unmeasured.
- No real phone and no physical gamepad. Both were simulated.
- Only headless Chromium. Safari and Firefox are untested.

## Known limits

- **By day the lamps stay lit**, and stars or a moon that are painted into a night picture stay in the sky. Day is made from the night paintings by the game; there are no daytime paintings.
- **Four people have no body yet**: Lalla Zhor, Maalem Barka, Ba Hmad and Aghali. A name stands where each of them does. They talk as before, with their portraits.
- Lamps, veils, the lane bar and the melee light trails are still drawn by code.
- In Casablanca four groups of distant minarets are painted over with sky, and no fight has one in the frame at the same four screen sizes.
- Demons keep to street level in Rabat, Tangier, Chefchaouen and Fes, because minarets are visible from the roofs. A script stood by every demon and in every arena of those four, at four screen sizes, and no minaret was in the frame.
- In Tangier and the High Atlas the door that opens from inside is a second entrance, not a shorter way to the boss.
- The six errands follow the same steps. The layouts and stories differ.
- Demons return each time you re-enter a street.
- There are no demons on the terraces, because the mosque is in plain view behind them.

- **Decided on 26 December 2026**: the medersa student keeps striking with a misbaha (prayer beads), as drawn in the supplied sheet. This is a deliberate exception to the rule in DESIGN_BRIEF.md against worship used as a weapon.
- **The hero's sheet has no recorded author or licence.** It is left out of the GitHub upload, and a copy from there needs `assets/heroes.png` added by hand before it runs.
- The sheet has no seated, dodging or landing poses, so those reuse and tilt other frames.
- There is no audio delay calibration. The wider timing windows are the workaround.
- The eleven people with side stories have no portrait.
- The game was renamed BARZAKH on 26 December 2026. The folder, the git history and the save key `casa-unseen-v1` keep the old name, so nothing saved is lost. The title screen shows the supplied sigil over the city, with the readable BARZAKH title under it.

## Next

Nothing below is built.

1. **Playtest** with people; tune timing, difficulty and sound.
2. **The next Gemini batch** in ART_REQUESTS.md, starting with the hero's climbing frames.
3. **Separate music for each place**, from new recordings Khalil approves.
4. **Daytime paintings**, if the made-up daylight is not good enough.
5. **Bodies for the last four people.**

## Evidence

`evidence/regions/` shows the six places as they are now, `evidence/casablanca/` its rooms, `evidence/quarter/` the same rooms before their artwork, `evidence/seven-places/` the baseline, and the files directly in `evidence/` the first build. They were set up with the debug link to reach each moment.
