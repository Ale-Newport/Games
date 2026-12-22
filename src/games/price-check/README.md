# #237 Price Check

A price-guessing game on real records (generic name; original design — the brief: guess real
prices with descriptions, images, characteristics, verified prices and historical context, from
properly licensed data).

| File                          | Role                                                                |
| ----------------------------- | ------------------------------------------------------------------- |
| `engine.ts`                   | Pure rules: items, pools, scales, scoring (two rules), sessions     |
| `PriceGame.tsx`               | Menu, record, play (item card, price box), reveal, results          |
| `CategoryArt.tsx`             | Original illustrations for the eight categories                     |
| `ai-adapter.ts`               | `GameEnvironment` and agents                                        |
| `items.json`                  | Items, prices and inflation price levels (generated)                |
| `images/`, `credits.json`     | 277 Wikimedia Commons thumbnails with author, licence and file page |
| `tools/fetch-prices.ts`       | Wikidata download (P2284 in 14 currencies)                          |
| `tools/generate-prices.ts`    | Validation, inflation levels, `items.json`                          |
| `tools/fetch-price-images.ts` | Commons thumbnails + credits (shrunk to 240 px JPEG; prunes stale)  |

## Specification

### Data

- **Prices**: Wikidata P2284 (CC0), downloaded 2026-11-28, in USD, EUR, GBP, JPY, CAD, AUD, CHF,
  SEK, INR, CNY, KRW, RUB, PLN, CZK. Only items of allow-listed classes, grouped as video games
  (games, DLC, bundles), consoles (and controllers), computers & parts, phones, cameras & audio,
  art & collectibles (paintings, sculptures, Fabergé eggs), aircraft, software and books.
  Checks: no part-qualified statements; preferred rank wins; the earliest dated price is the
  recorded price (its point in time, else publication, else inception year — undated prices are
  dropped); same-year statements must agree within 5 %; plausible range per category (scaled per
  currency); categories other than books and games need at least one Wikipedia article (this
  removed self-promotional entries). Result: **1,149 items**. Tests check iPhone 12 (US$799, 2020) and Ouya (US$99).
- **No second-hand prices**: there is no open, verifiable dataset of used-item prices, so the
  game uses launch and sale prices only (stated in the rules).
- **Pictures**: 277 items have a Wikimedia Commons image (all freely licensed: public domain,
  CC0, CC BY, CC BY-SA); each is shipped as a 240 px JPEG and credited (author, licence, file page)
  on the reveal. Others show an original category illustration.
- **Today's money**: price levels chained from World Bank consumer-price inflation
  (FP.CPI.TOTL.ZG, CC BY 4.0) of each currency's country (EU for the euro); e.g. US$100 in 1980 ≈
  US$379 in 2024 (official CPI ratio ≈ 3.81).

### Ruleset (`price-check-wikidata`)

- Scale per category and currency: its price extent widened ×10 each way (log slider).
- **Closest**: `100 · e^(−1.5 · |ln(guess / price)|)`, exact (100) within 2 %: 10 % → 87, 25 % →
  72, 50 % → 54, ×2 or ½ → 35.
- **Don't go over**: same, but any guess above the price by more than 0.5 % scores 0.
- Difficulty: Easy — pictured items from 1990 on with ≥ 10 sitelinks; Normal — pictured or ≥ 5
  sitelinks; Hard — all. Category drawn first (no category twice in a row).
- Daily: six Normal items, Closest rule, seeded by date; Endless: rule × difficulty × category,
  unseen eligible items first, then the oldest eligible item.

### Launch price challenges

[launch.ts](launch.ts) lists 72 bilingual US configurations across 45 manufacturer announcements. The original `1` seed order still gives four sets of six from 24 configurations. The `p1` portable and `g1` accessory collections each shuffle their own 12 configurations into two sets of six. The vehicle deck `v1-37-0` uses the announcement year in the question and the model year in the description. Score the advertised US MSRP before delivery or tax. Each reveal adds the cited delivery or handling fee to the base price. The fixed slider spans $1,000 to $1,000,000 across both sets. The end screen shares the set without storing a new score or replacing a live game. Each reveal links the announcement.

