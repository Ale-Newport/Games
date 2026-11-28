/**
 * Reef Dominion rules (pure): an asymmetric war game for 2–3 factions on twelve reefs. The
 * Shoal builds farms, forges and nurseries with kelp and scores as it builds; the Tide Court
 * must carry out a growing decree of cards — recruit, move, battle, build roosts — or fall into
 * turmoil, and scores for its roosts each evening; the Drift Alliance spreads sympathy with
 * supporter cards, revolts where it is loved and acts at night with its officers. Battles roll
 * two four-sided dice from the seeded generator stored in the state. First to 30 points wins
 * (or the most after 20 rounds).
 */
import { Rng, type RngState } from '../../core/game-engine/random';
import {
  ADJ,
  ALLIANCE_WARRIORS,
  CARDS_PER_SUIT,
  COURT_HOME,
  COURT_WARRIORS,
  DECREE,
  FACTIONS,
  HAND_LIMIT,
  MAX_ROUNDS,
  OFFICERS,
  REEFS,
  REMOVE_POINTS,
  ROOSTS,
  ROOST_POINTS,
  SHOAL_ACTIONS,
  SHOAL_COST,
  SHOAL_HOME,
  SHOAL_KINDS,
  SHOAL_POINTS,
  SHOAL_WARRIORS,
  SUITS,
  SUPPORTERS_CAP,
  SYMPATHY,
  SYMPATHY_COST,
  SYMPATHY_POINTS,
  WIN_POINTS,
  type Column,
  type Faction,
  type ShoalKind,
  type Suit,
} from './world';

export type Building =
  | { f: 'shoal'; kind: ShoalKind }
  | { f: 'court'; kind: 'roost' }
  | { f: 'alliance'; kind: 'base'; suit: Suit };
export interface Spot {
  warriors: Record<Faction, number>;
  buildings: Building[];
  sympathy: boolean;
}
export interface Side {
  faction: Faction;
  vp: number;
  hand: number[];
  /** Shoal */
  kelp: number;
  built: Record<ShoalKind, number>;
  recruited: boolean;
  /** Court: card ids per column (−1 is a vizier, any suit, never lost). */
  decree: Record<Column, number[]>;
  /** Alliance */
  supporters: number[];
  officers: number;
  tokens: number;
}
export type Phase = 'shoal' | 'decree' | 'resolve' | 'birdsong' | 'day' | 'evening' | 'over';

export type Action =
  | { t: 'move'; from: number; to: number; n: number }
  | { t: 'battle'; r: number; target: Faction }
  | { t: 'build'; r: number; kind: ShoalKind | 'roost' }
  | { t: 'recruit'; r: number }
  | { t: 'overwork'; r: number; card: number }
  | { t: 'extra'; card: number }
  | { t: 'decree'; card: number; col: Column }
  | { t: 'turmoil' }
  | { t: 'revolt'; r: number }
  | { t: 'spread'; r: number }
  | { t: 'mobilize'; card: number }
  | { t: 'train'; card: number }
  | { t: 'organize'; r: number }
  | { t: 'next' };

export type LogEntry =
  | { k: 'move'; f: Faction; from: number; to: number; n: number }
  | {
      k: 'battle';
      f: Faction;
      target: Faction;
      r: number;
      dice: [number, number];
      dealt: number;
      took: number;
    }
  | { k: 'build'; f: Faction; r: number; kind: string; vp: number }
  | { k: 'recruit'; f: Faction; n: number }
  | { k: 'kelp'; n: number }
  | { k: 'decree'; card: number; col: Column }
  | { k: 'turmoil'; lost: number }
  | { k: 'roosts'; vp: number }
  | { k: 'revolt'; r: number; removed: number }
  | { k: 'spread'; r: number; vp: number }
  | { k: 'outrage'; f: Faction; r: number; paid: boolean }
  | { k: 'mobilize'; n: number }
  | { k: 'train' }
  | { k: 'organize'; r: number; vp: number }
  | { k: 'removed'; f: Faction; by: Faction; r: number; what: string }
  | { k: 'round'; n: number }
  | { k: 'end'; winners: number[]; by: 'points' | 'rounds' };

