# Game Expansion Tests

All results below were actually run; command output is summarized, not invented.

## Baseline (before any change, commit `18ea1be`, 2026-11-27)

| Check                 | Result                                   |
| --------------------- | ---------------------------------------- |
| `npm run lint`        | clean                                    |
| `npm run typecheck`   | clean                                    |
| `npx vitest run`      | 549 files, 4,384 tests passed            |
| `npm run build`       | OK                                       |
| `npx playwright test` | 800 passed (desktop + Pixel 7), 14.2 min |

## Regression guard

`tests/platform/baseline.test.ts` (part of `npm test`): the 230 baseline games stay registered
and COMPLETE with the same number, category and `#/game/<id>` route; each keeps its entry module,
preview art and AI bundle; none of the 3,757 files under `src/games/` at the baseline commit is
missing. Routes and gameplay of every baseline game are still exercised by their own Playwright
specs (one or more per game) in the full e2e run.

## #231 Graph Forecast

| Suite                                      | Result                                                                              |
| ------------------------------------------ | ----------------------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 29 passed                                                                           |
| `tests/ui.test.tsx` (jsdom)                | 2 passed: full daily via keyboard; resume + end endless run                         |
| `tests/e2e/games/graph-forecast.spec.ts`   | 4 passed (2 tests × desktop/mobile): pointer-drawn daily, keyboard endless + reload |
| `npm run evaluate` (200 sessions, seed 7)  | Forecaster 244.9 · Recent trend 228.1 · Random 220.2 · Flat 212.0 (out of 500)      |

Manual play in the browser (dev server, 2026-11-27): a full daily (pointer and keyboard), an
endless Hard/Economy run on a 375×812 mobile viewport with touch-style drawing, light theme,
results, record panel. Defects found and fixed: legend swatches all white (CSS specificity);
Space after ↑ overwrote the first year; fast key presses lost values (stale state between
renders — now read through refs); chart text ~5 px on phones (chart now sized in real pixels);
dark-on-dark visible line, score box and stat tiles in the light theme.

## Full gate after #231 (2026-11-27)

`npm run verify`: lint ✔, typecheck ✔, Vitest 552 files / 4,419 tests ✔, build ✔, Playwright
803 passed / 1 failed. The failure was a pre-existing game's spec (#200 Wanderer Rescue, “watch
the AI clear the first level”): the level plays in real time in 27–29 s against the default 30 s
test budget, so it failed under load (3 of 4 isolated runs with the dev server running; 4 of 4
passed with it stopped). Fixed test-only with `test.setTimeout(60_000)`; rerun of that spec, the
Graph Forecast spec and the platform spec: 21 passed. No game code outside #231 was changed.

## #232 Size Sense

| Suite                                      | Result                                                      |
| ------------------------------------------ | ----------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 22 passed                                                   |
| `tests/ui.test.tsx` (jsdom)                | 2 passed                                                    |
| `tests/e2e/games/size-sense.spec.ts`       | 4 passed (2 tests × desktop/mobile)                         |
| `npm run evaluate` (200 sessions, seed 7)  | Typical size 287.6 · Same as reference 194.0 · Random 116.0 |

Manual play (dev server): daily on desktop (vertical, horizontal and disc stages), endless space
on a 375×812 viewport with the keyboard. Defects found and fixed: the real size hidden behind a
larger guess (now drawn on top of a translucent guess); a category chosen just before Start was
ignored (stale state); coins had no reference on their axis (added a 120 mm CD); length rows
were top-heavy with the size above the name (centred, name first); a ref read during render
(lint).

## Full gate after #232 (2026-11-27)

`npm run verify`: lint ✔, typecheck ✔, Vitest 554 files / 4,443 tests ✔, build ✔, Playwright
806 passed / 2 failed — both the new Size Sense resume test (desktop + mobile): under full load
the page reloaded before the asynchronous IndexedDB save finished, so it resumed one step
earlier. Fixed in the tests with `waitForStored(page, sessionAt(1))` (new helper in
`tests/e2e/helpers.ts`, also applied to Graph Forecast's resume test). Re-run: those specs 24/24
over three repeats; full Playwright suite **808 passed**; format and lint clean.

## #233 Order of Magnitude

| Suite                                        | Result                                                      |
| -------------------------------------------- | ----------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract)   | 23 passed (incl. a 3,000-case feasible-range property test) |
| `tests/ui.test.tsx` (jsdom)                  | 2 passed                                                    |
| `tests/e2e/games/order-of-magnitude.spec.ts` | 4 passed (2 tests × desktop/mobile)                         |
| `npm run evaluate` (200 sessions, seed 7)    | Informed 387.9 · Bisector 354.8 · Random 46.8               |

Manual play (dev server): daily on desktop and a 375×812 viewport (buttons, typed number,
auto-lock on an exact third guess). Defects fixed: the feedback arrow wrapped onto its own line;
85 × 0.7 rounded to 59 (float epsilon added); Easy had only 28 engineering questions (threshold
lowered from 60 to 45 sitelinks); the key hint wrongly said Shift ×10; Nile/Amazon lengths wrong
in the first build (data rule fixed, see the data doc).

## Full gate after #233 (2026-11-27)

`npm run verify`: lint ✔, typecheck ✔, Vitest 556 files / 4,468 tests ✔, build ✔, Playwright
811/812 — Size Sense's pointer test failed once on mobile under load. Cause (a real bug): the
pointer-move handlers of Size Sense's stage and Graph Forecast's chart read the
dragging/drawing flag from React state, so moves arriving before the re-render were ignored and
a fast drag on a slow device could do nothing. Fixed with a ref read by the handlers in both
games. Re-run: the three new games' specs 24/24 (two repeats); full Playwright **812 passed**.

## #234 Rough Guess

