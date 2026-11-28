/**
 * Guild Ascendancy computer players. They read their own hand and deck contents, the board, the
 * market and every revealed card — never the other hands, the order of any deck or the conflicts
 * to come; before looking ahead they deal those again at random.
 *
 * - Envoy: tries every legal action and keeps the one that leaves it worth most. A player is
 *   worth its points plus its influence (near the next mark or alliance), coins, amber, troops,
 *   the quality of its cards, and the reward its strength would win in this round's conflict.
 *   It buys the dearest cards it can, and reveals when no agent move helps.
 * - Chancellor: ranks its actions the same way, then plays its three best to the end of the round
 *   twice each as envoys and takes the one that leaves it furthest ahead of its strongest rival.
 */
import { RandomAgent } from '../../ai/agents/random-agent';
import type { Agent } from '../../ai/agents/types';
import type { AgentPreset } from '../../ai/protocols/bundle';
import type { GameEnvironment } from '../../ai/protocols/types';
import { Rng } from '../../core/game-engine/random';
import {
  apply,
  card,
  conflictOf,
  currentPlayer,
  legalActions,
  strength,
  type Action,
  type Guilds,
} from './engine';
import { ALLIANCE_AT, GUILDS, INFLUENCE_VP, MAX_ROUNDS, type Effect } from './world';

export type Style = 'envoy' | 'chancellor';

const effectValue = (e: Effect) =>
  (e.vp ?? 0) * 3 + (e.coins ?? 0) * 0.45 + (e.amber ?? 0) * 0.6 + (e.troops ?? 0) * 0.5;

export function value(g: Guilds, p: number): number {
  const pl = g.ps[p]!;
  if (g.phase === 'over') return pl.vp * 3 + (g.winners.includes(p) ? 10 : 0);
  const left = (MAX_ROUNDS - g.round + 1) / MAX_ROUNDS;
  let v = pl.vp * 3;
  for (const k of GUILDS) {
    const inf = pl.influence[k];
    v += Math.min(inf, INFLUENCE_VP) * 0.9 + Math.max(0, inf - INFLUENCE_VP) * 0.5;
    if (inf === ALLIANCE_AT - 1 && g.alliance[k] === null) v += 0.6;
  }
  v += Math.min(pl.coins, 10) * 0.35 + Math.min(pl.amber, 8) * 0.45;
  v += pl.garrison * 0.3 + pl.fighting * 0.25;
  // The cards owned, by what they give.
  const all = [...pl.deck, ...pl.hand, ...pl.played, ...pl.discard];
  for (const c of all) {
    const d = card(c);
    v +=
      (d.persuasion * 0.5 +
        d.swords * 0.35 +
        effectValue(d.agent) * 0.5 +
        (d.agent.influence ? 0.6 : 0)) *
      left;
  }
  v -= all.length * 0.25 * left;
  // The conflict as it stands: the reward this player's strength would bring.
  const mine = strength(pl);
  if (mine > 0) {
    const better = g.ps.filter((q, i) => i !== p && strength(q) >= mine).length;
    const r = conflictOf(g).rewards[better];
    if (r) v += effectValue(r) * (better === 0 ? 0.8 : 0.6);
  }
  // Persuasion not yet spent is worth something while buying.
  if (g.phase === 'buy' && currentPlayer(g) === p) v += pl.persuasion * 0.05;
  return v;
}

function judge(g: Guilds, a: Action, p: number, rng: Rng): number {
  const w = apply({ ...g, rng: new Rng(rng.int(2 ** 31)).state }, a);
  let v = value(w, p);
  // Revealing also buys: count what the persuasion would buy.
  if (a.t === 'reveal')
    v += w.ps[p]!.persuasion * 0.35 + (w.ps[p]!.fighting > 0 ? w.ps[p]!.swords * 0.2 : 0);
  return v;
}

function ranked(g: Guilds, rng: Rng) {
  const p = currentPlayer(g);
  return legalActions(g)
    .map((a) => ({ a, v: judge(g, a, p, rng) + rng.float() * 0.01 }))
    .sort((x, y) => y.v - x.v);
}

function greedy(g: Guilds, rng: Rng): Action {
  if (g.phase === 'buy') {
    // Buy the dearest card that fits; the reserve when nothing else does.
    const p = currentPlayer(g);
    let best: Action = { t: 'done' };
    let bv = 0;
    for (const a of legalActions(g)) {
      if (a.t !== 'buy') continue;
      const w = apply(g, a);
      const v = value(w, p) - value(g, p) + 0.2 * (g.ps[p]!.persuasion - w.ps[p]!.persuasion);
      if (v > bv) {
        bv = v;
        best = a;
      }
    }
    return best;
  }
  return ranked(g, rng)[0]!.a;
}

/** What this seat cannot see dealt again: other hands and decks, its own deck order, the market deck, the conflicts to come. */
function determinize(g: Guilds, p: number, rng: Rng): Guilds {
  const w = structuredClone(g);
  w.ps.forEach((pl, q) => {
    if (q === p) {
      pl.deck = rng.shuffle(pl.deck);
      return;
    }
    const pool = rng.shuffle([...pl.deck, ...pl.hand]);
    pl.hand = pool.splice(0, pl.hand.length);
    pl.deck = pool;
  });
  w.marketDeck = rng.shuffle(w.marketDeck);
  const future = rng.shuffle(w.conflicts.slice(w.round));
  w.conflicts = [...w.conflicts.slice(0, w.round), ...future];
  w.rng = new Rng(rng.int(2 ** 31)).state;
  return w;
}

const CANDIDATES = 3;
const ROLLOUTS = 2;

export function decide(g: Guilds, style: Style, rng: Rng): Action {
  const legal = legalActions(g);
  if (legal.length === 1) return legal[0]!;
  if (style === 'envoy' || g.phase === 'buy') return greedy(g, rng);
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
      for (let k = 0; k < 300 && w.phase !== 'over' && w.round === round; k++)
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

class GuildAgent implements Agent<Guilds, Action> {
  constructor(
    readonly id: string,
    readonly label: string,
    private style: Style,
  ) {}
  selectAction(_e: GameEnvironment<Guilds, Action>, g: Guilds, _p: number, ctx: { rng: Rng }) {
    return decide(g, this.style, ctx.rng);
  }
}

export const RAW_PRESETS: AgentPreset<Guilds, Action>[] = [
  {
    id: 'random',
    kind: 'random',
    label: { en: 'Random', es: 'Aleatorio' },
    description: { en: 'Any legal move.', es: 'Cualquier jugada legal.' },
    create: () => new RandomAgent(),
  },
  {
    id: 'envoy',
    kind: 'heuristic',
    label: { en: 'Envoy', es: 'Emisario' },
    description: {
      en: 'Tries every agent move and the reveal, keeps the best, and buys the best cards it can.',
      es: 'Prueba cada envío de agente y la revelación, se queda con lo mejor y compra las mejores cartas que puede.',
    },
    create: () => new GuildAgent('envoy', 'Envoy', 'envoy'),
  },
  {
    id: 'chancellor',
    kind: 'heuristic',
    label: { en: 'Chancellor', es: 'Canciller' },
    description: {
      en: 'Like the envoy, then plays its three best moves to the end of the round before choosing.',
      es: 'Como el emisario, y además juega sus tres mejores jugadas hasta el final de la ronda antes de elegir.',
    },
    create: () => new GuildAgent('chancellor', 'Chancellor', 'chancellor'),
  },
];
