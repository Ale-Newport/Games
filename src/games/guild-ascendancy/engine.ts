/**
 * Guild Ascendancy rules (pure): a deck-building and agent-placement game for 2–4 players. Each
 * round everyone draws five cards. On a turn a player either plays a card to send an agent to a
 * free board space showing one of the card's icons — paying the space's cost, gaining its effect
 * and the card's, gaining influence at a guild's space, sending troops to the round's conflict
 * from combat spaces — or reveals the rest of their hand for persuasion (to buy new cards) and
 * swords (to fight). When everyone has revealed, the conflict is decided by strength and its
 * rewards given, agents come home and a new round begins. Influence earns points and guild
 * alliances. First to 10 points ends the game at the end of the round (or after 10 rounds). The
 * decks, market and conflicts come from the seeded generator stored in the state.
 */
import { Rng, type RngState } from '../../core/game-engine/random';
import {
  AGENTS,
  ALLIANCE_AT,
  ALL_CARDS,
  CONFLICTS,
  DEPLOY,
  GUILDS,
  HAND,
  INFLUENCE_VP,
  MARKET_CARDS,
  MARKET_ROW,
  MAX_HAND,
  MAX_INFLUENCE,
  MAX_ROUNDS,
  MAX_TROOPS,
  RESERVE,
  SPACES,
  START,
  START_RES,
  START_TROOPS,
  WIN_VP,
  cardIndex,
  type CardDef,
  type Effect,
  type Guild,
} from './world';

export interface Player {
  deck: number[];
  hand: number[];
  played: number[];
  discard: number[];
  agents: number;
  coins: number;
  amber: number;
  garrison: number;
  /** Troops in this round's conflict. */
  fighting: number;
  vp: number;
  influence: Record<Guild, number>;
  /** Points already taken for reaching each guild's influence mark. */
  marks: Guild[];
  revealed: boolean;
  persuasion: number;
  swords: number;
  /** Persuasion gained by agents this round, added when revealing. */
  bonus: number;
}
export type Phase = 'turn' | 'buy' | 'over';
export type Action =
  | { t: 'send'; card: number; space: number; deploy: number }
  | { t: 'reveal' }
  | { t: 'buy'; slot: number }
  | { t: 'done' };
/** Market slots 0–4, then the two reserve cards. */
export const RESERVE_SLOT = MARKET_ROW;

export type LogEntry =
  | { k: 'send'; p: number; card: number; space: number; deploy: number }
  | { k: 'reveal'; p: number; persuasion: number; swords: number }
  | { k: 'buy'; p: number; card: number }
  | { k: 'influence'; p: number; guild: Guild; level: number }
  | { k: 'alliance'; p: number; guild: Guild; from: number | null }
  | { k: 'conflict'; id: number; strengths: number[]; places: (number | null)[] }
  | { k: 'round'; n: number; conflict: number }
  | { k: 'end'; winners: number[] };

export interface Guilds {
  seed: number;
  rng: RngState;
  players: number;
  round: number;
  first: number;
  turn: number;
  phase: Phase;
  conflicts: number[];
  market: (number | null)[];
  marketDeck: number[];
  occupied: (number | null)[];
  alliance: Record<Guild, number | null>;
  ps: Player[];
  log: LogEntry[];
  winners: number[];
}

export const card = (i: number): CardDef => ALL_CARDS[i]!;
const startDeck = () => START.map((c) => cardIndex(c.id));

function drawCards(g: Guilds, pl: Player, n: number) {
  for (let k = 0; k < n && pl.hand.length < MAX_HAND; k++) {
    if (!pl.deck.length && pl.discard.length) {
      const rng = Rng.from(g.rng);
      pl.deck = rng.shuffle(pl.discard);
      pl.discard = [];
      g.rng = rng.state;
    }
    const c = pl.deck.shift();
    if (c === undefined) return;
    pl.hand.push(c);
  }
}

