# Organic discovery and measurement

## What ships with the build

Every playable route has a share button. Before completion it points to the game. Afterwards it can include the latest reported outcome, score and time from that page. It excludes launch parameters and user input. The generic link starts the game and does not guarantee a matching deal. Existing copy controls in 22 titles add a clean play link.

Use the end screen for a reproducible challenge in Scale Shift, Word Groups, Theme Strands, both surveys, Category Letters and both quizzes. These links carry a board, day, trio, ordered prompts or seeded settings. They omit player names and typed responses. Recipients play locally. There are no live rooms or remote standings. Copy, selectable text, native sharing and a 1080 × 1080 PNG cover different browser capabilities. Cancelling native share does not count as success.

For example, `#/game/scale-shift?trio=v2-0-1-2` opens Resource Planning in the recipient’s language. The three indices stay within that pack. The link leaves the recipient’s daily score alone.

Category Letters now encodes the topic pool in each invitation. Older v1 tables keep 57 categories. A v2 example is `#/game/category-letters?table=v2-1-es-6-60-1-1-0-normal-0-0` for one Spanish round with six prompts and a one-minute timer. The link replays the same categories without sharing answers.

Price Check has a separate launch-price practice link. For example, `#/game/price-check?launch=1-37-0` opens the menu with **Play shared set**. The code specifies a version, seed and set number. Results share the total, six colour squares and a clean link, omitting answers and unrelated query parameters. The next three sets exhaust this deck, then a new seed starts a fresh cycle. A link starting later in the sequence has fewer sets left. These challenges leave daily progress, records and achievements alone. Unsupported codes show a warning.

The game-specific daily copy controls for #231–246 and #206, #207, #209, #211 and #212 include the local calendar date and pack version. Semantic puzzles also carry the word language. Yesterday and earlier open a practice session without live saves or achievements. Start the selected daily from the menu. Two devices near midnight may disagree about whether a date has arrived. A future or unsupported date displays a notice with a link back to today. Shared surveys and word boards run without writing to the recipient’s active save.

For Disc Soccer, Stack Duel, Snake Arena, Cell Arena, Blocky Arena, Painted Night Ride, Higher or Lower, Doodle Recognizer and When & Where, use **Copy challenge** in the menu before starting. The resulting link supplies the same starting conditions. Players can change settings or release the fixed seed. The last three games can also copy the result and original deal from the end screen. Changing settings after copying means a new link is needed. A saved run loads its own state. The settings format is versioned, but the simulations and content banks can change between builds.

The five party games #213–217 copy anonymous scores, counts or team outcomes on the local device. No captions, words, drawings or participant names enter these links. Their pause screens cover the turn when the document becomes hidden. They are a courtesy for passing the phone, not authentication. Password Rules saves new drafts only after the player selects the local save option. A previously saved live draft remains enabled until the player turns it off or restarts.

The production build generates 210 English guides and 210 Spanish guides, plus a sitemap with the root. Each guide has an independent URL, alternate language links, article artwork, play links, related games, canonical metadata, Open Graph tags and VideoGame JSON-LD. Use the guide URL for previews. A fragment-only game URL shares the site's root metadata. This follows the motivation in [Google's JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics). Search placement and indexing are unverified. Most guides still use the site-wide preview and manifest descriptions. Expand distinctive rules, strategy, FAQs and screenshots game by game.

### Private replay checks

- Try `#/game/category-letters?table=v5-31-es-12-120-1-1-3-hard-0-1` for twelve Ñ prompts. The final bit selects the full alphabet. The deck and accepted examples depend on the invitation version.
- Compare `#/game/rare-answer-dive?set=v3-es-1-38-20-14-10-25-41-42` with its v2 equivalent in a second profile. The questions occupy the same slots. The five revised sheets use the v3 scoring list. The code also works for Crowd Answer Climb. Sharing omits responses.

