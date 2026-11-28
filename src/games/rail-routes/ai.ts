/**
 * Rail Routes computer players. They read their own hand and tickets and everything on the table,
 * never the other hands, the other tickets or the order of the decks.
 *
 * - Planner: routes each of its unfinished tickets along the cheapest line still open (its own
 *   routes are free, rivals' are closed), the shortest ones first so later tickets can share.
 *   It claims the longest route of those lines it can pay for; otherwise it draws the cards those
 *   routes need (a face-up wild when nothing useful shows). With every ticket done it takes more
 *   tickets while it has trains to spare, or claims the longest routes it can. It keeps the
 *   tickets that add most points for the fewest extra trains.
 * - Conductor: weighs the planner's choice against its other claims and draws by playing the rest
 *   of the game out twice each as planners — the unseen cards and tickets dealt at random — and
 *   takes the one that leaves it furthest ahead of its strongest rival.
 */
import { RandomAgent } from '../../ai/agents/random-agent';
import type { Agent } from '../../ai/agents/types';
import type { AgentPreset } from '../../ai/protocols/bundle';
import type { GameEnvironment } from '../../ai/protocols/types';
import { Rng } from '../../core/game-engine/random';
import {
  apply,
  canTake,
  claimColours,
  currentPlayer,
  DECK_SLOT,
  joined,
  legalActions,
  scoreAll,
  type Action,
  type Rail,
} from './engine';
import {
  CITIES,
  COLOURS,
  ROUTES,
  ROUTE_POINTS,
  TICKETS,
  WILD,
  type Card,
  type Colour,
} from './world';

export type Style = 'planner' | 'conductor';

/** The cheapest open line between two cities for a player (own routes free), or null. */
export function line(g: Rail, p: number, a: number, b: number, free: Set<number>): number[] | null {
  const dist = CITIES.map(() => Infinity);
  const via: (number | null)[] = CITIES.map(() => null);
  dist[a] = 0;
  const done = new Set<number>();
  for (;;) {
    let u = -1;
    for (let i = 0; i < CITIES.length; i++)
      if (!done.has(i) && dist[i]! < Infinity && (u < 0 || dist[i]! < dist[u]!)) u = i;
    if (u < 0) return null;
    if (u === b) break;
    done.add(u);
    for (let r = 0; r < ROUTES.length; r++) {
      const route = ROUTES[r]!;
      const v = route.a === u ? route.b : route.b === u ? route.a : -1;
      if (v < 0) continue;
      const mine = g.owner[r] === p || free.has(r);
      if (!mine && !canTake(g, p, r)) continue;
      const cost = mine ? 0 : route.length;
      if (dist[u]! + cost < dist[v]!) {
        dist[v] = dist[u]! + cost;
        via[v] = r;
      }
    }
  }
  const out: number[] = [];
  for (let c = b; c !== a;) {
    const r = via[c]!;
    if (g.owner[r] !== p) out.push(r);
    const route = ROUTES[r]!;
    c = route.a === c ? route.b : route.a;
  }
  return out;
}

/** The routes still to claim for a set of tickets, and which tickets cannot be made. */
export function plan(g: Rail, p: number, tickets: number[]) {
  const pl = g.ps[p]!;
  const need = new Set<number>();
  const lost: number[] = [];
  const open = tickets
    .filter((t) => !joined(pl.routes, TICKETS[t]!.a, TICKETS[t]!.b))
    .sort((x, y) => TICKETS[x]!.points - TICKETS[y]!.points);
  for (const t of open) {
    const l = line(g, p, TICKETS[t]!.a, TICKETS[t]!.b, need);
    if (!l) lost.push(t);
    else for (const r of l) need.add(r);
  }
  const trains = [...need].reduce((s, r) => s + ROUTES[r]!.length, 0);
  return { need, lost, trains, open };
}

/** The colour to pay with: the one held most (fewest wilds). */
function bestColour(g: Rail, p: number, r: number): Card | null {
  const options = claimColours(g, p, r);
  if (!options.length) return null;
  const h = g.ps[p]!.hand;
  return options.sort((x, y) => (y === WILD ? -1 : h[y]) - (x === WILD ? -1 : h[x]))[0]!;
}

