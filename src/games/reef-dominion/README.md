# #262 Reef Dominion

An asymmetric war game for 2–3 factions (one player against the computer, or everyone on one
device). The name is generic; the reefs, factions, pieces, cards and art are all original. The
catalog entry asks for an asymmetric game where factions with different rules fight over a map
of clearings.

The genre mechanics used here:

- one shared map, different rules per faction, each with its own way to score;
- rule of a space by most pieces, movement that needs rule at one end;
- battles with two dice, the attacker dealing the higher;
- a builder faction, a faction bound by a growing programmed decree, and an insurgent faction
  spreading sympathy and revolting.

The content is our own: twelve invented reefs (suits, slots, currents), three factions with our
own names, pieces, costs and scoring tracks, the 36-card deck in three suits, and the numbers.

| File            | Role                                                                                         |
| --------------- | -------------------------------------------------------------------------------------------- |
| `world.ts`      | Reefs, currents, suits, factions' costs, supplies and scoring tracks, limits                 |
| `engine.ts`     | Pure rules: set-up, ruling, moves, battles, each faction's phases, outrage, scoring, the end |
| `ai.ts`         | Captain and admiral players                                                                  |
| `ai-adapter.ts` | `GameEnvironment`: integer actions, observations hiding other hands and supporters           |
| `ReefMap.tsx`   | The reefs in SVG: currents, suits, building slots, sympathy, warriors per faction            |
| `ReefTable.tsx` | Menu (with your faction), actions by reef and global, faction boards, hand, log              |

## Specification

### The reefs and the set-up

Twelve reefs, each of a suit (flame, sun, tide) with 1–3 building slots, joined by 18 currents.
The deck holds 12 cards of each suit.

- **The Shoal** puts a warrior on every reef but the far corner, a kelp farm on its home corner
  and a forge and a nursery next to it. It starts with 1 kelp.
- **The Tide Court** puts a roost and 6 warriors in the far corner. Its decree starts with two
  viziers (any suit, never lost) under recruit and move.
- **The Drift Alliance** (3 factions only) starts with no pieces and 3 supporters.

Every faction draws 3 cards. Turn order: Shoal, Court, Alliance.

### For everyone

- A reef is ruled by the faction with most warriors and buildings there; the Court wins ties it
  is part of.
- Moving warriors to a neighbouring reef needs rule of the reef left or the reef entered.
- Battle: two dice from 0 to 3. The attacker deals the higher, the defender the lower (the
  Alliance, defending, deals the higher). Each deals at most as many hits as its warriors there; a
  defender with no warriors takes one more. Hits remove warriors, then buildings, then sympathy.
  Each building or sympathy token destroyed scores 1.
- Outrage: whoever moves into a sympathetic reef or destroys sympathy gives the Alliance a card
  of that reef's suit from their hand (with none, the Alliance takes one from the deck).
- Hands keep at most 5 cards at the end of a turn.

### The Shoal

At the start of its turn every farm gives 1 kelp. It then has 3 actions:

| Action   | Rule                                                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------------------------ |
| Move     | 1, half or all of the warriors on a reef                                                                                 |
| Battle   | Against a faction on a reef where it has warriors                                                                        |
| Build    | A farm, forge or nursery on a reef it rules with a free slot; costs 1, 1, 2, 3, 3, 4 kelp by how many of that kind stand |
| Recruit  | A warrior at every nursery, once a turn                                                                                  |
| Overwork | Discard a card of a farm's suit: +1 kelp                                                                                 |

Discarding a tide card gives one more action. Building scores: farms 0, 1, 1, 2, 2, 3; forges 0,
1, 2, 3, 3, 4; nurseries 0, 1, 1, 2, 2, 3 (by how many already stand). At the end of the turn it
draws 1 card (2 with three nurseries).

### The Tide Court

It adds one or two cards from its hand to the decree's columns: recruit, move, battle, build.
Then it carries out every card in order, each on a reef of the card's suit (viziers: any):
recruit a warrior at a roost; move from it; battle there; or build a roost on a reef it rules
with a free slot and no roost. If a card cannot be carried out, the Court falls into turmoil: it
loses a point per card in the decree, the decree is cleared but for the viziers, and its turn
ends. Each evening it scores 0, 1, 2, 3, 3, 4, 5, 5 for 0–7 roosts and draws 1 card (more with 3
and 6 roosts).

### The Drift Alliance

- **Dawn**: spread sympathy to a reef next to one already sympathetic (any reef for the first),
  paying supporters of its suit: 1, 1, 1, 2, 2, 2, 3, 3, 3, 3 by tokens placed, one more where
  another faction has 3 warriors. Tokens score 0, 1, 1, 1, 2, 2, 3, 3, 4, 4. Or revolt in a
  sympathetic reef whose suit has no base yet, paying 2 supporters of that suit: every enemy piece
  there is removed, a base is placed, warriors equal to the sympathetic reefs of that suit arrive,
  and it gains an officer.
