/**
 * The AI environment: one game per episode, 2–4 seats (config `{ players }`, 2 by default).
 * Actions are fixed integers (see `CODE`). Observations show every nation and the card row, but
 * not the generator or the order of the decks and events still to come (only their sizes).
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
  isValidAges,
  legalActions,
  newAges,
  type Action,
  type Ages,
} from './engine';
import { RULES_VERSION, RULESET_ID } from './rules-meta';
import { KINDS, ROW } from './world';

export interface Config {
  players?: number;
}

const K = KINDS.length;
export const CODE = {
  end: 0,
  grow: 1,
  stage: 2,
  take: 3,
  build: 3 + ROW,
  /** Upgrades: kind × (1→2, 1→3, 2→3). */
  upgrade: 3 + ROW + K * 3,
  size: 3 + ROW + K * 3 + K * 3,
};
const UPGRADES: [number, number][] = [
  [1, 2],
  [1, 3],
  [2, 3],
];

export function encode(a: Action): number {
  switch (a.t) {
    case 'end':
      return CODE.end;
    case 'grow':
      return CODE.grow;
    case 'stage':
      return CODE.stage;
    case 'take':
      return CODE.take + a.slot;
    case 'build':
      return CODE.build + KINDS.indexOf(a.kind) * 3 + (a.level - 1);
    case 'upgrade':
      return (
        CODE.upgrade +
        KINDS.indexOf(a.kind) * 3 +
        UPGRADES.findIndex(([f, t]) => f === a.from && t === a.to)
      );
  }
}
export function decode(n: number): Action | null {
  if (!Number.isInteger(n) || n < 0 || n >= CODE.size) return null;
  if (n === CODE.end) return { t: 'end' };
  if (n === CODE.grow) return { t: 'grow' };
  if (n === CODE.stage) return { t: 'stage' };
  if (n < CODE.build) return { t: 'take', slot: n - CODE.take };
  if (n < CODE.upgrade) {
    const v = n - CODE.build;
    return { t: 'build', kind: KINDS[Math.floor(v / 3)]!, level: (v % 3) + 1 };
  }
  const v = n - CODE.upgrade;
  const [from, to] = UPGRADES[v % 3]!;
  return { t: 'upgrade', kind: KINDS[Math.floor(v / 3)]!, from, to };
}

export type Observation = Omit<Ages, 'rng' | 'decks' | 'events'> & {
  seat: number;
  deckSizes: number[];
  eventsLeft: number[];
};
export function observe(g: Ages, seat: number): Observation {
  const { rng: _r, decks, events, ...rest } = g;
  void _r;
  return {
    ...rest,
    seat,
    deckSizes: decks.map((d) => d.length),
    eventsLeft: events.map((e) => e.length),
  };
}

export function outcome(g: Ages): Outcome | null {
  if (g.phase !== 'over') return null;
  const n = g.winners.length;
  return {
    returns: g.ns.map((_, p) => (g.winners.includes(p) ? 1 / n : 0)),
    winners: n > 1 ? [] : g.winners,
    draw: n > 1,
    scores: g.ns.map((x) => x.culture),
    reason: 'ages-done',
  };
}

export const env: GameEnvironment<Ages, number, Observation, Config> = {
  id: 'ages-of-nations',
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  info: {
    kind: 'turn-based',
    minPlayers: 2,
    maxPlayers: 4,
    // Decks and events come from the generator stored in the state.
    stochastic: false,
    hiddenInformation: true,
    zeroSum: false,
  },
  createInitialState: (c, seed) =>
    newAges([2, 3, 4].includes(c?.players ?? 2) ? (c?.players ?? 2) : 2, seed >>> 0),
  reset: (seed) => newAges(2, seed >>> 0),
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
    if (!isValidAges(parsed)) throw new Error('Invalid Ages of Nations state');
    return parsed;
  },
  cloneState: (g) => structuredClone(g),
  actionToString: (n) => JSON.stringify(decode(n)),
};

function wrap(agent: Agent<Ages, Action>): Agent<Ages, number> {
  return {
    id: agent.id,
    label: agent.label,
    selectAction: (e, g, p, ctx) =>
      encode(
        agent.selectAction(e as unknown as GameEnvironment<Ages, Action>, g, p, ctx) as Action,
      ),
  };
}

export const AGENT_PRESETS: AgentPreset<Ages, number>[] = RAW_PRESETS.map((a) =>
  a.id === 'random'
    ? (a as unknown as AgentPreset<Ages, number>)
    : { ...a, create: () => wrap(a.create() as Agent<Ages, Action>) },
);

export const bundle: AiBundle<Ages, number> = {
  env: env as unknown as AiBundle<Ages, number>['env'],
  agents: AGENT_PRESETS,
};
export default bundle;
