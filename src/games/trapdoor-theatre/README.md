# #266 Trapdoor Theatre

A trick platformer: ring the bell of each scene while the scenery cheats. `engine.ts` holds the
rules, `stagecraft.ts` the vocabulary scenes are written in, `acts/` and `scenes.ts` the 108 scenes,
`draw.ts` the paper-theatre picture, `Theatre.tsx` the game shell, `routes.ts` one proven route per
scene (written by `tools/solve-theatre.ts`). Also `players.ts`, `rookie.ts`, `sim.ts`,
`ai-adapter.ts`, `progress.ts`, `sounds.ts`, `i18n.ts`, `HowToPlay.tsx`, `manifest.ts`,
`assets/preview.svg`, `tests/`.

## Origin

The genre is that of platformers that play tricks on whoever plays them; the best-known recent one
is Level Devil, and it was looked at (reviews and shop pages) before this one was designed. This is
an original game, not a copy: the name, the wind-up owl, the theatre, the drawing, the sounds, the
texts and every scene were made for this project. What the genre taught is in the rules below: the
same trick always happens in the same place, a new attempt starts at once, scenes are short, each act
has one idea, and nobody but the player decides to skip a scene.

## Specification

### Ruleset (`trapdoor-theatre`)

The stage is 24 × 13 tiles of 20 px, at 60 ticks a second. Tock (12 × 16 px) runs at 2.4 px a tick,
gaining 0.5 a tick on the ground and 0.38 in the air, and jumps at 6.6 px a tick against a gravity of
0.42, about two and a half tiles high; letting go early makes a shorter hop. A jump still works 6
ticks after leaving an edge, and one pressed up to 7 ticks before landing counts.

Touching the real bell clears the scene. Needles, hot lamps, falling sandbags, being crushed, the
shadow and falling out break Tock; after 26 ticks the scene is set again, with no lives and no end to
the attempts. **Nothing is random**: the same keys always give the same scene.

Scenes are data. Their pieces are solid scenery, belts, glass, paint, needles, painted needles,
lamps, sandbags, bells, false bells, trampolines, hoops (turn gravity over) and levers; pieces may
swing or blink. Cues make them misbehave (move, jump elsewhere, fall, appear, vanish, chase, change
the house rules) when Tock is in a place, jumps, touches or stands on something, comes near, stands
still, or after a time; a cue may wait for an earlier one. House rules can swap left and right, forbid
stopping, count jumps, turn gravity over, wax the boards, blow, put out the lights, or send a shadow
that repeats Tock's moves.

Every lie has a tell in the picture: loose scenery has hinges, paint has no nails, painted needles do
not shine, and only a real bell has a clapper.

### Scoring

A cleared scene gives 1000 points less 25 for each breakage in it (never under 100), up to 200 more
for speed (5 less for every second) and 500 for the golden ticket. The site records the best scene.

### Modes and progression

- **Programme**: twelve acts of nine scenes. A scene opens when the one before it is cleared or
  skipped. After 8 breakages in a scene a button offers to skip it; skipped scenes stay marked.
- **Golden tickets**: 36, in scenes 3, 6 and 9 of each act (🎟 below). They count once the bell rings.
- **Watch**: the prompter plays the scenes from the script.
- `?scene=N` opens a given scene; `?mode=watch` starts watching.

### Controls

Arrows or A/D run; Up, W or Space jump (hold for a higher jump); R sets the scene again, H shows the
hint, P or Escape pauses. On touch screens: two buttons to run and one to jump, which can be held
together.

### Graphics and audio

Drawn on a canvas in code: paper-cut scenery with a look for each act. Sounds are synthesized by the
site's audio engine. With reduced motion there is no shaking, confetti or swinging decoration; what
moves by the rules still moves, since hiding it would be unfair.

### Save format

Schema 1: per cleared scene the fewest breakages and the fastest attempt, tickets, skipped scenes, the
last scene on stage and breakages in all (`progress.ts`; damaged saves are refused).

### Achievements

First bell; an act; a scene from act 4 on without breaking; a scene after 25 breakages; 12 tickets; all
36; 54 scenes; all 108.

### AI interface

Env `trapdoor-theatre` v`1.0.0`: real-time (60 Hz), one seat, option `act` (`all` or 1–12, default 1),
actions `idle`, `left`, `right`, `jump`, `left-jump`, `right-jump`, the score as return, and a limit of
ten minutes.

- `prompter`: replays the route the offline search found for each scene. It does not think on stage; it
  has read the script.
