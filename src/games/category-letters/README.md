# #203 Category Letters

The category-list word race made popular online by Scattergories-style sites (generic name;
original lists, art and sound): roll a letter, fill the list before the timer ends, and only
answers nobody else wrote score.

| File                                                                         | Role                                                                   |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `categories.ts`                                                              | 16 classic categories with separate English and Spanish answer lists   |
| `engine.ts`                                                                  | Pure rules: die, lists, bots, key letter, votes, duplicates, scoring   |
| `ai-adapter.ts`                                                              | `GameEnvironment` (one round vs bots) and agents                       |
| `CategoryGame.tsx` + module CSS                                              | Menu, die roll, timed list, hand-overs, review and votes, final scores |
| `Game.tsx`                                                                   | Achievements                                                           |
| `HowToPlay.tsx`, `i18n.ts`, `sounds.ts`, `manifest.ts`, `assets/preview.svg` | Rules, strings, sounds, metadata, art                                  |

## Specification

### Ruleset (`category-letters-classic`)

- **Letter die**: English A–W without Q, U, V, X, Y, Z (20 faces, like the classic die); Spanish
  without K, Ñ, Q, U, W, X, Y, Z. "Whole alphabet" adds every letter (Ñ in Spanish). A letter is
  not repeated within a game while fresh letters remain.
- **List**: 6, 9 or 12 categories drawn from 67 in ordinary new tables (the 51 survey categories of
  #201/#202 plus 16 classics: names, cities, countries, things that fly, verbs, adjectives…).
- **Timer**: 1:00, 1:30, 2:00 or 3:00. Lists are handed in when it ends or with "I'm done".
- **Key letter**: accents folded (Ñ kept), leading articles ("the/a/an", "el/la/los/las/un/una…")
  skipped.
- **Validation**: answers in the bank (either language) are valid. Unknown answers go to a vote:
  the bots accept an answer when it looks like a word (letters only, three or more, a vowel, no
  letter tripled) — **simplification:** they cannot judge meaning. When another human is at the
  table, the humans' vote replaces the bots'. The author never votes on their own answer.
- **Scoring**: 1 point per valid answer that nobody else gave in that category; matching answers
  (same key after normalizing case, accents, articles, plurals, spacing) score 0 for everyone.
  Optional alliteration bonus: +1 per further word that starts with the letter.
- **Rounds**: 1, 3 or 5; highest total wins (ties shared).

### Bots

Up to five bots answer from the bank, only with answers that start with the letter. Easy bots
fill about 45% of the list and prefer the most familiar answers (so they collide often); normal
about 72%; sharp bots about 92% and prefer rarer answers. Their lists stay hidden until review.

### Modes

Vs bots (1 human), shared device (2–4 humans, with or without bots, hidden hand-overs), Watch the
AI (an original-thinker agent fills a list live). Resume restores the current stage, the draft and
the time left.

### Save format

`saveSlot` schema 1: `{ state, draft, remainingMs, settings, names }`; `state` validated by
`isValidState`. Hiding the page pauses the roll and the clock. Leaving a timed turn saves the draft and unused milliseconds. In a party the returning player must first confirm the handover. Review votes survive a return to the menu.

### AI interface

Single-player round vs bots; config `{ lang?, bots?, skill?, size? }`. The list is filled in
order: actions `a:<answer>` (a known answer for the current category with the letter) or `skip`.
Reward: points / list size. Agents: random, obvious answers, original thinker.

### Tests

`tests/game.test.ts` (bank coverage for every die letter in both languages, key letter, word
check, alliteration, duplicates and votes, multi-round letters and bot answers, original beats
obvious, achievements, adapter contract), `tests/ui.test.tsx` (solo round with review, two humans
with the timer, watch mode), `tests/e2e/games/category-letters.spec.ts`.

### Version 1.1

The classic die now deals categories with a known answer for the rolled letter. Unused supported categories have priority. Older full alphabet deals can still require free responses and table votes for sparse letters. Previous saves retain their deal algorithm. Share a new table from its results screen to replay the same seed and options without sending player names or typed answers. Watching or joining an invitation leaves your saved table alone.

### Version 2 tables

Version 2 games draw from 67 bilingual topics. The ten additions use the shared survey expansion.
When a letter has only alternative spellings or synonyms, bots may use one of those alternatives.
Version 1 invitations, fixed `deal` links and the AI adapter retain 57 topics and their bot draws.
Older saves without a version use the original shuffle. Versions are stored in the save and the
`table` link. Unknown versions are rejected. Keep the pool order and weighted answers stable.
See [legacy fixtures](../../../tests/platform/category-deals.test.ts) for five-round examples.

### Version 3 tables

Version 3 whole-alphabet games use 83 topics. [The 16 extra topics](alphabet.ts) give each English and Spanish initial at least 12 eligible categories with an example. Version 3 invitations require the whole-alphabet option. A fixed `deal` or an existing invitation keeps its own version. Check [the engine tests](tests/game.test.ts) before changing any pool.

After all lists are handed in, expand a category during review to see up to three examples for its letter. At a table with three or four humans, each other person can cast, revise or withdraw an open vote on a disputed answer. A majority of votes cast decides. A tie keeps the initial ruling, including older saved decisions. The device does not authenticate voters.

If a table is unfinished, starting another offers cancel, practice or replace. Practice and its rematches leave the saved table and profile results alone. Changing menu settings alone also preserves the unfinished table.

### Version 4 tables

Version 4 tables retain the 83-topic v3 deal. After a round is dealt, if bots have taken every listed answer to a prompt, they leave one normalized answer unused. A prompt with a single listed answer can therefore have no bot entries. This reduces difficulty on rare letters. Human duplicates still cancel, players can suggest unlisted answers and voting still applies. The adjustment uses separate randomness so subsequent topics stay stable. Existing v1–3 links and saves retain their old bot behavior. Exercise the same seed across versions in `tests/game.test.ts` before revising this rule.

Run `node --import tsx tools/check-category-bots.ts` to sample 100 matching seeds per initial. Each JSON line reports the number of prompts with one answer, prompts fully covered by bots, and total bot entries. A sharp decrease in entries indicates fewer opportunities for competition. See the [content ledger](../../../docs/GAME_CONTENT_EXPANSION.md) for the v3 and v4 measurements.

### Version 5 tables

New tables use [reviewed examples](reviewed.ts) and reward broader vocabulary. The standard pool has 67 topics and the full alphabet has 83. Unused supported categories come first. Within each tier, categories with multiple listed answers take priority. Both modes use the v4 bot reservation rule. Incorrect surveyed examples default to rejection and another person can still vote. The [content log](../../../docs/GAME_CONTENT_EXPANSION.md) records the first-round comparison across both languages and the remaining rare-letter gaps.
