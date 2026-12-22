# Scale Shift · #265

The [reference FAQ and walkthrough](https://fermi.gg/) describe three estimates, one lock each, a calculator, a mean multiplier, reveal arithmetic, an archive and social cards. Scale Shift uses its own English and Spanish hypothetical models. The clock resets at 00:00 UTC. December 1, 2026 is the first generated archive date. Earlier archive sets are generated retrospectively, with no implied historical scores or prior publication.

Play at `#/game/scale-shift`. Daily links specify the day offset. Unlimited links specify three ordered indices relative to one pack of 5,008 measurements. v1 selects Original and v2 selects Resource Planning. Daily, archive and default deals retain the original pool. Only known, distinct indices are accepted. A friend's run and archived trios do not count for streaks or personal bests. Daily and unlimited share the best score. The calculator evaluates bounded arithmetic with parentheses, decimal point or comma, exponents and ordinary precedence. Omit thousands separators. Inputs outside 10⁻⁹ to 10¹⁸ are rejected.

For each answer, divide the larger by the smaller. Average the three factors before rounding. For example, an exact answer and two estimates off by a factor of two give 5/3. The models are hypothetical. Measurement dates, assumptions and sources appear in the game. Fractional counts are allowed as expected values.

IndexedDB profile saves hold daily locks, scores, one unlimited session and recent question order. Starting a new unlimited set replaces the current unlimited run. Friend play is transient. IndexedDB checks the previous trio and guesses before accepting each lock, preserving unrelated rounds. A stale tab displays a notice and reloads the current progress. In-memory fallback, adapters without transactional updates and separate devices cannot coordinate these locks. The app does not collect submitted numbers or calculate player percentiles on a server.

Tests cover scoring, expression safety, deterministic challenges, content, invitation parsing and the AI interface. Browser scenarios exercise both languages, actual calculator buttons, invalid input, daily reload, PNG download, manual text fallback, invitation, archive entry, conflicting tabs, both invitation versions and themed rematches. The desktop and phone examples in [media](media/scale-shift/) are actual test captures.

## Measurement and model checks

The [worked examples](../src/games/scale-shift/tests/models.test.ts) cover every question against one independent example per model and both result units. For instance, 2,880 thirty-second messages take a day. The resource model uses 3.14 where it explicitly says so. The original circumference models use π. Counts like room demand are averages and can be fractional.

Six measurements were checked against public records for both packs. The first four use Spain’s World Bank series with the API reporting a 2026-12-16 update. These links can change as new estimates replace earlier ones. The saved values use three significant digits for these series and four for Boston. The bridge measurement includes approaches. Its stored zero year means the game omits the date.

| Reference                                                                                                                                  | Year |         Source value |        Game value |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ---- | -------------------: | ----------------: |
| [Passengers carried](https://api.worldbank.org/v2/country/ESP/indicator/IS.AIR.PSGR?format=json&date=2020:2025)                            | 2023 |       94,101,520.461 |        94,100,000 |
| [Population](https://api.worldbank.org/v2/country/ESP/indicator/SP.POP.TOTL?format=json&date=2020:2025)                                    | 2025 |           49,359,198 |        49,400,000 |
| [GDP in current US dollars](https://api.worldbank.org/v2/country/ESP/indicator/NY.GDP.MKTP.CD?format=json&date=2020:2025)                  | 2025 | 1,909,685,061,758.43 | 1,910,000,000,000 |
| [International tourist arrivals](https://api.worldbank.org/v2/country/ESP/indicator/ST.INT.ARVL?format=json&date=2020:2025)                | 2020 |           36,410,000 |        36,400,000 |
| [Boston census population](https://www.census.gov/quickfacts/fact/table/bostoncitymassachusetts/PST120225)                                 | 2020 |              675,647 |           675,600 |
| [Golden Gate Bridge total length in metres](https://www.goldengate.org/bridge/history-research/statistics-data/design-construction-stats/) | —    |                2,737 |             2,737 |

Interpret air travel by [carrier registration](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/IS.AIR.PSGR) and tourism by [arrivals](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/ST.INT.ARVL). The sample checks the underlying measurements. The rates, scenarios and resulting answers are hypothetical. Other records still need source review. No pack order, score or date was changed by these checks.
