# Content and validation ledger

| Game                          | Baseline                     | New scope                                               | Validation and remaining work                                                                                                                               |
| ----------------------------- | ---------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scale Shift                   | 0                            | 5,008 subject-and-model pairs in 18 models and 5 topics | Two languages, dated statistics and explicit units. 93 rows excluded for repeated labels within a kind in either language. Template variety remains finite. |
| Word Groups                   | 16 EN, 12 ES                 | 28 EN, 24 ES                                            | Original boards, 4 distinct sets of 4 words, tested both structurally and by solving. Ambiguity still needs player review.                                  |
| Both survey games             | 40 shared sheets             | 40 sheets                                               | Hand-assigned bands. Replay uses unused prompts first and oldest completed prompts after exhaustion. Shared sets bypass this rotation.                      |
| Graph Forecast and Trend Draw | WDI snapshot of 7,615 series | Same source                                             | Additional per-year feedback and input handling. No extra series claimed.                                                                                   |
| Theme Strands                 | 12 EN, 8 ES                  | Same boards                                             | Legal action indexing, exhaustively compared against path generation along tested solution sequences.                                                       |

See [audit](GAME_QUALITY_AUDIT.md) for all other baselines. Other games have no new content in this iteration.

## Refresh workflow

Scale Shift uses the existing local snapshot at src/games/order-of-magnitude/questions.json and the transparent conversions in src/games/scale-shift/questions.ts. No new data service or external key. The upstream [data log](GAME_EXPANSION_DATA.md) records November 2026 measurements, coverage and known pitfalls. Attribution follows each answer to its underlying Wikidata item or WDI indicator. Population, GDP, tourism and airline records use the year of observation. Physical dimensions are snapshot values. An estimated or rounded source value remains approximate in every model.

1. In a separate worktree, refresh the existing upstream caches with tools/fetch-worldbank.ts, fetch-sizes.ts and fetch-magnitudes.ts. Run their generate-stats.ts, generate-sizes.ts and generate-magnitudes.ts counterparts in dependency order using npx tsx. Review upstream metadata, dataset-specific exceptions and terms before redistributing any new snapshot.
2. Check schema, stale dates, label collisions, changes to values, inappropriate prompts, bilingual unit labels and spot references. Run Vitest over order-of-magnitude, scale-shift and tests/platform/content-version.test.ts.
3. Keep the v1 source mapping frozen for saved trios and invitations. The checksum guard will fail if the file changes. Introduce a versioned reader with old-pack support and migration tests before accepting a refresh. Do not simply replace the checksum.
4. Only release after the production build and browser tests pass. No automatic upstream overwrite is scheduled.

Question IDs combine kind and entity ID because an entity can supply more than one measurement. Questions are lazy with the game. Difficulty filters by familiarity, using the existing Wikipedia sitelink and World Bank population tiers. Unlimited draws without replacement within the selected pool until depleted, then reuses the oldest eligible records. Daily selection is seeded independently. Tests cover a full year without duplicate records. This does not imply 5,008 independent reasoning strategies.

## Practice and prompt selection

Category Letters retains 56 categories. All classic letters in each language have at least twelve categories with known responses. Version 1.1 draws fresh supported categories before reusing them. The optional full alphabet can still require free answers and votes. Pre-1.1 saves keep their original deal algorithm and cannot generate a new-format invitation. New invitations encode the seed and options. Preserve category order, letter pools and bot draws or add a new invitation version.

Quiz Arcade retains 18 quizzes and World Quiz retains 21. Untimed practice preserves found items and retries the remaining ones. A player can skip to this practice path after giving up. Practice and friend rounds award no achievements or profile results. Their links depend on stable quiz definitions and seed order. Future changes to those definitions need an invitation migration.