- Try `#/game/year-guess?compare=1-37-0` or `#/game/size-sense?compare=1-37-0`. After ten choices, copy the result. In a separate profile open the link, change the language and confirm the same questions appear without the earlier selections. Use set numbers 0–7.
- Try `#/game/category-letters?table=v4-31-es-12-120-1-1-3-hard-0-1` for a Spanish table. Check the old v3 link separately. The deal version controls how bots handle scarce answers.
- Try `#/game/word-groups?board=en-37` and `#/game/theme-strands?board=es-25`. Select the invitation. Numeric board positions avoid naming a hidden theme. Try a second profile and verify the link carries no words or saved progress.

### More challenges to try locally

- For One-Star Landmarks, try `#/game/one-star-landmarks?trip=1-37-0`. After five stops, share the total and the five lines of guess marks. The link replays the same stops in the recipient’s language. The next three trips cover the other 15 stops.
- For Category Letters, try `#/game/category-letters?table=v3-31-es-12-120-1-1-0-normal-0-1` for twelve prompts with Ñ. Share the deal after review. Keep player names, guesses and votes off the link.
- For Price Check, try `#/game/price-check?launch=g1-37-0`. Compare six accessory estimates. A friend can open the same set without seeing product names or prices in the copied result.
- For Price Check, open `#/game/price-check?launch=p1-37-0` to play the first six portable devices. The second set uses the remaining six. Copy the score and open the link in another profile to verify that both players see the same configurations. The link leaves the original mixed deck unchanged.
- For Word Groups, open `#/game/word-groups?board=es-32`. The invitation selects a Spanish puzzle even with English menus. The explanation appears after the group is revealed. Keep word lists and explanations out of captions and cards.
- For Theme Strands, open `#/game/theme-strands?board=es-8`. Share the number and hint count without revealing the theme or traced letters. The receiving player can return to their own unfinished boards from the picker.

## Launch sequence after publication

