# ASTRA 6.3 continuation through the twelfth pass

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

## Seventh pass after c013c74

| Commit           | Implementation and main files                                                                                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 8499362          | Independent draft checkpoints for Year Guess and Size Sense, including `src/games/shared/daily/useDraftCheckpoint.ts` and `tests/e2e/estimate-saves.spec.ts`                               |
| 399aa03          | Eight bilingual comparison sets per seed in each game. See `shared/daily/ComparisonPractice.tsx`, the shared and game-specific `comparisons.ts` files and `tests/e2e/comparisons.spec.ts`. |
| 4f57e83, b9e1830 | Size Sense retires one unclear measurement for new rounds, preserves older IDs and makes keyboard estimates and slider endpoints accessible.                                               |
| ce1403d, 67c5091 | Category Letters v4 leaves a listed answer free before human turns. `tools/check-category-bots.ts` replays v3 and v4 for all initials.                                                     |
| a92325f, 9ce445d | Atomic profile updates in `src/core/persistence` and per-board merges in `shared/daily/useBoardSaves.ts`. See `tests/e2e/board-tabs.spec.ts`.                                              |
| 11e6e9c, 28ffb55 | Sixteen new Theme Strands grids in `tools/generate-strands.ts`, numbered invitations, versioned daily cycles and stable seeded evaluations.                                                |
| 07929d4          | Sixteen new Word Groups boards with localized wordplay explanations in `src/games/word-groups/puzzles.ts`.                                                                                 |
| 0a2c622          | Both games use `shared/daily/useBoardPicker.ts` for responsive keyboard movement and focus restoration.                                                                                    |
| 3e35da9          | Two historical Price Check comparisons with press sources in `src/games/price-check/launch.ts`. All 11 annotated items retain their recorded scores.                                       |
| ba4ab2a, df0c9e2 | Fading Empires test-only RNG control for reproducible coverage in `src/games/fading-empires/tests/ui.test.tsx`.                                                                            |
| 86f480f          | Optional saved Word Rank hint filter. `tools/check-semantic-games.ts` checks both hint paths against every target.                                                                         |
| 97c3b61          | Order of Magnitude and Rough Guess recover typed exponents, dials and range handles with shared/daily/useNumericSaves.ts.                                                                  |
| 3ce11b6          | Clue Ladder and Number Line preserve partial guesses, rungs and pins independently by mode.                                                                                                |
| 3573ad6          | Closest Call saves the active seat and estimate and asks before replacing a custom game.                                                                                                   |
| fd6cc1b          | Aerial Eye and Equation Guess restore zoom, attempts and unsent equations.                                                                                                                 |
| 2a533b9          | Scale Shift checks the previous locks and trio inside one profile transaction in scale-shift/progress.ts.                                                                                  |
| 4cbc225          | Scale Shift adds Resource Planning and versioned v2 invitations in scale-shift/resources.ts and engine.ts.                                                                                 |
| 3a67459          | Four chart games and Fact Match retain legacy edits, with independent daily and endless saves. Check shared/daily/useNumericSaves.ts and tests/e2e/estimate-saves.spec.ts.                 |
| 8073df5          | Category Letters v5 adds 103 examples, six topic corrections and priority for prompts with multiple options. See category-letters/reviewed.ts.                                             |
| 428f411          | Both surveys support five corrected sheets in shared/survey/revisions.ts. Historical links retain their score tables and display corrections.                                              |
| 2de67f6          | Quiz Arcade and World Quiz defer ambiguous answers until confirmed in shared/quiz/engine.ts and QuizGame.tsx.                                                                              |
| 3b291e0          | Separate saves by quiz and language with typed drafts. See tests/e2e/quiz-saves.spec.ts.                                                                                                   |
| aa2343b          | World Quiz adds zoom and keyboard coordinates for the four click maps in shared/quiz/QuizMap.tsx.                                                                                          |
| 54aa3d6          | Quiz Arcade adds two seeded arithmetic decks, sixteen templates and worked solutions in quiz-arcade/scenarios.ts.                                                                          |
| 93b3883          | Size Sense clarifies six landmark heights in size-sense/landmarks.ts. Frozen scores and direct source links are in the ledger.                                                             |
| fa8237e          | Independent quiz attempts now merge in IndexedDB. A stale tab editing the same language and quiz returns to the current menu. See shared/quiz/attempts.ts.                                 |
| f8ab553          | Size Sense adds the Kyiv source check. Pack 3 and new endless rounds exclude four disputed heights. See shared/daily/packs.ts and size-sense/engine.ts.                                    |
| d2fea48          | Year Guess offers five timed practice rounds, automatic submission and a hidden-tab pause. See year-guess/YearGuessGame.tsx and year-guess/tests/ui.test.tsx.                              |
| 32e04c1          | Size Sense reports the larger-to-smaller ratio precisely. Rules and achievement text distinguish a 10% miss in each direction.                                                             |

Relative game paths start in `src/games`. The [ledger](GAME_CONTENT_EXPANSION.md) lists dates, counts and source links. These changes remain local.

## Eighth pass after 014d194