| Suite                                      | Result                                             |
| ------------------------------------------ | -------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 21 passed                                          |
| `tests/ui.test.tsx` (jsdom)                | 2 passed                                           |
| `tests/e2e/games/rough-guess.spec.ts`      | 4 passed (2 tests × desktop/mobile)                |
| `npm run evaluate` (100 sessions, seed 7)  | Calibrated 325.6 · Random 75.3 · Play it safe 74.1 |

Manual play (dev server): desktop and 375×812 — handle drags, band drag, keyboard handles, a
miss and the reveal. Defects fixed: question headers overflowed on phones (fixed in #232, #233
and #234 CSS); Celsius ticks fell on round kelvin values (now round °C, spaced by pixels); 0 °C
printed as 1e-14 (rounding); a lint finding in the prior computation.

## Full gate after #234 (2026-11-27)

`npm run verify`: lint ✔, typecheck ✔, Vitest 558 files / 4,491 tests ✔, build ✔, Playwright
**816 passed** (desktop + Pixel 7).

## #235 Closest Call

| Suite                                      | Result                                                  |
| ------------------------------------------ | ------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 20 passed                                               |
| `tests/ui.test.tsx` (jsdom, fake timers)   | 2 passed                                                |
| `tests/e2e/games/closest-call.spec.ts`     | 4 passed (2 tests × desktop/mobile)                     |
| `npm run evaluate` (60 games, seed 7)      | Hard 48–6 Normal · Normal 48–9 Easy · Easy 42–17 Random |

Manual play (dev server): a daily game and custom line-ups. Defects fixed: every arrow drew
black (seat colour not set on the target's groups); computer contestants tied each other exactly
— candidates were scored unrounded but answered rounded to 4 figures, so “the mean” rounded onto
the previous answer (now scored as answered; a test checks four distinct answers); answers were
shown with 3 figures, hiding 1 % differences (now 4); the evaluation tool needs ±1 returns
(points moved to `scores`).

## Full gate after #235 (2026-11-28)

`npm run verify`: lint ✔, typecheck ✔, Vitest 560 files / 4,513 tests ✔, build ✔, Playwright
**820 passed**.

## #236 Plot the Point

| Suite                                      | Result                                                 |
| ------------------------------------------ | ------------------------------------------------------ |
| `tests/engine.test.ts` (incl. AI contract) | 21 passed                                              |
| `tests/ui.test.tsx` (jsdom)                | 2 passed                                               |
| `tests/e2e/games/plot-the-point.spec.ts`   | 4 passed (2 tests × desktop/mobile)                    |
| `npm run evaluate` (100 sessions, seed 7)  | Similar countries 263.1 · Centroid 134.5 · Random 51.3 |

Manual play (dev server): a daily chart placed by clicks (fertility × infant mortality, log y)
and the reveal; the 375×812 layout. Defects fixed: NaN scores from zero values on log axes
(filtered in `countriesFor`); the x-axis title and landmark labels overflowed on phones (title
removed — the card names both axes — and right-side labels flipped left); the e2e tap landed
off the chart after a chip click scrolled the page (re-measured).

## Full gate after #236 (2026-11-28)

`npm run verify`: lint ✔, typecheck ✔, Vitest 562 files / 4,536 tests ✔, build ✔, Playwright
823/824 — Size Sense's mobile pointer test missed once under load: the test scrolled the stage to
the top edge, under the sticky site header, so the drag could hit the header. The test now centres
the stage and waits for the auto-zoom to settle (12/12 over three parallel repeats). Full
Playwright re-run: **824 passed**.

## #237 Price Check

| Suite                                      | Result                                               |
| ------------------------------------------ | ---------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 22 passed                                            |
| `tests/ui.test.tsx` (jsdom)                | 2 passed                                             |
| `tests/e2e/games/price-check.spec.ts`      | 4 passed (2 tests × desktop/mobile)                  |
| `npm run evaluate` (200 sessions, seed 7)  | Similar products 219.3 · Typical 191.9 · Random 75.3 |

Manual play (dev server): daily items with photos and illustrations, the reveal with credit and
today's money. Defects/decisions: a self-promotional software entry appeared (fixed with the
article requirement outside books and games); two candidate “era” agents did worse than the
category median and were replaced by the similar-products agent; Node-only APIs in a src test
broke the app typecheck (switched to `import.meta.glob`).

## #238 Clue Ladder

| Suite                                      | Result                                                 |
| ------------------------------------------ | ------------------------------------------------------ |
| `tests/engine.test.ts` (incl. AI contract) | 23 passed                                              |
| `tests/ui.test.tsx` (jsdom)                | 2 passed                                               |
| `tests/e2e/games/clue-ladder.spec.ts`      | 4 passed (2 tests × desktop/mobile)                    |
| `npm run evaluate` (200 sessions, seed 7)  | Clue reasoner 263.7 · Always climb 218.2 · Random 60.9 |

Manual play (dev server, Spanish, desktop then mobile): Burj Khalifa climbed to rung 2 (bracket
fact, exact guess kept for 75), resume after a reload, next question on a 375 px viewport.
Defects found and fixed: after a keyboard guess the guess box unmounted and focus fell to the
page, so K / C did nothing (focus now moves to Keep, and back to the guess box after a climb);
rung multipliers were not localized (×0.75 → ×0,75); element names in the results list started
lowercase; locked rungs took two rows on phones.

## Full gate after #237 (2026-11-28)

`npm run verify`: lint ✔, typecheck ✔, Vitest 564 files / 4,560 tests ✔, build ✔, Playwright
826 passed / 2 failed — Closest Call's daily spec (desktop + mobile), a date-dependent test bug:
the test retyped the shown answer, and today's daily has a figure shown compactly (“US$46.34B”)
that retypes as an off-scale “46.34”, which the game correctly rejected. The test now clears the
field and locks in the dial's value when the game shows the alert; the spec re-run passed 4/4.
The next full gate re-runs everything.

## #239 Year Guess

| Suite                                      | Result                                            |
| ------------------------------------------ | ------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 23 passed                                         |
| `tests/ui.test.tsx` (jsdom)                | 2 passed                                          |
| `tests/e2e/games/year-guess.spec.ts`       | 4 passed (2 tests × desktop/mobile)               |
| `npm run evaluate` (200 sessions, seed 7)  | Clue words 94.5 · Typical year 43.6 · Random 12.5 |

Manual play (dev server, Spanish; desktop, then a 375 px viewport): Leonardo's Portrait of a
Musician typed as 1485 (exact), the First World War set with a tap and the −10 / −1 buttons
(1914, exact), the Battle of the Boyne typed as 1700 (1690, 10 off → 60), resume after a reload,
the recap timeline. Defects found and fixed: BC years were one off (the RDF export numbers years
astronomically — now converted, with spot tests); disaster names carried their year (now removed
from the name instead of dropping the event); Spanish names fell back to Indonesian “mul” labels;
discoveries were mostly asteroids and galaxies, then “discovered” inhabited places; the first tick
label was clipped; years before 1000 were bare numbers (now “AD 820” / “820 d. C.”); recap labels
overlapped the stars; the e2e spec expected +10 past the 2025 end of the timeline.

## Full gate after #238 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,585 unit tests** (566 files), build and
**832 Playwright tests** (desktop + mobile) — all passed, exit code 0, no retries.

## #240 One-Star Landmarks

| Suite                                        | Result                                                 |
| -------------------------------------------- | ------------------------------------------------------ |
| `tests/engine.test.ts` (incl. AI contract)   | 21 passed                                              |
| `tests/ui.test.tsx` (jsdom)                  | 2 passed                                               |
| `tests/e2e/games/one-star-landmarks.spec.ts` | 4 passed (2 tests × desktop/mobile)                    |
| `npm run evaluate` (200 sessions, seed 7)    | Review reader 364.5 · Triangulator 350.3 · Random 15.0 |

Manual play (dev server, Spanish; desktop, then a 375 px viewport): the Parthenon after a wrong
“Coliseo” (1,051 km east, 95 % close, second line, Europe map; found on guess 2 for 75), resume
after a reload, Christ the Redeemer typed and tapped on a phone (100). Defects found and fixed:
review facts corrected before release (the Statue of Liberty's torch is lit — it is the access
that closed; the Sagrada Família has more than nine towers; Disney did not draw the mouse
himself; Uyuni is just under 4,000 m; El Calafate is named after a shrub); the Gateway Arch review
used a word of its name; the map test needed to wait for the lazily loaded shapes; the closeness
label was unreadable over the green bar; the reveal had no card around it.

## Full gate after #239 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,610 unit tests** (568 files), build and
**836 Playwright tests** (desktop + mobile) — all passed, exit code 0.

## #241 Fact Match

| Suite                                      | Result                                    |
| ------------------------------------------ | ----------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 21 passed                                 |
| `tests/ui.test.tsx` (jsdom)                | 2 passed                                  |
| `tests/e2e/games/fact-match.spec.ts`       | 4 passed (2 tests × desktop/mobile)       |
| `npm run evaluate` (200 sessions, seed 7)  | Expert 190.4 · Ranker 124.4 · Random 50.9 |

Manual play (dev server, Spanish, keyboard; then a 375 px viewport): a chicken-price board
(1979–2025) — three locked on check 1, the crosses then narrowed 2023 and 2025 down to one
number each, 72 points; the decoys were 1970 and 2014. Defects found and fixed: the board took a
focus ring when clicked; element names showed in lower case; the contract playouts needed a
higher step budget for random play (≈ 30 moves per check).

## Full gate after #240 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,633 unit tests** (570 files), build and
**840 Playwright tests** (desktop + mobile) — all passed, exit code 0.

## #242 Aerial Eye

| Suite                                      | Result                                                |
| ------------------------------------------ | ----------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 19 passed                                             |
| `tests/ui.test.tsx` (jsdom)                | 2 passed                                              |
| `tests/e2e/games/aerial-eye.spec.ts`       | 4 passed (2 tests × desktop/mobile)                   |
| `npm run evaluate` (300 sessions, seed 7)  | Colour reader 161.9 · Best known 141.4 · Random 140.5 |

Manual play (dev server, Spanish; desktop, then a 375 px viewport): a circuit photo — Nürburgring
struck, the photo zoomed out to ×1.5, Fuji Speedway by key 6 for 50, with the map of Japan and the
GSI photo credit; a river round on the phone. A contact sheet of 16 random photos was checked by
eye (all real aerial views). Defects found and fixed: ×2.6 was too blurry on 380 px photos (now
×2.2 / ×1.5 / 1); after a miss the struck button was disabled and focus fell to the page, so keys
1–6 stopped (the board now keeps focus — `autoFocus` does nothing on a `div`, so an effect focuses
it); the first image set was 16 MB (re-encoded to 12 MB); cities had been filed as historic sites
and the Colosseum as a stadium (category priority fixed).

## Full gate after #241 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,656 unit tests**, build and **844 Playwright
tests** (desktop + mobile) — all passed, exit code 0.

## Daily-independence fix (#231–#242)

Found while testing #243: each game's UI passed the player's history of seen items to `next()`,
and the engines used it in daily mode too, so after round 1 two players' dailies could differ. All
twelve engines now ignore the history in daily mode. Every game's daily test now asserts, at each
step, that avoiding exactly the next round's item does not change it; reverting the fix in one
engine makes its test fail (checked on Aerial Eye).

## #243 Number Line

| Suite                                      | Result                                                         |
| ------------------------------------------ | -------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 22 passed                                                      |
| `tests/ui.test.tsx` (jsdom)                | 2 passed                                                       |
| `tests/e2e/games/number-line.spec.ts`      | 4 passed (2 tests × desktop/mobile)                            |
| `npm run evaluate` (100 sessions, seed 7)  | Similar countries 304.5 · Middle reference 209.6 · Random 90.3 |

Manual play (dev server, Spanish; desktop, then a 375 px viewport): remittances 2008 (log line,
0.01–100 %): DR Congo, Burkina Faso and Portugal placed by tap and keys, 25 points; urban
population 2014 on the phone. Defects found and fixed: a skewed share on a linear line bunched
every country at one end (now percentile span and log lines for skewed positive data); the true
values hid behind pins (stars moved onto the axis); an arrow key on a focused pin also moved the
selected pin through the board's handler (handled keys are now ignored); the references could come
out of order; the daily history bug above.

## Full gate after #242 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,677 unit tests**, build and **848 Playwright
tests** (desktop + mobile) — all passed, exit code 0.

## Full gate after #243 and the daily fix (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,701 unit tests**, build and **852 Playwright
tests** (desktop + mobile) — all passed, exit code 0.

## #244 Trend Draw

| Suite                                      | Result                                                            |
| ------------------------------------------ | ----------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 21 passed                                                         |
| `tests/ui.test.tsx` (jsdom)                | 2 passed                                                          |
| `tests/e2e/games/trend-draw.spec.ts`       | 4 passed (2 tests × desktop/mobile); #231's spec re-run: 4 passed |
| `npm run evaluate` (200 sessions, seed 7)  | Similar countries 168.3 · World 152.8 · Random 151.3 · Flat 110.4 |

Manual play (dev server, Spanish; desktop, then a 375 px viewport): Malaysia's GDP per person
2006–2025 drawn freehand — 66 points against the similar-countries curve's 33 — and France's imports
on the phone. Defects found and fixed: world totals (Italy's population against the world's)
squashed the country's line against the axis (totals left out, and charts where the country sits in
the bottom 15 % rejected); the single visible point was a zero-length line, then a dot clipped in
half (now a full marker outside the clip); the world guide looked like the computer's dashed line
(now dotted, light blue); the hint said “dashed”.