export function newGuilds(players: number, seed: number): Guilds {
  const rng = new Rng(seed >>> 0);
  const byLevel = (l: number) =>
    rng.shuffle(CONFLICTS.map((_, i) => i).filter((i) => CONFLICTS[i]!.level === l));
  const conflicts = [...byLevel(1), ...byLevel(2), ...byLevel(3)];
  const marketDeck = rng.shuffle(MARKET_CARDS.map((c) => cardIndex(c.id)));
  const g: Guilds = {
    seed: seed >>> 0,
    rng: rng.state,
    players,
    round: 1,
    first: 0,
    turn: 0,
    phase: 'turn',
    conflicts,
    market: marketDeck.splice(0, MARKET_ROW),
    marketDeck,
    occupied: SPACES.map(() => null),
    alliance: { merchants: null, scholars: null, wardens: null, mystics: null },
    ps: Array.from({ length: players }, () => ({
      deck: rng.shuffle(startDeck()),
      hand: [],
      played: [],
      discard: [],
      agents: AGENTS,
      coins: START_RES.coins,
      amber: START_RES.amber,
      garrison: START_TROOPS,
      fighting: 0,
      vp: 0,
      influence: { merchants: 0, scholars: 0, wardens: 0, mystics: 0 },
      marks: [],
      revealed: false,
      persuasion: 0,
      swords: 0,
      bonus: 0,
    })),
    log: [],
    winners: [],
  };
  g.rng = rng.state;
  for (const pl of g.ps) drawCards(g, pl, HAND);
  g.log.push({ k: 'round', n: 1, conflict: conflicts[0]! });
  return g;
}

// ---------------------------------------------------------------------------------------------
// Queries

export const currentPlayer = (g: Guilds) => (g.phase === 'over' ? -1 : g.turn);
export const conflictOf = (g: Guilds) => CONFLICTS[g.conflicts[g.round - 1]!]!;
export const strength = (pl: Player) => (pl.fighting > 0 ? pl.fighting * 2 + pl.swords : 0);
const affordable = (pl: Player, cost?: { coins?: number; amber?: number }) =>
  !cost || (pl.coins >= (cost.coins ?? 0) && pl.amber >= (cost.amber ?? 0));

export function legalActions(g: Guilds): Action[] {
  const p = currentPlayer(g);
  if (p < 0) return [];
  const pl = g.ps[p]!;
  if (g.phase === 'buy') {
    const out: Action[] = [];
    g.market.forEach((c, s) => {
      if (c !== null && card(c).cost <= pl.persuasion) out.push({ t: 'buy', slot: s });
    });
    RESERVE.forEach((c, k) => {
      if (c.cost <= pl.persuasion) out.push({ t: 'buy', slot: RESERVE_SLOT + k });
    });
    out.push({ t: 'done' });
    return out;
  }
  const out: Action[] = [];
  if (pl.agents > 0) {
    const seen = new Set<number>();
    pl.hand.forEach((c, h) => {
      if (seen.has(c)) return;
      seen.add(c);
      const def = card(c);
      SPACES.forEach((sp, s) => {
        if (g.occupied[s] !== null || !def.icons.includes(sp.icon) || !affordable(pl, sp.cost))
          return;
        const max = sp.combat ? Math.min(DEPLOY, pl.garrison) : 0;
        for (let d = 0; d <= max; d++) out.push({ t: 'send', card: h, space: s, deploy: d });
      });
    });
  }
  out.push({ t: 'reveal' });
  return out;
}

const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);
export const isLegal = (g: Guilds, a: Action) => legalActions(g).some((b) => same(a, b));

// ---------------------------------------------------------------------------------------------
// Applying actions

export function act(state: Guilds, a: Action): Guilds {
  if (!isLegal(state, a)) throw new Error(`Illegal action ${JSON.stringify(a)}`);
  return apply(state, a);
}

