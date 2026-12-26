# Progress

Last updated 26 December 2026. Version 0.11.0: merchants, money, equipment, drinks and spells, and two streets put back on their painted ground. Earlier versions: 0.10.0 modern townspeople, painted climbing pieces, bodies for the last four people, and a new alim, 0.9.0 climbing and platforms rebuilt after Khalil's playtest, a new map, an opening scene and guardian titles, 0.8.0 the story campaign, painted guardians and townspeople, day and night, new street music, 0.7.0 seven Casablanca districts, 0.6.0 the name BARZAKH and a weapon for each outfit. `baseline-0.5.0` and `baseline-0.3.0` are tagged.

## Implemented

- **Merchants** (new): eleven with a place of their own and a pedlar who moves every day. Weapons, clothes, shoes, charms, remedies and spells, bought and sold for dirhams, with stock, prices, slots and each number beside the present one. Rules in `src/shop.js`, screens in `src/counter.js`. **They have no artwork of their own**: they borrow painted townspeople, goods are listed in words without pictures, and spells use effects the game already had. Section 10 of ART_REQUESTS.md lists what is missing.
- **Ground** (corrected): the paving of the Back lane was painted 14 px lower than the line people stood on, so everybody there floated. The picture and its stairs, ladders and roof now share one line. The upper street of Chefchaouen has real landings and steps where it is painted with them. Three small mismatches stay: stepping stones at the Chefchaouen spring, the front vats of the Fes tannery, and about 3 px at the right end of the Atlas street.
- **Modern townspeople** (new): twelve painted people walk Finance City, Centre-ville, Twin Center, Marché Central, the Cathédrale gardens and the waterfront by day. The Old Medina and the other cities keep their own. They are only passers-by and cannot be spoken to.
- **Modern jinn** (new): one each in Finance City, Centre-ville, Twin Center and Marché Central, at night only, dressed for the district and with goat feet. They can be spoken to and do nothing until struck. Their sheet has no blows, so once struck they fight in a demon's body, as the night crew's doubles do.
- **The last four people** (new): Lalla Zhor, Maalem Barka, Ba Hmad and Aghali have bodies. Lalla Zhor sits behind her sacks with her feet out of sight, because the story depends on nobody seeing them.
- **Painted climbing pieces** (new): stone and wooden sills, steel ones in three modern districts, and one style of ladder, rope and rung, laid along the collision data. Seven of the 32 painted pieces are used. The rest are whole walls, stairs and balconies, which the street paintings already contain.
- **The alim** (new): 26 of the 32 frames of his two sheets are used, among them real climbing, dodging, seated and parrying poses. His weapon is now a staff; reach, damage and timing are those of the censer. Two of the unused ones read as prayer and are left out on purpose.
- **The Casablanca quarter** (new): 11 connected rooms instead of one corridor. Four outdoor areas (the original street, Spice street, the back lane, the terraces) and seven interiors (café, spice shop, riad, mason's rooms, canteen, cellars, and a hidden room). Layout and artwork list in LEVEL_GRAPH.md.
- **Routes**: a bar splits the street until it is lifted from the far side. Trench Road can be reached over the roofs with the ring, or through the cellars with a key.
- **Platforms and climbing** (rebuilt): painted stairs and ladders that did nothing are now real, and climbs follow the slope of the picture. Some painted ways up stay out of use: section 9 of ART_REQUESTS.md lists them. Every surface, stair, ladder, rope and door carries a mark drawn from the collision data, with a stronger version in Settings.
- **Movement** (tuned): a jump that falls up to 13 px short of a ledge ends in a pull-up, the nearest ladder is chosen, stairs also answer to left and right, and starting and turning are a little quicker. Jump height, speed and combat are unchanged.
- **Ropes and brick**: ladders, ropes, and rough brick that needs the mason's hooks. The alim has climbing frames; the other three outfits borrow two jump frames.
- **Side stories**: Fatna's account book, Ba Jilali's three marks, Lalla Batoul's sixth room. They give the cellar key, the hooks and a seventh flame of health, and each holds a clue to who laid the bricks. Progress is saved.
- **Exploration map** (rebuilt): the Old Medina and the whole city on two pages, one page for each other place. Walked, unwalked, here, goal, tram, open and shut are told apart, with a legend. Choosing a place shows its floor plan, where you stand, and each way out with the reason when it is shut. Idder's drawing still names the rest of the Old Medina.
- **Scenes** (new): the game opens on the market emptying at dusk. Each of the seven districts has a two-line first look, once in a save. Each guardian gets its name on screen while it gets up. The opening has a skip button, a guardian's title goes at the press of jump or strike, and a first look is two lines to press through. With *Reduce shake and flashes* on the camera cuts instead of moving. No fight timing changed.
- **Rooms in the other six places** (new): 30 rooms, six to a place counting the long street. Each place has an errand, a locked room with a story, and a door that opens from inside. Layout in LEVEL_GRAPH.md.
- **Artwork** (new): 98 Gemini originals are in the project. ASSETS.md says what each one became, and which are no longer used.

- **Seven places**: Casablanca, Rabat, Tangier, Chefchaouen, Fes, the High Atlas and Erg Chebbi, each with its own light, weather and ground plan.
- **Story**: skippable intro, an arrival scene and three townspeople in each new place, an ending for each door, and a last scene with Lalla Zhor once all seven are closed. Sources are in LEGENDS.md.
- **Night line**: beating the Doorkeeper opens the other six places in any order. Two tram stops in each place.
- **Bosses**: the Doorkeeper; the Warden of the Hoard (coin armour halves damage until he is on his knees); Antaeus (heals while standing on the ground if left alone); Lalla Aisha (vanishes into water); Boughattat (his blows drain energy); the Mule of the Graves (charges); the Ghoula (goes under the sand). The six new ones share a pool of seven moves.
- **Demons** (new pictures): eight painted ones. The claw fighters and the fire throwers behave as before; which picture stands where depends on the place, the roof and how tough it is.
- **Guardians** (new pictures): all seven, with walking, striking, hurt and fallen poses. Their moves are unchanged.
- **Day and night** (new): 16 minutes for a whole day, a clock button, and a way to wait on the spot. No demon and no guardian by day; people outdoors only by day. The hour is saved.
- **The campaign** (new): an opening incident, a journal, seven doubles to recognise and name or strike down, a revelation once the seven doors are closed, a last fight at the first door, and three endings.
- **Hidden jinn**: six more in the old quarters and three cities, at night only. They look like somebody, do nothing until struck, and leave no mark on the story.
- **Protagonist**: four outfits. The alim is from Gemini; the medersa student, guerab and Gnawa musician are still from Khalil's older sheet, 26 frames each. Old saves carry their outfits over.
- **Seven Casablanca districts** (new): Bab Marrakech, Marché Central, Centre-ville, Twin Center, Finance City, Cathédrale and the Hassan II waterfront, joined to the Old Medina and to each other, with a map page of their own, a lamp in each, two more tram stops, and an errand for Samira. No demons on the waterfront or by the cathedral.
- **Casablanca's long street** (new): the three painted night streets, joined. Doors, stairs, ladders, roofs, the cellar hatch, the canteen and the arena follow the painting. Lamps keep their names, so older saves still open at the right lamp.
- **Weapons** (new): each outfit has its own. Measured to the middle of a demon, a strike reaches 86 px with the staff, 72 with the beads, 137 with water and 155 with sound. Damage per second on a target standing still: 4.5, 5.25, 3.25 and 2.6. Throws are real moving objects that solids stop, the light ones do not interrupt demons, and none can outreach the 160 px at which a caller notices you. No upward aim: jump to throw higher.
- **Combat**: three-hit combo, sweep, air strike, parry, barrier, dodge, charged shockwave, on a 90 BPM beat clock that also drives the enemies and the music loops.
- **Keepsakes**: one small object to find in each new place.
- **Screens, input**: title, pause, map, outfits, controls, settings, ending. Keyboard, gamepad and touch. Landscape and portrait.
- **Music**: two original pieces for walking, one by night and one by day. Menu, fights and guardians keep the real recordings listed in CREDITS.md. All seven places share the same music.

## Tests

### Version 0.11.0, 26 December 2026

Headless Chromium, never more than two browsers at once.

- **Rules** (`npm test`): 149 of 149 pass, 21 of them new for trading: buying, selling, too little money, an empty shelf and its refill, the carrying limit, goods behind doors and outfits, wearing and taking off, every drink and spell, coins, a damaged save, and a save read back. With nothing bought, every number is the one version 0.10.0 had. **Every route**: 54 rooms, no faults. New tests check that people, lamps, doors and finds stand on a surface, that passers-by and animals stay on level ground along their whole way, and that climbs end on a surface.
- **Trading in the running game**, on a save from before there was money: at 1280 by 720 with keys (one shop from walking up to it to leaving, without the mouse, also reaching goods below the fold and selling a coat while wearing it), and by touch at 390 by 844 and 844 by 390. Bought, was refused for lack of stock, sold, wore a staff, drank, cast, reloaded: money, bag, gear, spell and shelves came back the same. Drinking, casting, opening a shop and buying also work with a simulated gamepad.
- **Every merchant** was looked at from beside them, the pedlar at all nine day stops and in the café. All stand on the ground and answer. The hero was put there by script.
- **The floating figure**: reproduced in the Back lane, corrected, and walked with real keys: rope up and down, stairs, and in one go from the street over the crates to the roof and through its door to the terraces. The upper street of Chefchaouen was walked both ways.
- **The whole campaign, real keys**, buying nothing: the first half from New game, the second from a save made by version 0.8.0. No falls, no errors in either.
- **Climbs with real input**: 100 stairs, ladders and ropes in 35 rooms, with keys and with simulated touch. None failed. An earlier run the same day failed one climb down in the Atlas street with keys, which passed twice when repeated.
- **Bar and veils**: 160 tries at the lane bar and 248 at the veil before the boss, none got past. The veil that hides the water seller's costume can still be jumped over, in the same places as before.
- **Balance**, measured on a target standing still: the best weapons add 19 to 38 percent damage, and henna about doubles it for ten seconds. No guardian was fought by hand in full gear.
- Not tried: a real phone, a real gamepad, or a person playing it.

### Version 0.10.0, 26 December 2026

Headless Chromium, never more than two browsers at once.

- **The ten sheets**: checksums match the manifest, all are 2048 by 2048 with real transparency and sixteen cells. Two cells of the guerab sheet are cut off at the lower edge.
- **Rules** (`npm test`): 124 of 124 pass. **Every route** (`node tools/routes.mjs`): 54 rooms, no faults.
- **The whole campaign, real keys**: the first half from New game to the night line in one run, the second half from there to the end from a save made by version 0.8.0. No falls, no errors in either.
- **Climbs with real input**: 100 stairs, ladders and ropes in 35 rooms, with keys and with simulated touch. Each full run left one or two climbs down with keys unfinished, never the same ones twice. Wherever the hero's position was recorded, he stood 15 to 55 px from the ladder, which reaches 14 px: the script had walked him past it, more so while the Mac was busy with other programs. Version 0.9.0 does the same. Climbs up, and everything by touch, had no failure.
- **Modern jinn**: all four were spoken to and struck down with keys, two of them with touch. The other demons were taken out of the way by script, because nobody quiet can be provoked while a demon is awake beside him.
- **Guardians**: the entrance and first blows of four, one of them on a phone screen. All seven are fought in the campaign.
- **Bar and veils**: 160 tries to get past the lane bar and 248 past the veil before the boss, none did. The veil that hides the water seller's costume can still be jumped over (200 tries, the same places as in 0.9.0). The map and the opening scene were run on desktop and phone.
- **Without the old hero sheet**: the title opens and a fight starts with the Gnawa outfit drawn as the alim.
- **Speed**: 16.7 ms a frame, 16.8 at worst, over 106 frames in the headless browser on this Mac.
- Screenshots of every pose of the alim, eleven places before and after, three talks, the outfit page, a phone screen, and bold marks on stone, steel and wood were looked at. No person has played this version yet, and it was not tried on a real phone.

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

- **Three outfits still use the older sheet of unknown licence.** A new guerab sheet arrived with his movement only. He is not switched over, because he would change clothes at every blow.
- **The alim's two sheets do not quite match**: bareheaded with slippers in one, a headscarf and sandals in the other. The game makes sense of it by letting him cover his head to fight. With the staff in hand he runs on two frames.
- **The new people walk stiffly**: every painted stride leads with the same leg.
- Maalem Barka and Ba Hmad no longer look like their first portraits. Their portraits now come from the new sheet and have one expression.
- The veil by the first lamp, which hides the water seller's costume, can be jumped over. That was already so in 0.8.0.

- **By day the lamps stay lit**, and stars or a moon that are painted into a night picture stay in the sky. Day is made from the night paintings by the game; there are no daytime paintings.
- Lamps, veils, the lane bar and the melee light trails are still drawn by code.
- In Casablanca four groups of distant minarets are painted over with sky, and no fight has one in the frame at the same four screen sizes.
- Demons keep to street level in Rabat, Tangier, Chefchaouen and Fes, because minarets are visible from the roofs. A script stood by every demon and in every arena of those four, at four screen sizes, and no minaret was in the frame.
- In Tangier and the High Atlas the door that opens from inside is a second entrance, not a shorter way to the boss.
- The six errands follow the same steps. The layouts and stories differ.
- Demons return each time you re-enter a street.
- There are no demons on the terraces, because the mosque is in plain view behind them.

- **Decided on 26 December 2026**: the medersa student keeps striking with a misbaha (prayer beads), as drawn in the supplied sheet. This is a deliberate exception to the rule in DESIGN_BRIEF.md against worship used as a weapon.
- **The hero's sheet has no recorded author or licence.** It is left out of the GitHub upload. A copy from there runs, and draws the three older outfits as the alim.
- The older sheet has no seated, dodging or landing poses, so those reuse and tilt other frames.
- There is no audio delay calibration. The wider timing windows are the workaround.
- The eleven people with side stories have no portrait.
- The game was renamed BARZAKH on 26 December 2026. The folder, the git history and the save key `casa-unseen-v1` keep the old name, so nothing saved is lost. The title screen shows the supplied sigil over the city, with the readable BARZAKH title under it.

## Next

Nothing below is built.

1. **Playtest** with people; tune timing, difficulty and sound.
2. **The next Gemini batch** in ART_REQUESTS.md, starting with the guerab's second sheet.
3. **Separate music for each place**, from new recordings Khalil approves.
4. **Daytime paintings**, if the made-up daylight is not good enough.

## Evidence

`evidence/merchants/` shows version 0.11.0: shops and bag on desktop and phone, every merchant, and the two corrected streets before and after. `evidence/townspeople/` shows version 0.10.0: eleven places before (left) and after (right), the new portraits, a modern jinn once struck, and every pose of the alim. `evidence/climbing/` shows version 0.9.0: 24 places before and after, the bold marks, the map, the opening and a guardian's title. `evidence/day-night/` shows version 0.8.0: day, night and three of the new guardians. The older folders show earlier versions. `evidence/regions/` shows the six places as they are now, `evidence/casablanca/` its rooms, `evidence/quarter/` the same rooms before their artwork, `evidence/seven-places/` the baseline, and the files directly in `evidence/` the first build. They were set up with the debug link to reach each moment.
