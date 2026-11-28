# #259 Wonder Draft

A card-drafting game for 3–5 cities (one player against the computer, or everyone on one device).
The name is generic; the cards, guilds, wonders, names and art are all original. The catalog
entry asks for simultaneous card drafting across three ages with a wonder to build.

The genre mechanics used here:

- hands of seven cards; each pick everyone keeps one in secret and passes the rest;
- building cards with your own production or by buying from your two neighbours;
- a wonder raised stage by stage by tucking cards under it;
- chains that make later cards free;
- wars with both neighbours at the end of each age;
- science scored as squares plus sets, and guilds that count the neighbours' cards.

The content is our own: the seven resources, 64 cards over three ages (with the player counts
that add each copy), 9 guilds, 7 wonder boards and the numbers.

| File              | Role                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------- |
| `world.ts`        | Resources, cards by age with copies and chains, guilds, wonder boards, constants            |
| `engine.ts`       | Pure rules: decks, hidden choices, the cheapest payment, reveal, passing, wars, scoring     |
| `ai.ts`           | Apprentice and master players                                                               |
| `ai-adapter.ts`   | `GameEnvironment`: integer actions, observations hiding other hands and face-down cards     |
| `RingView.tsx`    | The cities around the table in SVG: strength, wonder stages, who has chosen, pass direction |
| `WonderTable.tsx` | Menu, hand, city in view (wonder and cards), cities, last pick, log, final score            |

## Specification

### Set-up

Each city gets a different wonder board at random, 3 coins and a hand of seven age I cards. A deck
holds, for each card, one copy per listed player count reached (3, 4 or 5), so every age deals
exactly seven cards a city. Age III adds as many guilds as cities plus two, picked at random from
the nine.

### A pick

Every city chooses one card of its hand in secret:

| Choice       | Effect                                                                                 |
| ------------ | -------------------------------------------------------------------------------------- |
| Build        | Pay its cost and add it to the city (never two cards of the same name)                 |
| Wonder stage | Pay the next stage's cost; the card is tucked face down and the stage's effect applies |
| Sell         | Discard it face down for 3 coins                                                       |

A cost is paid with the city's production: its board's resource, its raw-goods and craft cards,
and choice cards (one of several each turn). Whatever is missing is bought from the two
neighbours' tradable production, 2 coins a unit, or 1 with a trading post (raw goods, one side)
or the bazaar (crafts, both sides). Buying does not use up the neighbour's production. A card
whose chain predecessor the city owns is free.

When the last city has chosen, all choices are revealed and resolved together: payments go to
the neighbours, cards are built, coins from cards are counted once everything is in place. The
hands then pass to the left (ages I and III) or the right (age II). After six picks the seventh
card of each hand is discarded and the age ends.

### Cards

| Type      | Ages  | Effect                                                                             |
| --------- | ----- | ---------------------------------------------------------------------------------- |
| Raw goods | I, II | Wood, stone, clay or ore: one, a choice of two, or two of one                      |
| Crafts    | I, II | Glass, linen or parchment                                                          |
| Civic     | all   | Points (2–8)                                                                       |
| Trade     | all   | Coins, trading discounts, a choice of goods for own use, coins and points per card |
| Military  | all   | Strength 1, 2 or 3                                                                 |
| Science   | all   | A symbol: stars, letters or gears                                                  |
| Guild     | III   | Points per card type of the neighbours (or own), per wonder stage, or any symbol   |

### Wonders

Seven boards, each with a resource and three stages. Stage 1 always scores 3 and stage 3 scores 7.
The middle stages: 5 points, 2 strength, 9 coins, a raw good of choice (own use), any science
symbol, raw goods for 1 coin from both sides, or a craft of choice (own use).

### Wars and scoring

At the end of each age every city compares strength with each neighbour: more scores 1, 3 or 5
by age, less costs 1, a tie nothing.

At the end:

- wars: the tokens;
- coins: 1 point per 3;
- wonder: the stages' points;
- civic: the buildings' points;
- trade: points of age III trade cards;
- guilds: their points;
- science: each symbol's count squared, plus 7 per set of all three; wildcard symbols are placed
  where they score most.

The most points win; coins break ties; a remaining tie is shared.