function influence(g: Guilds, p: number, guild: Guild) {
  const pl = g.ps[p]!;
  if (pl.influence[guild] >= MAX_INFLUENCE) return;
  pl.influence[guild]++;
  g.log.push({ k: 'influence', p, guild, level: pl.influence[guild] });
  if (pl.influence[guild] >= INFLUENCE_VP && !pl.marks.includes(guild)) {
    pl.marks.push(guild);
    pl.vp++;
  }
  const holder = g.alliance[guild];
  if (
    pl.influence[guild] >= ALLIANCE_AT &&
    holder !== p &&
    (holder === null || pl.influence[guild] > g.ps[holder]!.influence[guild])
  ) {
    if (holder !== null) g.ps[holder]!.vp--;
    g.alliance[guild] = p;
    pl.vp++;
    g.log.push({ k: 'alliance', p, guild, from: holder });
  }
}

/** Gains an effect; troops go to the conflict when sent from a combat space. */
function gain(g: Guilds, p: number, e: Effect, combat: boolean) {
  const pl = g.ps[p]!;
  pl.coins += e.coins ?? 0;
  pl.amber += e.amber ?? 0;
  pl.vp += e.vp ?? 0;
  pl.bonus += e.persuasion ?? 0;
  const troops = Math.min(e.troops ?? 0, MAX_TROOPS - pl.garrison - pl.fighting);
  if (combat) pl.fighting += troops;
  else pl.garrison += troops;
  if (e.draw) drawCards(g, pl, e.draw);
  if (e.influence) influence(g, p, e.influence);
}

/** Applies an action already known to be legal (the AI's own simulations). */
export function apply(state: Guilds, a: Action): Guilds {
  const g = structuredClone(state);
  const p = currentPlayer(g);
  const pl = g.ps[p]!;
  switch (a.t) {
    case 'send': {
      const c = pl.hand.splice(a.card, 1)[0]!;
      pl.played.push(c);
      const sp = SPACES[a.space]!;
      pl.coins -= sp.cost?.coins ?? 0;
      pl.amber -= sp.cost?.amber ?? 0;
      pl.agents--;
      g.occupied[a.space] = p;
      pl.garrison -= a.deploy;
      pl.fighting += a.deploy;
      g.log.push({ k: 'send', p, card: c, space: a.space, deploy: a.deploy });
      gain(g, p, sp.gain, sp.combat);
      gain(g, p, card(c).agent, sp.combat);
      if (sp.guild) influence(g, p, sp.guild);
      nextTurn(g);
      break;
    }
    case 'reveal': {
      const hand = pl.hand.map(card);
      pl.persuasion = hand.reduce((s, c) => s + c.persuasion, 0) + pl.bonus;
      pl.swords = hand.reduce((s, c) => s + c.swords, 0);
      pl.played.push(...pl.hand);
      pl.hand = [];
      pl.revealed = true;
      g.log.push({ k: 'reveal', p, persuasion: pl.persuasion, swords: pl.swords });
      g.phase = 'buy';
      if (legalActions(g).length === 1) {
        g.phase = 'turn';
        nextTurn(g);
      }
      break;
    }
    case 'buy': {
      let c: number;
      if (a.slot >= RESERVE_SLOT) c = cardIndex(RESERVE[a.slot - RESERVE_SLOT]!.id);
      else {
        c = g.market[a.slot]!;
        g.market[a.slot] = g.marketDeck.shift() ?? null;
      }
      pl.persuasion -= card(c).cost;
      pl.discard.push(c);
      g.log.push({ k: 'buy', p, card: c });
      if (legalActions(g).length === 1) {
        g.phase = 'turn';
        nextTurn(g);
      }
      break;
    }
    case 'done':
      g.phase = 'turn';
      nextTurn(g);
      break;
  }
  return g;
}

/** The next player still to reveal, or the end of the round. */
function nextTurn(g: Guilds) {
  for (let k = 1; k <= g.players; k++) {
    const q = (g.turn + k) % g.players;
    if (!g.ps[q]!.revealed) {
      g.turn = q;
      return;
    }
  }
  endRound(g);
}

function reward(g: Guilds, p: number, e: Effect) {
  const pl = g.ps[p]!;
  pl.coins += e.coins ?? 0;
  pl.amber += e.amber ?? 0;
  pl.vp += e.vp ?? 0;
  pl.garrison = Math.min(MAX_TROOPS - pl.fighting, pl.garrison + (e.troops ?? 0));
}

