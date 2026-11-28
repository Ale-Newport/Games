# #260 Rise of Cultures

A civilization game on a map for 1–4 players (against the computer or everyone on one device).
The name is generic; the land, place names, advances, wonders, objectives and art are all
original. The catalog entry asks for a map-based civilization game with cities, advances, mood
and combat.

The genre mechanics used here:

- three actions a turn: advances, founding cities, activating cities, moving, celebrating;
- cities that grow by adding buildings, with a size cap tied to how many cities you have;
- mood: working a city twice in a round makes it less happy, angry cities stop working;
- settlers and armies on a hex land, with dice battles and captured cities;
- public objectives and end scoring by city size, advances, wonders, objectives and culture.

The content is our own: a land of 61 hexes with 61 invented place names, six terrains, five
resources, seven buildings, fifteen advances, four wonders, ten objectives and the numbers.

| File            | Role                                                                                    |
| --------------- | --------------------------------------------------------------------------------------- |
| `world.ts`      | The land, place names, terrains, buildings, advances, wonders, objectives, limits       |
| `engine.ts`     | Pure rules: set-up, paying, every action, collecting, moods, battles, rounds, scoring   |
| `ai.ts`         | Chief and statesman players                                                             |
| `ai-adapter.ts` | `GameEnvironment`: integer action encoding by space, observations without the generator |
| `RiseMap.tsx`   | The land in SVG: terrains, place names, cities with size and mood, armies and settlers  |
| `RiseTable.tsx` | Menu, actions, selected space, peoples, advances, wonders, objectives, log, final score |

## Specification

### The land and the set-up

61 hex spaces (radius 4). The six home sites, one space in from each corner, are plains; the rest
are dealt per seed: 15 plains (food), 12 forest (wood), 11 hills (ore), 6 mountains (ideas),
5 barren and 6 water. Every space has an invented name.

Each people starts at a home site (opposite ones with 2 players) with a size-1 city, a settler,
an army, 2 food, 2 wood, 2 ore, 1 idea, 1 gold and 1 mood token. Six of the ten objectives are
dealt face up.

### A turn: three actions

| Action    | Cost                                                      | Effect                                                                                    |
| --------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Advance   | 2 food (ideas, then gold, stand in)                       | Learn an advance whose prerequisite you have; +1 mood or +1 culture                       |
| Found     | the settler                                               | A city where a settler stands, not next to any city and not on water                      |
| Collect   | activates the city                                        | Yields of its own space and one more per size point (happy +1, angry only 1), focus first |
| Build     | 1 food + 1 wood + 1 ore; activates                        | A building whose advance you have; one of each per city; size at most cities + 1 (and 5)  |
| Wonder    | 2 food + 3 wood + 3 ore + 2 culture; activates            | A happy city of size 3+ with the wonder's advance; each wonder once per game              |
| Recruit   | settler 2 food / army 1 food + 1 ore; activates           | The unit in the city (at most 4 settlers and 8 armies)                                    |
| Celebrate | mood tokens equal to the city's size (Monarchy: one less) | The city's mood rises one step                                                            |
| Move      | —                                                         | Three steps (Roads: four); a step moves all your armies, or all your settlers, on a space |
| End turn  | —                                                         | Give up the actions left                                                                  |

Gold stands in for any resource. Stores hold 8 of each.

A city activated a second time in a round drops a mood step (happy, neutral, angry). Angry cities
cannot be activated until they celebrate.

Buildings: farm (+1 food when collecting), mine (+1 ore), market (+1 gold), port (coast only, +1
gold), academy (+2 ideas when built), temple (+1 mood and +1 culture when built), fortress (an
extra defending die). Other advances: Roads, Irrigation (barren yields food), Philosophy (+1 idea
with every advance), Monarchy, Engineering (buildings cost no wood), Currency (+1 gold when
collecting), Steel (+1 on every battle die), Astronomy.

Wonders: Hall of Echoes (advances cost 1 food less), Sky Terraces (+2 food when this city
collects), Iron Bulwark (two extra defending dice here), Star Tower (+1 culture every round).

### Battles

Armies stepping into a space with enemy armies, or into an enemy city, fight. Each round both
sides roll a die per army (the defender adds the fortress and bulwark dice in the first round);
every full 5 of a side's total is a casualty on the other side. The attacker wins when the
defenders are gone and it still has armies; then enemy settlers there are lost and an enemy city
there changes hands, angry. Settlers never step into enemies. Each battle won counts for the
objective.

### Rounds, objectives and the end