- **Day**: put hand cards among its supporters (at most 5 while it has no base), or discard a card
  of a base's suit to train an officer (5 officers at most).
- **Night**: one operation per officer: move, battle, recruit at a base, or organize (a warrior on
  an unsympathetic reef becomes sympathy, scoring as above). Then it draws 1 card plus 1 per base.
- A lost base costs it the supporters of that suit and half its officers.

### The end

The first faction to 30 points wins at once. After 20 rounds the most points win (ties share).

### Modes, interface, controls

The menu offers 2 factions (Shoal and Court) or 3, which faction you play, and the opponents:
captains, admirals, or everyone on this device. It also has new game, resume, watch the AI (an
admiral and two captains) and your record.

- The map shows the currents, every reef in its suit's colour with its slots (buildings marked F,
  W, N for the Shoal, R for roosts, B for bases), a sympathy token and a badge per faction with
  its warriors. Click a reef to see its suit, slots and ruler and every action there (moves
  highlight their destinations). The other actions — recruiting, cards, the decree, ending a phase
  — sit above.
- The faction boards show points (with a bar to 30), cards, warriors, kelp and buildings, the
  decree with its cards, roosts, sympathy, supporters, officers and bases.
- With everyone on one device, each faction shows its hand with a button after the device is
  passed.
- Keys: N next phase or end the turn, H hint.

### Saves, statistics, achievements

The save slot is versioned and validated: reefs and slots, warriors within supplies, every card
in exactly one place. It also holds your faction, the opponents and the record. Results against
the computer record your points.

Achievements:

- Ruler of the Reef: win.
- Out-sailed: beat the admirals.
- Industrious Shoal: ten Shoal buildings standing.
- Court in Splendour: five roosts.
- Uprising: revolt as the Alliance.

### AI interface

The environment has 2 or 3 seats (config `{ players }`). Actions are integers covering moves
(from, to, how many), battles, building, recruiting, overwork, extra actions, decree cards,
turmoil, revolts, sympathy, mobilizing, training, organizing and ending a phase. Observations
show the reefs, decree and tracks, and the seat's own hand and supporters. Of the others they
show only how many cards and supporters they hold.

Agents:

- **Captain** tries every legal action and keeps the one that leaves its faction worth most. A
  faction is worth:
  - its points;
  - warriors and reefs ruled;
  - minus its buildings where enemies outnumber it;
  - Shoal: kelp, the next building's points and building room;
  - Court: its roosts' evening points over the next rounds, plus or minus each decree card that
    can or cannot be carried out now;
  - Alliance: sympathy, supporters, officers and bases.
    Decree cards go where a reef of their suit can take them now.
- **Admiral** ranks its actions the same way, then plays its three best to the end of the round,
  twice each, as captains. Hidden cards and the dice are dealt again at random. It takes the
  action that leaves it furthest ahead of its strongest rival.

Measured (seats rotating, so each AI plays every faction):

| Match-up                                | Admiral wins                   | Even play would win |
| --------------------------------------- | ------------------------------ | ------------------- |
| One admiral vs two captains, 3 factions | 6 of 9 (average 28 against 22) | 3                   |
| Admiral vs captain, 2 factions          | 8 of 8 (average 32 against 17) | 4                   |

A captain against two random factions won 4 of 6 (a random Alliance won the other two). A game with an admiral takes about 2 s (2
factions) to 4 s (3).

During tuning:

- **The Alliance did nothing.** The first captain never spread sympathy, since the first token
  scores nothing and costs a supporter. Sympathy is now valued for what it leads to.
- **Officers.** In a browser game the Alliance trained 46 officers, so 46 night operations a
  turn. Officers are now capped at 5.
- **Balance.** With the first numbers the Shoal won every game between captains (31 points
  against about 12). Its building costs went up and its scoring tracks down, and the Court's roost
  track went up. Among captains (with the officer cap) the Shoal and the Court each won 4 of 9 and the Alliance 1.

### Tests

`tests/engine.test.ts`:

- the reefs and the deck;
- the set-up for 2 and 3 factions;
- ruling and moving;
- the Shoal: kelp, building, recruiting, overwork, extra actions;
- battles, defenceless defenders and destroyed buildings;
- the Court: the decree, carrying it out, turmoil;
- the Alliance: sympathy, revolt, supporters, officers, night operations, outrage;
- winning at 30 points;
- random games;
- codes round-trip for every legal action, and observations;
- agent strength;
- the adapter contract.

`tests/ui.test.tsx`:

- two rounds as the Shoal against captains, played through the table;
- everyone on one device: hidden hands, a reef, the Court's decree, the hint, resume.

`tests/e2e/games/reef-dominion.spec.ts`, on desktop and mobile:

- a Shoal move from the map, ending the turn, the computer's turns;
- resume;
- watch mode.

### Simplifications

- There are no crafted items, dominance cards, ambushes or hirelings.
- The Shoal's kelp is one stock rather than tokens on the map.
- The Court has no leaders; its viziers are fixed under recruit and move.
- Movement moves 1, half or all of a reef's warriors.
