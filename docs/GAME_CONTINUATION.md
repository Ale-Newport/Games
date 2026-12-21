# ASTRA 6.3 continuation through the sixth pass

This is an implementation checkpoint on main. Nothing was pushed, deployed, submitted to directories or posted. Keep the existing app and IDs. Start with the [matrix](GAME_IMPROVEMENT_PROGRESS.md), [baseline](GAME_QUALITY_AUDIT.md), [content ledger](GAME_CONTENT_EXPANSION.md), [tests](GAME_TEST_RESULTS.md) and [distribution plan](VIRAL_GROWTH_PLAN.md).

## Milestones and files

| Commit  | Scope                                                                                                               |
| ------- | ------------------------------------------------------------------------------------------------------------------- |
| 713f99a | Source inventory, progress and initial continuation documents                                                       |
| af097f1 | Theme Strands action enumeration and path comparison tests                                                          |
| 0a6a655 | src/data/families.ts, HomePage, LibraryPage, GameCard, selector navigation and platform tests                       |
| 73ae840 | Forecast chart input handling and comparison table for two games                                                    |
| 05f761c | src/games/scale-shift, registries, roadmap, bilingual calculator and results, shared cards, browser smoke and media |
| 27bb968 | Word Groups boards, rotation, invitations and tests                                                                 |
| 0c628c4 | src/games/shared/survey rotation and shared party runs                                                              |
| 3613305 | Content ledger and platform checksum guard                                                                          |
| 9d21b51 | tools/game-guides.ts, tools/check-guides.mjs, build command and noscript links                                      |
| 48b8781 | GamePage, ProfilePage, share controls, local activity, router, 22 copy actions and tests                            |
| 05adced | Category Letters versioned deals, anonymous invitations, draft fixes and remount on changed launch options          |
| 5453064 | Quiz Arcade and World Quiz practice, challenges and menu fix                                                        |
| d8a18ab | Rebuilt guide navigation test, graph and survey capture paths and docs/media/discovery                              |

## Second pass after 7a2f142

Each of the remaining 37 titles now has a game-specific or shared gameplay change. Review the [matrix](GAME_IMPROVEMENT_PROGRESS.md) for individual status. All commits are local. The ledger covers the current generator limits and data compatibility.

| Commit  | Scope                                                                                         |
| ------- | --------------------------------------------------------------------------------------------- |
| b0db534 | Input conversion, risk and clue feedback in numeric estimators                                |
| e480cf9 | Filter ambiguous labels and improve fresh fact selection                                      |
| 80c7fd7 | Alternate landmark reviews, anti-leak tests and regional replay                               |
| 5da0c56 | Dated challenge service, GamePage, copy helper and all 16 original estimation menus           |
| 1967334 | Finite histories, scatter axes, line chart keys, country and family selection                 |
| 2b770bf | Pointer capture, price parsing, equation feedback and tests                                   |
| d20f22f | Word and geography archives, localized invitations, records and streaks                       |
| 1a04d2c | Five party games, private turns, anonymous copies and album rematches                         |
| 8464c03 | Shared arcade, Blocky Arena and Painted Night Ride settings links and focus handling          |
| e53bd31 | Higher or Lower, Doodle Recognizer and When & Where score challenges and timers               |
| dc970c1 | Password Rules draft consent and cleanup                                                      |
| 9793792 | Endless Craft board undo and Mind Reader history correction                                   |
| c81a9b9 | Idle Bakery maximum purchase and boundary checks                                              |
| 8d01966 | Matrix, content ledger, continuation and sharing notes                                        |
| 3209311 | Caption Battle illustrations, six choices per scene, bilingual alt text and caption wrapping  |
| c8de121 | Recurring Price Check descriptions, distinct prompt and licence checks                        |
| 3f1dd7c | Host-paced results and a complete Spanish party test                                          |
| b1b90c1 | Password Rules save and erase browser test                                                    |
| b3e1275 | Remaining Price Check descriptions and translation coverage tests                             |
| e5fb800 | Higher or Lower phone divider and flag bounds test                                            |
| 5f516c9 | Spanish archival price, currency, difference and licence regression                           |
| 2271a0e | Live midnight rollover, pinned save scope, date-specific hints and browser and service checks |

For every changed path, run `git diff --name-status ab2210f HEAD`. For only the 37-game continuation, use `git diff --name-status 7a2f142 HEAD`. Review the latest checkpoint with `git log --oneline ab2210f..HEAD`.