When every people has had a turn, each people meets any objective in play it now satisfies (each
people can meet each one): four cities, eight advances, a city of size 5, two battles won, three
happy cities, five armies, five kinds of building, 14 resources in store, a wonder, or a city four
spaces from home. Activations reset, the Star Tower gives its culture, and the next people starts
the round.

After ten rounds: 1 point per size point of every city, 1 per two advances, 4 per wonder, 2 per
objective and 1 per 3 culture. The most points win; advances break ties.

### Modes, interface, controls

The menu offers 2–4 peoples and the opponents: chiefs, statesmen, or everyone on this device. It
also has new game, resume, watch the AI (a statesman and two chiefs) and your record. Everything
is public, so there is no hand-off.

- The map shows terrains, place names, cities in their people's colour with their size (a gold
  ring when happy, a red dashed ring when angry, a star for a wonder), armies (triangles) and
  settlers (circles) with counts. Each space's tooltip lists its terrain, city and units.
- Click a city to collect (each focus button shows what it would collect), build, raise a
  wonder, recruit or celebrate; click a settler's space to found a city.
- Moving: pick a stack (from the map or the list of your stacks), choose armies or settlers,
  then click a highlighted space.
- Panels list the peoples' stores, tokens and points, the advances (with who has them and a learn
  button), the wonders, the objectives (who met them, and a tick when you would meet one now), the
  log and the final score by category. On phones the map scrolls sideways.
- Keys: M move, D stop moving, E end turn, H hint.

### Saves, statistics, achievements

The save slot is versioned and validated: the land, stores within limits, moods, cities on land
and on distinct spaces, units and steps. It also holds the opponents and the record. Results
against the computer record your points.

Achievements:

- A Rising Culture: win.
- Out-governed: beat the statesmen.
- Five Cities: rule five cities at once.
- Wonder of the Land: raise a wonder.
- Conqueror: take a rival's city.

### AI interface

The environment has 2–4 seats. Actions are integers: end turn, move, stop, advances by number,
and everything that happens at a space by the space's number (collect by focus, build by
building, wonder, recruit by kind, celebrate, found, and steps by direction and kind).
Observations show everything but the generator that rolls the dice.

Agents:

- **Chief** takes one action at a time, whichever leaves its people worth most. A move action is
  judged by the best steps it can make. A people is worth:
  - its points now;
  - its cities and settlers over the rounds left, settlers more where they can found a city;
  - armies (up to one per city and one more);
  - stores, mood and culture tokens;
  - advances and the buildings they open;
  - happy cities, and minus the cities enemy armies could walk into.
- **Statesman** ranks its actions the same way. It then plays the best three to the end of the
  next round, twice each, with everyone as chiefs and fresh dice, and takes the action that
  leaves it furthest ahead of its strongest rival.

Both reseed the generator from their own before looking ahead, so they never see the dice to
come.

Measured (seats rotating):

| Match-up                                 | Statesman wins                       | Even play would win |
| ---------------------------------------- | ------------------------------------ | ------------------- |
| Statesman vs chief, 2 peoples            | 10 of 12, one tie (average 16 vs 12) | 6                   |
| One statesman vs two chiefs, 3 peoples   | 8 of 9 (average 16 vs 11)            | 3                   |
| One statesman vs three chiefs, 4 peoples | 4 of 8 (average 16 vs 13)            | 2                   |

Chiefs beat random play 9 of 10 (12 against 7). A game with one statesman takes about 3.5 s (2
peoples) to 9 s (4 peoples).

During tuning:

- **Investment.** The first chief hoarded resources and ended turns early. Resources are now
  worth less as the game nears its end, and settlers are worth more on the way to a site.
- **Collecting.** A size-1 city collected only one space, so the game crawled. Cities now
  collect from their own space and one more per size point.

### Tests

`tests/engine.test.ts`:

- the land, homes and terrain;
- the set-up;
- paying with stand-ins;
- advances;
- collecting by size, mood, focus and buildings;
- moods from activations and celebrating;
- building and the size cap;
- founding and recruiting;
- moving, Roads, settlers avoiding enemies;
- battles and taking a city;
- objectives, rounds and scoring;
- random games;
- codes round-trip for every legal action, and observations;
- agent strength;
- the adapter contract.

`tests/ui.test.tsx`:

- three rounds against chiefs, played through the table;
- collecting, learning, moving an army by clicking and ending the turn; resume.

`tests/e2e/games/rise-of-cultures.spec.ts`, on desktop and mobile:

- collect, learn, move an army;
- the computer's turn;
- resume;
- watch mode.

### Simplifications

- There are no barbarians, events, pirates or cultural influence.
- Buildings have one effect each.
- A step moves a whole stack of one kind; there are no ships.
- Battles always fight to the end.
