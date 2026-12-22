# Content and validation ledger

| Game                          | Baseline                                                     | New scope                                                | Validation and remaining work                                                                                                                               |
| ----------------------------- | ------------------------------------------------------------ | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scale Shift                   | 0                                                            | 10,016 subject-and-model pairs in 35 models and 5 topics | Two languages, dated statistics and explicit units. 93 rows excluded for repeated labels within a kind in either language. Template variety remains finite. |
| Word Groups                   | 16 EN, 12 ES                                                 | 44 EN, 44 ES                                             | Original boards, 4 distinct sets of 4 words, tested both structurally and by solving. Ambiguity still needs player review.                                  |
| Both survey games             | 41 sheets with 2,068 answers                                 | 51 sheets with 2,544 answers                             | 425 added in v2, net 51 more in v3. The earlier audit missed the bread sheet. Counts exclude aliases.                                                       |
| Category Letters              | 57 topics in the original code                               | 67 standard, 83 full alphabet in v5                      | Ten survey topics in v2. Sixteen more topics in v3 support 12 entries for each letter.                                                                      |
| Quiz Arcade                   | 18 quizzes with 389 items                                    | 26 quizzes with 539 slots                                | Six fixed quizzes and two seeded arithmetic quizzes. Slots include distractors.                                                                             |
| World Quiz                    | 21 quizzes                                                   | 30 quizzes                                               | 182 capital clues and 115 regional flag slides. These reuse existing countries and images.                                                                  |
| Graph Forecast and Trend Draw | WDI snapshot of 7,615 series                                 | Same source                                              | Year controls, observation tables and unfinished drafts.                                                                                                    |
| Plot the Point                | 18 indicator pairs                                           | 28 pairs                                                 | All pairs have at least 20 playable years with at least 60 countries. Existing World Bank snapshot.                                                         |
| Equation Guess                | 16,445 equations                                             | 21,970 equations                                         | Seven adds 5,525 answers in endless play. The six and eight character lists and daily sequence are unchanged.                                               |
| Theme Strands                 | 12 EN, 8 ES                                                  | 32 EN, 32 ES and 260 extra Spanish hint words            | Added 44 original word pools and generated layouts. Checked spelling, full coverage, adjacency, spanning, crossing and solver completion.                   |
| Caption Battle                | 8 illustrated scenes and 32 bot captions per language        | 16 original scenes, 104 captions per language            | At least six distinct choices per scene. English and Spanish descriptions for screen readers.                                                               |
| Price Check                   | 1,149 price records, 377 with a supplied Spanish description | 1,088 Spanish descriptions and 48 launch configurations  | 711 added descriptions. 61 records lack both descriptions. Three practice decks use 27 manufacturer announcements.                                          |
| Size Sense                    | 5,716 snapshot rows                                          | 80 comparisons per seed                                  | Five disputed heights retired in stages. All prior IDs retained.                                                                                            |
| Year Guess                    | 5,367 events                                                 | 51 bilingual clue revisions and 80 comparisons per seed  | Five-event timed practice and clearer repeated names. [Sources and refresh instructions](../src/games/year-guess/README.md).                                |
| One-Star Landmarks            | 137 places and 137 review sets                               | 137 places and 185 sets per language                     | 28 alternate visits and 20 trip reviews. Three lines each in English and Spanish.                                                                           |
| Order of Magnitude            | 5,101 source records                                         | 5,032 eligible before difficulty                         | 69 excluded for colliding labels. Source offsets stay stable.                                                                                               |
| Rough Guess shared bank       | 6,642 finite facts plus city pairs                           | 6,581 finite facts plus city pairs                       | 61 excluded after matching kind, year and normalized name in either language. This bank also feeds Clue Ladder, Closest Call and Fact Match.                |

See the [audit](GAME_QUALITY_AUDIT.md) for unchanged counts. No external data or new photographs were imported in the second pass. Rotating a pool, adding date controls, or varying a seed does not add source items.

## Selection and validation in the second pass

- The first Caption Battle expansion added four SVG scenes. The moon delivery, cactus with a balloon, duck under a cloud and tiny trophy illustrations use the existing component's original drawing style. At that checkpoint all 12 scenes had six bot lines in each language. Tests fill all six bot seats in every scene and validate lengths, descriptions and duplicate handling. Version 1.1 changes seeded scene selection. A party saves its setup only. Human hosts advance the gallery at their own pace.
- One-Star Landmarks selects alternate visits by week or seed. Both languages are checked for repeated lines and answer leakage. Regional and difficulty filters have exhaustion tests. Human review of cultural nuance and clue difficulty remains open. Add a new review under its existing place ID in `one-star-landmarks/reviews.ts`, then rerun the engine and browser tests.
- Numeric questions retain their original data offsets for saves. The hard merged bank includes 525 eligible cities before pairing. A city distance is a calculation from coordinates. Histories retain finite facts separately from up to 2,500 recent city pairs in Rough Guess and Clue Ladder. These are bounded pools. New eligible draws and retroactive daily deals can differ from earlier builds, including later rounds of a resumed run. The separate Scale Shift v1 mapping is unchanged.
- Price Check keeps 1,149 historical prices, with 277 photo entries. The Wikidata P2284 snapshot spans 1854–2026. A local pass counted 1,149 unique source IDs. Descriptions use 377 supplied Spanish strings, 418 new pattern-based translations, and 293 additional translations including the numbered volume series. The remaining 61 have no text to translate. Proper titles can stay in their source language. Tests compare category, currency, year, displayed name and description in each language, and retain the original translations. Check `price-check/descriptions.ts` and `descriptions.es.json` against changed source text on refresh. The reveal includes direct links for all 190 credit entries with a licence URL. Currency labels refer to the displayed record year. Input accepts the record's code, common matching symbols or a bare number, with locale-specific grouping. The CPI adjustment is an estimate. Aerial Eye retains 365 photos. The existing credit checks do not constitute a new manual licence or price audit.
- Size Sense, Year Guess, Price Check, Aerial Eye, Number Line, Order of Magnitude and Equation Guess now retain the finite ID history and prefer the oldest eligible ID after exhaustion. Aerial Eye checks across categories before picking one. Fact Match still needs seven sufficiently separated values and can relax family priority to make a solvable board. Gap Graph uses the saved country index for line history. Bar selection and scatter chart generation still use bounded retries. Plot the Point prefers a different axis pair when available.
- Calendar practice in the 16 estimation games and five other daily games is generated by the current rules for dates from 1 January 2026 through yesterday on the device. It is not a historical snapshot. Changed datasets require versioned readers before future refreshes. The other new invitation links use the current generator and a seed with allowlisted settings. The original snapshots, authored questions, local simulations and classifiers remain finite.

## Refresh workflow

Scale Shift uses the existing local snapshot at src/games/order-of-magnitude/questions.json and the transparent conversions in src/games/scale-shift/questions.ts. No new data service or external key. The upstream [data log](GAME_EXPANSION_DATA.md) records November 2026 measurements, coverage and known pitfalls. Attribution follows each answer to its underlying Wikidata item or WDI indicator. Population, GDP, tourism and airline records use the year of observation. Physical dimensions are snapshot values. An estimated or rounded source value remains approximate in every model.

1. In a separate worktree, refresh the existing upstream caches with tools/fetch-worldbank.ts, fetch-sizes.ts and fetch-magnitudes.ts. Run their generate-stats.ts, generate-sizes.ts and generate-magnitudes.ts counterparts in dependency order using npx tsx. Review upstream metadata, dataset-specific exceptions and terms before redistributing any new snapshot.
2. Check schema, stale dates, label collisions, changes to values, inappropriate prompts, bilingual unit labels and spot references. Run Vitest over order-of-magnitude, scale-shift and tests/platform/content-version.test.ts.
3. Keep the v1 source mapping frozen for saved trios and invitations. The checksum guard will fail if the file changes. Introduce a versioned reader with old-pack support and migration tests before accepting a refresh. Do not simply replace the checksum.
4. Only release after the production build and browser tests pass. No automatic upstream overwrite is scheduled.

Question IDs combine kind and entity ID because an entity can supply more than one measurement. Questions are lazy with the game. Difficulty filters by familiarity, using the existing Wikipedia sitelink and World Bank population tiers. Unlimited draws without replacement within the selected pool until depleted, then reuses the oldest eligible records. Daily selection is seeded independently. Tests cover a full year without duplicate records. Both packs use the same 5,008 measurements. Original applies 18 models. [Resource Planning](../src/games/scale-shift/resources.ts) applies 17 more across 15 measurement kinds. The rates in the new scenarios are hypothetical and stated explicitly. Each answer uses the original dated value and attribution. No additional source data was imported. Daily play remains on Original.

## Practice and prompt selection

