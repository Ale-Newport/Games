# Catalogue consolidation

33 groups in src/data/families.ts after reviewing the 264 entries. Use one card per family in each shelf and in the library. Matching a variant, sorting by recent or filtering players changes the representative. Family names are searchable in either language. The card heart and record refer to the displayed representative. Each variant keeps its own heart, save, play link, AI and history in the selector. No storage migration.

The selector is #/library/chess for example, with current filters in the query and matching entries first. Back restores filters. Old group=off links resolve to the consolidated view. All #/game/... links remain direct. Independent games such as Mahjong Solitaire and Riichi, drawing telephone and drawing guesses, and different country puzzles no longer collapse by genre. Close calls include survey scoring polarities (kept together) and Pente with captures (separate).

Check tests/platform/families.test.ts for membership invariants and tests/e2e/platform.spec.ts for browser navigation.
