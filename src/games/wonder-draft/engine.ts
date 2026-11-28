/**
 * Wonder Draft rules (pure): a card-drafting game for 3–5 cities over three ages. Each age every
 * city gets a hand of seven cards; on each of six picks every city secretly chooses one card and
 * either builds it (paying its cost with its own production, buying the rest from its two
 * neighbours), builds the next stage of its wonder with it, or sells it for coins. The choices are
 * revealed together, then the hands pass on (left, right, left). After each age the cities
 * compare strength with their neighbours. At the end, points from wars, coins, wonders, civic
 * buildings, trade, guilds and science decide. Seats choose one after another in the state, but
 * a choice stays hidden until the last seat has chosen; the deal comes from the seeded generator
 * stored in the state.
 */
import { Rng, type RngState } from '../../core/game-engine/random';
import {
  ALL_CARDS,
  BOARDS,
  CARDS,
  COINS_PER_POINT,
  DEFEAT,
  GUILDS,
  HAND,
  PASS_LEFT,
  PICKS,
  RESOURCES,
  SELL_COINS,
  SET_BONUS,
  START_COINS,
  SYMBOLS,
  TRADE_PRICE,
  VICTORY,
  isRaw,
  type CardDef,
  type CardType,
  type Cost,
  type Effect,
  type Res,
  type Sym,
  type Who,
} from './world';

export interface City {
  board: number;
  cards: number[];
  stages: number;
  coins: number;
  /** Military tokens: victory points (positive) and defeats (−1 each). */
  tokens: number[];
}
export type Mode = 'build' | 'stage' | 'sell';
export interface Choice {
  mode: Mode;
  /** Index in the hand. */
  hand: number;
}
export type Action = Choice;
export interface Paid {
  left: number;
  right: number;
}
export interface Score {
  military: number;
  coins: number;
  wonder: number;
  civic: number;
  trade: number;
  guild: number;
  science: number;
  total: number;
}
export type LogEntry =
  | { k: 'age'; age: number }
  | {
      k: 'reveal';
      age: number;
      pick: number;
      plays: { p: number; mode: Mode; card: number; paid: Paid; free: boolean }[];
    }
  | { k: 'war'; age: number; results: { p: number; q: number; won: boolean | null }[] }
  | { k: 'end'; winners: number[] };

export interface Draft {
  seed: number;
  rng: RngState;
  players: number;
  age: number;
  pick: number;
  phase: 'pick' | 'over';
  hands: number[][];
  pending: (Choice | null)[];
  /** The decks of the ages still to come (ages II and III). */
  decks: number[][];
  cities: City[];
  discard: number[];
  log: LogEntry[];
  scores: Score[] | null;
  winners: number[];
}

export const card = (i: number): CardDef => ALL_CARDS[i]!;
export const left = (g: Draft, p: number) => (p + 1) % g.players;
export const right = (g: Draft, p: number) => (p - 1 + g.players) % g.players;

/** The cards of an age for this many players (guilds included in age III). */
export function ageDeck(a: number, players: number, rng: Rng): number[] {
  const out: number[] = [];
  CARDS.forEach((c, i) => {
    if (c.age === a) for (const k of c.copies) if (k <= players) out.push(i);
  });
  if (a === 3) {
    const guilds = rng.shuffle(GUILDS.map((_, k) => CARDS.length + k)).slice(0, players + 2);
    out.push(...guilds);
  }
  return rng.shuffle(out);
}

function deal(deck: number[], players: number): number[][] {
  return Array.from({ length: players }, (_, p) => deck.slice(p * HAND, (p + 1) * HAND));
}

export function newDraft(players: number, seed: number): Draft {
  const rng = new Rng(seed >>> 0);
  const boards = rng.shuffle(BOARDS.map((_, i) => i)).slice(0, players);
  const decks = [1, 2, 3].map((a) => ageDeck(a, players, rng));
  return {
    seed: seed >>> 0,
    rng: rng.state,
    players,
    age: 1,
    pick: 1,
    phase: 'pick',
    hands: deal(decks[0]!, players),
    pending: Array.from({ length: players }, () => null),
    decks: [decks[1]!, decks[2]!],
    cities: boards.map((board) => ({
      board,
      cards: [],
      stages: 0,
      coins: START_COINS,
      tokens: [],
    })),
    discard: [],
    log: [{ k: 'age', age: 1 }],
    scores: null,
    winners: [],
  };
}

// ---------------------------------------------------------------------------------------------
// Production and paying

export const currentPlayer = (g: Draft) =>
  g.phase === 'over' ? -1 : g.pending.findIndex((c) => c === null);

