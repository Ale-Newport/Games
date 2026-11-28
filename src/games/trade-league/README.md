# #257 Trade League

A card-driven trading game for 1–4 players. The name is generic; the land, cities, cards,
patrons, names and art are all original. The catalog entry asks for a card-driven trade network
with card-based scoring.

The genre mechanics used here:

- a hand of role cards, one played per turn, with a card that takes them back;
- colonists moving on land and sea networks;
- houses built in cities next to them;
- provinces that produce for everyone with a house there;
- a market of new cards whose price rises by position;
- end scoring where every card counts for its patron.

The content is our own:

- the land of Vallmont: a capital, 21 named cities in 7 provinces, 33 roads and 12 sea lanes;
- five goods with prices and house costs;
- 8 starting cards and 25 market cards in 4 phases;
- six patrons with our own scoring rules;
- the end conditions and bonus.

| File              | Role                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------- |
| `world.ts`        | Vallmont, goods, prices, house costs, cards, patrons, market surcharges, limits        |
| `engine.ts`       | Pure rules: dealing, every role, building, production, trade, buying, the end, scoring |
| `ai.ts`           | Clerk and magnate players                                                              |
| `ai-adapter.ts`   | `GameEnvironment`: integer action encoding, observations hiding the market deck        |
| `LeagueMap.tsx`   | Vallmont in SVG: provinces, roads, lanes, cities by good, houses, colonists            |
| `LeagueTable.tsx` | Menu, hand, step panels, market, houses, provinces, log, final score                   |

## Specification

### Vallmont and the set-up

Port Ardent, the capital, is joined to the 21 cities by land roads, and coastal cities also by sea
lanes. The cities' goods are dealt per seed: 5 brick, 5 grain, 4 tools, 4 wine and 3 cloth.
Neither wine nor cloth is ever dealt next to the capital. Each province's bonus good is the
dearest good among its cities.

| Good  | Sells for | Buying costs | A house there costs         |
| ----- | --------- | ------------ | --------------------------- |
| Brick | 3         | 4            | 1 grain + 1 coin            |
| Grain | 4         | 5            | 1 brick + 1 grain + 2 coins |
| Tools | 5         | 6            | 1 brick + 1 tools + 3 coins |
| Wine  | 6         | 7            | 1 brick + 1 wine + 4 coins  |
| Cloth | 7         | 8            | 1 brick + 1 cloth + 5 coins |

The coin part of a house's cost is multiplied by 1 plus the number of houses already in the city.

Each player starts with:

- the hand: Steward, Builder, Patrician, Reeve ×2, Merchant, Settler, Mimic;
- coins: 5 for the first player, one more per seat after;
- goods: 1 brick, 2 grain, 1 tools, 1 wine, 1 cloth, in a store of 12;
- a land colonist and a sea colonist in the capital.

The market shows 7 cards. The deck holds the rest, phase by phase, each phase shuffled.

### A turn: play one card

| Role       | Action                                                                                                                                                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Builder    | Move colonists one step at a time, as many steps as you have colonists (land along roads, sea along lanes); then build houses in cities where a colonist stands or next to one along its network (not the capital, one house per city each) |
| Reeve      | A province (not spent) produces: every house there gives its owner 1 of the city's good, and you take the province's bonus good; the province is spent. Or collect 2 coins per spent province and reopen them all                           |
| Merchant   | 3 coins, then sell or buy any number of up to two kinds of goods; each kind is either sold or bought                                                                                                                                        |
| Patrician  | Buy up to 2 market cards: their goods plus the slot surcharge (0, 1, 1, 2, 2, 3, 3 coins left to right). The display slides left and refills from the deck                                                                                  |
| Settler    | Found colonists (1 grain + 1 tools each, at most 3 land and 3 sea) in the capital or a city with your house; or take 5 coins + 1 per colonist                                                                                               |
| Mimic      | Take the action of the last card a rival played (not a mimic)                                                                                                                                                                               |
| Specialist | Each of your houses in cities of its good produces 1                                                                                                                                                                                        |
| Steward    | Take every played card back (+1 coin for each beyond three, the steward included); then you may found a colonist in the capital                                                                                                             |

Goods beyond the store's 12 are lost.

### The end and scoring

When someone builds their 12th house, or the market cannot refill, that player gains 7 points.
Everyone else then plays one more turn. The game also ends after 40 turns each.

Every card a player owns, in hand or played, scores for its patron:

| Patron  | Points                                                                     |
| ------- | -------------------------------------------------------------------------- |
| Hearth  | 1 per 10 coins of wealth (coins + goods at their selling price)            |
| Crown   | 1 per house outside brick cities                                           |
| Harvest | 1 per province with your house                                             |
| Coin    | 2 per kind of good your houses' cities make                                |
| Banner  | 2 per colonist                                                             |
| Craft   | 3 (brick, grain) or 2 (tools, wine, cloth) per house in cities of its good |

