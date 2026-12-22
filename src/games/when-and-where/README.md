# #229 When & Where

A where-and-when guessing game in the style of the viral illustrated-scene geo/history guessers
(generic name, original look). Instead of photographs, every scene is a 360° street panorama
painted procedurally in the browser from a list of clues, so there are no image assets at all.

| File            | Role                                                                                    |
| --------------- | --------------------------------------------------------------------------------------- |
| `scenes.ts`     | 100 scenes: place, year, flag, style, landmark, terrain, climate, script, signs, extras |
| `era.ts`        | Era cues derived from the year: vehicles, lamps, clothes, antennas, dishes, phones      |
| `painter.ts`    | Paints a 3,600 × 640 panorama from a scene (sky to traffic)                             |
| `Panorama.tsx`  | The draggable 360° view                                                                 |
| `PinMap.tsx`    | A zoomable world map (Natural Earth) to drop a pin anywhere                             |
| `engine.ts`     | Pure rules: dealing, distances, scoring                                                 |
| `ai-adapter.ts` | Environment over the clues, and the clue-reading agent                                  |

## Specification

### Ruleset (`when-and-where-5`)

- Five different scenes per game (seeded shuffle of 94, from 1855 to 2023, on six continents and
  in every decade).
- For each: drop a pin anywhere on the map and choose a year from 1850 to 2025, then Guess.
- Place score: 5,000 within 25 km, then `5000 · e^(−(km − 25)/1450)`. Year score:
  `5000 · e^(−|years off|/11)` (about 3,000 at 5 years, 1,000 at 18). A game is out of 50,000.
- Optional round clock (none, 1 or 2 minutes): when it runs out the current year counts and a
  missing pin scores 0 for the place.
- The reveal shows the true place on the map with a great-circle line from your pin, the
  distance, the years off and the points; the summary lists all five.

### What the panoramas show

Sky by time of day (stars and moon at night, a low sun at dusk, haze in deserts); mountains or
hills (snow-capped in cold places) or the sea, with fields, scrub, sand or snow before them; a
landmark silhouette (lattice tower, onion domes, minaret and dome, pagoda, pyramids, clock tower,
needle tower, supertall, shell roofs, table mountain, sugarloaf, volcano, cathedral, temple
columns, gateway arch, a graffitied wall, a snow-capped peak, a Sahelian mud-brick mosque, a
gilded or whitewashed stupa, Khmer lotus-bud towers, a South Indian gopuram, twin towers, a
suspension bridge, a steel arch bridge, a row of stone moai, a Caucasian drum-and-cone church, an
obelisk, a stepped tower with a spire); a row of buildings in one of fifteen styles (including
false-fronted frontier towns, cast-iron lace balconies and Yemeni tower houses) with shop signs in
the local language and one of seventeen scripts (Latin, Cyrillic, Arabic, Han, Japanese, Korean,
Thai, Devanagari, Greek, Hebrew, Georgian, Armenian, Ethiopic, Bengali, Tamil, Khmer, Burmese;
vertical neon signs in East Asia at night); the street, square, canal, snow or seaside promenade;
lamps, trees or palms; the national flag when it flew there that year; vehicles and people of
the era (horse carriages, early cars with spoked wheels, rounded mid-century cars, boxy seventies
cars, modern cars; clothes from bustles and top hats to phones in hand); roof TV antennas
(1952–2004), satellite dishes (from 1994); and extras such as trams, cable cars, double-deckers,
yellow cabs, classic cars, rickshaws, tuk-tuks, jeepneys, gondolas, aerial gondola lifts, gers,
bicycles, scooters, camels, boats and snowfall.

### AI environment

The observation is exactly the clues on screen (never the place or year). Each round takes two
actions: a pin on a 15° grid, then a decade. Reward: total points / 10,000. Agents: random and the
clue reader (unmistakable landmarks, the script and language of the signs, climate and skyline for
the place; vehicles for the decade), which averages about 24,000 (over 400 seeded games).

### Controls

Drag the panorama or use ←/→ when it has focus; click the map to pin, zoom with +/− or the wheel
and drag to pan; the year slider and ± buttons.

### Simplifications

Illustrations instead of photographs, so scenes are recognisable by their clues rather than
exact streets; 94 classic scenes and six additions for World Tour. A flag is shown only when the
country's present flag had been adopted by that year (older flags are not drawn).

### Achievements

bullseye (within 50 km), exact-year, round-9000, game-35000.

### Tests

`tests/engine.test.ts` (scene data, eras, distances and scores, a full game, the clue reader in
the environment, adapter contract), `tests/scenes.test.ts` (the deck: unique ids, ranges, every
decade, signs written in the scene's script, flags only after their adoption year, no landmark
before it was built, every scene painted with finite coordinates), `tests/ui.test.tsx`, `tests/e2e/games/when-and-where.spec.ts`.

### Placing pins

Tab to the map and press an arrow to place a pin or move it a degree. Shift moves ten degrees. Zoom in for steps of a tenth of a degree. Home returns to the equator and prime meridian. The readout follows the active language, with O for oeste. Pin placement ignores cancelled or unpaired pointers and off-globe corners. Each reveal and subsequent round starts at the whole-world view.

## World Tour

Start at leg one and use Next leg on the results screen to visit all 100 scenes without repeating a scene. Each leg mixes five time periods. After the last leg, return to the menu for another tour. Copy a challenge to keep the current leg, seed and clock. A link resumes at the beginning of that leg. Scores apply to each five-scene leg and the tour does not save partial guesses.

The six new scenes are original illustrations of imagined streets. The dates set the era of the visual clues. They do not refer to documented photographs. City coordinates rounded to hundredths of a degree come from GeoNames (CC BY 4.0), [Vienna](https://www.geonames.org/2761369), [Dublin](https://www.geonames.org/2964574/dublin.html), [Copenhagen](https://www.geonames.org/2618424/copenhagen.html), [Helsinki](https://www.geonames.org/658225/helsinki.html), [Santiago](https://www.geonames.org/3871336), [Kigali](https://www.geonames.org/202061/kigali.html). See [GeoNames attribution](https://www.geonames.org/about.html).

Keep both the classic 94-scene order and the 100-scene v1 tour order fixed. A new series needs another route version. The original AI deals still draw from the classic list.
