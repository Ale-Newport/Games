# ASTRA 6.3 continuation through the fourth pass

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

## Test and release state

At 7a2f142 the local build, lint, type checks, 1,043 targeted tests and all 420 guide pages passed. The broad desktop and phone run passed 179 cases with seven intentional skips. On the rebuilt application a cold guide launch timed out once. Both layouts passed after waiting for the actual game content. No remaining failure was observed in the focused rechecks. See [test details and remaining coverage](GAME_TEST_RESULTS.md). The second pass below supersedes that local verification checkpoint. No public deployment has been performed.

The second pass target selection passed 1,075 tests in 116 files. The pass through 2271a0e covered the 37 outstanding games with Vitest and desktop and phone Chromium. TypeScript, lint, production build, guide verification and roadmap checks passed. The full Vitest run had one timeout out of 5,335 cases. The isolated Iron Fields engine rerun passed all 24 tests. The final desktop catalogue and platform pass covered all 265 routes in 14 successful checks. The final focused browser run passed all 14 cases including the midnight change and the Spanish archived price fixture. The two desktop 3D spectator checks passed separately after timing out under load. See [the verification log](GAME_TEST_RESULTS.md) for scope and reruns.

The third pass through 512dfbb passed 1,117 targeted tests across 117 files. The production build, all 420 guide pages, 265 launch targets, lint, formatting and nine roadmap checks passed. The focused run passed 78 desktop and mobile Chromium cases before the final Year Guess and arcade changes. Another 22 cases passed for those five games on the rebuilt app. The WDI import and bundle size warnings remain. See [the latest verification notes](GAME_TEST_RESULTS.md#third-pass-after-4a13e9f) for the browser batches. The repository-wide Vitest and Playwright collections were not rerun this pass.

The fourth pass through 98f3ae0 passed 1,151 tests across 122 files. Three overlapping Chromium runs passed 26/26, 34/34 and 4/4 on desktop and an emulated Pixel 7. The final build, lint, formatting, type checks, roadmap and guide verification passed. The first 47-game suite run exceeded a 60-second Code Words test budget. The optimized bot passed with that budget unchanged. See [fourth-pass checks](GAME_TEST_RESULTS.md#fourth-pass-after-4398dce) for the later runs. Nothing has been published.

## Remaining games and next steps

The first implementation pass now covers all 46 originals and the new game. No original title has finished the entire quality brief. The matrix and audit identify individual research, content, design and verification gaps. Continue in this order.

1. In #231–246 continue source and language review. The calendar fixtures now play all 16 through the year boundary. Add more dates and rendered bilingual checks before refreshing the datasets. Check historical Price Check prices by region, model and year, starting with console release dates. Keep old deals stable. The launch set has its own sources and prices. Inspect photo rights and crops individually after the metadata pass. Review dense Plot the Point labels with players, calibrate chart scoring, check year controls using VoiceOver and verify touch editing on physical devices.
2. In #201–205 review survey aliases and estimated bands with players. Check the survey save prompt with assistive technology and verify mid-turn reload timing. New Category Letters v2 tables have 67 topics. Keep v1 and fixed seed links on 57. Test more full-alphabet cases, several human voters and timers during tab switches. Check map selection, accuracy and language alternatives in the expanded quizzes.
3. In #206–212 check related-word hints, expand authored vocabulary, and verify two profiles, a mismatched device language, unfinished dailies and multiple tabs across midnight. Menus refresh at midnight and on visibility changes. Dated launches retain their original save scope. In #213–230 exercise all-human party rounds, bot fairness, copied summaries, real mobile tab switches, held controls, touch aim on devices and reloads. Profile both 3D games on physical phones. Expand prompts and classifiers after provenance review. There is no live matchmaking or synchronized play.
4. For #265 review a sample of each source and broaden the 18 models. Freeze v1 identifiers, daily deals and wording before refreshing. Test two tabs, midnight transitions, keyboard readers and actual OS sharing. Daily locks depend on a single local profile and tab. Archive dates from 2026-12-01 were generated retrospectively. See [implementation](FERMI_IMPLEMENTATION.md).
5. Recheck all 33 groups with player feedback. Cover more filter combinations, saved favourites, focus and browser back. Review [catalogue decisions](GAME_VARIANT_CONSOLIDATION.md). Extend guide content, per-game preview images and discovery ranking. Follow the [growth plan](VIRAL_GROWTH_PLAN.md) for unmeasured events and launch preparation.
6. Re-run the entire suite in CI before release. Follow up baseline timeouts if they recur. Measure initial requests for the large data chunks. Vite reports that static AI adapter imports of `src/games/shared/stats/wdi.json` prevent the dynamic import in `stats.ts` from isolating that file. Check the network waterfall before refactoring. Run accessibility and device checks and verify a real Pages preview after deployment authorization.

### First checks for the next pass

- Start in `src/games/price-check/items.json` with Q170325 and Q172742. Verify the territory and year for the specific USD package in each row against manufacturer material. These are review candidates, not confirmed errors. For confirmed differences add the source and explanation in `launch.ts`, test the dated question and reveal in both languages and preserve the original score fixtures. Avoid modifying rows used by shared daily links.
- For #203 start with the one-minute Spanish example in [the sharing guide](VIRAL_GROWTH_PLAN.md). Test hiding a fill midway through a draft and returning after the original timeout. Inspect the deadline and roll callbacks in `CategoryGame.tsx` before changing the timer. Verify that only the next player sees the pass screen. Retest v1 and v2 invitations and the legacy fixtures.
- For #201–202 the one-slot guard is deliberate. Practice leaves an existing save alone and does not award achievements. The survey slot stores accepted answers and attempts. Draft text and the exact remaining seconds on a hard reload are still open work. Add tests for that distinction before changing the save schema.

## Reproduction from the repository root

Use the project's supported Node and installed dependencies. On a clean checkout run npm ci and install the Playwright Chromium browser. These commands use zsh.

```sh
git status --short
npm run lint
npm run format:check
npm run typecheck
npm run validate:roadmap
npm run build
ids=($(node --import tsx --input-type=module -e "import {ROADMAP} from './src/data/roadmap.ts'; console.log(ROADMAP.filter(g=>(g.number>=201&&g.number<=246)||g.number===265).map(g=>g.id).join(' '))"))
node_modules/.bin/vitest run --maxWorkers=4 src/games/${^ids}/ tests/platform src/games/shared/{survey,stats,quiz,world,daily,party,arcade}
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/${^ids}.spec.ts tests/e2e/{catalogue,platform,survey,survey-saves,discovery,archive,word-archive,arena-invite}.spec.ts --workers=4 --reporter=list
npm test -- --maxWorkers=4 --testTimeout=180000
node_modules/.bin/vitest run --maxWorkers=1 src/games/iron-fields/tests/engine.test.ts
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{painted-night-ride,blocky-arena-fps}.spec.ts --project=desktop --grep 'watch the AI' --workers=1 --retries=0
npm run test:e2e
```

The npm test and test:e2e commands run the full collections. The single-worker examples isolate the slow checks. Allow more time than for the targeted suites. Keep dist stable while preview tests are running. The build already generates and checks every guide. If registrations change, run npm run roadmap before validation.
