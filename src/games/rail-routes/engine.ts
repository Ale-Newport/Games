/**
 * Rail Routes rules (pure): a route-building card game for 2–4 players on the land of Vellmark.
 * On a turn a player draws two train cards (from five face up or the deck; a face-up wild is the
 * whole draw), claims a route between two cities by paying cards of its colour (wilds help) and
 * placing trains, or draws destination tickets and keeps at least one. Tickets score their value
 * when their cities are joined by the player's own routes and cost it otherwise. When someone is
 * down to two trains, everyone plays one more turn; the longest continuous line earns a bonus.
 * The deck and the tickets come from the seeded generator stored in the state.
 */
import { Rng, type RngState } from '../../core/game-engine/random';
import {
  CARDS_PER_COLOUR,
  CITIES,
  COLOURS,
  LAST_TRAINS,
  LONGEST_BONUS,
  MARKET,
  ROUTES,
  ROUTE_POINTS,
  START_HAND,
  TICKETS,
  TICKET_OFFER,
  TRAINS,
  WILD,
  WILDS,
  type Card,
} from './world';

export const CARD_KINDS: Card[] = [...COLOURS, WILD];
export type Hand = Record<Card, number>;
export interface Player {
  hand: Hand;
  trains: number;
  routes: number[];
  tickets: number[];
  /** Tickets offered and not yet decided. */
  offer: number[];
}
export type Action =
  | { t: 'keep'; mask: number }
  | { t: 'draw'; slot: number }
  | { t: 'claim'; route: number; colour: Card }
  | { t: 'tickets' };
/** Market slots 0–4; the deck. */
export const DECK_SLOT = MARKET;

export type LogEntry =
  | { k: 'keep'; p: number; n: number; of: number }
  | { k: 'draw'; p: number; card: Card | null }
  | { k: 'claim'; p: number; route: number; points: number }
  | { k: 'tickets'; p: number }
  | { k: 'refresh' }
  | { k: 'last'; p: number }
  | { k: 'end'; winners: number[] };

export interface Score {
  routes: number;
  tickets: number;
  missed: number;
  longest: number;
  total: number;
  done: number[];
  failed: number[];
  line: number;
}

export interface Rail {
  seed: number;
  rng: RngState;
  players: number;
  phase: 'tickets' | 'turn' | 'draw2' | 'over';
  turn: number;
  deck: Card[];
  discard: Card[];
  market: (Card | null)[];
  ticketDeck: number[];
  owner: (number | null)[];
  ps: Player[];
  /** Turns left once the last round has started. */
  remaining: number | null;
  /** Initial ticket choices still to be made. */
  setup: boolean;
  log: LogEntry[];
  scores: Score[] | null;
  winners: number[];
}

const emptyHand = (): Hand => ({
  red: 0,
  orange: 0,
  yellow: 0,
  green: 0,
  blue: 0,
  purple: 0,
  black: 0,
  white: 0,
  wild: 0,
});

function drawCard(g: Rail): Card | null {
  if (g.deck.length === 0 && g.discard.length) {
    const rng = Rng.from(g.rng);
    g.deck = rng.shuffle(g.discard);
    g.discard = [];
    g.rng = rng.state;
  }
  return g.deck.shift() ?? null;
}

/** Fills the market; three wilds face up are swept away and dealt again (three times at most). */
function refill(g: Rail) {
  for (let tries = 0; tries < 4; tries++) {
    for (let s = 0; s < MARKET; s++) if (g.market[s] === null) g.market[s] = drawCard(g);
    if (g.market.filter((c) => c === WILD).length < 3 || tries === 3) return;
    const total = g.deck.length + g.discard.length;
    if (total < MARKET) return;
    g.discard.push(...(g.market.filter((c) => c !== null) as Card[]));
    g.market = g.market.map(() => null);
    g.log.push({ k: 'refresh' });
  }
}