/** Effects a city has: its cards' and its built stages'. */
export function effects(g: Draft, p: number): Effect[] {
  const c = g.cities[p]!;
  const b = BOARDS[c.board]!;
  return [
    ...c.cards.map((i) => card(i).effect),
    ...b.stages.slice(0, c.stages).map((s) => s.effect),
  ];
}

interface Source {
  res: Res[];
  qty: number;
}
/** What a city produces: all of it (own use), or only what neighbours may buy. */
export function production(g: Draft, p: number, tradableOnly: boolean): Source[] {
  const out: Source[] = [{ res: [BOARDS[g.cities[p]!.board]!.base], qty: 1 }];
  for (const e of effects(g, p))
    if (e.produce && (!tradableOnly || e.produce.tradable))
      out.push({ res: e.produce.res, qty: e.produce.res.length === 1 ? (e.produce.n ?? 1) : 1 });
  return out;
}

/** What one unit of a resource costs from a side. */
export function price(g: Draft, p: number, side: 'left' | 'right', r: Res): number {
  for (const e of effects(g, p)) {
    const d = e.discount;
    if (d && (d.side === side || d.side === 'both') && (d.kind === 'raw') === isRaw(r)) return 1;
  }
  return TRADE_PRICE;
}

/**
 * The cheapest way to pay a cost: own production first, then buying from neighbours. Returns
 * the coins paid to each neighbour, or null when it cannot be paid (with the coins on hand).
 */
export function payment(g: Draft, p: number, cost: Cost): Paid | null {
  const city = g.cities[p]!;
  const coinsNeeded = cost.coins ?? 0;
  if (coinsNeeded > city.coins) return null;
  const need: Res[] = [];
  const own = production(g, p, false);
  const fixed = new Map<Res, number>();
  const choices: Res[][] = [];
  for (const s of own) {
    if (s.res.length === 1) fixed.set(s.res[0]!, (fixed.get(s.res[0]!) ?? 0) + s.qty);
    else choices.push(s.res);
  }
  for (const r of RESOURCES) {
    const k = (cost[r] ?? 0) - (fixed.get(r) ?? 0);
    for (let j = 0; j < k; j++) need.push(r);
  }
  if (need.length === 0) return { left: 0, right: 0 };
  // Units still needed go to own choices (free) or to neighbours' tradable production.
  type Slot = { res: Res[]; side: 0 | 1 | 2; cap: number };
  const slots: Slot[] = choices.map((res) => ({ res, side: 0 as const, cap: 1 }));
  const L = left(g, p);
  const R = right(g, p);
  for (const [side, q] of [
    [1, L],
    [2, R],
  ] as const)
    for (const s of production(g, q, true)) slots.push({ res: s.res, side, cap: s.qty });
  const priceOf = (side: 0 | 1 | 2, r: Res) =>
    side === 0 ? 0 : price(g, p, side === 1 ? 'left' : 'right', r);
  const budget = city.coins - coinsNeeded;
  let best: Paid | null = null;
  let bestTotal = Infinity;
  const paid: [number, number, number] = [0, 0, 0];
  const go = (u: number, from: number) => {
    const total = paid[1] + paid[2];
    if (total >= bestTotal || total > budget) return;
    if (u === need.length) {
      best = { left: paid[1], right: paid[2] };
      bestTotal = total;
      return;
    }
    const r = need[u]!;
    // Identical units in a row take slots in order, so no assignment is tried twice.
    const start = u > 0 && need[u - 1] === r ? from : 0;
    for (let k = start; k < slots.length; k++) {
      const s = slots[k]!;
      if (s.cap <= 0 || !s.res.includes(r)) continue;
      s.cap--;
      const c = priceOf(s.side, r);
      paid[s.side] += c;
      go(u + 1, k);
      paid[s.side] -= c;
      s.cap++;
      if (bestTotal === 0) return;
    }
  };
  go(0, 0);
  return best;
}

const owns = (g: Draft, p: number, id: string) => g.cities[p]!.cards.some((i) => card(i).id === id);
export const isFree = (g: Draft, p: number, i: number) =>
  (card(i).chain ?? []).some((id) => owns(g, p, id));
export const stageCost = (g: Draft, p: number): Cost | null => {
  const c = g.cities[p]!;
  return BOARDS[c.board]!.stages[c.stages]?.cost ?? null;
};

/** How a choice would be paid (null: not possible). */
export function pricing(g: Draft, p: number, ch: Choice): { paid: Paid; free: boolean } | null {
  const i = g.hands[p]![ch.hand];
  if (i === undefined) return null;
  if (ch.mode === 'sell') return { paid: { left: 0, right: 0 }, free: false };
  if (ch.mode === 'build') {
    if (owns(g, p, card(i).id)) return null;
    if (isFree(g, p, i)) return { paid: { left: 0, right: 0 }, free: true };
    const pay = payment(g, p, card(i).cost);
    return pay ? { paid: pay, free: false } : null;
  }
  const cost = stageCost(g, p);
  if (!cost) return null;
  const pay = payment(g, p, cost);
  return pay ? { paid: pay, free: false } : null;
}

