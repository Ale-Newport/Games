/**
 * Trade League rules (pure): a card-driven trading game for 2–4 players on the land of Vallmont.
 * On each turn a player plays one role card from their hand: the builder moves colonists along
 * roads and sea lanes and builds houses next to them, the reeve makes a province produce, the
 * merchant trades, the patrician buys new cards from the market, the settler founds colonists,
 * the mimic copies a rival's last card, a specialist makes every house of its good produce, and
 * the steward takes the played cards back. The game ends when someone builds their fifteenth
 * house or the market runs dry (everyone else then plays one more turn); every card scores for
 * its patron. City goods and the market order come from the seeded generator stored in the state.
 */
import { Rng, type RngState } from '../../core/game-engine/random';
import {
  CAPITAL,
  CARDS,
  CITIES,
  CITY_GOODS,
  COLONIST_COST,
  CRAFT_VP,
  DISPLAY,
  END_BONUS,
  GOODS,
  HOUSE_COST,
  HOUSES,
  LAND_ADJ,
  MARKET,
  MAX_COLONISTS,
  MAX_TURNS,
  MERCHANT_COINS,
  PRICE,
  PROVINCES,
  SEA_ADJ,
  SETTLER_COINS,
  SLOT_COINS,
  START_HAND,
  STORE,
  type Good,
  type Role,
} from './world';

export type ColonistKind = 'land' | 'sea';
export interface Colonist {
  kind: ColonistKind;
  at: number;
}
export interface Player {
  hand: number[];
  discard: number[];
  turns: number;
  coins: number;
  goods: Record<Good, number>;
  colonists: Colonist[];
  houses: number[];
  bonus: number;
}
export type Step = 'move' | 'build' | 'buy' | 'trade' | 'settle' | 'reeve' | 'copy' | 'recruit';
export interface Cur {
  card: number;
  role: Role;
  step: Step;
  moves: number;
  bought: number;
  traded: Good[];
  /** Goods sold this turn (a good is either sold or bought in one merchant action, not both). */
  sold: Good[];
  placed: number;
}
export interface Score {
  cards: { card: number; vp: number }[];
  bonus: number;
  total: number;
}
export type LogEntry =
  | { k: 'play'; p: number; card: number }
  | { k: 'move'; p: number; kind: ColonistKind; to: number }
  | { k: 'build'; p: number; city: number; coins: number }
  | { k: 'buy'; p: number; card: number }
  | { k: 'produce'; p: number; province: number }
  | { k: 'collect'; p: number; coins: number }
  | { k: 'trade'; p: number; good: Good; sell: boolean }
  | { k: 'colonist'; p: number; kind: ColonistKind; at: number }
  | { k: 'cash'; p: number; coins: number }
  | { k: 'specialist'; p: number; good: Good; n: number }
  | { k: 'recall'; p: number; coins: number }
  | { k: 'copy'; p: number; card: number }
  | { k: 'trigger'; p: number }
  | { k: 'end'; winners: number[] };

export interface League {
  seed: number;
  rng: RngState;
  players: number;
  turn: number;
  phase: 'play' | 'step' | 'over';
  cityGood: (Good | null)[];
  bonusGood: Good[];
  provinceOpen: boolean[];
  market: (number | null)[];
  deck: number[];
  ps: Player[];
  cur: Cur | null;
  /** Players still to play their last turn, once the end has been triggered. */
  lastTurns: number[] | null;
  scores: Score[] | null;
  winners: number[];
  log: LogEntry[];
}

export type Action =
  | { t: 'play'; card: number }
  | { t: 'move'; colonist: number; to: number }
  | { t: 'build'; city: number }
  | { t: 'buy'; slot: number }
  | { t: 'province'; i: number }
  | { t: 'collect' }
  | { t: 'sell'; good: Good }
  | { t: 'purchase'; good: Good }
  | { t: 'colonist'; kind: ColonistKind; at: number }
  | { t: 'cash' }
  | { t: 'copy'; card: number }
  | { t: 'done' };

export const card = (i: number) => CARDS[i]!;
const zeroGoods = (): Record<Good, number> => ({ brick: 0, grain: 0, tools: 0, wine: 0, cloth: 0 });
export const stored = (me: Player) => GOODS.reduce((n, g) => n + me.goods[g], 0);
const gain = (me: Player, g: Good, n: number) => {
  me.goods[g] += Math.max(0, Math.min(n, STORE - stored(me)));
};

// ---------------------------------------------------------------------------------------------
// Set-up

