# Every route, walked

Written by `node tools/routes.mjs`, which plays each room with the game's own rules: from every surface it climbs, jumps, drops and dashes at the others, with every lock open. A surface that cannot be reached from the ground, or left again, is a fault. The locks are checked separately by the tests. Painted steps and ladders that lead nowhere in the game are listed in section 9 of ART_REQUESTS.md; they carry no mark in the game.

| Place | Surfaces | Ladders | Stairs | Ropes and brick | Doors | Jumps | Need a dash | Drops | Result |
|---|---|---|---|---|---|---|---|---|---|
| Old Medina (`casa`) | 19 | 4 | 5 | 0 | 8 | 16 | 7 | 36 | all reached, none a trap |
| Under the ramparts (`rabat`) | 10 | 2 | 0 | 0 | 2 | 15 | 4 | 24 | all reached, none a trap |
| The kasbah road (`tangier`) | 8 | 1 | 0 | 0 | 2 | 12 | 6 | 21 | all reached, none a trap |
| The wet lanes (`chaouen`) | 15 | 1 | 0 | 0 | 2 | 26 | 14 | 45 | all reached, none a trap |
| The upper lane (`fes`) | 9 | 3 | 0 | 0 | 2 | 10 | 0 | 20 | all reached, none a trap |
| The high pass (`atlas`) | 6 | 1 | 0 | 0 | 2 | 5 | 0 | 16 | all reached, none a trap |
| The uncovered street (`desert`) | 8 | 1 | 0 | 1 | 2 | 8 | 3 | 16 | all reached, none a trap |
| Spice street (`spice`) | 15 | 2 | 0 | 0 | 5 | 19 | 5 | 35 | all reached, none a trap |
| Back lane (`back`) | 14 | 2 | 1 | 1 | 4 | 17 | 8 | 39 | all reached, none a trap |
| The terraces (`terraces`) | 7 | 3 | 3 | 2 | 4 | 1 | 6 | 10 | all reached, none a trap |
| Fatna's café (`cafe`) | 7 | 0 | 0 | 0 | 2 | 14 | 1 | 17 | all reached, none a trap |
| The old cellars (`cellar`) | 2 | 2 | 0 | 0 | 2 | 1 | 0 | 1 | all reached, none a trap |
| Idder's spice shop (`shop`) | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | all reached, none a trap |
| Riad Batoul (`riad`) | 1 | 0 | 1 | 0 | 3 | 0 | 0 | 0 | all reached, none a trap |
| The sixth room (`sixth`) | 1 | 0 | 1 | 0 | 2 | 0 | 0 | 0 | all reached, none a trap |
| Ba Jilali's rooms (`flat`) | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | all reached, none a trap |
| The night canteen (`canteen`) | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | all reached, none a trap |
| Bab Marrakech (`bab`) | 20 | 3 | 3 | 0 | 3 | 29 | 12 | 50 | all reached, none a trap |
| Marché Central (`marche`) | 12 | 3 | 2 | 0 | 3 | 11 | 3 | 22 | all reached, none a trap |
| Centre-ville (`ville`) | 25 | 4 | 4 | 0 | 3 | 44 | 30 | 85 | all reached, none a trap |
| Twin Center (`twin`) | 13 | 1 | 2 | 0 | 3 | 17 | 6 | 35 | all reached, none a trap |
| Cathédrale (`cathedrale`) | 11 | 3 | 1 | 0 | 2 | 15 | 11 | 32 | all reached, none a trap |
| Hassan II waterfront (`corniche`) | 6 | 2 | 4 | 0 | 2 | 4 | 2 | 9 | all reached, none a trap |
| Finance City (`cfc`) | 9 | 3 | 4 | 0 | 1 | 4 | 4 | 17 | all reached, none a trap |
| The kasbah (`rabat-street`) | 7 | 1 | 1 | 0 | 5 | 8 | 3 | 12 | all reached, none a trap |
| The house with two doors (`rabat-salon`) | 1 | 0 | 1 | 0 | 3 | 0 | 0 | 0 | all reached, none a trap |
| The barber's shop (`rabat-barber`) | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | all reached, none a trap |
| The old battery (`rabat-fort`) | 3 | 0 | 0 | 0 | 3 | 3 | 0 | 5 | all reached, none a trap |
| The captains' store (`rabat-store`) | 1 | 1 | 0 | 0 | 2 | 0 | 0 | 0 | all reached, none a trap |
| The port stairs (`tangier-street`) | 8 | 0 | 0 | 0 | 6 | 11 | 5 | 22 | all reached, none a trap |
| Café of the two seas (`tangier-cafe`) | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | all reached, none a trap |
| The captain's house (`tangier-home`) | 1 | 0 | 1 | 0 | 2 | 0 | 0 | 0 | all reached, none a trap |
| The harbour store (`tangier-depot`) | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | all reached, none a trap |
| The old lighthouse (`tangier-lighthouse`) | 4 | 0 | 0 | 0 | 2 | 5 | 1 | 7 | all reached, none a trap |
| The blue stairs (`chaouen-street`) | 20 | 2 | 0 | 0 | 8 | 31 | 22 | 52 | all reached, none a trap |
| The house on three levels (`chaouen-house`) | 1 | 0 | 1 | 0 | 3 | 0 | 0 | 0 | all reached, none a trap |
| The weaver's room (`chaouen-weaver`) | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | all reached, none a trap |
| The room at the top (`chaouen-loft`) | 2 | 0 | 0 | 0 | 1 | 2 | 0 | 3 | all reached, none a trap |
| The spring under the hill (`chaouen-spring`) | 2 | 0 | 0 | 0 | 2 | 2 | 0 | 3 | all reached, none a trap |
| The covered souk (`fes-street`) | 17 | 4 | 0 | 0 | 8 | 24 | 12 | 42 | all reached, none a trap |
| The riad of the two galleries (`fes-riad`) | 1 | 0 | 1 | 0 | 3 | 0 | 0 | 0 | all reached, none a trap |
| The tea room (`fes-salon`) | 1 | 0 | 1 | 0 | 2 | 0 | 0 | 0 | all reached, none a trap |
| The hide loft (`fes-tannery`) | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | all reached, none a trap |
| The quiet library (`fes-library`) | 1 | 1 | 1 | 0 | 2 | 0 | 0 | 0 | all reached, none a trap |
| The village and the cliff (`atlas-street`) | 23 | 4 | 0 | 0 | 7 | 34 | 15 | 61 | all reached, none a trap |
| The house of earth (`atlas-house`) | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | all reached, none a trap |
| The kitchen (`atlas-kitchen`) | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | all reached, none a trap |
| The refuge in the tower (`atlas-refuge`) | 1 | 0 | 1 | 0 | 2 | 0 | 0 | 0 | all reached, none a trap |
| The shepherds' cave (`atlas-cave`) | 4 | 0 | 0 | 0 | 2 | 4 | 0 | 8 | all reached, none a trap |
| The ksar and the oasis (`desert-street`) | 19 | 3 | 0 | 0 | 8 | 30 | 14 | 58 | all reached, none a trap |
| The house that was let in (`desert-house`) | 3 | 0 | 0 | 0 | 3 | 4 | 0 | 6 | all reached, none a trap |
| The caravan inn (`desert-inn`) | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | all reached, none a trap |
| The striped tent (`desert-tent`) | 2 | 0 | 0 | 0 | 2 | 2 | 0 | 3 | all reached, none a trap |
| The hall under the sand (`desert-hall`) | 2 | 0 | 0 | 0 | 1 | 2 | 0 | 3 | all reached, none a trap |