- `rookie`: believes what it sees. It walks to the nearest bell and hops over holes, walls and needles
  in plain sight, noticing changes 12 ticks late. It measures whether a scene has a trick at all.

## Proof that every scene can be finished

`npx tsx tools/solve-theatre.ts` searches each scene with the real rules: six moves held for a tenth of
a second, everything that hurts drawn 2 px wider than in play, and among up to 40 ways in it keeps the
one that best survives keys pressed up to two ticks early or late. It looks for a second route in the
36 scenes with a ticket. `tests/routes.test.ts` replays all 144 routes with the real rules on every run.

Measured on 2026-12-25: all 108 scenes and all 36 tickets have a route. The routes to the bell take 3.0 s
at the median and 8.3 s at most (6 minutes in all), and the prompter plays the whole show without
breaking once in 489 s, for 144,600 points. With every key change moved at random by up to two ticks, half
of the routes still ring the bell in at least 50 % of 40 replays; 29 scenes stay under 30 %, and one
(Shrinking Stage, a long wait among falling bags) under 1 in 40, so those ask for reactions rather than
memory. The rookie clears 14 scenes and is fooled or stuck in the other 94. These are measurements of
programs: how hard the scenes feel to people has not been tested with players.

## Scenes

**Act 1 — Loose Boards**

| #   | Scene            | Its hint                                                                          |
| --- | ---------------- | --------------------------------------------------------------------------------- |
| 1   | Opening Night    | The boards in the middle are not nailed down. Jump early.                         |
| 2   | Soft Landing     | Land, and leave at once.                                                          |
| 3 🎟 | Patience         | The second trapdoor opens at your first jump, and closes again. Jump on the spot. |
| 4   | Domino Floor     | Run and do not look back. One board cannot wait its turn.                         |
| 5   | Going Up         | Two boards are lifts, and the ceiling is lower than you think.                    |
| 6 🎟 | Stepping Stones  | The second one sinks. The third comes to meet you: jump short.                    |
| 7   | Exit, Stage Left | When forward fails, try walking back to the wings.                                |
| 8   | Leap of Faith    | Nobody can jump that far. Jump anyway.                                            |
| 9 🎟 | The Lower Stage  | The bell takes the lift. Follow it down, then keep following.                     |

**Act 2 — The Restless Bell**

| #    | Scene            | Its hint                                                        |
| ---- | ---------------- | --------------------------------------------------------------- |
| 10   | Encore           | The bell goes back to where you began. So must you.             |
| 11   | Front Desk       | The first bell jumps when you jump. Let it, then walk under.    |
| 12 🎟 | Find the Clapper | A real bell has a clapper that swings.                          |
| 13   | Shy Bell         | It gives up in the end. Mind what it leads you over.            |
| 14   | Catch the Swing  | You need not land. You only need to touch it.                   |
| 15 🎟 | Swap Shop        | The needles take turns with the bell. Be quick on the way back. |
| 16   | Bell Tower       | It waits for you to climb and then goes down without you.       |
| 17   | Rounds           | It keeps to its rail. Wait where the floor is kind.             |
| 18 🎟 | The Eager Bell   | A bell that comes to you wants something. Jump over it.         |

**Act 3 — Pins and Needles**

| #    | Scene          | Its hint                                                     |
| ---- | -------------- | ------------------------------------------------------------ |
| 19   | First Fitting  | Two rows. The second is where the first one makes you land.  |
| 20   | In Time        | In and out, once a second. Walk on the off beat.             |
| 21 🎟 | Hemming        | The wall of needles never tires. Keep your jumps short.      |
| 22   | Mind Your Head | Tap jump, do not hold it: the ceiling is listening.          |
| 23   | The Wave       | The safe patch travels. Travel with it.                      |
| 24 🎟 | Two Lifts      | Step off before the lift meets the ceiling.                  |
| 25   | Sewing Machine | Two shuttles below and one needle above. Follow the shuttle. |
| 26   | Wet Paint      | Painted needles do not shine. One of them does.              |
| 27 🎟 | Pincushion     | Every ledge has a beat. Land just after it.                  |

**Act 4 — Flying Scenery**

