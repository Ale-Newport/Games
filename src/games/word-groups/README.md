# #208 Word Groups

The daily sixteen-word grouping puzzle made famous by a newspaper's games section (generic name;
every puzzle is original to this project, in English and in Spanish).

| File                       | Role                                                              |
| -------------------------- | ----------------------------------------------------------------- |
| `puzzles.ts`               | 56 English and 56 Spanish puzzles (four groups, levels 0–3)       |
| `engine.ts`                | Pure rules: select, submit, one away, mistakes, shuffle, share    |
| `ai.ts`, `ai-adapter.ts`   | Meaning clusterer (shared word vectors); `GameEnvironment`        |
| `WordGroupsGame.tsx` + CSS | Menu with every puzzle, grid, coloured bars, controls, end reveal |

## Specification

### Ruleset (`word-groups-4x4`)

- Sixteen words, four hidden groups of four. Select four (at most four selected) and submit.
- A correct group leaves the grid and appears as a bar in its colour — yellow (0), green (1),
  blue (2), purple (3) — with its name.
- A wrong submission costs one of **four mistakes**; "one away" when three of the four share a
  group. Re-submitting a set already tried is refused without penalty.
- Four groups found: won. Four mistakes: lost, and the remaining groups are revealed.
- Shuffle reorders the remaining tiles (seeded, stored in the state). Share grid: one row of
  coloured squares per submission, in submission order.

### Puzzles

Written for this project. Purple groups use wordplay (hidden words, "___ pie", "esconden un
número"…). Several words deliberately fit two groups; each puzzle has one intended split. The test suite checks the structure (four groups of four, sixteen
distinct words, labels).

### Modes

The picker offers every board now. Green marks a solve, red a miss and a pause marker a saved board. The 2026 daily order stays fixed. The 2027 calendar uses a 36-day shuffle per language. January 2028 starts a 44-day cycle. January 2029 starts a 56-day cycle with boards 45–56 adding reversals, letter changes and compounds. The first 52 boards remain the default seeded AI pool. Explicit IDs can select any puzzle. Watch follows the puzzle language. Some wordplay groups explain the link after the reveal.

### Save format

Schema 1 keeps `state` and `results` and adds optional `paused` boards. Resume returns to the most recent unfinished puzzle. Selecting a board restores its own progress, including the tile order and selections. Shared boards and Watch never replace these saves.

### AI interface

Config `{ puzzle?, lang? }`; actions `g:A+B+C+D` (four remaining words, sorted, not tried
before). Reward 1 − 0.2 × mistakes on a solve, 0 on a loss. Agents: random and the meaning
clusterer, which submits the four words with the highest average pairwise vector similarity
(the puzzle's language: GloVe vectors for English, fastText vectors for Spanish). It can find semantic links but struggles with wordplay.

Share a solved or missed board with its board ID and a spoiler-free grid. Next selects the first unplayed board in that language, then cycles through the list.

### Tests

`tests/game.test.ts` (puzzle structure, one away, repeats, mistakes, win and loss, share grid,
shuffle, daily, clusterer), `tests/contract.test.ts`, `tests/ui.test.tsx`,
`tests/e2e/games/word-groups.spec.ts`.

### Board picker and saves

Use the arrows, Home or End to move between numbers and Enter to play. The picker measures the visible rows after window or zoom changes. Opening a numbered puzzle and returning to the menu restores focus. A normal profile save merges just this board's draft or result into IndexedDB. Reopening the tab refreshes the menu. This protects different boards played in two tabs. Simultaneous moves on one board still compete. Invitations are local practice.

IDs 37–44 in each language add eight original boards. Every new fourth group has an explanation shown after solving or revealing it. Add future puzzles at the end of `puzzles.ts` with permanent IDs. Keep the 2026–2028 arrays and shuffle seeds intact, and snapshot the 56-board pool before adding a new rotation. Tests check duplicate sets across languages and reload the new boards after each group. Fresh player review is still needed for alternate solutions.