| Commit                    | Scope                                                                                                                                              |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| ca0c9b4                   | Fact Match engine, game, instructions, translations and tests. Four one-check boards with a shareable seed                                         |
| b6c867f                   | Aerial Eye credits, shared Commons credit rules, importer and auditor. Correct Verona and preserve requested attribution                           |
| 44c1b8c                   | Aerial Eye SpotGame, targets, photo loading, styles and tests. Fifteen bilingual targets and keyboard placement                                    |
| c9edf26                   | Shared daily useBoardSaves, boardRecovery tests, both word games and board-tabs Playwright tests. Reject stale moves and retry failed transactions |
| 1864718                   | First eighth-pass documentation and image provenance                                                                                               |
| 196a671, c95df52          | Endless Craft data, rules, engine, game, instructions, styles and tests. Book 3, goal routes, progressive hints and mobile workspace               |
| 5e794ba, 0b064e5          | Shared doodle words, Sketch & Guess tests, Draw Telephone bots, game and tests. Expanded guesses and situations                                    |
| 6a8d476, efa4c7d, 25a0070 | Mind Reader engine, knowledge, rules, menu, translations, styles and tests. History recovery, 100 everyday objects and optional private browsing   |
| b5379b9                   | Price Check tests/ui.test.tsx. Freeze the December 22 daily and verify both price prompt types                                                     |
| a6bf018                   | Higher or Lower data, engine, menu, instructions, rules and tests. Total-area density and classic Mix fixtures                                     |
| c90fe9f                   | Shared ChallengeLaunch, both challenge menus and tests. Reserve invitations before playing and provide manual copy                                 |
| ae0d5a1                   | Higher or Lower game, styles and tests. Replace the board at game over and focus the result                                                        |
| e7d6ffd                   | Size Sense landmarks, engine and UI tests. Two additional measured heights with institutional sources                                              |

### Eighth-pass follow-up

| Commit           | Scope                                                                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| 1fafe44, 80af345 | Tests for two profiles across midnight on #208 and #210 and both languages on all 16 Guessing & Daily archives |
| 6e54af0, 7b426ae | Caption Battle scenes, rematch rotation, setup storage and tests                                               |
| 42342b6, 100f67d | LibraryPage, GameCard, history focus and search, every selector destination and filtered favourites            |
| a230028, c1837b5 | Year Guess questions, clues, comparison labels and sources for Pioneer 10 and sixteen launches                 |
| 5bd364e          | Browser checks for four measurement and date source notes in both languages                                    |
| 386e08c          | Survey answer keys v4, spelling and typo audits, historical replay and both games' invitations                 |
| a52c1ea          | SurveyGame confirmation, storage failure feedback and two-tab replacement safety                               |
| bae4dde          | Year Guess typed adjustments, focus, errors and bilingual controls                                             |
| 3b24477          | Record focused browser results, catalogue checks and content totals                                            |
| 0dbfe25          | Shared interruption hook for forecasts, trends and scatter charts, with reload checks                          |
| d647617          | Finish interrupted slider drags in five games and ignore a second pointer in Rough Guess                       |
| 4a02817          | Clue Ladder cost preview, shared numeric dial validation, Closest Call input and handover                      |
| 06e0d94          | Open all 265 games on both catalogue profiles and check overflow                                               |
| 251aab0          | Endless Craft bilingual keyboard search, mobile wrapping and a 500-discovery save                              |
| 5523821          | Year Guess narrow timeline spacing and practice screenshot tests                                               |
| 6e2ba60          | Eight English and Spanish practice previews with guide and metadata checks                                     |
| d2bcc30          | One versioned WDI URL for the page and AI worker, with retry checks                                            |
| 96f369c          | Independent Scale Shift examples, result units and six source checks for both packs                            |
| 3f9ecb4          | Size Sense distinct names, bilingual collision checks, heading and slider labels for four deals                |

## Ninth pass after 630333b