## Full gate after #244 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,724 unit tests**, build and **856 Playwright
tests** (desktop + mobile) — all passed, exit code 0.

## #245 Gap Graph

| Suite                                      | Result                                             |
| ------------------------------------------ | -------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 19 passed                                          |
| `tests/ui.test.tsx` (jsdom)                | 2 passed                                           |
| `tests/e2e/games/gap-graph.spec.ts`        | 4 passed (2 tests × desktop/mobile)                |
| `npm run evaluate` (100 sessions, seed 7)  | Analyst 287.6 · Straight lines 249.0 · Random 90.3 |

Manual play (dev server, Spanish; desktop, then a 375 px viewport): Nepal's GDP per person
1972–1984 with 1977, 1981 and 1983 hidden (58, 5, 3 → 22), then population bars for eight countries
in 2020 on the phone. Defects found and fixed: long country names were cut off under rotated bar
labels on phones (shortened there, full names in the list); the real bar hid under the guessed bar
on the reveal (now drawn on top).

## Full gate after #245 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4745 unit tests**, build and **860 Playwright
tests** (desktop + mobile) — all passed, exit code 0.

## #246 Equation Guess

| Suite                                      | Result                                         |
| ------------------------------------------ | ---------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 28 passed                                      |
| `tests/ui.test.tsx` (jsdom)                | 2 passed                                       |
| `tests/e2e/games/equation-guess.spec.ts`   | 4 passed (2 tests × desktop/mobile)            |
| `npm run evaluate` (100 sessions, seed 7)  | Solver 208.35 · Consistent 195.45 · Random 0.0 |

