# #239 Year Guess

Year Guess uses its own event clues, timeline and scoring. Each round is
one real dated event from Wikidata, and the player pins its year on a timeline from 3000 BC to 2025. Distinct from the other estimation games: the answer is a date, the scale is time
compressed with age, and the tolerance grows with how long ago the event happened.

| File                      | Role                                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------------- |
| `engine.ts`               | Pure rules: years without a year 0, timeline mapping, scoring, pools, sessions, typed-year parser |
| `Timeline.tsx`            | The timeline control (tap / drag, keyboard slider) and the session recap                          |
| `YearGuessGame.tsx`       | Menu, record, play, reveal, results                                                               |
| `ai-adapter.ts`           | `GameEnvironment` and agents (random, typical year, clue words)                                   |
| `events.json`             | The events (generated)                                                                            |
| `tools/year-queries.ts`   | One Wikidata query per kind                                                                       |
| `tools/fetch-years.ts`    | Downloads into `.cache/wikidata/` (one query a minute)                                            |
| `tools/generate-years.ts` | Validation and build of `events.json`                                                             |

## Specification

### Events

5,367 events from Wikidata (CC0), downloaded on 2026-11-28 through QLever's Wikidata endpoint
(dump of 10 Aug 2026 with live updates; WDQS was in an outage and rate-limited to one query a
minute — `tools/fetch-years.ts --wdqs` uses it instead):

| Kind        | Statement                        | Classes / filter                                       | Min. sitelinks | Events |
| ----------- | -------------------------------- | ------------------------------------------------------ | -------------: | -----: |
| Battle      | point in time / start time       | battle, siege                                          |             25 |    503 |
| War         | start time                       | war, civil war, war of independence                    |             30 |    240 |
| Treaty      | point in time / inception        | treaty, peace treaty                                   |             20 |    289 |
| Discovery   | time of discovery or invention   | any item with a discoverer or inventor                 |             60 |    227 |
| Spaceflight | launch date                      | any item with one                                      |             30 |    299 |
| Film        | publication date (earliest)      | film                                                   |             45 |  1,274 |
| Book        | publication date (earliest)      | literary work, novel                                   |             40 |    321 |
| Painting    | inception                        | painting                                               |             20 |    257 |
| Album       | publication date (earliest)      | album                                                  |             25 |    783 |
| Video game  | publication date (earliest)      | video game                                             |             35 |    300 |
| Opening     | official opening date (earliest) | any item with one                                      |             50 |    426 |
| Company     | inception                        | business, enterprise, public company, company          |             50 |    265 |
| Disaster    | point in time                    | earthquake, eruption, disaster, fire, natural disaster |             15 |    183 |

By era: before 500 106, 500–1499 207, 1500–1799 388, 19th century 564, 1900–1959 824, since
1960 3,278 (the oldest: the Battle of Kadesh, 1274 BC). Kinds are drawn first, so films and
albums don't crowd the rest out.

Build rules (`tools/generate-years.ts`): BC years converted from the RDF export's astronomical
numbering (−0479 = 480 BC) to historical; year precision or better; deprecated statements ignored
and preferred rank wins; releases (films, books, albums, video games) and openings take the
earliest year; any other item whose statements disagree is dropped; battles merge “point in time”
and “start time” (dropped if they differ by more than a year); labels fall back to Wikidata's
language-neutral label (Spanish falls back to English first); a parenthetical with digits is
stripped, a name's own year is removed (“1989 Loma Prieta earthquake” → “Loma Prieta
earthquake”) and items whose label still shows
the year (±1) are dropped; descriptions are kept only without digits, centuries or Roman numerals;
same-label items need distinct descriptions; discoveries leave out astronomy, places (which were
inhabited long before being “discovered”) and elements known since antiquity (their Wikidata date
is when they were recognised as elements).

### Matching titles in different years

`context.ts` supplies short bilingual clues for 34 events, keyed by Wikidata ID. It supplements the generated labels at read time, including on old dates and saves. The event index, answer and scoring stay the same. The clue agent reads and indexes the same text as the player. When refreshing the data, rerun the engine tests. Each repeated title within a kind must have a nonempty description that distinguishes its year in each language. Tests normalize case, punctuation and accents. They cannot detect every vague description.

