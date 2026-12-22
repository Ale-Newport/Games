# Verification log

Local macOS runs on 21 December 2026. Node 26.13.1. Use [the exact commands](GAME_CONTINUATION.md) for reproduction. Result counts below overlap when rerunning focused checks.

## Before changes

- Production build passed with 6,418 transformed modules. Platform Chromium baseline passed 14 cases.
- The full Vitest baseline ran 5,284 tests across 618 files. 5,279 passed. Five exceeded their time limits. Three were Theme Strands agent contracts for random play, serialization and replay. Farmstead and Iron Fields each had a long-running AI strength test.
- After indexing paths, Theme Strands passed all 19 selected checks. The two other engine suites passed 50/50 in isolation using one worker in 389 seconds. The baseline engine timeouts were unchanged. Concurrent full-suite timing remains a risk.

## Changes and checks

- Repository lint and TypeScript checks passed. Prettier passed on changed files with supported formats. The production build passed with 6,431 transformed modules. Vite reports chunks over 600 kB and a WDI import shared between dynamic loading and five static AI adapters. The emitted index JS grew from 343.66 kB to 345.57 kB gzipped. This measures a single asset, excluding other downloads, CPU time and rendering.

- The broad production Playwright run covered all 47 targeted game specs and platform, discovery, survey and catalogue checks. 179 passed in 13.1 minutes. The seven intentional skips are mobile duplicates of desktop-only catalogue batches. No failing or flaky cases were reported. The broad run started before the final category and quiz changes, URL sanitization and capture adjustments.
- A subsequent focused run against the rebuilt app passed 27/28 with retries disabled. The desktop return from a Spanish static guide hit the five-second stage assertion while Chess960 loaded. The revised check asserts the final URL, heading and rendered game child with the catalogue's 15-second load allowance. The subsequent two-layout run of discovery and Spanish party tests passed 6/6 without retries. The longer wait is a test change. It does not improve actual load time.
- The final target selection passed 1,043/1,043 tests in 110 files, including the 47 game directories, shared modules and tests/platform. This includes fresh category selection across both languages, draft protection during invitations and watch mode, untimed quiz retries, Scale Shift source mapping, invitation parsing and numeric boundaries. jsdom reports missing canvas implementations. Use real browser results for canvas behaviour.
- Guide checks parse the built sitemap and all 420 guide pages, verify local files, canonical URLs, language alternates, structured data and coverage of all 265 play targets in each language.
- The catalogue smoke opens each old and new game in desktop Chromium in seven batches. It checks the heading, stage render, navigation teardown and uncaught page errors. This test does not play 265 games through to completion.
- The two browser configurations are desktop Chromium and Chromium emulating Pixel 7. Examples include daily reload, graph drawing and keyboard entry, matching a shared board, playing a two-person survey and returning through the family selector. Existing cases vary from a first action to a full result. Shared party automation advances the clock. It does not simulate network multiplayer.

## Second pass after 7a2f142

These checks ran on 21 December 2026 in the local workspace. Individual runs overlap. They should not be summed.

- Estimation work passed 121 checks for the first input fixes, 132 after the bank changes, 24 on the landmark pool and 406 on calendars and the estimation selection. A subsequent ten-game run caught an AI strength regression in Number Line. Preserving the initial draw when the indicator is unused fixed the variance without changing the assertion. All 247 cases passed after the price, equation and control changes.
- The next selections passed 104 word, map and calendar tests, 97 party game tests plus 2 privacy tests, 121 real-time game and invitation tests, 52 comparison, drawing, map and setup tests, and 58 craft, bakery, password and deduction tests. Later focused checks passed 79 cases in 10 files including caption, comparison, storage, Spanish price coverage and midnight rollover. The 12-scene inventory has 72 distinct captions per language.
- Full regression during the pass used `npm test -- --maxWorkers=4 --testTimeout=180000`. Of 5,335 cases across 626 files, 5,334 passed in 855 seconds. The Iron Fields AI strength test ran 446.7 seconds and exceeded its own 400-second limit. The entire Iron Fields engine file passed 24/24 in 337.65 seconds when run alone with one worker and the original timeout. The earlier Theme Strands and Farmstead timeouts did not recur. No test threshold was changed in the repository. jsdom repeatedly warns about its unsupported canvas context. The late UI and translation edits were covered by focused runs.
- The first production Playwright selection passed all 24 cases. A broader run passed 70 of 72 across all 17 estimation titles and the archive. The two failures came from a new assertion looking for a date number inside the Start button. The heading carries the number. The corrected assertion passed on both viewports for all 16 Spanish menus.
- A 68-case run across the 23 other titles, archives and invitations passed 66 checks. The desktop Blocky Arena spectator clock did not advance within the poll budget. Painted Night Ride was loading when its spectator check timed out. Both passed without test or product changes when rerun with one worker. All six game settings were restored by copied links on both viewports. Further action-game profiling remains necessary under load.
- After additional edits all 18 focused browser checks passed across both layouts. These include the three-round Spanish Caption Battle with two people and six bots, private draft recovery, verification of the anonymous copy, rematch, storage consent on reload, and the Higher or Lower flag bounds check. Reviewed representative desktop and emulated phone screenshots.
- Repository lint passed, followed by lint on changed TypeScript sources. Roadmap validation passed all nine checks. The production build transformed 6,440 modules and validated the 420 guides for 265 launch targets. The index JS measured 344.49 kB gzipped. The WDI import and large chunk warnings remain.
- After rebuilding, all 14 archive, word and price cases passed. These include the fresh local day at midnight, the active save restored after archive practice, Spanish menu numbers, semantic puzzle language selection and the 1 January 2026 cassette deck with an invalid EUR submission, valid grouped USD input, difference and credit link.

- On that build the desktop catalogue and platform selection passed 14/14. Seven batches visited all 265 game routes and checked teardown and page errors. The other seven checked the home page, library filters, roadmap, hash reload, preferences, favourites and AI worker history. Route coverage does not measure complete gameplay for unrelated titles.
- After all implementation changes, the combined target run passed 1,075/1,075 tests across 116 files in 80.29 seconds using four workers. It included all 47 target directories, platform tests and the survey, stats, quiz, world, daily, party and arcade shared modules.
- Prettier passed on all changed files and the Git whitespace check was clean.

## Third pass after 4a13e9f

- The combined target run covers the 47 game folders, platform tests and the shared modules listed in the [reproduction commands](GAME_CONTINUATION.md). Early in this pass 1,112 tests passed, then 1,115 with the Year Guess tests. After both arcade changes the selection passed 1,117/1,117 in 117 files in 85.55 seconds using four workers. jsdom reports missing canvas support. The shared loop now asks once per run instead of every frame. The two runs logged 19,241 and 100 missing-context messages respectively. Rendering is checked in Chromium.
- The generator and engine tests include the entire Seven answer bank, both legacy equation lists, all retained Fact Match families, long sessions in Gap Graph, country and year coverage in Plot the Point, and the calendar boundary for both landmark languages. The calendar opening fixtures guard 16 estimation games on the first and last day of 2026. They cannot detect every change later in a round.
- The quiz, survey and word checks cover missed-only practice, hidden clocks, the expanded survey cycle and legacy indices, the Theme Strands solver and isolation of invitations from active saves. During the first survey run both layouts failed a test comparing CSS uppercase display text with the original mixed case string. The rendered strings matched after using the same API on both sides. Both reruns passed.
- A single Chromium run passed 78/78 desktop and emulated mobile checks with two workers and no retries in 6.1 minutes. It included the invalid calendar version, the new January review, Spanish number and chart controls, restored drawings, translated quiz invitations, survey rematches and both shared word-board flows.
- The Year Guess tests compare names and descriptions for all 5,367 records in both languages. The arcade tests cover hidden spectator time and a persistent manual pause. A new Cell Arena test reproduced a second finger taking over steering before the fix. It now also checks cancellation, lost capture and brief taps. These input tests use simulated events.
- The rebuilt application passed 22/22 Year Guess and arcade checks in 1.3 minutes with two workers and no retries. The April and July 2026 Spanish archive fixtures show the same battle name with different commanders before the first guess. The four arcade games ran in player and spectator mode. The two production batches cover 100 distinct desktop and emulated mobile cases in total.
- Full lint and Prettier checks passed, as did the nine roadmap checks. The TypeScript and Vite production build transformed 6,444 modules, then generated and linked 420 guide pages for all 265 launch targets. The shared WDI snapshot is still imported both statically and dynamically. Vite still warns about chunks larger than 600 kB. The full repository test suites remain a release check.