Manual play (dev server, Spanish; desktop, then a 375 px viewport): the daily Mini refused
`12+3=1` as not true, then `9+8=17` and `9×5=45` (two 5s guessed, one in the answer: only one
coloured) led to `9×6=54` in three tries (70); the Classic board and keypad fit the phone. The e2e
test solves the daily by reading the tile colours back from the page. Defects found and fixed: the
random agent scored exactly 100 because its RNG mirrored the answer pick (the environment seed is
now mixed); the results list used an undefined `--text-base` token, so equations shrank to the
inherited tiny pixel font (now `--text-md`; the same typo fixed in Year Guess's recap headings).

## Full gate after #246 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,775 unit tests**, build and **864 Playwright
tests** (desktop + mobile) — all passed, exit code 0.

## #247 Hex Isles

| Suite                                      | Result                                                      |
| ------------------------------------------ | ----------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 31 passed                                                   |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (a whole 4-player game through the table; hotseat) |
| `tests/e2e/games/hex-isles.spec.ts`        | 4 passed (2 tests × desktop/mobile)                         |
| Self-play, 100 games, seats rotated        | Strategist 64 / 100 from one seat vs three settlers         |
| `npm run evaluate` (60 games, seed 7)      | Strategist 46–14 Settler · Random 0–60 Settler              |

Manual play (dev server, Spanish; desktop, then a 375 px viewport) against strategists: setup by
mouse and by keyboard (Tab to an edge, Enter), a 7 on the first roll (storm moved by clicking a hex,
automatic steal), an offer of 1 iron for 1 coral accepted by Green, a path built, offers from the
computer declined. Defects found and fixed: plurals (“1 cartas”); the storm cloud hid the number
token (now replaces the terrain glyph); trade headings in the display font and resource steppers
without names; thin edge hit areas; “ofrece a Tú” / “Tú ha rechazado” (you-forms added); a
computer repeating an offer just refused (now asks someone else); the evaluator seating three
agents in a four-seat default (default is now three players).

## Full gate after #247 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,808 unit tests**, build and **868 Playwright
tests** (desktop + mobile) — all passed, exit code 0.

## #248 World Conquest

| Suite                                      | Result                                                            |
| ------------------------------------------ | ----------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 26 passed                                                         |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (a whole 3-player game through the table; hotseat)       |
| `tests/e2e/games/world-conquest.spec.ts`   | 4 passed (2 tests × desktop/mobile)                               |
| Self-play, seats rotated                   | Marshal 67 / 120 vs two generals; 41 / 60 vs one; 18 / 50 vs four |
| `npm run evaluate` (100 games, seed 7)     | Marshal 79–21 General · Random 0–100 General                      |

Manual play (dev server, Spanish; desktop, then a 375 px viewport) against generals: setup with
“place for me”, all four reinforcements on one territory in one click, Cinder Road taken across a
sea lane (5 4 4 against 4) with an advance of 6 chosen on the slider, Tidegate taken with “attack
until it falls”, the card earned at the end of the turn, computer turns. Defects found and fixed:
owner colours washed out by the landmass tones; army numbers too small; the attack-until buttons
overflowing the panel (now short chips with defenders); the map too small to tap on phones (now
640 px wide in a sideways-scrolling frame); the cards panel saying “Your cards” for other seats.

## Full gate after #248 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,836 unit tests**, build and **872 Playwright
tests** (desktop + mobile) — all passed, exit code 0.

## #249 Land Baron

| Suite                                      | Result                                                                           |
| ------------------------------------------ | -------------------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 27 passed                                                                        |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (a whole timed 3-player game through the table; auction, trade, resume) |
| `tests/e2e/games/land-baron.spec.ts`       | 4 passed (2 tests × desktop/mobile)                                              |
| Self-play, seats rotated (untimed)         | Baron 42 / 60 vs two speculators; speculator 10 / 10 vs random                   |

Manual play (dev server, Spanish; desktop, then a 375 px viewport) against barons: a roll onto
Twine Street, the auction (opening bid, raises against two computers, passing), several turns,
space details with the mortgage button, a trade (East Ferry + ¤50 for Barrel Steps) accepted by
Gold, offers from the computer refused. Defects found and fixed: the currency sign missing from
the pixel font (money now in the body font); “de Tú” in auction prompts and “Tú compró” in the
log (you-forms for every line); the trade cash limited to steps of 10 (now a number field);
“1 properties”.

## Full gate after #249 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,865 unit tests**, build and **876 Playwright
tests** (desktop + mobile) — all passed, exit code 0.

## #250 Tile Realm

| Suite                                      | Result                                                      |
| ------------------------------------------ | ----------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 25 passed                                                   |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (a whole game through the table; keyboard, resume) |
| `tests/e2e/games/tile-realm.spec.ts`       | 4 passed (2 tests × desktop/mobile)                         |
| Self-play, seats rotated                   | Master 10/10 vs apprentice; 25/30 vs two; 12/20 vs three    |

Manual play (dev server, Spanish; desktop, then a 375 px viewport) against masters: a road tile
placed east of the start (turned to fit), a warden on the road, ten more turns by hint and confirm
with towns, roads and a meadow scored or claimed. Defects found and fixed: Enter on a chosen warden
circle toggled it off instead of confirming; the board shrank to the frame (a global SVG max-width)
and the layout overflowed on phones; wardens too small; tiles too small at the first zoom.

## Full gate after #250 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,892 unit tests**, build and **880 Playwright
tests** (desktop + mobile) — all passed, exit code 0. Two earlier runs that day failed in the unit
stage only on timeouts of older, heavy tests (Renju agents, Rough Guess questions, Theme Strands
contract playouts) while the machine's load average was 90–140 from other processes (iCloud
file provider); those files passed on their own, and the full gate passed once the load dropped.

