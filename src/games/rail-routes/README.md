# #261 Rail Routes

A route-building card game for 1–4 players (against the computer or everyone on one device). The
name is generic; the land, cities, routes, tickets and art are all original. The catalog entry
asks for a game of collecting coloured cards to claim routes and complete destination tickets.

The genre mechanics used here:

- a market of five face-up train cards and a deck, two cards a turn (a face-up wild is the whole
  draw);
- routes between cities claimed with cards of their colour (grey: any one colour), wilds standing
  in, doubled routes usable once with 2–3 players;
- secret destination tickets that score or cost their value;
- a last round when someone is low on trains, and a longest-line bonus.

The content is our own: the land of Vellmark with 26 invented cities and 67 routes (their colours,
lengths and doubles), 30 tickets whose values are the shortest line between their cities, the card
counts and the numbers.

| File            | Role                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------- |
| `world.ts`      | Cities, routes, colours, tickets and their values, card counts, limits                   |
| `engine.ts`     | Pure rules: dealing, the market, drawing, claiming, tickets, the last round, scoring     |
| `ai.ts`         | Planner and conductor players                                                            |
| `ai-adapter.ts` | `GameEnvironment`: integer actions, observations hiding other hands, tickets and decks   |
| `RailMap.tsx`   | Vellmark in SVG: routes as rows of train spaces, claimed routes in owner colours, cities |
| `RailTable.tsx` | Menu, market, deck, tickets, selected route, hand, players, log, final score             |

## Specification

### Set-up

The deck holds 10 cards of each of eight colours and 12 wilds, shuffled per seed; five are dealt
face up. Each player gets 4 cards, 30 trains, and is offered 3 of the 30 tickets: they keep at
least 2, and the rest go under the ticket deck.

### A turn

| Choice        | Rules                                                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Draw cards    | Two cards from the face-up five or the deck; a face-up wild taken first is the whole draw, and cannot be the second card  |
| Claim a route | Pay as many cards as the route's length: its colour (grey: any one colour) with wilds standing in; place that many trains |
| Draw tickets  | Look at three and keep at least one                                                                                       |

A face-up card taken is replaced from the deck. When three wilds lie face up, the five are
discarded and dealt again (three times at most). An empty deck is made from the discards.

Doubled routes: with 2 or 3 players, once one half is claimed the other is closed; with 4, a
player may not take both halves.

### The end and scoring

When a claim leaves a player with 2 trains or fewer, everyone — that player included — plays one
more turn.

| Points         | Rule                                                                       |
| -------------- | -------------------------------------------------------------------------- |
| Routes         | 1, 2, 4, 7, 10 or 15 for lengths 1–6                                       |
| Tickets        | Each ticket's value if its cities are joined by the player's routes        |
| Missed tickets | Each other ticket's value, subtracted                                      |
| Longest line   | +10 for the longest continuous line (each route used once); ties all score |

The most points win; more tickets completed break ties.

### Modes, interface, controls

The menu offers 2–4 players and the opponents: planners, conductors, or everyone on this device.
It also has new game, resume, watch the AI (a conductor and two planners) and your record.

- The map draws every route as its row of train spaces in its colour, doubles side by side.
  Claimed routes take the owner's colour. Your ticket cities are ringed in gold. Click a route to
  select it: the panel shows its length, colour and points, and a claim button for each colour
  you could pay with.
- The market shows the five face-up cards (a wild cannot be taken as a second card), with the
  deck and draw-tickets buttons.
- Offered tickets have checkboxes; keep needs the minimum.
- Your cards and tickets (joined ones ticked) are listed. With everyone on one device, each player
  shows their hand with a button after the device is passed.
- The players panel shows trains, cards, tickets and route points; the final table splits the
  points and lists each player's tickets made and missed.
- On phones the map scrolls sideways. Keys: D draw from the deck, T draw tickets, H hint.

### Saves, statistics, achievements

The save slot is versioned and validated: every card is in exactly one place, every ticket is
somewhere, trains match the routes claimed. It also holds the opponents and the record. Results
against the computer record your score.

Achievements:

- All Aboard: win.
- Out-routed: beat the conductors.
- The Long Line: the longest-line bonus.
- Seasoned Traveller: five tickets completed.
- Long Haul: a six-train route.

### AI interface

The environment has 2–4 seats. Actions are integers: which offered tickets to keep (a bit mask),
a draw from a market slot or the deck, drawing tickets, or a route claimed with a colour.
Observations show the map, the market, and the seat's own hand and tickets. Of the others they
show only how many cards and tickets they hold; of the decks only their sizes.

Agents:

- **Planner** routes each unfinished ticket along the cheapest line still open (its own routes
  are free, rivals' are closed), the cheapest tickets first so later ones can share. It claims
  the longest route of those lines it can pay for, otherwise draws the cards those routes need (a
  face-up wild when nothing useful shows). With every ticket done it takes more tickets while it
  has 14 trains or more, else claims the best-scoring routes it can. It keeps the tickets that add
  the most points for the fewest extra trains.
- **Conductor** weighs the planner's choice against its next claims and a deck draw. It plays the
  rest of the game out twice for each as planners, the unseen cards and tickets dealt at random,
  and takes the one that leaves it furthest ahead of its strongest rival.

Measured (seats rotating):

| Match-up                                   | Conductor wins                   | Even play would win |
| ------------------------------------------ | -------------------------------- | ------------------- |
| Conductor vs planner, 2 players            | 10 of 12 (average 79 against 57) | 6                   |
| One conductor vs two planners, 3 players   | 4 of 9 (average 68 against 43)   | 3                   |
| One conductor vs three planners, 4 players | 2 of 8 (average 57 against 52)   | 2                   |

Planners beat random play 10 of 10 (81 against −65). A game with one conductor takes about 0.3 s
(2 players) to 0.9 s (4 players).

During tuning:

- **Tickets.** The first conductor also tried drawing tickets at every turn. Its look-ahead
  rewarded them, so it drew too many and missed most (10 and 42 points in two games). It now
  draws tickets only when the planner would.

### Tests

`tests/engine.test.ts`:

- the map, its connections and the tickets' values;
- the set-up and the first tickets;
- drawing, with face-up wilds;
- three face-up wilds;
- claiming with colours, grey routes and wilds;
- doubled routes;
- later tickets and scoring them;
- the longest line;
- the last round and the end;
- random games;
- codes round-trip and observations;
- the planner's routing and agent strength;
- the adapter contract.

`tests/ui.test.tsx`:

- twelve turns against planners, played through the table;
- everyone on one device: hidden hands, tickets by checkbox, drawing, selecting a route, the
  hint, resume.

`tests/e2e/games/rail-routes.spec.ts`, on desktop and mobile:

- keeping tickets, drawing from the deck, selecting a route;
- the computer's turn;
- resume;
- watch mode.

### Simplifications

- There are no ferries, tunnels or stations.
- Route lengths follow map distance, with a few set by hand.
- The deck is rebuilt from the discards as soon as it runs out.