export function legalActions(g: Draft): Action[] {
  const p = currentPlayer(g);
  if (p < 0) return [];
  const out: Action[] = [];
  g.hands[p]!.forEach((_, hand) => {
    for (const mode of ['build', 'stage', 'sell'] as Mode[])
      if (pricing(g, p, { mode, hand })) out.push({ mode, hand });
  });
  return out;
}

export const isLegal = (g: Draft, a: Action) =>
  legalActions(g).some((b) => b.mode === a.mode && b.hand === a.hand);

// ---------------------------------------------------------------------------------------------
// Applying choices

export function act(state: Draft, a: Action): Draft {
  if (!isLegal(state, a)) throw new Error(`Illegal action ${JSON.stringify(a)}`);
  return apply(state, a);
}

/** Records a choice already known to be legal; the last one reveals them all. */
export function apply(state: Draft, a: Action): Draft {
  const g = structuredClone(state);
  const p = currentPlayer(g);
  g.pending[p] = { mode: a.mode, hand: a.hand };
  if (g.pending.every((c) => c !== null)) reveal(g);
  return g;
}

const countOf = (g: Draft, q: number, t: CardType | 'stage') =>
  t === 'stage' ? g.cities[q]!.stages : g.cities[q]!.cards.filter((i) => card(i).type === t).length;
const whoSeats = (g: Draft, p: number, who: Who) =>
  who === 'self'
    ? [p]
    : who === 'neighbours'
      ? [left(g, p), right(g, p)]
      : [p, left(g, p), right(g, p)];

function reveal(g: Draft) {
  const plays = g.pending.map((ch, p) => {
    const i = g.hands[p]![ch!.hand]!;
    const pr = pricing(g, p, ch!)!;
    return { p, mode: ch!.mode, card: i, paid: pr.paid, free: pr.free };
  });
  const gained: Effect[][] = g.cities.map(() => []);
  for (const pl of plays) {
    const c = g.cities[pl.p]!;
    const d = card(pl.card);
    c.coins -= pl.paid.left + pl.paid.right;
    g.cities[left(g, pl.p)]!.coins += pl.paid.left;
    g.cities[right(g, pl.p)]!.coins += pl.paid.right;
    if (pl.mode === 'build') {
      if (!pl.free) c.coins -= d.cost.coins ?? 0;
      c.cards.push(pl.card);
      gained[pl.p]!.push(d.effect);
    } else if (pl.mode === 'stage') {
      gained[pl.p]!.push(BOARDS[c.board]!.stages[c.stages]!.effect);
      c.stages++;
      g.discard.push(pl.card);
    } else {
      c.coins += SELL_COINS;
      g.discard.push(pl.card);
    }
  }
  // Coins from what was built, counted once everything is in place.
  gained.forEach((es, p) => {
    for (const e of es) {
      g.cities[p]!.coins += e.coins ?? 0;
      if (e.coinsPer)
        g.cities[p]!.coins +=
          e.coinsPer.n *
          whoSeats(g, p, e.coinsPer.who).reduce((s, q) => s + countOf(g, q, e.coinsPer!.type), 0);
    }
  });
  g.log.push({ k: 'reveal', age: g.age, pick: g.pick, plays });
  g.hands = g.hands.map((h, p) => h.filter((_, k) => k !== g.pending[p]!.hand));
  g.pending = g.pending.map(() => null);
  // Pass the hands on.
  const toLeft = PASS_LEFT[g.age - 1];
  const passed = g.hands.map((_, p) => g.hands[toLeft ? right(g, p) : left(g, p)]!);
  g.hands = passed;
  g.pick++;
  if (g.pick > PICKS) endAge(g);
}

export const shields = (g: Draft, p: number) =>
  effects(g, p).reduce((s, e) => s + (e.shields ?? 0), 0);

function endAge(g: Draft) {
  for (const h of g.hands) g.discard.push(...h);
  const results: { p: number; q: number; won: boolean | null }[] = [];
  g.cities.forEach((c, p) => {
    for (const q of [left(g, p), right(g, p)]) {
      const a = shields(g, p);
      const b = shields(g, q);
      if (a > b) c.tokens.push(VICTORY[g.age - 1]!);
      else if (a < b) c.tokens.push(-DEFEAT);
      results.push({ p, q, won: a === b ? null : a > b });
    }
  });
  g.log.push({ k: 'war', age: g.age, results });
  if (g.age === 3) {
    finish(g);
    return;
  }
  g.age++;
  g.pick = 1;
  g.hands = deal(g.decks[g.age - 2]!, g.players);
  g.log.push({ k: 'age', age: g.age });
}

