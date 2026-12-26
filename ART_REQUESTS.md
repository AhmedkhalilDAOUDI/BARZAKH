# Art requests for Gemini

Written on 26 December 2026 after opening all 43 files of the first delivery, and updated after the fifteen that followed. It lists only what is missing. Anything already delivered is named in section 6, so that it is not drawn twice.

Until a replacement arrives and has been checked, the older artwork stays in the game. Code draws no new artwork.

**What is still missing, checked after the ten sheets of 26 December (`gemini-playtest-20261226`):**

1. **Already requested, not arrived yet. Do not order these again:** Guerab sheet B, Gnawa musician A and B, Medersa student A and B. Until the originals are in the project and checked, those outfits keep their old pictures. Two notes for checking them: in Guerab sheet A, cells 14 and 15 (climbing) are cut off at the lower edge, and sheet B has to match that sheet's beige turban, dark blue tunic, red water skin and brass cups.
2. **Merchants, goods and spells**: section 10. This is the next thing to order.
3. **The alim, one head for both sheets.** Sheet A is bareheaded in slippers; sheet B has a white headscarf and sandals. The game explains it by letting him cover his head to fight. Two more running frames and a jump with the staff would help: sheet B has two strides.
4. **Two opposite steps** for the sixteen modern people and the four of the old quarter. All their strides lead with the same leg, so the game steps between a stride and the standing pose.
5. **Daytime paintings** of the Casablanca streets.
6. **Ba Hmad as a water seller and Maalem Barka with cowrie cap and guembri**, if they should look like their first portraits. The bodies that arrived are an elder in a white djellaba and a craftsman in an apron. The game now takes their portraits from those bodies.

Sections 7 and 8 were delivered and are in the game. Section 9 is still open.

## 1. Rules for every sheet

**Figures** (people, hero, enemies, animals)

| | |
|---|---|
| Sheet | 2048 × 2048 PNG with real transparency, 4 columns × 4 rows, 512 px cells |
| Feet | On one line, 486 px below the top of the cell, in every row, including kneeling and lying poses |
| Middle | The body's centre on x = 256. Keep it there while a limb or weapon reaches out |
| Margin | At least 12 px clear on every side. Nothing may cross into the next cell |
| Facing | Right. The game mirrors for left |
| Scale | The same figure keeps the same height through the whole sheet |
| Never | Labels, frame numbers, grid lines, coloured paper, a second figure, a baked floor shadow wider than the feet |
| Reference | `gemini-ember-caller.png`: its grid, line work and transparency are exactly right |

**Places**

| | |
|---|---|
| Panorama | 2986 × 1280, shown in the game at 0.4, so 100 px on the sheet is 40 px in the game |
| Walking line | One unbroken level line at y = 1090 across the whole width. No stairs, slope, gap or furniture on it |
| Doors | 200 to 215 px high from that line (the hero is 155 px high at sheet scale) |
| Upper floors | Flat tops. Steps of 90 to 145 px between levels, or a ladder that reaches from one top to the next |
| Light | Night, lit by lamps. No daylight sky and no daylight in windows |
| References | `Gemini_Generated_Image_6a848e25.jpeg` for how routes read, `gemini-fes-background.jpeg` for light |

**Respect.** Mosques only far away in a background, never on a playable street or in an arena. No Quranic text or prayer used as a weapon. The medersa student's beads are the one agreed exception: keep them as they are on the outfit sheet, and give them to nobody else. No signs of real businesses.

## 2. The next batch, in order of value

**Update, 26 December 2026.** The guardians, demons, hidden jinn, all the townspeople, the back lane, the terraces, and the alim's movement and staff have been delivered and are in the game. What is still missing is the numbered list at the top of this file.

This table, and sections 3.1 (for the alim), 3.2, 3.3, 3.5, 3.6 and 4b, are kept as a record only.

| # | Sheet | Files | Why it comes first |
|---|---|---|---|
| 1 | Hero movement he does not have yet, classic alim | 1 | He is on screen all the time. Climbing borrows two jump frames, and stairs borrow the walk |
| 2 | Four women of the Casablanca quests | 1 | The delivered people include one woman. She stands in for Fatna, and recoloured for Batoul and Samira |
| 3 | The people of the six regions | 5 | Their portraits exist but their bodies do not. The game still draws their old figures |
| 5 | Boss walking and arriving | 2 | No boss sheet has steps. They glide in their waiting pose |
| 6 | Casablanca back lane and terraces | 2 | Their walls are still the old drawn ones, with delivered pieces on top |

That is 11 files. Number 4, the main street, has been delivered. Everything after it is in section 4.

