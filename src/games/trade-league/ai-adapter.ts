/**
 * The AI environment: one game per episode, 2–4 seats (config `{ players }`, 2 by default).
 * Actions are fixed integers (see `CODE`). Observations show the whole land, every player's
 * goods, colonists, houses, hands and discards (all open in this game), the market display, but
 * not the generator or the order of the market deck (only its size).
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
  currentPlayer,
  isLegal,
  isValidLeague,
  legalActions,
  newLeague,
  type Action,
  type League,
} from './engine';
import { RULES_VERSION, RULESET_ID } from './rules-meta';
import { CARDS, CITIES, DISPLAY, GOODS, MAX_COLONISTS, PROVINCES } from './world';

export interface Config {
  players?: number;
}

const NC = CARDS.length;
const NT = CITIES.length;
const MAXCOL = MAX_COLONISTS.land + MAX_COLONISTS.sea;
export const CODE = {
  done: 0,
  collect: 1,
  cash: 2,
  play: 3,
  copy: 3 + NC,
  build: 3 + 2 * NC,
  buy: 3 + 2 * NC + NT,
  province: 3 + 2 * NC + NT + DISPLAY,
  sell: 3 + 2 * NC + NT + DISPLAY + PROVINCES.length,
  purchase: 3 + 2 * NC + NT + DISPLAY + PROVINCES.length + GOODS.length,
  colonist: 3 + 2 * NC + NT + DISPLAY + PROVINCES.length + 2 * GOODS.length,
  move: 3 + 2 * NC + NT + DISPLAY + PROVINCES.length + 2 * GOODS.length + 2 * NT,
  size: 3 + 2 * NC + NT + DISPLAY + PROVINCES.length + 2 * GOODS.length + 2 * NT + MAXCOL * NT,
};

export function encode(a: Action): number {
  switch (a.t) {
    case 'done':
    case 'collect':
    case 'cash':
      return CODE[a.t];
    case 'play':
      return CODE.play + a.card;
    case 'copy':
      return CODE.copy + a.card;
    case 'build':
      return CODE.build + a.city;
    case 'buy':
      return CODE.buy + a.slot;
    case 'province':
      return CODE.province + a.i;
    case 'sell':
      return CODE.sell + GOODS.indexOf(a.good);
    case 'purchase':
      return CODE.purchase + GOODS.indexOf(a.good);
    case 'colonist':
      return CODE.colonist + (a.kind === 'land' ? 0 : NT) + a.at;
    case 'move':
      return CODE.move + a.colonist * NT + a.to;
  }
}
export function decode(n: number): Action | null {
  if (!Number.isInteger(n) || n < 0 || n >= CODE.size) return null;
  if (n === CODE.done) return { t: 'done' };
  if (n === CODE.collect) return { t: 'collect' };
  if (n === CODE.cash) return { t: 'cash' };
  if (n < CODE.copy) return { t: 'play', card: n - CODE.play };
  if (n < CODE.build) return { t: 'copy', card: n - CODE.copy };
  if (n < CODE.buy) return { t: 'build', city: n - CODE.build };
  if (n < CODE.province) return { t: 'buy', slot: n - CODE.buy };
  if (n < CODE.sell) return { t: 'province', i: n - CODE.province };
  if (n < CODE.purchase) return { t: 'sell', good: GOODS[n - CODE.sell]! };
  if (n < CODE.colonist) return { t: 'purchase', good: GOODS[n - CODE.purchase]! };
  if (n < CODE.move) {
    const v = n - CODE.colonist;
    return { t: 'colonist', kind: v < NT ? 'land' : 'sea', at: v % NT };
  }
  const v = n - CODE.move;
  return { t: 'move', colonist: Math.floor(v / NT), to: v % NT };
}

export type Observation = Omit<League, 'rng' | 'deck'> & { seat: number; deckSize: number };
export function observe(g: League, seat: number): Observation {
  const { rng: _r, deck, ...rest } = g;
  void _r;
  return { ...rest, seat, deckSize: deck.length };
}

export function outcome(g: League): Outcome | null {
  if (g.phase !== 'over') return null;
  const n = g.winners.length;
  return {
    returns: g.ps.map((_, p) => (g.winners.includes(p) ? 1 / n : 0)),
    winners: n > 1 ? [] : g.winners,
    draw: n > 1,
    scores: (g.scores ?? []).map((s) => s.total),
    reason: 'league-closed',
  };
}

export const env: GameEnvironment<League, number, Observation, Config> = {
  id: 'trade-league',
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  info: {
    kind: 'turn-based',
    minPlayers: 2,
    maxPlayers: 4,
    // City goods and the market order come from the generator stored in the state.
    stochastic: false,
    hiddenInformation: true,
    zeroSum: false,
  },
  createInitialState: (c, seed) =>
    newLeague([2, 3, 4].includes(c?.players ?? 2) ? (c?.players ?? 2) : 2, seed >>> 0),
  reset: (seed) => newLeague(2, seed >>> 0),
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
    if (!isValidLeague(parsed)) throw new Error('Invalid Trade League state');
    return parsed;
  },
  cloneState: (g) => structuredClone(g),
  actionToString: (n) => JSON.stringify(decode(n)),
};

function wrap(agent: Agent<League, Action>): Agent<League, number> {
  return {
    id: agent.id,
    label: agent.label,
    selectAction: (e, g, p, ctx) =>
      encode(
        agent.selectAction(e as unknown as GameEnvironment<League, Action>, g, p, ctx) as Action,
      ),
  };
}

export const AGENT_PRESETS: AgentPreset<League, number>[] = RAW_PRESETS.map((a) =>
  a.id === 'random'
    ? (a as unknown as AgentPreset<League, number>)
    : { ...a, create: () => wrap(a.create() as Agent<League, Action>) },
);

export const bundle: AiBundle<League, number> = {
  env: env as unknown as AiBundle<League, number>['env'],
  agents: AGENT_PRESETS,
};
export default bundle;
