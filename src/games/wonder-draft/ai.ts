/**
 * Wonder Draft computer players. They read their own hand and everything built, never the other
 * hands, the hidden choices or the order of the cards still to come.
 *
 * - Apprentice: for each card in its hand it tries building it, building a wonder stage with it
 *   and selling it, and keeps whichever leaves its city worth most. A city is worth its score now
 *   plus what its production, coins and strength promise over the picks left.
 * - Master: ranks its choices the same way, then for each of the best four plays the rest of the
 *   game out twice as apprentices — the other hands and the decks to come dealt at random from
 *   the cards it cannot see — and takes the choice that leaves it furthest ahead of its
 *   strongest rival.
 */
import { RandomAgent } from '../../ai/agents/random-agent';
import type { Agent } from '../../ai/agents/types';
import type { AgentPreset } from '../../ai/protocols/bundle';
import type { GameEnvironment } from '../../ai/protocols/types';
import { Rng } from '../../core/game-engine/random';
import {
  ageDeck,
  apply,
  card,
  currentPlayer,
  effects,
  left,
  legalActions,
  pricing,
  production,
  right,
  score,
  shields,
  type Action,
  type Draft,
} from './engine';
import { BOARDS, PICKS, RESOURCES, SELL_COINS, VICTORY, isRaw, type Res } from './world';

export type Style = 'apprentice' | 'master';
const SCIENCE_PROMISE = 3;

/** Picks still to be revealed in the game, this one included. */
export const picksLeft = (g: Draft) => (3 - g.age) * PICKS + (PICKS - g.pick + 1);

export function value(g: Draft, p: number): number {
  if (g.phase === 'over') {
    const s = g.scores![p]!.total;
    return s + (g.winners.includes(p) ? 3 : 0);
  }
  const left_ = picksLeft(g);
  const f = left_ / (3 * PICKS);
  let v = score(g, p).total;
  // Production: a unit of each resource it can make, up to what costs ask for.
  const have = new Map<Res, number>();
  for (const s of production(g, p, false))
    for (const r of s.res) have.set(r, (have.get(r) ?? 0) + s.qty / s.res.length);
  for (const r of RESOURCES) {
    const cap = isRaw(r) ? 3 : 1;
    v += Math.min(have.get(r) ?? 0, cap) * (isRaw(r) ? 1.1 : 1.6) * f * 2;
  }
  // Coins still to spend (their points are in the score already).
  v += Math.min(g.cities[p]!.coins, 10) * 0.3 * f;
  // Strength against the neighbours in the wars still to come.
  const mine = shields(g, p);
  for (const q of [left(g, p), right(g, p)]) {
    const d = mine - shields(g, q);
    const stake = VICTORY[g.age - 1]!;
    v += (d > 0 ? stake : d < 0 ? -1 : 0) * 0.8 + Math.max(-3, Math.min(3, d)) * 0.4 * f;
  }
  // Science grows with the square of each symbol: symbols held now promise more later.
  const syms = effects(g, p).reduce((n, e) => n + (e.science || e.anySymbol ? 1 : 0), 0);
  v += syms * SCIENCE_PROMISE * f;
  // Wonder stages still open are worth something while there are picks to build them.
  const c = g.cities[p]!;
  v += (BOARDS[c.board]!.stages.length - c.stages) * 0.8 * f;
  return v;
}

/** The city after its own choice only (what the others choose is unknown). */
function preview(g: Draft, p: number, a: Action): Draft {
  const w = structuredClone(g);
  const c = w.cities[p]!;
  const i = g.hands[p]![a.hand]!;
  const pr = pricing(g, p, a)!;
  c.coins -= pr.paid.left + pr.paid.right;
  if (a.mode === 'sell') c.coins += SELL_COINS;
  else if (a.mode === 'stage') {
    c.coins += BOARDS[c.board]!.stages[c.stages]!.effect.coins ?? 0;
    c.stages++;
  } else {
    if (!pr.free) c.coins -= card(i).cost.coins ?? 0;
    c.cards.push(i);
    c.coins += card(i).effect.coins ?? 0;
  }
  w.hands[p] = g.hands[p]!.filter((_, k) => k !== a.hand);
  return w;
}