## #251 Fading Empires

| Suite                                      | Result                                                  |
| ------------------------------------------ | ------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 26 passed                                               |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (a whole game through the table; resume)       |
| `tests/e2e/games/fading-empires.spec.ts`   | 4 passed (2 tests × desktop/mobile)                     |
| Self-play, seats rotated                   | Warlord 66.5/80 vs raider; 64/90 vs two; ~half vs three |

Manual play (dev server, Spanish; desktop, then a 375 px viewport) against warlords: a pairing
picked past one skipped (a coin left on it), Stonewater taken on the edge for 1 thanks to
Seafaring, three more regions, bands redeployed (one, then all at once), the turn ended for 4
coins, computer turns. Defects found and fixed: Spanish pairing names in the wrong order
(“Ricos Excavadores”; now “Excavadores · Ricos”), the empire line wrapping, owners’ colours lost
on yellow farmland.

## Full gate after #251 (2026-11-28)

`E2E_PORT=4391 npm run verify`: lint, typecheck, **4,920 unit tests**, build and **884 Playwright
tests** (desktop + mobile) — all passed, exit code 0.

## #252 Global Front

| Suite                                      | Result                                               |
| ------------------------------------------ | ---------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 26 passed                                            |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (two full rounds through the table; resume) |
| `tests/e2e/games/global-front.spec.ts`     | 4 passed (2 tests × desktop/mobile)                  |
| Self-play, sides alternating               | General 27 / 30 vs colonel                           |

Manual play (dev server, Spanish; desktop, then a 375 px viewport) with the Northern Pact against
generals: Varn bought 16 worth of units, the computer's Kelt turn took Tarsk and sank Varn's fleet,
Ossia bought and attacked Cape Verdan from Thornvale with two infantry and fought several rounds
(dice and hits shown, retreat offered). Defects found and fixed: a transport could leave water held
by enemy warships (now refused, with a test); during tuning the general's capital guard made it
weaker than the colonel (dropped after measurement).

## Full gate after #252

`E2E_PORT=4391 npm run verify` — lint, typecheck, 594 unit test files / 4,948 tests, build, 888
Playwright tests (desktop + mobile): all passed.

## #253 Star Council