### Modes, interface, controls

The menu offers 3–5 cities and the opponents: apprentices, masters, or everyone on this device.
It also has new game, resume, watch the AI (a master and three apprentices) and your record.

- Your hand shows each card's type, number, cost, effect and chain, with build, wonder-stage and
  sell buttons; build and stage show what they will pay each neighbour. Once you have chosen, the
  card is marked until the reveal.
- With everyone on one device, the hand stays hidden behind a "show my hand" button for each
  player.
- The ring shows the cities around the table with their strength, wonder stages and a tick once
  they have chosen, and arrows in the direction hands pass this age. Clicking a city (or its view
  button) shows it: its wonder stages and its cards by type.
- The last pick panel lists what each city did (sold and tucked cards stay face down).
- The final score splits every city's points by category.
- Keys: 1–7 build that card, H hint.

### Saves, statistics, achievements

The save slot is versioned and validated: cities, boards, cards, stages, coins, hands and hidden
choices. It also holds the opponents and the record. Results against the computer record your
score.

Achievements:

- City of Renown: win.
- Out-drafted: beat the masters.
- Wonder Complete: all three stages.
- Unbeaten: win all six wars.
- Seat of Learning: 20 points from science.

### AI interface

The environment has 3–5 seats. Actions are integers: mode × 7 + the card's place in the hand.
Observations show every city and the seat's own hand. They hide the other hands (only their
sizes), the hidden choices (only who has chosen), the cards others sold or tucked, the discards
and the decks to come.

Agents:

- **Apprentice** tries each card of its hand built, as a wonder stage and sold, and keeps the
  choice that leaves its city worth most. A city is worth:
  - its score now;
  - its production of each resource, up to what costs need, over the picks left;
  - coins to spend;
  - its strength against each neighbour, for the wars to come;
  - science symbols held (they grow with the square);
  - wonder stages still open.
- **Master** ranks its choices the same way. It then plays the best four to the end of the game,
  twice each, with everyone playing as apprentices. The other hands and the decks to come are
  dealt at random from the cards it cannot see. Every choice is tried on the same deals, and it
  takes the one that leaves it furthest ahead of its strongest rival.

Measured (seats rotating):

| Match-up                                | Master wins                      | Even play would win |
| --------------------------------------- | -------------------------------- | ------------------- |
| One master vs two apprentices, 3 cities | 13 of 15 (average 49 against 41) | 5                   |
| One master vs three apprentices, 4      | 10 of 26 (average 47 against 45) | 6.5                 |
| One master vs four apprentices, 5       | 4 of 8 (average 47 against 43)   | 1.6                 |

A game with one master takes about 2.5 s (3 cities) to 6 s (5 cities).

An apprentice against two random cities won 7 of 8 (once a random city scored 42 against its 37).

During tuning:

- **Science.** The first apprentice never built science, since a single symbol scores 1 point.
  Valuing the symbols held for the picks left made it play science as well as civic and military
  strategies.
- **Noise.** With different random deals per choice the master's edge disappeared in the noise.
  It now compares every choice on the same deals. More candidates (six) made it weaker, and
  stopping the look-ahead at the end of the current age did not help.

### Tests

`tests/engine.test.ts`:

- decks for 3–5 cities and the guilds;
- the set-up;
- hidden choices and passing;
- paying with own production and neighbours, discounts, impossible costs;
- choice producers and non-tradable ones;
- chains, duplicates and coin costs;
- wonder stages;
- coins counted after building;
- science scoring;
- wars;
- scoring by category and the end;
- random games;
- codes round-trip and observations (other hands, choices, face-down cards);
- agent strength;
- the adapter contract.

`tests/ui.test.tsx`:

- the first age against apprentices, played through the table;
- everyone on one device: hidden hands, the hint, the last pick, viewing a city, resume.

`tests/e2e/games/wonder-draft.spec.ts`, on desktop and mobile:

- building and selling against the computer, with the reveal;
- resume;
- watch mode.

### Simplifications

- Payment is planned automatically at the cheapest price; you cannot choose to pay a particular
  neighbour.
- Each wonder has one side; no wonder lets you build a discarded card or play the seventh card.
- A city may not build two cards of the same name, even across ages.