The camera pack uses the same model order twice. Try `?launch=c1-37-0` for six bodies and `?launch=c1-37-1` for those cameras with the specified lenses. The second reveal compares the complete kit with the original body price. The difference is the cost of upgrading the bundle. Retail lens prices may differ.

Keep these values separate from the historical Wikidata scores. Nineteen legacy questions explicitly ask for the recorded value. Five omit the US inflation estimate because the cited dates do not align.
See the [source ledger](../../../docs/GAME_CONTENT_EXPANSION.md) for the comparisons.
Run `node --import tsx tools/check-photo-credits.ts` to recheck the 277 Commons photo credits.

### Interface and controls

The category illustration stays visible while a photo loads. If the photo module or JPEG fails to load, the illustration remains and the question is still playable.

Item card (photo or illustration, category, name, description, year, currency, the rule), price
box (value in the item's currency via `Intl`, ÷/×1.5 buttons, log slider, type-in field with
validation), keys ← → ×1.05 (Shift ×1.5), Enter. Reveal: score (or “Over the price!”), price, ratio,
today's money, Wikidata link and photo credit.

### Saves, statistics, achievements

Schema 1 keeps the latest unfinished run in `session` and any others in the optional `paused` list, alongside daily totals, seen items, settings and records. You can resume today’s daily, yesterday’s daily and one endless run per combination of rule, difficulty and category. Draft estimates and locked reveals survive a normal pause and reload. The input field uses the saved locale to handle typed decimals. Practice sets skip these saves.
Achievements: Window Shopper, Price Is Right (within 2 %), Auctioneer (≥ 70 on art), Just Under
(≥ 90 under don't-go-over), Regular Shopper (7-day streak).

### AI interface

Action k guesses 10^(scale start + 0.02 k). Observation: rule, item id, category, currency, year,
name, scale — never the price. Agents: Random; Typical for its kind (category & currency median,
item left out); Similar products (median of up to five same-category items sharing name words,
else the category). Tried and rejected for doing worse: a year-weighted median and carrying
prices through consumer inflation (technology gets cheaper). `npm run evaluate -- price-check <a>
<a> 200 7`, mean total out of 600: Random 75.3, Typical 191.9, **Similar products 219.3**.

### Tests

`tests/engine.test.ts` (bank integrity, launch-price spot checks, every credited picture present
with author and licence, inflation levels, both rules' scoring, pools, daily determinism,
illegal guesses, validation, agent ordering, estimates never read the item's price, adapter
contract); `tests/ui.test.tsx`; `tests/e2e/games/price-check.spec.ts` (desktop + Pixel 7).

### Secondary sources

The SNES and Astro City Mini V questions keep Wikidata as the scoring target. After the guess, dated press coverage provides separate comparison figures. The source link identifies press coverage because neither link is a manufacturer announcement. The historical records do not specify the bundle. Recheck both the pre-guess wording and the post-guess links in English and Spanish when refreshing the snapshot.

### Price calendar

From January 1, 2027, pack 2 rotates all 332 normal items once per cycle. Each group of three consecutive slots comes from three categories. This reduces the previous bias toward vehicles with only five eligible rows. A cycle can end partway through a daily. Sessions without a calendar tag keep the previous algorithm. The archive test covers all six prices on the first new day.

Before changing the normal pool, preserve the current row order for this calendar. Test the category spacing around the join and the old deals in tests/platform/daily-rotation.test.ts.

After locking deal 12 or 112 on Hard in Tech, open the second historical note. [TIME](https://time.com/archive/6717885/hold-on-to-your-joysticks/) describes the planned Super Nintendo package. [Nintendo Life](https://www.nintendolife.com/news/2021/05/this_christmas_were_getting_a_nes-like_console_that_plays_physical_carts) distinguishes the two Evercade VS configurations. These are contemporary reports. Neither establishes the package behind the archived Wikidata amount.