function dealGoods(rng: Rng): (Good | null)[] {
  const near = new Set([...LAND_ADJ[CAPITAL]!, ...SEA_ADJ[CAPITAL]!]);
  for (let tries = 0; ; tries++) {
    const pool = rng.shuffle(CITY_GOODS);
    const out: (Good | null)[] = CITIES.map((_, i) => (i === CAPITAL ? null : pool[i - 1]!));
    if (out.every((g, i) => !near.has(i) || (g !== 'cloth' && g !== 'wine')) || tries > 200)
      return out;
  }
}

export function newLeague(players: number, seed: number): League {
  const rng = new Rng(seed >>> 0);
  const cityGood = dealGoods(rng);
  const bonusGood = PROVINCES.map((_, p) => {
    const gs = CITIES.map((c, i) => (c.province === p ? cityGood[i]! : null)).filter(
      (x): x is Good => !!x,
    );
    return gs.reduce((a, b) => (PRICE[b] > PRICE[a] ? b : a));
  });
  const deck: number[] = [];
  for (const phase of [1, 2, 3, 4])
    deck.push(
      ...rng.shuffle(CARDS.map((c, i) => (c.phase === phase ? i : -1)).filter((i) => i >= 0)),
    );
  const market = deck.splice(0, DISPLAY);
  const starts = START_HAND.map((c) => CARDS.findIndex((x) => x.id === c.id));
  const g: League = {
    seed: seed >>> 0,
    rng: rng.state,
    players,
    turn: 0,
    phase: 'play',
    cityGood,
    bonusGood,
    provinceOpen: PROVINCES.map(() => true),
    market,
    deck,
    ps: Array.from({ length: players }, (_, p) => ({
      hand: [...starts],
      discard: [],
      turns: 0,
      coins: 5 + p,
      goods: { ...zeroGoods(), brick: 1, grain: 2, tools: 1, wine: 1, cloth: 1 },
      colonists: [
        { kind: 'land', at: CAPITAL },
        { kind: 'sea', at: CAPITAL },
      ],
      houses: [],
      bonus: 0,
    })),
    cur: null,
    lastTurns: null,
    scores: null,
    winners: [],
    log: [],
  };
  return g;
}

// ---------------------------------------------------------------------------------------------
// Queries

export const currentPlayer = (g: League) => (g.phase === 'over' ? -1 : g.turn);
const has = (me: Player, cost: Partial<Record<Good, number>>) =>
  GOODS.every((k) => me.goods[k] >= (cost[k] ?? 0));
const pay = (me: Player, cost: Partial<Record<Good, number>>) => {
  for (const k of GOODS) me.goods[k] -= cost[k] ?? 0;
};
/** Houses of other players in a city. */
export const housesIn = (g: League, city: number) =>
  g.ps.reduce((n, x) => n + (x.houses.includes(city) ? 1 : 0), 0);
export function houseCost(g: League, city: number) {
  const good = g.cityGood[city]!;
  const c = HOUSE_COST[good];
  return { goods: c.goods, coins: c.coins * (1 + housesIn(g, city)) };
}
const adjOf = (kind: ColonistKind) => (kind === 'land' ? LAND_ADJ : SEA_ADJ);
/** Cities p could build in: where a colonist stands or next to one along its own network. */
export function buildSpots(g: League, p: number) {
  const me = g.ps[p]!;
  const out = new Set<number>();
  for (const c of me.colonists) {
    out.add(c.at);
    for (const n of adjOf(c.kind)[c.at]!) out.add(n);
  }
  out.delete(CAPITAL);
  return [...out].filter((city) => !me.houses.includes(city)).sort((a, b) => a - b);
}
export function canBuild(g: League, p: number, city: number) {
  const me = g.ps[p]!;
  const c = houseCost(g, city);
  return me.houses.length < HOUSES && has(me, c.goods) && me.coins >= c.coins;
}
export const marketCost = (g: League, slot: number) => {
  const i = g.market[slot];
  return i === null || i === undefined ? null : { goods: card(i).cost, coins: SLOT_COINS[slot]! };
};
const colonistsOf = (me: Player, kind: ColonistKind) =>
  me.colonists.filter((c) => c.kind === kind).length;
export const colonistSpots = (g: League, p: number) =>
  [CAPITAL, ...g.ps[p]!.houses].sort((a, b) => a - b);
function canRecruit(g: League, p: number, kind: ColonistKind) {
  const me = g.ps[p]!;
  return colonistsOf(me, kind) < MAX_COLONISTS[kind] && has(me, COLONIST_COST);
}
/** Cards p could copy with the mimic: the top of each rival's discard pile, not a mimic. */
export function copyable(g: League, p: number) {
  return g.ps
    .map((x, q) => (q === p ? null : x.discard[x.discard.length - 1]))
    .filter((c): c is number => c !== undefined && c !== null && card(c).role !== 'mimic');
}

