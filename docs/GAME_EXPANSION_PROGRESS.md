# Game Expansion Progress

Counts (updated 2026-11-27):

- Baseline games (verified: registered, COMPLETE, own e2e spec each): **230**
- Requested: 36 — of which 2 already existed (#120 Word Guess = Wordle, #209 Country Shape =
  Worldle), so **34 new games** are planned (#231–#264)
- New games completed: **7**
- Total playable games: **237**

Only games that are COMPLETE by `docs/game-standards.md` count. Nothing below “done” is
playable in production (unregistered games are not shown in the library).

| #   | Game                                 | Research | Engine | Content | Graphics | AI   | Tests | Integrated | Status   |
| --- | ------------------------------------ | -------- | ------ | ------- | -------- | ---- | ----- | ---------- | -------- |
| 231 | Graph Forecast (Extraplot-style)     | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 232 | Size Sense (Size It Up-style)        | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 233 | Order of Magnitude (Magnitudle)      | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 234 | Rough Guess (Roughly-style)          | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 235 | Closest Call (Bullseye-style)        | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 236 | Plot the Point (Factual-style)       | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 237 | Price Check (Asking Price-style)     | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 238 | Clue Ladder (Tenfold-style)          | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 239 | Year Guess (Time Clocker-style)      | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 240 | One-Star Landmarks (One Star-style)  | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 241 | Fact Match (Decoydle-style)          | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 242 | Aerial Eye (Analyst Eye-style)       | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 243 | Number Line (Spanzo-style)           | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 244 | Trend Draw (Trendle-style)           | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 245 | Gap Graph (Daily Graph-style)        | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 246 | Equation Guess (Nerdle-style)        | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 247 | Hex Isles (Catan-style)              | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 248 | World Conquest (Risk-style)          | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 249 | Land Baron (Monopoly-style)          | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 250 | Tile Realm (Carcassonne-style)       | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 251 | Fading Empires (Small World-style)   | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 252 | Global Front (Axis & Allies-style)   | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 253 | Star Council (Twilight Imperium)     | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 254 | Planet Shapers (Terraforming Mars)   | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 255 | Farmstead (Agricola-style)           | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 256 | Iron Fields (Scythe-style)           | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 257 | Trade League (Concordia-style)       | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 258 | Ages of Nations (Through the Ages)   | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 259 | Wonder Draft (7 Wonders-style)       | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 260 | Rise of Cultures (Clash of Cultures) | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 261 | Rail Routes (Ticket to Ride-style)   | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 262 | Reef Dominion (Root-style)           | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 263 | Guild Ascendancy (Dune: Imperium)    | done     | done   | done    | done     | done | done  | done       | COMPLETE |
| 264 | Stellar Expanse (Eclipse-style)      | done     | done   | done    | done     | done | done  | done       | COMPLETE |

## Log

- 2026-11-27 — Baseline recorded (230 games; lint, typecheck, 4,384 unit tests, build, 800/800
  Playwright). Regression guard `tests/platform/baseline.test.ts`. New categories `estimation` and
  `tabletop`; catalog entries #231–#264 (TODO, not playable). Shared real-data module
  `src/games/shared/stats/` (World Bank WDI, 7,615 series, CC BY 4.0) and forecasting library.
  **#231 Graph Forecast COMPLETE.**
- 2026-11-27 — **#232 Size Sense COMPLETE**: 5,716 Wikidata measurements (21 families,
  consistency + plausibility validated), 25 original silhouettes, true-scale auto-zooming stage,
  daily + endless, metric/imperial, AI env (Typical size 287.6 / 500).
- 2026-11-27 — **#233 Order of Magnitude COMPLETE**: 5,101 verified quantities (Wikidata +
  World Bank + #232 sizes), scientific-notation answers, banded higher/lower feedback, magnitude
  ruler with feasible range, three tries, AI env (Informed 387.9 / 500).
- 2026-11-27 — **#234 Rough Guess COMPLETE**: range answers on log scales with calibration;
  World Bank Pink Sheet prices (1,948 commodity-years), 118 elements, 137,550 city pairs and the
  #233 bank; calibrated AI 325.6 / 1000.
- 2026-11-28 — **#235 Closest Call COMPLETE**: 2–4 contestant estimation contest (people and/or
  computer players), turn order with visible answers, ring target, closest bonus, 8 rounds of rising
  difficulty; computer contestants with honest beliefs and expected-points play (Hard > Normal >
  Easy > Random in duels).
- 2026-11-28 — **#236 Plot the Point COMPLETE**: real World Bank scatter charts (18 pairs, any
  year with ≥ 60 countries) with mystery countries to drag into place; similar-countries AI
  (263.1 / 500 vs 134.5 centroid).
- 2026-11-28 — **#237 Price Check COMPLETE**: 1,149 verified dated prices (Wikidata, 14
  currencies), 277 credited Commons photos + original illustrations, closest / don't-go-over
  rules, today's-money context; similar-products AI 219.3 / 600.
- 2026-11-28 — **#238 Clue Ladder COMPLETE**: five-rung ladders over the #233/#234 bank
  (related facts, digit count, leading digit, narrow window), higher/lower feedback bands and a
  keep-or-climb choice; clue-reasoner AI 263.7 / 500 vs 218.2 always-climb.
