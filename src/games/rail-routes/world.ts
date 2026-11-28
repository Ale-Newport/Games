/**
 * Rail Routes content, all invented for this game: the land of Vellmark with 26 cities and their
 * routes (colour, length, the doubled ones), the train cards, the destination tickets with their
 * values, route points, train counts and the longest-line bonus.
 */

export const COLOURS = [
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'purple',
  'black',
  'white',
] as const;
export type Colour = (typeof COLOURS)[number];
/** A route's colour; grey routes take a set of any one colour. */
export type RouteColour = Colour | 'grey';
export const WILD = 'wild';
export type Card = Colour | typeof WILD;

export interface City {
  name: string;
  x: number;
  y: number;
}
export const CITIES: City[] = [
  { name: 'Frostholm', x: 120, y: 80 },
  { name: 'Pinegate', x: 300, y: 60 },
  { name: 'Skarhaven', x: 500, y: 70 },
  { name: 'Northmere', x: 700, y: 60 },
  { name: 'Ironpeak', x: 880, y: 90 },
  { name: 'Willowby', x: 80, y: 220 },
  { name: 'Ashford', x: 240, y: 190 },
  { name: 'Kestrel', x: 420, y: 200 },
  { name: 'Marrowfield', x: 600, y: 180 },
  { name: 'Graywater', x: 780, y: 200 },
  { name: 'Eastcliff', x: 930, y: 240 },
  { name: 'Saltmarsh', x: 150, y: 340 },
  { name: 'Brightwell', x: 330, y: 320 },
  { name: 'Corvane', x: 510, y: 330 },
  { name: 'Dunmoor', x: 680, y: 320 },
  { name: 'Hollin', x: 850, y: 350 },
  { name: 'Redcove', x: 70, y: 470 },
  { name: 'Thornbury', x: 260, y: 460 },
  { name: 'Mistral', x: 440, y: 450 },
  { name: 'Oakhaven', x: 620, y: 470 },
  { name: 'Larkspur', x: 800, y: 470 },
  { name: 'Bayport', x: 950, y: 420 },
  { name: 'Sunreach', x: 180, y: 590 },
  { name: 'Emberly', x: 380, y: 590 },
  { name: 'Coralmere', x: 580, y: 600 },
  { name: 'Highmarsh', x: 780, y: 590 },
];
const C = (name: string) => CITIES.findIndex((c) => c.name === name);

export interface Route {
  a: number;
  b: number;
  colour: RouteColour;
  length: number;
  /** The other half of a double route, if any. */
  twin: number | null;
}
type Spec = [string, string, RouteColour, RouteColour | null, number?];
const SPECS: Spec[] = [
  ['Frostholm', 'Pinegate', 'blue', null, 4],
  ['Frostholm', 'Willowby', 'grey', null],
  ['Frostholm', 'Ashford', 'orange', null],
  ['Pinegate', 'Skarhaven', 'white', null],
  ['Pinegate', 'Ashford', 'grey', null, 2],
  ['Pinegate', 'Kestrel', 'red', null],
  ['Skarhaven', 'Northmere', 'grey', 'yellow'],
  ['Skarhaven', 'Kestrel', 'green', null],
  ['Skarhaven', 'Marrowfield', 'purple', null, 2],
  ['Northmere', 'Ironpeak', 'black', null],
  ['Northmere', 'Marrowfield', 'grey', null],
  ['Northmere', 'Graywater', 'orange', null],
  ['Ironpeak', 'Graywater', 'grey', null, 2],
  ['Ironpeak', 'Eastcliff', 'blue', null, 2],
  ['Willowby', 'Ashford', 'red', null],
  ['Willowby', 'Saltmarsh', 'grey', 'white', 2],
  ['Ashford', 'Kestrel', 'yellow', null],
  ['Ashford', 'Brightwell', 'black', null],
  ['Ashford', 'Saltmarsh', 'green', null],
  ['Kestrel', 'Marrowfield', 'blue', null],
  ['Kestrel', 'Brightwell', 'grey', null],
  ['Kestrel', 'Corvane', 'orange', null, 2],
  ['Marrowfield', 'Graywater', 'green', null],
  ['Marrowfield', 'Corvane', 'white', null],
  ['Marrowfield', 'Dunmoor', 'red', null],
  ['Graywater', 'Eastcliff', 'purple', null],
  ['Graywater', 'Dunmoor', 'grey', null],
  ['Graywater', 'Hollin', 'yellow', null, 4],
  ['Eastcliff', 'Hollin', 'grey', null],
  ['Eastcliff', 'Bayport', 'white', null, 2],
  ['Saltmarsh', 'Brightwell', 'purple', null],
  ['Saltmarsh', 'Redcove', 'blue', null, 2],
  ['Saltmarsh', 'Thornbury', 'grey', null],
  ['Brightwell', 'Corvane', 'green', 'red', 3],
  ['Brightwell', 'Thornbury', 'yellow', null],
  ['Brightwell', 'Mistral', 'grey', null],
  ['Corvane', 'Dunmoor', 'black', null, 2],
  ['Corvane', 'Mistral', 'blue', null],
  ['Corvane', 'Oakhaven', 'grey', null],
  ['Dunmoor', 'Hollin', 'white', null],
  ['Dunmoor', 'Oakhaven', 'purple', null],
  ['Dunmoor', 'Larkspur', 'grey', null],
  ['Hollin', 'Larkspur', 'black', null],
  ['Hollin', 'Bayport', 'red', null, 2],
  ['Redcove', 'Thornbury', 'orange', null],
  ['Redcove', 'Sunreach', 'grey', null, 2],
  ['Thornbury', 'Mistral', 'white', null],
  ['Thornbury', 'Sunreach', 'black', null],
  ['Thornbury', 'Emberly', 'grey', null, 4],
  ['Mistral', 'Oakhaven', 'yellow', 'black'],
  ['Mistral', 'Emberly', 'red', null],
  ['Mistral', 'Coralmere', 'grey', null, 4],
  ['Oakhaven', 'Larkspur', 'blue', null],
  ['Oakhaven', 'Coralmere', 'orange', null],
  ['Oakhaven', 'Highmarsh', 'grey', null],
  ['Larkspur', 'Bayport', 'green', null],
  ['Larkspur', 'Highmarsh', 'purple', null],
  ['Bayport', 'Highmarsh', 'grey', null, 5],
  ['Sunreach', 'Emberly', 'purple', null, 4],
  ['Emberly', 'Coralmere', 'blue', null],
  ['Coralmere', 'Highmarsh', 'white', null],
  ['Ironpeak', 'Hollin', 'grey', null, 6],
  ['Redcove', 'Willowby', 'orange', null, 6],
];
/** A route's length follows the distance on the map (one car per 50 units, 1 to 6) unless given. */
const lengthOf = (a: number, b: number) => {
  const d = Math.hypot(CITIES[a]!.x - CITIES[b]!.x, CITIES[a]!.y - CITIES[b]!.y);
  return Math.max(1, Math.min(6, Math.round(d / 50)));
};
export const ROUTES: Route[] = (() => {
  const out: Route[] = [];
  for (const [x, y, c1, c2, given] of SPECS) {
    const a = C(x);
    const b = C(y);
    const length = given ?? lengthOf(a, b);
    out.push({ a, b, colour: c1, length, twin: c2 ? out.length + 1 : null });
    if (c2) out.push({ a, b, colour: c2, length, twin: out.length - 1 });
  }
  return out;
})();

