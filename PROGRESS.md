# Progress

Last updated 26 December 2026. Version 0.9.0: climbing and platforms rebuilt after Khalil's playtest, a new map, an opening scene and guardian titles. Earlier versions: 0.8.0 the story campaign, painted guardians and townspeople, day and night, new street music, 0.7.0 seven Casablanca districts, 0.6.0 the name BARZAKH and a weapon for each outfit. `baseline-0.5.0` and `baseline-0.3.0` are tagged.

## Implemented

- **The Casablanca quarter** (new): 11 connected rooms instead of one corridor. Four outdoor areas (the original street, Spice street, the back lane, the terraces) and seven interiors (café, spice shop, riad, mason's rooms, canteen, cellars, and a hidden room). Layout and artwork list in LEVEL_GRAPH.md.
- **Routes**: a bar splits the street until it is lifted from the far side. Trench Road can be reached over the roofs with the ring, or through the cellars with a key.
- **Platforms and climbing** (rebuilt): painted stairs and ladders that did nothing are now real, and climbs follow the slope of the picture. Some painted ways up stay out of use: section 9 of ART_REQUESTS.md lists them. Every surface, stair, ladder, rope and door carries a mark drawn from the collision data, with a stronger version in Settings.
- **Movement** (tuned): a jump that falls up to 13 px short of a ledge ends in a pull-up, the nearest ladder is chosen, stairs also answer to left and right, and starting and turning are a little quicker. Jump height, speed and combat are unchanged.
- **Ropes and brick**: ladders, ropes, and rough brick that needs the mason's hooks. Climbing borrows two jump frames, because the hero's sheet has none for it.
- **Side stories**: Fatna's account book, Ba Jilali's three marks, Lalla Batoul's sixth room. They give the cellar key, the hooks and a seventh flame of health, and each holds a clue to who laid the bricks. Progress is saved.
- **Exploration map** (rebuilt): the Old Medina and the whole city on two pages, one page for each other place. Walked, unwalked, here, goal, tram, open and shut are told apart, with a legend. Choosing a place shows its floor plan, where you stand, and each way out with the reason when it is shut. Idder's drawing still names the rest of the Old Medina.
- **Scenes** (new): the game opens on the market emptying at dusk. Each of the seven districts has a two-line first look, once in a save. Each guardian gets its name on screen while it gets up. The opening has a skip button, a guardian's title goes at the press of jump or strike, and a first look is two lines to press through. With *Reduce shake and flashes* on the camera cuts instead of moving. No fight timing changed.
- **Rooms in the other six places** (new): 30 rooms, six to a place counting the long street. Each place has an errand, a locked room with a story, and a door that opens from inside. Layout in LEVEL_GRAPH.md.
- **Artwork** (new): 88 Gemini originals are in the project. ASSETS.md says what each one became, and which are no longer used.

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

### Version 0.9.0, 26 December 2026

Headless Chromium, never more than two browsers at once.

- **Rules** (`npm test`): 123 of 123 pass.
- **Every route** (`node tools/routes.mjs`, results in ROUTES.md): in all 54 rooms every surface can be reached from the ground and left again under the game's own rules, and every climb arrives. The check was fed a broken room to show that it can fail.
- **Climbs with real input**: 100 stairs, ladders and ropes in 35 rooms, up and down, with keys (a direction held as well as Up) and again with simulated touch. The hero was put at the foot of each by script. No failures. The hanging ladder at Twin Center and the two rough brick walls were climbed in the rules test only.
- **The whole campaign, real keys**: New game to the ending "Two lamps", no falls, no errors. It was played in parts, each from a save the campaign itself had made. The first part stopped twice because the script did not expect the new movement, and was continued after correcting the script. The second part, from Rabat to the end, started from a save made by version 0.8.0. Two late fixes to ladders came after it; only the roofs of Twin Center and Finance City were played again.
- **Barriers**: the lane bar and the veil under the tall house were tried from every surface with jumps and dashes. Neither can be crossed.
- **Map, opening, guardian titles**: looked at on a desktop and a phone size, with touch and keys. The seven first looks were run by keyboard only.
- **Music files**: the two street pieces match the checksums supplied with them. Sources and licences are in CREDITS.md.

### Version 0.8.0

The rest was run on version 0.8.0, and not again since except where the list above says so.

- **Rules** (`npm test`): 118 of 118 pass. They include: no demon and no guardian by day at any lamp, nothing rising beside you when night falls, the switch both ways, the hour surviving a reload, older saves, and the local server handing over every piece of music, and nobody to strike by the cathedral or on the waterfront.
- **Day and night**, with real input for every switch, wait and conversation, and with places and the hour before dawn set by script: old save, waiting for morning and for nightfall, the switch both ways, reload, refusal during a guardian's fight, and dawn arriving by itself. Keyboard, phone landscape and phone portrait. No failures.
- **Music**: the right piece plays at night, by day, in a fight and in the menu, with keyboard and touch.
- **The campaign, real input**: the opening, all seven doubles, and the last act with each of its three endings, with keyboard and touch. These checks ran in parts from prepared saves, with the last fight shortened by script.
- **The whole campaign in one save**: a script played from New game to the ending "Two lamps" in 11 minutes, with keyboard and menu clicks only. It named all seven doubles, beat all seven guardians and won the last fight at full strength, changed day and night on the way, and reloaded once in the middle. No falls and no errors. The other two endings, striking doubles down, side errands and touch were not part of this run.
- **Errands and doors, real input**: Casablanca in thirteen parts and the six regions, with keyboard and touch. No failures. Demons were removed for these.
- **People**: every townsperson in the game was spoken to by day, with the hero put beside each one by script.
- **Screens and devices**: pause, death and restart, menus, tram, saved settings, touch and a simulated gamepad pass. The title fits at five screen sizes.
- **Fights, real keys**: a scripted player beat all seven guardians without a fall, in under 80 seconds a place: Rabat and Tangier as the alim, Chefchaouen and Fes as the Gnawa musician, the High Atlas as the guerab, Erg Chebbi as the medersa student, and the Doorkeeper as the alim and as the Gnawa musician. It also cleared the street demons of the five fighting districts as the alim and as the Gnawa musician. Rooftop demons were not fought by script.
- **Speed**: 60 frames per second in the Casablanca, Rabat and Erg Chebbi arenas and in three districts. The menu appears in about 0.4 seconds from this computer and 14 MB are loaded.

### Not tested

- **Nobody has played 0.9.0.** Khalil played 0.8.0 and his notes led to this version. Whether the movement now feels right is for a person to say.
- Portrait was looked at in six places in the regions, not played through there.
- Sound was checked by numbers, not by ear, including the two new pieces. Beat-to-speaker delay is unmeasured.
- No real phone and no physical gamepad. Both were simulated.
- Only headless Chromium. Safari and Firefox are untested. A browser that cannot play Ogg falls back to the older walking music.

## Known limits

- **No modern townspeople yet.** Finance City and the other modern districts still have Old Medina people. The pictures have not arrived; section 7 of ART_REQUESTS.md says exactly what is needed.
- The marks on ledges and ladders are thin lines drawn by code until painted pieces arrive (section 8).
- The veil by the first lamp, which hides the water seller's costume, can be jumped over. That was already so in 0.8.0.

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

`evidence/climbing/` shows version 0.9.0: 24 places before and after, the bold marks, the map, the opening and a guardian's title. `evidence/day-night/` shows version 0.8.0: day, night and three of the new guardians. The older folders show earlier versions. `evidence/regions/` shows the six places as they are now, `evidence/casablanca/` its rooms, `evidence/quarter/` the same rooms before their artwork, `evidence/seven-places/` the baseline, and the files directly in `evidence/` the first build. They were set up with the debug link to reach each moment.
