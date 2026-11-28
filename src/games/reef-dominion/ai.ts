/**
 * Reef Dominion computer players. They read their own hand (and, for the Alliance, its
 * supporters) and everything on the reefs, never the other hands, the Alliance's supporters, the
 * deck order or the dice to come — before looking ahead they deal those again at random.
 *
 * - Captain: tries every legal action and keeps the one that leaves its faction worth most. A
 *   faction is worth its points plus what its position promises: kelp and building room for the
 *   Shoal; roosts (scored every evening) and a decree it can carry out for the Court; sympathy,
 *   supporters, officers and bases for the Alliance; warriors and reefs ruled for everyone, less
 *   buildings left where enemies outnumber them. Decree cards go where a reef of their suit can
 *   take them now.
 * - Admiral: ranks its actions the same way, then plays its three best to the end of the round
 *   twice each as captains and takes the one that leaves it furthest ahead of its strongest rival.
 */
import { RandomAgent } from '../../ai/agents/random-agent';
import type { Agent } from '../../ai/agents/types';
import type { AgentPreset } from '../../ai/protocols/bundle';
import type { GameEnvironment } from '../../ai/protocols/types';
import { Rng } from '../../core/game-engine/random';
import {
  apply,
  bases,
  currentPlayer,
  freeSlots,
  legalActions,
  presence,
  roosts,
  ruler,
  suitOf,
  type Action,
  type Reef,
} from './engine';
import {
  ADJ,
  DECREE,
  MAX_ROUNDS,
  REEFS,
  ROOST_POINTS,
  SHOAL_KINDS,
  SHOAL_POINTS,
  type Column,
} from './world';

export type Style = 'captain' | 'admiral';

/** Whether a decree card of a suit could be carried out in a column right now. */
function doable(g: Reef, card: number, col: Column): boolean {
  const suit = card < 0 ? null : suitOf(card);
  return REEFS.some((reef, r) => {
    if (suit && reef.suit !== suit) return false;
    const spot = g.spots[r]!;
    switch (col) {
      case 'recruit':
        return spot.buildings.some((b) => b.kind === 'roost');
      case 'move':
        return spot.warriors.court > 0 && ADJ[r]!.length > 0;
      case 'battle':
        return (
          spot.warriors.court > 0 &&
          g.sides.some((s) => s.faction !== 'court' && presence(g, r, s.faction) > 0)
        );
      case 'build':
        return (
          ruler(g, r) === 'court' &&
          freeSlots(g, r) > 0 &&
          !spot.buildings.some((b) => b.kind === 'roost')
        );
    }
  });
}

export function value(g: Reef, p: number): number {
  const side = g.sides[p]!;
  const f = side.faction;
  if (g.phase === 'over') return side.vp + (g.winners.includes(p) ? 12 : 0);
  const left = Math.max(1, MAX_ROUNDS - g.round + 1);
  let v = side.vp;
  v += side.hand.length * 0.25;
  let ruled = 0;
  REEFS.forEach((_, r) => {
    const spot = g.spots[r]!;
    v += spot.warriors[f] * 0.18;
    if (ruler(g, r) === f) ruled++;
    // Buildings where enemies outnumber us are at risk.
    const mine = spot.buildings.filter((b) => b.f === f).length;
    if (mine) {
      const enemy = Math.max(
        0,
        ...g.sides.filter((s) => s.faction !== f).map((s) => spot.warriors[s.faction]),
      );
      if (enemy > spot.warriors[f]) v -= mine * 0.8;
    }
  });
  v += ruled * 0.35;
  if (f === 'shoal') {
    v += Math.min(side.kelp, 5) * 0.5;
    for (const k of SHOAL_KINDS) v += (SHOAL_POINTS[k][side.built[k]] ?? 0) * 0.25;
    v += REEFS.reduce((n, _, r) => n + (ruler(g, r) === 'shoal' ? freeSlots(g, r) : 0), 0) * 0.2;
  } else if (f === 'court') {
    v += (ROOST_POINTS[roosts(g)] ?? 0) * Math.min(left, 3) * 0.7;
    const cards = DECREE.flatMap((c) => side.decree[c].map((card) => ({ c, card })));
    for (const { c, card } of cards) v += doable(g, card, c) ? 0.4 : -1.2;
  } else {
    v += side.tokens * 1.3 + side.supporters.length * 0.35 + side.officers * 0.9;
    v += bases(g).length * 1.5;
  }
  return v;
}