## 3. Exact contents of the batch

### 3.1 Hero movement: `hero-alim-moves.png` (delivered for the alim)

**Do not draw this one again.** The new alim sheets replace it, and the old outfit sheet is no longer the reference for anybody. The other three outfits follow the layout of `08-alim-hero-a.png` and `09-alim-hero-b.png` in `assets/gemini-playtest-20261226/`.

Reference: row 1 of the outfit sheet, already cut in `assets/heroes.png`. The figure is 400 px high in the cell. Same robe, turban, satchel and lantern.

| Row | Four frames |
|---|---|
| 1 | Climbing a ladder, seen from behind: right hand up, passing, left hand up, passing |
| 2 | Climbing stairs, side view: four steps of a loop, body leaning a little forward |
| 3 | Opening a door, picking something up from the ground, reading by lantern, speaking with one hand open |
| 4 | Ledge landing: reach, pull up, knee on the edge, standing |

The other three outfits need the same sheet afterwards: `hero-medersa-moves.png`, `hero-guerab-moves.png`, `hero-gnawa-moves.png`.

### 3.2 Women of the quarter: `casa-women.png`

One person per row, 390 px high. Columns: waiting, waiting with weight shifted, speaking, handing something over.

| Row | Who |
|---|---|
| 1 | Fatna, about 45, runs a café. Rust kaftan, sleeves pushed up, apron, headscarf tied behind |
| 2 | Lalla Batoul, about 70, owns a riad. Deep teal kaftan, white scarf, house keys at the belt |
| 3 | Samira, about 35, night cook. Plum work dress, striped apron, ladle |
| 4 | Mi Rahma, sells mint. Young, teal headscarf, a basket of mint: match her portrait on `gemini-old-medina-npc-portraits.png` |

### 3.3 People of the regions

Match each face and costume to `gemini-regional-npc-portraits.png`. That sheet has nine people to a row, each silent above and speaking below. In order: Hassan, Zahra, Ba Allal, Driss, Mehdi, Lalla Ghita, Yamina, Si Abdeslam, Rhimou; then Si Larbi, Rachid, Tamou, Da Hammou, Itto, Brahim, Moha, Zineb, Salem. Where a description here and a portrait disagree, the portrait is right. One person per row, 390 px high. Columns: waiting, weight shifted, speaking, a gesture of their own.

| File | Rows |
|---|---|
| `folk-rabat-tangier.png` | Ba Allal, boatman, with an oar. Hassan, egg seller, with a basket. Zahra, showing her palm. Si Larbi, fisherman, with a net |
| `folk-tangier-chaouen.png` | Tamou. Rachid, cave guide, with a lamp. Rhimou, hat seller. Si Abdeslam, miller |
| `folk-chaouen-fes.png` | Yamina, teacher, with books. Lalla Ghita, herbalist, with a brazier. Mehdi, clockmaker, with a brass bowl. Driss, tanner, with stained forearms |
| `folk-atlas.png` | Brahim as Bilmawen, in goatskins, the mask pushed up. Itto, carrying the ladle bride Taghonja. Da Hammou. A shepherd with a crook |
| `folk-desert.png` | Moha, camel driver. Zineb, with a child's toy. Salem, a Gnawa musician of Khamlia, with qraqeb. A well keeper with a rope and bucket |

### 3.4 Casablanca main street, night

Delivered on 26 December 2026 and in the game.

### 3.5 Boss steps

References: the seven delivered boss sheets. Same height, same line, same light. Four frames a row, a walk that loops.

| File | Rows |
|---|---|
| `boss-walk-1.png` | Doorkeeper, Warden, Antaeus, Boughattat |
| `boss-walk-2.png` | Ghoula walking, Ghoula sinking into sand (four stages), Lalla Aisha gliding, Mule galloping |

### 3.6 Casablanca back lane and terraces

| File | What it shows |
|---|---|
| `casa-back-lane-night.jpeg` | 2250 px of it are used. Doors at x 150, 825 and 2075. A flat roof 700 px above the line from x 1275 to 1675, reached by a rope at x 1350. A stack of crates in steps of 120 px between x 1450 and 1900 |
| `casa-terraces-night.jpeg` | Roofs as the walking line. Doors at x 150, 1600 and 2900. A shuttered window 700 px up at x 2775, with rough climbable brick below it at x 2500. The mosque may stand far behind, because nobody fights here |

## 4. After that batch

### By region

The six regional backgrounds are now the long streets themselves, boss arena included, so no region needs a new street or arena.