export interface Reef {
  seed: number;
  rng: RngState;
  players: number;
  sides: Side[];
  spots: Spot[];
  deck: number[];
  discard: number[];
  turn: number;
  phase: Phase;
  round: number;
  /** Shoal actions left, Alliance operations left. */
  left: number;
  /** Court: cards added to the decree this turn, and where its resolution stands. */
  added: number;
  cursor: { col: number; idx: number };
  log: LogEntry[];
  winners: number[];
}

export const suitOf = (card: number): Suit => SUITS[Math.floor(card / CARDS_PER_SUIT)]!;
const none = (): Record<Faction, number> => ({ shoal: 0, court: 0, alliance: 0 });

function draw(g: Reef): number | null {
  if (!g.deck.length && g.discard.length) {
    const rng = Rng.from(g.rng);
    g.deck = rng.shuffle(g.discard);
    g.discard = [];
    g.rng = rng.state;
  }
  return g.deck.shift() ?? null;
}
const drawTo = (g: Reef, s: Side, n: number) => {
  for (let k = 0; k < n; k++) {
    const c = draw(g);
    if (c !== null) s.hand.push(c);
  }
};

export function newReef(players: number, seed: number): Reef {
  const rng = new Rng(seed >>> 0);
  const deck = rng.shuffle(Array.from({ length: CARDS_PER_SUIT * SUITS.length }, (_, i) => i));
  const spots: Spot[] = REEFS.map(() => ({ warriors: none(), buildings: [], sympathy: false }));
  const g: Reef = {
    seed: seed >>> 0,
    rng: rng.state,
    players,
    sides: FACTIONS.slice(0, players).map((faction) => ({
      faction,
      vp: 0,
      hand: [],
      kelp: 0,
      built: { farm: 0, forge: 0, nursery: 0 },
      recruited: false,
      decree: { recruit: [], move: [], battle: [], build: [] },
      supporters: [],
      officers: 0,
      tokens: 0,
    })),
    spots,
    deck,
    discard: [],
    turn: 0,
    phase: 'shoal',
    round: 1,
    left: 0,
    added: 0,
    cursor: { col: 0, idx: 0 },
    log: [{ k: 'round', n: 1 }],
    winners: [],
  };
  // The Shoal: a warrior on every reef but the Court's corner, and one building of each kind
  // around its home.
  REEFS.forEach((_, r) => {
    if (r !== COURT_HOME) spots[r]!.warriors.shoal = 1;
  });
  const shoal = g.sides[0]!;
  const homes: [number, ShoalKind][] = [
    [SHOAL_HOME, 'farm'],
    [ADJ[SHOAL_HOME]![0]!, 'forge'],
    [ADJ[SHOAL_HOME]![1]!, 'nursery'],
  ];
  for (const [r, kind] of homes) {
    spots[r]!.buildings.push({ f: 'shoal', kind });
    shoal.built[kind] = 1;
  }
  // The Court: a roost and six warriors in the far corner, two viziers in its decree.
  spots[COURT_HOME]!.buildings.push({ f: 'court', kind: 'roost' });
  spots[COURT_HOME]!.warriors.court = 6;
  const court = g.sides[1]!;
  court.decree.recruit.push(-1);
  court.decree.move.push(-1);
  for (const s of g.sides) drawTo(g, s, 3);
  if (players > 2) {
    const alliance = g.sides[2]!;
    for (let k = 0; k < 3; k++) {
      const c = draw(g);
      if (c !== null) alliance.supporters.push(c);
    }
  }
  begin(g);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Queries

export const currentPlayer = (g: Reef) => (g.phase === 'over' ? -1 : g.turn);
export const seatOf = (g: Reef, f: Faction) => g.sides.findIndex((s) => s.faction === f);
export const presence = (g: Reef, r: number, f: Faction) =>
  g.spots[r]!.warriors[f] + g.spots[r]!.buildings.filter((b) => b.f === f).length;
/** Who rules a reef: most warriors and buildings; the Court wins ties it is part of. */
export function ruler(g: Reef, r: number): Faction | null {
  let best = 0;
  let who: Faction[] = [];
  for (const s of g.sides) {
    const n = presence(g, r, s.faction);
    if (n > best) {
      best = n;
      who = [s.faction];
    } else if (n === best && n > 0) who.push(s.faction);
  }
  if (best === 0) return null;
  if (who.length === 1) return who[0]!;
  return who.includes('court') ? 'court' : null;
}
export const freeSlots = (g: Reef, r: number) => REEFS[r]!.slots - g.spots[r]!.buildings.length;
const count = (g: Reef, f: Faction, kind: string) =>
  g.spots.reduce((n, s) => n + s.buildings.filter((b) => b.f === f && b.kind === kind).length, 0);
export const roosts = (g: Reef) => count(g, 'court', 'roost');
export const warriorsOut = (g: Reef, f: Faction) => g.spots.reduce((n, s) => n + s.warriors[f], 0);
const SUPPLY: Record<Faction, number> = {
  shoal: SHOAL_WARRIORS,
  court: COURT_WARRIORS,
  alliance: ALLIANCE_WARRIORS,
};
export const supply = (g: Reef, f: Faction) => SUPPLY[f] - warriorsOut(g, f);
export const bases = (g: Reef) =>
  g.spots.flatMap((s) =>
    s.buildings.filter((b): b is Extract<Building, { kind: 'base' }> => b.kind === 'base'),
  );
const suitMatch = (card: number, r: number) => card < 0 || suitOf(card) === REEFS[r]!.suit;
export const spreadCost = (g: Reef, r: number) => {
  const al = g.sides[2]!;
  const others = g.sides.reduce(
    (n, s) => (s.faction === 'alliance' ? n : Math.max(n, g.spots[r]!.warriors[s.faction])),
    0,
  );
  return (SYMPATHY_COST[al.tokens] ?? 99) + (others >= 3 ? 1 : 0);
};
/** One card of each suit in a hand: cards of a suit are interchangeable. */
const bySuit = (hand: number[]) =>
  SUITS.flatMap((suit) => hand.filter((c) => suitOf(c) === suit).slice(0, 1));
const supportersOf = (al: Side, suit: Suit) => al.supporters.filter((c) => suitOf(c) === suit);

/** The decree card the Court must carry out now, and its column. */
export function decreeCard(g: Reef): { col: Column; card: number } | null {
  const court = g.sides[1]!;
  for (let col = g.cursor.col; col < DECREE.length; col++) {
    const cards = court.decree[DECREE[col]!];
    const idx = col === g.cursor.col ? g.cursor.idx : 0;
    if (idx < cards.length) return { col: DECREE[col]!, card: cards[idx]! };
  }
  return null;
}

function moveOptions(g: Reef, f: Faction, from: number, ok: (to: number) => boolean): Action[] {
  const w = g.spots[from]!.warriors[f];
  if (w === 0) return [];
  const out: Action[] = [];
  for (const to of ADJ[from]!) {
    if (!ok(to)) continue;
    const rf = ruler(g, from);
    const rt = ruler(g, to);
    if (rf !== f && rt !== f) continue;
    for (const n of [...new Set([1, Math.ceil(w / 2), w])]) out.push({ t: 'move', from, to, n });
  }
  return out;
}
function battleOptions(g: Reef, f: Faction, r: number): Action[] {
  if (g.spots[r]!.warriors[f] === 0) return [];
  return g.sides
    .filter((s) => s.faction !== f)
    .filter(
      (s) => presence(g, r, s.faction) > 0 || (s.faction === 'alliance' && g.spots[r]!.sympathy),
    )
    .map((s) => ({ t: 'battle', r, target: s.faction }) as Action);
}

export function legalActions(g: Reef): Action[] {
  const p = currentPlayer(g);
  if (p < 0) return [];
  const side = g.sides[p]!;
  const out: Action[] = [];
  const reefs = REEFS.map((_, r) => r);
  switch (g.phase) {
    case 'shoal': {
      for (const r of reefs) {
        out.push(...moveOptions(g, 'shoal', r, () => true));
        out.push(...battleOptions(g, 'shoal', r));
        if (ruler(g, r) === 'shoal' && freeSlots(g, r) > 0)
          for (const kind of SHOAL_KINDS)
            if (side.built[kind] < 6 && side.kelp >= SHOAL_COST[side.built[kind]]!)
              out.push({ t: 'build', r, kind });
      }
      if (!side.recruited && count(g, 'shoal', 'nursery') > 0 && supply(g, 'shoal') > 0)
        out.push({ t: 'recruit', r: -1 });
      for (const card of bySuit(side.hand)) {
        const farm = reefs.find(
          (r) =>
            suitMatch(card, r) &&
            g.spots[r]!.buildings.some((b) => b.f === 'shoal' && b.kind === 'farm'),
        );
        if (farm !== undefined) out.push({ t: 'overwork', r: farm, card });
        if (suitOf(card) === 'tide') out.push({ t: 'extra', card });
      }
      out.push({ t: 'next' });
      return out;
    }
    case 'decree': {
      if (side.hand.length && g.added < 2)
        for (const card of bySuit(side.hand))
          for (const col of DECREE) out.push({ t: 'decree', card, col });
      if (g.added >= 1 || side.hand.length === 0) out.push({ t: 'next' });
      return out;
    }
    case 'resolve': {
      const d = decreeCard(g);
      if (!d) return [{ t: 'next' }];
      for (const r of reefs) {
        if (!suitMatch(d.card, r)) continue;
        if (d.col === 'recruit') {
          if (g.spots[r]!.buildings.some((b) => b.kind === 'roost') && supply(g, 'court') > 0)
            out.push({ t: 'recruit', r });
        } else if (d.col === 'move') out.push(...moveOptions(g, 'court', r, () => true));
        else if (d.col === 'battle') out.push(...battleOptions(g, 'court', r));
        else if (
          ruler(g, r) === 'court' &&
          freeSlots(g, r) > 0 &&
          !g.spots[r]!.buildings.some((b) => b.kind === 'roost') &&
          roosts(g) < ROOSTS
        )
          out.push({ t: 'build', r, kind: 'roost' });
      }
      if (!out.length) out.push({ t: 'turmoil' });
      return out;
    }
    case 'birdsong': {
      const anySym = g.spots.some((s) => s.sympathy);
      const placed = new Set(bases(g).map((b) => b.suit));
      for (const r of reefs) {
        const spot = g.spots[r]!;
        const suit = REEFS[r]!.suit;
        if (spot.sympathy && !placed.has(suit) && supportersOf(side, suit).length >= 2)
          out.push({ t: 'revolt', r });
        if (
          !spot.sympathy &&
          side.tokens < SYMPATHY &&
          (!anySym || ADJ[r]!.some((x) => g.spots[x]!.sympathy)) &&
          supportersOf(side, suit).length >= spreadCost(g, r)
        )
          out.push({ t: 'spread', r });
      }
      out.push({ t: 'next' });
      return out;
    }
    case 'day': {
      const placed = new Set(bases(g).map((b) => b.suit));
      const room = placed.size > 0 || side.supporters.length < SUPPORTERS_CAP;
      for (const card of bySuit(side.hand)) {
        if (room) out.push({ t: 'mobilize', card });
        if (placed.has(suitOf(card)) && side.officers < OFFICERS) out.push({ t: 'train', card });
      }
      out.push({ t: 'next' });
      return out;
    }
    case 'evening': {
      if (g.left > 0)
        for (const r of reefs) {
          out.push(...moveOptions(g, 'alliance', r, () => true));
          out.push(...battleOptions(g, 'alliance', r));
          if (g.spots[r]!.buildings.some((b) => b.kind === 'base') && supply(g, 'alliance') > 0)
            out.push({ t: 'recruit', r });
          if (g.spots[r]!.warriors.alliance > 0 && !g.spots[r]!.sympathy && side.tokens < SYMPATHY)
            out.push({ t: 'organize', r });
        }
      out.push({ t: 'next' });
      return out;
    }
    case 'over':
      return [];
  }
}

const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);
export const isLegal = (g: Reef, a: Action) => legalActions(g).some((b) => same(a, b));