Run the following against a stable production build from zsh. The second command covers the games changed after the first browser batch.

```sh
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{equation-guess,plot-the-point,gap-graph,one-star-landmarks,fact-match,graph-forecast,trend-draw,quiz-arcade,world-quiz,rare-answer-dive,crowd-answer-climb,category-letters,theme-strands,word-groups}.spec.ts tests/e2e/{archive,word-archive,survey}.spec.ts --workers=2 --retries=0 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{year-guess,cell-arena,snake-arena,stack-duel,disc-soccer}.spec.ts --workers=2 --retries=0 --reporter=list
```

## Fourth pass after 4398dce

- After the Category Letters changes, all 1,151 targeted tests passed across 122 files in 192.06 seconds with three workers. This included all 47 game directories, the listed shared modules and platform tests. The roadmap passed 9/9. TypeScript and repository formatting passed. Repository lint passed, with separate lint checks for the later Aerial Eye, Code Words and Category Letters edits.
- The first combined run finished with 1,140 passes and one Code Words timeout under load. Its 24-game comparison exceeded the existing 60-second limit. Before changing the search, two fixtures recorded eight English and Spanish decisions across skill levels and changing reveals. The optimized implementation passed both snapshots, the original comparison and all 25 Code Words tests in 25.45 seconds total with one worker. The 47-game rerun passed 1,143/1,143 across 121 files before the Category Letters expansion.
- Four legacy Category Letters fixtures passed on the old pool and after expansion. They cover five rounds in each language with three hard bots and save restoration. The unversioned case starts from the same first round to isolate later draws. The expanded tests check all ten added topics, recognised alternatives, history, unsupported versions and save restoration. The focused run passed 33/33. After the final production rebuild, 4/4 Category Letters browser checks passed in 1.3 minutes with zero retries. The desktop and emulated phone both replayed the English v1 deal and recognised an unaccented Spanish v2 answer without exposing it in the copied challenge.
- The Commons recheck matched 365 Aerial Eye records for 364 files and 277 Price Check records for 277 files. The check compares supplied metadata. It does not evaluate licence compliance or whether a particular photo is suitable for the question. A full hard all-category simulation checked the first 364 distinct views and the return to older images. Daily fixtures still matched.
- The calendar tests now finish days 364 and 365 for all 16 estimation games, with serialized intermediate states and source data for both languages. These are engine tests. The browser cases below cover selected rendered games.
- The first production Chromium run passed 26/26 in 3.6 minutes. It covered Plot the Point reloads and overlapping guesses, both photo games, Spanish prices and invitations, and survey sharing and notices. A second build passed 34/34 in 4.9 minutes, including the survey save prompt, party hand-offs, Code Words, Aerial Eye and Price Check. These runs overlap. Both used desktop Chrome and Pixel 7 emulation, two workers and zero retries.
- The production build generated 420 linked guide pages with 265 launch targets. Vite still warns about large chunks. jsdom reports missing canvas contexts in the broad unit run. The browser tests exercise the actual chart canvas. The full unrelated game suite and physical phones were outside this pass.