| Region | In the game now | Still missing |
|---|---|---|
| Casablanca | Long street, Spice street, 8 rooms | Section 3.6 |
| Rabat | Long street, kasbah street, 4 rooms | Eels in a pool, 4 frames. Night version of the kasbah street |
| Tangier | Long street, port stairs, 4 rooms | Night version of the port stairs. Breaking wave, 4 frames |
| Chefchaouen | Long street, blue stairs, 4 rooms | Falling water, 4 frames that loop |
| Fes | Long street, covered souk, 4 rooms | Hanging skins that sway, 4 frames |
| High Atlas | Long street, village and cliff, 4 rooms | Night version of the cliff path. Falling water, 4 frames |
| Erg Chebbi | Long street, ksar and oasis, 4 rooms | Night version of the oasis path. Blowing sand, 4 frames |

The second streets were painted by day. The game lays a night tint over them, which suits walls better than open sky and sea.

If a long street is ever repainted: the ground was level in none of the six, and code now stretches parts of them by up to 48 px to make it so. One level walking line from edge to edge would avoid that.

### By figure

| Figure | Missing states |
|---|---|
| Old Medina ghoul | Second backhand pose, climbing out of the ground (4), noticing the hero (2) |
| Regional ghouls | One recognisable costume each: reed cloak (Rabat), wet net (Tangier), blue wool (Chefchaouen), dyed skins (Fes), frost (Atlas), sand wraps (Erg Chebbi). Same 16 poses as `old-medina-ghoul-gemini.png` |
| Ember caller | Nothing. Complete |
| Doorkeeper | Tile rain call, separate falling brick, 3 frames |
| Lalla Aisha | Entering and leaving water, 4 frames |
| Bosses in general | Second phase: a stronger light in the cracks, waiting row only |
| Old Medina people | Bodies for Barka with guembri, Ba Hmad, Aghali, Lalla Zhor. Portraits exist for five |
| Animals | One gull: stand, walk, take off, fly. City and rural animals are complete |

### Portraits of the people with side stories

`story-portraits.png`, 11 people. Same layout and style as `gemini-regional-npc-portraits.png`: transparent, head and shoulders, facing right, silent above and speaking below, at least 400 px high, 24 px clear between people. Two bands of six and five.

| Band | In order |
|---|---|
| 1 | Fatna, Ba Jilali, Idder, Lalla Batoul, Samira, Younes |
| 2 | Hamza, Ba Mfeddal, Si Idriss, Ali, Hmad |

Fatna, Lalla Batoul and Samira follow section 3.2. The men must match their figures in `gemini-quest-npc-sprites.jpeg`, counting rows from the top: Younes 9, Hamza 1, Ba Mfeddal 6, Si Idriss 4, Ali 8, Hmad 5. Ba Jilali is the mason and Idder the spice seller on the same sheet.

### Objects for the side stories

One 2688 × 1512 sheet, 4 × 3 cells, transparent: green account book, mason's knot of three loops cut in brick, lamp glass, climbing hooks, child's letter, lane bar (closed, lifted), cold light veil (4 frames), resting lamp (unlit, lit).

### Interface

One sheet: panel frame that can be stretched from 32 px corners, prayer-free geometric border, health flame (full, half, empty), counter ring, door marker, speech marker, quest marker, map pin, region seals (7).

## 4b. Already being made: what the game needs from them

Do not order these again. These are the conditions for using them.

| Coming, or just arrived | Needed so that it fits |
|---|---|
| Goat-footed women (5) and goat-headed men (3) | The rules for figures in section 1. For each: waiting (2), walking (4), its own wind-up (2), blow (2), hurt (2), fallen (2), noticing (2). The wind-up must read clearly at 60 px high. Anything thrown goes on a separate sheet |
| Disguised jinn, matching the townspeople | The same poses, face and clothes as the person each one copies, with hooves that can still be seen when the figure is 62 px high. Then for each: turning hostile (2), wind-up (2), blow (2), hurt (2), fallen (2). Nothing else may give them away |
| Townspeople, back lane, terraces | Sections 3.2, 3.3 and 3.6. The seven districts have no people at all, so two or three for each are welcome |

The bar across the lane, two veils, the lamps and the brass ring are also still drawn by code: see the objects sheet in section 4.

## 5. Weapons

The game now has two melee and two ranged weapons. It uses the four attack poses on the outfit sheet and the water and sound rows of `gemini-attack-cast-vfx.jpeg`. These are the poses it still lacks.

**`hero-weapons-1.png` (alim, guerab) and `hero-weapons-2.png` (medersa student, Gnawa musician).** Rules of section 1, two rows to an outfit, figure 400 px high. Paint no water, sound, smoke or light trail on the figures: those come from the sheet below.

