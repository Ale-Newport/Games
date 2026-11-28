/**
 * Stellar Expanse computer players. Everything is public except the sector tiles still face down
 * and the dice to come; before looking ahead they shuffle the tiles and reseed the dice.
 *
 * - Governor: tries every legal action and keeps the one that leaves its empire worth most. An
 *   empire is worth its points plus its production over the rounds left, its stores, its fleet's
 *   firepower and toughness, and the battles its fleets are set to win (ancients, the guardian,
 *   rivals), less upkeep it cannot pay and sectors it holds next to stronger enemy fleets.
 * - Emperor: ranks its actions the same way, then plays its three best to the end of the round —
 *   battles included — twice each as governors, and takes the one that leaves it furthest ahead
 *   of its strongest rival.
 */
import { RandomAgent } from '../../ai/agents/random-agent';
import type { Agent } from '../../ai/agents/types';
import type { AgentPreset } from '../../ai/protocols/bundle';
import type { GameEnvironment } from '../../ai/protocols/types';
import { Rng } from '../../core/game-engine/random';
import {
  apply,
  currentPlayer,
  discsLeft,
  held,
  legalActions,
  production,
  score,
  sectorOf,
  shipStats,
  stats,
  upkeep,
  type Action,
  type Stats,
  type Stellar,
} from './engine';
import {
  ADJ,
  ANCIENT,
  BASE_INITIATIVE,
  CLASSES,
  GUARDIAN,
  KILL_VP,
  NPC_INITIATIVE,
  ROUNDS,
} from './world';

export type Style = 'governor' | 'emperor';

/** Rough fighting power: damage that lands per round times how long it lasts. */
const power = (s: Stats) => {
  const chance = Math.min(5, Math.max(1, 1 + s.aim)) / 6;
  return s.dice.reduce((a, b) => a + b, 0) * chance * (s.hp + s.shield * 0.7);
};

export function value(g: Stellar, p: number): number {
  const e = g.es[p]!;
  if (g.phase === 'over') return score(g, p).total * 2 + (g.winners.includes(p) ? 8 : 0);
  const left = ROUNDS - g.round + 1;
  let v = score(g, p).total * 2;
  const prod = production(g, p);
  v += (prod.money * 0.5 + prod.science * 0.45 + prod.materials * 0.5) * Math.min(left, 4);
  v += e.res.money * 0.2 + e.res.science * 0.25 + e.res.materials * 0.2;
  // Upkeep due at the end of the round that income will not cover.
  const short = upkeep(g, p) - (e.res.money + prod.money);
  if (short > 0) v -= short * 1.5;
  // Every disc off the track costs upkeep this round.
  v -= upkeep(g, p) * 0.45;
  v += Math.min(discsLeft(g, p), 4) * 0.2;
  // The fleet, and its blueprints for ships still to come.
  let fleet = 0;
  for (const s of g.ships) if (s.owner === p) fleet += power(shipStats(g, s));
  v += fleet * 1.1;
  for (const c of CLASSES) v += power(stats(e.blueprints[c], BASE_INITIATIVE[c])) * 0.15;
  // Battles in the making: our power against everyone else's where we stand.
  const spots = new Set(g.ships.filter((s) => s.owner === p).map((s) => s.at));
  for (const at of spots) {
    const h = g.hexes[at]!;
    // Our ships there, and most of those next door that can still join before the battle.
    const mine = g.ships
      .filter((s) => s.owner === p && (s.at === at || ADJ[at]!.includes(s.at)))
      .reduce((a, s) => a + power(shipStats(g, s)) * (s.at === at ? 1 : e.passed ? 0 : 0.7), 0);
    let theirs = g.ships
      .filter((s) => s.owner !== p && s.at === at)
      .reduce((a, s) => a + power(shipStats(g, s)), 0);
    theirs +=
      h.ancients * power(stats(ANCIENT, NPC_INITIATIVE)) +
      (h.guardian ? power(stats(GUARDIAN, NPC_INITIATIVE)) : 0);
    if (theirs === 0) continue;
    const prize =
      h.ancients * KILL_VP.ancient +
      (h.guardian ? KILL_VP.guardian : 0) +
      (sectorOf(h)?.vp ?? 0) * 0.6 +
      1;
    const odds = mine / (mine + theirs);
    v += (odds > 0.6 ? prize * odds : -fleet * 0.2 * (1 - odds)) * 2;
  }
  // Guarded sectors within reach are prizes for a fleet strong enough to take them.
  const near = new Set(held(g, p).flatMap((i) => [i, ...ADJ[i]!]));
  for (const at of near) {
    const h = g.hexes[at]!;
    if (!h.explored || (!h.ancients && !h.guardian) || spots.has(at)) continue;
    const theirs =
      h.ancients * power(stats(ANCIENT, NPC_INITIATIVE)) +
      (h.guardian ? power(stats(GUARDIAN, NPC_INITIATIVE)) : 0);
    const prize =
      h.ancients * KILL_VP.ancient +
      (h.guardian ? KILL_VP.guardian : 0) +
      (sectorOf(h)?.vp ?? 0) * 0.6;
    v += prize * Math.min(1, fleet / (theirs * 1.6)) * 0.8 * Math.min(1, left / 3);
  }
  // Sectors next to stronger enemy fleets are at risk.
  for (const i of held(g, p)) {
    const near = ADJ[i]!.concat(i);
    const threat = g.ships
      .filter((s) => s.owner !== p && near.includes(s.at))
      .reduce((a, s) => a + power(shipStats(g, s)), 0);
    const guard = g.ships
      .filter((s) => s.owner === p && s.at === i)
      .reduce((a, s) => a + power(shipStats(g, s)), 0);
    if (threat > guard * 1.2) v -= (sectorOf(g.hexes[i]!)?.vp ?? 0) * 0.8;
  }
  return v;
}

