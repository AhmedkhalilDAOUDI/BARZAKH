# Progress

Last updated 25 December 2026. Version 0.1.0, first vertical slice. Local only: nothing published or pushed.

## Implemented

- **Old Medina**, about 3,100 px long: gate, fountain court, souk, roofs, trench road, arena. Painted parallax with the modern skyline behind it, lantern light and dust.
- **Combat**: three-hit combo, sweep, air strike, parry, barrier, dodge, charged shockwave. Runs on a 96 BPM beat clock that also drives the enemies and the percussion.
- **Enemies**: Shardling (melee, parryable) and Wick-moth (its flame can be parried back).
- **Boss**: the Knocking Gate. Slam, knock, sweep and falling tiles; answered knocks stagger it, and it changes at half health.
- **Progression**: resonance ring on the roofs opens the sealed street. Three lamps as checkpoints, two of them tram stops. A hidden alcove rewards going back.
- **Story**: skippable intro, a conversation with the tea seller Lalla Zhor, boss and ending scenes.
- **Outfits**: night and ivory djellaba from the start, burgundy gandoura (hidden), charcoal coat (from the boss). Cosmetic only.
- **Screens**: title, pause, map with closed districts marked as not in this build, outfits, controls, settings, ending.
- **Input**: keyboard, gamepad and touch. Landscape and portrait layouts.
- **Sound**: synthesised percussion, sparse plucked strings and effects. No recordings.

## Tests

All run on 25 December 2026 against this build, except the speed measurement, which was taken shortly before the last small position and flash tweaks.

- **Rules** (`npm test`): 13 of 13 pass. They cover movement, combo, parry, dodge, assist, shockwave, checkpoints, sound output and a scripted boss clear.
- **Whole game in a real browser** (headless Chromium, real key events, no debug placement): title to ending in one run. In-game time 1:06, no falls, one of two veils broken, no page errors. The first attempt on this build stalled because the test script would not jump the crates near the start. The script was fixed; the game was not changed.
- **Screens and devices** in the browser: 62 of 62 checks pass, no page errors. They cover pause, death and restart, menus, tram travel, outfits, saved settings, touch (landscape and portrait) and a simulated gamepad. Some start from a prepared save or position.
- **Speed**: 60 frames per second at 1280x720 (median 16.7 ms, slowest frame 16.8 ms).

### Not tested

- **No person has played it.** Difficulty, feel and how fair the boss is are unproven. The scripted player's clear time says nothing about how long a person will take.
- Sound was checked by numbers (audible, finite, not clipped), not by ear. Beat-to-speaker delay is unmeasured, and Bluetooth headphones will probably feel late.
- No real phone and no physical gamepad. Both were simulated.
- Only headless Chromium. Safari and Firefox are untested.
- Speed was measured at 1280x720 on this Mac only.

## Known limits and blockers

- No blockers.
- There is no audio delay calibration. The wider timing windows are the workaround.
- The soundtrack is a sparse beat, not a full score, as the brief asks for this stage.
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
