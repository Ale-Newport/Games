/**
 * The AI environment: one game per episode, 2–4 peoples (config `{ players }`, 2 by default).
 * Actions are fixed integers (see `CODE`): advances by number, and everything that happens at a
 * space by the space's number (steps by their direction). Everything on the table is public; the
 * observation leaves out only the generator that rolls the dice.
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
  FOCI,
  isLegal,
  isValidRise,
  legalActions,
  newRise,
  scoreAll,
  type Action,
  type Rise,
  type UnitKind,
} from './engine';
import { RULES_VERSION, RULESET_ID } from './rules-meta';
import { ADJ, ADVANCES, BUILDINGS, POS, WONDERS } from './world';

export interface Config {
  players?: number;
}

const S = POS.length;
const KINDS: UnitKind[] = ['army', 'settler'];
const DIR_OF = (from: number, to: number) => {
  const [q1, r1] = POS[from]!;
  const [q2, r2] = POS[to]!;
  return DIRS.findIndex(([dq, dr]) => q1 + dq === q2 && r1 + dr === r2);
};
const DIRS: [number, number][] = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];
const off = (() => {
  let k = 0;
  const o = (n: number) => {
    const at = k;
    k += n;
    return at;
  };
  return {
    pass: o(1),
    move: o(1),
    done: o(1),
    advance: o(ADVANCES.length),
    found: o(S),
    collect: o(S * FOCI.length),
    build: o(S * BUILDINGS.length),
    wonder: o(S * WONDERS.length),
    recruit: o(S * KINDS.length),
    celebrate: o(S),
    step: o(S * DIRS.length * KINDS.length),
    size: k,
  };
})();
export const CODE = off;

export function encode(a: Action): number {
  switch (a.t) {
    case 'pass':
      return off.pass;
    case 'move':
      return off.move;
    case 'done':
      return off.done;
    case 'advance':
      return off.advance + ADVANCES.findIndex((x) => x.id === a.id);
    case 'found':
      return off.found + a.at;
    case 'collect':
      return off.collect + a.at * FOCI.length + FOCI.indexOf(a.focus);
    case 'build':
      return off.build + a.at * BUILDINGS.length + BUILDINGS.indexOf(a.b);
    case 'wonder':
      return off.wonder + a.at * WONDERS.length + WONDERS.findIndex((w) => w.id === a.w);
    case 'recruit':
      return off.recruit + a.at * KINDS.length + KINDS.indexOf(a.kind);
    case 'celebrate':
      return off.celebrate + a.at;
    case 'step':
      return (
        off.step +
        (a.from * DIRS.length + DIR_OF(a.from, a.to)) * KINDS.length +
        KINDS.indexOf(a.kind)
      );
  }
}

export function decode(n: number): Action | null {
  if (!Number.isInteger(n) || n < 0 || n >= off.size) return null;
  if (n === off.pass) return { t: 'pass' };
  if (n === off.move) return { t: 'move' };
  if (n === off.done) return { t: 'done' };
  if (n < off.found) return { t: 'advance', id: ADVANCES[n - off.advance]!.id };
  if (n < off.collect) return { t: 'found', at: n - off.found };
  if (n < off.build) {
    const v = n - off.collect;
    return { t: 'collect', at: Math.floor(v / FOCI.length), focus: FOCI[v % FOCI.length]! };
  }
  if (n < off.wonder) {
    const v = n - off.build;
    return {
      t: 'build',
      at: Math.floor(v / BUILDINGS.length),
      b: BUILDINGS[v % BUILDINGS.length]!,
    };
  }
  if (n < off.recruit) {
    const v = n - off.wonder;
    return { t: 'wonder', at: Math.floor(v / WONDERS.length), w: WONDERS[v % WONDERS.length]!.id };
  }
  if (n < off.celebrate) {
    const v = n - off.recruit;
    return { t: 'recruit', at: Math.floor(v / KINDS.length), kind: KINDS[v % KINDS.length]! };
  }
  if (n < off.step) return { t: 'celebrate', at: n - off.celebrate };
  const v = n - off.step;
  const kind = KINDS[v % KINDS.length]!;
  const from = Math.floor(v / KINDS.length / DIRS.length);
  const [dq, dr] = DIRS[Math.floor(v / KINDS.length) % DIRS.length]!;
  const [q, r] = POS[from]!;
  const to = ADJ[from]!.find((s) => POS[s]![0] === q + dq && POS[s]![1] === r + dr);
  // A direction off the edge of the land is a code no state accepts.
  return { t: 'step', from, to: to ?? -1, kind };
}

export type Observation = Omit<Rise, 'rng'> & { seat: number };
export function observe(g: Rise, seat: number): Observation {
  const { rng: _r, ...rest } = g;
  void _r;
  return { ...rest, seat };
}

export function outcome(g: Rise): Outcome | null {
  if (g.phase !== 'over') return null;
  const n = g.winners.length;
  return {
    returns: g.ps.map((_, p) => (g.winners.includes(p) ? 1 / n : 0)),
    winners: n > 1 ? [] : g.winners,
    draw: n > 1,
    scores: scoreAll(g).map((s) => s.total),
    reason: 'rounds-done',
  };
}

export const env: GameEnvironment<Rise, number, Observation, Config> = {
  id: 'rise-of-cultures',
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  info: {
    kind: 'turn-based',
    minPlayers: 2,
    maxPlayers: 4,
    // Battle dice come from the generator stored in the state.
    stochastic: false,
    hiddenInformation: false,
    zeroSum: false,
  },
  createInitialState: (c, seed) =>
    newRise([2, 3, 4].includes(c?.players ?? 2) ? (c?.players ?? 2) : 2, seed >>> 0),
  reset: (seed) => newRise(2, seed >>> 0),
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
    if (!isValidRise(parsed)) throw new Error('Invalid Rise of Cultures state');
    return parsed;
  },
  cloneState: (g) => structuredClone(g),
  actionToString: (n) => JSON.stringify(decode(n)),
};

function wrap(agent: Agent<Rise, Action>): Agent<Rise, number> {
  return {
    id: agent.id,
    label: agent.label,
    selectAction: (e, g, p, ctx) =>
      encode(
        agent.selectAction(e as unknown as GameEnvironment<Rise, Action>, g, p, ctx) as Action,
      ),
  };
}

export const AGENT_PRESETS: AgentPreset<Rise, number>[] = RAW_PRESETS.map((a) =>
  a.id === 'random'
    ? (a as unknown as AgentPreset<Rise, number>)
    : { ...a, create: () => wrap(a.create() as Agent<Rise, Action>) },
);

export const bundle: AiBundle<Rise, number> = {
  env: env as unknown as AiBundle<Rise, number>['env'],
  agents: AGENT_PRESETS,
};
export default bundle;
