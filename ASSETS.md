# Where the pictures come from

98 pictures made with Gemini are in `assets/`, unchanged: the first 43, 45 in `assets/gemini-2026-12-26/`, and ten in `assets/gemini-playtest-20261226/`, whose `manifest.json` gives their checksums. Python scripts cut them down to game size, and the game loads only what they write. To rebuild:

```bash
python3 tools/cut-casa.py && python3 tools/cut-regions.py && python3 tools/cut-jinn.py && python3 tools/cut-folk.py && python3 tools/cut-vfx.py && python3 tools/cut-barzakh.py && python3 tools/cut-districts.py
```

Keep that order: `cut-folk.py` borrows the goat feet that `cut-jinn.py` cuts. They need Pillow. File sizes and SHA-256 sums of the first deliveries are in `GEMINI_ASSET_MANIFEST.json` and `GEMINI_REPLACEMENTS_MANIFEST.json`. What is still missing is in [ART_REQUESTS.md](ART_REQUESTS.md).

| Original | Cut by | Becomes | Used for |
|---|---|---|---|
| `gemini-{rabat, tangier, chefchaouen, fes, atlas, erg-chebbi}-background.jpeg` | cut-regions | `regions/<place>.png` | The six long streets and boss arenas |
| `gemini-{rabat, tangier, chefchaouen, fes}-expanded-streets.jpeg`, `gemini-{atlas, erg-chebbi}-expanded-paths.jpeg` | cut-regions | `regions/<place>-street.png` | The six second streets |
| `gemini-{six places}-interiors.jpeg` | cut-regions | `regions/<place>-<room>.png` | 24 interiors |
| `gemini-regional-npc-portraits.png`, `gemini-old-medina-npc-portraits.png` | cut-regions | `regions/faces.png` | Portraits in conversations, 23 people |
| `gemini-rural-wildlife.jpeg` | cut-regions | `regions/wildlife.png` | Camel, goat, sheep, horse, eagle |
| `gemini-quest-npc-sprites.jpeg` | cut-casa, cut-regions | `casa/people.png`, `regions/people.png` | Nineteen people: the eleven with side stories, and eight in the streets whose portraits these figures fit. `src/cast.js` says who is who |
| `gemini-keepsake-icons.jpeg` | cut-regions | `regions/keepsakes.png` | The six keepsakes |
| `gemini-morocco-world-map.jpeg` | cut-regions | `regions/morocco.png` | The map screen |
| `Gemini_Generated_Image_6a848e25.jpeg` | cut-casa | `casa/spice.png` | Spice street |
| `Gemini_Generated_Image_14f4ae62.jpeg`, `gemini-riad-shop-interiors.jpeg`, `gemini-restaurant-bar-interiors.jpeg` | cut-casa | `casa/<room>.png` | Casablanca's interiors |
| `gemini-modular-terrain-atlas.jpeg`, `Gemini_Generated_Image_85cc5f63.jpeg` | cut-casa | `casa/kit-*.png` | Doors, ladders, ropes, sacks and crates added to the paintings |
| `Gemini_Generated_Image_1998dd7d.jpeg` | cut-casa | `casa/animals.png` | City animals |
| `gemini-attack-cast-vfx.jpeg` | cut-vfx | `vfx.png` | What the guerab and the Gnawa musician throw. Water and sound rows only. The row with a raised hand and signs is not used |
| `gemini-2026-12-26/barzakh-sigil-logo.png` | cut-barzakh | `sigil.png` | The mark on the title screen |
| `gemini-2026-12-26/barzakh-readable-title-logo.png` | cut-barzakh | `title-name.png` | The name under the mark |
| `gemini-2026-12-26/casa-title-citywide.jpeg` | cut-barzakh | `title-city.jpg` | The city behind the title screen |
| `gemini-2026-12-26/casa-street-{1, 2, 3}-night.jpeg` | cut-barzakh | `regions/casa.png` | Casablanca's long street and the Doorkeeper's arena |
| `gemini-2026-12-26/casa-{bab-marrakech, marche-central, centre-ville, twin-center, cathedrale, hassan-ii-waterfront, cfc}-night.jpeg` | cut-districts | `casa/{bab, marche, ville, twin, cathedrale, corniche, cfc}.png` | The seven districts |
| `gemini-2026-12-26/casa-{back-lane, terraces}-night.jpeg` | cut-districts | `casa/{back, terraces}.png` | The back lane and the terraces |
| `gemini-2026-12-26/boss-*-new.png` | cut-jinn | `enemies/{keeper, warden, antaeus, aisha, boughattat, mule, ghoula}.png`, `key.png`, `link.png` | The seven guardians. The Doorkeeper's key and chain are cut from his sheet |
| `gemini-2026-12-26/jinn-{medina-stalker, rooftop-ambusher, goat-sentinel, goat-charger, heavy-guardian, ash-caster, illusionist}.png`, `jinn-desert-caster.jpeg` | cut-jinn | `enemies/{stalker, ambusher, sentinel, charger, guardian, ash, illusionist, sand}.png` | The demons. `lookOf` in `src/enemies.js` says which stands where |
| `gemini-2026-12-26/jinn-hidden-*.png` | cut-jinn | `casa/h-*.png` | Six jinn that look like townspeople |
| `gemini-2026-12-26/folk-*.png`, `casa-women.png` | cut-folk | `casa/folk.png`, `casa/crew.png` | Townspeople, passers-by and the night crew. The crew's doubles are the same figures with the goat feet of `jinn-hidden-hassan.png` |
| `gemini-playtest-20261226/{01-medina, 02-cfc}-traversal.png` | cut-playtest | `casa/climb.png` | Seven pieces: stone, wooden and steel sills, wooden and steel ladders, rope ladder, iron rung. `src/marks.js` lays them along the collision data |
| `gemini-playtest-20261226/{03-cfc-office-npcs, 04-urban-commuters, 05-service-workers}.png` | cut-playtest | `casa/modern.png`, rows 0 to 11 | Passers-by in the modern districts. The painted floor shadows are removed |
| `gemini-playtest-20261226/06-modern-hidden-jinn.png` | cut-playtest | `casa/modern.png`, rows 12 to 15 | Four jinn dressed like the modern city |
| `gemini-playtest-20261226/07-missing-traditional-npcs.png` | cut-playtest | `casa/modern.png`, rows 16 to 19, `casa/faces-new.png` | Lalla Zhor, Maalem Barka, Ba Hmad, Aghali, and new portraits of the two in the middle |
| `gemini-playtest-20261226/{08-alim-hero-a, 09-alim-hero-b}.png` | cut-playtest | `hero-alim.png` | The alim. One painted trail of the staff is removed, because it would hang still in the air |