/** Points for a route by its length. */
export const ROUTE_POINTS = [0, 1, 2, 4, 7, 10, 15];

export interface Ticket {
  a: number;
  b: number;
  points: number;
}
const PAIRS: [string, string][] = [
  ['Frostholm', 'Bayport'],
  ['Frostholm', 'Coralmere'],
  ['Frostholm', 'Marrowfield'],
  ['Pinegate', 'Highmarsh'],
  ['Pinegate', 'Mistral'],
  ['Pinegate', 'Graywater'],
  ['Skarhaven', 'Sunreach'],
  ['Skarhaven', 'Larkspur'],
  ['Northmere', 'Redcove'],
  ['Northmere', 'Oakhaven'],
  ['Ironpeak', 'Emberly'],
  ['Ironpeak', 'Dunmoor'],
  ['Ironpeak', 'Saltmarsh'],
  ['Willowby', 'Hollin'],
  ['Willowby', 'Mistral'],
  ['Ashford', 'Highmarsh'],
  ['Ashford', 'Corvane'],
  ['Kestrel', 'Bayport'],
  ['Kestrel', 'Sunreach'],
  ['Marrowfield', 'Emberly'],
  ['Graywater', 'Thornbury'],
  ['Graywater', 'Coralmere'],
  ['Eastcliff', 'Redcove'],
  ['Eastcliff', 'Oakhaven'],
  ['Saltmarsh', 'Larkspur'],
  ['Brightwell', 'Highmarsh'],
  ['Brightwell', 'Dunmoor'],
  ['Corvane', 'Sunreach'],
  ['Hollin', 'Emberly'],
  ['Redcove', 'Coralmere'],
];
/** Shortest total route length between two cities on the empty map. */
export function shortest(a: number, b: number): number {
  const dist = CITIES.map(() => Infinity);
  dist[a] = 0;
  const done = new Set<number>();
  while (done.size < CITIES.length) {
    let u = -1;
    for (let i = 0; i < CITIES.length; i++)
      if (!done.has(i) && (u < 0 || dist[i]! < dist[u]!)) u = i;
    if (u < 0 || dist[u] === Infinity) break;
    done.add(u);
    for (const r of ROUTES) {
      const v = r.a === u ? r.b : r.b === u ? r.a : -1;
      if (v >= 0 && dist[u]! + r.length < dist[v]!) dist[v] = dist[u]! + r.length;
    }
  }
  return dist[b]!;
}
/** A ticket is worth the length of the shortest line between its cities. */
export const TICKETS: Ticket[] = PAIRS.map(([x, y]) => ({
  a: C(x),
  b: C(y),
  points: shortest(C(x), C(y)),
}));

export const CARDS_PER_COLOUR = 10;
export const WILDS = 12;
export const MARKET = 5;
export const START_HAND = 4;
export const TRAINS = 30;
/** The last round starts when someone has this many trains or fewer. */
export const LAST_TRAINS = 2;
export const LONGEST_BONUS = 10;
/** Tickets offered: at the start (keep at least 2) and later (keep at least 1). */
export const TICKET_OFFER = 3;
