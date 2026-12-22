# #210 Theme Strands

The daily themed word search with a "spangram", in the style of the newspaper puzzle (generic
name; original themes, generated grids, own look).

| File                        | Role                                                                |
| --------------------------- | ------------------------------------------------------------------- |
| `tools/generate-strands.ts` | Offline grid generator (themes, word pools, path covering)          |
| `puzzles.ts`                | 42 English and 42 Spanish generated puzzles (generated file)        |
| `engine.ts`                 | Pure rules: traces, answers, hint words, hints, share line          |
| `dictionary.ts`             | Words that count toward hints (English and Spanish)                 |
| `ai.ts`, `ai-adapter.ts`    | Trie-guided path search; `GameEnvironment`; word-finder agent       |
| `StrandsGame.tsx` + CSS     | Theme card, SVG grid with strands, drag/tap/keyboard tracing, hints |

## Specification

### Ruleset (`strands-6x8`)

- A 6×8 grid. Answers are the theme words plus the spangram; together they cover every cell
  exactly once. The spangram touches two opposite sides (left–right or top–bottom).
- A trace joins adjacent free cells (eight directions, no cell twice). An answer counts only along
  its own cells; found answers stay drawn (blue, spangram yellow).
- Any other dictionary word of four or more letters adds one to the hint meter (once per word).
  Three earn a hint: it outlines the next unfound theme word; a second hint on the outlined word
  numbers its letters in order.
- Share line: 🔵 per theme word, 🟡 for the spangram, 💡 per hint, in the order found.

### Puzzles

Themes, clues and word pools are original. `tools/generate-strands.ts` picks words whose lengths
fill the 48 cells with the spangram, draws the spangram between opposite sides, then covers the
rest with the words as non-crossing paths (randomised depth-first search with a connectivity
check, seeded). Tests check full coverage, spelling, adjacency and the spangram's span.

### Dictionaries

English: the shared 30,000-word vocabulary and the 12,600 five-letter words of #120 (Webster's
Second, public domain). Spanish: the project's Spanish word data (five-letter words, survey and
category answers) and 260 reviewed additions in rules 1.1.0, for 4,519 distinct eligible spellings after folding. The extra words are tested against real paths. Spanish remains a smaller dictionary. If the English download fails, Retry loads the list again while theme answers remain playable.

### Modes, saves, AI

Each menu shows today's puzzle with a language and number. Resume opens the most recent unfinished board. The picker restores the found words and hints of other unfinished boards. Schema 1 adds an optional `paused` list alongside `state` and `results`. Shared boards and Watch leave saves untouched. Seeded evaluations keep the pre-expansion 48-board pool. Select newer boards by explicit ID. Environment config `{ puzzle?, lang? }`; actions `p:<cells>` (any path spelling a
dictionary word or an answer) and `hint`; reward 1 − 0.1 per hint. Agents: random and the word
finder (trie-guided search, longest words first, hints when ready), which completes all 84 puzzles
in tests.

### Tests

`tests/game.test.ts` (grid coverage and spans, answers, hint words, outline and spell hints,
share line, word finder on every puzzle, adapter contract), `tests/ui.test.tsx`,
`tests/e2e/games/theme-strands.spec.ts`.

### Board picker and saves

Use the arrows, Home or End to move between numbers and Enter to play. The picker measures the visible rows after window or zoom changes. Opening a numbered puzzle and returning to the menu restores focus. A normal profile save merges just this board's draft or result into IndexedDB. Reopening the tab refreshes the menu. This protects different boards played in two tabs. Simultaneous moves on one board still compete. Invitations are local practice.

Boards 25–32 in each language are immediately selectable. Their public codes use language and position, such as `es-25`. Preserve the original calendar through 2026 and its 24-board successor through 2027. January 2028 starts on board 25 and uses the first 32. Boards 33–42 are also available through practice and invitations. January 2029 starts on board 33 with a 42-board cycle. Append themes only at the end of `tools/generate-strands.ts`, regenerate with `node --import tsx tools/generate-strands.ts`, format and confirm that earlier layouts did not move. The grid folds accents and keeps Ñ.
