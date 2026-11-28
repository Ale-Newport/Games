/**
 * Trade League computer players. They see the board, every player's goods, cards and discards
 * (all public) but never the order of the market deck.
 *
 * - Clerk: plays each card in its hand out step by step, taking the best-looking choice at every
 *   step, and keeps the card that leaves it worth most: its score now by its cards' patrons, plus
 *   goods and coins at part of their price and the houses it could build next.
 * - Magnate: the same ranking, then plays its best three cards on, twice each, for four more
 *   rounds of card plays — every player as a clerk, the market deck reshuffled since it cannot
 *   know it — and takes the one that leaves it furthest ahead of its strongest rival (by the final
 *   count if the game ends).
 */
import { RandomAgent } from '../../ai/agents/random-agent';
import type { Agent } from '../../ai/agents/types';
import type { AgentPreset } from '../../ai/protocols/bundle';
import type { GameEnvironment } from '../../ai/protocols/types';
import type { Rng } from '../../core/game-engine/random';
import {
  apply,
  buildSpots,
  canBuild,
  currentPlayer,
  legalActions,
  scoreAll,
  type Action,
  type League,
} from './engine';
import { GOODS, HOUSES, PRICE } from './world';

export type Style = 'clerk' | 'magnate';
/** What owning one more card is worth: another action, another patron that grows. */
const CARD_VALUE = 4;

export function value(g: League, p: number): number {
  const sc = (g.scores ?? scoreAll(g))[p]!.total;
  if (g.phase === 'over') return sc + (g.winners.includes(p) ? 30 : 0);
  const me = g.ps[p]!;
  let v = sc;
  // Coins past what the next purchases need are worth little.
  v += Math.min(me.coins, 15) * 0.3 + Math.max(0, me.coins - 15) * 0.08;
  v += GOODS.reduce((n, k) => n + me.goods[k] * PRICE[k], 0) * 0.32;
  v += (me.hand.length + me.discard.length) * CARD_VALUE;
  // Houses it could build next, and cards it has to play.
  if (me.houses.length < HOUSES)
    v += buildSpots(g, p).filter((city) => canBuild(g, p, city)).length * 0.6;
  v += me.houses.length * 1.2;
  return v;
}

/** Plays p's current card to its end, each step one step ahead. */
function finishTurn(g: League, p: number): League {
  let s = g;
  for (let k = 0; k < 40 && s.phase === 'step' && currentPlayer(s) === p; k++)
    s = apply(s, bestStep(s, p));
  return s;
}
function bestStep(g: League, p: number): Action {
  const legal = legalActions(g);
  if (legal.length === 1) return legal[0]!;
  let best = legal[0]!;
  let bv = -Infinity;
  for (const a of legal) {
    const v = value(apply(g, a), p);
    if (v > bv) {
      bv = v;
      best = a;
    }
  }
  return best;
}

function rankCards(g: League, p: number, legal: Action[], rng: Rng) {
  return legal
    .map((a) => ({ a, v: value(finishTurn(apply(g, a), p), p) + rng.float() * 0.01 }))
    .sort((x, y) => y.v - x.v);
}

function greedy(g: League, rng: Rng): Action {
  const legal = legalActions(g);
  if (legal.length === 1) return legal[0]!;
  const p = currentPlayer(g);
  if (g.phase === 'step') return bestStep(g, p);
  return rankCards(g, p, legal, rng)[0]!.a;
}

/** A world p could be in: the market deck reshuffled within its phases' order kept loosely. */
function determinize(g: League, rng: Rng): League {
  const w = structuredClone(g);
  w.deck = rng.shuffle(w.deck);
  return w;
}

/** Card plays (by anyone) imagined ahead before judging the position: about four rounds. */
const PLAYS_PER_PLAYER = 4;
function rollout(w: League, p: number, rng: Rng) {
  let g = w;
  let plays = 0;
  const h = PLAYS_PER_PLAYER * w.players;
  for (let k = 0; k < 3000 && g.phase !== 'over' && (!h || plays < h); k++) {
    if (g.phase === 'play') plays++;
    g = apply(g, greedy(g, rng));
  }
  if (g.phase === 'over' || !h) {
    const sc = g.scores ?? scoreAll(g);
    const best = Math.max(...sc.map((s, q) => (q === p ? -Infinity : s.total)));
    return sc[p]!.total - best;
  }
  const best = Math.max(...g.ps.map((_, q) => (q === p ? -Infinity : value(g, q))));
  return value(g, p) - best;
}

const CANDIDATES = 3;
const ROLLOUTS = 2;

export function decide(g: League, style: Style, rng: Rng): Action {
  const legal = legalActions(g);
  if (legal.length === 1) return legal[0]!;
  if (style === 'clerk' || g.phase !== 'play') return greedy(g, rng);
  const p = currentPlayer(g);
  const cands = rankCards(g, p, legal, rng).slice(0, CANDIDATES);
  let best = cands[0]!.a;
  let bv = -Infinity;
  for (const c of cands) {
    let v = 0;
    for (let k = 0; k < ROLLOUTS; k++)
      v += rollout(finishTurn(apply(determinize(g, rng), c.a), p), p, rng);
    if (v > bv) {
      bv = v;
      best = c.a;
    }
  }
  return best;
}

class LeagueAgent implements Agent<League, Action> {
  constructor(
    readonly id: string,
    readonly label: string,
    private style: Style,
  ) {}
  selectAction(_e: GameEnvironment<League, Action>, g: League, _p: number, ctx: { rng: Rng }) {
    return decide(g, this.style, ctx.rng);
  }
}

export const RAW_PRESETS: AgentPreset<League, Action>[] = [
  {
    id: 'random',
    kind: 'random',
    label: { en: 'Random', es: 'Aleatorio' },
    description: { en: 'Any legal move.', es: 'Cualquier jugada legal.' },
    create: () => new RandomAgent(),
  },
  {
    id: 'clerk',
    kind: 'heuristic',
    label: { en: 'Clerk', es: 'Escribiente' },
    description: {
      en: 'Plays out each card in its hand and keeps the one that leaves it worth most.',
      es: 'Juega cada carta de su mano hasta el final y se queda con la que más le vale.',
    },
    create: () => new LeagueAgent('clerk', 'Clerk', 'clerk'),
  },
  {
    id: 'magnate',
    kind: 'heuristic',
    label: { en: 'Magnate', es: 'Magnate' },
    description: {
      en: 'Like the clerk, then plays its best three cards four rounds ahead against everyone else.',
      es: 'Como el escribiente, y además juega sus tres mejores cartas cuatro rondas por delante contra los demás.',
    },
    create: () => new LeagueAgent('magnate', 'Magnate', 'magnate'),
  },
];