The most points win; coins break ties.

### Modes, interface, controls

The menu offers 2–4 players and the opponents: clerks, magnates, or everyone on this device. It
also has new game, resume, watch the AI (a magnate and two clerks) and your record. Hands are
public in this game, so there is no hand-off.

The map shows provinces (dimmed when spent), roads, dashed sea lanes, cities coloured by their
good, houses and colonists. Each city's tooltip gives its good, house cost and owners.

Your hand shows each card's role, action and patron, with a play button. In the builder's step,
click a city with your colonists (clicks cycle through them, or use the buttons), then a
highlighted neighbour, then done. Build by clicking highlighted cities. Other steps have their
own buttons: provinces, collect, sell and buy, colonists, cash, copy, buy from the market (each
card with its cost and patron).

Panels show every house's coins, goods, houses, colonists, cards, last card and points so far.
The provinces' state, the log and the final score follow. Keys: D done, H hint. On phones the
map scrolls sideways.

### Saves, statistics, achievements

The save slot is versioned and validated: goods, coins, the store limit, colonists, houses, every
market card in exactly one place, and steps. It also holds the opponents and the record. Results
against the computer record your points.

Achievements:

- Guild Master: win.
- Out-traded: beat the magnates.
- Closing Time: end the game yourself.
- Everywhere: a house in every province.
- Full Hand: 14 cards.

### AI interface

The environment has 2–4 seats. Actions are integers:

- play or copy a card;
- move colonist n to a city;
- build in a city;
- buy a market slot;
- a province;
- collect;
- sell or buy a good;
- a land or sea colonist at a city;
- cash;
- done.

Observations hide the generator and the market deck order (only its size).

Agents:

- **Clerk** plays each card in its hand out step by step and keeps the card that leaves it worth
  most. A position is worth:
  - its score now;
  - coins at 0.3, and 0.08 beyond 15;
  - goods at about a third of their price;
  - 4 per card owned (another action and patron);
  - 0.6 per house it could build next;
  - 1.2 per house.
- **Magnate** ranks its cards the same way. It then plays the best three on, twice each, for
  four rounds of card plays. Everyone plays as a clerk, and the market deck is reshuffled since
  it cannot know it. It takes the card that leaves it furthest ahead of its strongest rival.

Measured (seats rotating):

| Match-up                               | Magnate wins                                                          | Even play would win |
| -------------------------------------- | --------------------------------------------------------------------- | ------------------- |
| Magnate vs clerk, 2 players            | 15 of 16 (average 116 against 86); 9 of 12 with the test's seat order | 8 / 6               |
| One magnate vs two clerks, 3 players   | 3 of 9 (average 88 against 86): no real edge                          | 3                   |
| One magnate vs three clerks, 4 players | 1 of 6, average 66 against 65 (one look-ahead per card)               | 1.5                 |

Clerks beat random play 10 of 10.

During tuning:

- **Card value.** The first clerk valued coins too much and rarely bought cards, so games never
  ended. Owning cards was given a value and coins beyond 15 a lower one.
- **A loop.** A clerk sold and bought the same good back and forth forever. The rule now lets
  each good be either sold or bought in one merchant action, which also keeps random games
  finite.
- **Seat effect.** With one look-ahead per card the magnate won 7 of 8 from the first seat but
  only 4 of 8 from the second. Two look-aheads per card made the second seat win 4 of 6 on the
  test seeds.

### Tests

`tests/engine.test.ts`:

- the map: sizes, provinces, connectivity, lanes, unique cards;
- dealing goods away from the capital, and the set-up;
- the builder: moves, spots and rising costs;
- the patrician: buying and the refill;
- the reeve: production, bonus, collecting and reopening;
- the merchant: coins, two kinds, no buying back what was sold, the store;
- the settler: colonists or cash;
- the steward and the mimic;
- a specialist;
- each patron;
- the 12th house with the bonus and last turns;
- random games;
- codes round-trip and observations;
- agent strength;
- the adapter contract.

`tests/ui.test.tsx`:

- ten turns against clerks, played through the table;
- the builder by clicking the map (colonist, destination, house);
- resume.

`tests/e2e/games/trade-league.spec.ts`, on desktop and mobile:

- the builder by clicking the map;
- a house;
- the computer's turn;
- resume;
- watch mode.

### Simplifications

- Colonists stand on cities rather than on the roads between them; they build where they stand
  or next door.
- The reeve's collection is a flat 2 coins per spent province.
- Market surcharges are paid in coins, not goods.
- There is no ongoing card effect beyond the specialists' production.
- The game also ends after 40 turns each.