## Not used

| Original | Why |
|---|---|
| `gemini-{doorkeeper, warden-of-the-hoard, antaeus, lalla-aisha, boughattat, mule-of-graves, ghoula}.png`, `gemini-ember-caller.png`, `old-medina-ghoul-gemini.png` | The first guardians and demons, replaced by the sheets of 26 December |
| `gemini-casablanca-background.jpeg` | One picture for a street almost twice as long, with the mosque in plain view above it. The three night streets are used instead |
| `gemini-2026-12-26/casa-title-logo.png`, `casa-title-background.jpeg` | The sigil and the citywide picture are used instead. Kept as an archive |
| `gemini-playtest-20261226/10-guerab-hero-a.png` | Movement only. It waits for the sheet with his blows. Its two climbing poses are cut off at the lower edge |
| `gemini-environmental-props.jpeg` | The painted rooms already contain their furniture. Kept for later rooms |

## Changes made to the supplied pictures

- Long streets: the ground is stretched by up to 48 px so that it is level, and the paving under flattened steps is copied from beside them. The Atlas picture is enlarged by a quarter and loses its right edge.
- Chefchaouen long street: a minaret close beside the street is covered with houses and mist from the same picture, because people fight there. Distant ones on the skyline stay.
- Casablanca long street: the three pictures are moved up or down by up to 20 px to share one walking line, and their sky and paving fade into each other over 80 px where they meet. The pavement of the third goes on in front of the open trench, so that people do not walk on air. Four groups of distant minarets are covered with the sky beside them, because people fight there. The one near the Old Medina Gate stays, out of sight of every fight.
- Districts: the paving is continued below the picture where it was too short. Two towers in the distance are covered with the sky beside them, because people fight there: a domed one behind Marché Central and a square one behind Bab Marrakech. A ladder from the terrain sheet is added at Marché Central and one at Centre-ville. The night crew's sacks are the sacks from the same sheet.
- Interiors: daylight in the windows is darkened to night.
- Erg Chebbi oasis: two landing stages are joined with copied planks.
- Day and night come from the same painting. For day the game lifts the dark tones and gives the sky a blue, while it runs (`src/day.js`); painted daytime streets get a night tint instead. The lamps, stars and moon that are painted into a night picture stay visible by day.

## Still drawn by code

Lamps, veils, the lane bar, attack effects and the interface. These older pictures stay until a replacement arrives.