function keepChoice(g: Rail, p: number): Action {
  const pl = g.ps[p]!;
  const offer = pl.offer;
  let best: Action = { t: 'keep', mask: (1 << offer.length) - 1 };
  let bv = -Infinity;
  for (const a of legalActions(g)) {
    if (a.t !== 'keep') continue;
    const kept = offer.filter((_, k) => a.mask & (1 << k));
    const all = [...pl.tickets, ...kept];
    const pn = plan(g, p, all);
    const gain = kept.reduce((s, t) => s + TICKETS[t]!.points, 0);
    const lostPts = pn.lost.reduce((s, t) => s + TICKETS[t]!.points * 2, 0);
    const over = Math.max(0, pn.trains - pl.trains * 0.8);
    const v = gain - pn.trains * 0.9 - lostPts - over * 3;
    if (v > bv) {
      bv = v;
      best = a;
    }
  }
  return best;
}

/** How much the player wants each colour for the routes it needs. */
function wants(g: Rail, p: number, need: Set<number>): Record<Card, number> {
  const w: Record<Card, number> = {
    red: 0,
    orange: 0,
    yellow: 0,
    green: 0,
    blue: 0,
    purple: 0,
    black: 0,
    white: 0,
    wild: 2.5,
  };
  const h = g.ps[p]!.hand;
  for (const r of need) {
    const route = ROUTES[r]!;
    if (route.colour === 'grey') {
      // Grey routes favour the colour already held most.
      const top = [...COLOURS].sort((x, y) => h[y] - h[x])[0]!;
      w[top] += route.length * 0.6;
    } else w[route.colour] += Math.max(0, route.length - h[route.colour]) + 0.5;
  }
  return w;
}

function drawChoice(g: Rail, p: number, need: Set<number>): Action {
  const legal = legalActions(g).filter((a) => a.t === 'draw');
  const w = wants(g, p, need);
  let best: Action | null = null;
  let bv = 1.2;
  for (const a of legal) {
    if (a.t !== 'draw' || a.slot === DECK_SLOT) continue;
    const c = g.market[a.slot]!;
    const v = c === WILD ? (need.size ? 2.6 : 0) : w[c as Colour];
    if (v > bv) {
      bv = v;
      best = a;
    }
  }
  return (
    best ??
    legal.find((a) => a.t === 'draw' && a.slot === DECK_SLOT) ??
    legal[0] ??
    legalActions(g)[0]!
  );
}

export function plannerMove(g: Rail): Action {
  const p = currentPlayer(g);
  const pl = g.ps[p]!;
  if (g.phase === 'tickets') return keepChoice(g, p);
  const pn = plan(g, p, pl.tickets);
  if (g.phase === 'draw2') return drawChoice(g, p, pn.need);
  // Claim the longest needed route it can pay for.
  const claims = [...pn.need]
    .filter((r) => bestColour(g, p, r))
    .sort((x, y) => ROUTES[y]!.length - ROUTES[x]!.length);
  if (claims.length)
    return { t: 'claim', route: claims[0]!, colour: bestColour(g, p, claims[0]!)! };
  const endgame = pl.trains <= 8 || g.remaining !== null;
  if (pn.need.size === 0 || endgame) {
    if (pn.need.size === 0 && pl.trains >= 14 && g.ticketDeck.length && g.remaining === null)
      return { t: 'tickets' };
    // Otherwise spend trains on the best-scoring route it can pay for.
    let best: Action | null = null;
    let bv = endgame ? 0 : 3;
    for (let r = 0; r < ROUTES.length; r++) {
      const c = bestColour(g, p, r);
      if (!c) continue;
      const v = ROUTE_POINTS[ROUTES[r]!.length]!;
      if (v > bv) {
        bv = v;
        best = { t: 'claim', route: r, colour: c };
      }
    }
    if (best) return best;
  }
  return drawChoice(g, p, pn.need);
}

// ---------------------------------------------------------------------------------------------
// The conductor