// ---------------------------------------------------------------------------------------------
// Applying actions

export function act(state: Reef, a: Action): Reef {
  if (!isLegal(state, a)) throw new Error(`Illegal action ${JSON.stringify(a)}`);
  return apply(state, a);
}

const score = (g: Reef, f: Faction, n: number) => {
  const s = g.sides[seatOf(g, f)]!;
  s.vp = Math.max(0, s.vp + n);
  if (s.vp >= WIN_POINTS && g.phase !== 'over') {
    g.phase = 'over';
    g.winners = [seatOf(g, f)];
    g.log.push({ k: 'end', winners: g.winners, by: 'points' });
  }
};

/** A faction that removes sympathy or walks into it must give the Alliance a matching card. */
function outrage(g: Reef, f: Faction, r: number) {
  const ai = seatOf(g, 'alliance');
  if (ai < 0 || f === 'alliance') return;
  const side = g.sides[seatOf(g, f)]!;
  const al = g.sides[ai]!;
  const k = side.hand.findIndex((c) => suitOf(c) === REEFS[r]!.suit);
  if (k >= 0) al.supporters.push(side.hand.splice(k, 1)[0]!);
  else {
    const c = draw(g);
    if (c !== null) al.supporters.push(c);
  }
  g.log.push({ k: 'outrage', f, r, paid: k >= 0 });
}

