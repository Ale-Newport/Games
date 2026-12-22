# Catalogue consolidation

33 groups in src/data/families.ts after reviewing the 264 entries. Use one card per family in each shelf and in the library. Matching a variant, sorting by recent or filtering players changes the representative. Family names are searchable in either language. The card heart and record refer to the displayed representative. Each variant keeps its own heart, save, play link, AI and history in the selector. No storage migration.

The selector is #/library/chess for example, with current filters in the query and matching entries first. Back restores filters. Old group=off links resolve to the consolidated view. All #/game/... links remain direct. Independent games such as Mahjong Solitaire and Riichi, drawing telephone and drawing guesses, and different country puzzles no longer collapse by genre. Close calls include survey scoring polarities (kept together) and Pente with captures (separate).

Check tests/platform/families.test.ts for membership invariants and tests/e2e/platform.spec.ts for browser navigation.

After Scale Shift there are 265 registrations and 210 library entries before filtering. The guide builder uses the same grouping. The new game stands on its own. Each of the 33 group definitions lists explicit IDs. These editorial boundaries are candidates for user review, particularly closely related rule systems with different player counts. No global migration of favourites, statistics or saved games was performed.

## Returning to the catalogue

[Navigation tests](../tests/e2e/library-return.spec.ts) exercise a variant, its parent and a game far down the library. Going Back restores the visible link and keyboard focus. A fresh library visit clears stale search text. The history entry stores only a card key. [Family checks](../tests/e2e/family-catalogue.spec.ts) enumerate each of the 33 selector destinations and all 265 game links on English desktop and Spanish mobile layouts. They also cover filtered favourites after reload. These checks cover membership and navigation. The editorial groupings still need player review.

The [catalogue launch test](../tests/e2e/catalogue.spec.ts) also opens all 265 game routes on English desktop and Spanish emulated mobile. The seven mobile batches now run with their own language and viewport. Both layouts check page errors, heading, stage and horizontal overflow. A successful launch does not exercise all subsequent turns.

## Selector order and filter announcements

In the ninth pass the combined filter test found that sorting by name showed Crowd Answer Climb on the Survey Trivia card while opening the card put Rare Answer Dive first. The selector now uses the filtered library order for matches. It appends nonmatching members in their original family order. The language, search, category, sort and player filters are exercised together in [the family browser tests](../tests/e2e/family-catalogue.spec.ts), including recent order after a reload and keyboard focus on return. The live result count now uses singular labels for one card and the play mode group has its own accessible name. Screen reader testing with players remains open.

## Tenth-pass catalogue decisions

The camera pairs are sets within Price Check. Word Groups and Theme Strands add boards within their existing pickers. A human-only Caption Battle is a table setting within the same game. Each addition keeps its existing game ID and guide, with no change to the 33 selector groups or to saved favourites. The [practice guide checks](../tests/e2e/guide-previews.spec.ts) verify direct launch from the illustrated pages.
