# #264 Stellar Expanse

A space-empire game for 1–4 players (against the computer or everyone on one device). The name is
generic; the galaxy, sectors, technologies, ships and art are all original. The catalog entry asks
for a game of exploring a hex galaxy, spreading influence, researching, refitting ship blueprints
and fighting dice battles.

The genre mechanics used here:

- a hex galaxy explored tile by tile from face-down sectors, some guarded by ancient warships, a
  core held by a strong guardian;
- one action at a time until everyone passes, each action and each sector held costing an
  influence disc, the discs off the track costing upkeep;
- ship blueprints with slots filled by parts (cannons, hulls, computers, shields, drives) that
  technologies unlock;
- dice battles in initiative order, hits on 6 after aim and shields;
- points from sectors, battles and technologies.

The content is our own: 19 sectors (the core, home systems and 18 invented sector tiles with
production, points and guards), three resources, three ship classes with starting blueprints,
nine parts, ten technologies, the upkeep track and the numbers.

| File               | Role                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------- |
| `world.ts`         | The galaxy, sector tiles, resources, ship classes, parts, technologies, upkeep, scoring  |
| `engine.ts`        | Pure rules: set-up, every action, movement, battles, income and upkeep, scoring, the end |
| `ai.ts`            | Governor and emperor players                                                             |
| `ai-adapter.ts`    | `GameEnvironment`: integer actions, observations hiding the tile order                   |
| `StellarMap.tsx`   | The galaxy in SVG: sectors, owners, guards and fleets                                    |
| `StellarTable.tsx` | Menu, sector actions, technologies, blueprints, empires, log, final score                |

## Specification

### The galaxy and the set-up

19 hex sectors (radius 2). The core in the middle (2 credits, 2 science, 2 materials, 4 points) is
held by the guardian. Each empire starts at a corner home system (2/2/2, 3 points) with two
interceptors, 4 credits, 3 science and 4 materials. The other sectors are face down; their tiles
are shuffled per seed. Six of the 18 tiles bring 1 or 2 ancient warships.

### Actions

In turn, each empire takes one action until all have passed:

| Action    | Rule                                                                                                  |
| --------- | ----------------------------------------------------------------------------------------------------- |
| Explore   | Turn over a face-down sector next to one you hold or where your ships are; claim it unless guarded    |
| Influence | Claim an explored, unguarded, free sector next to yours or where your ships are                       |
| Research  | Buy a technology with science                                                                         |
| Upgrade   | Put a part in a slot of a ship class's blueprint (advanced parts need their technology)               |
| Build     | Build a ship at a sector you hold: interceptor 3, cruiser 5, dreadnought 8 materials (limits 8, 4, 2) |
| Move      | Move a ship as many sectors as its drives allow, through explored sectors, stopping where enemies are |
| Pass      | Done for the round                                                                                    |

Every action and every sector held takes one of 14 influence discs off the track (an action needs
a disc left; claiming a sector needs one more). Upkeep in credits at the end of the round depends on
the discs off the track: 0, 0, 0, 1, 1, 2, 2, 3, 4, 5, 6, 7, 9, 11, 13, 15, 18, 21.

### Ships and parts

| Part          | Effect                   | Technology        |
| ------------- | ------------------------ | ----------------- |
| Ion cannon    | a die, 1 damage          | —                 |
| Plasma cannon | a die, 2 damage          | Plasma Cannon     |
| Hull          | +1 hit point             | —                 |
| Armor         | +2 hit points            | Composite Armor   |
| Computer      | +1 to hit                | —                 |
| Positron      | +2 to hit, +1 initiative | Positron Computer |
| Shield        | −1 to be hit             | Deflector Shield  |
| Drive         | 1 sector, +1 initiative  | —                 |
| Fusion drive  | 2 sectors, +2 initiative | Fusion Drive      |

Interceptors have 4 slots (cannon, drive), cruisers 6 (cannon, hull, computer, drive),
dreadnoughts 8 (two cannons, two hulls, computer, drive). Base initiative: 3, 2, 1. Every ship has
1 hit point plus its hulls. Ancients: two cannons, two hulls, a computer; the guardian: two plasma
cannons, a cannon, two armor, a hull, two computers.

Other technologies: Deep Mining, Star Trade and Orbital Labs (+1 materials, credits or science per
sector held), the Star Monument (3 points) and the Galactic Archive (2 points).

### The end of a round

- **Battles** in every sector where ships of rival empires, ancients or the guardian meet. Ships
  fire in initiative order, a die per cannon: a 6 always hits, a 1 always misses, otherwise the roll
  plus the shooter's aim less the target's shield must reach 6. Each die aims at an enemy it can
  finish off (the toughest such), else the toughest enemy. Rounds go on until one side remains (12
  at most). Destroying an ancient scores 1, the guardian 3, a cruiser 1, a dreadnought 2; winning a
  battle against another empire scores 1. A sector held by the loser is lost.