/** Science points: each symbol count squared, plus a bonus per full set; wildcards chosen best. */
export function sciencePoints(counts: Record<Sym, number>, wild: number): number {
  const base = (c: Record<Sym, number>) =>
    SYMBOLS.reduce((s, k) => s + c[k] * c[k], 0) +
    SET_BONUS * Math.min(...SYMBOLS.map((k) => c[k]));
  if (wild === 0) return base(counts);
  let best = 0;
  for (const k of SYMBOLS) {
    const next = { ...counts, [k]: counts[k] + 1 };
    best = Math.max(best, sciencePoints(next, wild - 1));
  }
  return best;
}

export function score(g: Draft, p: number): Score {
  const c = g.cities[p]!;
  const s: Score = {
    military: 0,
    coins: 0,
    wonder: 0,
    civic: 0,
    trade: 0,
    guild: 0,
    science: 0,
    total: 0,
  };
  s.military = c.tokens.reduce((a, b) => a + b, 0);
  s.coins = Math.floor(c.coins / COINS_PER_POINT);
  for (const st of BOARDS[c.board]!.stages.slice(0, c.stages)) s.wonder += st.effect.points ?? 0;
  const counts: Record<Sym, number> = { stars: 0, letters: 0, gears: 0 };
  let wild = 0;
  for (const e of effects(g, p)) {
    if (e.science) counts[e.science]++;
    if (e.anySymbol) wild++;
  }
  for (const i of c.cards) {
    const d = card(i);
    const e = d.effect;
    if (d.type === 'civic') s.civic += e.points ?? 0;
    if (e.pointsPer) {
      const pts =
        e.pointsPer.n *
        whoSeats(g, p, e.pointsPer.who).reduce(
          (sum, q) => sum + e.pointsPer!.types.reduce((t, ty) => t + countOf(g, q, ty), 0),
          0,
        );
      if (d.type === 'guild') s.guild += pts;
      else s.trade += pts;
    }
  }
  s.science = sciencePoints(counts, wild);
  s.total = s.military + s.coins + s.wonder + s.civic + s.trade + s.guild + s.science;
  return s;
}
export const scoreAll = (g: Draft) => g.cities.map((_, p) => score(g, p));

function finish(g: Draft) {
  g.scores = scoreAll(g);
  const key = (p: number) => g.scores![p]!.total * 1000 + g.cities[p]!.coins;
  const best = Math.max(...g.cities.map((_, p) => key(p)));
  g.winners = g.cities.map((_, p) => p).filter((p) => key(p) === best);
  g.phase = 'over';
  g.pending = g.pending.map(() => null);
  g.log.push({ k: 'end', winners: g.winners });
}

// ---------------------------------------------------------------------------------------------
// Validation

export function isValidDraft(d: unknown): d is Draft {
  if (typeof d !== 'object' || d === null) return false;
  const g = d as Draft;
  if (!Number.isInteger(g.players) || g.players < 3 || g.players > 5) return false;
  if (!Array.isArray(g.rng) || g.rng.length !== 4) return false;
  if (!['pick', 'over'].includes(g.phase)) return false;
  if (![1, 2, 3].includes(g.age) || !Number.isInteger(g.pick)) return false;
  if (!Array.isArray(g.hands) || g.hands.length !== g.players) return false;
  if (!Array.isArray(g.pending) || g.pending.length !== g.players) return false;
  if (!Array.isArray(g.cities) || g.cities.length !== g.players) return false;
  if (!Array.isArray(g.decks) || !Array.isArray(g.discard) || !Array.isArray(g.log)) return false;
  const n = ALL_CARDS.length;
  const okCard = (i: unknown) => Number.isInteger(i) && (i as number) >= 0 && (i as number) < n;
  for (const h of g.hands) if (!Array.isArray(h) || !h.every(okCard)) return false;
  for (let p = 0; p < g.players; p++) {
    const ch = g.pending[p];
    if (ch !== null && (typeof ch !== 'object' || !Number.isInteger(ch?.hand))) return false;
    const c = g.cities[p]!;
    if (!Number.isInteger(c.board) || c.board < 0 || c.board >= BOARDS.length) return false;
    if (!Array.isArray(c.cards) || !c.cards.every(okCard)) return false;
    if (!Number.isInteger(c.stages) || c.stages < 0 || c.stages > 3) return false;
    if (!Number.isInteger(c.coins) || c.coins < 0) return false;
    if (!Array.isArray(c.tokens)) return false;
  }
  return new Set(g.cities.map((c) => c.board)).size === g.players;
}