function removeBuilding(g: Reef, r: number, b: Building, by: Faction) {
  const spot = g.spots[r]!;
  spot.buildings.splice(spot.buildings.indexOf(b), 1);
  if (b.f === 'shoal') g.sides[0]!.built[b.kind]--;
  if (b.kind === 'base') {
    // A lost base costs the Alliance its supporters of that suit and half its officers.
    const al = g.sides[2]!;
    const keep = al.supporters.filter((c) => suitOf(c) !== b.suit);
    g.discard.push(...al.supporters.filter((c) => suitOf(c) === b.suit));
    al.supporters = keep;
    al.officers = Math.floor(al.officers / 2);
  }
  g.log.push({ k: 'removed', f: b.f, by, r, what: b.kind });
  score(g, by, REMOVE_POINTS);
}

/** Hits on a faction at a reef: warriors first, then buildings, then sympathy. */
function hit(g: Reef, f: Faction, r: number, hits: number, by: Faction) {
  const spot = g.spots[r]!;
  const w = Math.min(hits, spot.warriors[f]);
  spot.warriors[f] -= w;
  let left = hits - w;
  while (left > 0 && !isOver(g)) {
    const b = [...spot.buildings].reverse().find((x) => x.f === f);
    if (b) removeBuilding(g, r, b, by);
    else if (f === 'alliance' && spot.sympathy) {
      spot.sympathy = false;
      g.sides[2]!.tokens--;
      g.log.push({ k: 'removed', f, by, r, what: 'sympathy' });
      score(g, by, REMOVE_POINTS);
      outrage(g, by, r);
    } else break;
    left--;
  }
}