| Suite                                      | Result                                                                            |
| ------------------------------------------ | --------------------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 41 passed                                                                         |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (two rounds of three players through the table; council, resume)         |
| `tests/e2e/games/star-council.spec.ts`     | 4 passed (2 tests × desktop/mobile)                                               |
| Self-play, seats rotating                  | Regent 20 / 30 vs envoy; 17–18.5 / 30 as one of three; 9.5–10 / 20 as one of four |

Manual play (dev server, Spanish; desktop 1280 px, then 375 px):

- In the first round of a three-player game as the Oru Syndicate against regents, I took Command,
  activated Maret, brought the carrier with a fighter and three infantry, and claimed Maret.
- I played Command (5 tokens, speaker), activated Orumar and built a carrier, two infantry and a
  fighter for 6 (the planet paid 5, a trade good the rest), and was offered Commerce's secondary.
- From there hints played the seat to the end of round 8: status phases, scoring and the end
  screen. A regent won with 11 points; the hinted seat had 9.

Defects found and fixed:

- moving a carrier could pull a negative number of fighters along (caught by random games);
- the build panel showed “move 0” for infantry and fighters;
- Spanish log lines read “Tú cogió” (now “Sindicato Oru (tú) cogió”);
- a renamed helper crashed the log;
- on phones a forced tap on a hex missed it (the e2e now scrolls it into view).

## Full gate after #253

`E2E_PORT=4391 npm run verify` — lint, typecheck, 596 unit test files / 4,991 tests, build, 892
Playwright tests (desktop + mobile): all passed on the second run. The first run stopped at one
old test (`rough-guess` “every answer lies on its scale”, 20 s timeout) while another application
kept the machine at a load average of about 150; that test passes alone (23/23) and in the rerun.

## #254 Planet Shapers

| Suite                                      | Result                                                                                 |
| ------------------------------------------ | -------------------------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 29 passed                                                                              |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (two generations through the table; hand-off, resume)                         |
| `tests/e2e/games/planet-shapers.spec.ts`   | 4 passed (2 tests × desktop/mobile)                                                    |
| Self-play, seats rotating                  | Architect 15 / 20 and 18 / 20 vs cadet; 14 / 24 as one of three; 7 / 16 as one of four |

Manual play (dev server, Spanish; desktop 1280 px, then 375 px):

- I chose Meridian Union and bought three cards (9 credits).
- I played Frost Algae, then the Settlement standard project. The legal spaces were highlighted
  and the settlement went on an ore space (+1 ore, +2 credit production, Meridian's 4 credits
  back).
- Hints played the seat to the end: research, placements, conversions, milestones and awards.
  The game ended in generation 10 with the score breakdown shown.
- On a phone, the hand-off screen and the corporation and card panels fit the width.

Defects found and fixed:

- four players needed eight corporation options from six; options are now dealt in seat order;
- games ran to the 14-generation limit, so the tracks were shortened and TR raised;
- the hand-off button overflowed on phones;
- the corporation log read “Tú eligió” (now “Jugador 1 (tú) eligió”).

## Full gate after #254

`E2E_PORT=4391 npm run verify` — lint, typecheck, 598 unit test files / 5,022 tests, build, 896
Playwright tests (desktop + mobile): all passed.

## #255 Farmstead

| Suite                                      | Result                                                                     |
| ------------------------------------------ | -------------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 26 passed                                                                  |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (four rounds through the table; building, resume)                 |
| `tests/e2e/games/farmstead.spec.ts`        | 4 passed (2 tests × desktop/mobile)                                        |
| Self-play, seats rotating                  | Steward 18 / 20 vs farmhand; 12 / 12 as one of three; 7 / 8 as one of four |

Manual play (dev server, Spanish; desktop 1280 px, then 375 px):

- Against stewards, I took the Forest (3 timber), then Ploughing, and ploughed the top-left
  square by clicking it.
- Hints played the seat on to the end of round 12: harvests, feeding, a hearth bought, animals.
  The final breakdown was shown: a steward won 20 to 16.
- On a phone the spaces stack two per row.

Defects found and fixed:

- the farm heading read “Granja de Tú”, and spaces “ocupado por Tú”;
- the big farmyard was too large on desktop;
- the phone header squeezed the prompt;
- a feeding expectation in the tests was wrong (1 food + 2 raw grain is 1 short of 4), and the
  rule was right.

## Full gate after #255

`E2E_PORT=4391 npm run verify` — lint, typecheck, 600 unit test files / 5,050 tests, build, 900
Playwright tests (desktop + mobile): all passed.

## #256 Iron Fields

| Suite                                      | Result                                                        |
| ------------------------------------------ | ------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 24 passed                                                     |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (six turns through the table; map moves, resume)     |
| `tests/e2e/games/iron-fields.spec.ts`      | 4 passed (2 tests × desktop/mobile)                           |
| Self-play, seats rotating                  | Marshal 13 / 16 vs recruit (2 players); 4 / 6 as one of three |

Manual play (dev server, Spanish; desktop 1280 px, then 375 px):

- As Thornwood against recruits, I chose Move, clicked my home to select the character, then a
  highlighted farm, and it moved there.
- Hints played the seat on to the end. Our side reached five stars at turn 21, but Highcrown won
  the count 77 to 66 on territories and resources.
- On a phone the land scrolls sideways.

Defects found and fixed:

- the choose step could have no legal section with no coins (trade and bolster now always open);
- a fight that gave the deciding star was overwritten back into play;
- the units were drawn too small;
- an unused constant broke the build.

Tuning:

- the rules were rebalanced so stars end games: lower bottom costs, five stars, star thresholds,
  starting resources;
- the AI's value treated an ended game as worth less than development, so it avoided finishing
  while ahead (fixed);
- the marshal's look-ahead was lengthened to the end of the game.

## Full gate after #256

