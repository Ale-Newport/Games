/**
 * Rise of Cultures computer players. Everything is public except the dice to come, which they
 * never read: before looking ahead they reseed the generator from their own.
 *
 * - Chief: takes one action at a time, whichever leaves its people worth most; a move action is
 *   judged by the best steps it can make with it. A people is worth its points now plus what its
 *   cities, settlers, armies, stores, tokens, moods and advances promise over the rounds left,
 *   less the cities that enemy armies could walk into.
 * - Statesman: ranks its actions the same way, then plays the best three to the end of the next
 *   round twice each as chiefs (fresh dice each time) and takes the one that leaves it furthest
 *   ahead of its strongest rival.
 */
import { RandomAgent } from '../../ai/agents/random-agent';
import type { Agent } from '../../ai/agents/types';
import type { AgentPreset } from '../../ai/protocols/bundle';
import type { GameEnvironment } from '../../ai/protocols/types';
import { Rng } from '../../core/game-engine/random';
import {
  apply,
  armies,
  canFound,
  currentPlayer,
  legalActions,
  score,
  size,
  unlocked,
  type Action,
  type Rise,
} from './engine';
import { ADJ, BUILDINGS, RESOURCES, ROUNDS, distance } from './world';

export type Style = 'chief' | 'statesman';

const unlockedCount = (pl: Rise['ps'][number]) => BUILDINGS.filter((b) => unlocked(pl, b)).length;

export function value(g: Rise, p: number): number {
  const pl = g.ps[p]!;
  if (g.phase === 'over') return score(g, p).total + (g.winners.includes(p) ? 3 : 0);
  const f = (ROUNDS - g.round + 1) / ROUNDS;
  let v = score(g, p).total;
  v += pl.cities.length * 3 * f;
  for (const u of pl.units)
    if (u.kind === 'settler') {
      // A settler is worth more where it can found a city, and on its way there.
      const near = Math.min(...g.ps.flatMap((q) => q.cities.map((c) => distance(c.at, u.at))), 3);
      v += (2 + (canFound(g, u.at) ? 0.9 : Math.min(near, 2) * 0.3)) * f;
    }
  v +=
    Math.min(armies(pl), pl.cities.length + 1) * 0.7 +
    Math.max(0, armies(pl) - pl.cities.length - 1) * 0.15;
  v += RESOURCES.reduce((s, k) => s + Math.min(pl.res[k], 6), 0) * (0.12 + 0.3 * f);
  v += Math.min(pl.mood, 6) * 0.25 + (pl.culture % 3) * 0.3;
  v += (pl.advances.length % 2) * 0.5 + pl.advances.length * 0.2 * f + unlockedCount(pl) * 0.2 * f;
  for (const c of pl.cities) {
    v += (c.mood - 1) * 0.6 + (size(c) - 1) * 0.3 * f;
    // Enemy armies next to a city with no army of ours in it.
    const guarded = pl.units.some((u) => u.kind === 'army' && u.at === c.at);
    const threat = g.ps.some(
      (q, i) => i !== p && q.units.some((u) => u.kind === 'army' && ADJ[c.at]!.includes(u.at)),
    );
    if (threat && !guarded) v -= size(c) * 0.9 + 1;
  }
  return v;
}

const reseed = (g: Rise, rng: Rng): Rise => ({ ...g, rng: new Rng(rng.int(2 ** 31)).state });

/** The value after an action; a move action is played out with its best steps. */
function judge(g: Rise, a: Action, p: number, rng: Rng): number {
  let w = apply(reseed(g, rng), a);
  if (a.t === 'move') {
    for (let k = 0; k < 8 && w.phase === 'move'; k++) w = apply(w, bestStep(w, p, rng));
  }
  return value(w, p);
}

function bestStep(g: Rise, p: number, rng: Rng): Action {
  let best: Action = { t: 'done' };
  let bv = value(g, p) + 0.05;
  for (const a of legalActions(g)) {
    if (a.t !== 'step') continue;
    const v = value(apply(reseed(g, rng), a), p) + rng.float() * 0.01;
    if (v > bv) {
      bv = v;
      best = a;
    }
  }
  return best;
}

function ranked(g: Rise, rng: Rng) {
  const p = currentPlayer(g);
  if (g.phase === 'move') return [{ a: bestStep(g, p, rng), v: 0 }];
  const base = value(g, p);
  return legalActions(g)
    .map((a) => ({
      a,
      v: (a.t === 'pass' ? base : judge(g, a, p, rng)) + rng.float() * 0.01,
    }))
    .sort((x, y) => y.v - x.v);
}

function greedy(g: Rise, rng: Rng): Action {
  return ranked(g, rng)[0]!.a;
}

const CANDIDATES = 3;
const ROLLOUTS = 2;

export function decide(g: Rise, style: Style, rng: Rng): Action {
  const legal = legalActions(g);
  if (legal.length === 1) return legal[0]!;
  if (style === 'chief' || g.phase === 'move') return greedy(g, rng);
  const p = currentPlayer(g);
  const top = ranked(g, rng).slice(0, CANDIDATES);
  const seeds = Array.from({ length: ROLLOUTS }, () => rng.int(2 ** 31));
  let best = top[0]!.a;
  let bv = -Infinity;
  for (const c of top) {
    let v = 0;
    for (const seed of seeds) {
      const r = new Rng(seed);
      let w = apply(reseed(g, r), c.a);
      const until = g.round + 1;
      for (let k = 0; k < 600 && w.phase !== 'over' && w.round <= until; k++)
        w = apply(w, greedy(w, r));
      const rival = Math.max(...w.ps.map((_, q) => (q === p ? -Infinity : value(w, q))));
      v += value(w, p) - rival;
    }
    if (v > bv) {
      bv = v;
      best = c.a;
    }
  }
  return best;
}

class RiseAgent implements Agent<Rise, Action> {
  constructor(
    readonly id: string,
    readonly label: string,
    private style: Style,
  ) {}
  selectAction(_e: GameEnvironment<Rise, Action>, g: Rise, _p: number, ctx: { rng: Rng }) {
    return decide(g, this.style, ctx.rng);
  }
}

export const RAW_PRESETS: AgentPreset<Rise, Action>[] = [
  {
    id: 'random',
    kind: 'random',
    label: { en: 'Random', es: 'Aleatorio' },
    description: { en: 'Any legal move.', es: 'Cualquier jugada legal.' },
    create: () => new RandomAgent(),
  },
  {
    id: 'chief',
    kind: 'heuristic',
    label: { en: 'Chief', es: 'Jefe' },
    description: {
      en: 'Takes one action at a time, whichever leaves its people worth most.',
      es: 'Hace una acción cada vez, la que deja a su pueblo con más valor.',
    },
    create: () => new RiseAgent('chief', 'Chief', 'chief'),
  },
  {
    id: 'statesman',
    kind: 'heuristic',
    label: { en: 'Statesman', es: 'Estadista' },
    description: {
      en: 'Like the chief, then plays its three best actions to the end of the next round before choosing.',
      es: 'Como el jefe, y además juega sus tres mejores acciones hasta el final de la ronda siguiente antes de elegir.',
    },
    create: () => new RiseAgent('statesman', 'Statesman', 'statesman'),
  },
];