export function newRail(players: number, seed: number): Rail {
  const rng = new Rng(seed >>> 0);
  const deck = rng.shuffle([
    ...COLOURS.flatMap((c) => Array<Card>(CARDS_PER_COLOUR).fill(c)),
    ...Array<Card>(WILDS).fill(WILD),
  ]);
  const ticketDeck = rng.shuffle(TICKETS.map((_, i) => i));
  const g: Rail = {
    seed: seed >>> 0,
    rng: rng.state,
    players,
    phase: 'tickets',
    turn: 0,
    deck,
    discard: [],
    market: Array.from({ length: MARKET }, () => null),
    ticketDeck,
    owner: ROUTES.map(() => null),
    ps: Array.from({ length: players }, () => ({
      hand: emptyHand(),
      trains: TRAINS,
      routes: [],
      tickets: [],
      offer: [],
    })),
    remaining: null,
    setup: true,
    log: [],
    scores: null,
    winners: [],
  };
  for (const pl of g.ps) for (let k = 0; k < START_HAND; k++) pl.hand[drawCard(g)!]++;
  refill(g);
  for (const pl of g.ps) pl.offer = g.ticketDeck.splice(0, TICKET_OFFER);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Queries

export const currentPlayer = (g: Rail) => (g.phase === 'over' ? -1 : g.turn);
export const handSize = (h: Hand) => CARD_KINDS.reduce((s, k) => s + h[k], 0);
export const minKeep = (g: Rail) => (g.setup ? 2 : 1);

/** Whether a route is open to a player (doubles: one per player, and only one with 2–3 players). */
export function canTake(g: Rail, p: number, r: number) {
  if (g.owner[r] !== null) return false;
  const tw = ROUTES[r]!.twin;
  if (tw !== null && g.owner[tw] !== null && (g.players < 4 || g.owner[tw] === p)) return false;
  return true;
}

/** Cards to pay for a route in a colour: that colour first, then wilds. */
export function payFor(h: Hand, length: number, colour: Card): Hand | null {
  const use = colour === WILD ? 0 : Math.min(h[colour], length);
  const wild = length - use;
  if (wild > h.wild) return null;
  const pay = emptyHand();
  if (colour !== WILD) pay[colour] = use;
  pay.wild = wild;
  return pay;
}

export function claimColours(g: Rail, p: number, r: number): Card[] {
  const pl = g.ps[p]!;
  const route = ROUTES[r]!;
  if (pl.trains < route.length || !canTake(g, p, r)) return [];
  const options: Card[] = route.colour === 'grey' ? [...COLOURS] : [route.colour];
  const out = options.filter((c) => pl.hand[c] > 0 && payFor(pl.hand, route.length, c));
  if (pl.hand.wild >= route.length) out.push(WILD);
  return out;
}

export function legalActions(g: Rail): Action[] {
  const p = currentPlayer(g);
  if (p < 0) return [];
  const pl = g.ps[p]!;
  if (g.phase === 'tickets') {
    const n = pl.offer.length;
    const out: Action[] = [];
    for (let mask = 1; mask < 1 << n; mask++) {
      let bits = 0;
      for (let k = 0; k < n; k++) if (mask & (1 << k)) bits++;
      if (bits >= Math.min(minKeep(g), n)) out.push({ t: 'keep', mask });
    }
    return out;
  }
  const out: Action[] = [];
  const canDeck = g.deck.length + g.discard.length > 0;
  for (let s = 0; s < MARKET; s++) {
    const c = g.market[s];
    if (c === null || c === undefined) continue;
    if (g.phase === 'draw2' && c === WILD) continue;
    out.push({ t: 'draw', slot: s });
  }
  if (canDeck) out.push({ t: 'draw', slot: DECK_SLOT });
  if (g.phase === 'draw2') return out;
  for (let r = 0; r < ROUTES.length; r++)
    for (const colour of claimColours(g, p, r)) out.push({ t: 'claim', route: r, colour });
  if (g.ticketDeck.length) out.push({ t: 'tickets' });
  // A player who can do nothing at all passes by drawing from an empty deck.
  if (out.length === 0) out.push({ t: 'draw', slot: DECK_SLOT });
  return out;
}

const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);
export const isLegal = (g: Rail, a: Action) => legalActions(g).some((b) => same(a, b));