// ---------------------------------------------------------------------------------------------
// Legal actions

export function legalActions(g: League): Action[] {
  const p = currentPlayer(g);
  if (p < 0) return [];
  const me = g.ps[p]!;
  const out: Action[] = [];
  if (g.phase === 'play') {
    for (const c of me.hand) out.push({ t: 'play', card: c });
    return out;
  }
  const cur = g.cur!;
  switch (cur.step) {
    case 'move':
      if (cur.moves > 0)
        me.colonists.forEach((c, i) => {
          for (const to of adjOf(c.kind)[c.at]!) out.push({ t: 'move', colonist: i, to });
        });
      break;
    case 'build':
      for (const city of buildSpots(g, p)) if (canBuild(g, p, city)) out.push({ t: 'build', city });
      break;
    case 'buy':
      if (cur.bought < 2)
        g.market.forEach((c, slot) => {
          const cost = marketCost(g, slot);
          if (c !== null && cost && has(me, cost.goods) && me.coins >= cost.coins)
            out.push({ t: 'buy', slot });
        });
      break;
    case 'reeve':
      PROVINCES.forEach((_, i) => {
        if (g.provinceOpen[i]) out.push({ t: 'province', i });
      });
      if (g.provinceOpen.some((o) => !o)) out.push({ t: 'collect' });
      if (!out.length) out.push({ t: 'collect' });
      return out;
    case 'trade':
      for (const k of GOODS) {
        if (cur.traded.length >= 2 && !cur.traded.includes(k)) continue;
        const sold = cur.sold.includes(k);
        const bought = cur.traded.includes(k) && !sold;
        if (me.goods[k] > 0 && !bought) out.push({ t: 'sell', good: k });
        if (me.coins >= PRICE[k] + 1 && stored(me) < STORE && !sold)
          out.push({ t: 'purchase', good: k });
      }
      break;
    case 'settle':
      if (cur.placed === 0) out.push({ t: 'cash' });
      for (const kind of ['land', 'sea'] as const)
        if (canRecruit(g, p, kind))
          for (const at of colonistSpots(g, p)) {
            // Sea colonists need a harbour: a city on a sea lane.
            if (kind === 'sea' && !SEA_ADJ[at]!.length) continue;
            out.push({ t: 'colonist', kind, at });
          }
      break;
    case 'recruit':
      if (cur.placed === 0)
        for (const kind of ['land', 'sea'] as const)
          if (canRecruit(g, p, kind)) out.push({ t: 'colonist', kind, at: CAPITAL });
      break;
    case 'copy':
      for (const c of copyable(g, p)) out.push({ t: 'copy', card: c });
      if (!out.length) out.push({ t: 'done' });
      return out;
  }
  out.push({ t: 'done' });
  return out;
}

const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);
export const isLegal = (g: League, a: Action) => legalActions(g).some((b) => same(a, b));

// ---------------------------------------------------------------------------------------------
// Applying actions

export function act(state: League, a: Action): League {
  if (!isLegal(state, a)) throw new Error(`Illegal action ${JSON.stringify(a)}`);
  return apply(state, a);
}