Reproduce the combined checks with the game IDs from [the continuation](GAME_CONTINUATION.md#reproduction-from-the-repository-root). Build before previewing, and keep dist unchanged during each run.

```sh
node_modules/.bin/vitest run --maxWorkers=3 --testTimeout=120000 src/games/${^ids}/ tests/platform src/games/shared/{survey,stats,quiz,world,daily,party,arcade}
node_modules/.bin/vitest run --maxWorkers=1 src/games/code-words
node --import tsx tools/check-photo-credits.ts
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{plot-the-point,price-check,aerial-eye}.spec.ts tests/e2e/survey.spec.ts --workers=2 --retries=0 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/survey-saves.spec.ts tests/e2e/games/{code-words,rare-answer-dive,crowd-answer-climb,aerial-eye,price-check}.spec.ts tests/e2e/survey.spec.ts --workers=2 --retries=0 --timeout=90000 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/category-letters.spec.ts --workers=2 --retries=0 --timeout=90000 --reporter=list
```

## Fifth pass after 016a0e5

### Engine, interface and data checks

- The repository-wide run passed 5,441 Vitest tests in 633 files in 290.06 seconds with four workers and a 180-second test limit. It started before the semantic cache and Unicode edits. The final selection including all 47 target games, platform tests and eight shared directories passed 1,180 tests in 123 files with four workers and a 120-second limit. The earlier selection passed 1,174 in 122 files. These counts overlap. jsdom warned about unavailable canvas contexts. Rendering was checked separately in Chromium.
- The production build and type checks passed. All 420 guide pages linked to their assets and the 265 game launch targets. The roadmap passed nine tests. Repository lint and formatting passed. Vite still warns about large chunks. The ineffective WDI dynamic import warning is gone.
- All 16 estimation games ran to completion at seven dates each. Fixtures include bilingual source data and intermediate states for 1 January, 11 September, 26 October and 31 December 2026, 1 January and 31 December 2027, and leap day 2028. The original snapshots were preserved.
- Before the fixes, the Category Letters clock and survey draft regressions failed. The combined #201–203 checks passed 103 tests after recovery was added. Both lost-board tests also failed before the per-board change. Reopening an older slot, restoring Spanish and English boards and completing one while retaining another now pass.
- The Spanish bonus test found at least 19 newly credited words on every starting grid. All 260 words were playable on at least one board. A second trace of the same word gave no additional credit.
- Both semantic cache tests failed before bounding retention. Recomputed results now match precisely. All 30,000 Spanish rows resolve after decomposing the Unicode, including 360 previously mismatched rows. The semantic checker verified 649 rank secrets, 5,841 successive hints and 520 warmth secrets. It checked the first, tenth and thousandth neighbours and a win for each warmth secret. These checks cover arithmetic and answer accessibility. Semantic quality remains a player review task.

### Production Chromium batches

Each row is a separate run with two workers and zero retries. The first five include desktop and emulated mobile. The last row is desktop only. Repeated specs overlap.

| Cases passed | Coverage                                                                                                                                                                                        |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 14/14        | Price Check, historical PSP and NES in both languages, original mixed deck and Spanish portable set including 600/600 and the next six                                                          |
| 28/28        | Five chart games with reloads and pointer or keyboard input, plus shared network loading                                                                                                        |
| 30/30        | Category Letters and both surveys, handovers, simulated hidden tabs, Spanish draft reload and remaining time                                                                                    |
| 42/42        | Word Groups and Theme Strands, archive menus, local New Year, shared stats, keyboard selection, hidden Watch pause, rejected word list request and successful retry, board saves across reloads |
| 32/32        | Rebuilt app after semantic changes. Both semantic games with pasted decomposed Ñ, Category Letters, Theme Strands and the word archive                                                          |
| 14/14        | All 265 routes in seven catalogue batches plus seven platform cases including preferences, search and an AI worker evaluation. Route checks cover registration, loading and teardown only       |

Before the chart change, the home page and Price Check requested no WDI resource. Opening the first chart requested a 44-byte wrapper and a 2,026,340-byte data module by decoded size. Afterwards only one WDI resource appeared across all five menus and none before them. See [the resource test](../tests/e2e/stats-loading.spec.ts). This measures one browser flow, excluding the separate worker and other large assets.

The [continuation commands](GAME_CONTINUATION.md#reproduction-from-the-repository-root) cover the suites. For the two final production checks after building, run these from zsh.

```sh
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{word-rank,word-warmth,category-letters,theme-strands}.spec.ts tests/e2e/word-archive.spec.ts --workers=2 --timeout=90000 --retries=0
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/{catalogue,platform}.spec.ts --project=desktop --workers=2 --timeout=90000 --retries=0
```

## Sixth pass after 93025da

### Engine and interface

- The repository-wide run with four workers passed 5,465 tests in 634 files in 351 seconds. It began before the last two hardware notes and finished before the photo fallback. The jsdom canvas warnings remain. Repository lint and format checks passed, followed by checks on the final edited files. The production build type-checked the application and verified 420 guide pages and 265 launch targets. Large chunks still trigger a build warning.
- Through 3797586 the 47-game selection, platform tests and shared modules passed 1,202 tests in 124 files with four workers and a 120-second default timeout. Roadmap validation passed all nine checks. The two additional Price Check comparisons passed in a separate 54-test game run and all 20 desktop and mobile Price Check checks passed at e234ed7. These figures overlap.
- After the photo fallback the targeted run passed 1,205 tests in 124 files, including 55 Price Check tests. A screenshot had shown a blank area while the JPEG was pending. The new interface test failed before the change, then passed with the illustration visible during loading, replaced on success and restored after a simulated error.
- Price Check tests caught missing historical source context in English and Spanish. The accessory set initially reused two source keys, which TypeScript rejected. The corrected configuration links and both prior deck orders are covered. The new Mega Sg and Evercade VS tests failed before the notes were added. Their recorded amounts still score 100. We checked the Mega Sg PDF on page 17 and verified the Evercade channel via the video metadata.
- Category Letters tests cover 53 initials, supported 12-topic lists and five-round recovery. Voting tests include a tied ballot, a revised decision, invalid voters and saved results. The unfinished-table test initially found no replacement prompt. Cancel, practice and replacement are now separate choices.
- One-Star Landmarks checks four disjoint trips for each of three seeds including the 32-bit endpoints. The review tests exercise original, second-visit and trip text in both languages. A practice round with a miss and four first-guess wins scored 475/500 without save, achievement or result writes. The initial regional recovery test failed at the missing pause control. It now restores the correct reveal, keeps the other region available and counts each completed round once.

### Production Chromium

The run through 3797586 passed all 46 cases with two workers and no retries. It covers English and Spanish, desktop and emulated mobile Chromium, all 16 archive menus, local midnight in Price Check, separate regional guesses, review voting, keyboard cancellation, a full Ñ list and copied results without extra URL parameters. In an earlier run two Price Check checks compared rendered uppercase names with the original text. Both passed after comparing DOM text consistently. A separate desktop sweep passed 14/14 catalogue and platform tests including smoke checks for the 265 launch targets.

The final production build at 16add42 passed 22/22 Price Check cases without retries, including a deliberately invalid JPEG on desktop and emulated mobile. The illustration stayed visible and locking an answer still worked. We also inspected the normal photo on both layouts. The browser runs overlap.

```sh
npm run build
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{price-check,category-letters,one-star-landmarks}.spec.ts tests/e2e/archive.spec.ts --workers=2 --retries=0 --timeout=90000 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/{catalogue,platform}.spec.ts --project=desktop --workers=2 --retries=0 --timeout=90000 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/price-check.spec.ts --workers=2 --retries=0 --timeout=90000 --reporter=list
```

See the [continuation commands](GAME_CONTINUATION.md#reproduction-from-the-repository-root) for the full selection. Emulated phone checks do not establish device performance. Shared-device voting relies on the people present. The pause tests cover normal navigation and do not simulate abrupt power loss.

## Seventh pass after c013c74

### Data, engine and interface checks

- The target selection for #201–246 and #265 with platform and shared modules passed 1,228 tests in 127 files. Roadmap validation passed 9 tests. The production build generated 420 linked guide pages with all 265 launch targets. The bundle-size warning remains.
- Year Guess and Size Sense previously lost inputs on switching runs. The shared checkpoint, session recovery, pair dealer and keyboard boundary tests now pass. The Altamira replay across 730 dates retained seven historical cases and removed the five cases in 2027. No stored daily snapshot was rewritten.
- Category Letters passed 43 focused checks. The version comparison script exercises 5,300 pairs of v3/v4 deals. It checks matching letters and category order, a listed answer remaining in v4 and no increase in bot entries. See the [measured counts](GAME_CONTENT_EXPANSION.md).
- Two red storage tests prompted a single-transaction update API. A concurrent test runs 35 mutations through two IndexedDB connections. Both Word Groups and Theme Strands previously lost different boards played from stale menus. The browser cases now recover both. Simultaneous edits to the same board are outside that guarantee.
- Word Groups passed 31 checks after replacing three duplicated groups. Theme Strands passed 28, including all 64 solver runs and replay of 64 seeds with and without a language setting. Generation added 16 grids without changing the prior 48.
- Price Check and daily packs passed 65 checks. The two new hardware cases first failed to identify the price as a Wikidata record. The browser loop then resumed the previous technology run when it changed only the deal. The four hardware examples now use independent Playwright contexts to model fresh profiles. Existing resume behavior is intentional.
- Word Rank passed 28 tests. The semantic script checked nine hints in each mode for all 649 targets (5,841 classic and 5,841 filtered) plus neighbours, score markers and correct guesses for all 520 Word Warmth targets. The optional JSON review stream was kept outside the repository.
- The first repository run passed 5,488 of 5,489 tests. A Fading Empires game finished without a placement move because the test seeded only the board. The isolated rerun passed before the change. Seeding the second random stream in the test produced three consecutive clean two-test runs without weakening the coverage assertion. Live AI behavior is unchanged. The complete rerun passed 5,491 tests in 637 files. jsdom emitted canvas warnings. Lint, TypeScript, formatting and the production build passed.

### Production Chromium

These are overlapping batches on local builds with two workers and zero retries. Desktop and emulated mobile ran except where noted. Physical devices, OS share sheets, actual screen readers and human judgment are unverified.

| Passed | Scope                                                                                                |
| ------ | ---------------------------------------------------------------------------------------------------- |
| 34/34  | Year Guess, Size Sense, checkpointing, profiles, calendar archive, fractional slider and comparisons |
| 14/14  | Category Letters including v3 and v4 deals                                                           |
| 50/50  | Word Groups and Theme Strands plus board picker, concurrent tabs and word archive                    |
| 28/28  | Price Check including four separate hardware contexts and localized prices                           |
| 16/16  | Word Rank, Word Warmth and word archive including the new Spanish filtered hint after reload         |
| 14/14  | Desktop catalogue module batches and platform flows including worker evaluation                      |

## Seventh pass follow-up through 4cbc225

- Order of Magnitude and Rough Guess passed 53 unit and 20 Chromium cases. Clue Ladder and Number Line passed 52 and 24. Closest Call passed 23 and 6 including Spanish two-seat recovery and custom replacement. Through Aerial Eye and Equation Guess the broader selection passed 193 tests in 20 files and 30 browser cases. Browser selections reuse estimate-saves.spec.ts. They overlap. Regression scenarios include switching modes with unsent input, a locked reveal and Spanish New Year rollover.
- The full run through fd6cc1b passed 5,498 tests in 637 files. After Scale Shift, 1,239 focused tests passed in 129 files, with lint and production build green. The large chunk warning remains.
- Scale Shift passed 15 unit cases and 8 Chromium cases including conflicting tabs, v1, and v2 from English to Spanish. Tests evaluate each resource conversion in both languages and exercise every topic and difficulty. A one-off comparison of the original IDs, answers, rendered descriptions and 730 daily and 730 seeded draws before and after the pack matched SHA-256 `cbb0397658bdfef0658c70c0811709dc3fc12afeb91fddd02b31be1a56d8c0e4`.

## Chart recovery and revised party content

- Before 3a67459, five UI tests lost the saved edit on switching modes. The fixed chart and daily selection passed 166 tests in 17 files. The browser batch passed 56 cases across desktop and phone Chromium, including the five Spanish recovery cases, both difficulty changes and reload. The repository run started at the chart checkpoint and passed 5,507 tests in 639 files.
- Category Letters passed 42 tests. A one-off hash of 2,000 rounds across v1–4, 50 seeds, two languages and five rounds per table stayed `b8df4592dbe48264bb98509915231ada1ca8b47c2dc13a123f97eecaf57fa745`. See the [content log](GAME_CONTENT_EXPANSION.md) for the bot replay results. The 16-case Category Letters browser selection is also covered by the 36-case batch below.
- Through 428f411 the shared surveys and Category Letters passed 112 tests across seven files. The 36-case desktop and mobile Chromium batch passed both scoring versions, three Spanish Ñ tables, private sharing, rematches and both player handoffs. The 47-game selection including shared and platform cases passed 1,249 tests in 129 files. Production bundling, 420 guides, type checks, lint and nine roadmap tests passed.

### Quiz and landmark checks

These batches overlap. Counts are separate runs.

- The broad Chromium run on the production build through 428f411 passed 355 of 362 selected cases in 18 minutes with retries disabled. The seven skips are the mobile duplicates of desktop-only catalogue registration tests. This covered all 47 target game specs and 13 shared or platform specs. It predates the following quiz and landmark edits.
- #204–205 passed 76 tests after the ambiguous answer fix, 78 after saving drafts per language and quiz, 79 after map controls, and 80 after the seeded arithmetic decks. The corresponding production Chromium batches passed 12, 16, 18 and 22 cases. The emulated phone screenshot of Spanish map zoom and coordinates was visually checked. The [content log](GAME_CONTENT_EXPANSION.md#two-seeded-quiz-arcade-decks) records the arithmetic sweep.
- A full Vitest run started at the quiz checkpoint and passed 5,523 tests across 639 files. After the six initial landmark notes the 47-game selection passed 1,260 tests. The production Chromium run passed 42 cases covering both quizzes, Year Guess, Size Sense, comparison links and quiz saves.
- Two new desktop cases reproduced the missing planet draft after a second tab finished elements and the loss of the Africa quiz after a stale launch. After adding transactions, 83 tests in five files and 26 desktop and mobile checks passed. The final build also cancels a pending draft when starting any new attempt. Adapters without atomic updates and separate browser profiles have no cross-tab protection.
- A before-and-after comparison across days 0–729 found all 3,650 Size Sense target and reference pairs byte-identical. Kyiv appeared 17 times, Winged Victory nine times and Venus five times. None of those or the Paris replica appeared in the sample of days 730–1099 after the filter. Tests include the old Kyiv reference on day 299, a target on day 674, the pack transition and replacement draws when every eligible ID has been seen.
- Through f8ab553 the targeted selection passed 1,264 tests in 130 files. Lint and nine roadmap tests passed.

The rebuilt production application through f8ab553 passed 50/50 desktop and mobile cases covering the archive, comparison links, Size Sense, both quizzes and two-tab saves. A second full run started at 93b3883 passed 5,523 tests across 639 files. It began before the two-tab and pack 3 changes.

### Timed history practice and ratio feedback

Year Guess passed 31 tests, including a simulated 30-second background interval, an expired typed BCE answer, invalid year fallback to the marker, manual locks, all five rounds, replay, exit and preservation of an unfinished endless draft. Size Sense passed 34 tests including the asymmetric percentage examples and exact, near and directional labels.

The rebuilt timed practice, estimate drafts and pair comparisons passed 42 desktop and mobile checks. The final targeted suite through 32e04c1 passed 1,266 tests across 130 files. ESLint passed with zero warnings.

The last repository-wide Vitest run passed 5,529 tests in 640 files. It began with timed practice in place and the Size Sense feedback change landed during the run. The separate 1,266-test selection above ran after both changes. The test environment still emits jsdom canvas warnings.

On the final production build the 38-case Chromium run passed on desktop and emulated Pixel 7 with retries disabled. This covered Year Guess, Size Sense, both comparison modes and the platform tests including the AI worker. The build completed TypeScript, 420 guide pages and 265 launch targets. Vite warned about chunks over 600 kB and reported slow asset processing. No deployment was attempted.

## Eighth pass after 014d194

- Fact Match passed 40 unit tests including a 64-seed bilingual sweep and six production Chromium checks. The first browser assertion compared uppercase rendered text with source text. Comparing the same property on both sides fixed the test. A Spanish 380/400 result replayed the same prompts across reloads while preserving the daily.
- Aerial Eye passed 29 tests at the credit checkpoint and 31 after target selection. Eight desktop and emulated mobile checks exercised all 15 photos, touch and keyboard scoring, retry after a load error, and answer-free copy.
- Both new desktop same-board tests first reproduced lost progress in Word Groups and Theme Strands. After the fix, 89 unit tests in 13 files passed, including visibility changes, simulated storage failures and retry after conflict. The production board, picker and Aerial Eye batch passed 52 cases including both two-tab regressions on both profiles. This overlaps the eight photo checks and preceded the final guard against reopening a failed completion.

- Endless Craft passed 15 tests after expanding the book and 18 after adding goal routes. A mobile drag failed because the first row of ingredients fell below the viewport. The shorter mobile workspace passed that same drag. The first combined run passed 43 other tests. The refreshed run passed all 12 crafting and drawing checks on desktop and emulated mobile.
- The three doodle games passed 49 unit tests including all 3,776 generated telephone prompts and the bilingual alias checks. A TypeScript build caught an omitted fallback argument in the prompt test. With that corrected the build passed. JSDOM logs its missing canvas context in these suites. Chromium exercises the actual drawing pads.
- Mind Reader’s new regression reproduced a null question after a revised final answer and a rejection. The fix and object expansion passed 18 tests, then 19 with private browsing. The new list and four other games passed 16 Chromium checks. The fixed-answer simulation tests all 224 targets and keeps the overall average under 16 questions.
- Higher or Lower passed 23 tests including the density formula for every country and seven checkpoints from a pre-change Mix run. The combined Chromium run passed 80 cases on both profiles before pre-game copy and the final keyboard change. This includes the previously failing mobile drag and the final board recovery guards.
- The first repository-wide Vitest run passed 5,554 tests and failed one. The Price Check UI test expected only the standard question while the first entry on day 355 had a source note. The revised test fixes local noon on 22 December 2026 and checks all six exact prompts. The Price Check suite passed 55 tests.

- The full rerun passed 5,557 tests in 643 files. It overlapped the last focus edit. The later 47-game suite passed 1,294 tests in 133 files. Nine roadmap checks also passed. Production build generated 420 linked guides for 265 targets with a large chunk warning. Lint and formatting passed.
- A final 52-case Chromium batch with automatic retries off exercised both private invitations, score focus, density, full price and fact dailies and photo challenges. The keyboard test now checks the result takes focus and Tab reaches the copy control. The blocked-clipboard tests open the copied URL in a second tab and compare the sender’s first prompt to the recipient’s. No external sharing took place.
- After those runs the Size Sense tests passed 38 cases, including all four combinations of new source note and language. The original measurements remain in the replay data.

### Follow-up checks

- The two word games passed all four profile and midnight tests. The Guessing & Daily archive checks passed 16 tests with 64 openings across languages and layouts. Desktop used 22 December 2026 and mobile 2 January 2027. Both dates were selected on a simulated later date.
- Caption Battle passed 20 unit checks including mixed-length rematches. The library return and Caption Battle browser selection passed 10 tests. The separate family suite passed four cases for destinations and filtered favourites. The new library checks initially exposed lost keyboard focus on Back.
- All 58 Year Guess, comparison and daily pack tests passed after the clue additions. Two further checks initially showed the adjustment buttons ignoring typed years. The Year Guess selection passed 39 tests after the fix. All 26 browser cases passed across Year Guess and bilingual measurement reveals, including keyboard focus and the year before AD 1.
- The survey selection passed 74 tests in six files. Checks run every one of 6,020 raw spellings against both question languages and verify early calendars and v1–4 invitations. On the first browser pass 28 of 32 cases passed. All four immediate reload cases returned to the wrong game. The corrected build passed 12 of 12 save cases, including all four failures and four new cross-tab cases. The unit test separately simulates a failed replacement and a successful retry. These counts overlap.

### Interruptions, catalogue and performance

These runs overlap and used Chromium on desktop and an emulated phone. The full browser collection on the earlier build through ae0d5a1 passed 1,173 tests in 36.2 minutes. Seven catalogue batches then skipped the mobile profile by design. After 06e0d94 all 14 batches passed separately with desktop English and mobile Spanish, opening 265 routes on each layout.

- All three new desktop chart tests failed on interrupted drags before the fix. All six desktop and mobile cases passed after it. Another 12 passed for sliders and pointer ownership. Synthetic visibility changes and pagehide exercise the last sampled coordinate before pointer release.
- The numeric controls passed 79 tests across seven files and eight browser checks. These cover editing, unit conversion, handover and the cost of the next clue. A production run including surveys, estimation, charts, library and profile tests passed 216 of 216 cases in 11.2 minutes with retries disabled.
- Endless Craft passed 19 unit tests. The browser test started from 500 discoveries produced by legal recipes. It caught the Spanish sort control overflowing by 30 pixels. All six browser cases passed after wrapping the controls. Both languages accept names from either vocabulary. The reachability simulation covers all 539 items.
- The practice capture run passed 10 checks, including Spanish timeline spacing at 320 pixels. The guide suite passed eight. The guide build verifies the screenshots, localized metadata and 420 pages. See the [capture instructions](VIRAL_GROWTH_PLAN.md#bilingual-practice-previews).
- The AI Lab worker originally requested a second WDI module with a different URL. Both wrappers were just over 2 MB decoded. A production evaluation of ten games now uses the same hashed JSON path as the page. The 2,152,113-byte file matched the source snapshot. Five charts reused one load in the page. Simulating a 503 verified a manual retry and subsequent reuse. Cache policy determines actual network transfers across contexts. The stats selection passed 150 unit tests across 11 files and six browser cases.
- A later production batch passed all 86 cases in 3.6 minutes with retries off. It covered both catalogue profiles, AI Lab, retry, charts, Year Guess, Endless Craft, previews and interrupted charts.
- The full Vitest rerun passed 5,578 tests across 644 files in 395 seconds. The run overlapped the last practice layout, guide tooling and WDI changes. New Scale Shift checks subsequently passed with 22 of 22 tests, including all 35 model conversions, both languages and [six source records](FERMI_IMPLEMENTATION.md#measurement-and-model-checks). The 47-game selection then passed 1,322 tests across 135 files. Nine roadmap checks also passed. jsdom reports unavailable canvas contexts. Chromium covers the rendering checks.
- Both new Size Sense checks initially failed. After the [label review](GAME_CONTENT_EXPANSION.md#size-sense-names-across-both-languages), all 5,716 display labels per language were unique within their dimension under the tested normalization. The Size Sense and daily pack selection passed 50 cases. The final 47-game suite passed 1,324 tests across 135 files. The rebuilt app passed all 50 browser checks covering Size Sense, comparison deals, source notes, practice previews and the heading and accessible slider names for both Rainbow Bridges, Peugeot 106 and Citroën Saxo. No retries were enabled.
- Repository lint passed before the final label patch. Lint on the changed game and browser file also passed. Formatting, production TypeScript build and verification of all 420 guides passed. The large chunk warning remains. No release or posting was performed.

## Ninth pass after 630333b

Checks ran locally on 22 December 2026. Browser counts below refer to overlapping batches with retries disabled. The default configurations use desktop Chromium and Chromium emulating a Pixel 7. The emulation does not establish phone hardware support.

### Guessing and Daily saves

- Four new two-tab cases initially reproduced stale locks and lost progress in Year Guess and Size Sense. After the first save change, 114 tests in 14 files and 88 browser checks passed. The hook tests simulate quota failures, retry after a competing completion, and editing a parked run. A later test showed an adapter refresh could overwrite the baseline. The regression and the surrounding 121 tests passed after retaining the original baseline.
- Price Check and Aerial Eye passed 123 unit and integration checks in 16 files and 88 browser cases across the four games and save scenarios. The desktop and mobile cases reject stale locks and preserve combined totals from different runs.
- The 14-game unit selection passed 498 checks in 43 files at the chart checkpoint. Closest Call, One-Star Landmarks and shared daily utilities passed 91 in 14 files. A separate three-tab simulation confirms a chart draft moves with its own session. The 136-case production batch passed all cases in 7.6 minutes, including 24 new conflict checks on the other 12 games. Legacy adapters without an atomic update function remain single-tab. Sudden OS termination during an uncommitted write remains untested.

### Calendar and content checks

- The Year Guess milestone selection passed 86 checks and 22 browser cases. Changing a renamed event's hidden year initially affected the agent's estimate. Excluding the displayed event from its own comparison group fixed the regression. The follow-up passed 52 cases. Calendar tests passed 91 checks in 15 files. The archive, milestone and Year Guess production selection passed 28 cases.
- The Price Check launch selection passed 70 checks and 46 browser cases. Both vehicle sets support the original announcement year, model details, base price, delivery fee and an invitation with no answers. The [ledger](GAME_CONTENT_EXPANSION.md#price-check-vehicle-announcements) links all 12 manufacturer announcements.
- Price Check and Aerial Eye rotation checks passed 102 cases in eight files. The photo credit fixture explicitly uses a Verona round. Both rotations exercise 5,844 dates and compare the entire 2026 sequence against the previous algorithms. The snapshot diff covers only the three later fixture dates for each game. All 58 cases in the browser batch passed, including perfect scores in the first two new archives.
- Scale Shift passed 36 checks across five files. Both scenarios were played on a shared trio with an alternate model result, one matching measurement and one shape caveat. The score continues to use the original values. The combined browser batch for Scale Shift, word games, geography and the practice captures passed 68 cases.

### Geography and guide checks

- The geography and word-game selection passed 111 cases after the language corrections. The first three rotation tests exposed stale duplicate entries in chronological history. After selecting by most recent appearance, all 62 geography tests and 32 production checks passed. The latter include daily and practice separation, conflicting guesses, unfinished Country Shape bonus questions and the new capture fixtures.
- Rotated practice passed 65 geography checks and 12 browser cases. A v1 unsigned code reproduces the angle and bonus options. The tests verify every eligible target, the seven angles, an invitation that cannot overwrite a saved game, and no solution in copied text. The numeric code allows recipients to replay the same puzzle.
- Hot & Cold Globe passed 17 checks and four browser cases with keyboard rotation, zoom limits and reset. The direction and colour changes passed 67 geography cases. Both layouts initially reported the tile position without colours when drawing an SVG with only a viewBox. Rendering at an explicit size before sampling the open tile fixed the issue. Both focused browser checks passed on the revised bundle.
- All eight new guide PNGs were reviewed in desktop English and mobile Spanish. The build checked 420 guide pages, 16 localised practice images and 265 targets per language. Guide navigation, discovery and the family selector passed 22 browser cases.

### Archive play and focus recovery

- The first end-to-end attempt completed 31 of 32 archives for 2 January 2027. One mobile Gap Graph handle stayed empty. A repeat with individual focus assertions caught a handle losing focus between selecting it and pressing the arrow. All three new immediate focus checks failed in the affected games. Gap Graph, Number Line and Aerial Eye then passed 78 checks in seven files after removing deferred focus. On the fixed bundle all 18 archive checks passed across three repetitions and both layouts.
- The second unit run on daily saves added two failures for null histories and non-finite scores. After recovery checks on read and on transaction, all 39 cases in 11 shared files passed. Existing valid scores of zero count as completed days.
- The 86-case production batch passed 80 checks and had six mobile guide timeouts waiting 15 seconds for the game stage. All 16 guide checks passed with two workers and the same assertion limits. That 70-case repeat also passed all 32 full archives, 16 language checks and six equation checks. It ran against the earlier bundle. The focused rounds were repeated on the updated bundle as described above. TypeScript also caught a missing shared equation helper import during extraction.
- Both combined-filter tests initially found the wrong first game after opening Survey Trivia. They also found “1 games” and “1 juegos” in the live announcement. The library now ranks matches in the same order as the filtered cards, leaves nonmatches accessible and labels the play mode group separately.
- All 66 Year Guess checks passed, including 21 checks for disputed years. The new cases cover ten original seeds in both languages and the calendar exclusion ids. Dates before year one display bounds from older to newer. No score was changed.

### Final checks

- One full run overlapped the new failing Gap Graph focus assertion and recorded 5,629 passes with that one failure. After the focus fixes, the repository run with five workers passed 5,631 tests in total with a single further timeout in the World Conquest UI file. The file passed both tests separately in 21 seconds at the same time limit. The second run preceded the new disputed-year tests. The jsdom canvas warnings remain. Browser checks use Chromium’s canvas implementation.
- Across all 47 titles, shared utilities and platform checks, 1,390 tests in 145 files passed before the last saving signal and filter changes. Nine roadmap checks also passed.
- The next production run passed 77 of 78 browser checks including all archives. The mobile selector lost two settings. Its trace showed successive hash updates applying to the previous search instead of accumulating category and player choices. The fix reads the current URL on each action and covers two changes in one event loop. The Year Guess selection passed 23 of 24. Reloading a Spanish paper round while the transaction was still pending restored the prior state. The reveal now indicates when a transaction is running. The check reloads after that signal clears. Immediate termination before a write finishes can still lose it.
- After the last changes, Year Guess, the shared saves and platform passed 158 tests in 27 files, including a held write followed by a queued edit. Twenty focused browser checks passed across two repetitions on both Chromium layouts. The filter assertions, save indicator and reload checks ran with retries disabled.
- The [photo check](../tests/e2e/photo-assets.spec.ts) passed all four cases. Browser decoding and byte comparison covered 365 Aerial Eye entries and 277 Price Check entries on each layout. The build contained 640 separate JPEGs. Two Aerial Eye IDs refer to one image and Price Check Q122308636 was inlined. The check also detects mismatches between filenames and credit ids. It cannot establish licence validity or whether a particular crop is fair.
- All 56 final Chromium checks passed for the two-tab estimates, family and library navigation, Year Guess calendar and milestone cases. The opt-in Firefox and WebKit selection passed 46 cases without retries. Both engines completed the 16 archives, two photo inventories, three catalogue cases and two disputed dates. The Firefox run used desktop English and WebKit emulated the iPhone 13 with Spanish in the game and library tests. Neither engine result certifies native Safari.
- The last full Vitest run started before the Code Words fix and ran across 655 files. It passed 5,652 of 5,654 tests. The seeded Renju match hit its 60-second limit and all 11 rules checks passed separately with the same limit. Code Words described a hidden card as missing from its dictionary instead of explaining the board restriction. This depended on the random deal. Four deterministic tests then reproduced two feedback failures and two missing bot associations. All 32 Code Words and shared semantic checks passed after the fix, including the existing decision snapshots. The changed cases still need a clean combined full run before release.
- The final targeted run on the Code Words build passed 1,406 tests in 147 files. It covered all 47 titles, the shared game utilities, platform tests and the Renju rule file. This selection includes both earlier failures. The production build passed TypeScript and guide validation for 420 pages and 265 launch targets per language. The warning about chunks over 600 kB remains.
- All 26 production Chromium checks after the Code Words fix passed with retries disabled. This run covered the catalogue selector, Code Words, Year Guess and both photo inventories. Repository lint passed with zero warnings. The repository formatting check passed and subsequent edits were checked separately. No release, live analytics collection, public posts or deployment were attempted.

## Tenth pass after cb925e3

These runs overlap. Counts are per command. Do not add them together as unique tests. Browser profiles run locally against a built copy. The Pixel 7 and iPhone 13 profiles emulate mobile browsers.

### Content and compatibility

- Price Check passed 64 unit tests after adding the two camera rounds and 80 after the eight historical notes. Each deal was exercised in English and Spanish. The initial browser batches passed 8 camera and launch checks and 56 Price Check, archive and simultaneous-tab scenarios.
- Size Sense, Scale Shift and related measurements passed 84 unit tests in seven files and 60 Chromium checks. The [comparison fixture](../src/games/scale-shift/tests/measurements.test.ts) tests both models per record. These checks cover arithmetic and display. They cannot establish that the historical quantity was measured correctly.
- Word Groups passed 31 unit tests and 26 focused Chromium checks. Seven groups duplicated earlier solutions during drafting. They were replaced before commit. Theme Strands passed 28 unit tests after regeneration, then 29 with the regression for dictionary reuse. The combined word, picker and archive browser batch passed 58 checks.
- For both board games I loaded the engine and puzzle arrays from `git show cb925e3` in temporary modules against the same RNG. All 88 original Word Groups and 64 original Theme Strands records compared equal, including the letter grids and paths. Comparing daily IDs on each of days 0 through 1095 in both languages gave 4,384 matches. The new 2029 cycles were checked separately.
- Eight fresh-board and keyboard checks passed. The first run of the four new guide captures expected a lock control on the initial Order of Magnitude attempt and treated the Price Check input panel as a revealed answer. After targeting the actual submit button and solution fields, all eight captures passed. I reviewed those eight images. The combined guide, fresh-board and picker batch passed 58 Chromium checks.

### Party and cross-browser findings

- The human-only Caption Battle scenarios passed 25 unit and six browser checks. The ballot changes passed 27 unit and six browser checks. The longer bot rotation passed 28 unit checks including mixed-size draws across three cycles. A sole player still needs bots. Tests simulate the people taking turns.
- The initial Firefox and mobile WebKit sample passed 21 of 24. WebKit scrolling changed the viewport during two picker checks. Comparing both cells in one layout snapshot now verifies direction and focus without depending on scroll position. In the third case the Spanish Caption Battle table extended to 431 px on a 390 px viewport. I reproduced it at 320 px too. The fix allows the fieldset and name inputs to shrink and wraps the choices. All 24 picker and Caption Battle cases passed across desktop Chromium, mobile Chromium, Firefox and mobile WebKit after correction. The width check covers 320, 390 and 540 px.
- A separate 16-case batch passed the narrow lobby and timer checks in those four profiles. Each timer test reloads the setting, waits behind the handoff, hides the draft, advances the clock, resumes, then checks automatic or manual submission. The 75-second and 120-second turns expire. Untimed turns wait for manual submission.
- A broader Chromium batch passed 137 of 138. In the mobile camera test the trace showed the result list growing under the pointer. The control for the next set moved between frames. The fix puts actions above the itemised list and gives the names and amounts explicit font sizes. The camera test now checks all six rows and the position of the next action before advancing.
- After that fix, the complete Caption Battle and Price Check pair passed 50 Chromium checks, with no retries. The twelve-item camera sequence also passed three repeated runs each in Firefox and emulated mobile WebKit. Each run checked scores, package labels, links, input reset and the location of the next-set button.
- The [Pages prefix test](../tests/e2e/pages-prefix.spec.ts) passed in all four profiles. Its first harness tried to fetch the complete asset graph through a second client and hit local preview connection resets. The test now serves files from the exact `dist` inventory under `/Games/`, records missing and off-prefix requests and checks guide image decode, launch and a refreshed camera invitation. This is a local path test. A deployed Pages preview is still outstanding.

### Repository checks

The first full Vitest run passed 5,670 tests in 656 files, clearing the prior Code Words and Renju follow-ups. A later run overlapped the ballot edits and combined tests for the new ballot with the earlier engine. It failed two tests in Caption Battle. Both passed in a fresh process. The full rerun passed 5,694 tests in 659 files. After the final turn-clock and result layout edits the six affected game directories and shared daily and party code passed 293 tests in 32 files. Some jsdom tests still warn about unavailable canvas contexts.

Nine roadmap cases passed. Semantic checks found 332 English and 317 Spanish rank secrets, 2,988 and 2,853 hints, and 292 and 228 warmth secrets. ESLint passed and a focused rerun covered later game and browser edits. The production build checked 420 guide pages and 265 game targets per language. Vite still warns about chunks larger than 600 kB.

## Resuming a browser run

Keep the same build, tests, configuration and browser profiles throughout. Use Playwright's list reporter with retries disabled. The helper matches completed passes by profile, spec path, line, column and full title. It rejects stale or repeated passes and incomplete inventories. It cannot detect a change inside a test or game that leaves those identifiers unchanged. Start a fresh inventory after edits.

```sh
CI=1 node_modules/.bin/playwright test --list --reporter=list > /tmp/inventory.log
CI=1 node_modules/.bin/playwright test --retries=0 --reporter=list > /tmp/run.log 2>&1
# If interrupted, keep the first log and run the missing titles only.
node --import tsx tools/remaining-browser-tests.ts /tmp/inventory.log /tmp/run.log > /tmp/rest.txt &&
  test -s /tmp/rest.txt &&
  CI=1 node_modules/.bin/playwright test --test-list=/tmp/rest.txt --retries=0 --reporter=list > /tmp/rest.log 2>&1
node --import tsx tools/remaining-browser-tests.ts /tmp/inventory.log /tmp/run.log /tmp/rest.log
```

At the 97ad6d5 checkpoint the first 1,359 passes plus 133 resumed cases (31 files, 4.1 minutes) matched all 1,492 Chromium titles in 301 files exactly. This includes both prefix tests added after the initial launch. The helper reproduced the same missing list byte for byte. It reported zero pending after the second log.

## Eleventh pass after 97ad6d5

See [the exact count for the resumed checkpoint](#resuming-a-browser-run). Subsequent verification used overlapping subsets. Counts below describe individual runs and cannot be summed. The four Playwright profiles were Chromium desktop and emulated Android, Firefox desktop and mobile WebKit emulation.

- The original When & Where changes passed 21 unit tests and eight browser cases. World Tour brought the unit count to 22, including every leg of 50 seeded tours. A 48-case run passed across When & Where, Quiz Arcade and World Quiz. The replay check went through two full legs and reopened the second leg from the copied URL.
- Year Guess passed 67 unit tests and 44 browser cases for historical notes. Mind Reader passed 20 unit tests and 12 browser cases. The new object was identified from answers alone. The tests cover the original AI seed examples and every new object with the expanded configuration.
- All 128 archive cases passed across 16 games and two dates on four profiles. The regular day uses English on desktop and Spanish on mobile. Leap day switches those languages. Each test checks the final screen and absence of an unintended resume action for today.
- In the first map-related runs, WebKit and Firefox did not always select the requested character in Password Rules. Chromium could reload before an IndexedDB write or delete completed. Global Front also missed a map selection on WebKit. One intermediate rerun used the old Global Front CSS with a newer assertion. All eight Global Front cases passed together on the rebuilt game. A later 40-case batch passed for the atlas, draft handling, keyboard controls and Closest Call previews. The deletion test also simulates a slow write and failed delete. The map test returns a 503 once, then verifies a new request and retained input.
- The Size Sense, Scale Shift and Global Front selection passed 117 unit tests. Of 212 browser checks, 211 passed on the first run. The mobile WebKit Scale Shift test expected a download on a platform with native sharing. The revised test passed on all four profiles. It forces the download path, then simulates file sharing, decodes a 1080 × 1080 PNG and checks the text against the copied result. No native share was sent.
- Price Check passed 80 unit tests and 16 browser tests. The historical notes for deals 12 and 112 are available after locking. The disclosure opens by keyboard. None of the recorded scores changed.
- All 74 Chromium cases passed for guide disclosures, screenshots, links and the narrow timeline. I reviewed the twelve new captures in both layouts. The build checked 420 guide pages, 36 screenshot references and 265 launch targets per language.
- The first keyboard sweep passed 23 of 24 cases. A Firefox route change could still point to the earlier game when the test pressed Enter. Waiting for the numbered heading and adding a check of the share panel gave 40 passing cases across the four profiles including the game-specific retests. Each of the 47 routes now checks focus on entry to the rules, dialog sizing, keyboard dismissal and focus return from both panels. All 24 family and Pages-prefix checks passed, including loading a lazy topology file under `/Games/`.
- An initial Vitest run saw two failures in When & Where because the new tests loaded with the previous version of the game while development was in progress. A clean rerun with stable sources passed 5,708 tests in 660 files in 384.61 seconds before the last Theme Strands changes. The jsdom canvas warnings do not indicate that a drawing was rendered. Rendering is checked in browser runs. The production build still warns about some chunks larger than 600 kB.

- Theme Strands passed 30 focused unit tests and 42 Chromium cases, plus 20 full-board checks on Firefox and mobile WebKit. All ten new boards in each language were solved through keyboard controls on desktop and taps on the mobile profiles. The 32 Word Groups cases covered the 24 new boards in four profiles. The tests submit the published groups out of order and verify each explanation is attached to its own solved group. These are interaction checks with known answers.
- The production build, TypeScript, ESLint and nine roadmap tests passed. The first format check flagged the When & Where README. The last browser inventory contains 1,626 tests in 304 files.

### Full regression at 5a57211

On 22 December 2026 the full two-worker Vitest run passed 5,709 tests in 660 files in 890.51 seconds. Formatting passed after correcting the README. With four Chromium workers, no automatic retries and a stable build, 1,618 of 1,626 tests passed in 1.2 hours. Seven desktop guides timed out waiting for the game stage. One mobile Aerial Eye test waited for a photograph before accepting a tap. Their traces showed outstanding requests as other local checks were running. One worker reran exactly those eight cases in 22.2 seconds with unchanged assertions and time limits. The [inventory check](#resuming-a-browser-run) matched 1,626 distinct passes and zero pending. The initial run had eight failures.

### Catalogue and photo follow-up

- In the build at 5a57211 the root HTML listed 293 module preloads, including 264 separate ruleset modules. After 8e9672d there are 30 preloads. Including the entry script, the initial 294 JS files totalled 1,477,181 bytes and the new 31 files total 1,051,214. Applying Node gzipSync to each file separately gave 396,923 bytes at 5a57211 and 292,864 bytes at f21305c. These are local build measurements. They exclude CSS, later imports, images and network overhead. All 265 external card SVGs matched the source files byte for byte. Initial source maps contain the game registry, manifests, ruleset metadata, card URLs and shared daily UI. Individual game engines remain lazy. The largest reported module was the 556.77 kB catalogue. The 600 kB warning threshold is unchanged.
- During the isolated preview check, mobile WebKit aborted image decoding while the lazy guide image changed source. Waiting for the actual load before decoding and checking the URL passed six repeated Firefox and WebKit checks. After grouping metadata, the Pages prefix, 18 guide previews and family tests passed 48/48 in Firefox and emulated mobile WebKit.
- The Commons metadata checker matched all 365 Aerial Eye and 277 Price Check entries, with no attribution added. It does not determine rights in the subject of a photograph. The River Dee browser fixture failed on the old 1× crop. After f21305c all 27 Aerial Eye unit tests and ten Firefox and mobile WebKit checks of Aerial Eye and the Pages prefix passed. The desktop reveal screenshot showed both edges of the panorama.

### Final production regression at f21305c

A new two-worker Playwright run passed all 1,626 tests in 304 files in 38.9 minutes. Chromium desktop and emulated Pixel 7 each passed 813. There were no skips, failures or retries. Comparing the complete log against the main checkout inventory using the [reconciliation tool](../tools/remaining-browser-tests.ts) gave zero pending. This run used the optimized build in an isolated copy while the earlier run was still using the previous assets. All 5,587 tracked source, configuration, public, tool and test files compared in the two trees were identical. Both builds had the same 6,392 output paths. All 5,407 files other than source maps were byte-identical. Differences in 985 source maps were confined to sources, source content or names. The runs used different concurrency, so their durations do not measure a user-visible speedup.

To reproduce, build once with `npm run build` and run `CI=1 E2E_PORT=4259 node_modules/.bin/playwright test --workers=2 --timeout=120000 --retries=0 --reporter=list`. The final `npm test -- --maxWorkers=2 --testTimeout=180000` run passed 5,709 tests across 660 files in 629.80 seconds. jsdom reports missing canvas implementations. Browser rendering is checked separately. TypeScript, repository lint, formatting, nine roadmap tests and verification of 420 guide pages with 265 launch targets per language passed.

## Twelfth pass after 6a40788

### Focused checks

Runs overlap. Chromium covers desktop and an emulated Pixel 7. The second pair uses desktop Firefox and an emulated iPhone 13 in WebKit. Each cell records the last passing run for that change.

| Area                                                     |      Vitest | Chromium | Firefox and WebKit |
| -------------------------------------------------------- | ----------: | -------: | -----------------: |
| Archive invitations and links                            |          43 |       20 |  See dialog checks |
| Dialog titles, focus, survey saves and archives          |         116 |       18 |                 18 |
| Outgoing text and opt-in score                           |          75 |       16 |                 16 |
| Stroke cancellation, ownership and undo                  |          50 |       10 |                 10 |
| Timed and untimed themed drawings                        |          19 |        6 |                  6 |
| Shared-device fuse and turn cover                        |          28 |        6 |                  6 |
| Spanish words and prompts                                |          31 |        8 |                  8 |
| Panel pauses, keyboard access and recovery               |         305 |       46 |                 46 |
| Blocky Arena movement and scoreboard                     |          18 |        8 |                  8 |
| Landmark notes and both model banks                      |          96 |       20 |                 20 |
| Order of Magnitude and Scale Shift comparisons           |          83 |       28 |                 28 |
| Syllable Bomb invitation and arcade links                |          31 |       12 |                 12 |
| Four new guides, capture flow and Price Check regression | Build check |       20 |                 20 |

- The archive test selects 31 December 2028 with the device clock fixed to 3 January 2029. It checks all 21 URLs, changes the date after clipboard refusal and launches the first question of each of the 16 estimation games. The copied URL contains only the date, pack and, where needed, vocabulary language.
- Two dialogs originally shared a title ID. Both affected Spanish screens reproduced the problem. The test doubles now implement close, and both Escape and unmount restore focus. For share fields the final Firefox check reads the accessible textbox and its read-only attribute after an earlier property query crashed the page. A separate copy test compares the actual clipboard argument with the preview, switches the score off and reopens the panel.
- Four panel regressions reproduced before the change. The first mobile WebKit retest still lost focus after hiding the sketch. Restoring the opener and deferring resume focus while covered corrected it. In Blocky Arena plain Tab on mobile WebKit moved focus out of the page and paused the game. Option+Tab traverses the buttons there. Elsewhere the test uses Tab. Pointer lock is disabled for this particular check.
- Drawing tests compare real canvas output and exercise cancellation, lost capture, undo, six prompts and untimed practice. The local word game checks an eight-seat table on a 320 px viewport and the opening prompt and seat across two pages with different interface languages. The Spanish prompt check uses the bundled frequency list. It measures available keys, not word quality.
- The bilingual Size Sense cases use deals 268, 927, 1073, 3405 and 8502. Order of Magnitude uses 375, 1181 and 2102 for a numerical discrepancy, a shape-only note and a matching height. Locking reveals the source. Advancing removes it. Both Scale Shift packs still use the original answer for scoring.
- The eight new example PNGs were reviewed in desktop English and mobile Spanish. The duck outline is an actual pointer stroke on the game canvas. No player profile, private sketch or completed result is included. The build compares linked images byte for byte with the reviewed files.

### Mobile regressions and fixes

The first production build passed 1,724 Chromium cases in 306 files, 862 per layout in 27 minutes. The first 47-game cross-browser run passed all 323 desktop Firefox cases and 318 of 323 mobile WebKit cases. All five failures reproduced on a single worker. Two required CSS corrections and three exposed test assumptions.

| Screen          | Evidence on emulated iPhone 13                                                                               | Correction                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Closest Call    | The Spanish resume label reached x=429 on a 390 px viewport.                                                 | Let the flex item shrink and wrap, including the hint. Check the label’s own scroll width at 320 px as well as the page.       |
| Word Rank       | After resuming an indirect hint, the last counter reached x=442.                                             | Allow the header to occupy multiple lines. Check the counter and overflow again at 320 px.                                     |
| Endless Craft   | The Earth item started at y=817 in a 664 px viewport.                                                        | Scroll the source into view before measuring the source and destination for the drag.                                          |
| Number Line     | Selecting the first target moved the line from y=449 to y=98. A click at the previous coordinate hit a card. | Measure after selecting each target and place each guess relative to the line. Preserve the pin drag and five complete rounds. |
| Higher or Lower | Plain Tab left the focused result without reaching the next button on mobile WebKit.                         | Use Option+Tab in WebKit. Continue to require focus on Copy challenge.                                                         |

After the changes the three interaction checks passed on all four profiles, as did both compact layout checks. The related Vitest selection passed 131 tests in 13 files. The browser inventories below use a fresh build so these individual reruns do not inflate the totals.

### Production regression at e620401

- The full Vitest run passed 5,727 tests in 664 files with two workers in 693 seconds. The subsequent changes were limited to styles, Playwright cases and documentation. The affected unit selection then passed all 131 tests. jsdom reports an unavailable canvas context on some mounts. The browser cases exercise the real drawing surface.
- TypeScript, lint with zero warnings, nine roadmap tests and the production build passed. The guide checker found 420 pages in two languages, with all 265 launch targets and 44 linked practice images.
- The rebuilt Chromium suite passed **1,724 of 1,724** cases in 306 files in 27.7 minutes. Desktop and Pixel 7 emulation passed 862 each.
- The rebuilt cross-browser suite covered all **47 target game specs** plus 11 shared specs, for **646 of 646** cases in 58 files in 14.7 minutes. Firefox and iPhone 13 WebKit emulation passed 323 each. This selection omits the rest of the platform games.
- Each final run used zero retries. The inventory comparison counted 2,370 passes across the four profiles with no skipped, repeated or missing results. Earlier reproductions and focused runs are excluded.

Run in zsh at the repository root with the installed browser engines. Use a fresh directory for each build.

```zsh
npm run typecheck && npm run lint && npm run format:check && npm run validate:roadmap
npm test -- --maxWorkers=2 --testTimeout=180000
npm run build
logs=$(mktemp -d)
ids=($(node --import tsx --input-type=module -e "import {ROADMAP} from './src/data/roadmap.ts'; console.log(ROADMAP.filter(g=>(g.number>=201&&g.number<=246)||g.number===265).map(g=>g.id).join(' '))"))
CI=1 E2E_CROSS_BROWSER=0 node_modules/.bin/playwright test --list --reporter=list > "$logs/chromium.list"
CI=1 E2E_CROSS_BROWSER=1 node_modules/.bin/playwright test tests/e2e/games/${^ids}.spec.ts tests/e2e/{game-rules-access,archive-invite,game-panels,discovery,measurement-notes,survey-saves,arena-invite,archive,daily-rounds,guide-previews,practice-previews}.spec.ts --list --reporter=list > "$logs/cross.list"
CI=1 E2E_CROSS_BROWSER=0 E2E_PORT=4264 node_modules/.bin/playwright test --workers=3 --timeout=120000 --retries=0 --output="$logs/chromium" --reporter=list > "$logs/chromium.log" 2>&1
CI=1 E2E_CROSS_BROWSER=1 E2E_PORT=4267 node_modules/.bin/playwright test --test-list="$logs/cross.list" --workers=2 --timeout=120000 --retries=0 --output="$logs/cross" --reporter=list > "$logs/cross.log" 2>&1
for profile in chromium cross
do
  node --import tsx tools/remaining-browser-tests.ts "$logs/$profile.list" "$logs/$profile.log" > "$logs/$profile.pending"
  test ! -s "$logs/$profile.pending" || cat "$logs/$profile.pending"
done
```

## Open verification work

Exhaustive accessibility and localisation coverage, long-session memory and render budgets, physical devices, VoiceOver, Safari, the full suite on Firefox and WebKit, native OS share delivery, concurrent edits beyond the tested cases and deployed Pages behaviour remain unverified. Local counters were tested with synthetic actions. They provide no public traffic or conversion figures.
