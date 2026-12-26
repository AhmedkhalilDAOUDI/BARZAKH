# Where the pictures come from

43 sheets made with Gemini are in `assets/`, unchanged. Five Python scripts cut them down to game size, and the game loads only what they write. To rebuild:

```bash
python3 tools/cut-casa.py && python3 tools/cut-regions.py && python3 tools/cut-enemies.py && python3 tools/cut-ghoul.py && python3 tools/cut-vfx.py
```

They need Pillow. File sizes and SHA-256 sums of the originals are in `GEMINI_ASSET_MANIFEST.json`. What is still missing is in [ART_REQUESTS.md](ART_REQUESTS.md).

| Original | Cut by | Becomes | Used for |
|---|---|---|---|
| `gemini-{rabat, tangier, chefchaouen, fes, atlas, erg-chebbi}-background.jpeg` | cut-regions | `regions/<place>.png` | The six long streets and boss arenas |
| `gemini-{rabat, tangier, chefchaouen, fes}-expanded-streets.jpeg`, `gemini-{atlas, erg-chebbi}-expanded-paths.jpeg` | cut-regions | `regions/<place>-street.png` | The six second streets |
| `gemini-{six places}-interiors.jpeg` | cut-regions | `regions/<place>-<room>.png` | 24 interiors |
| `gemini-regional-npc-portraits.png`, `gemini-old-medina-npc-portraits.png` | cut-regions | `regions/faces.png` | Portraits in conversations, 23 people |
| `gemini-rural-wildlife.jpeg` | cut-regions | `regions/wildlife.png` | Camel, goat, sheep, horse, eagle |
| `gemini-quest-npc-sprites.jpeg` | cut-casa, cut-regions | `casa/people.png`, `regions/people.png` | The eleven people with side stories |
| `gemini-keepsake-icons.jpeg` | cut-regions | `regions/keepsakes.png` | The six keepsakes |
| `gemini-morocco-world-map.jpeg` | cut-regions | `regions/morocco.png` | The map screen |
| `Gemini_Generated_Image_6a848e25.jpeg` | cut-casa | `casa/spice.png` | Spice street |
| `Gemini_Generated_Image_14f4ae62.jpeg`, `gemini-riad-shop-interiors.jpeg`, `gemini-restaurant-bar-interiors.jpeg` | cut-casa | `casa/<room>.png` | Casablanca's interiors |
| `gemini-modular-terrain-atlas.jpeg`, `Gemini_Generated_Image_85cc5f63.jpeg` | cut-casa | `casa/kit-*.png` | Doors, ladders, ropes and dressing in the back lane and terraces |
| `Gemini_Generated_Image_1998dd7d.jpeg` | cut-casa | `casa/animals.png` | City animals |
| `gemini-{doorkeeper, warden-of-the-hoard, antaeus, lalla-aisha, boughattat, mule-of-graves, ghoula}.png`, `gemini-ember-caller.png` | cut-enemies | `enemies/*.png` | Seven bosses and the ember-caller |
| `gemini-attack-cast-vfx.jpeg` | cut-vfx | `vfx.png` | What the guerab and the Gnawa musician throw. Water and sound rows only. The row with a raised hand and signs is not used |
| `old-medina-ghoul-gemini.png` | cut-ghoul | `ghoul-medina.png` | Casablanca's ghouls |

## Not used

| Original | Why |
|---|---|
| `gemini-casablanca-background.jpeg` | One picture for a street almost twice as long, with the mosque in plain view above it. Waits for the three street panoramas in ART_REQUESTS.md |
| `gemini-environmental-props.jpeg` | The painted rooms already contain their furniture. Kept for later rooms |

## Changes made to the supplied pictures

- Long streets: the ground is stretched by up to 48 px so that it is level, and the paving under flattened steps is copied from beside them. The Atlas picture is enlarged by a quarter and loses its right edge.
- Chefchaouen long street: a minaret close beside the street is covered with houses and mist from the same picture, because people fight there. Distant ones on the skyline stay.
- Interiors: daylight in the windows is darkened to night.
- Erg Chebbi oasis: two landing stages are joined with copied planks.
- Daytime streets get a night tint while the game runs.
- One woman's sprite serves three people. Lalla Batoul's and Samira's clothes are recoloured.

## Still drawn by code

The Casablanca long street, the walls of its back lane and terraces, the figures of the street people, the ghouls outside Casablanca, lamps, veils, attack effects and the interface. These older pictures stay until a replacement arrives.
