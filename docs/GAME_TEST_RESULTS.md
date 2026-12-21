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

## Open verification work

The full repository Vitest suite has not been rerun from start to finish after changes. The entire Playwright collection for non-target games, every accessibility and localisation path, long-session memory and render budgets, physical devices, VoiceOver, Safari, Firefox, native OS share delivery, concurrent tabs and deployed Pages behaviour remain unverified. Local counters were tested with synthetic actions. They provide no public traffic or conversion figures.