function battle(g: Reef, att: Faction, def: Faction, r: number) {
  const rng = Rng.from(g.rng);
  const a = rng.int(4);
  const b = rng.int(4);
  g.rng = rng.state;
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  const spot = g.spots[r]!;
  // The Alliance fights as guerrillas: it deals the higher die when defending.
  let dealt = Math.min(def === 'alliance' ? lo : hi, spot.warriors[att]);
  const took = Math.min(def === 'alliance' ? hi : lo, spot.warriors[def]);
  if (spot.warriors[def] === 0) dealt++;
  hit(g, att, r, took, def);
  hit(g, def, r, dealt, att);
  g.log.push({ k: 'battle', f: att, target: def, r, dice: [a, b], dealt, took });
}

function move(g: Reef, f: Faction, from: number, to: number, n: number) {
  g.spots[from]!.warriors[f] -= n;
  g.spots[to]!.warriors[f] += n;
  g.log.push({ k: 'move', f, from, to, n });
  if (g.spots[to]!.sympathy) outrage(g, f, to);
}

function discard(g: Reef, side: Side, card: number) {
  side.hand.splice(side.hand.indexOf(card), 1);
  g.discard.push(card);
}

/** Whether scoring ended the game (a function, so the phase checks are not narrowed). */
const isOver = (g: Reef) => g.phase === 'over';

