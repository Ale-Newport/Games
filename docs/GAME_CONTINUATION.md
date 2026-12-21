# Continuation after ab2210f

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

## Test and release state

At 7a2f142 the local build, lint, type checks, 1,043 targeted tests and all 420 guide pages passed. The broad desktop and phone run passed 179 cases with seven intentional skips. On the rebuilt application a cold guide launch timed out once. Both layouts passed after waiting for the actual game content. No remaining failure was observed in the focused rechecks. See [test details and remaining coverage](GAME_TEST_RESULTS.md). The second pass below supersedes that local verification checkpoint. No public deployment has been performed.

The final target selection passed 1,075 tests in 116 files. The pass through 2271a0e covered the 37 outstanding games with Vitest and desktop and phone Chromium. TypeScript, lint, production build, guide verification and roadmap checks passed. The full Vitest run had one timeout out of 5,335 cases. The isolated Iron Fields engine rerun passed all 24 tests. The final desktop catalogue and platform pass covered all 265 routes in 14 successful checks. The final focused browser run passed all 14 cases including the midnight change and the Spanish archived price fixture. The two desktop 3D spectator checks passed separately after timing out under load. See [the verification log](GAME_TEST_RESULTS.md) for scope and reruns.

## Remaining games and next steps

The first implementation pass now covers all 46 originals and the new game. No original title has finished the entire quality brief. The matrix and audit identify individual research, content, design and verification gaps. Continue in this order.

1. For #231–246 build a versioned archive manifest before the next data refresh. Freeze daily fixtures around the refresh boundary in both languages and test unfinished saves. Review remaining clue ambiguity, Price Check historical records, photo licences and the readability of generated charts. Improve solvable-family selection for Fact Match and test bar and scatter exhaustion. Graph Forecast and Trend Draw need further difficulty, scoring and accessibility review.
2. In #201–205 expand the shared survey sheets and quiz sources. Preserve previous ordering in seeds and links. Adding survey sheets also changes Category Letters. Keep an old bank reader and fixtures before changing these arrays. Check saved survey and Word Groups runs when joining links. New survey runs can replace the active save. Inspect the small result totals and stacked achievement banners on survey screens. Check the quiz timer in background tabs. Practice currently retains solved items and pick quizzes still have strikes.
3. In #206–212 expand themed paths and authored boards. Test two profiles, target language mismatch, future challenge dates, crossing midnight with an open menu, and resuming unfinished dailies. Daily menus refresh at midnight and on visibility changes. Dated launches keep the save scope determined at opening. In #213–230 exercise all-human party rounds, bot fairness, copied summaries, hidden mobile tabs, held controls, touch aim and reloads. Profile the two 3D games on real phones. Expand prompts and classifiers only after provenance review. There is no live matchmaking or synchronized play.
4. For #265 review a sample of each source and broaden the 18 models. Freeze v1 identifiers, daily deals and wording before refreshing. Test two tabs, midnight transitions, keyboard readers and actual OS sharing. Daily locks depend on a single local profile and tab. Archive dates from 2026-12-01 were generated retrospectively. See [implementation](FERMI_IMPLEMENTATION.md).
5. Recheck all 33 groups with player feedback. Cover more filter combinations, saved favourites, focus and browser back. Review [catalogue decisions](GAME_VARIANT_CONSOLIDATION.md). Extend guide content, per-game preview images and discovery ranking. Follow the [growth plan](VIRAL_GROWTH_PLAN.md) for unmeasured events and launch preparation.
6. Re-run the entire suite in CI before release. Follow up baseline timeouts if they recur. Budget the large data chunks, run accessibility and device checks, and verify a real Pages preview after deployment authorization.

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
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/${^ids}.spec.ts tests/e2e/{catalogue,platform,survey,discovery,archive,word-archive,arena-invite}.spec.ts --workers=4 --reporter=list
npm test -- --maxWorkers=4 --testTimeout=180000
node_modules/.bin/vitest run --maxWorkers=1 src/games/iron-fields/tests/engine.test.ts
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{painted-night-ride,blocky-arena-fps}.spec.ts --project=desktop --grep 'watch the AI' --workers=1 --retries=0
npm run test:e2e
```

The npm test and test:e2e commands run the full collections. The single-worker examples isolate the slow checks. Allow more time than for the targeted suites. Keep dist stable while preview tests are running. The build already generates and checks every guide. If registrations change, run npm run roadmap before validation.