| Outfit | First row, four frames | Second row, four frames |
|---|---|---|
| Alim | Delivered. He fights with a staff now, not a censer | Delivered |
| Medersa student | Standing whip of the beads: drawn back, passing, straight out in front, following through | Crouching low whip (2), whip in mid air (2) |
| Guerab | Throw from the water skin: scooping, arm back, arm straight out with an empty open hand, recovering | Crouching low throw (2), throw downwards in mid air (2) |
| Gnawa musician | Qraqeb: held apart, drawn back, struck together at arm's length, recovering | Crouching low strike (2), strike downwards in mid air (2) |

**`weapon-vfx.png`.** 2048 × 2048, transparent, 4 × 4 cells of 512 px, travelling right, centred in the cell, clear of its edges.

| Row | Four frames |
|---|---|
| 1 | Water in flight, a loop. About 260 px long |
| 2 | Ring of sound in flight, a loop. About 260 px high, no notes or clefs |
| 3 | Pale trail of the staff (2), light trail of the beads (2), each a crescent opening to the left. They replace the two crescents still drawn by code |
| 4 | Water striking (2), sound striking (2) |

The hand and lettering-like signs on `gemini-attack-cast-vfx.jpeg` stay unused, because the brief forbids worship as a weapon.

Decided on 26 December 2026: the medersa student keeps the beads from the outfit sheet. `hero-medersa-moves.png` should show them too.

## 6. Already delivered: do not draw again

The title sigil, the citywide title picture, three Casablanca night streets and seven Casablanca districts. Seven boss sheets, the ember caller and the Old Medina ghoul. Seven backgrounds, one street for each region, 24 regional interiors and 9 more for riads, shops, cafés and bars. City and rural animals. Regional and Old Medina portraits. Six keepsakes, the map of Morocco, props, terrain pieces and climbing pieces.

`gemini-quest-npc-sprites.jpeg` has ten people in eight poses each: a mason, a spice seller, one woman, and others that can stand in for unnamed townspeople.

## 7. People for the modern districts (delivered)

Until these arrive, Finance City, Centre-ville, Twin Center and Marché Central keep the same townspeople as the Old Medina. The game already has a place for them: they walk the streets by day.

Rules of section 1, with these changes: 2048 × 2048, 4 columns × 4 rows, **one person per row**, figure 330 px high (62 px in the game, the height of the people there now), feet at 486 px.

| Column | Pose |
|---|---|
| 1 | Standing, facing right |
| 2, 3 | Two opposite steps of a walk |
| 4 | Speaking, one hand open |

| File | Rows |
|---|---|
| `modern-casa-1.png` | Woman about 40, trouser suit, work bag. Man about 55, grey suit without a tie, folder. Woman about 25, hijab, long coat, trainers, phone. Man about 22, bomber jacket, headphones round his neck |
| `modern-casa-2.png` | Security guard, dark jumper, radio. Café waiter, white shirt, black apron, tray. Delivery rider, helmet on, square thermal bag. Commuter about 60, raincoat, newspaper |
| `modern-casa-hoofed.png` | The first person of each sheet above and two more, exactly as painted there, with goat hooves in place of shoes and nothing else changed |

Plain clothes with no logos, no lettering and no uniform of a real company. Different ages, builds and skin tones. No caricature.

## 8. Tiles for climbing (delivered)

The game now marks what can be climbed with thin lines drawn by code from its own collision data. Painted pieces would look better. `climb-kit.png`, 2048 × 2048, transparent, 4 × 4 cells of 512 px, seen straight from the side, each piece centred in its cell. Edges marked * must join with a copy of themselves.

| Row | Four pieces |
|---|---|
| 1, old quarter | Worn stone sill with a warm brass rim: left end, middle*, right end. Wall with worn footholds* (up and down) |
| 2, old quarter | Wooden ladder: top, middle*, foot. Knotted rope* |
| 3, modern | Steel ladder with a yellow edge: top, middle*, foot. Fire-escape landing with a bright nosing* |
| 4, modern | Glass ledge with a brass strip: left end, middle*, right end. Scaffold plank with an orange edge* |

Ladders 150 px wide, sills 60 px high.

## 9. Paintings that promise a way up that is not there

These painted steps and ladders lead nowhere the game can use, or would change a guardian's fight. They carry no mark. In a repaint, remove them or cover them with something that is plainly not a way up.