/** Applies an action already known to be legal (the AI's own simulations). */
export function apply(state: Reef, a: Action): Reef {
  const g = structuredClone(state);
  const p = currentPlayer(g);
  const side = g.sides[p]!;
  const f = side.faction;
  switch (g.phase) {
    case 'shoal': {
      switch (a.t) {
        case 'move':
          move(g, f, a.from, a.to, a.n);
          break;
        case 'battle':
          battle(g, f, a.target, a.r);
          break;
        case 'build': {
          const kind = a.kind as ShoalKind;
          side.kelp -= SHOAL_COST[side.built[kind]]!;
          g.spots[a.r]!.buildings.push({ f: 'shoal', kind });
          const vp = SHOAL_POINTS[kind][side.built[kind]]!;
          side.built[kind]++;
          g.log.push({ k: 'build', f, r: a.r, kind, vp });
          score(g, f, vp);
          break;
        }
        case 'recruit': {
          let n = 0;
          g.spots.forEach((s) => {
            for (const b of s.buildings)
              if (b.f === 'shoal' && b.kind === 'nursery' && supply(g, 'shoal') > 0) {
                s.warriors.shoal++;
                n++;
              }
          });
          side.recruited = true;
          g.log.push({ k: 'recruit', f, n });
          break;
        }
        case 'overwork':
          discard(g, side, a.card);
          side.kelp++;
          g.log.push({ k: 'kelp', n: 1 });
          break;
        case 'extra':
          discard(g, side, a.card);
          g.left++;
          break;
        case 'next':
          g.left = 0;
          break;
      }
      if (a.t !== 'extra' && a.t !== 'next') g.left--;
      if (!isOver(g) && g.left <= 0) evening(g);
      break;
    }
    case 'decree': {
      if (a.t === 'decree') {
        side.hand.splice(side.hand.indexOf(a.card), 1);
        side.decree[a.col].push(a.card);
        g.added++;
        g.log.push({ k: 'decree', card: a.card, col: a.col });
      }
      if (a.t === 'next' || g.added >= 2) {
        g.phase = 'resolve';
        g.cursor = { col: 0, idx: 0 };
        if (!decreeCard(g)) evening(g);
      }
      break;
    }
    case 'resolve': {
      if (a.t === 'turmoil') {
        const all = DECREE.flatMap((c) => side.decree[c]).filter((c) => c >= 0);
        g.discard.push(...all);
        for (const c of DECREE) side.decree[c] = side.decree[c].filter((x) => x < 0);
        g.log.push({ k: 'turmoil', lost: all.length });
        score(g, f, -all.length);
        if (!isOver(g)) evening(g);
        break;
      }
      if (a.t === 'recruit') {
        g.spots[a.r]!.warriors.court++;
        g.log.push({ k: 'recruit', f, n: 1 });
      } else if (a.t === 'move') move(g, f, a.from, a.to, a.n);
      else if (a.t === 'battle') battle(g, f, a.target, a.r);
      else if (a.t === 'build') {
        g.spots[a.r]!.buildings.push({ f: 'court', kind: 'roost' });
        g.log.push({ k: 'build', f, r: a.r, kind: 'roost', vp: 0 });
      }
      if (isOver(g)) break;
      // Next card of the decree.
      const d = decreeCard(g)!;
      const col = DECREE.indexOf(d.col);
      g.cursor = { col, idx: (col === g.cursor.col ? g.cursor.idx : 0) + 1 };
      if (!decreeCard(g)) evening(g);
      break;
    }
    case 'birdsong': {
      const al = side;
      if (a.t === 'revolt') {
        const suit = REEFS[a.r]!.suit;
        for (let k = 0; k < 2; k++) {
          const c = supportersOf(al, suit)[0]!;
          al.supporters.splice(al.supporters.indexOf(c), 1);
          g.discard.push(c);
        }
        const spot = g.spots[a.r]!;
        let removed = 0;
        for (const s of g.sides) {
          if (s.faction === 'alliance') continue;
          removed += spot.warriors[s.faction];
          spot.warriors[s.faction] = 0;
          for (const b of spot.buildings.filter((x) => x.f === s.faction))
            removeBuilding(g, a.r, b, 'alliance');
        }
        if (isOver(g)) break;
        if (freeSlots(g, a.r) > 0) spot.buildings.push({ f: 'alliance', kind: 'base', suit });
        const n = g.spots.filter((s, r) => s.sympathy && REEFS[r]!.suit === suit).length;
        spot.warriors.alliance += Math.min(n, supply(g, 'alliance'));
        al.officers = Math.min(OFFICERS, al.officers + 1);
        g.log.push({ k: 'revolt', r: a.r, removed });
      } else if (a.t === 'spread') {
        const suit = REEFS[a.r]!.suit;
        const cost = spreadCost(g, a.r);
        for (let k = 0; k < cost; k++) {
          const c = supportersOf(al, suit)[0]!;
          al.supporters.splice(al.supporters.indexOf(c), 1);
          g.discard.push(c);
        }
        g.spots[a.r]!.sympathy = true;
        const vp = SYMPATHY_POINTS[al.tokens]!;
        al.tokens++;
        g.log.push({ k: 'spread', r: a.r, vp });
        score(g, 'alliance', vp);
      } else g.phase = 'day';
      break;
    }
    case 'day': {
      if (a.t === 'mobilize') {
        side.hand.splice(side.hand.indexOf(a.card), 1);
        side.supporters.push(a.card);
        g.log.push({ k: 'mobilize', n: 1 });
      } else if (a.t === 'train') {
        discard(g, side, a.card);
        side.officers++;
        g.log.push({ k: 'train' });
      } else {
        g.phase = 'evening';
        g.left = side.officers;
      }
      break;
    }
    case 'evening': {
      if (a.t === 'next') {
        evening(g);
        break;
      }
      if (a.t === 'move') move(g, f, a.from, a.to, a.n);
      else if (a.t === 'battle') battle(g, f, a.target, a.r);
      else if (a.t === 'recruit') {
        g.spots[a.r]!.warriors.alliance++;
        g.log.push({ k: 'recruit', f, n: 1 });
      } else if (a.t === 'organize') {
        g.spots[a.r]!.warriors.alliance--;
        g.spots[a.r]!.sympathy = true;
        const vp = SYMPATHY_POINTS[side.tokens]!;
        side.tokens++;
        g.log.push({ k: 'organize', r: a.r, vp });
        score(g, 'alliance', vp);
      }
      g.left--;
      break;
    }
    case 'over':
      break;
  }
  // The end entry closes the log even when more happened in the same action.
  const end = g.log.findIndex((e) => e.k === 'end');
  if (end >= 0 && end < g.log.length - 1) g.log.push(g.log.splice(end, 1)[0]!);
  return g;
}

