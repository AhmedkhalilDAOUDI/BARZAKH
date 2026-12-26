# Level graph

54 rooms in seven places. Layout lives in `src/maps.js` (the seven long streets), `src/rooms.js` (Casablanca's rooms), `src/districts.js` (its seven outer districts) and `src/regions.js` (the other thirty). Side stories are in `src/quests.js`. [ASSETS.md](ASSETS.md) says which sheet each picture was cut from. [ROUTES.md](ROUTES.md) is the check of every surface, ladder, stair and door, written by `node tools/routes.mjs`.

## Casablanca

```
                 The terraces ................ (rough brick, needs hooks) .... The sixth room (hidden)
               /      |        \                                                    |
        ladders     rope      door                                          carpet, unhooks from inside
           /          |          \                                                  |
  Spice street -- Back lane -- [Riad Batoul] ---------------------------------------+
    |  |  \            \            \
    | shop café         \            \
    |       |            \            \
    |   (key) cellars     \            \
    |          \           \            \
  OLD MEDINA ==bar== THE SOUK ==veil== TRENCH ROAD -- canteen
  (stop, lamp)       (roofs, ring)     (stop, lamp, boss)
```

The riad joins the back lane to the Old Medina. The terrace door comes out on the souk roofs. Ba Jilali's rooms open off the souk. The cellars come up on Trench Road.

| Way | Opens with |
|---|---|
| Bar across the lane | Lifted from the souk side, for good. This is the shortcut. |
| Veil under the tall house | The brass ring from the souk roofs. First route to Trench Road. |
| Café to cellars | Key from Fatna's side story. Second route to Trench Road. |
| Cellars to Trench Road | Unbolted from inside, for good |
| Terrace wall | Climbing hooks from Ba Jilali's side story |
| Riad to the sixth room | Unhooked from inside the sixth room, for good |

Ways up: two ladders on Spice street, a rope and a stack of crates in the back lane, the stairs of the blue house and a ladder on the souk roofs, two ladders on the terraces, and the rough wall there.

Demons and guardians are out only at night. People who stand outdoors are there only by day, except Mi Rahma, who waits up, and Lalla Zhor.

### Side stories in Casablanca

| Who | Asks for | Gives |
|---|---|---|
| Fatna, café | Her father's account book, lost on the terraces | Cellar key, and who drank tea there for nine nights |
| Ba Jilali, mason | Three knots cut in the brick: Spice street, terraces, by the veil | Climbing hooks, and whose mark it is |
| Lalla Batoul, riad | The sixth window's room | One more flame of health, and who slept there |

Idder, in the spice shop, draws the unexplored places onto the map. Samira, in the canteen, asks after the night crew: see below.

### The seven districts

```
          Hassan II waterfront (calm)
             /              \
  Bab Marrakech -- Marché Central -- Centre-ville -- Twin Center -- Finance City
        |                            (tram stop)      /             (tram stop)
   Old Medina                            ==bolt== Cathédrale (calm)
```

They join the quarter only at the Old Medina, so they do not go round the bar, the veil or the cellars. The story can be finished without them. The gate between Centre-ville and the Cathédrale is unbolted from the Cathédrale side, for good.

| District | Way up | Demons on the street, above |
|---|---|---|
| Bab Marrakech | Stalls, the blue stairs, the rampart walk, over the gate and down the other side | 2, 1 |
| Marché Central | A ladder to the arcade roofs, another to the gallery in the hall, stairs on the right | 3, 1 |
| Centre-ville | Fire escape and roofs on the left; kiosk, awning and balconies on the right | 2, 1 |
| Twin Center | Stairs, café terrace, shop roof, pergola | 2, 1 |
| Finance City | Stairs to the deck over the tram, then the fire escape | 2, 1 |
| Cathédrale | Stairs, over the lane arch, a balcony, two ladders | none |
| Hassan II waterfront | Two flights of stairs, two ladders | none |

A work sack lies at the top of each. Seven sacks taken to Samira give one more flame of health.

## The six regions

Each has six rooms: the long street with its lamps, townspeople and boss, a second street that climbs, and four interiors. They share a pattern, and differ in how the rooms join:

1. A door on the long street leads into the quarter.
2. Somebody inside has lost something. It lies somewhere high up.
3. Bringing it back opens a locked room, and that room holds a story.
4. A second door on the long street only opens from inside. After that it is a second way in.

None of this is needed to reach the boss, and no room can trap you.

| Place | Who | Lost thing, and where | What it opens |
|---|---|---|---|
| Rabat | Younes, barber | A key in a stork's nest, on the green roof by the gallery | The captains' store |
| Tangier | Hamza, waiter | The keeper's key, in the captain's house | The lighthouse |
| Chefchaouen | Ba Mfeddal, weaver | A key on a blue thread, behind the highest door | The spring |
| Fes | Si Idriss, librarian | The library key, in the hide loft | The library |
| High Atlas | Ali, on the road | His crook, on the top ledge of the cliff | The shepherds' cave |
| Erg Chebbi | Hmad, innkeeper | A camel bell, on the highest roof of the ksar | The hall under the inn |

## Every room

Positions are in game units. The hero is 62 high and the floor is at y = 400.

### Casablanca

| Room | Width | Doors: x, height above the floor, where to | Climbs | Platforms | People | Finds |
|---|---|---|---|---|---|---|
| The long street (`casa`) | 3582 | 183 to Bab Marrakech; 513 to Riad Batoul; 886 to Spice street; 1428 to Back lane; 1916 to Ba Jilali's rooms; 1954, 198 up to The terraces; 2590 to The old cellars (locked); 2696 to The night canteen | 3 | 11 | maalem, guerrab, rahma, aghali | resonance, burgundy, mark3 |
| Spice street (`spice`) | 820 | 49 to The long street; 340 to Fatna's café; 440 to Idder's spice shop; 588 to Back lane; 768, 228 up to The terraces | 2 | 15 | - | mark1 |
| Back lane (`back`) | 900 | 60 to Spice street; 330 to Riad Batoul; 830 to The long street; 640, 280 up to The terraces | 1 | 5 | - | - |
| The terraces (`terraces`) | 1240 | 60 to Spice street; 640 to Back lane; 1160 to The long street; 1110, 280 up to The sixth room | 1 | 6 | - | ledger, mark2 |
| Fatna's café (`cafe`) | 480 | 30 to Spice street; 452 to The old cellars (locked) | - | 7 | fatna | - |
| The old cellars (`cellar`) | 834 | 38 to Fatna's café; 803 to The long street (unbolts) | 2 | 2 | - | - |
| Idder's spice shop (`shop`) | 436 | 26 to Spice street | - | - | idder | - |
| Riad Batoul (`riad`) | 486 | 30 to The long street; 460 to Back lane; 354, 125 up to The sixth room (locked) | 1 | 1 | batoul | - |
| The sixth room (`sixth`) | 450 | 205 to The terraces; 424 to Riad Batoul (unbolts) | 1 | 1 | - | letter |
| Ba Jilali's rooms (`flat`) | 305 | 28 to The long street | - | - | jilali | - |
| The night canteen (`canteen`) | 393 | 26 to The long street | - | - | samira | - |
| Bab Marrakech (`bab`) | 1194 | 598 to The long street; 883 to Marché Central; 1115 to Hassan II waterfront | 4 | 20 | - | crew1 |
| Marché Central (`marche`) | 1194 | 270 to Bab Marrakech; 600 to Centre-ville; 862 to Hassan II waterfront | 4 | 12 | - | crew2 |
| Centre-ville (`ville`) | 1194 | 78 to Marché Central; 240 to Twin Center; 1035 to Cathédrale (locked) | 6 | 23 | - | crew3 |
| Twin Center (`twin`) | 1194 | 178 to Centre-ville; 913 to Cathédrale; 1105 to Finance City | 1 | 11 | - | crew4 |
| Cathédrale (`cathedrale`) | 1194 | 665 to Twin Center; 955 to Centre-ville (unbolts) | 4 | 11 | - | crew5 |
| Hassan II waterfront (`corniche`) | 1194 | 212 to Bab Marrakech; 897 to Marché Central | 5 | 5 | - | crew6 |
| Finance City (`cfc`) | 1194 | 1112 to Twin Center | 7 | 9 | - | crew7 |

### Rabat

| Room | Width | Doors: x, height above the floor, where to | Climbs | Platforms | People | Finds |
|---|---|---|---|---|---|---|
| The long street (`rabat`) | 1740 | 88 to The kasbah; 836 to The old battery (locked) | 2 | 10 | allal, hassan, zahra | feather |
| The kasbah (`rabat-street`) | 1194 | 56 to The long street; 299 to The house with two doors; 318, 160 up to The barber's shop; 597, 219 up to The house with two doors; 970, 237 up to The old battery | 2 | 7 | - | rabat-key |
| The house with two doors (`rabat-salon`) | 495 | 33 to The kasbah; 396, 108 up to The kasbah; 465 to The captains' store (locked) | 1 | 1 | - | - |
| The barber's shop (`rabat-barber`) | 442 | 31 to The kasbah | - | - | younes | - |
| The old battery (`rabat-fort`) | 495 | 395, 102 up to The kasbah; 33 to The captains' store (locked); 465 to The long street (unbolts) | - | 3 | - | - |
| The captains' store (`rabat-store`) | 524 | 45 to The house with two doors; 474 to The old battery | 1 | 1 | - | rabat-tale |

### Tangier

| Room | Width | Doors: x, height above the floor, where to | Climbs | Platforms | People | Finds |
|---|---|---|---|---|---|---|
| The long street (`tangier`) | 1720 | 245, 162 up to The port stairs; 548, 192 up to The old lighthouse (locked) | 1 | 8 | larbi, tamou, rachid | clay |
| The port stairs (`tangier-street`) | 1194 | 1144 to The long street; 839 to Café of the two seas; 576, 123 up to Café of the two seas; 410, 197 up to The captain's house; 724, 247 up to The captain's house; 246, 236 up to The harbour store | - | 8 | - | - |
| Café of the two seas (`tangier-cafe`) | 503 | 35 to The port stairs; 469 to The port stairs | - | - | hamza | - |
| The captain's house (`tangier-home`) | 503 | 38 to The port stairs; 476 to The port stairs | 1 | 1 | - | tangier-key |
| The harbour store (`tangier-depot`) | 503 | 33 to The port stairs; 472 to The old lighthouse (locked) | - | - | - | - |
| The old lighthouse (`tangier-lighthouse`) | 503 | 35 to The harbour store; 469 to The long street (unbolts) | - | 4 | - | tangier-tale |

### Chefchaouen

| Room | Width | Doors: x, height above the floor, where to | Climbs | Platforms | People | Finds |
|---|---|---|---|---|---|---|
| The long street (`chaouen`) | 1700 | 85 to The blue stairs; 616 to The spring under the hill (locked) | 1 | 15 | rhimou, abdeslam, yamina | khamsa |
| The blue stairs (`chaouen-street`) | 1194 | 320 to The long street; 97, 146 up to The house on three levels; 383, 219 up to The house on three levels; 742 to The house on three levels; 865, 174 up to The weaver's room; 95, 311 up to The room at the top; 740, 297 up to The weaver's room; 587 to The spring under the hill (locked) | 2 | 20 | - | - |
| The house on three levels (`chaouen-house`) | 486 | 26 to The blue stairs; 462 to The blue stairs; 287, 96 up to The blue stairs | 1 | 1 | - | - |
| The weaver's room (`chaouen-weaver`) | 487 | 25 to The blue stairs; 462 to The blue stairs | - | - | mfeddal | - |
| The room at the top (`chaouen-loft`) | 451 | 26 to The blue stairs | - | 2 | - | chaouen-key |
| The spring under the hill (`chaouen-spring`) | 487 | 35 to The blue stairs; 456 to The long street (unbolts) | - | 2 | - | chaouen-tale |

### Fes

| Room | Width | Doors: x, height above the floor, where to | Climbs | Platforms | People | Finds |
|---|---|---|---|---|---|---|
| The long street (`fes`) | 1740 | 572 to The covered souk; 994, 138 up to The covered souk (locked) | 3 | 9 | ghita, mehdi, driss | bowl |
| The covered souk (`fes-street`) | 1194 | 46 to The long street; 1155 to The long street (unbolts); 366, 151 up to The riad of the two galleries; 705, 146 up to The riad of the two galleries; 760, 274 up to The riad of the two galleries; 435, 274 up to The tea room; 925, 146 up to The hide loft; 1159, 253 up to The quiet library (locked) | 3 | 17 | - | - |
| The riad of the two galleries (`fes-riad`) | 488 | 38 to The covered souk; 452 to The covered souk; 374, 97 up to The covered souk | 1 | 1 | - | - |
| The tea room (`fes-salon`) | 435 | 38 to The covered souk; 372, 83 up to The quiet library (locked) | 1 | 1 | idriss | - |
| The hide loft (`fes-tannery`) | 432 | 33 to The covered souk | 1 | 1 | - | fes-key |
| The quiet library (`fes-library`) | 488 | 38 to The tea room; 455 to The covered souk | 2 | 1 | - | fes-tale |

### The High Atlas

| Room | Width | Doors: x, height above the floor, where to | Climbs | Platforms | People | Finds |
|---|---|---|---|---|---|---|
| The long street (`atlas`) | 1750 | 1207 to The village and the cliff; 806, 266 up to The refuge in the tower (locked) | 1 | 6 | bilmawen, itto, hammou | fibula |
| The village and the cliff (`atlas-street`) | 1194 | 341 to The long street; 145, 60 up to The house of earth; 195, 204 up to The house of earth; 88, 261 up to The kitchen; 519 to The shepherds' cave (locked); 677, 174 up to The shepherds' cave (locked); 1018, 195 up to The refuge in the tower | 4 | 23 | - | atlas-key |
| The house of earth (`atlas-house`) | 493 | 48 to The village and the cliff; 447 to The village and the cliff | - | - | - | - |
| The kitchen (`atlas-kitchen`) | 425 | 51 to The village and the cliff | 1 | 1 | - | - |
| The refuge in the tower (`atlas-refuge`) | 493 | 48 to The village and the cliff; 442 to The long street (unbolts) | 1 | 1 | ali | - |
| The shepherds' cave (`atlas-cave`) | 484 | 27 to The village and the cliff; 453 to The village and the cliff | - | 4 | - | atlas-tale |

### Erg Chebbi

| Room | Width | Doors: x, height above the floor, where to | Climbs | Platforms | People | Finds |
|---|---|---|---|---|---|---|
| The long street (`desert`) | 1760 | 590 to The ksar and the oasis; 858, 112 up to The striped tent (locked) | 2 | 8 | moha, zineb, salem | bone |
| The ksar and the oasis (`desert-street`) | 1194 | 56 to The long street; 299 to The house that was let in; 274, 123 up to The house that was let in; 285, 241 up to The house that was let in; 451, 144 up to The caravan inn; 767, 232 up to The caravan inn; 1104, 86 up to The hall under the sand (locked); 1164 to The striped tent | 3 | 19 | - | desert-key |
| The house that was let in (`desert-house`) | 503 | 32 to The ksar and the oasis; 474 to The ksar and the oasis; 414, 106 up to The ksar and the oasis | - | 3 | - | - |
| The caravan inn (`desert-inn`) | 504 | 40 to The ksar and the oasis; 467 to The ksar and the oasis | - | - | hmad | - |
| The striped tent (`desert-tent`) | 503 | 40 to The ksar and the oasis; 464 to The long street (unbolts) | - | 2 | - | - |
| The hall under the sand (`desert-hall`) | 434 | 40 to The ksar and the oasis | - | 2 | - | desert-tale |

## Merchants

| Who | Sells | Where | When |
|---|---|---|---|
| Maalem Omar | Weapons | Bab Marrakech | Day |
| Kenza | Clothes that stop a blow | Twin Center | Day |
| Mourad | Shoes and belts | Marché Central | Day |
| Lalla Khadija | Remedies | Spice street | Day |
| Lalla Mbarka | Smoke and salt | Riad Batoul | Night |
| Lalla Saadia | Wool and leather | The kasbah | Day |
| Si Benaissa | Ship's chandler | The port stairs | Day |
| Hiba | Mountain herbs | The blue stairs | Day |
| Maalem Jamal | Brass and iron | The covered souk | Day |
| Mother Tuda | Smoke and salt | The house of earth | Always |
| Moussa | Caravan goods | The ksar and the oasis | Day |
| Bouih | Whatever is in the pack | A different place each day, the café at night | Always |

Bouih's days: Old Medina, Centre-ville, the waterfront, and after the first door is shut also Rabat, Tangier, Fes, the Atlas, Erg Chebbi and Chefchaouen.