| #    | Scene            | Its hint                                                               |
| ---- | ---------------- | ---------------------------------------------------------------------- |
| 28   | Close Quarters   | The gate opens late but it does open. Get there first.                 |
| 29   | Low Ceiling      | Step in, step out, let it fall, and then go.                           |
| 30 🎟 | Moving Day       | The ferry goes back for nobody in particular. The next one backs away. |
| 31   | Boxed In         | Trapped is not the same as finished. Someone opens the floor.          |
| 32   | Shrinking Stage  | The bell comes down in its own time. Stay in the middle, and look up.  |
| 33 🎟 | Trick Stairs     | The stairs fold when you reach the second step. Be on the third.       |
| 34   | Pistons          | Each one is a little faster than the one before.                       |
| 35   | Hole in the Wall | The hole moves. Do not jump until the wall has made up its mind.       |
| 36 🎟 | Grand Shuffle    | Wall, sinker, dodger, lift: four boards, four tempers.                 |

**Act 5 — Sandbags**

| #    | Scene               | Its hint                                                               |
| ---- | ------------------- | ---------------------------------------------------------------------- |
| 37   | Heads Up            | Let it land. Then it is only a step.                                   |
| 38   | Not There Either    | The second bag knows where people wait for the first.                  |
| 39 🎟 | Bag Staircase       | You need every bag on the floor, and none on your head.                |
| 40   | Matinee Downpour    | They fall at your pace. So keep a different one.                       |
| 41   | Counterweight       | What goes down on your side comes up on the other. Pull and step away. |
| 42 🎟 | Soft Floor          | The bag goes through the floor. The next one waits for your landing.   |
| 43   | Hot Lamps           | Lamps on ropes keep perfect time. The bag only wants to rush you.      |
| 44   | The One That Waited | It let you pass the first time. Think about that on the way back.      |
| 45 🎟 | Avalanche           | Each ledge has a bag of its own. Do not stay to meet it.               |

**Act 6 — The Trampoline Act**

| #    | Scene                  | Its hint                                                      |
| ---- | ---------------------- | ------------------------------------------------------------- |
| 46   | Boing                  | Lean over the wall from the very first moment.                |
| 47   | Wrong Bounce           | The first one helps. The second one wants you on the ceiling. |
| 48 🎟 | Hop, Skip and          | Hold the direction only half the time.                        |
| 49   | One Use Only           | No way over? Stand still. The house provides, once.           |
| 50   | The Walking Trampoline | It walks at a steady pace. So can you, in the air.            |
| 51 🎟 | Over the Lamps         | Bounce in place until the lamp is out of the way.             |
| 52   | Bait and Bounce        | It runs from you twice. The third time it is tired.           |
| 53   | Tall Order             | Two bounces up. The third goes too far, so hop it.            |
| 54 🎟 | Pinball                | Every bumper works once. Keep going.                          |

**Act 7 — Upside-Down Matinee**

| #    | Scene             | Its hint                                                                  |
| ---- | ----------------- | ------------------------------------------------------------------------- |
| 55   | The Hoop          | The ceiling has needles too. They are only shy.                           |
| 56   | Nothing Above     | A trapdoor in the ceiling drops upwards. Jump down over it.               |
| 57 🎟 | Head over Heels   | Here you do not jump: you change floors.                                  |
| 58   | Unrequested       | Every jump you make turns the stage. Count them.                          |
| 59   | Half and Half     | The right half falls up, and its ceiling is missing. Cross at a full run. |
| 60 🎟 | Metronome         | The stage turns every second and a half. Be where it is clean.            |
| 61   | The Bell Falls Up | The hoop comes out behind you, once you know you need it.                 |
| 62   | Corkscrew         | Under, over, under. The hoops are where you must not dawdle.              |
| 63 🎟 | Somersault        | Floor, ceiling, floor. None of the three wants you for long.              |

**Act 8 — The Wrong Script**

| #    | Scene            | Its hint                                                                            |
| ---- | ---------------- | ----------------------------------------------------------------------------------- |
| 64   | Stage Directions | Your left is their right.                                                           |
| 65   | Cannot Stop      | You may turn round, but never rest.                                                 |
| 66 🎟 | Hiccups          | One hop every three quarters of a second. Use it or outrun it.                      |
| 67   | Plot Twist       | In the middle of the stage, forward is back.                                        |
| 68   | Three Jumps Only | Four obstacles, three jumps. One of them is only painted.                           |
| 69 🎟 | Waxed Boards     | Start braking long before you need to. The bell steps back when you brake too late. |
| 70   | Moon Shoes       | A tap is enough. Holding it takes you to the needles.                               |
| 71   | Double Time      | Everything is closer than it looks. Jump sooner.                                    |
| 72 🎟 | Rewrites         | The script changes every few steps. Stop at the line and read it.                   |