/** The rest of the world dealt again: other hands, the Alliance's supporters, deck, dice. */
function determinize(g: Reef, p: number, rng: Rng): Reef {
  const w = structuredClone(g);
  const hidden: number[] = [...w.deck];
  const sizes = w.sides.map((s, q) =>
    q === p ? null : { hand: s.hand.length, sup: s.supporters.length },
  );
  w.sides.forEach((s, q) => {
    if (q === p) return;
    hidden.push(...s.hand, ...s.supporters);
  });
  const pool = rng.shuffle(hidden);
  w.sides.forEach((s, q) => {
    const sz = sizes[q];
    if (!sz) return;
    s.hand = pool.splice(0, sz.hand);
    s.supporters = pool.splice(0, sz.sup);
  });
  w.deck = pool;
  w.rng = new Rng(rng.int(2 ** 31)).state;
  return w;
}

function judge(g: Reef, a: Action, p: number, rng: Rng): number {
  if (a.t === 'decree') {
    // Placing a decree card: worth it where it can be carried out now.
    return value(g, p) + (doable(g, a.card, a.col) ? 0.8 + (a.col === 'build' ? 0.6 : 0) : -3);
  }
  const samples = a.t === 'battle' ? 3 : 1;
  let v = 0;
  for (let k = 0; k < samples; k++)
    v += value(apply({ ...g, rng: new Rng(rng.int(2 ** 31)).state }, a), p);
  return v / samples;
}

function ranked(g: Reef, rng: Rng) {
  const p = currentPlayer(g);
  return legalActions(g)
    .map((a) => ({ a, v: judge(g, a, p, rng) + rng.float() * 0.01 }))
    .sort((x, y) => y.v - x.v);
}

function greedy(g: Reef, rng: Rng): Action {
  return ranked(g, rng)[0]!.a;
}

const CANDIDATES = 3;
const ROLLOUTS = 2;

export function decide(g: Reef, style: Style, rng: Rng): Action {
  const legal = legalActions(g);
  if (legal.length === 1) return legal[0]!;
  if (style === 'captain') return greedy(g, rng);
  const p = currentPlayer(g);
  const top = ranked(g, rng).slice(0, CANDIDATES);
  const seeds = Array.from({ length: ROLLOUTS }, () => rng.int(2 ** 31));
  let best = top[0]!.a;
  let bv = -Infinity;
  for (const c of top) {
    let v = 0;
    for (const seed of seeds) {
      const r = new Rng(seed);
      let w = apply(determinize(g, p, r), c.a);
      const round = g.round;
      for (let k = 0; k < 400 && w.phase !== 'over' && w.round === round; k++)
        w = apply(w, greedy(w, r));
      const rival = Math.max(...w.sides.map((_, q) => (q === p ? -Infinity : value(w, q))));
      v += value(w, p) - rival;
    }
    if (v > bv) {
      bv = v;
      best = c.a;
    }
  }
  return best;
}

class ReefAgent implements Agent<Reef, Action> {
  constructor(
    readonly id: string,
    readonly label: string,
    private style: Style,
  ) {}
  selectAction(_e: GameEnvironment<Reef, Action>, g: Reef, _p: number, ctx: { rng: Rng }) {
    return decide(g, this.style, ctx.rng);
  }
}

export const RAW_PRESETS: AgentPreset<Reef, Action>[] = [
  {
    id: 'random',
    kind: 'random',
    label: { en: 'Random', es: 'Aleatorio' },
    description: { en: 'Any legal move.', es: 'Cualquier jugada legal.' },
    create: () => new RandomAgent(),
  },
  {
    id: 'captain',
    kind: 'heuristic',
    label: { en: 'Captain', es: 'Capitán' },
    description: {
      en: 'Tries every action and keeps the one that leaves its faction worth most.',
      es: 'Prueba cada acción y se queda con la que deja a su facción con más valor.',
    },
    create: () => new ReefAgent('captain', 'Captain', 'captain'),
  },
  {
    id: 'admiral',
    kind: 'heuristic',
    label: { en: 'Admiral', es: 'Almirante' },
    description: {
      en: 'Like the captain, then plays its three best actions to the end of the round before choosing.',
      es: 'Como el capitán, y además juega sus tres mejores acciones hasta el final de la ronda antes de elegir.',
    },
    create: () => new ReefAgent('admiral', 'Admiral', 'admiral'),
  },
];