## Third pass after 4a13e9f

Start the next session with the priorities below. The [ledger](GAME_CONTENT_EXPANSION.md) has counts and generator instructions. Use `git diff --name-status 4a13e9f HEAD` for the latest paths. These commits are local.

| Commit  | Scope                                                                                           |
| ------- | ----------------------------------------------------------------------------------------------- |
| d4f16bd | Shared daily manifest and guard in src/games/shared/daily, dated links and platform fixtures    |
| 2ee6934 | One-Star Landmarks alternate reviews, two-language rollover and resume fixtures                 |
| db33a8b | Fact Match solvable family selection and spacing                                                |
| 2885b1c | Gap Graph alternation in long runs and unseen bar years                                         |
| 0739974 | Plot the Point additional pairs, archived pool and fresh targets                                |
| 15c3c14 | Equation Guess Seven, generator, candidate counts and Spanish keypad                            |
| b6c4112 | Unfinished Graph Forecast and Trend Draw input restored on reload                               |
| 4fd72c0 | Year controls, observation tables and keyboard editing for both charts                          |
| 6484e65 | Shared quiz practice limited to missed targets without strikes                                  |
| 1bb1938 | Visible-time quiz timer and hidden-tab pause for computer play                                  |
| ccc488f | Quiz Arcade six additional bilingual quizzes                                                    |
| 464c9ea | World Quiz nine regional quizzes using existing world data                                      |
| 9c52096 | Shared survey invitation and rematch save isolation, larger totals                              |
| 33682d9 | Ten new survey sheets, versioned invitations and legacy deals                                   |
| f9e85fe | Theme Strands 28 more boards and calendar compatibility                                         |
| 8b94d54 | Survey resume assertion uses rendered text consistently                                         |
| 94a2822 | Theme Strands board links, language selection and isolated practice                             |
| e97730c | Word Groups shared board and follow-up play protect unfinished runs                             |
| 261c391 | Desktop and mobile rejection of a mismatched calendar version and a future date                 |
| 4fd933d | Stop the arcade loop on hidden tabs and reuse the drawing context                               |
| c10df7f | Keep the steering finger in control and discard cancelled touches in Cell Arena and Snake Arena |
| 512dfbb | Year Guess clues in context.ts, agent index, repeated-title guard and Spanish archive checks    |

The new material is available from the relevant menus or in endless runs. I chose 1 January 2027 for the expanded daily rotations of One-Star Landmarks, Plot the Point, Theme Strands and the survey games, and for featured quiz eligibility. Avoid changing these boundaries after release. Earlier untagged calendar links resolve by date. This is separate from survey and board links. Year Guess text corrections also appear in past rounds.

## Fourth pass after 4398dce

The changes below are local on main. Use `git diff --stat 4398dce..98f3ae0` for the implementation files. See the [content ledger](GAME_CONTENT_EXPANSION.md) for source comparisons and versioning, and the [test log](GAME_TEST_RESULTS.md) for scope and commands.

| Commit  | Scope                                                                                                  |
| ------- | ------------------------------------------------------------------------------------------------------ |
| 77c19f9 | Plot the Point saves unfinished positions and the selected country                                     |
| fe5e459 | Plot the Point disambiguates overlapping markers and compares X and Y values in English and Spanish    |
| 20e391b | tests/platform/daily-packs.test.ts plays and restores 16 estimation games across the 2026–27 boundary  |
| ddc7be4 | Shared PhotoCredit, importers, Commons checker, creator and attribution updates for 642 entries        |
| fbdabab | Price Check retains retail cents and uses the last visible adjustment                                  |
| 09c9bbb | Price Check launch.ts, 24 configurations, four practice sets, source links and challenge sharing       |
| 77bae62 | Price Check flags unsupported links and distinguishes two historical records from launch announcements |
| 3877a55 | Both survey games protect active saves and retain the original party roster                            |
| b786384 | Survey clocks pause on hidden tabs and delayed AI actions expire on exit                               |
| cda6a56 | Aerial Eye prefers distinct source photos before using a second target from one view                   |
| c70689a | Platform queues achievement notices and uses the phone header for the current one                      |
| b302353 | Code Words reuses similarity values on one board and checks both languages against earlier decisions   |
| 807bd67 | tests/platform/category-deals.test.ts pins five-round v1 and unversioned save continuations            |
| 98f3ae0 | Category Letters v2 adds ten bilingual topics and accepts matching alternatives for bots               |

## Fifth pass after 016a0e5

