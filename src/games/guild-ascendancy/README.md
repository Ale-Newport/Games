# #263 Guild Ascendancy

A deck-building and agent-placement game for 1–4 players (against the computer or everyone on one
device). The name is generic; the city, guilds, spaces, cards, conflicts and art are all original.
The catalog entry asks for a game that mixes deck building with sending agents to board spaces.

The genre mechanics used here:

- a deck of cards drawn five at a time; each card played sends an agent to a board space with one
  of its icons;
- revealing the rest of the hand for persuasion (buying cards) and swords (fighting);
- a market row and an always-available reserve;
- a conflict every round fought with troops sent from combat spaces;
- influence with factions, points at a mark, and an alliance that can be taken away.

The content is our own: four guilds (Merchants, Scholars, Wardens, Mystics), twelve spaces with
their icons, costs and effects, a ten-card starting deck, 28 market cards and 2 reserve cards,
ten conflicts in three levels, and the numbers.

| File             | Role                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------- |
| `world.ts`       | Guilds, spaces, starting deck, market and reserve cards, conflicts, limits               |
| `engine.ts`      | Pure rules: dealing, sending agents, influence, revealing, buying, conflicts, the end    |
| `ai.ts`          | Envoy and chancellor players                                                             |
| `ai-adapter.ts`  | `GameEnvironment`: integer actions, observations hiding other hands and every deck order |
| `GuildTable.tsx` | Menu, hand, board, conflict, market, houses, guilds, log                                 |

## Specification

### Set-up

Each player has the ten starting cards shuffled, 2 coins, 1 amber, 3 troops in the garrison and 2
agents, and draws 5. The market shows 5 cards from the shuffled market deck. The ten conflicts are
shuffled within their levels and played level 1, then 2, then 3.

### A round

Everyone draws to 5 cards. Starting with the round's first player, each in turn either sends an
agent or reveals; a player who has revealed plays no more this round.

**Sending an agent**: play a card from the hand and pick a free space showing one of the card's
icons. Pay the space's cost, then gain the space's effect and the card's agent effect.

| Space             | Icon  | Cost    | Effect                | Combat |
| ----------------- | ----- | ------- | --------------------- | ------ |
| Merchants' Hall   | guild | —       | 2 coins, Merchants +1 |        |
| Scholars' Archive | guild | —       | draw 1, Scholars +1   |        |
| Wardens' Keep     | guild | —       | 2 troops, Wardens +1  | ⚔      |
| Mystics' Grove    | guild | —       | 1 amber, Mystics +1   |        |
| Market Square     | city  | —       | 2 coins               |        |
| Barracks          | city  | 2 coins | 3 troops              | ⚔      |
| High Council      | city  | 3 coins | 2 persuasion, 1 point |        |
| Harbor            | city  | 2 amber | 5 coins               |        |
| Amber Flats       | deep  | —       | 2 amber               | ⚔      |
| The Great Rift    | deep  | 1 coin  | 3 amber               | ⚔      |
| Hidden Sanctum    | deep  | 3 amber | 1 point, draw 1       |        |
| Old Ruins         | deep  | —       | 1 troop, draw 1       | ⚔      |

From a combat space the player may also send up to 2 troops from the garrison to the conflict,
and troops gained there go straight to it. Troops held never pass 12. A hand never holds more than
12 cards.

**Revealing**: the cards left in hand give their persuasion (plus any persuasion gained by agents
this round) and swords. With that persuasion the player buys any number of cards from the market
(refilled from the deck) or the reserve, into the discard pile.

### Conflicts

When everyone has revealed, each player's strength is 2 per troop in the conflict plus their
swords (swords count only with at least one troop there). The strongest takes the first reward,
the next the second, then the third; players tied take the reward of the place below (and use up
two places). Troops in the conflict are then lost. Agents come home, all cards go to the discard
piles, and the next player starts the next round.

### Influence

Each guild space and some cards give influence with a guild (up to 6). Reaching 2 with a guild
scores 1 point, once. The first to reach 4 with a guild holds its alliance (1 point); a player who
passes the holder's influence takes it (and its point) away.