// ---------------------------------------------------------------------------------------------
// Applying actions

export function act(state: Rail, a: Action): Rail {
  if (!isLegal(state, a)) throw new Error(`Illegal action ${JSON.stringify(a)}`);
  return apply(state, a);
}

/** Applies an action already known to be legal (the AI's own simulations). */
export function apply(state: Rail, a: Action): Rail {
  const g = structuredClone(state);
  const p = currentPlayer(g);
  const pl = g.ps[p]!;
  switch (a.t) {
    case 'keep': {
      const kept = pl.offer.filter((_, k) => a.mask & (1 << k));
      const back = pl.offer.filter((_, k) => !(a.mask & (1 << k)));
      pl.tickets.push(...kept);
      g.ticketDeck.push(...back);
      pl.offer = [];
      g.log.push({ k: 'keep', p, n: kept.length, of: kept.length + back.length });
      if (g.setup) {
        if (p === g.players - 1) {
          g.setup = false;
          g.phase = 'turn';
          g.turn = 0;
        } else g.turn = p + 1;
      } else endTurn(g);
      break;
    }
    case 'draw': {
      let card: Card | null;
      if (a.slot === DECK_SLOT) card = drawCard(g);
      else {
        card = g.market[a.slot]!;
        g.market[a.slot] = null;
        refill(g);
      }
      if (card) pl.hand[card]++;
      g.log.push({ k: 'draw', p, card: a.slot === DECK_SLOT ? null : card });
      const wholeTurn = a.slot !== DECK_SLOT && card === WILD;
      if (g.phase === 'draw2' || wholeTurn || card === null) endTurn(g);
      else {
        g.phase = 'draw2';
        // With nothing left to draw the turn ends now.
        const more =
          g.deck.length + g.discard.length > 0 || g.market.some((c) => c !== null && c !== WILD);
        if (!more) endTurn(g);
      }
      break;
    }
    case 'claim': {
      const route = ROUTES[a.route]!;
      const pay = payFor(pl.hand, route.length, a.colour)!;
      for (const k of CARD_KINDS) {
        pl.hand[k] -= pay[k];
        for (let n = 0; n < pay[k]; n++) g.discard.push(k);
      }
      pl.trains -= route.length;
      pl.routes.push(a.route);
      g.owner[a.route] = p;
      g.log.push({ k: 'claim', p, route: a.route, points: ROUTE_POINTS[route.length]! });
      endTurn(g);
      break;
    }
    case 'tickets':
      pl.offer = g.ticketDeck.splice(0, TICKET_OFFER);
      g.phase = 'tickets';
      g.log.push({ k: 'tickets', p });
      break;
  }
  return g;
}

function endTurn(g: Rail) {
  const p = g.turn;
  if (g.remaining !== null) {
    g.remaining--;
    if (g.remaining <= 0) {
      finish(g);
      return;
    }
  } else if (g.ps[p]!.trains <= LAST_TRAINS) {
    // Everyone, this player included, plays one more turn.
    g.remaining = g.players;
    g.log.push({ k: 'last', p });
  }
  g.phase = 'turn';
  g.turn = (p + 1) % g.players;
}

// ---------------------------------------------------------------------------------------------
// Scoring

/** Groups of cities joined by a player's routes. */
export function components(routes: number[]): number[] {
  const parent = CITIES.map((_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x]!)));
  for (const r of routes) parent[find(ROUTES[r]!.a)] = find(ROUTES[r]!.b);
  return CITIES.map((_, i) => find(i));
}
export const joined = (routes: number[], a: number, b: number) => {
  const c = components(routes);
  return c[a] === c[b];
};

