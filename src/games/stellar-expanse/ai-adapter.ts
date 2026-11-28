/**
 * The AI environment: one game per episode, 2–4 empires (config `{ players }`, 2 by default).
 * Actions are fixed integers (see `CODE`): explore and influence by sector, research by
 * technology, upgrade by class, slot and part, build by class and sector, move by class, from and
 * to, and pass. Everything on the table is public; the observation leaves out the order of the
 * face-down tiles (only how many remain) and the generator that rolls the dice.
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
  isValidStellar,
  legalActions,
  newStellar,
  score,
  type Action,
  type Stellar,
} from './engine';
import { RULES_VERSION, RULESET_ID } from './rules-meta';
import { CLASSES, PARTS, POS, TECHS } from './world';

export interface Config {
  players?: number;
}

const S = POS.length;
const C = CLASSES.length;
const SLOTS = 8;
export const CODE = (() => {
  let k = 0;
  const o = (n: number) => {
    const at = k;
    k += n;
    return at;
  };
  return {
    pass: o(1),
    explore: o(S),
    influence: o(S),
    research: o(TECHS.length),
    upgrade: o(C * SLOTS * PARTS.length),
    build: o(C * S),
    move: o(C * S * S),
    size: k,
  };
})();

export function encode(a: Action): number {
  switch (a.t) {
    case 'pass':
      return CODE.pass;
    case 'explore':
      return CODE.explore + a.to;
    case 'influence':
      return CODE.influence + a.to;
    case 'research':
      return CODE.research + TECHS.findIndex((t) => t.id === a.tech);
    case 'upgrade':
      return (
        CODE.upgrade +
        (CLASSES.indexOf(a.cls) * SLOTS + a.slot) * PARTS.length +
        PARTS.indexOf(a.part)
      );
    case 'build':
      return CODE.build + CLASSES.indexOf(a.cls) * S + a.at;
    case 'move':
      return CODE.move + (CLASSES.indexOf(a.cls) * S + a.from) * S + a.to;
  }
}

export function decode(n: number): Action | null {
  if (!Number.isInteger(n) || n < 0 || n >= CODE.size) return null;
  if (n === CODE.pass) return { t: 'pass' };
  if (n < CODE.influence) return { t: 'explore', to: n - CODE.explore };
  if (n < CODE.research) return { t: 'influence', to: n - CODE.influence };
  if (n < CODE.upgrade) return { t: 'research', tech: TECHS[n - CODE.research]!.id };
  if (n < CODE.build) {
    const v = n - CODE.upgrade;
    const part = PARTS[v % PARTS.length]!;
    const rest = Math.floor(v / PARTS.length);
    return { t: 'upgrade', cls: CLASSES[Math.floor(rest / SLOTS)]!, slot: rest % SLOTS, part };
  }
  if (n < CODE.move) {
    const v = n - CODE.build;
    return { t: 'build', cls: CLASSES[Math.floor(v / S)]!, at: v % S };
  }
  const v = n - CODE.move;
  return {
    t: 'move',
    cls: CLASSES[Math.floor(v / S / S)]!,
    from: Math.floor(v / S) % S,
    to: v % S,
  };
}

export type Observation = Omit<Stellar, 'rng' | 'tiles'> & { seat: number; tilesLeft: number };
export function observe(g: Stellar, seat: number): Observation {
  const { rng: _r, tiles, ...rest } = g;
  void _r;
  return { ...rest, seat, tilesLeft: tiles.length };
}

export function outcome(g: Stellar): Outcome | null {
  if (g.phase !== 'over') return null;
  const n = g.winners.length;
  return {
    returns: g.es.map((_, p) => (g.winners.includes(p) ? 1 / n : 0)),
    winners: n > 1 ? [] : g.winners,
    draw: n > 1,
    scores: g.es.map((_, p) => score(g, p).total),
    reason: 'rounds-done',
  };
}

export const env: GameEnvironment<Stellar, number, Observation, Config> = {
  id: 'stellar-expanse',
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  info: {
    kind: 'turn-based',
    minPlayers: 2,
    maxPlayers: 4,
    // Tiles and dice come from the generator stored in the state.
    stochastic: false,
    hiddenInformation: true,
    zeroSum: false,
  },
  createInitialState: (c, seed) =>
    newStellar([2, 3, 4].includes(c?.players ?? 2) ? (c?.players ?? 2) : 2, seed >>> 0),
  reset: (seed) => newStellar(2, seed >>> 0),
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
    if (!isValidStellar(parsed)) throw new Error('Invalid Stellar Expanse state');
    return parsed;
  },
  cloneState: (g) => structuredClone(g),
  actionToString: (n) => JSON.stringify(decode(n)),
};

function wrap(agent: Agent<Stellar, Action>): Agent<Stellar, number> {
  return {
    id: agent.id,
    label: agent.label,
    selectAction: (e, g, p, ctx) =>
      encode(
        agent.selectAction(e as unknown as GameEnvironment<Stellar, Action>, g, p, ctx) as Action,
      ),
  };
}

export const AGENT_PRESETS: AgentPreset<Stellar, number>[] = RAW_PRESETS.map((a) =>
  a.id === 'random'
    ? (a as unknown as AgentPreset<Stellar, number>)
    : { ...a, create: () => wrap(a.create() as Agent<Stellar, Action>) },
);

export const bundle: AiBundle<Stellar, number> = {
  env: env as unknown as AiBundle<Stellar, number>['env'],
  agents: AGENT_PRESETS,
};
export default bundle;