Run `git diff --name-status 630333b HEAD` for the file list. All commits remain local. The [ledger](GAME_CONTENT_EXPANSION.md#ninth-pass-after-630333b) includes full-year deal comparisons and vehicle sources. The [audit](GAME_QUALITY_AUDIT.md#ninth-pass-after-630333b) records rule comparisons and outstanding uncertainty.

| Commit                    | Scope                                                                                                                                          |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 9382029, 36cf8de          | Year Guess and Size Sense transactions, interruption retry and stable comparisons after system preference changes                              |
| 339cc4b, fed71b2          | Twenty bilingual historical milestones and a fix to prevent hidden answers influencing the agent                                               |
| 2c9d863                   | Price Check adds two six-vehicle US launch sets with itemised delivery fees                                                                    |
| 8aac1e2, 7fe6e48          | New 2027 Year Guess, Price Check and Aerial Eye calendars with every 2026 draw pinned                                                          |
| 1a1f7ee, dd244d2, 35684c9 | Transactional scores and draft protection for the other 14 Guessing & Daily titles, including chart drawings and the custom Closest Call table |
| 2abac76                   | Geography clues follow the interface locale and Theme Strands distinguishes board themes from dates                                            |
| 62b3c55                   | Scale Shift has 13 source comparisons across both scenarios, including seven alternative calculations                                          |
| dbec258                   | Geography practice rotation, two calendar dates, a separate practice slot, recoverable bonus questions and stale-tab protection                |
| 3947db8                   | Four more bilingual practice preview guides, including screenshots, metadata and keyboard checks                                               |
| f40faeb                   | Country Shape rotated outlines with separate saves, north-up reveals and unsaved shared replays                                                |
| 62f9ee5, 77aac5c          | Globe keyboard controls and idle rendering, spoken directions, and visible-tile colour descriptions                                            |
| c125d21, 4f9b7e2          | Recover valid daily scores from damaged records and prevent keyboard focus jumping out of the first control of a new round                     |
| de0ae65                   | Complete archive checks for all 16 Guessing & Daily games, with shared language and equation fixtures                                          |
| 272f211                   | Pending transaction signal for local saves and recovery tests                                                                                  |
| c477f31                   | Keep name and recent sort across family navigation, announce a single result and identify the play mode controls                               |
| 832c475                   | Ten bilingual Year Guess archive cautions, bounded estimates and sourced historical context on reveal                                          |
| 057c6b4                   | Browser decoding and source byte checks for every Price Check and Aerial Eye photo                                                             |
| 8d10359                   | Additional Firefox desktop and WebKit phone profiles for local verification                                                                    |
| f38471a                   | Code Words board feedback for both languages and missing associations for two English nouns                                                    |

## Tenth pass after cb925e3

Use `git diff --name-status cb925e3 HEAD` for the file list. The [ledger](GAME_CONTENT_EXPANSION.md#tenth-pass-after-cb925e3) lists every new primary comparison and count. The [audit](GAME_QUALITY_AUDIT.md#tenth-pass-after-cb925e3) covers the evidence and limitations. Nothing was pushed or posted.

| Commit  | Scope                                                                                          |
| ------- | ---------------------------------------------------------------------------------------------- |
| c5fd308 | Price Check camera bodies and matching kits in two six-question sets                           |
| 2a470cc | Eleven landmark height notes for Size Sense and eight additional comparisons in Scale Shift    |
| 6728372 | Eight historical USD price explanations and a fifth date exception                             |
| c4f1ad9 | Word Groups boards 45–56 in each language and 2029 shuffle                                     |
| 006dd99 | Theme Strands boards 33–42 in each language and 2029 rotation                                  |
| 81defee | Isolated search paths for each grid                                                            |
| 097397a | Latest unplayed board in both pickers                                                          |
| b7441cf | Human-only Caption Battle, tied podium ranks and local profile credit                          |
| d3f257f | Eight more practice captures, alternate text and instructions across four bilingual guides     |
| 5db3c1e | Shuffled ballots, visible three-star default and keyboard voting                               |
| 84f855d | Local bot rotation with 192 lines per language and stable AI actions                           |
| c4f43cf | Verify focused grid positions after mobile browser scroll                                      |
| 11427b0 | Responsive table and names for mobile WebKit in Caption Battle                                 |
| cdd3959 | Save the 75-second, 120-second or untimed option and preserve the clock during a private pause |
| e8fc80f | Move Price Check actions ahead of the variable-height price history                            |
| ba8c560 | Static asset and refresh check under the Pages prefix                                          |

## Eleventh pass after 97ad6d5

The interrupted Chromium regression is accounted for. The original 1,359 passes and the missing 133 matches cover the 1,492-test inventory exactly. Do not mix those logs with results after code or test changes. See [the resumption procedure](GAME_TEST_RESULTS.md#resuming-a-browser-run). This pass expanded the current inventory to 1,626 tests. Both full local production runs used the two Chromium profiles in the repository. See the [verification log](GAME_TEST_RESULTS.md#eleventh-pass-after-97ad6d5) for its status.

| Commit  | Scope                                                                                 |
| ------- | ------------------------------------------------------------------------------------- |
| 2b5b4d6 | When & Where keyboard pin, touch cancellation, zoom and coordinate announcements      |
| 3b4c729 | List reporter reconciliation, two helper tests and resumed regression record          |
| 0e1dbb7 | Year Guess disaster titles and seven linked earthquake clues                          |
| a6eff33 | Mind Reader bilingual objects and versioned AI pool                                   |
| 850148b | Full archived rounds on a regular day and leap day in both languages                  |
| 292b961 | Global Front border hit testing and mobile hex selection                              |
| 437495e | Password Rules caret movement and selection                                           |
| 5ec9c15 | Password Rules save order, deletion confirmation and retry                            |
| 668ecc4 | Scale Shift download and simulated file sharing                                       |
| 86b5622 | Shared map recovery in the five map components and Country Shape failure test         |
| df49099 | Five sourced heights in Size Sense and both Scale Shift packs                         |
| 8428470 | Six new bilingual practice guides and twelve reviewed captures                        |
| d9b8b0d | When & Where World Tour, six new panoramas and 20 shareable legs                      |
| ae7af81 | Two console offer comparisons in Price Check                                          |
| ab50fcf | Rules and sharing focus across all targets and Pages prefix checks for map data       |
| cd5d7e8 | Theme Strands grid semantics, cancelled gestures and bilingual solves of boards 33–42 |
| 5a57211 | Word Groups bilingual solves of boards 45–56 with out-of-order explanations           |
| a42e111 | Source ledger, editorial notes and browser checkpoint                                 |
| 8e9672d | Shared catalogue metadata, lazy SVG previews and checks under /Games/                 |
| f21305c | Uncropped 1× Aerial Eye guesses and reveals with a panoramic daily fixture            |

Read the [source ledger](GAME_CONTENT_EXPANSION.md#eleventh-pass-after-97ad6d5), [audit](GAME_QUALITY_AUDIT.md#eleventh-pass-findings) and [guide index](VIRAL_GROWTH_PLAN.md#bilingual-practice-previews). Run `git diff --name-only 97ad6d5 HEAD` for the precise file inventory, including media. This is a local checkpoint. No external publication took place.

## Twelfth pass after 6a40788

The local commits below are in implementation order. Use `git diff --name-status 6a40788..e620401` for the exact source, test, guide and asset list. The [matrix](GAME_IMPROVEMENT_PROGRESS.md) retains 47 entries. The [thirteen additional reference checks](GAME_QUALITY_AUDIT.md#thirteen-additional-reference-checks) bring each row to at least a partial comparison. No row implies an exhaustive review.

| Commit  | Change and files to inspect                                                                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| c55dce0 | [Archive picker](../src/games/shared/daily/Archive.tsx) copies a clean challenge date and content version from 21 menus.                                                       |
| 8699ee8 | [Modal](../src/components/Modal.tsx) has unique accessible titles and restores focus on unmount.                                                                               |
| 29f7eea | [Game page](../src/app/pages/GamePage.tsx) and [share controls](../src/components/ShareResult.tsx) preview the outgoing text. Recent scores are optional.                      |
| 829e90e | [Sketchpad](../src/games/shared/doodle/Sketchpad.tsx) discards interrupted strokes and ignores other pointers. Doodle Recognizer adds Undo.                                    |
| 5f65119 | [Doodle Recognizer](../src/games/doodle-recognizer/) adds six themed decks and unscored practice while preserving the original mixed deal.                                     |
| 8e8f95b | [Syllable Bomb](../src/games/syllable-bomb/BombGame.tsx) supports two to eight local players with covered handoffs and a shared fuse.                                          |
| 6af23eb | [Spanish vocabulary](../src/games/syllable-bomb/vocabulary.ts) adds 29,771 word keys and 1,427 prompts without loading vectors.                                                |
| 71a21a8 | [Panel visibility](../src/core/input/game-visibility.ts) pauses active timers or covers play in affected survey, quiz, Year Guess, Category Letters, party and arcade screens. |
| ee2e084 | [Blocky Arena](../src/games/blocky-arena-fps/Game.tsx) restores Tab navigation outside pointer lock and offers a toggleable scoreboard.                                        |
| 24178d0 | [Height references](../src/games/shared/stats/structureHeights.ts) bring Size Sense to 30 annotated landmarks and Scale Shift to 33 comparisons in each pack.                  |
| a8c2346 | [Measurement lookup](../src/games/shared/stats/measurements.ts) also powers 34 Order of Magnitude explanations after locking.                                                  |
| 502e802 | [Syllable Bomb challenge](../src/games/syllable-bomb/README.md#private-challenges) restores the opening seat, fuse and prompt independently of interface language.             |
| 6999742 | [Guide generator](../tools/game-guides.ts) includes four additional practice examples per language, with eight new [reviewed screenshots](media/practice/).                    |
| f12eddf | [Audit](GAME_QUALITY_AUDIT.md#thirteen-additional-reference-checks), matrix and evidence for the 13 remaining partial comparisons.                                             |
| bd70bab | [Gesture and keyboard tests](../tests/e2e/games/) now use visible sources, fresh coordinates and WebKit button navigation.                                                     |
| e620401 | [Shared resume labels](../src/games/shared/sudoku/SudokuGame.module.css) and the [Word Rank header](../src/games/word-rank/WordRank.module.css) wrap on narrow screens.        |

## Test and release state

At 7a2f142 the local build, lint, type checks, 1,043 targeted tests and all 420 guide pages passed. The broad desktop and phone run passed 179 cases with seven intentional skips. On the rebuilt application a cold guide launch timed out once. Both layouts passed after waiting for the actual game content. No remaining failure was observed in the focused rechecks. See [test details and remaining coverage](GAME_TEST_RESULTS.md). The second pass below supersedes that local verification checkpoint. No public deployment has been performed.

The second pass target selection passed 1,075 tests in 116 files. The pass through 2271a0e covered the 37 outstanding games with Vitest and desktop and phone Chromium. TypeScript, lint, production build, guide verification and roadmap checks passed. The full Vitest run had one timeout out of 5,335 cases. The isolated Iron Fields engine rerun passed all 24 tests. The final desktop catalogue and platform pass covered all 265 routes in 14 successful checks. The final focused browser run passed all 14 cases including the midnight change and the Spanish archived price fixture. The two desktop 3D spectator checks passed separately after timing out under load. See [the verification log](GAME_TEST_RESULTS.md) for scope and reruns.

The third pass through 512dfbb passed 1,117 targeted tests across 117 files. The production build, all 420 guide pages, 265 launch targets, lint, formatting and nine roadmap checks passed. The focused run passed 78 desktop and mobile Chromium cases before the final Year Guess and arcade changes. Another 22 cases passed for those five games on the rebuilt app. The WDI import and bundle size warnings remain. See [the latest verification notes](GAME_TEST_RESULTS.md#third-pass-after-4a13e9f) for the browser batches. The repository-wide Vitest and Playwright collections were not rerun this pass.

The fourth pass through 98f3ae0 passed 1,151 tests across 122 files. Three overlapping Chromium runs passed 26/26, 34/34 and 4/4 on desktop and an emulated Pixel 7. The final build, lint, formatting, type checks, roadmap and guide verification passed. The first 47-game suite run exceeded a 60-second Code Words test budget. The optimized bot passed with that budget unchanged. See [fourth-pass checks](GAME_TEST_RESULTS.md#fourth-pass-after-4398dce) for the later runs. Nothing has been published.

The fifth pass through a7f7aa1 passed 1,180 targeted tests in 123 files. A repository-wide Vitest run passed 5,441 cases before the final semantic changes. The overlapping production Chromium batches passed 14, 28, 30, 42 and 32 cases respectively. The latest build checked 420 guide pages and 265 launch targets. All 14 desktop catalogue and platform checks passed. Lint, formatting, type checks and nine roadmap tests passed. See [fifth-pass results](GAME_TEST_RESULTS.md#fifth-pass-after-016a0e5) for verification scope, outstanding checks and limitations. All commits are local.

In the sixth pass, a repository-wide Vitest run passed 5,465 tests in 634 files. It began before the last two hardware notes and the photo fallback. At 16add42 the final targeted suite passed 1,205 tests in 124 files and all 22 Price Check browser cases passed. The focused production runs through 3797586 passed all 46 desktop and mobile cases plus 14 desktop catalogue and platform checks. Lint, formatting, roadmap validation and the production build passed. See the [verification log](GAME_TEST_RESULTS.md#sixth-pass-after-93025da) for overlapping reruns and scope. The large-chunk warning remains. No public release was attempted.

The seventh pass verified 5,491 tests in the full Vitest rerun and 1,228 targeted tests across 127 files and nine roadmap tests. Chromium batches passed 34 estimation, 14 Category Letters, 50 board and archive, 28 Price Check, 16 semantic and archive, and 14 desktop catalogue and platform cases. Some batches overlap. See [the verification log](GAME_TEST_RESULTS.md) for scope and failures found along the way.

Follow-up verification through 4cbc225 passed 1,239 targeted tests in 129 files, lint and the build. The full run through fd6cc1b passed 5,498 tests. See [test results](GAME_TEST_RESULTS.md) for overlapping browser batches and compatibility checks.

Through f8ab553 the 47-game selection passed 1,264 tests in 130 files. The broad production Chromium run before the quiz updates passed 355 checks and intentionally skipped seven duplicate mobile catalogue checks. Later batches exercised the rebuilt quizzes, comparisons, archives and landmark annotations. See [the latest verification](GAME_TEST_RESULTS.md#quiz-and-landmark-checks) for coverage by build. All changes remain local.

Through 32e04c1 the 47-game suite passed 1,266 tests in 130 files. A separate 42-case desktop and mobile run passed the new timed controls, comparisons and draft recovery tests. Check [test results](GAME_TEST_RESULTS.md#timed-history-practice-and-ratio-feedback) for the final production checks.

The last full unit run passed 5,529 tests in 640 files and overlapped the final ratio edit. The latest targeted run and production build include that edit. All 38 final Chromium checks passed. TypeScript, lint, nine roadmap tests and verification of 420 guide pages for 265 launch targets passed. No unresolved test failure was observed in these selections. Vite still warns about large chunks. The next verification needs physical devices, human review and coverage beyond the selected Chromium specs.

The eighth pass reached 1,294 targeted tests across 133 files and nine roadmap tests. The full unit rerun passed 5,557 tests in 643 files. The 80-case and 52-case Chromium runs overlap and cover different checkpoints. Production build, type checking, lint and formatting passed. The full unit run overlapped the last Higher or Lower focus change. The two US measurement notes came next, with all 38 Size Sense unit tests passing.

Later in pass eight the full Chromium collection passed 1,173 cases with seven mobile skips. All 14 catalogue batches subsequently passed across the two profiles. The full unit checkpoint passed 5,578 tests across 644 files. The latest targeted run after the additional Scale Shift and Size Sense checks passed 1,324 tests across 135 files. Separate overlapping production Chromium runs passed 216 and 86 tests. The final Size Sense build passed 50 more browser cases. See [the verification log](GAME_TEST_RESULTS.md#interruptions-catalogue-and-performance) for checkpoints. The production build verified all 420 guide pages. The Vite size warning remains.

The ninth pass includes end-to-end archive play and multi-tab checks on all 16 titles. The final targeted suite passed 1,406 cases across 147 files including the separate Renju regression. The tenth pass cleared both the Code Words and Renju follow-ups. See [the verification log](GAME_TEST_RESULTS.md#ninth-pass-after-630333b) for reruns, scope and release gaps. No external publication took place.

The tenth pass reached 5,694 passing tests in 659 files. A later focused run passed 293 tests in 32 files. See [the verification log](GAME_TEST_RESULTS.md#tenth-pass-after-cb925e3) for the overlapping run, mobile WebKit findings and release scope.

The eleventh pass reconciled all 1,492 cases from the interrupted run. Focused checks covered four browser profiles. At f21305c the [new complete Chromium run](GAME_TEST_RESULTS.md#final-production-regression-at-f21305c) passed 1,626 cases in 304 files with zero retries and zero skips. The full Vitest rerun passed 5,709 tests in 660 files. The catalogue now starts with 30 module preloads instead of 293. The production build passed without a chunk-size warning. Real devices, player review and external release work remain open.

The twelfth pass completed a [fresh production regression](GAME_TEST_RESULTS.md#production-regression-at-e620401) after resolving [five mobile WebKit failures](GAME_TEST_RESULTS.md#mobile-regressions-and-fixes). The complete Chromium inventory passed 1,724 cases and the cross-browser selection passed 646, including every target game. Zero cases remain in either inventory. Vitest passed 5,727 tests. The final build, lint, type checks, roadmap and guide checks passed. There are no known failing automated tests in those runs. Physical devices, real player sessions and publication checks remain open. No deployment or external sharing was performed.

## Remaining games and next steps

The first implementation pass now covers all 46 originals and the new game. No original title has finished the entire quality brief. The matrix and audit identify individual research, content, design and verification gaps. Continue in this order.

1. In #231–246 continue source and language review. Calendar fixtures now play all 16 across seven dates. Both languages now have rendered first-round checks on two dates. Both layouts also complete all 16 archives for 2 January 2027 and 29 February 2028, swapping languages between dates. The same archive runs passed in Firefox and emulated mobile WebKit. Extend this to rare labels and additional days before refreshing datasets. Continue historical Price Check territory and model checks beyond the 19 documented comparisons. Keep old deals and v1 comparison sets stable. Check tower measurements and alternate labels against the source before retiring further rows. The launch set has its own sources and prices. All 642 bundled photo entries now have automated Chromium decoding checks. The read-only Commons check matched all 642 credits. Inspect rights and crops individually. The 1× Aerial Eye image now fits the frame. Check legibility of the earlier crops on small screens. Review dense Plot the Point labels with players, calibrate chart scoring, check year controls using VoiceOver and verify touch editing on physical devices.
2. In #201–205 review survey aliases and estimated bands with players. Check the survey save prompt with assistive technology and verify mid-turn recovery after OS suspension. Preserve the Category Letters pools of 57, 67 and 83 topics for v1–5. Test rare-letter duplicates and open voting with real players across device tab switches. Check map selection, accuracy and language alternatives in the expanded quizzes.
3. In #206–212 review the classic and filtered hints and the new wordplay boards with players, expand authored vocabulary, and verify concurrent moves during a real midnight rollover and OS suspension on device. Menus refresh at midnight and on visibility changes. Dated launches retain their original save scope. In #213–230 exercise all-human party rounds, bot fairness, copied summaries, real mobile tab switches, held controls, touch aim on devices and reloads. Profile both 3D games on physical phones. Expand prompts and classifiers after provenance review. There is no live matchmaking or synchronized play.
4. For #265 extend the [six baseline checks](FERMI_IMPLEMENTATION.md#measurement-and-model-checks) and [33 additional comparisons](FERMI_IMPLEMENTATION.md#comparing-another-measurement) to more records. All 35 model factors and output units have independent tests. Review interpretation and difficulty with players. Freeze both pack IDs, daily deals and wording before refreshing. Test screen readers and actual OS sharing. IndexedDB protects locks across tabs of a local profile. Separate profiles and devices remain independent. Archive dates from 2026-12-01 were generated retrospectively. See [implementation](FERMI_IMPLEMENTATION.md).
5. Recheck all 33 groups with player feedback. The selector membership, favourites and Back tests passed. Cover combinations of search, sort and category with assistive technology. Review [catalogue decisions](GAME_VARIANT_CONSOLIDATION.md). Extend the [44 practice previews](VIRAL_GROWTH_PLAN.md#bilingual-practice-previews) beyond the first 22 guides and review discovery ranking. Follow the [growth plan](VIRAL_GROWTH_PLAN.md) for unmeasured events and launch preparation.
6. Re-run the full suites in CI before release. WDI now loads once across the five chart games in the measured browser flow. The AI worker and page use one WDI asset URL. Measure cross-context cache behaviour in production. Compare the [local script and request counts](GAME_TEST_RESULTS.md#catalogue-and-photo-follow-up) with cold and warm Pages visits. Keep game engines lazy. Run accessibility and device checks and verify a real Pages preview after deployment authorization.

### First checks for the next pass

- On two devices open `#/game/syllable-bomb?arena=1&deal=31&opt_table=v1-local-3&opt_level=easy&opt_words=es`. Check the first holder and letters, then intentionally vary time spent handing off. Inspect screen reader announcements with a hidden turn and collect player judgments on dialect, proper names and uncommon words. Keep the v1 order fixed.
- In Doodle Recognizer try `?arena=1&deal=51&opt_deck=animals-1&opt_pace=practice`. Undo a partial stroke, open Rules and switch apps before resuming. Verify with a stylus and a second contact. Measure confusion on the 59 existing classes before adding a new trained label.
- In Blocky Arena compare V, locked Tab, unlocked Tab and the score button with a physical keyboard. With VoiceOver enabled, confirm only the active dialog is announced and the game remains covered after closing Share. Check the system share sheet with and without a recent score.
- In Order of Magnitude start normal unlimited play on deal 375 with a clean history. Confirm the second reading is absent until locking. Review the [three-game measurement ledger](GAME_CONTENT_EXPANSION.md#three-estimation-games) before adding another comparison. Use the complete property and row ID. Keep the calendar values frozen.

- On #229 open `#/game/when-and-where?arena=1&deal=3&opt_seconds=0&opt_tour=v1-1` and continue to the next leg. Compare the replay on two phones. Keep the 94-scene classic array and the 100-scene v1 tour fixed. Review the six new cities with local speakers. A copied link starts the selected leg, without past guesses or progress. On #226 compare object recognition with actual player descriptions and check older learned memories. The classic AI secret pool remains the default.
- In #224 try a slow connection and reload only after the saved or deleted message. Check the effect of closing the tab before completion. On Country Shape, simulate a failed topology download and retry with a partially typed guess. Verify the same recovery using a real interrupted mobile connection.
- In #237 choose Hard and Tech with deals 12 and 112. Compare the two cited press reports after locking. No package is assigned to either Wikidata row. Check the [new sources](GAME_CONTENT_EXPANSION.md#prices-and-measurements) before adding any further notes.
- Review the [practice preview list](VIRAL_GROWTH_PLAN.md#bilingual-practice-previews) before expanding it. Check image rights on the two photographic games separately from gameplay asset decoding.

- Compare #208 boards 45–56 with independent solvers in each language. Record plausible alternate groups before changing wording. Verify #210 paths 33–42 using real touch and assistive technology. Automated tests use known solutions. Preserve all calendar pools through 2029. If adding another rotation, keep the 56-board and 42-board cycles fixed.
- In #216 test four human seats with actual players. Verify turn privacy, the visible default and first-seat result credit on a tie. Try a rematch with six bots and alternate table sizes. Check the Spanish lines for regional phrasing. Do not copy player captions into reports.
- Try both #237 camera sets on separate phones, including a decimal-comma input. Verify the one-lens premium on reveal and absence of guesses or prices in the invitation. Consult [camera pairs and US price history](GAME_CONTENT_EXPANSION.md#camera-pairs-and-us-price-history) before changing any historical configuration.

- On Code Words, try the two new English associations against human clues and inspect Spanish plural and accent handling on real devices. Preserve saved card identities. The five hidden labels outside the exact clue dictionary now have board feedback in automated tests.

- Review player comprehension of the ten reserved Year Guess subjects in the [archive ledger](GAME_CONTENT_EXPANSION.md#ten-disputed-year-guess-dates). Use separate identities for any new milestones. Preserve 2026 and 2027 deals. Check the twelve alternative Scale Shift calculations with players and verify the remaining primary sources for historical price entries.
- On the three geography games, test country names, keyboard movement, north arrows, spoken direction and open-tile descriptions with bilingual players. Manually compare colours for flags with gradients, small motifs and near-white regions. Exercise real assistive technology on the Survey Trivia family selector after choosing a sort and category.

- On #213–214, ask bilingual groups to try the expanded synonyms and score whether props distract from the main drawing. On #223 an automated 500-discovery search and recovery case now passes. Check long sessions with players on phones. The data are authored and finite. On #225 verify the next set of country inputs and historical river and summit figures with sources. Preserve classic Mix. On #226 review ambiguous object traits and compare a new profile with learned answers.
- On #241 and #242 test sender and recipient using different actual devices. Check manual copy and native sharing. Retain the answer-free invitation format and no-write behaviour for game saves.

- The [estimation and chart comparisons](GAME_QUALITY_AUDIT.md#remaining-estimation-and-chart-comparisons) now cover the remaining eleven provisional references. A directory entry cannot establish who created a game or the full rules. The five direct sources for #237, #238, #240, #242 and #243 have been checked through their public descriptions. Evaluate the interactions in actual play, especially scoring and difficulty. Compare #241 one-check difficulty with the classic format. Have players evaluate the #242 targets, pin tolerance and keyboard travel time. Review the remaining source pages individually before broadening this mode.

- On #239, verify the timed mode with real keyboard and phone users. Try 44 BC, an unfinished year at expiry and switching tabs during a countdown. Compare bilingual reading time and preserve the untimed controls. Keep the practice timer independent of dated records. On #232 test the new ratio and near-match wording with both units. For research scope see [timing and ratio feedback](GAME_QUALITY_AUDIT.md#timing-and-ratio-feedback).

- Stress interruptions across all 16 Guessing & Daily titles. Repeat the simulated pagehide and visibility tests on an actual device. Try a second profile in archive practice. Committed edits in the four charts and Fact Match survive mode switches. All 16 have automated same-run conflict checks. Try delayed real writes at midnight and recovery after termination.
- Thirty Size Sense landmarks now have measurement notes including the [two US monuments](GAME_CONTENT_EXPANSION.md#two-us-monuments). The [name audit](GAME_CONTENT_EXPANSION.md#size-sense-names-across-both-languages) now covers all rows by dimension and language. Review remaining measurements of the wrong part, duplicates with unrelated names and unclear heights. Verify each flagged Wikidata statement and qualifiers. Use `?compare=1-37-0` for the first Year Guess and Size Sense sets. Have bilingual players review ambiguity and difficulty. Check real touch and VoiceOver, including fractional reference endpoints.
- Price Check keeps the original scores for all 19 annotated rows. Seek primary sources that identify the exact US package for the SNES, Sega Astro City Mini V, NES and Evercade VS. The SNES and Astro City Mini V notes cite contemporary reports and do not infer package identity. Keep both the historical IDs and the five launch deck orders stable.
- On #204–205 test interrupted writes under storage pressure, real phone zoom, screen reader controls and ambiguous typed answers across languages. Preserve the existing daily schedules and both versioned arithmetic decks.
- On #203 compare v3, v4 and `?table=v5-31-es-12-120-1-1-3-hard-0-1`. The updated first-round sample has 7,400 single choices in 63,600 prompts. Test three to five rounds with players. Assess rare-topic frequency, Ñ and X examples and bot difficulty. On #201–202 all 51 sheets passed mechanical checks on spelling and ambiguous omissions. Review facts, missing answers and regional meanings with native speakers. Retain the v4 spellings and historical keys. Historical links, seeded runs and 2026 dailies keep earlier scores with notes. Check OS suspension and assistive announcements.
- Run `node --import tsx tools/check-semantic-games.ts --review > /tmp/astra-review.jsonl` for editorial review of compounds and multiple meanings. Keep the output private. On #208 and #210 the simulated two-profile midnight test passed. Verify recovery after real OS suspension. Simulated failures can be retried while the tab survives. Concurrent edits now check the individual board snapshot. Review the 32 new puzzles with native speakers and measure Spanish hint availability on partially solved grids.
- Continue the party, arcade, Scale Shift and discovery items above. The matrix remains IN PROGRESS. No public posting, publishing or deployment took place.

## Reproduction from the repository root

The [full twelfth-pass commands](GAME_TEST_RESULTS.md#production-regression-at-e620401) include both inventories. For shorter checks use one stable production build. Use the [inventory procedure](GAME_TEST_RESULTS.md#resuming-a-browser-run) if the full run is interrupted.

```sh
npm run build
CI=1 E2E_CROSS_BROWSER=1 E2E_PORT=4261 node_modules/.bin/playwright test tests/e2e/{archive-invite,game-panels,game-rules-access,discovery,measurement-notes,survey-saves}.spec.ts tests/e2e/games/{blocky-arena-fps,doodle-recognizer,syllable-bomb,order-of-magnitude,scale-shift}.spec.ts --workers=2 --timeout=120000 --retries=0 --reporter=list
CI=1 E2E_PORT=4264 node_modules/.bin/playwright test --workers=3 --timeout=120000 --retries=0 --reporter=list
```

Use the project's supported Node and installed dependencies. On a clean checkout run npm ci and install the Playwright Chromium browser. For the opt-in cross-browser run also install Playwright Firefox and WebKit. These commands use zsh.

```sh
git status --short
git diff --name-only 97ad6d5 HEAD
npm run lint
npm run format:check
npm run typecheck
npm run validate:roadmap
node --import tsx tools/check-semantic-games.ts
node --import tsx tools/check-category-bots.ts
npm run build
ids=($(node --import tsx --input-type=module -e "import {ROADMAP} from './src/data/roadmap.ts'; console.log(ROADMAP.filter(g=>(g.number>=201&&g.number<=246)||g.number===265).map(g=>g.id).join(' '))"))
node_modules/.bin/vitest run --maxWorkers=4 --testTimeout=120000 src/games/${^ids}/ tests/platform src/games/shared/{semantic,survey,stats,quiz,world,daily,party,arcade}
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/${^ids}.spec.ts tests/e2e/{catalogue,platform,survey,survey-saves,discovery,archive,estimate-saves,quiz-saves,comparisons,board-tabs,board-picker,word-archive,stats-loading,arena-invite}.spec.ts --workers=4 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{year-guess,size-sense,quiz-arcade,world-quiz}.spec.ts tests/e2e/{quiz-saves,archive,estimate-saves,comparisons,platform}.spec.ts --workers=2 --timeout=90000 --retries=0 --reporter=list
npm test -- --maxWorkers=4 --testTimeout=180000
node_modules/.bin/vitest run --maxWorkers=1 src/games/iron-fields/tests/engine.test.ts
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{painted-night-ride,blocky-arena-fps}.spec.ts --project=desktop --grep 'watch the AI' --workers=1 --retries=0
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{fact-match,aerial-eye,word-groups,theme-strands,endless-craft}.spec.ts tests/e2e/{board-tabs,board-picker}.spec.ts --workers=2 --timeout=90000 --retries=0 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{higher-lower,fact-match,aerial-eye,price-check}.spec.ts tests/e2e/{challenge-launch,arena-invite}.spec.ts --timeout=90000 --retries=0 --workers=2 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test --workers=4 --timeout=120000 --retries=0 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/{board-profiles,daily-language,family-catalogue,library-return,measurement-notes,survey,survey-saves}.spec.ts tests/e2e/games/{year-guess,size-sense,caption-battle}.spec.ts --workers=2 --timeout=120000 --retries=0 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{year-guess,size-sense,caption-battle,rough-guess,graph-forecast,trend-draw,plot-the-point,number-line,gap-graph,clue-ladder,closest-call}.spec.ts tests/e2e/{board-profiles,daily-language,family-catalogue,library-return,measurement-notes,survey,survey-saves,chart-interruption,slider-interruption,estimate-controls,comparisons,platform,discovery,estimate-saves}.spec.ts --timeout=120000 --retries=0 --workers=4 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/{stats-loading,practice-previews,guide-previews,chart-interruption,catalogue}.spec.ts tests/e2e/games/{graph-forecast,plot-the-point,number-line,trend-draw,gap-graph,year-guess,endless-craft}.spec.ts --timeout=120000 --retries=0 --workers=4 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/size-sense.spec.ts tests/e2e/{measurement-notes,comparisons,practice-previews}.spec.ts --timeout=120000 --retries=0 --workers=4 --reporter=list

CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/{daily-rounds,daily-language,daily-conflicts,estimate-tabs,world-saves,year-calendar,rotation-calendar}.spec.ts tests/e2e/games/{scale-shift,country-shape,flag-reveal,globe-hot-cold}.spec.ts --workers=4 --timeout=120000 --retries=0 --reporter=list
CI=1 E2E_PORT=4230 E2E_CROSS_BROWSER=1 node_modules/.bin/playwright test tests/e2e/{daily-rounds,year-milestones,family-catalogue,photo-assets}.spec.ts --grep-invert 'each family has|filtering to one|Year Guess identifies' --workers=2 --retries=0 --timeout=120000 --reporter=list
CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/games/{caption-battle,price-check,word-groups,theme-strands}.spec.ts tests/e2e/{board-tabs,fresh-puzzles,board-picker,measurement-notes,practice-previews,guide-previews,pages-prefix}.spec.ts --workers=3 --timeout=120000 --retries=0 --reporter=list
CI=1 E2E_PORT=4230 E2E_CROSS_BROWSER=1 node_modules/.bin/playwright test tests/e2e/{board-picker,fresh-puzzles,games/caption-battle}.spec.ts --workers=2 --retries=0 --timeout=120000 --reporter=list
CI=1 E2E_PORT=4244 node_modules/.bin/playwright test tests/e2e/{strands-expansion,groups-expansion,game-rules-access,pages-prefix,guide-previews,practice-previews,year-milestones,measurement-notes,daily-rounds}.spec.ts --workers=3 --retries=0 --timeout=120000 --reporter=list
CI=1 E2E_CROSS_BROWSER=1 E2E_PORT=4245 node_modules/.bin/playwright test tests/e2e/{game-rules-access,pages-prefix}.spec.ts tests/e2e/games/{mind-reader,when-and-where,country-shape,global-front,password-rules,scale-shift,price-check}.spec.ts --workers=2 --retries=0 --timeout=120000 --reporter=list
npm run test:e2e
```

The npm test and test:e2e commands run the full collections. The single-worker examples isolate the slow checks. Allow more time than for the targeted suites. Keep dist stable while preview tests are running. The build already generates and checks every guide. If registrations change, run npm run roadmap before validation.
