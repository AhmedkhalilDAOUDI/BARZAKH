# Progress

Last updated 25 December 2026. Version 0.2.0, first vertical slice. Local only: nothing published or pushed.

## Implemented

- **Old Medina**, about 3,100 px long: gate, fountain court, souk, roofs, trench road, arena. Painted parallax, lantern light and dust. The Hassan II Mosque and the Twin Center stand on the skyline as scenery; the mosque sits over the streets and roofs, not behind the boss (on very wide windows a sliver of its hall can show at the arena's edge).
- **Combat**: three-hit combo, sweep, air strike, parry, barrier, dodge, charged shockwave. Runs on a 96 BPM beat clock that also drives the enemies and the percussion.
- **Enemies**: horned humanoid demons that stay on their feet. The ghoul claws overhead, and the stronger pair follow up with a backhand. The ember-caller raises fire in both hands and throws it; the fire can be parried back.
- **Boss**: the Doorkeeper, a giant wearing the arch it tore loose, with jointed arms. Slam, three knocks, a ground rake that sends out a wave of fire, and falling tiles. Three answered blows bring it to its knees, and it changes at half health.
- **Progression**: resonance ring on the roofs opens the sealed street. Three lamps as checkpoints, two of them tram stops. A hidden alcove rewards going back.
- **Story**: skippable intro, a conversation with the tea seller Lalla Zhor (with an animated portrait), four townspeople to talk to (a Gnawa musician, a water seller, a mint carrier and a traveller from the south), boss and ending scenes.
- **Outfits**: night and ivory djellaba from the start, burgundy gandoura (hidden), charcoal coat (from the boss). Cosmetic only.
- **Screens**: title, pause, map with closed districts marked as not in this build, outfits, controls, settings, ending.
- **Input**: keyboard, gamepad and touch. Landscape and portrait layouts.
- **Music**: an original score led by a synthesised guembri, with qraqeb for the pulse and bendir for the weight. It has three intensities: walking, fighting and the boss. No recordings and no borrowed melodies.

## Tests

All run on 25 December 2026 against this build.

- **Rules** (`npm test`): 17 of 17 pass. They cover movement, combo, parry, dodge, assist, shockwave, checkpoints, demons staying on the ground, the boss's reach, a tea court free of enemy fire, the score, sound output and a scripted boss clear.
- **Whole game in a real browser** (headless Chromium, real key events, no debug placement): title to ending in one run. In-game time 1:01, no falls, one of two veils broken, no page errors.
- **Screens and devices** in the browser: 62 of 62 checks pass, no page errors. They cover pause, death and restart, menus, tram travel, outfits, saved settings, touch (landscape and portrait) and a simulated gamepad. Some start from a prepared save or position. One earlier run, under heavy load, sampled a touch parry late and failed that check; nine repeats passed.
- **Speed**: 60 frames per second at 1280x720 during the boss fight (median 16.7 ms, slowest frame 16.8 ms).

### Not tested

- **No person has played it.** Difficulty, feel and how fair the boss is are unproven. The scripted player's clear time says nothing about how long a person will take.
- Sound was checked by numbers (audible, finite, not clipped), not by ear. Beat-to-speaker delay is unmeasured, and Bluetooth headphones will probably feel late.
- No real phone and no physical gamepad. Both were simulated.
- Only headless Chromium. Safari and Firefox are untested.
- Speed was measured at 1280x720 on this Mac only.

## Known limits and blockers

- No blockers.
- There is no audio delay calibration. The wider timing windows are the workaround.
- The guembri is a synthesised imitation. A recording by a real player would sound better.
- Only Lalla Zhor has a dialogue portrait.
- The name is provisional.

## Roadmap

Nothing below is built.

1. **Playtest this slice** with Khalil and Julia; tune timing, difficulty and sound.
2. **Downtown**: trams, neon, rain, cafes, rooftops. Reached by tram from Trench Road.
3. **Casablanca Finance City**: modern glass towers.
4. **Atlas mountains and villages** (optional).
5. **Layered soundtrack** across districts.

Each district gets its own art, mood, encounters, music and boss.

## Evidence

Screenshots are in `evidence/`. Several were set up with the debug hook (`?debug`) to reach a moment quickly. `11-ending.png` comes from the full run.