Category Letters v1 has 57 categories, counted from 41 survey sheets and 16 classics. The initial inventory undercounted by one. All classic letters in each language have at least twelve categories with known responses. Version 1.1 draws fresh supported categories before reusing them. The optional full alphabet can still require free answers and votes. Pre-1.1 saves keep their original deal algorithm and cannot generate a new-format invitation. New invitations encode the seed and options. Preserve category order, letter pools and bot draws or add a new invitation version.

Quiz Arcade and World Quiz now practise only missed items. Each retry removes solved targets, keeps distractors and allows unlimited mistakes in pick quizzes. The timer and watch mode pause in hidden tabs. Practice and friend rounds award no achievements or profile results. Quiz IDs and the order of items within each original quiz are unchanged. New IDs are playable from the menu immediately and join the featured rotation on 1 January 2027.

## Compatibility and new material after 4a13e9f

- The calendar manifest in `src/games/shared/daily/packs.ts` registers 21 games. New links include a pack tag. Older untagged dates resolve to the canonical pack for that date. Unknown versions and invalid or future dates offer a return link without mounting the live game. The manifest does not store historic datasets. Keep older readers when changing data. The opening fixtures in `tests/platform/daily-packs.test.ts` guard selected deals and RNG state, not the text of every clue.
- Plot the Point and One-Star Landmarks use the original daily rules through 31 December 2026. Their second packs start the following day. The new pairs and reviews are already available in endless play. The landmark tests preserve both languages at the boundary, including the first line at each of five stops and the effect of resuming after a wrong guess.
- Survey bands are original editorial estimates. Category Letters v1 still imports the original sheets. The ten new sheets in `extra-sheets.ts` apply to new unlimited and local party runs. From 1 January 2027, each seven-day cycle deals 49 different prompts, rotating two out so the full pool appears over two cycles. Unversioned seed links and v1 indices 0–40 retain the original bank. Shared runs containing indices 41–50 use v2. Avoid reordering either source.
- The Theme Strands generator seeds each board by its position. Append new themes, run `node --import tsx tools/generate-strands.ts`, format the generated file and verify existing rows and paths did not change. Board links use language and one-based position, since many internal IDs reveal the theme. The original 12 English and 8 Spanish boards keep their daily order through 2026. The 24-board cycles start on 1 January 2027 with the new airport puzzles.
- Rebuild Equation Guess with `node --import tsx tools/generate-equations.ts`. Preserve the existing arrays exactly. The generator enumerates nontrivial equations with exact fractions. Each entry is independently checked by the gameplay validator. Seven computes its answer count from visible marks and accepts valid guesses outside the answer bank.
- Fact Match checks each eligible family for a chain of seven sufficiently separated numbers. All 103 easy, 151 normal and 339 hard families tested yielded playable boards. Gap Graph keeps alternating line and bar questions past the twelve-round history limit. Plot the Point checks unseen target sets before reusing one. These changes supersede the selection notes in the second pass above.
- Year Guess retains all original event IDs and dates. The clue revisions apply to old saves and archived rounds too. Tests guard the exact normalized prompt within each kind and language. This is a structural check and does not guarantee that all events are easy to identify.
- These additions use existing data, original writing and the reference checks linked above. Further human review is needed for clue difficulty, regional vocabulary, alternate survey spellings and the balance of peer estimates. The invitation tests establish local behaviour only.

## Fourth pass after 4398dce

### Price Check

The original 1,149 price records and their indices remain unchanged. The new `launch-v1` practice deck in [launch.ts](../src/games/price-check/launch.ts) has 24 named US configurations from 11 announcements over 2001–2022. Some refer to devices also present in the original dataset. A seeded shuffle deals four sets of six without replacement. Keep the order, seed algorithm, descriptions and price points stable for version 1. Add a new reader version before replacing rows.

The historical snapshot is a record of what the data contained. It does not consistently identify the launch offer. Two examples now name Wikidata in the question and explain the comparison on reveal.

