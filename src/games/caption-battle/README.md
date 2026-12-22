# #216 Caption Battle

The meme-captioning party game (generic name; every picture is an original SVG illustration, every
bot caption is original), for up to four people on one device with optional bots. With two to four people, choose No bots to score only human votes. In that mode seat one counts toward profile results and achievements. Ties share the same podium rank. Solo and Watch still include bots.

| File                    | Role                                                                |
| ----------------------- | ------------------------------------------------------------------- |
| `scenes.tsx`            | 16 illustrated scenes with 104 captions per language                |
| `engine.ts`             | Pure rules: rounds, captions, 1–5 star ratings, bonus, totals       |
| `CaptionGame.tsx` + CSS | Lobby, hand-overs, captioning with preview, rating, gallery, podium |
| `ai-adapter.ts`         | One-round environment (choose a caption) and agents                 |

## Specification

### Ruleset (`caption-battle-stars`)

- Each 3- or 5-round match deals distinct scenes. While the game stays open, rematches use the remaining scenes before starting a new rotation. A fresh cycle never opens with the previous scene. Across rematches, the game keeps only scene IDs and unused caption indices for bot rotation.
- Captioning allows 75 seconds by default, 120 seconds or no limit. The clock starts when each player is ready and stops while hidden. Schema 1 lobbies without a time setting use 75 seconds. Up to 90 characters, "top / bottom" splits the text like classic memes;
  an empty caption becomes "…".
- Rating: every player rates every other caption 1–5 stars. The ballot order is shuffled for each voter. Each card starts at three visible stars. Use the arrow keys, Home or End to change a vote. A caption scores the stars it
  receives; the round's best (ties share) gets +3. Highest total after the last round wins.

### Bots

[Local play](partyLines.ts) adds 88 captions per language to the original 104. Each scene cycles through 12 bot lines per language. Six bots see the scene twice before repeating. The AI evaluation keeps the original menu and bot pool. They rate by a declared taste:
3 stars ± their generosity (−0.7…+0.7), minus up to 1.5 for distance from their favourite length,
+0.6 for relatable phrasing ("me when…", "yo cuando…"), −1.5 for one-word captions, ± seeded
noise. **Simplification:** bots cannot judge humour; their taste is this explicit heuristic.

### Saves

`saveSlot` schema 1 stores lobby settings; games are not resumed.

### AI interface

One round vs four bots (config `{ lang }`): actions `c:<i>` choose a line from a menu (the scene's
bank, lines from other scenes, "lol"); reward = average stars received / 5. Agents: random and
the crowd pleaser (predicts the bots' ratings), which scores higher than random in tests.

### Tests

`tests/game.test.ts` (scenes, captions, ratings, bonus, totals, bot taste, environment, adapter
contract), `tests/ui.test.tsx`, `tests/e2e/games/caption-battle.spec.ts`.