- **Income**: each empire gains its sectors' production, less upkeep in credits. Short of credits,
  it gives up its poorest sectors (never home) until it can pay.

After eight rounds: points for sectors held, battles and kills, and technologies (their own points,
plus 1 at four technologies and 2 at seven). The most points win; leftover resources break ties.

### Modes, interface, controls

The menu offers 2–4 empires and the opponents: governors, emperors, or everyone on this device. It
also has new game, resume, watch the AI (an emperor and two governors) and your record.

- The map shows sectors face down (?) or by tile with name, production and points, owners' rings,
  ancients and the guardian in red, and each empire's fleet by class. Click a sector to see it and
  act there: explore, influence, build, or bring a ship in from where it stands.
- The technologies list their cost and effect, who holds them, and a research button.
- The blueprints show each class's slots and its stats; pick a slot, then a part.
- Empires show points, resources, sectors, ships and techs; the log lists battles and income; the
  final table splits the points.
- Keys: P pass, H hint. On phones the map scrolls sideways.

### Saves, statistics, achievements

The save slot is versioned and validated: sectors, tiles never repeated, discs and ship limits,
resources. It also holds the opponents and the record. Results against the computer record your
points.

Achievements:

- Star Empire: win.
- Out-ruled: beat the emperors.
- Core Breaker: destroy the guardian.
- Wide Expanse: hold six sectors.
- Star Scholar: five technologies.

### AI interface

The environment has 2–4 seats. Actions are integers: pass, explore and influence by sector,
research by technology, upgrade by class, slot and part, build by class and sector, move by class,
from and to. Observations show everything but the order of the face-down tiles and the dice
generator.

Agents:

- **Governor** tries every legal action and keeps the one that leaves its empire worth most. An
  empire is worth:
  - its points;
  - its production over the next rounds and its stores;
  - minus upkeep its income will not cover;
  - its fleet's firepower and toughness, and its blueprints;
  - the battles its fleets are set to win (the prize: kills, the sector) or lose;
  - minus sectors held next to stronger enemy fleets.
- **Emperor** ranks its actions the same way, then plays its three best to the end of the round,
  battles included, twice each as governors. The face-down tiles are shuffled and the dice reseeded
  each time. It takes the action that leaves it furthest ahead of its strongest rival.

Measured (seats rotating):

| Match-up                                  | Emperor wins                                 | Even play would win |
| ----------------------------------------- | -------------------------------------------- | ------------------- |
| Emperor vs governor, 2 players            | 5 of 10 (average 17.4 against 16.8): no edge | 5                   |
| One emperor vs two governors, 3 players   | 8 of 15 (average 14.7 against 13.2)          | 5                   |
| One emperor vs three governors, 4 players | 2 of 6 (average 13.8 against 11.4)           | 1.5                 |

Governors beat random play 6 of 6 (23 against 4). A game with an emperor takes about 7 s (2
players) to 13 s (4 players).

During tuning:

- **Peeking.** The first governors judged exploring with the real next tile; in one seed it was
  guarded, so they never explored. They now shuffle the face-down tiles and average four draws.
- **Upkeep.** Hints that kept refitting blueprints lost a game 5 to 25, each action raising upkeep
  until sectors were given up. Upkeep now weighs on every action.
- **War.** The first governors never built warships. Fleets, and guarded sectors in reach, are now
  valued; battles still come only a few times a game.
- **Look-ahead.** Looking one more round ahead, or twice as many samples, did not give the emperor
  an edge with 2 players (4 and 5 of 8 to 10), so it stops at the end of the round.

### Tests

`tests/engine.test.ts`:

- the galaxy and the tiles;
- the set-up;
- exploring, claiming, discs and upkeep;
- research, upgrades and building;
- moving and drives;
- battles against ancients;
- income, upkeep and giving up sectors;
- scoring and the end;
- random games;
- codes round-trip for every legal action, and observations;
- agent strength;
- the adapter contract.

`tests/ui.test.tsx`:

- three rounds against governors, played through the table;
- exploring, researching, refitting a blueprint by clicking, passing; resume.

`tests/e2e/games/stellar-expanse.spec.ts`, on desktop and mobile:

- exploring from the map, the computer's turns;
- resume;
- watch mode.

### Simplifications

- There is no power budget for parts, no starbases, no wormholes and no diplomacy.
- Ships move one at a time, one move per action.
- Sectors produce for their owner without population cubes.