**Act 9 — Wind Machine**

| #    | Scene            | Its hint                                                                     |
| ---- | ---------------- | ---------------------------------------------------------------------------- |
| 73   | Headwind         | Jumps are shorter here. Go right up to the edge.                             |
| 74   | Tailwind         | Lean back the moment you land.                                               |
| 75 🎟 | Revolving Stage  | The first belt fights you, the second one shoves you. The lamp likes both.   |
| 76   | Gusts            | The wind changes its mind all the time. Jump when it agrees with you.        |
| 77   | Updraught        | Two fans under the pit, and nothing between them. Come in low.               |
| 78 🎟 | Belt and Braces  | The belts turn round when you trust them.                                    |
| 79   | Assembly Line    | The scenery is leaving the other way. Step from piece to piece.              |
| 80   | Eye of the Storm | Calm in the middle, trouble on both sides. Leave the calm running.           |
| 81 🎟 | Hurricane        | The trampoline throws you, the wind steers. Pick the gust before you bounce. |

**Act 10 — Lights Out**

| #    | Scene              | Its hint                                                                |
| ---- | ------------------ | ----------------------------------------------------------------------- |
| 82   | Blackout           | Learn the stage while you can see it. Something is added later.         |
| 83   | Trompe-l’œil       | The floor is a painting. The hole is a window.                          |
| 84 🎟 | Clean Glass        | Glass shows where it has been touched. Start left of the needles.       |
| 85   | Follow Spots       | The lamps are the only light, and they burn.                            |
| 86   | Paper Wall         | You can walk through it. Just not all the way on foot.                  |
| 87 🎟 | Flicker            | Each flat is there for a little over a second. Leave before it does.    |
| 88   | Glass House        | Low, high, low. Feel your way with your beak.                           |
| 89   | False Exit         | Tock has its back to the answer.                                        |
| 90 🎟 | Encore in the Dark | A painted board, a pane of glass and a flat that blinks, in that order. |

**Act 11 — The Understudy**

| #    | Scene         | Its hint                                                               |
| ---- | ------------- | ---------------------------------------------------------------------- |
| 91   | Your Shadow   | On the way back you will meet yourself. Jump over.                     |
| 92   | No Waiting    | The door is slow and your shadow is not. Dance around it.              |
| 93 🎟 | Round Trip    | The lever is far and the door is home. The shadow takes the same road. |
| 94   | Reflection    | It copies you from the other side, a moment late. Be in the air first. |
| 95   | Narrow Bridge | Two on one plank is one too many. Take the high road.                  |
| 96 🎟 | Stage Fright  | Pistons ahead, yourself behind. Arrive on the beat, not before it.     |
| 97   | Low Bridge    | There is just enough room for two, one over the other.                 |
| 98   | Full Cast     | One follows, one comes. Neither can hear you.                          |
| 99 🎟 | Pas de Trois  | Up the stairs, over the top, down the other side. Nobody stops.        |

**Act 12 — Grand Finale**

| #     | Scene               | Its hint                                                                  |
| ----- | ------------------- | ------------------------------------------------------------------------- |
| 100   | House of Cards      | Bags break boards. Let the first pair go without you.                     |
| 101   | Upside Downpour     | Up here the scenery falls up as well. Let it land, then hop it.           |
| 102 🎟 | Bell Hop            | Four stops, four tempers. The last one is where it all began.             |
| 103   | Blind Mirror        | Dark, and backwards. Two holes: count your steps.                         |
| 104   | Storm in the Flies  | Bounce against the wind and fall with it.                                 |
| 105 🎟 | The Critics         | They fly straight at you, slowly. Draw them low, then go high.            |
| 106   | Everything Revolves | The belts pull you under the pistons. Your shadow is only following.      |
| 107   | Three Levers        | Low, high, and the one that looks like scenery. Each opens the next door. |
| 108 🎟 | The Bow             | One last run, one last trick, and then he lets you have it.               |

## Tests

`npm run test:game -- trapdoor-theatre`: physics and every kind of piece and cue (`engine`), the data of
the 108 scenes (`scenes`), all routes, the prompter and the rookie (`routes`), saves and achievements
(`progress`), the shell (`ui`) and the AI contract (`game`). `tests/e2e/games/trapdoor-theatre.spec.ts`
plays the first scene for real, reloads, and watches the prompter, on desktop and mobile.