| Commit           | Scope and files                                                                                                                                                                   |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3a1dd4c          | Price Check historical console territory notes, archived scores, bilingual prompts and sources in `src/games/price-check/`                                                        |
| 562ca22          | Price Check portable collection `p1`, two seeded sets of six in `launch.ts`, separate sharing and progress in the UI                                                              |
| bb48299          | Seven dates for each of the 16 estimation games in `tests/platform/daily-packs.test.ts` and its fixtures                                                                          |
| 5f52f2f          | Five chart AI adapters now share `loadStats()` with the game UI. `tests/e2e/stats-loading.spec.ts` checks the network requests                                                    |
| a8a23e3          | Private handovers, paused clocks and draft recovery in `category-letters/CategoryGame.tsx`                                                                                        |
| 964bdfb          | Optional preview and answer checkpoints in `shared/survey/SurveyGame.tsx` for both survey games                                                                                   |
| 55a2b82, 6dc43b6 | 20 new Word Groups boards, reveal explanations and 2027 order in `word-groups/puzzles.ts`, engine, UI and adapter. Replaced an alternate spelling in the Spanish sports group     |
| 733a971, 213d13d | Independent drafts across languages and local calendar rollover for Word Groups and Theme Strands via `shared/daily/useBoardSaves.ts` and `useLocalDay.ts`. Updated `Archive.tsx` |
| 1bd3d5b, 480b92a | Native keyboard buttons, arrow focus, hidden Watch pause and pending trace cancellation in both puzzles and `src/core/game-engine/usePageVisible.ts`                              |
| e75840a, 1d5df4e | 260 Spanish hint words, rules 1.1.0, word list retry in `theme-strands/dictionary.ts`, `rules-meta.ts` and `StrandsGame.tsx`                                                      |
| 71245c4          | Eight cached secret tables per vocabulary in Word Rank and Word Warmth using `shared/semantic/secretCache.ts`                                                                     |
| 448125d          | Preserve decomposed Ñ in semantic guesses, Category Letters and Theme Strands. Test every Spanish vocabulary row and pasted guesses in both semantic games                        |
| a7f7aa1          | `tools/check-semantic-games.ts` checks all 1,169 game and language secret entries, with optional private review output                                                            |

Game paths in this table are under `src/games/`. For a full path list including the tests, run `git diff --name-only 016a0e5 a7f7aa1`.

## Sixth pass after 93025da

| Commit           | Scope                                                                                                         |
| ---------------- | ------------------------------------------------------------------------------------------------------------- |
| 7b89c1b          | Price Check distinguishes three more Wikidata records from advertised offers.                                 |
| 8d24b70, 25c816d | Twelve accessory configurations in two sets, with six distinct source links.                                  |
| f3c2bfe          | Category Letters protects unfinished tables on start, settings changes and rematches.                         |
| 2461e8c          | Whole-alphabet v3 deals with 83 topics and support for 12 prompts on all 53 language and letter combinations. |
| e09bb81, 8830dab | Optional post-round examples, open individual ballots and recovery on larger tables.                          |
| a129f6a          | Price Check keeps separate daily and endless drafts, sliders and locked prices.                               |
| c598ed4          | One-Star Landmarks adds 20 bilingual practice reviews in four shareable trips.                                |
| aeb8806, 3797586 | Shared run selection and independent daily and regional saves in One-Star Landmarks.                          |
| e234ed7          | Two additional manufacturer comparisons and an explicit flag for records with mismatched dates.               |
| 16add42          | Price Check retains the illustration until the photo loads and recovers from damaged JPEGs.                   |

