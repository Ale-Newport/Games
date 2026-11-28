/**
 * The AI environment: one game per episode, 2–4 players (config `{ players }`, 2 by default).
 * Actions are fixed integers: which offered tickets to keep (a bit mask), a draw from a market
 * slot or the deck, drawing tickets, or a route claimed with a colour. Observations show the
 * map, the market and the seat's own hand and tickets; of the others only how many cards and
 * tickets they hold; of the decks only their sizes.
 */
import type { Agent } from '../../ai/agents/types';
import type { AgentPreset, AiBundle } from '../../ai/protocols/bundle';
import {
  IllegalActionError,
  NO_PLAYER,
  type GameEnvironment,
  type Outcome,
} from '../../ai/protocols/types';
import { RAW_PRESETS } from './ai';
import {
  act,
  CARD_KINDS,
  currentPlayer,
  handSize,
  isLegal,
  isValidRail,
  legalActions,
  newRail,
  type Action,
  type Player,
  type Rail,
} from './engine';
import { RULES_VERSION, RULESET_ID } from './rules-meta';
import { MARKET, ROUTES, TICKET_OFFER } from './world';

export interface Config {
  players?: number;
}

const KEEP = (1 << TICKET_OFFER) - 1;
export const CODE = (() => {
  const keep = 0;
  const draw = keep + KEEP;
  const tickets = draw + MARKET + 1;
  const claim = tickets + 1;
  return { keep, draw, tickets, claim, size: claim + ROUTES.length * CARD_KINDS.length };
})();

export function encode(a: Action): number {
  switch (a.t) {
    case 'keep':
      return CODE.keep + a.mask - 1;
    case 'draw':
      return CODE.draw + a.slot;
    case 'tickets':
      return CODE.tickets;
    case 'claim':
      return CODE.claim + a.route * CARD_KINDS.length + CARD_KINDS.indexOf(a.colour);
  }
}
export function decode(n: number): Action | null {
  if (!Number.isInteger(n) || n < 0 || n >= CODE.size) return null;
  if (n < CODE.draw) return { t: 'keep', mask: n - CODE.keep + 1 };
  if (n < CODE.tickets) return { t: 'draw', slot: n - CODE.draw };
  if (n === CODE.tickets) return { t: 'tickets' };
  const v = n - CODE.claim;
  return {
    t: 'claim',
    route: Math.floor(v / CARD_KINDS.length),
    colour: CARD_KINDS[v % CARD_KINDS.length]!,
  };
}

export interface Rival {
  cards: number;
  tickets: number;
  trains: number;
  routes: number[];
}
export type Observation = Omit<Rail, 'rng' | 'deck' | 'ticketDeck' | 'ps' | 'scores'> & {
  seat: number;
  me: Player;
  rivals: Rival[];
  deckSize: number;
  ticketsLeft: number;
};
export function observe(g: Rail, seat: number): Observation {
  const { rng: _r, deck, ticketDeck, ps, scores: _s, ...rest } = g;
  void _r;
  void _s;
  return {
    ...rest,
    seat,
    me: ps[seat]!,
    rivals: ps.map((pl) => ({
      cards: handSize(pl.hand),
      tickets: pl.tickets.length + pl.offer.length,
      trains: pl.trains,
      routes: pl.routes,
    })),
    deckSize: deck.length,
    ticketsLeft: ticketDeck.length,
  };
}

export function outcome(g: Rail): Outcome | null {
  if (g.phase !== 'over') return null;
  const n = g.winners.length;
  return {
    returns: g.ps.map((_, p) => (g.winners.includes(p) ? 1 / n : 0)),
    winners: n > 1 ? [] : g.winners,
    draw: n > 1,
    scores: g.scores!.map((s) => s.total),
    reason: 'last-round-done',
  };
}

export const env: GameEnvironment<Rail, number, Observation, Config> = {
  id: 'rail-routes',
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  info: {
    kind: 'turn-based',
    minPlayers: 2,
    maxPlayers: 4,
    // The decks come from the generator stored in the state.
    stochastic: false,
    hiddenInformation: true,
    zeroSum: false,
  },
  createInitialState: (c, seed) =>
    newRail([2, 3, 4].includes(c?.players ?? 2) ? (c?.players ?? 2) : 2, seed >>> 0),
  reset: (seed) => newRail(2, seed >>> 0),
  getObservation: (g, seat) => observe(g, seat),
  getLegalActions: (g) => legalActions(g).map(encode),
  applyAction: (g, n) => {
    const a = decode(n);
    if (!a || !isLegal(g, a)) throw new IllegalActionError(`Illegal action ${String(n)}`);
    return act(g, a);
  },
  getCurrentPlayer: (g) => (g.phase === 'over' ? NO_PLAYER : currentPlayer(g)),
  isTerminal: (g) => g.phase === 'over',
  getOutcome: outcome,
  getReward: (g, seat) => outcome(g)?.returns[seat] ?? 0,
  serializeState: (g) => JSON.stringify(g),
  deserializeState: (d) => {
    const parsed: unknown = JSON.parse(d);
    if (!isValidRail(parsed)) throw new Error('Invalid Rail Routes state');
    return parsed;
  },
  cloneState: (g) => structuredClone(g),
  actionToString: (n) => JSON.stringify(decode(n)),
};

function wrap(agent: Agent<Rail, Action>): Agent<Rail, number> {
  return {
    id: agent.id,
    label: agent.label,
    selectAction: (e, g, p, ctx) =>
      encode(
        agent.selectAction(e as unknown as GameEnvironment<Rail, Action>, g, p, ctx) as Action,
      ),
  };
}

export const AGENT_PRESETS: AgentPreset<Rail, number>[] = RAW_PRESETS.map((a) =>
  a.id === 'random'
    ? (a as unknown as AgentPreset<Rail, number>)
    : { ...a, create: () => wrap(a.create() as Agent<Rail, Action>) },
);

export const bundle: AiBundle<Rail, number> = {
  env: env as unknown as AiBundle<Rail, number>['env'],
  agents: AGENT_PRESETS,
};
export default bundle;