/** Applies an action already known to be legal (the AI's own simulations). */
export function apply(state: League, a: Action): League {
  const g = structuredClone(state);
  const p = currentPlayer(g);
  const me = g.ps[p]!;
  switch (a.t) {
    case 'play': {
      me.hand.splice(me.hand.indexOf(a.card), 1);
      me.discard.push(a.card);
      g.log.push({ k: 'play', p, card: a.card });
      startRole(g, p, a.card, card(a.card).role);
      break;
    }
    case 'copy':
      g.log.push({ k: 'copy', p, card: a.card });
      startRole(g, p, a.card, card(a.card).role);
      break;
    case 'move': {
      const c = me.colonists[a.colonist]!;
      c.at = a.to;
      g.cur!.moves--;
      g.log.push({ k: 'move', p, kind: c.kind, to: a.to });
      if (g.cur!.moves === 0) g.cur!.step = 'build';
      break;
    }
    case 'build': {
      const c = houseCost(g, a.city);
      pay(me, c.goods);
      me.coins -= c.coins;
      me.houses.push(a.city);
      g.log.push({ k: 'build', p, city: a.city, coins: c.coins });
      if (me.houses.length >= HOUSES) trigger(g, p);
      break;
    }
    case 'buy': {
      const c = marketCost(g, a.slot)!;
      const i = g.market[a.slot]!;
      pay(me, c.goods);
      me.coins -= c.coins;
      me.hand.push(i);
      g.cur!.bought++;
      g.log.push({ k: 'buy', p, card: i });
      g.market.splice(a.slot, 1);
      const next = g.deck.shift();
      g.market.push(next ?? null);
      if (next === undefined) trigger(g, p);
      break;
    }
    case 'province': {
      g.provinceOpen[a.i] = false;
      g.ps.forEach((x) => {
        for (const city of x.houses)
          if (CITIES[city]!.province === a.i) gain(x, g.cityGood[city]!, 1);
      });
      gain(me, g.bonusGood[a.i]!, 1);
      g.log.push({ k: 'produce', p, province: a.i });
      return end(g, p);
    }
    case 'collect': {
      const coins = g.provinceOpen.reduce((n, o) => n + (o ? 0 : 2), 0);
      me.coins += coins;
      g.provinceOpen = g.provinceOpen.map(() => true);
      g.log.push({ k: 'collect', p, coins });
      return end(g, p);
    }
    case 'sell':
    case 'purchase': {
      const sell = a.t === 'sell';
      if (sell) {
        me.goods[a.good]--;
        me.coins += PRICE[a.good];
      } else {
        me.goods[a.good]++;
        me.coins -= PRICE[a.good] + 1;
      }
      if (!g.cur!.traded.includes(a.good)) g.cur!.traded.push(a.good);
      if (sell && !g.cur!.sold.includes(a.good)) g.cur!.sold.push(a.good);
      g.log.push({ k: 'trade', p, good: a.good, sell });
      break;
    }
    case 'colonist':
      pay(me, COLONIST_COST);
      me.colonists.push({ kind: a.kind, at: a.at });
      g.cur!.placed++;
      g.log.push({ k: 'colonist', p, kind: a.kind, at: a.at });
      if (g.cur!.step === 'recruit') return end(g, p);
      break;
    case 'cash': {
      const coins = SETTLER_COINS + me.colonists.length;
      me.coins += coins;
      g.log.push({ k: 'cash', p, coins });
      return end(g, p);
    }
    case 'done':
      if (g.cur!.step === 'move') {
        g.cur!.step = 'build';
        break;
      }
      return end(g, p);
  }
  if (g.phase === 'step' && !legalActions(g).some((x) => x.t !== 'done')) {
    if (g.cur!.step === 'move') g.cur!.step = 'build';
    if (!legalActions(g).some((x) => x.t !== 'done')) return end(g, p);
  }
  return g;
}

function startRole(g: League, p: number, c: number, role: Role) {
  const me = g.ps[p]!;
  const base: Cur = {
    card: c,
    role,
    step: 'move',
    moves: 0,
    bought: 0,
    traded: [],
    sold: [],
    placed: 0,
  };
  g.phase = 'step';
  switch (role) {
    case 'builder':
      g.cur = { ...base, step: 'move', moves: me.colonists.length };
      break;
    case 'patrician':
      g.cur = { ...base, step: 'buy' };
      break;
    case 'reeve':
      g.cur = { ...base, step: 'reeve' };
      break;
    case 'merchant':
      me.coins += MERCHANT_COINS;
      g.cur = { ...base, step: 'trade' };
      break;
    case 'settler':
      g.cur = { ...base, step: 'settle' };
      break;
    case 'mimic':
      g.cur = { ...base, step: 'copy' };
      break;
    case 'steward': {
      const back = me.discard.length;
      me.hand.push(...me.discard);
      me.discard = [];
      const coins = Math.max(0, back - 3);
      me.coins += coins;
      g.log.push({ k: 'recall', p, coins });
      g.cur = { ...base, step: 'recruit' };
      break;
    }
    case 'specialist': {
      const good = card(c).good!;
      let n = 0;
      for (const city of me.houses)
        if (g.cityGood[city] === good) {
          const before = me.goods[good];
          gain(me, good, 1);
          n += me.goods[good] - before;
        }
      g.log.push({ k: 'specialist', p, good, n });
      g.cur = base;
      end(g, p);
      return;
    }
  }
  if (!legalActions(g).some((x) => x.t !== 'done')) {
    if (g.cur!.step === 'move') g.cur!.step = 'build';
    if (!legalActions(g).some((x) => x.t !== 'done')) end(g, p);
  }
}

function trigger(g: League, p: number) {
  if (g.lastTurns) return;
  g.ps[p]!.bonus = END_BONUS;
  g.log.push({ k: 'trigger', p });
  g.lastTurns = Array.from({ length: g.players - 1 }, (_, k) => (p + 1 + k) % g.players);
}

