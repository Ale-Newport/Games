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

## Open verification work

The entire Playwright collection for non-target games, every accessibility and localisation path, long-session memory and render budgets, physical devices, VoiceOver, Safari, Firefox, native OS share delivery, concurrent tabs and deployed Pages behaviour remain unverified. Local counters were tested with synthetic actions. They provide no public traffic or conversion figures.