- The Wii entry Q8079 records $279.99. [Nintendo's US announcement](https://www.nintendoworldreport.com/pr/12050/official-wii-launch-details) lists $249.99.
- The PS5 Digital Edition entry Q96219224 records $399. [Sony's US announcement](https://blog.playstation.com/2020/09/16/playstation-5-launches-in-november-starting-at-399-for-ps5-digital-edition-and-499-for-ps5-with-ultra-hd-blu-ray-disc-drive/) lists $399.99. Launch practice uses the advertised value.

Review other entries by territory, year, model, tax and bundle before treating them as comparable. Configuration-specific prices belong in the sourced deck. No automated refresh of the historical scores is enabled.

### Commons records and photo rotation

The [checker](../tools/check-photo-credits.ts) compares filenames, author, required attribution text when supplied, licence name and licence link with current Commons metadata. Run `node --import tsx tools/check-photo-credits.ts` with network access and curl. Review mismatches. The optional `--apply-attributions` flag fills absent attribution lines on matching entries. Review any resulting diff and run the read-only check again. Manual author review included the [OUYA derivative](https://commons.wikimedia.org/wiki/File:OUYA-Console-set-h.png). Rechecking found 365/365 Aerial Eye and 277/277 Price Check entries matching. Metadata agreement leaves individual licence obligations and the suitability of each photo for human review.

Aerial Eye has 365 place IDs but 364 source files. Milan and Sforza Castle use the same picture. Endless play now prefers unseen files, then unused targets, then the least recently shown eligible file. On a fresh hard all-category run with full history the first 364 views are distinct. Daily deals still ignore personal history.

### Calendar regression coverage

[Calendar tests](../tests/platform/daily-packs.test.ts) exercise all 16 estimation games through a complete daily on days 364 and 365, including intermediate serialized states, both language datasets and final results. Compare the snapshots before accepting changes. These fixtures sample the transition between 2026 and 2027. They cannot establish linguistic quality or freeze every date.

### Category Letters

Version 2 introduced the expanded standard table. The new topics cover school bags, footwear, sewing, parks, boats, baked goods, tools, bathrooms, the stage and board games. These reuse the survey expansion. Counting alternatives as separate accepted spellings gives 511 English and 560 Spanish forms across those ten categories. They are not another set of 425 newly written answers. Bots can use an alternative when there is no primary answer with the rolled letter. For example, the Spanish workshop topic accepts _berbiquí_ with or without the accent.

Version 1 invitations, fixed seeds and old saves keep the original 57 topics. The [compatibility tests](../tests/platform/category-deals.test.ts) were recorded before expanding the pool. Recheck both readers and the AI adapter before changing category order, support filtering, recognition, bot draws or the letter sets.

## Fifth pass after 016a0e5

### Price Check

The 1,149-row historical bank is unchanged. The two additional notes explain why a US inflation comparison would mislead players. Both questions use the stored dollar value and identify it as a snapshot entry.

- Q170325 pairs the price with 2004. [Sony's North American release announcement](https://sony.mediaroom.com/2005-02-03-PSP-PlayStation-Portable-Set-to-Release-on-March-24-Across-North-America) describes the $249.99 US Value Pack for March 2005.
- Q172742 pairs $199.99 with 1983. [Nintendo's company history](https://press.nintendo.com/CompanyHistory) distinguishes the Japanese Famicom in 1983 from the North American NES in 1985. The snapshot leaves the package unidentified. Its dollar figure remains unverified for a specific US bundle.

The portable collection `p1` adds 12 configurations dated 2001–2023. [The price table and source links](../src/games/price-check/launch.ts) cover the iBook, two iPod shuffle capacities, PSP Value Pack, two iPhone capacities, MacBook Air, PSPgo, Galaxy Fold, Surface Laptop Go, blue Switch Lite and PlayStation Portal. The blue model has its own date. The ten announcements capture configuration, terms and US prices. The original 24 configurations and their seeded order stay fixed. A portable seed gives two disjoint sets of six. Use a new version for future changes.

### Word Groups and Theme Strands

- [Word Groups](../src/games/word-groups/puzzles.ts) gains eight English boards (29–36) and twelve Spanish boards (25–36). The 80 groups cover 320 tiles. Each language now has 36 boards, compared with 16 and 12 at baseline. All are available from the picker. Daily play keeps the old rotation through December 2026 and starts the 36-board cycle on 1 January 2027. The solver follows the authored grouping. It cannot certify that no alternative grouping makes sense.
- [Theme Strands](../src/games/theme-strands/dictionary.ts) adds 260 reviewed Spanish bonus words. Candidate paths came from the existing grids and local vocabulary. The game ships the curated list without loading another vector model. The hint dictionary grows from 4,259 to 4,519 distinct folded forms. Tests verify all 260 against board paths, with 19–95 new words per fresh Spanish grid. Found paths can reduce those counts during play. Rules 1.1.0 adds legal moves, which can change agent choices. Board IDs, answers and saved states are compatible.
- The [calendar suite](../tests/platform/daily-packs.test.ts) checks seven dates across all 16 games. Those are reproducibility fixtures. They do not independently establish the accuracy or rights status of every underlying record.

### Related words and hints

Run `node --import tsx tools/check-semantic-games.ts` against the local English and Spanish vectors. It checks all 332 English and 317 Spanish Word Rank secrets and all 292 English and 228 Spanish Word Warmth secrets. To review wording, add `--review` and redirect stdout to a private local file. Each JSON line contains a secret and either nine successive hints or its ten nearest neighbours. Do not publish that output. Word Rank follows the existing rank rule even when the strongest association is another sense of the word. Sample cases include “apple” and “intel”, “fork” and “creek”, and “ancla” and “anclada”. Check associations with players before modifying shared scores or seeded choices.

## Sixth pass after 93025da

### Price Check

[The price and source table](../src/games/price-check/launch.ts) adds the `g1` practice collection. Six manufacturer announcements from 2021–2025 support 12 US configurations, including separate accessories and bundles. Each seed deals two disjoint sets of six. The three collections have 48 configurations across 27 announcements. These counts describe offers, so two configurations can share a product family. Neither the 1,149 historical records nor the two older practice orders changed.

Nine historical records now distinguish the scored amount from specific advertised offers. Five additions follow. The first two omit the inflation estimate because the dates differ.

- Q115162661 has $199 and 2022. [Analogue's Duo preorder announcement](https://www.analogue.co/announcements/duo-preorder-may-19-2023) offers the console for $249 in May 2023.
- Q94397518 pairs $59.99 with 2013. [Nintendo's US listing for Paper Mario: The Origami King](https://www.nintendo.com/us/store/products/paper-mario-the-origami-king-us-110720/) dates the game to July 17, 2020.
- Q48965915 has $190. [Analogue's Super Nt announcement, page 11](https://assets.analogue.co/press/7-Super%20Nt/%2AIntroducing%20Super%20Nt.pdf#page=11) specifies $189.99 for the black model.
- Q60749019 has $190. [Analogue’s Mega Sg press sheet, page 17](https://assets.analogue.co/press/6-Mega%20Sg/%2AIntroducing%20Mega%20Sg.pdf#page=17) lists the console at $189 for shipment in April 2019. The controller has a separate line.
- Q106764042 has $99. The description of [Evercade’s November 2021 launch trailer](https://www.youtube.com/watch?v=GTvp_vgdmFg) gives a starting price of $99.99. The record leaves the bundle unspecified.

The Q172742 package is still unresolved. Keep its recorded wording until a primary source ties a particular bundle to the record.

### Category Letters

[The full alphabet extension](../src/games/category-letters/alphabet.ts) adds 16 authored topics with 189 English and 193 Spanish examples. Every one of the 26 English and 27 Spanish initials now supports at least 12 distinct topics when playing a new whole-alphabet game. Earlier versions have smaller banks. Even supported letters can have very few alternatives per topic, particularly Ñ. The examples appear only on request during review. Players can accept a regional word the bank lacks.

Vocabulary checks included [ñandutí](https://dle.rae.es/%C3%B1andut%C3%AD), [ñapa](https://dle.rae.es/%C3%B1apa), [ñora](https://dle.rae.es/%C3%B1ora), [ñame](https://dle.rae.es/%C3%B1ame) and the [regional use of ñaño](https://www.asale.org/damer/%C3%B1a%C3%B1o). Place and plant references include [Ñuble](https://www.gob.cl/regiones/region-de-nuble/), [Ñuñoa](https://nunoa.cl/nunoapatrimonial/historia-hoy/) and [ñire](https://www.argentina.gob.ar/sites/default/files/informe_final_ccs_bap_20160712.pdf#page=43). These are examples of usage. Native-speaker playtesting and review of duplicate scoring on rare initials remain open.

### One-Star Landmarks

[Trip v1](../src/games/one-star-landmarks/tours.ts) adds 20 original fictional visits to existing places, with three progressive clues per language for 120 new lines. Each of four trips includes a stop from every region and a fifth stop from the remaining pool. No stop repeats across the four trips for a given seed. The code names the seed and trip index. Freeze row order and region assignments for v1. The 137 places, daily schedule and ordinary endless review selection are unchanged. Tests check repeated lines and distinctive answer words. Humor and difficulty still need playtesting in both languages.

## Seventh pass after c013c74

### Year Guess and Size Sense

The two comparison modes reuse the local Wikidata snapshots. They add no source rows. Each game deals 80 pairs per seed across eight sets. Each set visits ten groups once. The shared [dealer](../src/games/shared/daily/comparisons.ts) excludes repeated IDs and label matches in either language across sets for that seed. Other seeds may overlap. The reveals link to the source records. Preserve the v1 source order and eligibility rules for shared links.

- [Year Guess](../src/games/year-guess/comparisons.ts) compares events of one type. Historical pairs use 8–250 years of separation. Other types use 3–100 years. Four-digit years in titles are excluded. The gap skips year zero.
- [Size Sense](../src/games/size-sense/comparisons.ts) compares like dimensions in the same family. The larger value is 1.2–8 times the smaller. Recheck individual heights, labels and model variants before broadening coverage.
- [Altamira Q133575](https://www.wikidata.org/wiki/Q133575#P2048) entered the statue pool through a broader monument classification. The 22.5 m measurement does not identify a specific statue. Seven 2026 day indices retain a target or reference with a warning and a generic marker (32, 104, 122, 215, 243, 304, 346). The 2027 replay previously selected it on days 489, 582, 628, 695 and 704. All five now use eligible alternatives. Stored scores and original indices remain unchanged.

### Price Check

- [SNES Q183259](https://www.wikidata.org/wiki/Q183259#P2284) records $199 in 1991. The [Times-News, 6 June 1991](https://tfpl.sfo2.digitaloceanspaces.com/Newspapers/Times-News_TN499/PDF/1991_06_06.pdf#page=23) reported a planned US price of $199.95. This was an advance report. The game makes no claim that the record names a specific retail package.
- The [Astro City Mini V record](https://www.wikidata.org/wiki/Q114713194#P2284) in the bundled snapshot is $180 in 2022. [SEGAbits, 19 October 2022](https://segabits.com/blog/2022/10/19/limited-run-games-announces-astro-city-mini-v-western-release-super-zaxxon-bonus-game-added/) reported Limited Run preorders at $159.99 for the console and $199.99 with the Style Kit. Neither proves which offer the snapshot meant. The original product page could not be verified.
- Both use the recorded amount for scoring and label the second source as contemporary coverage after the guess. These bring the number of annotated entries to 11. Neither changes the separate launch decks.

### Category Letters

One human, three sharp bots, 12 categories and the first 100 seeds dealing each listed initial give 1,200 prompts and 3,600 possible bot entries per row. A covered prompt means the bots had used every distinct normalized listed choice before the player could type. People can also propose unlisted responses. This measures the local answer bank, not actual player acceptance or win rates.

| Initial | v3 covered | v4 covered | v3 bot entries | v4 bot entries |
| ------- | ---------: | ---------: | -------------: | -------------: |
| ES Ñ    |      1,138 |          0 |          3,308 |            349 |
| EN X    |      1,100 |          0 |          3,319 |            277 |
| ES X    |      1,098 |          0 |          3,306 |            279 |
| ES W    |      1,148 |          0 |          3,333 |            353 |
| EN A    |        696 |          0 |          3,337 |          1,658 |

Across all 53 initials the same [replay](../tools/check-category-bots.ts) produced 63,600 prompts. Of these, 29,653 had only one listed answer. The v3 bots covered all answers on 37,638 prompts and filled 175,798 slots. The v4 bots covered all answers on zero prompts and filled 83,033 slots. These samples give each initial equal weight.

The [v4 rule](../src/games/category-letters/engine.ts) removes one normalized answer from all bots when needed, using an independent random stream. In categories with a single listed response, all bots pass. This tradeoff needs player testing and further vocabulary work. The v3 deals and earlier versions remain playable.

### Word puzzles

- Word Groups adds eight boards in each language (37–44) and 16 post-solve explanations. There are now 88 boards and 352 distinct four-word solutions. Structural checks cannot exclude all plausible alternatives.
- Theme Strands adds grids 25–32 in each language. All 64 have complete non-crossing solutions. The new themes cover aquariums, metalworking, baking, bees, maps, trains, archery and earthquakes. Keep the [generator](../tools/generate-strands.ts) append-only. The seed includes position.
- Both pickers and numeric invitations offer the new puzzles immediately. Their daily rotations retain the existing 2026 and 2027 assignments. In January 2028 Word Groups starts a 44-board cycle and Theme Strands starts a 32-board cycle per language.
- Word Rank offers an optional filter on the existing vocabulary. Original ranks, normal guesses and the classic hint path are unchanged. An indirect hint skips any word containing the entire target after accent and case folding. It can therefore be farther away than the usual halfway point.

### Reviewed Category Letters tables and survey prompts

Category Letters v5 adds [66 English and 37 Spanish examples across 38 categories](../src/games/category-letters/reviewed.ts). Standard play uses 67 topics. The full alphabet uses 83. Within each tier of unused or previously seen supported categories, the game shuffles topics and favors those with multiple distinct normalized answers. The v4 bot reservation rule also applies on standard v5 tables. Players may still overrule a disputed answer. Older saves, invitations and fixed seed behavior remain unchanged.

On the same first-round seeds as above, the new rule changes which topics appear. Of 63,600 prompts v5 dealt 7,400 with a single listed answer, down from 29,653. Three hard bots submitted 135,330 answers and completely covered zero prompts. These are simulated first rounds. The counts measure available choices, not player satisfaction. Less frequent topics can appear later in longer games.

| Initial | v4 single choices | v5 single choices | v5 bot entries |
| ------- | ----------------: | ----------------: | -------------: |
| EN W    |               565 |                 0 |          2,725 |
| EN X    |             1,100 |               600 |          1,422 |
| EN Y    |             1,015 |                 0 |          2,380 |
| ES W    |             1,000 |               600 |          1,161 |
| ES X    |             1,100 |               600 |          1,522 |
| ES Y    |             1,109 |                 0 |          2,390 |
| ES Ñ    |             1,000 |               800 |            791 |

New regional and technical examples include [Ñiquén in Chile](https://www.bcn.cl/siit/reportescomunales/comunas_v.html?anno=2026&idcom=16303), [ñacurutú](https://www.argentina.gob.ar/sites/default/files/2021/07/if-2021-60414215-apn-scymamad.pdf#page=85), [ñandú petiso](https://www.argentina.gob.ar/sites/default/files/produccion_animal_no_tradicional-doc_0.pdf#page=76), [ñangapirí](https://www.asale.org/damer/%C3%B1angapir%C3%AD), [ñangotarse](https://www.asale.org/damer/%C3%B1angotar), [xiao](https://www.metmuseum.org/art/collection/search/500629) and [XPath](https://www.w3.org/TR/xpath-10/). [INEGI](https://www.inegi.org.mx/app/areasgeograficas/?ag=31050) identifies Yucatán as a state. The new city list uses other Y examples.

[Five revised survey sheets](../src/games/shared/survey/revisions.ts) use new IDs with the original topic positions. Both surveys share the 51-sheet bank. The new answer lists apply to unlimited and party play and to daily games from 2027-01-01. The 2026 calendar, bare seeds, old saves and v1–2 links keep their original entries, with a correction after affected prompts. The v3 link selects the new bank. The same topic in older history still counts as seen. The estimates of answer frequency are editorial. Counts exclude aliases.

- Elements now has all 118 entries. The [IUPAC table](https://iupac.org/what-we-do/periodic-table-of-elements/) and [Spanish chemistry terminology](https://rseq.org/mat-didacticos/nombres-y-simbolos-en-espanol-de-los-elementos-aceptados-por-la-iupac-el-28-de-noviembre-de-2016-acordados-por-la-rac-la-rae-la-rseq-y-la-fundeu/) informed the review. The survey tests independently match the 118 English and Spanish display names from Quiz Arcade. Water and kryptonite no longer score in this version.
- [The UN regional report](https://digitallibrary.un.org/record/4025757/files/1387338EN.pdf?ln=en#page=95) and [map](https://www.un.org/geospatial/sites/default/files/files/documents/2020/May/2020_un_southamerica_om.pdf#page=1) inform the sovereign-country list and its geography note. It has 12 entries. Mexico and dependent territories are excluded.
- The [Smithsonian classification](https://naturalhistory.si.edu/visit/accessibility/audio-and-visual-description/insect-zoo-audio-description-tour) distinguishes arachnids from insects. Two insect entries replace spiders and scorpions. The weather and real marine animal lists also exclude fictional examples. Category Letters v5 excludes the same mistakes from automatic credit and bot choices.

### Two seeded Quiz Arcade decks

[Plan a garden and the delivery quiz](../src/games/quiz-arcade/scenarios.ts) add sixteen bilingual templates. Each deals eight slides with whole-number answers. Missed-item practice reuses the figures. Worked arithmetic appears after the round. Both decks open now, while the 2026 and 2027 featured choices remain unchanged across all 730 dates.

A sweep of 256 seeds per quiz gave 256 distinct decks in each. Across 2,048 slides per quiz there were 559 distinct garden prompts and 1,131 delivery prompts in each language. The figures repeat within finite bounds. A separate arithmetic evaluator checked 4,096 worked solutions. Preserve the seed order and version the IDs before changing either generator.

### Seven Size Sense landmarks

The question uses a short description of the measurement. The reveal explains the figures and links to the institution. Each first-column link points to the underlying Wikidata height statement. The [seven annotations](../src/games/size-sense/landmarks.ts) leave the stored values, historical scores and comparison IDs intact. These are reviews of existing rows.

| Subject                                                                  | Scored height | External check                                                                                                                               | Scope or discrepancy                                                                                                               |
| ------------------------------------------------------------------------ | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [Mother Ukraine in Kyiv](https://www.wikidata.org/wiki/Q142917#P2048)    | 108 m         | [National Museum of the History of Ukraine in the Second World War](https://www.warmuseum.kyiv.ua/en/about-us)                               | The museum reports 102 m. Wikidata has an unreferenced 108 m and separate claims of 62 m for the statue and 40 m for its pedestal. |
| [Paris replica of Liberty](https://www.wikidata.org/wiki/Q1454363#P2048) | 11 m          | [Ville de Paris](https://www.paris.fr/pages/5-choses-que-vous-ignorez-peut-etre-sur-la-statue-de-la-liberte-35789)                           | The city describes nearly 12 m. The revised label identifies the island.                                                           |
| [David in Florence](https://www.wikidata.org/wiki/Q179900#P2048)         | 5.17 m        | [Galleria dell’Accademia di Firenze](https://www.galleriaaccademiafirenze.it/opere/david-michelangelo/)                                      | The gallery lists 517 cm. Both languages name the sculptor.                                                                        |
| [Venus de Milo](https://www.wikidata.org/wiki/Q151952#P2048)             | 2.02 m        | [Musée du Louvre](https://collections.louvre.fr/ark:/53355/cl010277627)                                                                      | The Louvre gives 204 cm. The reveal reports both values.                                                                           |
| [Winged Victory](https://www.wikidata.org/wiki/Q216402#P2048)            | 2.45 m        | [Musée du Louvre](https://collections.louvre.fr/ark:/53355/cl010252531)                                                                      | The Louvre lists 328 cm for the statue and 564 cm overall. The snapshot does not establish a matching component.                   |
| [Sydney Opera House](https://www.wikidata.org/wiki/Q45178#P2048)         | 67 m          | [Sydney Opera House](https://www.sydneyoperahouse.com/sites/default/files/collaborodam_assets/tourism-sales-manual-december-2020.pdf#page=4) | The highest point is measured above sea level.                                                                                     |
| [St Peter’s Basilica](https://www.wikidata.org/wiki/Q12512#P2048)        | 136.6 m       | [Basilica di San Pietro](https://www.basilicasanpietro.va/en/faq/what-is-the-height-of-st-peters-dome)                                       | From the base to the cross, 136.57 m rounds to the stored height.                                                                  |

For a repeatable check use 2026-02-08 for Venus, 2026-01-05 for Sydney as the reference and 2026-03-22 for St Peter’s. Before a new snapshot, resolve which part each source measures and version any score changes.

The four disputed measurements for Kyiv, the Paris replica, Venus and Winged Victory are excluded as targets and as references in endless play and from 1 January 2028 (pack 3). The 2026 calendar keeps the original draw algorithm. The 2027 calendar keeps the earlier Altamira filter. Both older packs retain their scores and labels explaining the archived heights. For Kyiv as a reference, open 2026-10-27. The separate v1 comparisons omit the statue family.

### Year Guess timed practice

This mode reuses the 5,367-event source and existing bilingual clues. A run draws five events with the selected topic, era and difficulty. It excludes recent events when possible, using the existing endless history. Practice leaves that history intact. It adds a 20-second foreground clock per answer and a separate result summary, with no change to the untimed daily, endless or comparison schedules.

## Eighth pass — facts and aerial details

Fact Match uses existing price, science, world and distance facts for four boards with one submission each. The new challenge adds no factual claims. Aerial Eye adds 15 original target descriptions in each language and 15 hand-placed points across three five-photo sets. The local thumbnails are unchanged. Coordinates and distance scoring assume the entire image at a 380-pixel long edge.

| Existing photo and source page                                                                                    | Licence label reviewed for this selection |
| ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| [Q61](https://commons.wikimedia.org/wiki/File:WashMonument_WhiteHouse.jpg)                                        | Public domain                             |
| [Q107635](https://commons.wikimedia.org/wiki/File:ISS-65_Heaven_Lake,_Paektu_Mountain,_China_and_North_Korea.jpg) | Public domain                             |
| [Q168714](https://commons.wikimedia.org/wiki/File:Mount_Tambora_Volcano,_Sumbawa_Island,_Indonesia.jpg)           | Public domain                             |
| [Q172732](https://commons.wikimedia.org/wiki/File:Indianapolis-motor-speedway-1848561.jpg)                        | CC0                                       |
| [Q19520501](https://commons.wikimedia.org/wiki/File:Aerial_view_of_SoFi_Stadium_%28July_2022%29.jpg)              | CC0                                       |
| [Q116601](https://commons.wikimedia.org/wiki/File:Stadion_Yokahoma_-_Yokohama_-_Japonia_%28030902%29.jpg)         | Public domain                             |
| [Q16990](https://commons.wikimedia.org/wiki/File:Etna_eruption_seen_from_the_International_Space_Station.jpg)     | Public domain                             |
| [Q144880](https://commons.wikimedia.org/wiki/File:Zakynthos-nasa.png)                                             | Public domain                             |
| [Q49149](https://commons.wikimedia.org/wiki/File:Nantucket_NASA_2002.jpg)                                         | Public domain                             |
| [Q266698](https://commons.wikimedia.org/wiki/File:Karl%C5%A1tejn_5.jpg)                                           | Public domain                             |
| [Q34020](https://commons.wikimedia.org/wiki/File:Niue_ISS004.jpg)                                                 | Public domain                             |
| [Q697](https://commons.wikimedia.org/wiki/File:Nauru_satellite.jpg)                                               | Public domain                             |
| [Q155721](https://commons.wikimedia.org/wiki/File:LuftbildBrocken.jpg)                                            | Public domain                             |
| [Q31063](https://commons.wikimedia.org/wiki/File:Christmas_Island_STS007-5-299.JPG)                               | Public domain                             |
| [Q1297](https://commons.wikimedia.org/wiki/File:Chicago_Downtown_Aerial_View.jpg)                                 | Public domain                             |

Check the photo credit separately from the rights in a depicted building. The six [Arne Müseler](https://arne-mueseler.com/) credits reviewed for the regular game are [Q641556](https://commons.wikimedia.org/wiki/File:Italy_-_Verona_-_Arena.jpg), [Q320454](https://commons.wikimedia.org/wiki/File:Mexico_city_Estadio_Azteca_estadio_banorte_fifa_world_cup_2026_4.JPG), [Q179693](https://commons.wikimedia.org/wiki/File:National_Stadium_Warsaw_aerial_view_2.jpg), [Q1362211](https://commons.wikimedia.org/wiki/File:Arena_Pernambuco_Recife.jpg), [Q152633](https://commons.wikimedia.org/wiki/File:Hanover_stadium.jpg), [Q14862239](https://commons.wikimedia.org/wiki/File:New_national_stadium_tokyo_1.jpg). The Verona file requires attribution under [CC BY-SA 3.0 Germany](https://creativecommons.org/licenses/by-sa/3.0/de/). Also retain the requested credit on the [Nauru image](https://commons.wikimedia.org/wiki/File:Nauru_satellite.jpg). This is a partial rights review of the 365 photos.

## Eighth pass — crafting, drawing and deduction

| Game                 | Change                                                                                                                | Validation and limits                                                                                                                                                                                                                                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| #213 Sketch & Guess  | 183 added name entries across both languages, including irregular plurals and regional words                          | Counts are alias entries before accent folding. All 59 model classes retain their original primary labels. No folded alias belongs to competing classes.                                                                                                                                                                 |
| #214 Draw Telephone  | 32 authored situations per language, up from eight. With 59 subjects this yields 1,888 generated prompts per language | Every combination was checked for text length and named subject. Bot seats choose distinct opening subjects. The recognizer still draws only the subject.                                                                                                                                                                |
| #223 Endless Craft   | 491 → 539 elements, 883 → 979 recipes, 15 optional goals                                                              | Two recipes per addition. All earlier unordered pairs retain their results. All discoveries remain reachable from four basics within the recipe agent’s budget. Book 3 accepts schema 1 saves including attempts made before a combination existed.                                                                      |
| #225 Higher or Lower | 172 derived density cards                                                                                             | [Shared country data](../src/games/shared/world/meta.ts) stores rounded 2023 population estimates in thousands and total area in km². Multiply population by 1,000, divide by area and round to tenths. This is a calculation from existing estimates. The legacy Mix order and five-category achievement are unchanged. |
| #226 Mind Reader     | 66 → 100 everyday objects. Animals and classic stories retain 61 and 63 entries                                       | 224 targets overall, each with a distinct trait set within its world. All can be identified by answering according to the authored tags. These reflect typical examples and need human interpretation checks. The versioned AI pool changes seed selection. Human learning keeps previous keys.                          |

## Two US monuments

- [Bunker Hill, Q1009561](https://www.wikidata.org/wiki/Q1009561) retains 67 m. The [National Park Service measurement](https://www.nps.gov/articles/000/bhm-by-the-numbers.htm) is 221 ft 5 in, which converts to 67.4878 m. Rounding once to whole metres gives 67. Rounding the already rounded 67.5 m display again would give a different result.
- [San Jacinto, Q1111991](https://www.wikidata.org/wiki/Q1111991) retains 172.9 m. The [museum height](https://www.sanjacinto-museum.org/Discover/Monument/) of 567.31 ft converts to 172.916088 m. The [museum FAQ](https://www.sanjacinto-museum.org/About/FAQs/) distinguishes ground level from the first floor. Both measurements end at the top of the star.

The Wikidata height statements reviewed lacked references. The game uses the original stored metres and links to the institutions after a guess. Try Hard, Structures and deals 563 or 797 with an empty history. No pool index, seed choice or calendar value changed.

## Later eighth-pass additions

- #201–202. The v4 [survey spellings](../src/games/shared/survey/aliases.ts) apply to 37 sheets. They add 92 forms and retire two conflicting aliases. Both languages accept 6,020 listed forms before folding duplicates across languages. There are still 2,544 answers in 51 sheets. The first two expanded daily weeks retain their v3 keys. V4 starts on 15 January 2027, keeping the topic shuffle. Original seeds and historical links use the earlier spellings.
- #216. [Four more illustrated scenes](../src/games/caption-battle/scenes.tsx) show an egg with a parasol, a printer, a rocket turtle and an octopus drummer. Each adds eight lines per language. Three- and five-round rematches rotate through unseen scenes across games. Only scene IDs are needed for rotation. No player captions enter the history.
- #239. The [17 additional bilingual clues and their primary sources](../src/games/year-guess/README.md#pioneer-10-encounter) include the Jupiter encounter and sixteen launches. [NASA](https://science.nasa.gov/mission/pioneer-10/) dates the Pioneer 10 launch to 1972 and its Jupiter encounter to 1973. The frozen score is 1973. Comparisons keep the same subjects and ordering and label the events individually. The answer and primary link appear after the guess. No event was added or removed.

## Size Sense names across both languages

The new check compares labels for the same dimension after removing case, diacritics, spaces and punctuation. It caught 131 affected rows in the 5,716-row snapshot. The [display names](../src/games/size-sense/names.ts) adjust 130 by item ID. The Peugeot 106 keeps its name. The Spanish prompt for the [Citroën Saxo](https://www.wikidata.org/wiki/Q938850) now identifies the right car. Other examples include Rainbow Bridge in [Tokyo](https://www.wikidata.org/wiki/Q1046736) and [Niagara Falls](https://www.wikidata.org/wiki/Q717285), four different Sky Towers, and two [Subaru models](https://www.subaru.co.jp/news/archives/03_10_12/03_12_08.htm) distinguished by a hyphen and model year.

All 131 public Wikidata item records were retrieved for the review. The keys in the display file identify the source at `https://www.wikidata.org/wiki/<item>` (Wikidata, CC0). Identifiers include locations, hull numbers, model years and decades from the descriptions and linked article titles. Dates identify versions. They may refer to a launch or model name rather than entry into service. A planned tower is identified as a proposal. This review addresses identity. It leaves measured values, order, AI observation keys and all deal versions unchanged. Distinct names do not prove every physical measurement is correct or rule out duplicates filed under unrelated names.

## Ninth pass after 630333b

### Price Check vehicle announcements

The two six-item US practice sets use the [manufacturer announcements](../src/games/price-check/launch.ts). The question gives the model year and identifies the trim. Score the announced starting MSRP in nominal US dollars. Only the reveal adds the announced delivery or destination fee. The subtotal excludes tax, registration, options and dealer adjustments. Year in the table means announcement year. Vehicle practice has a separate scale from $1,000 to $1,000,000.

| US announcement                                                                                                                                   | Year | Base USD | Fee USD | Subtotal USD |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ---: | -------: | ------: | -----------: |
| [Toyota Land Cruiser 1958](https://pressroom.toyota.com/the-evolution-of-a-legend-the-all-new-2024-land-cruiser/)                                 | 2024 |   55,950 |   1,395 |       57,345 |
| [Nissan Versa S](https://usa.nissannews.com/en-US/releases/committed-to-value-class-leading-2024-nissan-versa-pricing-starts-at-16130)            | 2023 |   16,130 |   1,115 |       17,245 |
| [Nissan Z Sport](https://usa.nissannews.com/en-US/releases/all-new-2023-nissan-z-msrp-to-start-at-40990)                                          | 2022 |   40,990 |   1,095 |       42,085 |
| [Toyota Camry LE](https://pressroom.toyota.com/its-a-vibe-in-toyotas-all-new-2025-camry-campaign/)                                                | 2024 |   28,400 |   1,095 |       29,495 |
| [Porsche 911 Carrera](https://newsroom.porsche.com/en_US/2024/products/porsche-new-911-world-premiere-hybrid-36337.html)                          | 2024 |  120,100 |   1,995 |      122,095 |
| [Nissan LEAF S](https://usa.nissannews.com/en-US/releases/2024-nissan-leaf-pricing-starts-at-28140)                                               | 2023 |   28,140 |   1,115 |       29,255 |
| [Nissan Frontier S](https://usa.nissannews.com/en-US/releases/2024-nissan-frontier-pricing-starts-at-29770)                                       | 2023 |   29,770 |   1,495 |       31,265 |
| [Nissan GT-R NISMO](https://usa.nissannews.com/en-US/releases/release-7cbe21246a278271e35b71171c0122dd-2023-nissan-gt-r-pricing-starts-at-113540) | 2022 |  215,740 |   1,895 |      217,635 |
| [Porsche Cayenne](https://newsroom.porsche.com/en_US/2023/products/Porsche_Presents_The_2024_Cayenne.html)                                        | 2023 |   79,200 |   1,650 |       80,850 |
| [Porsche Panamera](https://newsroom.porsche.com/en_US/2023/products/The_new_2024_Panamera_More_digitai_more_luxurious_more_efficient-34461.html)  | 2023 |   99,900 |   1,650 |      101,550 |
| [Toyota 4Runner](https://pressroom.toyota.com/the-all-new-2025-toyota-4runner-the-icon-that-inspires-exploration/)                                | 2024 |   40,770 |   1,450 |       42,220 |
| [Nissan Pathfinder S](https://usa.nissannews.com/en-US/releases/ruggedly-refined-2024-nissan-pathfinder-starts-at-35810)                          | 2023 |   35,810 |   1,365 |       37,175 |

Start with `?launch=v1-37-0` or `?launch=v1-37-1`. The vehicle code begins with the letter v. The earlier `1`, `g1` and `p1` deals retain their previous orders. These additions bring the four decks to 60 configurations. The 11 notes on the regular historical bank are separate.

### Historical events

Year Guess now has 20 more bilingual [event descriptions and links](../src/games/year-guess/milestones.ts). These apply to the existing rows, including in comparison practice, without changing scored dates. The [UN record](https://treaties.un.org/pages/ViewDetails.aspx?chapter=27&clang=_en&mtdsg_no=XXVII-7-d&src=treaty) distinguishes adoption of the Paris Agreement from the later signing. [NASA](https://science.nasa.gov/uranus/facts/) identifies Uranus as the seventh planet. The [Computer History Museum](https://www.computerhistory.org/revolution/birth-of-the-computer/4/78) documents ENIAC construction. The revised clues distinguish exactly which event the player is dating. The answer-specific links appear after locking. AI Lab excludes the renamed row from its own comparison group.

### January 2027 calendar changes

Only new dailies on or after 1 January 2027 in these games use pack 2. Existing untagged sessions retain their original draw. Preserve the eligible indices, category order, seeds and old dealer when changing data. The figures below compare every 2027 position against the prior dealer at the same dates. All 2026 positions still match the old sequences.

| Game        | Positions | Distinct before | Distinct now | Most uses of one target before | Most uses now |
| ----------- | --------: | --------------: | -----------: | -----------------------------: | ------------: |
| Year Guess  |     1,825 |             999 |        1,337 |                             49 |             3 |
| Price Check |     2,190 |             321 |          332 |                             70 |             7 |
| Aerial Eye  |     1,825 |             273 |          277 |                             16 |             7 |

Year Guess uses [54-day groups](../src/games/year-guess/calendar.ts) by period and keeps ten disputed discoveries out of the new calendar pending review. Price Check and Aerial Eye [rotate each category](../src/games/shared/daily/dailyRotation.ts) with a different shuffle per half and cycle. This guarantees full coverage even across days with a cycle boundary. In the 5,844-day sample starting in 2027, repeat dates were at least 28 days apart in both games. Aerial Eye distractors may recur earlier. The tests count actual photo files for targets. None of these intervals applies across the change from pack 1.

### Ten disputed Year Guess dates

The exclusion list is part of the 2027 calendar. Adding context does not reintroduce a row or change the scored year, order, AI observation or original data. Earlier draws and saved games can still show these records. The human prompt labels the target as an unverified archive entry and gives the corresponding century in calendar order, including BCE. The answer, source, screen reader description and recap distinguish the old score from the historical evidence. See [bilingual notes](../src/games/year-guess/archiveDates.ts) and [seeded tests](../src/games/year-guess/tests/archiveDates.test.tsx).

| Subject                    | Archive score | Evidence shown after locking                                                                                                                                                                                                                                                 |
| -------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Paper                      | 141 BCE       | [Library of Congress](https://blogs.loc.gov/international-collections/2021/06/the-history-of-printing-in-asia-according-to-library-of-congress-asian-collections-part-1/) describes writing on paper in China by the first century CE. An exact invention year is uncertain. |
| Fluorine                   | 1810          | [Royal Society of Chemistry](https://periodic-table.rsc.org/element/9/) identifies isolation in 1886.                                                                                                                                                                        |
| Boron                      | 1892          | [Royal Society of Chemistry](https://periodic-table.rsc.org/element/5/boron) describes separate 1808 extractions of impure material.                                                                                                                                         |
| Praseodymium               | 1841          | [Royal Society of Chemistry](https://periodic-table.rsc.org/element/59/praseodymium) places the separation from neodymium in 1885.                                                                                                                                           |
| Hammurabi                  | 1853          | The record names a king. The [Louvre](https://www.louvre.fr/en/the-code-of-hammurabi) dates the exhibition of his law stele to 1904. The intended event is unclear.                                                                                                          |
| Internal combustion engine | 1924          | [DEUTZ](https://www.deutz.com/fileadmin/user_upload/investoren/veranstaltungen/hauptversammlung/2014/20140320_deutz_annual_report_2013_sec.pdf#page=12) dates Otto’s four-stroke design to 1876.                                                                             |
| Coulomb’s law              | 1875          | [University of Texas](https://farside.ph.utexas.edu/teaching/em/lectures/node28.html) places the supporting experiments in 1785–1787.                                                                                                                                        |
| Caesarean section          | 320 BCE       | [National Library of Medicine](https://www.nlm.nih.gov/exhibition/cesarean/preface.html) discusses ancient accounts. The evidence does not establish a first year.                                                                                                           |
| Stainless steel            | 1872          | [worldstainless](https://worldstainless.org/wp-content/uploads/2025/02/History_of_Stainless_Steels.pdf#page=6) dates one of several different alloys to 1913.                                                                                                                |
| Hydroponics                | 304           | [University of Arizona](https://ceac.arizona.edu/sites/default/files/Chapter%201_0.pdf#page=5) dates the term to 1937. Earlier cultivation practices have a separate history.                                                                                                |

Keep these scores out of new packs. A future round about a specific well-documented milestone needs a separate identity. Do not silently substitute the year from the third column.

### World practice and rotated invitations

Country Shape has 172 eligible country codes, as counted in the [pinned v1 pool](../src/games/country-shape/tests/__snapshots__/rotation.test.ts.snap). Hot & Cold Globe and Flag Reveal each use 196. Ordinary practice excludes today's target and prefers unseen countries. Once all eligible entries have appeared, it samples the oldest fifth of the history. The [rotation tests](../src/games/shared/world/practice.test.ts) exercise four pool lengths in each game. A direct seeded deal or a spectator round still follows its original seed. Existing daily targets and guesses retain their keys.

The newest unfinished round stays in the schema 1 state field. The other modes move to a paused list. Keep today's and yesterday's unfinished dailies, one standard practice, and in Country Shape one rotated practice. A new practice round replaces the previous practice of the same type. Country Shape bonus questions survive a reload. The shared rotation invitation does not write progress. See [the v1 contract](../src/games/country-shape/README.md#rotated-outline).

Flag Reveal can describe broad colours on visible tiles, with no colour hints before a miss. See [limits on sampling](../src/games/flag-reveal/README.md#accessible-clues). In Hot & Cold Globe, use the arrows to turn, Shift for a larger step, plus or minus to zoom and Home to restore the initial view. These controls do not submit guesses.

## Tenth pass after cb925e3

### Camera pairs and US price history

[Price Check](../src/games/price-check/launch.ts) now has 72 reproducible US configurations, up from 60, across 45 launch sources. Each of the six new announcements covers two configurations. The `c1` series repeats the same six models in the same seeded order. Set 0 asks for the body and set 1 adds a specified lens. The difference on reveal compares complete packages. It is not a standalone lens price. The other four deck versions retain their existing deals.

| US announcement                                                                                                                                                                                                                                   | Year | Body USD | Included lens                  | Kit USD | Difference USD |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---: | -------: | ------------------------------ | ------: | -------------: |
| [Nikon Z 30](https://www.nikonusa.com/press-room/z-30-wwa)                                                                                                                                                                                        | 2022 |   709.95 | NIKKOR Z DX 16–50 mm f/3.5–6.3 |  849.95 |         140.00 |
| [Nikon Z50II](https://www.nikonusa.com/press-room/nikon-z50ii)                                                                                                                                                                                    | 2024 |   909.95 | NIKKOR Z 16–50 mm VR           | 1049.95 |         140.00 |
| [Nikon Z5II](https://www.nikonusa.com/press-room/nikon-z5ii)                                                                                                                                                                                      | 2025 |  1699.95 | NIKKOR Z 24–50 mm f/4–6.3      | 1999.95 |         300.00 |
| [Fujifilm X-T50](https://newsroom-us.fujifilm.com/press-releases/press-release-details/2024/Calling-All-Creatives-Fujifilm-Announces-FUJIFILM-X-T50-Mirrorless-Digital-Camera-and-FUJINON-XF16-50mmF2-8-4-8-R-LM-WR-Lens-05-16-2024/default.aspx) | 2024 |  1399.95 | FUJINON XC 15–45 mm OIS PZ     | 1499.95 |         100.00 |
| [Fujifilm X-M5](https://newsroom-us.fujifilm.com/press-releases/press-release-details/2024/Light-in-Weight-Rich-in-Features-Fujifilm-Introduces-FUJIFILM-X-M5-Mirrorless-Digital-Camera-10-14-2024/default.aspx)                                  | 2024 |   799.95 | FUJINON XC 15–45 mm OIS PZ     |  899.95 |         100.00 |
| [Fujifilm X-E5](https://newsroom-us.fujifilm.com/press-releases/press-release-details/2025/Fujifilm-Introduces-FUJIFILM-X-E5-Mirrorless-Digital-Camera-06-12-2025/default.aspx)                                                                   | 2025 |  1699.95 | FUJINON XF 23 mm F2.8 R WR     | 1899.95 |         200.00 |

The ordinary archive has 19 notes, up from 11. These eight comparisons appear only after submission. The saved number remains the target even when the announcement differs. Five archive notes now suppress inflation calculations where dates conflict, including the EOS R50.

| Comparison                                                                                                                                                                                                                        | ID         | Recorded year | Scored USD | What the source supports                                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------------: | ---------: | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [iPhone 12](https://www.apple.com/newsroom/2020/10/apple-announces-iphone-12-and-iphone-12-mini-a-new-era-for-iphone-with-5g/)                                                                                                    | Q96608989  |          2020 |        799 | Apple’s $799 starting price included a $30 discount for activation with AT&T or Verizon.                                                                       |
| [Canon EOS R50](https://www.usa.canon.com/newsroom/2023/20230207-camera)                                                                                                                                                          | Q116742920 |          2025 |     779.99 | The score uses the 2025 record. In 2023 Canon estimated $679.99 for the body or $799.99 with the RF-S 18–45 mm lens. The record leaves the configuration open. |
| [Fujifilm GFX100 II](https://newsroom-us.fujifilm.com/press-releases/press-release-details/2023/Fujifilm-Bolsters-its-Flagship-Camera-Lineup-with-Launch-of-FUJIFILM-GFX100-II-Mirrorless-Digital-Camera-09-12-2023/default.aspx) | Q122731264 |          2023 |       7499 | Fujifilm announced a US price of $7,499.95 for the camera. The archive records $7,499, a difference of 95 cents.                                               |
| [Special edition Switch OLED](https://www.nintendo.com/us/whatsnew/nintendo-switch-oled-model-the-legend-of-zelda-tears-of-the-kingdom-edition-launches-on-april-28/)                                                             | Q118274569 |          2023 |     359.99 | Nintendo’s $359.99 edition included the themed console. The game was sold separately.                                                                          |
| [DualSense](https://blog.playstation.com/2020/09/16/playstation-5-launches-in-november-starting-at-399-for-ps5-digital-edition-and-499-for-ps5-with-ultra-hd-blu-ray-disc-drive/)                                                 | Q89695113  |          2020 |      69.99 | Sony listed the standalone DualSense at $69.99 in the US. This is the price for one controller.                                                                |
| [Xbox Series X](https://news.xbox.com/en-us/wp-content/uploads/sites/2/2020/09/FACT-SHEET_Gen9-Hardware.pdf#page=1)                                                                                                               | Q64513817  |          2020 |        499 | The 2020 US announcement pairs the $499 Xbox Series X with a 1 TB SSD.                                                                                         |
| [Xbox Series S](https://news.xbox.com/en-us/wp-content/uploads/sites/2/2020/09/FACT-SHEET_Gen9-Hardware.pdf#page=1)                                                                                                               | Q98967383  |          2020 |        299 | The 2020 US announcement pairs the $299 Xbox Series S with a 512 GB SSD.                                                                                       |
| [Switch Lite](https://www.nintendo.com/us/whatsnew/nintendo-offers-more-ways-to-play-with-the-launch-of-a-blue-nintendo-switch-lite-system/)                                                                                      | Q65458682  |          2019 |     199.99 | The game uses the 2019 entry. Nintendo also listed $199.99 for the blue version announced in 2021. The entry does not specify a colour.                        |

The exact US package for the SNES, NES, Astro City Mini V and Evercade VS still needs primary evidence. The [two-machine package](https://limitedrungames.com/collections/astro-city-mini/products/sega-astro-city-mini-astro-city-mini-v-bundle) and [separate accessories](https://limitedrungames.com/products/astro-city-mini-style-kit) cannot settle the standalone Mini V price.

### Landmark height comparisons

[Size Sense](../src/games/size-sense/landmarks.ts) adds the following 16 records to the previous nine. Clues distinguish the part being measured without showing the target value. The [shared data](../src/games/shared/stats/structureHeights.ts) also cover fifteen Scale Shift subjects. The Burj Khalifa and Empire State Building already had comparisons there, while Auckland belongs only to Size Sense. See [the full calculation notes](FERMI_IMPLEMENTATION.md#comparing-another-measurement).

| Source                                                                                                                                          | Archive | Comparison | Scope                                                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------: | ---------: | --------------------------------------------------------------------------------------------- |
| [Burj Khalifa](https://www.burjkhalifa.ae/en/assets/FACT-SHEET.pdf#page=5)                                                                      |   828 m |      828 m | The operator gives 828 m for the full tower.                                                  |
| [Empire State Building](https://www.esbnyc.com/about/facts-figures)                                                                             | 457.2 m |      443 m | The building lists 443 m including the antenna. The score uses the archive figure of 457.2 m. |
| [One World Trade Center](https://wtc.com/work-place/1wtc/)                                                                                      | 541.3 m |    541.3 m | The tower’s symbolic height of 1,776 ft converts to 541.3 m at the precision used here.       |
| [Tokyo Skytree](https://www.tokyo-skytree.jp/group/pre-learning/skytree/construction/overview.php)                                              |   634 m |      634 m | The operator lists 634 m for the whole tower.                                                 |
| [Tokyo Tower](https://en.tokyotower.co.jp/plan/towerpedia/)                                                                                     | 332.6 m |      333 m | The archive uses 332.6 m. The tower advertises the rounded height of 333 m.                   |
| [The Shard](https://www.the-shard.com/about/)                                                                                                   |   306 m |    309.6 m | The Shard lists 309.6 m. The original archive uses 306 m for scoring.                         |
| [Berliner Fernsehturm](https://tv-turm.de/en/festival-of-lights-2024-in-berlin/)                                                                |   368 m |      368 m | The Berlin tower operator gives the total height as 368 m.                                    |
| [Atomium](https://atomium.be/the_atomium_in_figures)                                                                                            |   102 m |      102 m | The Atomium lists 102 m for the whole structure.                                              |
| [Space Needle](https://www.spaceneedle.com/facts-1)                                                                                             |   184 m |    184.4 m | The Space Needle lists 605 ft to the beacon, about 184.4 m. The game rounds to 184 m.         |
| [Gateway Arch](https://www.nps.gov/jeff/planyourvisit/gateway-arch-fact-sheet.htm)                                                              |   192 m |      192 m | The park lists 630 ft, about 192 m, for the arch’s height.                                    |
| [Willis Tower](https://www.som.com/projects/willis-tower-formerly-sears-tower/)                                                                 | 442.1 m |   441.96 m | The architects give 1,450 ft, or 441.96 m. The archive uses 442.1 m.                          |
| [PETRONAS Twin Towers](https://www.petronastwintowers.com.my/the-towers/the-stories/)                                                           |   452 m |    451.9 m | The towers reach 451.9 m each. The archive rounds this to 452 m.                              |
| [Shanghai Tower](https://www.gensler.com/projects/shanghai-tower)                                                                               |   632 m |      632 m | Gensler, the design firm, gives a height of 632 m.                                            |
| [Abeno Harukas](https://www.abenoharukas-300.jp/en/)                                                                                            |   300 m |      300 m | The complex puts the top of the building at 300 m above ground.                               |
| [Taipei 101](https://ws.taipei-101.com.tw/upload/charity/20251201/ab5fc87173084e3aaa33893afc215292/ab5fc87173084e3aaa33893afc215292.pdf#page=8) |   508 m |      508 m | The company describes a design height of 508 m for the Taipei tower.                          |
| [Auckland Sky Tower](https://skycityauckland.co.nz/sky-tower/)                                                                                  |   328 m |      328 m | SkyCity gives 328 m for the Auckland tower.                                                   |

### Authored word puzzles

- [Word Groups](../src/games/word-groups/puzzles.ts) grew from 44 to 56 boards per language. The 24 new puzzles have 96 four-word groups, including 24 explanations for the hardest connections. English and Spanish boards use separate vocabulary and wordplay. Automated checks reject repeated sets and restore play after each group. They cannot rule out every plausible alternate connection.
- [Theme Strands](../tools/generate-strands.ts) grew from 32 to 42 boards per language. The 20 additions cover orchards, exhibitions, ice sports, newspapers, wildlife, sailing, laundry, magic, caves and detective work. The original 64 layouts remain in place. Invitations still use the language and number alone.
- Both pickers offer the new boards immediately. The newest unplayed shortcut skips the current daily, drafts and completed attempts. The daily rotations through the leap year 2028 stay intact. The new cycles begin on 1 January 2029, day 1096. AI evaluation continues to use the previous seeded pools.

### Caption Battle

[Local play](../src/games/caption-battle/partyLines.ts) adds 88 newly written lines per language, taking 104 to 192 across 16 scenes. Each scene has twelve lines. Local games remember the unused indices for each language and scene while the game stays open. Six bots can revisit a scene once with six different lines. A mixed-size round can span the rotation boundary without duplicating a bot line. The agent menu still uses the original bank and action indices. Players can also play without bots at a table of two to four people.

## Eleventh pass after 97ad6d5

### When & Where

[World Tour](../src/games/when-and-where/README.md#world-tour) has 20 five-scene legs. It adds Vienna, Dublin, Copenhagen, Helsinki, Santiago and Kigali to the 94 existing panoramas. Each street is an original interpretation. The years set the style of the vehicles and street furniture. The README lists the six GeoNames records for the rounded coordinates, with attribution in the bilingual rules.

The route version is independent of the original shared deals. For a fixed seed, the game shuffles five chronological groups separately and draws one scene per group per leg, then shuffles each leg. Following Next leg covers 100 distinct scenes. A repeated leg is the same challenge, with a separate five-round score. A copied link contains the seed, leg and timer. It omits the cities and guesses. [Tests](../src/games/when-and-where/tests/engine.test.ts) preserve the original deal 3 and the first tour leg and check complete tours over 50 seeds.

### Mind Reader

[The object bank](../src/games/mind-reader/knowledge.ts) now has 128 bilingual objects, up from 100. The 28 additions include gardening tools, camping gear, sports equipment, stationery and kitchen utensils. They were written for this game and use existing question IDs. The 61 animals and 63 literary or traditional subjects are unchanged. Mechanical tests check distinct answer patterns and successful inference for all 252 subjects. The tests use the written tags as truth. Real players may disagree about material, size or typical use. The AI keeps its earlier secret draws by default. See [the opt-in pack](../src/games/mind-reader/README.md#saves-and-scoring).

### Year Guess

The 183 disaster entries now have distinct titles in each language. [Name overrides](../src/games/year-guess/context.ts) translate missing labels, restore specific locations and correct spelling. [Seven new source notes](../src/games/year-guess/milestones.ts) bring the reviewed total to 27. Titles and clues change, but row positions, years, scores and invitation codes stay fixed.

- The USGS records distinguish [Matzaco](https://earthquake.usgs.gov/earthquakes/eventpage/us2000ar20) and [Michoacán](https://earthquake.usgs.gov/earthquakes/eventpage/usp0002jwe). Check deals 111 and 66 with the Society filter. The former Spanish label for the 2017 event was unrelated to the event.
- The [San Francisco record](https://earthquake.usgs.gov/earthquakes/eventpage/iscgem16957905/impact) restores a location where the Spanish title said only “Terremoto”.
- [INGV](https://emergeo.ingv.it/emergenze-concluse/2016-terremoto-del-centro-italia) separates the Amatrice earthquake in August from the October events near Visso and Norcia. USGS data separate the [May earthquake in Java](https://earthquake.usgs.gov/earthquakes/eventpage/usp000ej1c/origin/detail) from the [July tsunami](https://www.usgs.gov/publications/17-july-2006-tsunami-earthquake-west-java-indonesia).
- The uniqueness test covers displayed names, not an independent verification of every date in the source dataset.

### Prices and measurements

[Price Check](../src/games/price-check/README.md) has two expandable press comparisons after locking. [TIME](https://time.com/archive/6717885/hold-on-to-your-joysticks/) described a planned US Super Nintendo package with two controllers, a game and a coupon. [Nintendo Life](https://www.nintendolife.com/news/2021/05/this_christmas_were_getting_a_nes-like_console_that_plays_physical_carts) reported an Evercade VS Starter Pack with one controller and one game. Neither identifies the exact package behind the archived Wikidata row. Scores remain $199 and $99 respectively.

Five additions to the [height table](#landmark-height-comparisons) bring Size Sense to 25 annotated landmarks. [Scale Shift](FERMI_IMPLEMENTATION.md#comparing-another-measurement) now has 26 compared subjects across both packs. Twelve have a different numerical reference, including the Willis Tower conversion from 1,450 ft and the Petronas Towers before rounding. Both games keep the historic scoring targets.

## Twelfth pass after 6a40788

### Syllable Bomb and Doodle Recognizer

| Game                                                          | Change                                                                                                                            | Constraints                                                                                                                                                                                                  |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Syllable Bomb](../src/games/syllable-bomb/README.md)         | The optional Spanish list yields 29,771 playable keys and 1,427 prompts. Easy has 162, medium 504 and hard 761. Twelve include ñ. | Derived in memory from the [bundled Spanish vocabulary](asset-licenses.md) without loading vectors. A frequency list includes names and misses some valid words. No coverage claim for a particular dialect. |
| [Doodle Recognizer](../src/games/doodle-recognizer/README.md) | Six themed decks and untimed practice partition the 59 existing labels.                                                           | No new training data or increase in recognized classes. Preserve the mixed sequence and v1 deck ordering.                                                                                                    |

Spanish keys contain three to fifteen letters. Accent variants share a key and ñ remains distinct. Count any given two- or three-letter sequence once per key. A prompt must have at least 450, 100 or 25 distinct keys for easy, medium or hard respectively, including at least 50, 10 or 3 in the first 4,000. Assign the easiest qualifying tier. These thresholds measure availability. Player difficulty still needs observation.

### Three estimation games

Size Sense now describes the extent of 30 landmarks before a guess without giving their dimensions. The five additions are [Brandenburg Gate](https://www.visitberlin.de/en/brandenburg-gate), [Jin Mao Tower](https://www.som.com/projects/jin-mao-tower/), [Canton Tower](https://www.eguangzhou.gov.cn/exploreguangzhouworldroutes/content/post_31124.html) and [two KPF buildings](https://www.kpf.com/news/the-ctbuhs-year-in-review-three-of-2019s-20-tallest-towers-designed-by-kpf) in Shanghai and Hong Kong. Jin Mao’s project data and prose disagree. The note reports both. For Canton Tower the comparison uses the total height including the antenna.

Moving the Sydney Opera House and St Peter’s Basilica references into the common list makes seven more comparisons available in both Scale Shift packs. The [ledger](FERMI_IMPLEMENTATION.md#comparing-another-measurement) now covers 33 subjects, 66 questions and 13 numeric differences per pack. Order of Magnitude can show all 33 plus [Auckland’s Sky Tower](https://skycityauckland.co.nz/sky-tower/) after locking. Altair has only a shape explanation. The joins use both the quantity and the complete row identifier. No new scored questions, changed scores or calendar permutations are included in these counts.