function endRound(g: Guilds) {
  const conflict = conflictOf(g);
  const strengths = g.ps.map(strength);
  // Places by strength; players tied share the reward of the place below.
  const places: (number | null)[] = g.ps.map(() => null);
  const levels = [...new Set(strengths.filter((s) => s > 0))].sort((a, b) => b - a);
  let pos = 0;
  for (const level of levels) {
    if (pos > 2) break;
    const tied = strengths.map((s, q) => (s === level ? q : -1)).filter((q) => q >= 0);
    const place = tied.length === 1 ? pos : pos + 1;
    if (place <= 2)
      for (const q of tied) {
        places[q] = place;
        reward(g, q, conflict.rewards[place]!);
      }
    pos += tied.length === 1 ? 1 : 2;
  }
  g.log.push({ k: 'conflict', id: g.conflicts[g.round - 1]!, strengths, places });
  for (const pl of g.ps) {
    pl.fighting = 0;
    pl.agents = AGENTS;
    pl.discard.push(...pl.played, ...pl.hand);
    pl.played = [];
    pl.hand = [];
    pl.revealed = false;
    pl.persuasion = 0;
    pl.swords = 0;
    pl.bonus = 0;
  }
  g.occupied = g.occupied.map(() => null);
  if (g.round >= MAX_ROUNDS || g.ps.some((pl) => pl.vp >= WIN_VP)) {
    finish(g);
    return;
  }
  g.round++;
  g.first = (g.first + 1) % g.players;
  g.turn = g.first;
  g.phase = 'turn';
  for (const pl of g.ps) drawCards(g, pl, HAND);
  g.log.push({ k: 'round', n: g.round, conflict: g.conflicts[g.round - 1]! });
}

function finish(g: Guilds) {
  const key = (pl: Player) => pl.vp * 1000 + pl.amber * 10 + pl.coins;
  const best = Math.max(...g.ps.map(key));
  g.winners = g.ps.map((pl, q) => (key(pl) === best ? q : -1)).filter((q) => q >= 0);
  g.phase = 'over';
  g.log.push({ k: 'end', winners: g.winners });
}

// ---------------------------------------------------------------------------------------------
// Validation

export function isValidGuilds(d: unknown): d is Guilds {
  if (typeof d !== 'object' || d === null) return false;
  const g = d as Guilds;
  if (![2, 3, 4].includes(g.players)) return false;
  if (!Array.isArray(g.rng) || g.rng.length !== 4) return false;
  if (!['turn', 'buy', 'over'].includes(g.phase)) return false;
  if (!Array.isArray(g.occupied) || g.occupied.length !== SPACES.length) return false;
  if (!Array.isArray(g.market) || g.market.length !== MARKET_ROW) return false;
  if (!Array.isArray(g.conflicts) || g.conflicts.length !== CONFLICTS.length) return false;
  if (!Array.isArray(g.ps) || g.ps.length !== g.players) return false;
  const ok = (c: unknown) =>
    Number.isInteger(c) && (c as number) >= 0 && (c as number) < ALL_CARDS.length;
  for (const pl of g.ps) {
    for (const pile of [pl.deck, pl.hand, pl.played, pl.discard])
      if (!Array.isArray(pile) || !pile.every(ok)) return false;
    if (
      ![pl.coins, pl.amber, pl.garrison, pl.fighting, pl.agents].every(
        (x) => Number.isInteger(x) && x >= 0,
      )
    )
      return false;
    if (pl.garrison + pl.fighting > MAX_TROOPS) return false;
    if (!GUILDS.every((k) => Number.isInteger(pl.influence?.[k]))) return false;
  }
  const market = [...g.market.filter((c) => c !== null), ...g.marketDeck] as number[];
  const bought = g.ps
    .flatMap((pl) => [...pl.deck, ...pl.hand, ...pl.played, ...pl.discard])
    .filter((c) => MARKET_CARDS.some((m) => cardIndex(m.id) === c));
  if (new Set([...market, ...bought]).size !== market.length + bought.length) return false;
  return Array.isArray(g.log) && Array.isArray(g.winners);
}