function ranked(g: Draft, rng: Rng) {
  const p = currentPlayer(g);
  return legalActions(g)
    .map((a) => ({ a, v: value(preview(g, p, a), p) + rng.float() * 0.01 }))
    .sort((x, y) => y.v - x.v);
}

function greedy(g: Draft, rng: Rng): Action {
  return ranked(g, rng)[0]!.a;
}

/** Deals the cards this seat cannot see at random: the other hands and the decks to come. */
function determinize(g: Draft, p: number, rng: Rng): Draft {
  const w = structuredClone(g);
  const others = w.hands.map((_, q) => q).filter((q) => q !== p);
  const pool = rng.shuffle(others.flatMap((q) => w.hands[q]!));
  let k = 0;
  for (const q of others) {
    const size = w.hands[q]!.length;
    w.hands[q] = pool.slice(k, k + size);
    k += size;
    w.pending[q] = null;
  }
  w.decks = [ageDeck(2, w.players, rng), ageDeck(3, w.players, rng)];
  return w;
}

const CANDIDATES = 4;
const ROLLOUTS = 2;

function margin(g: Draft, p: number) {
  const best = Math.max(...g.cities.map((_, q) => (q === p ? -Infinity : value(g, q))));
  return value(g, p) - best;
}

export function decide(g: Draft, style: Style, rng: Rng): Action {
  const legal = legalActions(g);
  if (legal.length === 1) return legal[0]!;
  if (style === 'apprentice') return greedy(g, rng);
  const p = currentPlayer(g);
  const top = ranked(g, rng).slice(0, CANDIDATES);
  // Every candidate is tried against the same samples, so they differ only by the choice.
  const seeds = Array.from({ length: ROLLOUTS }, () => rng.int(2 ** 31));
  let best = top[0]!.a;
  let bv = -Infinity;
  for (const c of top) {
    let v = 0;
    for (const seed of seeds) {
      const r = new Rng(seed);
      // Seats before this one have chosen already (hidden); they choose again in the sample.
      let w = determinize(g, p, r);
      w.pending = w.pending.map(() => null);
      while (currentPlayer(w) !== p) w = apply(w, greedy(w, r));
      w = apply(w, c.a);
      for (let s = 0; s < 400 && w.phase !== 'over'; s++) w = apply(w, greedy(w, r));
      v += margin(w, p);
    }
    if (v > bv) {
      bv = v;
      best = c.a;
    }
  }
  return best;
}

class DraftAgent implements Agent<Draft, Action> {
  constructor(
    readonly id: string,
    readonly label: string,
    private style: Style,
  ) {}
  selectAction(_e: GameEnvironment<Draft, Action>, g: Draft, _p: number, ctx: { rng: Rng }) {
    return decide(g, this.style, ctx.rng);
  }
}

export const RAW_PRESETS: AgentPreset<Draft, Action>[] = [
  {
    id: 'random',
    kind: 'random',
    label: { en: 'Random', es: 'Aleatorio' },
    description: { en: 'Any legal move.', es: 'Cualquier jugada legal.' },
    create: () => new RandomAgent(),
  },
  {
    id: 'apprentice',
    kind: 'heuristic',
    label: { en: 'Apprentice', es: 'Aprendiz' },
    description: {
      en: 'Builds, stages or sells whichever card leaves its city worth most.',
      es: 'Construye, levanta una fase o vende la carta que deja su ciudad con más valor.',
    },
    create: () => new DraftAgent('apprentice', 'Apprentice', 'apprentice'),
  },
  {
    id: 'master',
    kind: 'heuristic',
    label: { en: 'Master', es: 'Maestro' },
    description: {
      en: 'Like the apprentice, then plays its four best choices to the end of the game with the unseen cards dealt at random.',
      es: 'Como el aprendiz, y además juega sus cuatro mejores opciones hasta el final con las cartas que no ve repartidas al azar.',
    },
    create: () => new DraftAgent('master', 'Master', 'master'),
  },
];
