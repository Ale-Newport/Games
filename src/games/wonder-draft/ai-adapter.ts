/**
 * The AI environment: one game per episode, 3–5 cities (config `{ players }`, 3 by default).
 * Actions are fixed integers: mode × 7 + the card's place in the hand (build, wonder stage, sell).
 * Observations show every city and the seat's own hand, but not the other hands, the choices
 * still hidden, the discards, the cards others sold or tucked under their wonders, or the order of
 * the cards to come (only their sizes).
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
  isValidDraft,
  legalActions,
  newDraft,
  type Action,
  type Draft,
  type Mode,
} from './engine';
import { RULES_VERSION, RULESET_ID } from './rules-meta';
import { HAND, MAX_PLAYERS, MIN_PLAYERS } from './world';

export interface Config {
  players?: number;
}

const MODES: Mode[] = ['build', 'stage', 'sell'];
export const CODE = { size: MODES.length * HAND };

export const encode = (a: Action) => MODES.indexOf(a.mode) * HAND + a.hand;
export function decode(n: number): Action | null {
  if (!Number.isInteger(n) || n < 0 || n >= CODE.size) return null;
  return { mode: MODES[Math.floor(n / HAND)]!, hand: n % HAND };
}

export type Observation = Omit<Draft, 'rng' | 'hands' | 'pending' | 'decks' | 'discard'> & {
  seat: number;
  hand: number[];
  handSizes: number[];
  chosen: boolean[];
  deckSizes: number[];
  discards: number;
};
export function observe(g: Draft, seat: number): Observation {
  const { rng: _r, hands, pending, decks, discard, ...rest } = g;
  void _r;
  return {
    ...rest,
    // Cards sold or tucked under a wonder are face down: only their owner knows them.
    log: rest.log.map((e) =>
      e.k === 'reveal'
        ? {
            ...e,
            plays: e.plays.map((pl) =>
              pl.mode === 'build' || pl.p === seat ? pl : { ...pl, card: -1 },
            ),
          }
        : e,
    ),
    seat,
    hand: hands[seat] ?? [],
    handSizes: hands.map((h) => h.length),
    chosen: pending.map((c) => c !== null),
    deckSizes: decks.map((d) => d.length),
    discards: discard.length,
  };
}

export function outcome(g: Draft): Outcome | null {
  if (g.phase !== 'over') return null;
  const n = g.winners.length;
  return {
    returns: g.cities.map((_, p) => (g.winners.includes(p) ? 1 / n : 0)),
    winners: n > 1 ? [] : g.winners,
    draw: n > 1,
    scores: g.scores!.map((s) => s.total),
    reason: 'ages-done',
  };
}

const seats = (c?: Config) => {
  const n = c?.players ?? MIN_PLAYERS;
  return Number.isInteger(n) && n >= MIN_PLAYERS && n <= MAX_PLAYERS ? n : MIN_PLAYERS;
};

export const env: GameEnvironment<Draft, number, Observation, Config> = {
  id: 'wonder-draft',
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  info: {
    kind: 'turn-based',
    minPlayers: MIN_PLAYERS,
    maxPlayers: MAX_PLAYERS,
    // The deal comes from the generator stored in the state.
    stochastic: false,
    hiddenInformation: true,
    zeroSum: false,
  },
  createInitialState: (c, seed) => newDraft(seats(c), seed >>> 0),
  reset: (seed) => newDraft(MIN_PLAYERS, seed >>> 0),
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
    if (!isValidDraft(parsed)) throw new Error('Invalid Wonder Draft state');
    return parsed;
  },
  cloneState: (g) => structuredClone(g),
  actionToString: (n) => JSON.stringify(decode(n)),
};

function wrap(agent: Agent<Draft, Action>): Agent<Draft, number> {
  return {
    id: agent.id,
    label: agent.label,
    selectAction: (e, g, p, ctx) =>
      encode(
        agent.selectAction(e as unknown as GameEnvironment<Draft, Action>, g, p, ctx) as Action,
      ),
  };
}

export const AGENT_PRESETS: AgentPreset<Draft, number>[] = RAW_PRESETS.map((a) =>
  a.id === 'random'
    ? (a as unknown as AgentPreset<Draft, number>)
    : { ...a, create: () => wrap(a.create() as Agent<Draft, Action>) },
);

export const bundle: AiBundle<Draft, number> = {
  env: env as unknown as AiBundle<Draft, number>['env'],
  agents: AGENT_PRESETS,
};
export default bundle;
