/**
 * Ages of Nations computer players. Everything is public except the order of the decks and of the
 * events still to come, which they never read.
 *
 * - Chieftain: takes one action at a time — the one after which its nation is worth most — and
 *   ends its turn when nothing beats ending it. A nation is worth its culture plus what it will
 *   still make over the rounds left (culture after unrest, science, ore, food after eating),
 *   its stocks, its workers, the levels it knows, wonder stages done and how its strength
 *   compares with its rivals' (events punish the weakest).
 * - Sovereign: the same, but for each of its three most promising first actions it plays the
 *   rest of its turn and the next two rounds as chieftains — the decks and events reshuffled,
 *   since it cannot know them — and takes the one that leaves it furthest ahead.
 */
import { RandomAgent } from '../../ai/agents/random-agent';
import type { Agent } from '../../ai/agents/types';
import type { AgentPreset } from '../../ai/protocols/bundle';
import type { GameEnvironment } from '../../ai/protocols/types';
import type { Rng } from '../../core/game-engine/random';
import {
  apply,
  currentPlayer,
  eats,
  legalActions,
  needHappy,
  output,
  stat,
  totalWorkers,
  type Action,
  type Ages,
} from './engine';
import { KINDS, MAX_ROUNDS } from './world';

export type Style = 'chieftain' | 'sovereign';

/** Rounds left, this one included. */
export const roundsLeft = (g: Ages) => MAX_ROUNDS - g.round + 1;

export function value(g: Ages, p: number): number {
  const n = g.ns[p]!;
  if (g.phase === 'over') return n.culture + (g.winners.includes(p) ? 20 : 0);
  const L = roundsLeft(g);
  const y = output(n);
  const unrest = Math.max(0, needHappy(n) - (y.happiness ?? 0));
  const foodRate = (y.food ?? 0) - eats(n);
  let v = n.culture;
  v += ((y.culture ?? 0) - unrest) * L * 0.9;
  v += (y.science ?? 0) * L * 0.35 + n.science * 0.35;
  v += (y.ore ?? 0) * L * 0.35 + n.ore * 0.3;
  v += Math.min(foodRate, 2) * L * 0.4 + n.food * 0.2;
  if (foodRate < 0 && n.food + foodRate * 2 < 0) v -= 3 * -foodRate;
  v += n.idle * 1.2 + totalWorkers(n) * 0.9;
  v += KINDS.reduce((s, k) => s + (n.known[k] - 1) * 2.5, 0);
  if (n.building) v += n.building.done * 2.5 + 1;
  v += n.wonders.length * 2;
  const others = g.ns.filter((_, q) => q !== p).map((m) => stat(m, 'strength'));
  const gap = stat(n, 'strength') - Math.max(...others);
  v += Math.max(-4, Math.min(4, gap)) * Math.min(L, 4) * 0.5;
  return v;
}

function greedy(g: Ages, rng: Rng): Action {
  const legal = legalActions(g);
  if (legal.length === 1) return legal[0]!;
  const p = currentPlayer(g);
  let best: Action = { t: 'end' };
  let bv = value(g, p) + 0.05;
  for (const a of legal) {
    if (a.t === 'end') continue;
    const v = value(apply(g, a), p) + rng.float() * 0.01;
    if (v > bv) {
      bv = v;
      best = a;
    }
  }
  return best;
}

function determinize(g: Ages, rng: Rng): Ages {
  const w = structuredClone(g);
  w.decks = w.decks.map((d) => rng.shuffle(d));
  w.events = w.events.map((e) => rng.shuffle(e));
  return w;
}

const LOOKAHEAD_ROUNDS = 2;
const CANDIDATES = 3;

function rollout(w: Ages, p: number, rng: Rng) {
  let g = w;
  const until = g.round + LOOKAHEAD_ROUNDS;
  for (let k = 0; k < 3000 && g.phase !== 'over' && g.round < until; k++)
    g = apply(g, greedy(g, rng));
  const best = Math.max(...g.ns.map((_, q) => (q === p ? -Infinity : value(g, q))));
  return value(g, p) - best;
}

export function decide(g: Ages, style: Style, rng: Rng): Action {
  const legal = legalActions(g);
  if (legal.length === 1) return legal[0]!;
  if (style === 'chieftain') return greedy(g, rng);
  const p = currentPlayer(g);
  const ranked = legal
    .map((a) => ({ a, v: a.t === 'end' ? value(g, p) + 0.05 : value(apply(g, a), p) }))
    .sort((x, y) => y.v - x.v)
    .slice(0, CANDIDATES);
  let best = ranked[0]!.a;
  let bv = -Infinity;
  for (const c of ranked) {
    const v = rollout(apply(determinize(g, rng), c.a), p, rng);
    if (v > bv) {
      bv = v;
      best = c.a;
    }
  }
  return best;
}

class AgesAgent implements Agent<Ages, Action> {
  constructor(
    readonly id: string,
    readonly label: string,
    private style: Style,
  ) {}
  selectAction(_e: GameEnvironment<Ages, Action>, g: Ages, _p: number, ctx: { rng: Rng }) {
    return decide(g, this.style, ctx.rng);
  }
}

export const RAW_PRESETS: AgentPreset<Ages, Action>[] = [
  {
    id: 'random',
    kind: 'random',
    label: { en: 'Random', es: 'Aleatorio' },
    description: { en: 'Any legal move.', es: 'Cualquier jugada legal.' },
    create: () => new RandomAgent(),
  },
  {
    id: 'chieftain',
    kind: 'heuristic',
    label: { en: 'Chieftain', es: 'Caudillo' },
    description: {
      en: 'Takes one action at a time, whichever leaves its nation worth most over the rounds left.',
      es: 'Hace una acción cada vez, la que deja su nación con más valor para las rondas que quedan.',
    },
    create: () => new AgesAgent('chieftain', 'Chieftain', 'chieftain'),
  },
  {
    id: 'sovereign',
    kind: 'heuristic',
    label: { en: 'Sovereign', es: 'Soberano' },
    description: {
      en: 'Like the chieftain, then plays its three best actions two rounds ahead before choosing.',
      es: 'Como el caudillo, y además juega sus tres mejores acciones dos rondas por delante antes de elegir.',
    },
    create: () => new AgesAgent('sovereign', 'Sovereign', 'sovereign'),
  },
];
