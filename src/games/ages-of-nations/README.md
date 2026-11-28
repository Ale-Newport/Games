# #258 Ages of Nations

A civilization card game for 1–4 players (against the computer or everyone on one device). The
name is generic; the cards, events, numbers, names and art are all original. The catalog entry
asks for a civilization card engine across three ages.

The genre mechanics used here:

- a sliding row of cards that costs more actions to the right;
- civil and military actions set by the government;
- workers placed in buildings of three levels, unlocked by technologies;
- food, ore, science, culture, happiness and strength as the nation's economy;
- wonders built stage by stage;
- events after each round that punish the weakest or reward the leaders;
- three ages, and culture as the score.

The content is our own: six building kinds and their yields and costs, 39 cards (12 technologies,
3 governments, 7 wonders, 7 leaders and 10 boons), 18 events, the row costs and the limits
on growth.

| File              | Role                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------ |
| `world.ts`        | Buildings, yields, costs, limits, cards, row costs, events, rounds                   |
| `engine.ts`       | Pure rules: set-up, every action, end of turn, events, the slide, ages, the end      |
| `ai.ts`           | Chieftain and sovereign players                                                      |
| `ai-adapter.ts`   | `GameEnvironment`: integer action encoding, observations hiding deck and event order |
| `AgesTrack.tsx`   | The fifteen rounds in SVG, with the event that struck after each                     |
| `NationBoard.tsx` | One nation's buildings by kind and level, with build and upgrade buttons             |
| `AgesTable.tsx`   | Menu, card row, actions, nation and nations panels, log, final standings             |

## Specification

### Set-up

Every nation starts with 8 workers: 2 on farms, 2 on mines, 1 in a lab, 1 in a temple, 1 in a
barracks (all level 1) and 1 idle. It has 2 food, 2 ore, no science or culture, and the starting
government (despotism): 4 civil actions, 2 military actions, at most 2 workers in each urban kind.

Each age has its own deck, shuffled per seed; the row shows 8 cards of age I. Each age also has six
events, shuffled; five of them strike during the age.

### Buildings

| Kind     | Level 1     | Level 2                | Level 3                | Ore to build (1/2/3) |
| -------- | ----------- | ---------------------- | ---------------------- | -------------------- |
| Farm     | 1 food      | 2 food                 | 3 food                 | 2 / 4 / 6            |
| Mine     | 1 ore       | 2 ore                  | 3 ore                  | 2 / 4 / 6            |
| Lab      | 1 science   | 2 science              | 3 science              | 3 / 5 / 7            |
| Temple   | 1 happiness | 2 happiness, 1 culture | 3 happiness, 2 culture | 3 / 5 / 7            |
| Theater  | 1 culture   | 2 culture              | 3 culture              | 3 / 6 / 8            |
| Barracks | 1 strength  | 2 strength             | 3 strength             | 2 / 4 / 6            |

Labs, temples and theaters are urban: the government limits the workers in each.

### A turn

The nation spends its actions in any order, then ends its turn:

| Action      | Cost                                                         | Effect                                                  |
| ----------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| Take a card | 1, 1, 1, 2, 2, 2, 3, 3 civil by slot; science for some cards | See the card types                                      |
| Grow        | 1 civil + 2 food + 1 per 4 workers                           | An idle worker (18 at most)                             |
| Build       | 1 civil (barracks: 1 military) + the level's ore             | An idle worker into a building of a known level         |
| Upgrade     | 1 civil (barracks: 1 military) + the difference in ore       | A worker moves up a level                               |
| Stage       | 1 civil + the stage's ore                                    | The next stage of the wonder being built                |
| End turn    | —                                                            | Produce, eat, pay for hunger and unrest; actions refill |

Card types:

- **Technology** (science): unlocks level 2 or 3 of a kind (level 3 needs level 2 first).
- **Government** (science): new civil and military actions and urban limit, from now on.
- **Wonder**: becomes the wonder being built (one at a time); when its stages are done it yields
  every turn and/or once.
- **Leader**: replaces the previous one; yields every turn, an extra civil action or discounts.
- **Boon**: food, ore, science or culture at once.

At the end of the turn the nation makes its yields. It eats 1 food per 3 workers; each missing
food costs 2 culture. Each worker beyond 8 needs 1 happiness; each missing happiness costs 1
culture.

### Rounds, events, ages, the end

When the last seat ends its turn, the age's next event strikes:

| Age | Events                                                                                                                                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I   | Raid (weakest −3 ore), Harvest Fair (all +2 food), Border Feud (strongest +2 culture), Wandering Scholars (most lab workers +2 science), Drought (all −2 food), Pilgrims (most happiness +2 culture)                                 |
| II  | Invasion (weakest −4 culture), Great Market (all +3 ore), Arms Race (strongest +3 culture), Enlightenment (most science +3 culture), Famine (least food after eating loses a worker), Celebration (all +1 culture per temple worker) |
| III | War (weakest −6 culture), Boom Time (all +4 ore), Supremacy (strongest +5 culture), Golden Age (all +1 culture per 2 happiness), Unrest (least happiness −4 culture), World Exposition (most theater workers +4 culture)             |