/** The longest line a player's routes make, each route used once. */
export function longestLine(routes: number[]): number {
  let best = 0;
  const used = new Set<number>();
  const go = (city: number, len: number) => {
    best = Math.max(best, len);
    for (const r of routes) {
      if (used.has(r)) continue;
      const route = ROUTES[r]!;
      const next = route.a === city ? route.b : route.b === city ? route.a : -1;
      if (next < 0) continue;
      used.add(r);
      go(next, len + route.length);
      used.delete(r);
    }
  };
  const starts = new Set(routes.flatMap((r) => [ROUTES[r]!.a, ROUTES[r]!.b]));
  for (const c of starts) go(c, 0);
  return best;
}

export function scoreAll(g: Rail, final = g.phase === 'over'): Score[] {
  const lines = g.ps.map((pl) => longestLine(pl.routes));
  const top = Math.max(...lines);
  return g.ps.map((pl, p) => {
    const routes = pl.routes.reduce((s, r) => s + ROUTE_POINTS[ROUTES[r]!.length]!, 0);
    const comp = components(pl.routes);
    const done = pl.tickets.filter((t) => comp[TICKETS[t]!.a] === comp[TICKETS[t]!.b]);
    const failed = pl.tickets.filter((t) => !done.includes(t));
    const tickets = done.reduce((s, t) => s + TICKETS[t]!.points, 0);
    const missed = final ? failed.reduce((s, t) => s + TICKETS[t]!.points, 0) : 0;
    const longest = final && top > 0 && lines[p] === top ? LONGEST_BONUS : 0;
    return {
      routes,
      tickets,
      missed,
      longest,
      total: routes + tickets - missed + longest,
      done,
      failed,
      line: lines[p]!,
    };
  });
}

function finish(g: Rail) {
  g.phase = 'over';
  g.scores = scoreAll(g, true);
  const key = (p: number) => g.scores![p]!.total * 100 + g.scores![p]!.done.length;
  const best = Math.max(...g.ps.map((_, p) => key(p)));
  g.winners = g.ps.map((_, p) => p).filter((p) => key(p) === best);
  g.log.push({ k: 'end', winners: g.winners });
}

// ---------------------------------------------------------------------------------------------
// Validation

export function isValidRail(d: unknown): d is Rail {
  if (typeof d !== 'object' || d === null) return false;
  const g = d as Rail;
  if (![2, 3, 4].includes(g.players)) return false;
  if (!Array.isArray(g.rng) || g.rng.length !== 4) return false;
  if (!['tickets', 'turn', 'draw2', 'over'].includes(g.phase)) return false;
  if (!Array.isArray(g.owner) || g.owner.length !== ROUTES.length) return false;
  if (!Array.isArray(g.market) || g.market.length !== MARKET) return false;
  if (!Array.isArray(g.deck) || !Array.isArray(g.discard) || !Array.isArray(g.ticketDeck))
    return false;
  if (!Array.isArray(g.ps) || g.ps.length !== g.players) return false;
  let cards = g.deck.length + g.discard.length + g.market.filter((c) => c !== null).length;
  const tickets = new Set<number>(g.ticketDeck);
  for (const [p, pl] of g.ps.entries()) {
    if (!CARD_KINDS.every((k) => Number.isInteger(pl.hand?.[k]) && pl.hand[k] >= 0)) return false;
    cards += handSize(pl.hand);
    if (!Number.isInteger(pl.trains) || pl.trains < 0) return false;
    const used = pl.routes.reduce((s, r) => s + (ROUTES[r]?.length ?? 99), 0);
    if (used + pl.trains !== TRAINS) return false;
    if (!pl.routes.every((r) => g.owner[r] === p)) return false;
    for (const t of [...pl.tickets, ...pl.offer]) tickets.add(t);
  }
  if (cards !== COLOURS.length * CARDS_PER_COLOUR + WILDS) return false;
  if (tickets.size !== TICKETS.length) return false;
  return Array.isArray(g.log) && Array.isArray(g.winners);
}