1. **Check the live Pages subpath first.** Open a guide in each language, try its play links in a clean browser, confirm the sitemap and social preview, and complete one real daily challenge. Verify that answers remain hidden in a default share. No deployment or submission has been made in this pass.
2. **Start with one daily game.** Consider [Daily Games to Play](https://dailygamestoplay.com/submit) and [Everdle](https://everdle.com/submit). Review each directory's current criteria and terms. Supply a working direct Scale Shift link, UTC reset, calculator screenshot, controls and attribution. Record submission dates and accepted listings separately.
3. **Seek small opt-in playtests.** Invite an existing maths or geography group only with organizer permission. Ask a pair to compare the same trio and explain one unit conversion. For a party group, try one phone, two seats and seven survey questions. Record where participants needed help. Request no names or raw answers.
4. **Consider an independent HTML build.** Check [itch.io HTML5 packaging requirements](https://itch.io/docs/creators/html5), redistribution terms, iframe sizing, mobile focus, persistence and clipboard access before uploading. Keep GitHub Pages as the canonical distribution.
5. **Use relevant feedback threads selectively.** Review [r/WebGames rules](https://www.reddit.com/r/WebGames/about/rules/) and [r/playmygame rules](https://www.reddit.com/r/playmygame/about/rules/) at the time of posting. These are candidates, without verified permission. Disclose authorship. Skip channels that exclude self-promotion. Avoid duplicated posts, mass outreach, incentives or automated submissions. Defer broader launch platforms until feedback shows a reason to return.

## Demonstration pack

These are captures from automated browser play on an empty test profile. The scores come from actual game logic. They are demonstration results only. The estimates, graph and survey examples include reveals. Use the first frame or a new challenge for spoiler-free posts.

| Game               | Sequence                                                                                                                                                                                | Suggested caption                               |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Scale Shift        | [Calculator](media/scale-shift/scale-calculator-desktop.png), then [reference](media/scale-shift/scale-reveal-desktop.png) or [phone reveal](media/scale-shift/scale-reveal-mobile.png) | How far off was your estimate?                  |
| Graph Forecast     | [Prediction](media/discovery/graph-forecast-drawn-desktop.png), then [observations](media/discovery/graph-forecast-reveal-desktop.png)                                                  | Follow the pink line, then check the green one. |
| Country Shape      | [Outline and first clue](media/discovery/country-shape-desktop.png)                                                                                                                     | Your first guess is 4,340 km away. Where next?  |
| Crowd Answer Climb | [Two-seat results](media/discovery/crowd-answer-climb-party-desktop.png)                                                                                                                | ¿Qué respuesta daría todo el mundo?             |

The graph uses Sweden's death rate per 1,000 people from the [World Bank indicator](https://data.worldbank.org/indicator/SP.DYN.CDRT.IN?locations=SE). Keep the source credit visible. The survey's two seats deliberately played common and uncommon answers to illustrate the scoring. Its popularity bands are editorial.

To refresh, build first and run the Scale Shift, Graph Forecast, Country Shape and survey Playwright specs in a single invocation. Inspect test-results/screenshots for overlays and spoilers before selecting captures. Document any different clues or data series. Playwright replaces its output for each test run. Keep selected PNGs under docs/media. Never include a real profile or personal answers without permission.

## Ready-to-use copy

**Daily listing**

> Scale Shift gives you three estimates and one guess each. Half the answer and twice the answer both score 2×. How close can you get to 1×? Try the [daily trio](https://ale-newport.github.io/Games/#/game/scale-shift) or compare the same questions with a friend. A new set arrives at midnight UTC.

**Spanish challenge**

> ¿Cuánto tardarías en recorrer un río en kayak? En Cambio de escala tienes tres preguntas, una calculadora y un intento por pregunta. Cuanto más cerca de 1×, mejor. [Juega al reto diario](https://ale-newport.github.io/Games/guide/scale-shift/es/) y comparte tu resultado sin revelar las respuestas.

**Graph demonstration**

> I built a game where you draw the missing years of a real chart. Would you keep the line going or turn it around? [Draw your forecast](https://ale-newport.github.io/Games/#/game/graph-forecast) and compare it with the World Bank series.

**Party playtest**

> We’re testing a two-player word game on one phone. You have seven prompts. Try the obvious answer in [Crowd Answer Climb](https://ale-newport.github.io/Games/#/game/crowd-answer-climb), then try an unusual one in [Rare Answer Dive](https://ale-newport.github.io/Games/#/game/rare-answer-dive). Was it clear whose turn came next?

## Local measurement

Profile → Optional local activity starts off. Turning it on creates daily UTC counters for this browser across profiles. Download a JSON report locally or disable to remove the record. Each write prunes days outside the latest 28 calendar days. There is no background deletion while the browser is closed. No identifiers, user answers, scores, full URLs, error strings or network analytics in these counters.

| Counter                                        | Meaning and limitation                                                                    |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------- |
| visit                                          | App entry. Refreshes also count.                                                          |
| catalogueClick, variant                        | Card link or variant activation. Keyboard and pointer paths can differ.                   |
| open, firstInput                               | Module loaded and first pointer or key event in its stage. Input can be a menu action.    |
| result, dailyResult                            | Engine-reported results, including losses, and results explicitly tagged daily.           |
| shareClick, copy, nativeShare                  | Action tried, clipboard write resolved, native API resolved. No delivery receipt.         |
| challengeOpen, challengeStart, challengeFinish | Valid shared trio or quiz opened, attempted or ended. Includes retries and quiz give-ups. |
| error                                          | Game module load failure. Runtime exception tracking remains incomplete.                  |

For a given browser, compare results per open and successful copies or native actions per share click. For supported challenges compare starts per open and ends per start. Leave rates blank for zero denominators. Rematches can push some ratios above one. Rank games by opens, results and errors alongside sample sizes. Look separately at games with many first inputs and few results. These are activity counts. They cannot establish invitation delivery, unique people or population conversion.

## Unmeasured outcomes

Daily and weekly active users, first-visit cohorts returning on day 1 and 7, session depth, time to first play, abandonment, device breakdown, impressions, unlimited starts and referral attribution remain unmeasured across visitors. Count distinct consenting participants in each relevant window only if a future, independently reviewed collection design supports it. Keep client-only counters until governance, data minimisation, retention, withdrawal and hosting have been reviewed. No external monitoring or paid service has been configured.

First candidate experiment after adequate baseline traffic and consent review is daily placement on the home page. Compare daily completions per eligible impression against current placement, watching error rate and time to first play. Define the observation window, minimum detectable effect and stop rule in advance. Do not infer lift from local test sessions.

### Quiz Arcade challenges for private testing

Open `#/game/quiz-arcade?challenge=garden-1&language=es&order=239` or `#/game/quiz-arcade?challenge=parcels-1&language=en&order=239` from the app. Each link fixes the figures and the order. The recipient can compare a result and retry missed questions without receiving someone's typed work. Check whether pairs can reproduce the same questions on two phones. No links have been posted and there are no measured referrals for these quizzes.

## Private replays for Fact Match and Aerial Eye

Use the in-game copy control to share a fresh four-topic run (`?match=1-37`) or a five-photo set (`?spot=1-37-0`, final digit 0–2). The examples use seed 37. Copy includes a score and the replay link. It omits answers, target positions, guesses and local history. These modes leave the normal daily and saved progress alone. No external distribution was performed.

The two challenge menus also support copying before play. The sender reserves the same deal even when clipboard access fails and the manual field appears. Selecting another deal releases the reservation. Existing invitations retain their validated seed and photo set, including seed zero. A Higher or Lower density challenge uses `?arena=1&deal=37&opt_category=density`. Its recap uses the existing setup and score sharing flow.

## Survey invitations and rematches

Include v4 survey invitations in private compatibility checks. Use both language settings and verify the same spelling maps to the same entry in each. Historical invites retain their older scoring. The link still carries only version, language, seat count and question indices. For Caption Battle, compare repeat play across short and long matches with the new scene rotation. Ask separately whether prompts remain clear when a player uses a screen reader. No conversion or retention data has been collected.

## Bilingual practice previews

Forty-four [local captures](media/practice/) show clean practice boards. Flag Reveal shows one deliberate miss to illustrate a clue. Doodle Recognizer shows the local model’s guesses for an unfinished outline. Syllable Bomb uses a three-seat practice invitation with the vocabulary set to the guide language. None displays a solution, real player history or a private profile. Each guide has a localized tip, expandable screenshot and link to view the full image. The same file appears in structured data and social metadata. External platforms can crop it or retain older copies. No public preview or distribution has been tested.

| Guide              | English desktop                                     | Spanish phone layout                                |
| ------------------ | --------------------------------------------------- | --------------------------------------------------- |
| Year Guess         | [English](media/practice/year-guess-en.png)         | [Español](media/practice/year-guess-es.png)         |
| Size Sense         | [English](media/practice/size-sense-en.png)         | [Español](media/practice/size-sense-es.png)         |
| Clue Ladder        | [English](media/practice/clue-ladder-en.png)        | [Español](media/practice/clue-ladder-es.png)        |
| Fact Match         | [English](media/practice/fact-match-en.png)         | [Español](media/practice/fact-match-es.png)         |
| Word Groups        | [English](media/practice/word-groups-en.png)        | [Español](media/practice/word-groups-es.png)        |
| Theme Strands      | [English](media/practice/theme-strands-en.png)      | [Español](media/practice/theme-strands-es.png)      |
| Country Shape      | [English](media/practice/country-shape-en.png)      | [Español](media/practice/country-shape-es.png)      |
| Price Check        | [English](media/practice/price-check-en.png)        | [Español](media/practice/price-check-es.png)        |
| Rough Guess        | [English](media/practice/rough-guess-en.png)        | [Español](media/practice/rough-guess-es.png)        |
| Order of Magnitude | [English](media/practice/order-of-magnitude-en.png) | [Español](media/practice/order-of-magnitude-es.png) |
| Plot the Point     | [English](media/practice/plot-the-point-en.png)     | [Español](media/practice/plot-the-point-es.png)     |
| Graph Forecast     | [English](media/practice/graph-forecast-en.png)     | [Español](media/practice/graph-forecast-es.png)     |
| Trend Draw         | [English](media/practice/trend-draw-en.png)         | [Español](media/practice/trend-draw-es.png)         |
| Number Line        | [English](media/practice/number-line-en.png)        | [Español](media/practice/number-line-es.png)        |
| Gap Graph          | [English](media/practice/gap-graph-en.png)          | [Español](media/practice/gap-graph-es.png)          |
| Closest Call       | [English](media/practice/closest-call-en.png)       | [Español](media/practice/closest-call-es.png)       |
| Equation Guess     | [English](media/practice/equation-guess-en.png)     | [Español](media/practice/equation-guess-es.png)     |
| Doodle Recognizer  | [English](media/practice/doodle-recognizer-en.png)  | [Español](media/practice/doodle-recognizer-es.png)  |
| Scale Shift        | [English](media/practice/scale-shift-en.png)        | [Español](media/practice/scale-shift-es.png)        |
| Syllable Bomb      | [English](media/practice/syllable-bomb-en.png)      | [Español](media/practice/syllable-bomb-es.png)      |
| Higher or Lower    | [English](media/practice/higher-lower-en.png)       | [Español](media/practice/higher-lower-es.png)       |
| Flag Reveal        | [English](media/practice/flag-reveal-en.png)        | [Español](media/practice/flag-reveal-es.png)        |

To refresh, build first and run `CI=1 E2E_PORT=4218 node_modules/.bin/playwright test tests/e2e/practice-previews.spec.ts --workers=2 --retries=0`. Review the PNGs in the test result folders for legibility and spoilers before replacing the corresponding files here. Rebuild to copy them to the individual guide folders and check their bytes and metadata. Run `tests/e2e/guide-previews.spec.ts` on that build for keyboard disclosure and play links.

## Ninth-pass practice challenges

- Share a [US vehicle price set](../src/games/price-check/launch.ts) with a group that enjoys cars. Start with `#/game/price-check?launch=v1-37-0`. Guess the base price first, then compare how delivery changes the subtotal. Set 1 opens the other six. Shared results include the pack, seed, set and scores. The announced prices stay in the reveal.
- Invite a geography player to `#/game/country-shape?spin=1-13`. The shape is turned, but the distance arrows still use north at the top. The challenge reproduces the angle and bonus options. The result includes a direction grid and optional stars. Playing an invitation leaves existing saves and statistics alone.
- Try both models in Scale Shift with the same three indices. Compare `?trio=v1-896-3385-4803` and `?trio=v2-896-3385-4803`. Open the measurement comparison after the first lock to see how much the result changes.

These are private testing suggestions. Neither the screenshots nor the handoff links demonstrate referrals, retention or public traffic.

## Tenth-pass practice and invitations

- Open `#/game/price-check?launch=c1-37-0` for six camera bodies. Continue to the matching kit round or send `#/game/price-check?launch=c1-37-1` to play that half independently. The [announcement ledger](GAME_CONTENT_EXPANSION.md#camera-pairs-and-us-price-history) explains what changes. Keep prices out of invitations.
- The [Word Groups](../src/games/word-groups/README.md) and [Theme Strands](../src/games/theme-strands/README.md) guides lead to the same games. From the game menu, open the latest unplayed board or choose a specific board. Try `#/game/word-groups?board=es-56` and `#/game/theme-strands?board=en-42` to check a shared puzzle. Shared play leaves personal drafts and results alone.
- For Caption Battle, choose two to four people on one device and select No bots. Share only the built-in aggregate recap. No written captions, names, photos or ballots are needed. Do not promise anonymity at a two-person table, where each player can identify the other caption.
- Four more guides now have bilingual practice images and tips. These pages have local navigation tests. We have no measurements of search ranking, click-through or return visits from this change. Nothing was posted or distributed.
