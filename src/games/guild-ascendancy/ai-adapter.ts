/**
 * The AI environment: one game per episode, 2–4 players (config `{ players }`, 2 by default).
 * Actions are fixed integers: sending an agent (the card's place in the hand, the space, troops
 * sent from the garrison), revealing, buying a market or reserve card, and finishing the buys.
 * Observations show the board, the market, the conflict, every player's revealed and played
 * cards and counters, and the seat's own hand; of the others only how many cards they hold.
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
  isValidGuilds,
  legalActions,
  newGuilds,
  type Action,
  type Guilds,
  type Player,
} from './engine';
import { RULES_VERSION, RULESET_ID } from './rules-meta';
import { DEPLOY, MARKET_ROW, MAX_HAND, RESERVE, SPACES } from './world';

export interface Config {
  players?: number;
}

const D = DEPLOY + 1;
export const CODE = (() => {
  const reveal = 0;
  const done = 1;
  const buy = 2;
  const send = buy + MARKET_ROW + RESERVE.length;
  return { reveal, done, buy, send, size: send + MAX_HAND * SPACES.length * D };
})();

export function encode(a: Action): number {
  switch (a.t) {
    case 'reveal':
      return CODE.reveal;
    case 'done':
      return CODE.done;
    case 'buy':
      return CODE.buy + a.slot;
    case 'send':
      return CODE.send + (a.card * SPACES.length + a.space) * D + a.deploy;
  }
}
export function decode(n: number): Action | null {
  if (!Number.isInteger(n) || n < 0 || n >= CODE.size) return null;
  if (n === CODE.reveal) return { t: 'reveal' };
  if (n === CODE.done) return { t: 'done' };
  if (n < CODE.send) return { t: 'buy', slot: n - CODE.buy };
  const v = n - CODE.send;
  return {
    t: 'send',
    card: Math.floor(v / D / SPACES.length),
    space: Math.floor(v / D) % SPACES.length,
    deploy: v % D,
  };
}

export type PublicPlayer = Omit<Player, 'deck' | 'hand'> & { deckSize: number; handSize: number };
export type Observation = Omit<Guilds, 'rng' | 'ps' | 'marketDeck' | 'conflicts'> & {
  seat: number;
  hand: number[];
  ps: PublicPlayer[];
  marketLeft: number;
  conflict: number;
};
export function observe(g: Guilds, seat: number): Observation {
  const { rng: _r, ps, marketDeck, conflicts, ...rest } = g;
  void _r;
  return {
    ...rest,
    seat,
    hand: ps[seat]?.hand ?? [],
    ps: ps.map(({ deck, hand, ...pl }) => ({
      ...pl,
      deckSize: deck.length,
      handSize: hand.length,
    })),
    marketLeft: marketDeck.length,
    conflict: conflicts[g.round - 1]!,
  };
}

export function outcome(g: Guilds): Outcome | null {
  if (g.phase !== 'over') return null;
  const n = g.winners.length;
  return {
    returns: g.ps.map((_, p) => (g.winners.includes(p) ? 1 / n : 0)),
    winners: n > 1 ? [] : g.winners,
    draw: n > 1,
    scores: g.ps.map((pl) => pl.vp),
    reason: 'ascendancy',
  };
}

export const env: GameEnvironment<Guilds, number, Observation, Config> = {
  id: 'guild-ascendancy',
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  info: {
    kind: 'turn-based',
    minPlayers: 2,
    maxPlayers: 4,
    // Decks and conflicts come from the generator stored in the state.
    stochastic: false,
    hiddenInformation: true,
    zeroSum: false,
  },
  createInitialState: (c, seed) =>
    newGuilds([2, 3, 4].includes(c?.players ?? 2) ? (c?.players ?? 2) : 2, seed >>> 0),
  reset: (seed) => newGuilds(2, seed >>> 0),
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
    if (!isValidGuilds(parsed)) throw new Error('Invalid Guild Ascendancy state');
    return parsed;
  },
  cloneState: (g) => structuredClone(g),
  actionToString: (n) => JSON.stringify(decode(n)),
};

function wrap(agent: Agent<Guilds, Action>): Agent<Guilds, number> {
  return {
    id: agent.id,
    label: agent.label,
    selectAction: (e, g, p, ctx) =>
      encode(
        agent.selectAction(e as unknown as GameEnvironment<Guilds, Action>, g, p, ctx) as Action,
      ),
  };
}

export const AGENT_PRESETS: AgentPreset<Guilds, number>[] = RAW_PRESETS.map((a) =>
  a.id === 'random'
    ? (a as unknown as AgentPreset<Guilds, number>)
    : { ...a, create: () => wrap(a.create() as Agent<Guilds, Action>) },
);

export const bundle: AiBundle<Guilds, number> = {
  env: env as unknown as AiBundle<Guilds, number>['env'],
  agents: AGENT_PRESETS,
};
export default bundle;