- 2026-11-28 — **#239 Year Guess COMPLETE**: 5,367 dated Wikidata events in 13 kinds on a timeline
  compressed with age (3000 BC–2025, no year 0), tolerance growing with age, daily one-per-era with
  a recap; clue-words AI 94.5 / 500 vs 43.6 typical year. Data via QLever during a WDQS outage.
- 2026-11-28 — **#240 One-Star Landmarks COMPLETE**: 137 famous places, each with an original
  three-line one-star review in English and Spanish; distance / direction hints, a map, five
  guesses; review-reader AI 364.5 / 500 vs 350.3 triangulator.
- 2026-11-28 — **#241 Fact Match COMPLETE**: boards of five same-family facts and seven true
  numbers (two decoys from the family), three checks with locks and crosses; expert AI 190.4 /
  300 vs 124.4 ranker.
- 2026-11-28 — **#242 Aerial Eye COMPLETE**: 365 freely licensed aerial photographs (Wikidata
  aerial views, Commons, credited) in 11 kinds; zoom-out on misses, six options; colour-reader
  AI 161.9 / 500 vs 140.5 random.
- 2026-11-28 — **Fix across #231–#242**: the dailies took the player's history of seen items into
  account from round 2 on, so the “same for everyone” daily could differ between players. Every
  engine now ignores that history in daily mode; each game's daily test asserts it.
- 2026-11-28 — **#243 Number Line COMPLETE**: World Bank indicators on a number line (log or
  linear, 2nd–98th percentile span) with three references; place three mystery countries;
  similar-countries AI 304.5 / 500 vs 209.6 middle reference.
- 2026-11-28 — **#244 Trend Draw COMPLETE**: draw a country's whole World Bank series from its first
  point, with the world's curve as a guide (reusing #231's chart); similar-countries AI 168.3 / 500
  vs 152.8 follow-the-world, 110.4 flat.

- 2026-11-28 — **#245 Gap Graph COMPLETE**: World Bank lines (three missing years, always including
  the biggest break from trend) and bars (three missing of eight countries) in turn; analyst AI
  287.6 / 500 vs 249.0 straight lines.