Most clues draw on the corresponding English or Spanish fields in the snapshot. Additional checks included the following sources.

- [Larousse on the two battles of Poitiers](https://www.larousse.fr/archives/histoire_de_france/page/969) and Treccani on [Pyrrhus](https://www.treccani.it/enciclopedia/benevento_%28Enciclopedia-Italiana%29/) and [Manfred](https://www.treccani.it/enciclopedia/benevento_%28Enciclopedia-Dantesca%29/) distinguish the commanders at the two pairs of battles.
- The [UN historical account](https://www.un.org/unispal/ar/history/origins-and-evolution-of-the-palestine-problem/part-iii-1978-1983) covers the advance to Beirut. The [Basel treaty text](https://documentsdedroitinternational.fr/ressources/TdP/1795-08-28-Traitedebale.pdf#page=1) identifies the French Republic.
- The film clues describe the game equipment in the studio synopses of [Jumanji](https://www.sonypictures.com/movies/jumanji) and [Welcome to the Jungle](https://www.sonypictures.com/movies/jumanjiwelcometothejungle).
- Earthquake locations and months were cross-checked against USGS records for [Maule](https://earthquake.usgs.gov/earthquakes/eventpage/us2010tfan), [Nias and Simeulue](https://earthquake.usgs.gov/earthquakes/eventpage/official20050328160936530_30) and [Mentawai](https://earthquake.usgs.gov/earthquakes/eventpage/usp000f14h/region-info), the [New Zealand survey guidance](https://www.linz.govt.nz/guidance/survey/cadastral-survey-guidelines/re-establishing-canterbury-earthquake-affected-boundaries-greater-christchurch) and studies of [Jiasian](https://tao.tcgu.org.tw/index.php/articles/archive/geophysics/item/1013-2010121301t) and [Meinong](https://www.iaee.or.jp/pdf/20160206__Brief%20of%20ML-6.4%20Meinong%20Earthquake%20%28V5.0a%29.pdf#page=2).

### Ruleset (`year-guess-timeline`)

- Years run …, 2 BC, 1 BC, AD 1, AD 2… (no year 0; stored as −2, −1, 1, 2); errors count across
  the boundary correctly (44 BC to AD 14 is 57 years).
- The timeline maps a year to position log((2036 − 3000 BC) / (2036 − y)) / log(5036 / 11): a year
  near today is wide, a century in antiquity narrow.
- Score: round(100 × 2^(−error / h)), h = max(2, 0.04 × (2026 − year)) — a 2000 film 1 year off →
  71, 5 off → 18; a 1066 battle 20 off → 70; a 490 BC battle 100 off → 50; exact → 100.
- Kinds rotate (kind first, then the event; never the same kind twice in a row).

### Modes, interface, controls

Daily (five Normal events, one per era — antiquity or Middle Ages, 1500–1799, 19th century,
1900–1959, since 1960 — in a seeded shuffled order; 500 max; share line; a recap timeline of
every guess against the truth) and Endless (difficulty × era × topic: war & peace, science &
space, arts & media, places & society; the last 1,500 events avoided; End run at any time).
Difficulty: the most-linked 30 % of each kind (Easy), 65 % (Normal), all (Hard). Input: tap or drag
the timeline; nudges −100, −10, −1, +1, +10, +100; a typed year (“1815”, “44 BC”, “44 a. C.”,
“AD 33”, “-44”); keyboard on the focused timeline: ← → one year (Shift ten), Page Up / Down a
hundred, Home / End, Enter locks in. The reveal shows the answer star on the timeline with the
gap shaded, the error, the event's half-points tolerance and the Wikidata source.

### Timed practice

Select the difficulty, era and topic under Endless, then start the clock. Each of five events gets 20 seconds of visible play. When the clock runs out, a valid typed year takes priority over the marker. Incomplete or invalid input falls back to the marker. The reveal names the submitted year and waits for Next. A hidden tab pauses the countdown. Leaving or reloading discards this practice session. No records, achievements or saves change. The result text identifies the mode and omits the answers.

The [Time Clocker rules published by PlayChainle](https://playchainle.com/timeclocker) describe a timed history game. This independent edition has a different range and scoring. See the [research notes](../../../docs/GAME_QUALITY_AUDIT.md#timing-and-ratio-feedback) for limitations.

### Saves, statistics, achievements

Versioned slot with the session (resumable), daily totals, seen events, difficulty, era, topic
and the record (events, average, exact years, daily streak). Achievements: Dated, To the Year,
Antiquarian (≥ 80 before AD 500), Historian (all five daily events ≥ 60), Every Day in History
(7-day streak).

### AI interface

Action k (0–1000) guesses the year at timeline position k / 1000 (always within a quarter of the
tolerance of any year). Observation: kind, English and Spanish name and description — never the
year or Wikidata id. Agents: Random; Typical year (the median position of the kind); Clue words
(every word and word pair of the texts shared with other events votes for their positions,
weighted by idf² and split among them, with the kind's median as a prior; the answer is the
weighted median; the event itself is left out). `npm run evaluate -- year-guess <a> <a> 200 7`,
mean total out of 500: Random 12.5, Typical year 43.6, **Clue words 94.5** (the scoring is strict
near today, where most events are).

### Tests

`tests/engine.test.ts`: data integrity (every kind present, valid years, nothing on screen showing
the year, unique ids) and spot checks (Hastings 1066, Versailles 1919, Waterloo 1815, the
telephone 1876; Thermopylae 480 BC, Marathon 490 BC, Alesia 52 BC, Pharsalus 48 BC); no year 0; the timeline is monotonic, invertible and compressed with age;
scoring examples; typed-year parsing; pools by difficulty, era and topic; the daily (one per era,
deterministic, 500 for exact answers, share line); endless runs (no repeats, bad years rejected,
validation, finishing); agent ordering; adapter contract. `tests/ui.test.tsx`: the daily with the
keyboard slider, a nudge, a typed BC year and Enter, the recap; a rejected year, resume, End run.
`tests/e2e/games/year-guess.spec.ts`: a full daily with taps and nudges (desktop + mobile), and
keyboard / typed play with resume.

### Simplifications

The archived years come from Wikidata. Some discoveries have several milestones and some historical dates are uncertain. A source may describe a different milestone from the generic prompt. The reviewed rows below give more specific wording. The Clue words agent excludes the displayed English title and kind from its votes, including when a reviewed name differs from the original row.

### Switching runs

Schema 1 still reads the latest session. The optional `paused` list keeps the other unfinished runs. Today's and yesterday's daily remain available, with one endless slot per settings combination. A clock rollback hides later dates until they return. Input checkpoints run after 200 ms of inactivity and flush on pause, page hide, backgrounding and unmount. An abrupt process kill can lose pending writes. Archived practice stays separate.

### Comparison practice

A v1 invitation such as `?compare=1-37-0` contains a seed and zero-based set number. Each seed deals eight ten-pair sets. The 160 subjects have distinct IDs and labels per language. Reveals show the two values and sources. Players can review misses and share the same questions. Practice lives in memory and leaves the profile and normal runs alone. Freeze the snapshot, ordering, filters and shared dealer for existing codes when introducing another version.

Endless uses difficulty, topic and era. Save the raw year separately from the marker so an incomplete input can be corrected after a reload. Each comparison matches two events of one type. Battles, wars and treaties are 8–250 years apart. The other seven types are 3–100 years apart. The gap skips year zero. Four-digit years in titles are excluded. Review titles for indirect clues before widening eligibility.

### Pioneer 10 encounter

The archived Q59103 value of 1973 describes the Jupiter encounter. [NASA](https://science.nasa.gov/mission/pioneer-10/) dates the launch to 1972 and the closest approach to December 1973. The single event, recap and v1 comparison now identify the encounter. Science deal 294 and `?compare=1-15-0` reproduce the two cases with an empty history.

### Reviewed launch clues

Science deal 786 opens with Webb on a fresh profile. Each link appears after the guess. These dates describe departures from Earth, even when the clue mentions later work.

- [Hubble](https://science.nasa.gov/mission/hubble/) launched in 1990 (Q2513).
- [James Webb](https://science.nasa.gov/mission/webb/) launched in 2021 (Q186447).
- [Apollo 11](https://www.nasa.gov/mission/apollo-11/) launched in 1969 (Q43653).
- [New Horizons](https://science.nasa.gov/mission/new-horizons/) launched in 2006 (Q48461).
- [Voyager 2](https://science.nasa.gov/mission/voyager/voyager-2/) launched in 1977 (Q48475).
- [Pioneer 11](https://science.nasa.gov/mission/pioneer-11/) launched in 1973 (Q59113).
- [Pioneer 4](https://science.nasa.gov/mission/pioneer-4/) launched in 1959 (Q597119).
- [MESSENGER](https://science.nasa.gov/mission/messenger/) launched in 2004 (Q182539).
- [Mars Pathfinder](https://science.nasa.gov/mission/mars-pathfinder/) launched in 1996 (Q201771).
- [Ingenuity](https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/) launched in 2020 (Q48814715).
- [OSIRIS-REx](https://science.nasa.gov/mission/osiris-rex/) launched in 2016 (Q604428).
- [Mariner 2](https://science.nasa.gov/mission/mariner-2/) launched in 1962 (Q208984).
- [Viking 1](https://science.nasa.gov/mission/viking-1/) launched in 1975 (Q210199).
- [DART](https://science.nasa.gov/mission/dart/) launched in 2021 (Q47482008).
- [Rosetta](https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Rosetta_factsheet) launched in 2004 (Q48572).
- [Philae](https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Rosetta_factsheet) launched in 2004 (Q1041962).

## Specific events and dates

The [27 reviewed milestones](milestones.ts) each include a reference URL. The game now asks about the event described in each clue. For example, the [UN treaty record](https://treaties.un.org/pages/ViewDetails.aspx?chapter=27&clang=_en&mtdsg_no=XXVII-7-d&src=treaty) dates adoption of the Paris Agreement to 2015 and the opening for signatures to 2016. The [NASA Uranus overview](https://science.nasa.gov/uranus/facts/) identifies the seventh planet. The [Computer History Museum](https://www.computerhistory.org/revolution/birth-of-the-computer/4/78) dates the construction of ENIAC through 1945. That date is specific to this machine.

Seven earthquake clues now distinguish the Mexican events by epicentre, name San Francisco in both languages and identify the Italian and Javanese earthquakes by month. See the [USGS Matzaco record](https://earthquake.usgs.gov/earthquakes/eventpage/us2000ar20) and the [INGV sequence](https://emergeo.ingv.it/emergenze-concluse/2016-terremoto-del-centro-italia).

Source links and follow-up details appear on the reveal. The score, timeline, row indices and comparison order are unchanged. A treaty comparison now names the milestone when a reviewed row appears. Check the [tests](tests/milestones.test.ts) before importing new data.

## Calendar rotation from 1 January 2027

All 1,825 draws from 2026 use pack 1. New daily games from day 365 use pack 2. A saved session lacking a calendar field keeps the original dealer. Practice, comparison deals and the topic and era filters retain their earlier selections.

[Calendar code](calendar.ts) groups the eligible rows by period. It reserves ten ambiguous or disputed discovery dates for review and divides each period into three to eight disjoint groups. Every 54 days the game moves to the next group. Within the block it shuffles each group and fills the periods in order of increasing flexibility. Each day still has five different kinds and the daily seed controls presentation order. The [block capacity test](tests/calendar.test.ts) checks that the dealer can fill even the last day when the earlier periods have already used the largest kinds.

The 2027 schedule uses 1,337 distinct rows across 1,825 rounds, up from 999 in the unpublished schedule. Within pack 2 each row has at least 108 intervening days before it can return. This applies to event IDs, including separately dated events that have the same title. The shared calendar depends on fixed source order. Introduce a new pack before changing the pool or the deal algorithm.

## Disputed dates on earlier deals

The [ten archive notes](archiveDates.ts) cover every discovery excluded from pack 2. A normal or hard science deal can still include one, as can an older daily. The question then asks for the original record and supplies the century. A reveal distinguishes the score from documented milestones and gives both the original data link and a reference for the historical account. The recap identifies archive dates separately. No historical credit is implied by an exact score.

The [tests](tests/archiveDates.test.tsx) reproduce all ten entries in both languages. In particular, try the Science filter on normal with `?deal=50` for fluorine or `?deal=215` for paper. The historical dates belong only on the reveal. Preserve these original score targets and use new identities for any new milestones.