/** The same state with the face-down tiles shuffled and the dice reseeded: what it cannot know. */
const reseed = (g: Stellar, rng: Rng): Stellar => ({
  ...g,
  tiles: rng.shuffle(g.tiles),
  rng: new Rng(rng.int(2 ** 31)).state,
});

function judge(g: Stellar, a: Action, p: number, rng: Rng): number {
  // Exploring turns over an unknown tile: averaged over a few draws.
  const samples = a.t === 'explore' ? 4 : 1;
  let v = 0;
  for (let k = 0; k < samples; k++) v += value(apply(reseed(g, rng), a), p);
  return v / samples;
}

function ranked(g: Stellar, rng: Rng) {
  const p = currentPlayer(g);
  const base = value(g, p);
  return legalActions(g)
    .map((a) => ({
      a,
      // Passing ends this player's round: judged as standing still.
      v: (a.t === 'pass' ? base + 0.3 : judge(g, a, p, rng)) + rng.float() * 0.01,
    }))
    .sort((x, y) => y.v - x.v);
}

function greedy(g: Stellar, rng: Rng): Action {
  return ranked(g, rng)[0]!.a;
}

const determinize = (g: Stellar, rng: Rng): Stellar => reseed(structuredClone(g), rng);

const CANDIDATES = 3;
const ROLLOUTS = 2;
/** Rounds looked ahead beyond the current one. */
const HORIZON = 0;

export function decide(g: Stellar, style: Style, rng: Rng): Action {
  const legal = legalActions(g);
  if (legal.length === 1) return legal[0]!;
  if (style === 'governor') return greedy(g, rng);
  const p = currentPlayer(g);
  const top = ranked(g, rng).slice(0, CANDIDATES);
  const seeds = Array.from({ length: ROLLOUTS }, () => rng.int(2 ** 31));
  let best = top[0]!.a;
  let bv = -Infinity;
  for (const c of top) {
    let v = 0;
    for (const seed of seeds) {
      const r = new Rng(seed);
      let w = apply(determinize(g, r), c.a);
      const until = g.round + HORIZON;
      for (let k = 0; k < 600 && w.phase !== 'over' && w.round <= until; k++)
        w = apply(w, greedy(w, r));
      const rival = Math.max(...w.es.map((_, q) => (q === p ? -Infinity : value(w, q))));
      v += value(w, p) - rival;
    }
    if (v > bv) {
      bv = v;
      best = c.a;
    }
  }
  return best;
}

class StellarAgent implements Agent<Stellar, Action> {
  constructor(
    readonly id: string,
    readonly label: string,
    private style: Style,
  ) {}
  selectAction(_e: GameEnvironment<Stellar, Action>, g: Stellar, _p: number, ctx: { rng: Rng }) {
    return decide(g, this.style, ctx.rng);
  }
}

export const RAW_PRESETS: AgentPreset<Stellar, Action>[] = [
  {
    id: 'random',
    kind: 'random',
    label: { en: 'Random', es: 'Aleatorio' },
    description: { en: 'Any legal move.', es: 'Cualquier jugada legal.' },
    create: () => new RandomAgent(),
  },
  {
    id: 'governor',
    kind: 'heuristic',
    label: { en: 'Governor', es: 'Gobernador' },
    description: {
      en: 'Tries every action and keeps the one that leaves its empire worth most.',
      es: 'Prueba cada acción y se queda con la que deja su imperio con más valor.',
    },
    create: () => new StellarAgent('governor', 'Governor', 'governor'),
  },
  {
    id: 'emperor',
    kind: 'heuristic',
    label: { en: 'Emperor', es: 'Emperador' },
    description: {
      en: 'Like the governor, then plays its three best actions to the end of the round, battles included, before choosing.',
      es: 'Como el gobernador, y además juega sus tres mejores acciones hasta el final de la ronda, batallas incluidas, antes de elegir.',
    },
    create: () => new StellarAgent('emperor', 'Emperor', 'emperor'),
  },
];