/** The end of a faction's turn: scoring, cards, and the next turn. */
function evening(g: Reef) {
  const side = g.sides[g.turn]!;
  if (side.faction === 'shoal') drawTo(g, side, 1 + (count(g, 'shoal', 'nursery') >= 3 ? 1 : 0));
  if (side.faction === 'court') {
    const vp = ROOST_POINTS[roosts(g)]!;
    g.log.push({ k: 'roosts', vp });
    score(g, 'court', vp);
    drawTo(g, side, 1 + (roosts(g) >= 3 ? 1 : 0) + (roosts(g) >= 6 ? 1 : 0));
  }
  if (side.faction === 'alliance') drawTo(g, side, 1 + bases(g).length);
  if (g.phase === 'over') return;
  while (side.hand.length > HAND_LIMIT) g.discard.push(side.hand.shift()!);
  g.turn = (g.turn + 1) % g.players;
  if (g.turn === 0) {
    if (g.round >= MAX_ROUNDS) {
      const best = Math.max(...g.sides.map((s) => s.vp));
      g.winners = g.sides.map((s, i) => (s.vp === best ? i : -1)).filter((i) => i >= 0);
      g.phase = 'over';
      g.log.push({ k: 'end', winners: g.winners, by: 'rounds' });
      return;
    }
    g.round++;
    g.log.push({ k: 'round', n: g.round });
  }
  begin(g);
}