/** Deals what this seat cannot see at random: other hands, other tickets and offers, the decks. */
function determinize(g: Rail, p: number, rng: Rng): Rail {
  const w = structuredClone(g);
  const others = w.ps.map((_, q) => q).filter((q) => q !== p);
  const cards = rng.shuffle([
    ...w.deck,
    ...others.flatMap((q) =>
      ([...COLOURS, WILD] as Card[]).flatMap((k) => Array<Card>(w.ps[q]!.hand[k]).fill(k)),
    ),
  ]);
  for (const q of others) {
    const n = Object.values(w.ps[q]!.hand).reduce((s, x) => s + x, 0);
    const h = w.ps[q]!.hand;
    for (const k of [...COLOURS, WILD] as Card[]) h[k] = 0;
    for (let k = 0; k < n; k++) h[cards.pop()!]++;
  }
  w.deck = cards;
  const tickets = rng.shuffle([
    ...w.ticketDeck,
    ...others.flatMap((q) => [...w.ps[q]!.tickets, ...w.ps[q]!.offer]),
  ]);
  for (const q of others) {
    w.ps[q]!.tickets = w.ps[q]!.tickets.map(() => tickets.pop()!);
    w.ps[q]!.offer = w.ps[q]!.offer.map(() => tickets.pop()!);
  }
  w.ticketDeck = tickets;
  w.rng = new Rng(rng.int(2 ** 31)).state;
  return w;
}

function candidates(g: Rail): Action[] {
  const p = currentPlayer(g);
  const out: Action[] = [plannerMove(g)];
  const add = (a: Action | null) => {
    if (a && !out.some((b) => JSON.stringify(b) === JSON.stringify(a))) out.push(a);
  };
  const pn = plan(g, p, g.ps[p]!.tickets);
  for (const r of [...pn.need].sort((x, y) => ROUTES[y]!.length - ROUTES[x]!.length).slice(0, 2)) {
    const c = bestColour(g, p, r);
    if (c) add({ t: 'claim', route: r, colour: c });
  }
  add({ t: 'draw', slot: DECK_SLOT });
  return out
    .filter((a) => legalActions(g).some((b) => JSON.stringify(a) === JSON.stringify(b)))
    .slice(0, 4);
}

const ROLLOUTS = 2;

export function decide(g: Rail, style: Style, rng: Rng): Action {
  const legal = legalActions(g);
  if (legal.length === 1) return legal[0]!;
  if (style === 'planner' || g.phase !== 'turn') return plannerMove(g);
  const p = currentPlayer(g);
  const cands = candidates(g);
  if (cands.length === 1) return cands[0]!;
  const seeds = Array.from({ length: ROLLOUTS }, () => rng.int(2 ** 31));
  let best = cands[0]!;
  let bv = -Infinity;
  for (const c of cands) {
    let v = 0;
    for (const seed of seeds) {
      let w = apply(determinize(g, p, new Rng(seed)), c);
      for (let k = 0; k < 2000 && w.phase !== 'over'; k++) w = apply(w, plannerMove(w));
      const sc = w.scores ?? scoreAll(w, true);
      const rival = Math.max(...sc.map((s, q) => (q === p ? -Infinity : s.total)));
      v += sc[p]!.total - rival;
    }
    if (v > bv) {
      bv = v;
      best = c;
    }
  }
  return best;
}

class RailAgent implements Agent<Rail, Action> {
  constructor(
    readonly id: string,
    readonly label: string,
    private style: Style,
  ) {}
  selectAction(_e: GameEnvironment<Rail, Action>, g: Rail, _p: number, ctx: { rng: Rng }) {
    return decide(g, this.style, ctx.rng);
  }
}

export const RAW_PRESETS: AgentPreset<Rail, Action>[] = [
  {
    id: 'random',
    kind: 'random',
    label: { en: 'Random', es: 'Aleatorio' },
    description: { en: 'Any legal move.', es: 'Cualquier jugada legal.' },
    create: () => new RandomAgent(),
  },
  {
    id: 'planner',
    kind: 'heuristic',
    label: { en: 'Planner', es: 'Planificador' },
    description: {
      en: 'Routes its tickets along the cheapest open lines, claims them and draws the cards they need.',
      es: 'Traza sus billetes por las líneas libres más baratas, las reclama y roba las cartas que necesita.',
    },
    create: () => new RailAgent('planner', 'Planner', 'planner'),
  },
  {
    id: 'conductor',
    kind: 'heuristic',
    label: { en: 'Conductor', es: 'Maquinista' },
    description: {
      en: 'Like the planner, then plays its best options to the end of the game before choosing.',
      es: 'Como el planificador, y además juega sus mejores opciones hasta el final antes de elegir.',
    },
    create: () => new RailAgent('conductor', 'Conductor', 'conductor'),
  },
];
