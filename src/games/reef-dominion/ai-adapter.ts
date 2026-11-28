/**
 * The AI environment: one game per episode, 2 factions (Shoal and Court) or 3 (with the
 * Alliance); config `{ players }`, 3 by default. Actions are fixed integers (see `CODE`).
 * Observations show the reefs, the decree and every faction's tracks, and the seat's own hand
 * (and supporters, for the Alliance); of the others only how many cards they hold.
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
  isValidReef,
  legalActions,
  newReef,
  type Action,
  type Reef,
  type Side,
} from './engine';
import { RULES_VERSION, RULESET_ID } from './rules-meta';
import { CARDS_PER_SUIT, DECREE, FACTIONS, REEFS, SHOAL_KINDS, SUITS } from './world';

export interface Config {
  players?: number;
}

const R = REEFS.length;
const N = 26;
const CARDS = CARDS_PER_SUIT * SUITS.length;
const KINDS = [...SHOAL_KINDS, 'roost'] as const;
const block = (() => {
  let k = 0;
  const o = (n: number) => {
    const at = k;
    k += n;
    return at;
  };
  return {
    next: o(1),
    turmoil: o(1),
    move: o(R * R * N),
    battle: o(R * FACTIONS.length),
    build: o(R * KINDS.length),
    recruit: o(R + 1),
    overwork: o(R * CARDS),
    extra: o(CARDS),
    decree: o(CARDS * DECREE.length),
    revolt: o(R),
    spread: o(R),
    mobilize: o(CARDS),
    train: o(CARDS),
    organize: o(R),
    size: k,
  };
})();
export const CODE = block;

export function encode(a: Action): number {
  switch (a.t) {
    case 'next':
      return block.next;
    case 'turmoil':
      return block.turmoil;
    case 'move':
      return block.move + (a.from * R + a.to) * N + a.n;
    case 'battle':
      return block.battle + a.r * FACTIONS.length + FACTIONS.indexOf(a.target);
    case 'build':
      return block.build + a.r * KINDS.length + KINDS.indexOf(a.kind);
    case 'recruit':
      return block.recruit + a.r + 1;
    case 'overwork':
      return block.overwork + a.r * CARDS + a.card;
    case 'extra':
      return block.extra + a.card;
    case 'decree':
      return block.decree + a.card * DECREE.length + DECREE.indexOf(a.col);
    case 'revolt':
      return block.revolt + a.r;
    case 'spread':
      return block.spread + a.r;
    case 'mobilize':
      return block.mobilize + a.card;
    case 'train':
      return block.train + a.card;
    case 'organize':
      return block.organize + a.r;
  }
}

export function decode(n: number): Action | null {
  if (!Number.isInteger(n) || n < 0 || n >= block.size) return null;
  if (n === block.next) return { t: 'next' };
  if (n === block.turmoil) return { t: 'turmoil' };
  const pick = <T>(start: number, end: number, f: (v: number) => T) =>
    n >= start && n < end ? f(n - start) : undefined;
  return (
    pick(block.move, block.battle, (v) => ({
      t: 'move' as const,
      from: Math.floor(v / N / R),
      to: Math.floor(v / N) % R,
      n: v % N,
    })) ??
    pick(block.battle, block.build, (v) => ({
      t: 'battle' as const,
      r: Math.floor(v / FACTIONS.length),
      target: FACTIONS[v % FACTIONS.length]!,
    })) ??
    pick(block.build, block.recruit, (v) => ({
      t: 'build' as const,
      r: Math.floor(v / KINDS.length),
      kind: KINDS[v % KINDS.length]!,
    })) ??
    pick(block.recruit, block.overwork, (v) => ({ t: 'recruit' as const, r: v - 1 })) ??
    pick(block.overwork, block.extra, (v) => ({
      t: 'overwork' as const,
      r: Math.floor(v / CARDS),
      card: v % CARDS,
    })) ??
    pick(block.extra, block.decree, (v) => ({ t: 'extra' as const, card: v })) ??
    pick(block.decree, block.revolt, (v) => ({
      t: 'decree' as const,
      card: Math.floor(v / DECREE.length),
      col: DECREE[v % DECREE.length]!,
    })) ??
    pick(block.revolt, block.spread, (v) => ({ t: 'revolt' as const, r: v })) ??
    pick(block.spread, block.mobilize, (v) => ({ t: 'spread' as const, r: v })) ??
    pick(block.mobilize, block.train, (v) => ({ t: 'mobilize' as const, card: v })) ??
    pick(block.train, block.organize, (v) => ({ t: 'train' as const, card: v })) ??
    pick(block.organize, block.size, (v) => ({ t: 'organize' as const, r: v })) ??
    null
  );
}

export type PublicSide = Omit<Side, 'hand' | 'supporters'> & { cards: number; supporters: number };
export type Observation = Omit<Reef, 'rng' | 'deck' | 'discard' | 'sides'> & {
  seat: number;
  hand: number[];
  supporters: number[];
  sides: PublicSide[];
  deckSize: number;
};
export function observe(g: Reef, seat: number): Observation {
  const { rng: _r, deck, discard: _d, sides, ...rest } = g;
  void _r;
  void _d;
  return {
    ...rest,
    seat,
    hand: sides[seat]?.hand ?? [],
    supporters: sides[seat]?.supporters ?? [],
    sides: sides.map(({ hand, supporters, ...s }) => ({
      ...s,
      cards: hand.length,
      supporters: supporters.length,
    })),
    deckSize: deck.length,
  };
}

export function outcome(g: Reef): Outcome | null {
  if (g.phase !== 'over') return null;
  const n = g.winners.length;
  return {
    returns: g.sides.map((_, p) => (g.winners.includes(p) ? 1 / n : 0)),
    winners: n > 1 ? [] : g.winners,
    draw: n > 1,
    scores: g.sides.map((s) => s.vp),
    reason: 'dominion',
  };
}

export const env: GameEnvironment<Reef, number, Observation, Config> = {
  id: 'reef-dominion',
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  info: {
    kind: 'turn-based',
    minPlayers: 2,
    maxPlayers: 3,
    // Deck and dice come from the generator stored in the state.
    stochastic: false,
    hiddenInformation: true,
    zeroSum: false,
  },
  createInitialState: (c, seed) => newReef(c?.players === 2 ? 2 : 3, seed >>> 0),
  reset: (seed) => newReef(3, seed >>> 0),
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
    if (!isValidReef(parsed)) throw new Error('Invalid Reef Dominion state');
    return parsed;
  },
  cloneState: (g) => structuredClone(g),
  actionToString: (n) => JSON.stringify(decode(n)),
};

function wrap(agent: Agent<Reef, Action>): Agent<Reef, number> {
  return {
    id: agent.id,
    label: agent.label,
    selectAction: (e, g, p, ctx) =>
      encode(
        agent.selectAction(e as unknown as GameEnvironment<Reef, Action>, g, p, ctx) as Action,
      ),
  };
}

export const AGENT_PRESETS: AgentPreset<Reef, number>[] = RAW_PRESETS.map((a) =>
  a.id === 'random'
    ? (a as unknown as AgentPreset<Reef, number>)
    : { ...a, create: () => wrap(a.create() as Agent<Reef, Action>) },
);

export const bundle: AiBundle<Reef, number> = {
  env: env as unknown as AiBundle<Reef, number>['env'],
  agents: AGENT_PRESETS,
};
export default bundle;