| Place | What is painted |
|---|---|
| Rabat, kasbah street | Stair to the upper keep |
| Rabat, barber | Ladder |
| Tangier, port stairs | Ladders, scaffold, and the stair on the left |
| Tangier, depot | Ladders |
| Chefchaouen, long street | Stair in the guardian's arena |
| Chefchaouen, weaver | Steps |
| Fes, tannery | Upper ladder |
| High Atlas, long street | Stair and ladder in the guardian's arena |
| High Atlas, house | Stair |
| Erg Chebbi, inn | Stair |
| Marché Central | Stair inside the arcade arch |
| Finance City | Second garden stair, and the escalators |
| Cathédrale | Garden stair and ladder. Nobody climbs here on purpose |
| The waterfront | Ladder on the roof of the left café |

## 10. Merchants, goods and spells

The game has eleven merchants with a place of their own and one who travels. They work, but they have no artwork of their own. Until it arrives they borrow painted townspeople, their goods are listed in words without pictures, and spells use the light, dust and ring effects the game already had. Nothing was drawn by code to stand in for them.

Rules of section 1 for all of it. Nothing here may carry lettering, scripture or anything from a mosque: these are smiths, tailors, herb sellers and women who know about smoke and salt.

**`merchants-1.png`, `merchants-2.png`, `merchants-3.png`.** 2048 × 2048, 4 columns × 4 rows, one person per row, figure 330 px high, feet at 486 px. Columns: waiting, waiting with the weight shifted, speaking with one hand open, holding out something small.

| File | Rows, and who lends them a body now |
|---|---|
| 1 | Maalem Omar, weaponsmith, about 60, leather apron, one sleeve scorched (a turbaned man). Kenza, about 30, sells motorbike jackets, tape measure round her neck (the shopper). Mourad, about 40, shoes and belts, a string of slippers over one shoulder (the vendor). Lalla Khadija, about 55, remedies, basket of dried herbs (a woman with a basket) |
| 2 | Lalla Mbarka, about 50, smoke and salt, dark red kaftan, small clay brazier (Zahra). Lalla Saadia, about 45, wool and leather, folded coats over one arm (Tamou). Si Benaissa, about 65, ship's chandler, navy jumper, coil of rope (the retired man). Hiba, about 22, mountain herbs, headscarf, back basket (the student) |
| 3 | Maalem Jamal, about 50, brass and iron, hammer in his belt (Maalem Barka). Mother Tuda, about 75, Atlas silver at the neck, incense dish (Lalla Ghita). Moussa, about 40, caravan goods, dark blue robe, saddlebag (Aghali). Bouih, no age anybody can guess, a pack taller than his head (a hooded pedlar; keep his outline) |

**`merchant-portraits.png`.** The same twelve in that order, laid out as the story portraits in section 4: two bands of six, silent above and speaking below.

**`goods.png`.** 2048 × 1024, 8 columns × 4 rows of 256 px, transparent, one object per cell, centred, readable at 32 px.

| Row | Eight objects |
|---|---|
| 1, weapons | Olive-wood staff. Iron-shod staff. Cedar beads. Amber beads. Narrow-necked water skin. Copper cups. Thin qraqeb. Steel qraqeb |
| 2, worn | Quilted waistcoat. Tanned hide coat. Camel-hair burnous. Soft belgha. Rope soles. Coin belt. Amber pendant. Silver khamsa |
| 3, carried and cast | Mint tea. Thyme honey. Orange-flower water. Spiced coffee. Sprig of rue. Harmel smoke in a dish. Heap of salt. Benzoin with a cup of milk |
| 4, the rest | Henna bowl. Broken horn. Cold cinder. One coin with no face or lettering. Coin purse. Empty shelf. Shut padlock. Shoulder bag |

**`spell-vfx.png`.** 2048 × 2048, 4 × 4 cells of 512 px, transparent. Row 1: a ring of harmel smoke spreading along the ground, four stages. Row 2: a ring of salt on the ground seen from the side: poured, lying, flaring when touched, spent. Row 3: warm rising light of benzoin, four stages. Row 4: henna glow around a pair of hands, four frames that loop.

**`stalls.png`.** 2048 × 2048, 4 × 4 cells, objects standing on the line, no person: weapon rack, rail of coats, slipper stall, herb table, brazier on a mat, chandler's chest with rope, brass tray stand, caravan bales, and the pedlar's open pack on a blanket. Seven cells stay empty.

**`hero-use.png`.** 2048 × 2048, one outfit per row (alim, medersa student, guerab, Gnawa musician), 400 px high: drinking (2), scattering something in front of him with an open hand (2). At the moment he drinks and casts without a pose of his own.