- 2026-11-28 — **#246 Equation Guess COMPLETE**: find a hidden true equation of 6 or 8 characters
  (Mini, Classic, Hard) from green / yellow / grey marks; every guess must be true; answer pools
  enumerated exhaustively (206 + 16,239). Completes the guessing category (#231–#246).

- 2026-11-28 — **#247 Hex Isles COMPLETE**: 3–4 player hex-island settlement and trading game with
  an original theme (wood, coral, salt, fish, iron; huts, towns, sea charts, the storm), random
  islands, bank / harbour / player trades, longest trail and grand fleet; strategist AI wins 64 of
  100 from one seat against three settlers.

- 2026-11-28 — **#248 World Conquest COMPLETE**: 2–5 player territory conquest on an invented
  hex-grid world (six landmasses, 36 territories, sea lanes), classic dice battles, card sets and
  knock-outs; the marshal AI uses exact battle odds and wins 67 of 120 from one seat against two
  generals.

- 2026-11-28 — **#249 Land Baron COMPLETE**: 2–5 player property trading on an original 36-space
  harbour town (own districts, prices, rent formula, Luck and Council decks), auctions, even
  building with a limited bank, mortgages, trades, debts and bankruptcy, timed games; the baron AI
  values spaces by landing frequency and wins 42 of 60 from one seat against two speculators.

- 2026-11-28 — **#250 Tile Realm COMPLETE**: 2–5 player tile laying with an original 69-tile set
  (22 types, side segments for exact meadows), wardens on towns, roads, meadows and shrines,
  majority scoring and end scoring; the master AI wins 25 of 30 from one seat against two
  apprentices.

- 2026-11-28 — **#251 Fading Empires COMPLETE**: 2–5 player conquest and decline on an invented
  26-region valley with ten peoples and twelve traits of our own, a row of pairings, the
  reinforcement die, redeploy, decline and coins per region; the warlord AI wins 64 of 90 from one
  seat against two raiders.

- 2026-11-28 — **#252 Global Front COMPLETE**: grand strategy for 1–2 players on the invented world
  of Meridian (four powers in two alliances, 26 territories, 7 seas): buying, land / air / sea
  moves and transports, dice battles with retreat, capture, placing, income, victory cities; the
  general AI (battle simulation) wins 27 of 30 against the colonel.

- 2026-11-28 — **#253 Star Council COMPLETE**: a galactic 4X for 1–4 players on a hex galaxy of
  37 systems dealt per seed (six invented factions, 24 planet systems, nebulae, rifts, fields):
  strategy cards with secondaries, command tokens, movement with carried units, space battles,
  invasion, production, technologies, public objectives, the Nexus and a council voting on twelve
  agendas. The regent AI wins 20/30 against an envoy and ~58 % as one of three.

- 2026-11-28 — **#254 Planet Shapers COMPLETE**: an engine-building planet-shaping game for 1–4
  players on the invented planet Kepra (heat, air and seas tracks, six resources with
  production, six corporations, 57 cards, standard projects, seas / groves / settlements,
  milestones and awards, hidden hands with a hand-off screen). The architect AI looks ahead with
  determinized playouts and wins 15/20 against a cadet and 14/24 as one of three.

- 2026-11-28 — **#255 Farmstead COMPLETE**: a worker-placement farming game for 1–4 players over
  twelve rounds (23 action spaces in five stages, accumulating goods, a clickable 3×5 farmyard,
  rooms, stables, fields, pastures, animals, ten improvements, five harvests with feeding and
  begging, a balanced-farm scoring table). The steward AI looks three rounds ahead in
  determinized futures and wins 18/20 against a farmhand and 12/12 as one of three.

- 2026-11-28 — **#256 Iron Fields COMPLETE**: an engine-building and area-control game for 1–4
  players on a hex land dealt per seed (five factions, four boards pairing top and bottom actions,
  workers, mechs with abilities, structures, recruits, encounters, the Foundry, fights with secret
  power bids, stars and a popularity-tiered final count). The marshal AI plays its best sections
  out to the end of the game and wins 13/16 against a recruit.

- 2026-11-28 — **#257 Trade League COMPLETE**: a card-driven trading game for 1–4 players on the
  invented land of Vallmont (a capital, 21 cities in 7 provinces, roads and sea lanes, five goods):
  a hand of role cards, colonists, houses, provinces producing, trade, a market of 25 cards and
  end scoring by each card's patron. The magnate AI looks ahead with determinized playouts
  (15/16 against a clerk with 2 players; 3/9 (an even share; no real edge) as one of three).

- 2026-11-28 — **#258 Ages of Nations COMPLETE**: a civilization card game for 1–4 players over
  fifteen rounds in three ages: a sliding card row with rising costs (technologies, governments,
  wonders, leaders, boons), civil and military actions, workers in six kinds of building at three
  levels, food, happiness, strength, 18 events and culture as the score. The sovereign AI looks
  two rounds ahead with determinized playouts (15 of 20 against a chieftain with 2 players; 7 of 15 as
  one of three).

- 2026-11-28 — **#259 Wonder Draft COMPLETE**: a card-drafting game for 3–5 cities over three
  ages: hidden simultaneous picks from hands of seven, building with own production or by buying
  from neighbours at the cheapest price, seven invented wonder boards, chains, wars with both
  neighbours, science sets and nine guilds (64 cards + 9 guilds). The master AI compares its best
  choices on shared random deals of the unseen cards (13 of 15 as one of three cities; 10 of 26 as one of
  four).

- 2026-11-28 — **#260 Rise of Cultures COMPLETE**: a civilization game for 1–4 players on an
  invented hex land of 61 named spaces over ten rounds: three actions a turn (advances, founding
  cities, collecting, buildings, wonders, recruiting, moving, celebrating), city moods, dice
  battles that can take cities, fifteen advances, four wonders and public objectives. The
  statesman AI plays its best actions to the end of the next round (10 of 12 against a chief with 2
  players; 8 of 9 as one of three).

- 2026-11-28 — **#261 Rail Routes COMPLETE**: a route-building card game for 1–4 players on the
  invented land of Vellmark (26 cities, 67 routes, 30 tickets valued by their shortest line): a
  face-up market and deck, claiming routes with colour sets and wilds, doubled routes, secret
  tickets, the last round and the longest-line bonus. The conductor AI plays its options to the
  end of the game on random deals of what it cannot see (10 of 12 against a planner with 2 players;
  4 of 9 (average 68 against 43) as one of three).

- 2026-11-28 — **#262 Reef Dominion COMPLETE**: an asymmetric war game for 2–3 factions on twelve
  invented reefs: the Shoal builds farms, forges and nurseries with kelp; the Tide Court carries
  out a growing decree or falls into turmoil and scores roosts; the Drift Alliance spreads
  sympathy, revolts and acts at night with its officers. Two-dice battles, rule, outrage, first to
  30 points. The admiral AI plays its best actions to the end of the round on random deals of the
  hidden cards (6 of 9 as one of three factions; 8 of 8 with two).

- 2026-11-28 — **#263 Guild Ascendancy COMPLETE**: a deck-building and agent-placement game for
  1–4 players in an invented city of four guilds: cards send agents to twelve spaces by icon,
  revealing buys cards and adds swords, a conflict every round fought with troops, influence marks
  and alliances, first to 10 points. The chancellor AI plays its best moves to the end of the round
  on random deals of the hidden cards (12 of 12 against an envoy with 2 players; 7 of 9 as one of three).

- 2026-11-28 — **#264 Stellar Expanse COMPLETE**: a space-empire game for 1–4 players on an
  invented galaxy of 19 sectors: exploring face-down tiles, influence discs with upkeep, ten
  technologies, ship blueprints with nine parts, dice battles against rivals, ancients and the
  core's guardian. The emperor AI plays its best actions to the end of the round on random tile
  draws and dice (5 of 10, no edge against a governor with 2 players; 8 of 15 as one of three). **The expansion
  (#231–#264) is complete.**