### The end

When anyone has 10 points at the end of a round, or after the tenth round, the most points win;
amber, then coins, break ties.

### Modes, interface, controls

The menu offers 2–4 players and the opponents: envoys, chancellors, or everyone on this device. It
also has new game, resume, watch the AI (a chancellor and two envoys) and your record.

- The hand shows each card's icons, agent effect and reveal values. Pick a card: the spaces it can
  go to light up with a send button (and send-with-troops buttons on combat spaces).
- The board lists the twelve spaces by icon, with costs, effects, combat marks and agents.
- The conflict panel shows the rewards and everyone's strength so far; the market shows each card's
  cost, icons and effects, with buy buttons after a reveal.
- Houses show points (with a bar to 10), coins, amber, troops, agents and cards; the guilds panel
  shows everyone's influence and the alliances.
- With everyone on one device, each player shows their hand with a button after the device is
  passed.
- Keys: R reveal, D finish buying, H hint.

### Saves, statistics, achievements

The save slot is versioned and validated: cards in every pile, market cards never duplicated,
counters, troops within the limit. It also holds the opponents and the record. Results against the
computer record your points.

Achievements:

- Ascendant: win.
- Out-schemed: beat the chancellors.
- Sworn Ally: win a guild's alliance.
- Victor: first place in a conflict.
- Deep Deck: finish with twenty cards or more.

### AI interface

The environment has 2–4 seats. Actions are integers: send (the card's place in the hand, the
space, troops from the garrison), reveal, buy a market or reserve slot, and finish buying.
Observations show the board, market, conflict, every player's counters and played cards, and the
seat's own hand. Of the others they show only hand and deck sizes; no deck order is shown.

Agents:

- **Envoy** tries every legal action and keeps the one that leaves it worth most. A player is
  worth:
  - its points;
  - influence (most up to the point mark, a bonus near a free alliance);
  - coins, amber and troops;
  - the cards it owns, by persuasion, swords and agent effects (a little less for each card, so it
    does not buy weak cards);
  - the reward its strength would win in this round's conflict.
    When buying it takes the cards that add most for their price.
- **Chancellor** ranks its actions the same way, then plays its three best to the end of the
  round, twice each, as envoys. Other hands, every deck order and the conflicts to come are dealt
  again at random. It takes the action that leaves it furthest ahead of its strongest rival.

Measured (seats rotating):

| Match-up                                  | Chancellor wins                   | Even play would win |
| ----------------------------------------- | --------------------------------- | ------------------- |
| Chancellor vs envoy, 2 players            | 12 of 12 (average 11 against 8)   | 6                   |
| One chancellor vs two envoys, 3 players   | 7 of 9 (average 10 against 8)     | 3                   |
| One chancellor vs three envoys, 4 players | 5 of 8 (average 10.5 against 7.7) | 2                   |

Envoys beat random play 6 of 6 (10 against 4). A game with one chancellor takes about 0.2 s (2
players) to 0.6 s (4 players).

### Tests

`tests/engine.test.ts`:

- the content;
- the set-up;
- sending agents: icons, free spaces, costs, effects, influence;
- combat spaces and strength;
- influence points and alliances;
- revealing and buying from the market and the reserve;
- the conflict with a tie;
- the end at 10 points;
- random games;
- codes round-trip for every legal action, and observations;
- agent strength;
- the adapter contract.

`tests/ui.test.tsx`:

- three rounds against envoys, played through the table;
- everyone on one device: hidden hands, sending an agent by card and space, revealing, the hint,
  resume.

`tests/e2e/games/guild-ascendancy.spec.ts`, on desktop and mobile:

- sending an agent, revealing, the computer's turn;
- resume;
- watch mode.

### Simplifications

- Cards have one agent effect and fixed reveal values; there are no trash, intrigue or
  combat-only cards.
- Each player has two agents throughout.
- Persuasion not spent is lost; there is no shared reserve of resources to buy points.