Ties all count. Then the two leftmost cards leave, the row slides left and refills from the
current age's deck. Rounds 1–5 are age I, 6–10 age II, 11–15 age III. After round 15 the most
culture wins (ties share the win).

### Modes, interface, controls

The menu offers 2–4 players and the opponents: chieftains, sovereigns, or everyone on this device.
It also has new game, resume, watch the AI (a sovereign and two chieftains) and your record.
Everything is public, so there is no hand-off.

- The track shows the fifteen rounds, the current one highlighted, and under each past round the
  event that struck (red: punished the weakest, gold: rewarded the leaders, green: everyone).
- The card row shows each card's type, cost in civil actions, name and effect, with a take button.
- The buildings board shows each kind and level with a pip per worker, the yield per worker and,
  on your turn, build and upgrade buttons with their ore cost.
- The actions panel has the action pips, grow, wonder stage, end turn and hint. On phones it comes
  first and stays at the top while you scroll.
- The nation panel shows stocks, rates per turn (food after eating, happiness against what is
  needed), people, government, leader, wonders and warnings for unrest and hunger. Any nation's
  board can be viewed.
- Keys: E end turn, G grow, W wonder stage, H hint.

### Saves, statistics, achievements

The save slot is versioned and validated: players, the generator, the row, decks and events, every
nation's numbers, workers within known levels and the 18-worker cap. It also holds the opponents
and the record. Results against the computer record your culture.

Achievements:

- Enduring Nation: win.
- Above Sovereigns: beat the sovereigns.
- Builder of Wonders: two wonders in one game.
- Teeming Cities: fifteen workers.
- Renaissance: 60 culture or more against the computer.

### AI interface

The environment has 2–4 seats. Actions are integers: end, grow, stage, take a slot (8), build a
kind at a level (18), upgrade a kind 1→2, 1→3 or 2→3 (18). Observations hide the generator and the
order of the decks and events (only their sizes).

Agents:

- **Chieftain** takes one action at a time — whichever leaves its nation worth most — and ends its
  turn when nothing beats ending it. A nation is worth:
  - its culture;
  - culture per turn after unrest, times the rounds left (× 0.9);
  - science, ore and (up to 2) spare food per turn times the rounds left, and the stocks;
  - a penalty when it is about to starve;
  - workers (idle ones a little more), levels known, wonder stages and wonders;
  - its strength against the strongest rival, over the next few rounds.
- **Sovereign** ranks its actions the same way. For each of the best three it plays on as
  chieftains for the rest of the round and the next two — the decks and events reshuffled, since
  it cannot know them — and takes the action that leaves it furthest ahead of its strongest
  rival.

Measured (seats rotating):

| Match-up                                   | Sovereign wins                       | Even play would win |
| ------------------------------------------ | ------------------------------------ | ------------------- |
| Sovereign vs chieftain, 2 players          | 15 of 20, one tie (average 64 vs 36) | 10                  |
| One sovereign vs two chieftains, 3 players | 7 of 15, one tie (average 43 vs 36)  | 5                   |
| One sovereign vs three chieftains, 4 p.    | 4 of 12 (average 37 vs 29)           | 3                   |

Chieftains beat random play 10 of 10 (61 against 12). A whole game between the agents takes
about 0.3–0.6 s.

During tuning:

- **Game length and culture.** The first version ended the game when the decks ran out, which was
  early and with little culture. The game now lasts fifteen rounds, and the content limit was set
  at 8 workers with a temple at the start.
- **Look-ahead.** Two rounds of look-ahead with three candidates and one rollout each was as strong
  as three or four rounds with four candidates, and three times faster.

### Tests

`tests/engine.test.ts`:

- the content and the set-up;
- growing, building, military actions for barracks;
- the urban limit;
- technologies and upgrades;
- row costs;
- a government;
- wonders and their yields;
- leaders;
- the end of a turn: production, hunger, unrest;
- an event and the slide;
- the ages and the end;
- famine;
- random games;
- codes round-trip and observations;
- agent strength;
- the adapter contract.

`tests/ui.test.tsx`:

- four rounds against chieftains, played through the table;
- building, taking a card, viewing another nation, the hint and ending the turn by clicking;
- resume.

`tests/e2e/games/ages-of-nations.spec.ts`, on desktop and mobile:

- building, taking a card and ending the turn;
- the computer's turn;
- resume;
- watch mode.

### Simplifications

- There is no war between nations: strength only matters for events.
- There is no corruption, no separate resource tokens and no military cards.
- A nation builds one wonder at a time and has one leader at a time.
- The game always lasts fifteen rounds.
