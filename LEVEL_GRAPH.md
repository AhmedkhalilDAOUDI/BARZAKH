# Casablanca: level graph and artwork slots

Layout lives in `src/rooms.js`, side stories in `src/quests.js`. Rooms without finished artwork are drawn as plain shapes from their collision data by `src/blockout.js`.

## Graph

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
| Veil by the souk wall | The brass ring from the souk roofs. First route to Trench Road. |
| Café to cellars | Key from Fatna's side story. Second route to Trench Road. |
| Cellars to Trench Road | Unbolted from inside, for good |
| Terrace wall | Climbing hooks from Ba Jilali's side story |
| Riad to the sixth room | Unhooked from inside the sixth room, for good |

Ways up: two ladders on Spice street, a rope in the back lane, awnings to the souk roofs, blocks and ledges on the terraces, and the rough wall.

## Side stories

| Who | Asks for | Gives |
|---|---|---|
| Fatna, café | Her father's account book, lost on the terraces | Cellar key, and who drank tea there for nine nights |
| Ba Jilali, mason | Three knots cut in the brick: Spice street, terraces, by the veil | Climbing hooks, and whose mark it is |
| Lalla Batoul, riad | The sixth window's room | One more flame of health, and who slept there |

Idder, in the spice shop, draws the unexplored places onto the map. Samira, in the canteen, only talks.

## Artwork slots

Nothing below has been delivered except the ghoul. To install a room picture, put the file in `assets/casa/` and add one line to `ROOM_ART` in `src/blockout.js`. Until then the plain shapes stay.

Every room picture is **the room's width x 480 px at 1:1**, side on, with the floor line at **y = 400**. The faqih is 62 px tall. Anything walkable must have its top edge exactly on the y given. Street rooms need transparency above the walls, because the skyline is drawn behind. Leave out people, animals, lamps, the account book, and demons: those are separate sprites.

| Room (file name) | Size | Doors, as x (y if not 400). Opening about 28 x 63 px | Ladders, ropes, rough wall: x, top to bottom | Platforms: x, y, width | Blocks: x, y, width, height |
|---|---|---|---|---|---|
| Spice street (`spice.png`) | 1060 x 480 | 60, 300, 620, 990, 730 (130) | ladder 420, 290 to 400; ladder 540, 130 to 236 | 380, 290, 200; 500, 236, 120; 500, 130, 260; 780, 346, 80; 612, 290, 148 | none |
| Back lane (`back.png`) | 900 x 480 | 60, 330, 830, 640 (120) | rope 540, 120 to 400 | 510, 120, 160; 590, 250, 110 | 700, 352, 60, 48; 640, 304, 60, 96; 580, 352, 60, 48 |
| The terraces (`terraces.png`) | 1240 x 480 | 60, 640, 1160, 1110 (120) | rough 1000, 120 to 400 | 560, 256, 110; 700, 210, 120; 980, 120, 180 | 360, 352, 90, 48; 450, 304, 80, 96; 530, 352, 60, 48 |
| Fatna's café (`cafe.png`) | 480 x 480 | 60, 420 | none | none | none |
| The old cellars (`cellar.png`) | 1000 x 480 | 60, 930 | none | none | 300, 352, 120, 48; 640, 352, 50, 48 |
| Idder's spice shop (`shop.png`) | 420 x 480 | 60 | none | none | none |
| Riad Batoul (`riad.png`) | 620 x 480 | 60, 560, 530 (250) | ladder 420, 250 to 400 | 380, 250, 220 | none |
| The sixth room (`sixth.png`) | 380 x 480 | 60, 320 | none | none | none |
| Ba Jilali's rooms (`flat.png`) | 380 x 480 | 60 | none | none | none |
| The night canteen (`canteen.png`) | 420 x 480 | 60 | none | none | none |

People, 84 x 92 px cells, feet at (40, 88), two frames. For now they borrow figures from other cities: Fatna and Samira (Zahra), Ba Jilali (Ba Allal), Lalla Batoul (Mi Rahma), Idder (Hassan).

Smaller pieces drawn as plain markers: the bar across the lane (12 x 96), the terrace door on the souk roof (30 x 58), the knot in the brick (15 x 10), the account book (14 x 6).

Animals. Cats are in the game. These have a place in the data but are **not visible** until there is a sprite: donkey (Spice street, 880, 400), pigeon (The terraces, 500, 304), gull (The terraces, 1080, 120). Goats, sheep, horses, camels and storks belong to regions that have not been expanded yet.

| Delivered | Used for |
|---|---|
| `old-medina-ghoul-gemini.png` | Casablanca's ghouls, cut to `ghoul-medina.png` by `tools/cut-ghoul.py`. 16 poses. It has no separate backhand, so the second blow reuses the reach pose. |