`E2E_PORT=4391 npm run verify` — lint, typecheck, 602 unit test files / 5,076 tests, build, 904
Playwright tests (desktop + mobile): all passed on the third run.

The first two runs each stopped at one old CPU-heavy test that timed out while another
application kept the machine at a load average of 80–160. The first was `rough-guess` “every
answer lies on its scale”, a 2,000-question loop; it now has a 60 s limit, with its checks
unchanged. The second was `renju` “no agent ever plays a forbidden point”, which passes alone in
3 s.

## #257 Trade League

| Suite                                      | Result                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 25 passed                                                                             |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (ten turns through the table; the builder, resume)                           |
| `tests/e2e/games/trade-league.spec.ts`     | 4 passed (2 tests × desktop/mobile)                                                   |
| Self-play, seats rotating                  | Magnate 15/16 vs clerk (2 players); 3/9 (an even share; no real edge) as one of three |

Manual play (dev server, Spanish; desktop 1280 px, then 375 px):

- I played the builder and clicked the capital, which selected the land colonist and highlighted
  its four road neighbours.
- I moved it to Fenwick, moved the sea colonist to Calder, and built a house in Calder (1 grain,
  1 coin).
- Hints played the seat to the end: a game of 40 turns, won 93 to 86.
- On a phone the map scrolls sideways.

Defects found and fixed:

- a clerk traded the same good back and forth forever, freezing a game; each good is now sold or
  bought in one merchant action;
- an old save without the new field froze the table; saves are now validated for it;
- clicks between a city's dot and its name fell through to the land drawing (found by the e2e
  test), so each city now has a full hit area and the background ignores clicks;
- the market was moved after the hand, so phones reach the controls sooner.

## Full gate after #257

`E2E_PORT=4391 npm run verify` — lint, typecheck, 604 unit test files / 5,103 tests, build, 908
Playwright tests (desktop + mobile): all passed.

## #258 Ages of Nations

| Suite                                      | Result                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 27 passed                                                                 |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (four rounds through the table; build, take, view, hint, resume) |
| `tests/e2e/games/ages-of-nations.spec.ts`  | 4 passed (2 tests × desktop/mobile)                                       |
| Self-play, seats rotating                  | Sovereign 15 of 20 vs chieftain (2 players); 7 of 15 as one of three      |

Manual play (dev server, Spanish; desktop, then 375 px):

- I built a farm by clicking its level-1 button, took Old Scrolls from the row and ended the turn
  with E; the computer took two cards, built a mine and ended its turn, and the Pilgrims event
  struck both nations (a tie).
- Hints played my seat to the end against a sovereign: fifteen rounds, won 82 to 26; the end
  panel, the record (1 played, 1 won, best 82) and the track with all fifteen events showed.
- On a phone there was no sideways overflow; I tapped a barracks build (a military action) and
  ended the turn, and the computer played.

Defects found and fixed:

- on phones the end-turn button sat below the row, the board and every panel; the actions panel
  now comes first and sticks under the site header;
- build buttons overflowed the narrow building cards on phones; they now wrap;
- "happiness 1/0" was unclear (now "happiness 1 (needs 0)"); the events-left line showed after the
  end and read badly with one event; "Maravillas: ninguno" had the wrong gender.

## Full gate after #258

`E2E_PORT=4391 npm run verify`: lint and typecheck clean; 606 test files, 5,132 unit tests passed;
build passed; 912 Playwright tests passed (21.5 min).

## #259 Wonder Draft

| Suite                                      | Result                                                               |
| ------------------------------------------ | -------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 25 passed                                                            |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (age I through the table; hidden hands, hint, view, resume) |
| `tests/e2e/games/wonder-draft.spec.ts`     | 4 passed (2 tests × desktop/mobile)                                  |
| Self-play, seats rotating                  | Master 13 of 15 as one of three cities; 10 of 26 as one of four      |

Manual play (dev server, Spanish; desktop, then 375 px):

- I built the Bathhouse with my own stone; the next hand arrived and the cities' points updated.
- Hints played my city to the end against masters: lost 40 to 50 (wonder complete, 7 guild
  points); the final table split every city's points by category.
- On a phone there was no sideways overflow; I tapped Build on the Bathhouse and the last pick
  listed all three cities' builds.

Defects found and fixed:

- the observation leaked the cards others sold or tucked (through the log); they are now face
  down for everyone but their owner;
- two of my own tests assumed neighbours could sell more than they make; the apprentice never
  built science until symbols held were valued;
- the city panel read "City of City 1"; it now reads "Built by …".

## Full gate after #259

`E2E_PORT=4391 npm run verify`: lint and typecheck clean; 608 test files, 5,159 unit tests passed;
build passed; 916 Playwright tests passed (24.2 min).

## #260 Rise of Cultures

| Suite                                      | Result                                                                  |
| ------------------------------------------ | ----------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 25 passed                                                               |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (three rounds through the table; collect, learn, move, resume) |
| `tests/e2e/games/rise-of-cultures.spec.ts` | 4 passed (2 tests × desktop/mobile)                                     |
| Self-play, seats rotating                  | Statesman 10 of 12 vs chief (2 players); 8 of 9 as one of three         |

Manual play (dev server, Spanish; desktop, then 375 px):

- I clicked my city: four collect buttons showed what each focus would bring, plus recruit and
  celebrate.
- Hints played my people to the end against a statesman: ten rounds, won 17 to 15 (two cities,
  twelve advances, an objective); the final table split the points by category and two
  achievements were unlocked.
- On a phone the map scrolls sideways inside its frame; I tapped my city and collected.

Defects found and fixed:

- on phones the page overflowed sideways (the map's frame did not stretch in the one-column
  layout);
- a React lint error about refs read during render, from building the buttons' click handlers in
  a render-time helper;
- clicking a stack during a move could step another stack onto it; the move panel now lists your
  stacks to pick from;