Implementation and tests are under [Price Check](../src/games/price-check), [Category Letters](../src/games/category-letters), [One-Star Landmarks](../src/games/one-star-landmarks), [shared daily saves](../src/games/shared/daily/runs.ts) and the [matching browser specs](../tests/e2e/games). Use `git diff --name-only 93025da HEAD` for the file list. Source links are in the [content ledger](GAME_CONTENT_EXPANSION.md#sixth-pass-after-93025da). Local commits only.

Price Check and One-Star Landmarks use the existing schema 1 session field and optional paused runs. The menu exposes today’s and yesterday’s daily, plus one endless run per settings combination. Starting the same combination resumes it. A new combination leaves other saves intact. Practice remains separate. These slots do not synchronize concurrent tabs or devices. In Category Letters the local group sees each vote. Ties among votes cast keep the initial ruling.

## Test and release state

At 7a2f142 the local build, lint, type checks, 1,043 targeted tests and all 420 guide pages passed. The broad desktop and phone run passed 179 cases with seven intentional skips. On the rebuilt application a cold guide launch timed out once. Both layouts passed after waiting for the actual game content. No remaining failure was observed in the focused rechecks. See [test details and remaining coverage](GAME_TEST_RESULTS.md). The second pass below supersedes that local verification checkpoint. No public deployment has been performed.

The second pass target selection passed 1,075 tests in 116 files. The pass through 2271a0e covered the 37 outstanding games with Vitest and desktop and phone Chromium. TypeScript, lint, production build, guide verification and roadmap checks passed. The full Vitest run had one timeout out of 5,335 cases. The isolated Iron Fields engine rerun passed all 24 tests. The final desktop catalogue and platform pass covered all 265 routes in 14 successful checks. The final focused browser run passed all 14 cases including the midnight change and the Spanish archived price fixture. The two desktop 3D spectator checks passed separately after timing out under load. See [the verification log](GAME_TEST_RESULTS.md) for scope and reruns.

The third pass through 512dfbb passed 1,117 targeted tests across 117 files. The production build, all 420 guide pages, 265 launch targets, lint, formatting and nine roadmap checks passed. The focused run passed 78 desktop and mobile Chromium cases before the final Year Guess and arcade changes. Another 22 cases passed for those five games on the rebuilt app. The WDI import and bundle size warnings remain. See [the latest verification notes](GAME_TEST_RESULTS.md#third-pass-after-4a13e9f) for the browser batches. The repository-wide Vitest and Playwright collections were not rerun this pass.

The fourth pass through 98f3ae0 passed 1,151 tests across 122 files. Three overlapping Chromium runs passed 26/26, 34/34 and 4/4 on desktop and an emulated Pixel 7. The final build, lint, formatting, type checks, roadmap and guide verification passed. The first 47-game suite run exceeded a 60-second Code Words test budget. The optimized bot passed with that budget unchanged. See [fourth-pass checks](GAME_TEST_RESULTS.md#fourth-pass-after-4398dce) for the later runs. Nothing has been published.

The fifth pass through a7f7aa1 passed 1,180 targeted tests in 123 files. A repository-wide Vitest run passed 5,441 cases before the final semantic changes. The overlapping production Chromium batches passed 14, 28, 30, 42 and 32 cases respectively. The latest build checked 420 guide pages and 265 launch targets. All 14 desktop catalogue and platform checks passed. Lint, formatting, type checks and nine roadmap tests passed. See [fifth-pass results](GAME_TEST_RESULTS.md#fifth-pass-after-016a0e5) for verification scope, outstanding checks and limitations. All commits are local.

In the sixth pass, a repository-wide Vitest run passed 5,465 tests in 634 files. It began before the last two hardware notes and the photo fallback. At 16add42 the final targeted suite passed 1,205 tests in 124 files and all 22 Price Check browser cases passed. The focused production runs through 3797586 passed all 46 desktop and mobile cases plus 14 desktop catalogue and platform checks. Lint, formatting, roadmap validation and the production build passed. See the [verification log](GAME_TEST_RESULTS.md#sixth-pass-after-93025da) for overlapping reruns and scope. The large-chunk warning remains. No public release was attempted.

## Remaining games and next steps

The first implementation pass now covers all 46 originals and the new game. No original title has finished the entire quality brief. The matrix and audit identify individual research, content, design and verification gaps. Continue in this order.

1. In #231–246 continue source and language review. Calendar fixtures now play all 16 across seven dates. Expand rendered bilingual checks before refreshing datasets. Continue historical Price Check territory and model checks beyond the nine documented exceptions. Keep old deals stable. The launch set has its own sources and prices. Inspect photo rights and crops individually after the metadata pass. Review dense Plot the Point labels with players, calibrate chart scoring, check year controls using VoiceOver and verify touch editing on physical devices.
2. In #201–205 review survey aliases and estimated bands with players. Check the survey save prompt with assistive technology and verify mid-turn recovery after OS suspension. Preserve the Category Letters pools of 57, 67 and 83 topics for v1–3. Test rare-letter duplicates and open voting with real players across device tab switches. Check map selection, accuracy and language alternatives in the expanded quizzes.
3. In #206–212 review the exported hint pairs and the new wordplay boards with players, expand authored vocabulary, and verify two profiles, a mismatched device language, unfinished dailies and multiple tabs across midnight. Menus refresh at midnight and on visibility changes. Dated launches retain their original save scope. In #213–230 exercise all-human party rounds, bot fairness, copied summaries, real mobile tab switches, held controls, touch aim on devices and reloads. Profile both 3D games on physical phones. Expand prompts and classifiers after provenance review. There is no live matchmaking or synchronized play.
4. For #265 review a sample of each source and broaden the 18 models. Freeze v1 identifiers, daily deals and wording before refreshing. Test two tabs, midnight transitions, keyboard readers and actual OS sharing. Daily locks depend on a single local profile and tab. Archive dates from 2026-12-01 were generated retrospectively. See [implementation](FERMI_IMPLEMENTATION.md).
5. Recheck all 33 groups with player feedback. Cover more filter combinations, saved favourites, focus and browser back. Review [catalogue decisions](GAME_VARIANT_CONSOLIDATION.md). Extend guide content, per-game preview images and discovery ranking. Follow the [growth plan](VIRAL_GROWTH_PLAN.md) for unmeasured events and launch preparation.
6. Re-run the full suites in CI before release. WDI now loads once across the five chart games in the measured browser flow. Measure the separate AI worker and other large chunks. Run accessibility and device checks and verify a real Pages preview after deployment authorization.

### First checks for the next pass

- Start in Guessing & Daily. Inspect switching between active daily and endless sessions in `src/games/year-guess` and `src/games/size-sense`. Write a failing test that switches after entering an estimate, returns after midnight, then finishes a different run. Reuse `shared/daily/runs.ts` where session types fit. Preserve calendar seeds, archived practice isolation, old schema validation and score counts. Test the same cases across two profiles and a clock rollback.
- Continue Price Check research with Sega Astro City Mini V (Q114713194) and Super Nintendo (Q183259). Match territory, offer, date and package before changing any wording. The NES (Q172742) and Evercade VS (Q106764042) entries do not identify their bundles. Keep historical scores and the three launch deck orders stable. Inspect the new landmark clues for difficulty and translation with players before adding another version.
- On #203 use `?table=v3-31-es-12-120-1-1-0-normal-0-1` for Ñ. Measure unavoidable collisions against strong bots on scarce letters. Try three or four people, disagreements and screen-reader access to ballots. On #201–202 test hard-kill recovery and assistive announcements on devices. The latest asynchronous write can still be pending at termination.
- Run `node --import tsx tools/check-semantic-games.ts --review > /tmp/astra-review.jsonl` for #206–207. Review early hints, compounds and different meanings separately. Keep the output private because it contains solutions. For #208 and #210 verify picker focus, concurrent tabs and the new save list on two profiles. Try the wordplay boards with native speakers. Review the Spanish hint pool on partially solved grids.
- Continue the outstanding party, arcade, Scale Shift and discovery items above. The matrix remains IN PROGRESS across the broader brief. No source refresh, public posting or deployment is pending in the working tree.

## Reproduction from the repository root

Use the project's supported Node and installed dependencies. On a clean checkout run npm ci and install the Playwright Chromium browser. These commands use zsh.

```sh
git status --short
npm run lint
npm run format:check
npm run typecheck
npm run validate:roadmap
node --import tsx tools/check-semantic-games.ts
npm run build
ids=($(node --import tsx --input-type=module -e "import {ROADMAP} from './src/data/roadmap.ts'; console.log(ROADMAP.filter(g=>(g.number>=201&&g.number<=246)||g.number===265).map(g=>g.id).join(' '))"))
node_modules/.bin/vitest run --maxWorkers=4 --testTimeout=120000 src/games/${^ids}/ tests/platform src/games/shared/{semantic,survey,stats,quiz,world,daily,party,arcade}
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/${^ids}.spec.ts tests/e2e/{catalogue,platform,survey,survey-saves,discovery,archive,word-archive,stats-loading,arena-invite}.spec.ts --workers=4 --reporter=list
npm test -- --maxWorkers=4 --testTimeout=180000
node_modules/.bin/vitest run --maxWorkers=1 src/games/iron-fields/tests/engine.test.ts
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{painted-night-ride,blocky-arena-fps}.spec.ts --project=desktop --grep 'watch the AI' --workers=1 --retries=0
npm run test:e2e
```

The npm test and test:e2e commands run the full collections. The single-worker examples isolate the slow checks. Allow more time than for the targeted suites. Keep dist stable while preview tests are running. The build already generates and checks every guide. If registrations change, run npm run roadmap before validation.