function end(g: League, p: number): League {
  g.cur = null;
  g.phase = 'play';
  g.ps[p]!.turns++;
  if (!g.lastTurns && g.ps.every((x) => x.turns >= MAX_TURNS)) {
    finish(g);
    return g;
  }
  if (g.lastTurns) {
    if (g.lastTurns[0] === p) g.lastTurns.shift();
    if (!g.lastTurns.length) {
      finish(g);
      return g;
    }
    g.turn = g.lastTurns[0]!;
    return g;
  }
  g.turn = (p + 1) % g.players;
  return g;
}

// ---------------------------------------------------------------------------------------------
// Scoring

export function cardVp(g: League, p: number, c: number) {
  const me = g.ps[p]!;
  const d = card(c);
  switch (d.patron) {
    case 'hearth':
      return Math.floor((me.coins + GOODS.reduce((n, k) => n + me.goods[k] * PRICE[k], 0)) / 10);
    case 'crown':
      return Math.min(HOUSES, me.houses.filter((city) => g.cityGood[city] !== 'brick').length);
    case 'harvest':
      return new Set(me.houses.map((city) => CITIES[city]!.province)).size;
    case 'coin':
      return 2 * new Set(me.houses.map((city) => g.cityGood[city])).size;
    case 'banner':
      return 2 * me.colonists.length;
    case 'craft':
      return CRAFT_VP[d.good!] * me.houses.filter((city) => g.cityGood[city] === d.good).length;
  }
}
export function scoreAll(g: League): Score[] {
  return g.ps.map((me, p) => {
    const cards = [...me.hand, ...me.discard].map((c) => ({ card: c, vp: cardVp(g, p, c) }));
    const total = cards.reduce((n, c) => n + c.vp, 0) + me.bonus;
    return { cards, bonus: me.bonus, total };
  });
}

function finish(g: League) {
  g.scores = scoreAll(g);
  const key = (p: number) => g.scores![p]!.total * 1000 + g.ps[p]!.coins;
  const best = Math.max(...g.ps.map((_, p) => key(p)));
  g.winners = g.ps.map((_, p) => p).filter((p) => key(p) === best);
  g.phase = 'over';
  g.cur = null;
  g.log.push({ k: 'end', winners: g.winners });
}

// ---------------------------------------------------------------------------------------------
// Validation

export function isValidLeague(d: unknown): d is League {
  if (typeof d !== 'object' || d === null) return false;
  const g = d as League;
  if (![2, 3, 4].includes(g.players)) return false;
  if (!Array.isArray(g.rng) || g.rng.length !== 4) return false;
  if (!['play', 'step', 'over'].includes(g.phase)) return false;
  if (!Array.isArray(g.cityGood) || g.cityGood.length !== CITIES.length) return false;
  if (!Array.isArray(g.provinceOpen) || g.provinceOpen.length !== PROVINCES.length) return false;
  if (!Array.isArray(g.market) || g.market.length !== DISPLAY) return false;
  if (!Array.isArray(g.deck)) return false;
  if (!Array.isArray(g.ps) || g.ps.length !== g.players) return false;
  for (const me of g.ps) {
    if (!Number.isInteger(me.coins) || me.coins < 0) return false;
    if (!GOODS.every((k) => Number.isInteger(me.goods?.[k]) && me.goods[k] >= 0)) return false;
    if (stored(me) > STORE) return false;
    if (
      !Array.isArray(me.colonists) ||
      !me.colonists.every(
        (c) =>
          ['land', 'sea'].includes(c.kind) &&
          Number.isInteger(c.at) &&
          c.at >= 0 &&
          c.at < CITIES.length,
      )
    )
      return false;
    if (!Array.isArray(me.houses) || new Set(me.houses).size !== me.houses.length) return false;
    if (me.houses.some((h) => h === CAPITAL || !Number.isInteger(h) || h < 0 || h >= CITIES.length))
      return false;
  }
  // Every card is somewhere once: market, deck or a player's (each player has its own start hand).
  const marketCards = [
    ...g.market.filter((x): x is number => x !== null),
    ...g.deck,
    ...g.ps.flatMap((x) => [...x.hand, ...x.discard].filter((c) => card(c)?.phase !== 0)),
  ].sort((a, b) => a - b);
  const all = MARKET.map((_, i) => START_HAND.length + i);
  if (marketCards.length !== all.length || !marketCards.every((v, i) => v === all[i])) return false;
  if ((g.phase === 'step') !== (g.cur !== null)) return false;
  if (g.cur && (!Array.isArray(g.cur.traded) || !Array.isArray(g.cur.sold))) return false;
  return Array.isArray(g.log) && Array.isArray(g.winners);
}