/** The start of a faction's turn (its birdsong). */
function begin(g: Reef) {
  const side = g.sides[g.turn]!;
  if (side.faction === 'shoal') {
    const farms = count(g, 'shoal', 'farm');
    side.kelp += farms;
    if (farms) g.log.push({ k: 'kelp', n: farms });
    side.recruited = false;
    g.left = SHOAL_ACTIONS;
    g.phase = 'shoal';
  } else if (side.faction === 'court') {
    if (!side.hand.length) drawTo(g, side, 1);
    g.added = 0;
    g.phase = 'decree';
  } else g.phase = 'birdsong';
}

// ---------------------------------------------------------------------------------------------
// Validation

export function isValidReef(d: unknown): d is Reef {
  if (typeof d !== 'object' || d === null) return false;
  const g = d as Reef;
  if (![2, 3].includes(g.players)) return false;
  if (!Array.isArray(g.rng) || g.rng.length !== 4) return false;
  if (!['shoal', 'decree', 'resolve', 'birdsong', 'day', 'evening', 'over'].includes(g.phase))
    return false;
  if (!Array.isArray(g.spots) || g.spots.length !== REEFS.length) return false;
  if (!Array.isArray(g.sides) || g.sides.length !== g.players) return false;
  for (const [r, s] of g.spots.entries()) {
    if (!FACTIONS.every((f) => Number.isInteger(s.warriors?.[f]) && s.warriors[f] >= 0))
      return false;
    if (!Array.isArray(s.buildings) || s.buildings.length > REEFS[r]!.slots) return false;
  }
  let cards = g.deck.length + g.discard.length;
  for (const s of g.sides) {
    if (!Number.isInteger(s.vp) || s.vp < 0 || !Array.isArray(s.hand)) return false;
    cards += s.hand.length + s.supporters.length;
    cards += DECREE.reduce((n, c) => n + s.decree[c].filter((x) => x >= 0).length, 0);
  }
  if (cards !== CARDS_PER_SUIT * SUITS.length) return false;
  for (const f of FACTIONS) if (supply(g, f) < 0) return false;
  return Array.isArray(g.log) && Array.isArray(g.winners);
}