- two collect buttons could read the same ("2 food"); each now names its focus;
- the first chief hoarded resources and ended turns early, and size-1 cities collected only one
  space.

## Full gate after #260

`E2E_PORT=4391 npm run verify`: lint and typecheck clean; 610 test files, 5,186 unit tests passed;
build passed; 920 Playwright tests passed (21.7 min). Two earlier runs stopped at the build: files
of the next game, saved half-written into `src/` while the gate ran, did not typecheck. The next
game was moved out of `src/` for the third run.

## #261 Rail Routes

| Suite                                      | Result                                                                                    |
| ------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 25 passed                                                                                 |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (twelve turns through the table; hidden hands, tickets, resume)                  |
| `tests/e2e/games/rail-routes.spec.ts`      | 4 passed (2 tests × desktop/mobile)                                                       |
| Self-play, seats rotating                  | Conductor 10 of 12 vs planner (2 players); 4 of 9 (average 68 against 43) as one of three |

Manual play (dev server, Spanish; desktop, then 375 px):

- I kept two of three tickets by checkbox; my ticket cities were ringed on the map.
- Hints played my seat to the end against a conductor: won 84 to 69 (all tickets made, the
  longest line); the final table split the points and three achievements were unlocked.
- On a phone there was no sideways overflow; I tapped a face-up card and selected a route on the
  map.

Defects found and fixed:

- the first conductor drew tickets too often and missed most of them;
- "Wild" was cut off on the face-up cards on phones (smaller text there now);
- the Spanish log read "una carta rojo"; it now names the colour after a colon.

## Full gate after #261

`E2E_PORT=4391 npm run verify`: lint and typecheck clean; 612 test files, 5,211 unit tests passed;
build passed; 924 Playwright tests passed (22.1 min).

## #262 Reef Dominion

| Suite                                      | Result                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 22 passed                                                              |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (two rounds as the Shoal; hidden hands, decree, hint, resume) |
| `tests/e2e/games/reef-dominion.spec.ts`    | 4 passed (2 tests × desktop/mobile)                                    |
| Self-play, seats rotating                  | Admiral 6 of 9 as one of three factions; 8 of 8 with two               |

Manual play (dev server, Spanish; desktop, then 375 px):

- As the Shoal against admirals I followed the hints to the end: won 30 to 29 (Alliance) and 20
  (Court) in round 16; two achievements were unlocked.
- On a phone the map scrolls sideways and the page does not; I tapped Middlewater and built a
  kelp farm from its actions.

Defects found and fixed:

- the Alliance trained 46 officers in that game (46 night operations a turn); officers are now
  capped at 5;
- long action buttons ran off the panel; they wrap now;
- every card of a suit gave its own identical button; cards of a suit are now one choice;
- the Spanish log read "indignó a Kelpgarden"; it now says the reef was outraged.

## Full gate after #262

`E2E_PORT=4391 npm run verify`: lint and typecheck clean; 614 test files, 5,235 unit tests passed;
build passed; 928 Playwright tests passed (22.3 min).

## #263 Guild Ascendancy

| Suite                                      | Result                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 22 passed                                                              |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (three rounds through the table; hidden hands, agent, reveal) |
| `tests/e2e/games/guild-ascendancy.spec.ts` | 4 passed (2 tests × desktop/mobile)                                    |
| Self-play, seats rotating                  | Chancellor 12 of 12 vs envoy (2 players); 7 of 9 as one of three       |

Manual play (dev server, Spanish; desktop, then 375 px):

- Hints played my house to the end against a chancellor: lost 10 to 11 in round 7.
- On a phone there was no sideways overflow; I picked a Scout card and sent its agent to the
  Amber Flats.

Defects found and fixed:

- the second of two identical cards could not be picked (only the first one counted as a legal
  play); identical cards now stand for each other;
- the Spanish rewards read "1 monedas"; amounts are now written as "monedas: 1".

A first full gate after #263 failed one old test: the #247 Hex Isles table test played a whole
game and, holding two charts of the same kind, found two play buttons with the same test id (the
computer seats choose with an unseeded generator, so this happens only in some games). The test now presses the
first matching button.

## Full gate after #263

`E2E_PORT=4391 npm run verify` (second run): lint and typecheck clean; 616 test files, 5,259 unit
tests passed; build passed; 932 Playwright tests passed (22.5 min).

## #264 Stellar Expanse

| Suite                                      | Result                                                                      |
| ------------------------------------------ | --------------------------------------------------------------------------- |
| `tests/engine.test.ts` (incl. AI contract) | 22 passed                                                                   |
| `tests/ui.test.tsx` (jsdom)                | 2 passed (three rounds through the table; explore, research, refit, resume) |
| `tests/e2e/games/stellar-expanse.spec.ts`  | 4 passed (2 tests × desktop/mobile)                                         |
| Self-play, seats rotating                  | Emperor 5 of 10, no edge vs governor (2 players); 8 of 15 as one of three   |

Manual play (dev server, Spanish; desktop, then 375 px):

- Hints played my empire to the end against an emperor: won 21 to 16 (ten sectors, five
  technologies); two achievements were unlocked.
- On a phone the galaxy scrolls sideways and the page does not; I tapped a highlighted sector and
  explored it.

Defects found and fixed:

- the computer players read the real next tile when judging exploration (and in one game always
  found it guarded, so never explored); they now shuffle the face-down tiles before looking;
- following the hints in a first game ended 5 to 25: the hints kept refitting blueprints, each
  action raising upkeep until sectors were given up. Upkeep now counts against every action in the
  AI's judgement;
- the first governors never built warships or fought; fleets and reachable guarded sectors are now
  valued.

## Full gate after #264

`E2E_PORT=4391 npm run verify`: lint and typecheck clean; 618 test files, 5,283 unit tests passed;
build passed; 936 Playwright tests passed (22.0 min).
