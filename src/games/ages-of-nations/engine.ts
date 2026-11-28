/**
 * Ages of Nations rules (pure): a civilization card engine for 2–4 players. On a turn a nation
 * spends civil and military actions: take cards from the row (technologies, governments, wonders,
 * leaders, boons), grow its population, build and upgrade farms, mines, labs, temples, theaters
 * and barracks, build wonder stages. At the end of its turn it produces, eats, makes science and
 * culture, and pays for unhappiness. After each round an event of the current age strikes —
 * usually the weakest or rewards the strongest — and the row slides. Three ages of cards; when
 * the last age runs out the most culture wins. Deck and event order come from the seeded
 * generator stored in the state.
 */
import { Rng, type RngState } from '../../core/game-engine/random';
import {
  BUILD_COST,
  CARDS,
  CONTENT,
  EAT_EVERY,
  EVENTS,
  GROW_BASE,
  KINDS,
  MAX_ROUNDS,
  ROUNDS_PER_AGE,
  MAX_WORKERS,
  OUTPUT,
  ROW,
  ROW_COSTS,
  SLIDE,
  START_GOV,
  STARVE_CULTURE,
  URBAN,
  type CardDef,
  type EventId,
  type Gov,
  type Kind,
  type Stat,
  type Yield,
} from './world';

export interface Nation {
  /** Workers per kind at levels 1–3. */
  workers: Record<Kind, [number, number, number]>;
  idle: number;
  known: Record<Kind, number>;
  gov: Gov;
  govCard: number | null;
  food: number;
  ore: number;
  science: number;
  culture: number;
  leader: number | null;
  /** Wonders completed (card indices) and the one being built with its stages done. */
  wonders: number[];
  building: { card: number; done: number } | null;
  civil: number;
  military: number;
}
export type LogEntry =
  | { k: 'take'; p: number; card: number }
  | { k: 'grow'; p: number }
  | { k: 'build'; p: number; kind: Kind; level: number }
  | { k: 'upgrade'; p: number; kind: Kind; to: number }
  | { k: 'stage'; p: number; card: number; done: boolean }
  | { k: 'turn'; p: number; made: Yield; ate: number; unrest: number }
  | { k: 'event'; id: EventId; hit: number[] }
  | { k: 'age'; age: number }
  | { k: 'round'; r: number }
  | { k: 'end'; winners: number[] };

export interface Ages {
  seed: number;
  rng: RngState;
  players: number;
  round: number;
  age: number;
  turn: number;
  phase: 'turn' | 'over';
  row: (number | null)[];
  decks: number[][];
  events: EventId[][];
  ns: Nation[];
  winners: number[];
  log: LogEntry[];
}

export type Action =
  | { t: 'take'; slot: number }
  | { t: 'grow' }
  | { t: 'build'; kind: Kind; level: number }
  | { t: 'upgrade'; kind: Kind; from: number; to: number }
  | { t: 'stage' }
  | { t: 'end' };

export const card = (i: number): CardDef => CARDS[i]!;
const zeroWorkers = (): Record<Kind, [number, number, number]> => ({
  farm: [0, 0, 0],
  mine: [0, 0, 0],
  lab: [0, 0, 0],
  temple: [0, 0, 0],
  theater: [0, 0, 0],
  barracks: [0, 0, 0],
});

export function newAges(players: number, seed: number): Ages {
  const rng = new Rng(seed >>> 0);
  const decks = [1, 2, 3].map((age) =>
    rng.shuffle(CARDS.map((c, i) => (c.age === age ? i : -1)).filter((i) => i >= 0)),
  );
  const events = [1, 2, 3].map((age) =>
    rng.shuffle(EVENTS.filter((e) => e.age === age).map((e) => e.id)),
  );
  const row = decks[0]!.splice(0, ROW);
  const g: Ages = {
    seed: seed >>> 0,
    rng: rng.state,
    players,
    round: 1,
    age: 1,
    turn: 0,
    phase: 'turn',
    row,
    decks,
    events,
    ns: Array.from({ length: players }, () => {
      const w = zeroWorkers();
      w.farm[0] = 2;
      w.mine[0] = 2;
      w.lab[0] = 1;
      w.temple[0] = 1;
      w.barracks[0] = 1;
      return {
        workers: w,
        idle: 1,
        known: { farm: 1, mine: 1, lab: 1, temple: 1, theater: 1, barracks: 1 },
        gov: { ...START_GOV },
        govCard: null,
        food: 2,
        ore: 2,
        science: 0,
        culture: 0,
        leader: null,
        wonders: [],
        building: null,
        civil: START_GOV.civil,
        military: START_GOV.military,
      };
    }),
    winners: [],
    log: [{ k: 'round', r: 1 }],
  };
  return g;
}

// ---------------------------------------------------------------------------------------------
// Queries

export const currentPlayer = (g: Ages) => (g.phase === 'over' ? -1 : g.turn);
export const totalWorkers = (n: Nation) =>
  n.idle + KINDS.reduce((s, k) => s + n.workers[k].reduce((a, b) => a + b, 0), 0);
export const kindWorkers = (n: Nation, k: Kind) => n.workers[k].reduce((a, b) => a + b, 0);
const add = (y: Yield, z: Yield | undefined, times = 1) => {
  if (!z) return;
  for (const [k, v] of Object.entries(z)) y[k as Stat] = (y[k as Stat] ?? 0) + (v ?? 0) * times;
};
/** What a nation makes in a turn (before eating). */
export function output(n: Nation): Yield {
  const y: Yield = {};
  for (const k of KINDS) for (let l = 0; l < 3; l++) add(y, OUTPUT[k][l], n.workers[k][l]);
  if (n.leader !== null) add(y, card(n.leader).leader?.perTurn);
  for (const w of n.wonders) add(y, card(w).wonder!.perTurn);
  return y;
}
export const stat = (n: Nation, s: Stat) => output(n)[s] ?? 0;
export const eats = (n: Nation) => Math.floor(totalWorkers(n) / EAT_EVERY);
export const growCost = (n: Nation) => GROW_BASE + Math.floor(totalWorkers(n) / 4);
export const needHappy = (n: Nation) => Math.max(0, totalWorkers(n) - CONTENT);
export function buildCost(n: Nation, k: Kind, level: number) {
  const off = n.leader !== null ? (card(n.leader).leader?.buildDiscount?.[k] ?? 0) : 0;
  return Math.max(0, BUILD_COST[k][level - 1]! - off);
}
export function stageCost(n: Nation) {
  if (!n.building) return Infinity;
  const c = card(n.building.card).wonder!.stages[n.building.done]!;
  const off = n.leader !== null ? (card(n.leader).leader?.wonderDiscount ?? 0) : 0;
  return Math.max(0, c - off);
}
const actionsFor = (k: Kind) => (k === 'barracks' ? 'military' : 'civil');
const urbanOk = (n: Nation, k: Kind) => !URBAN.includes(k) || kindWorkers(n, k) < n.gov.limit;

function canTake(g: Ages, p: number, slot: number) {
  const i = g.row[slot];
  if (i === null || i === undefined) return false;
  const n = g.ns[p]!;
  if (n.civil < ROW_COSTS[slot]!) return false;
  const d = card(i);
  switch (d.type) {
    case 'tech':
      return n.science >= d.science! && n.known[d.tech!.kind] === d.tech!.level - 1;
    case 'gov':
      return n.science >= d.science! && n.govCard !== i;
    case 'wonder':
      return n.building === null;
    case 'leader':
    case 'boon':
      return true;
  }
}

// ---------------------------------------------------------------------------------------------
// Legal actions

export function legalActions(g: Ages): Action[] {
  const p = currentPlayer(g);
  if (p < 0) return [];
  const n = g.ns[p]!;
  const out: Action[] = [];
  for (let s = 0; s < ROW; s++) if (canTake(g, p, s)) out.push({ t: 'take', slot: s });
  if (n.civil >= 1 && n.food >= growCost(n) && totalWorkers(n) < MAX_WORKERS)
    out.push({ t: 'grow' });
  for (const k of KINDS) {
    const pool = actionsFor(k);
    if (n[pool] < 1) continue;
    for (let level = 1; level <= n.known[k]; level++) {
      if (n.idle > 0 && n.ore >= buildCost(n, k, level) && urbanOk(n, k))
        out.push({ t: 'build', kind: k, level });
      for (let from = 1; from < level; from++)
        if (n.workers[k][from - 1]! > 0 && n.ore >= buildCost(n, k, level) - buildCost(n, k, from))
          out.push({ t: 'upgrade', kind: k, from, to: level });
    }
  }
  if (n.building && n.civil >= 1 && n.ore >= stageCost(n)) out.push({ t: 'stage' });
  out.push({ t: 'end' });
  return out;
}

const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);
export const isLegal = (g: Ages, a: Action) => legalActions(g).some((b) => same(a, b));

// ---------------------------------------------------------------------------------------------
// Applying actions

export function act(state: Ages, a: Action): Ages {
  if (!isLegal(state, a)) throw new Error(`Illegal action ${JSON.stringify(a)}`);
  return apply(state, a);
}

/** Applies an action already known to be legal (the AI's own simulations). */
export function apply(state: Ages, a: Action): Ages {
  const g = structuredClone(state);
  const p = currentPlayer(g);
  const n = g.ns[p]!;
  switch (a.t) {
    case 'take': {
      const i = g.row[a.slot]!;
      const d = card(i);
      n.civil -= ROW_COSTS[a.slot]!;
      g.row[a.slot] = null;
      g.log.push({ k: 'take', p, card: i });
      switch (d.type) {
        case 'tech':
          n.science -= d.science!;
          n.known[d.tech!.kind] = d.tech!.level;
          break;
        case 'gov': {
          n.science -= d.science!;
          const used = { civil: n.gov.civil - n.civil, military: n.gov.military - n.military };
          n.gov = { ...d.gov! };
          n.govCard = i;
          n.civil = Math.max(0, n.gov.civil + leaderCivil(n) - used.civil);
          n.military = Math.max(0, n.gov.military - used.military);
          break;
        }
        case 'wonder':
          n.building = { card: i, done: 0 };
          break;
        case 'leader':
          if (n.leader !== null && card(n.leader).leader?.extraCivil)
            n.civil = Math.max(0, n.civil - 1);
          n.leader = i;
          if (d.leader?.extraCivil) n.civil += d.leader.extraCivil;
          break;
        case 'boon':
          gain(n, d.boon!);
          break;
      }
      break;
    }
    case 'grow':
      n.civil--;
      n.food -= growCost(n);
      n.idle++;
      g.log.push({ k: 'grow', p });
      break;
    case 'build':
      n[actionsFor(a.kind)]--;
      n.ore -= buildCost(n, a.kind, a.level);
      n.idle--;
      n.workers[a.kind][a.level - 1]!++;
      g.log.push({ k: 'build', p, kind: a.kind, level: a.level });
      break;
    case 'upgrade':
      n[actionsFor(a.kind)]--;
      n.ore -= buildCost(n, a.kind, a.to) - buildCost(n, a.kind, a.from);
      n.workers[a.kind][a.from - 1]!--;
      n.workers[a.kind][a.to - 1]!++;
      g.log.push({ k: 'upgrade', p, kind: a.kind, to: a.to });
      break;
    case 'stage': {
      const b = n.building!;
      n.civil--;
      n.ore -= stageCost(n);
      b.done++;
      const w = card(b.card).wonder!;
      const done = b.done >= w.stages.length;
      g.log.push({ k: 'stage', p, card: b.card, done });
      if (done) {
        n.wonders.push(b.card);
        gain(n, w.once ?? {});
        n.building = null;
      }
      break;
    }
    case 'end':
      endTurn(g, p);
      break;
  }
  return g;
}

const leaderCivil = (n: Nation) =>
  n.leader !== null ? (card(n.leader).leader?.extraCivil ?? 0) : 0;
function gain(n: Nation, y: Yield) {
  n.food += y.food ?? 0;
  n.ore += y.ore ?? 0;
  n.science += y.science ?? 0;
  n.culture += y.culture ?? 0;
}

function endTurn(g: Ages, p: number) {
  const n = g.ns[p]!;
  const made = output(n);
  const ate = eats(n);
  n.food += (made.food ?? 0) - ate;
  if (n.food < 0) {
    n.culture = Math.max(0, n.culture + n.food * STARVE_CULTURE);
    n.food = 0;
  }
  n.ore += made.ore ?? 0;
  n.science += made.science ?? 0;
  n.culture += made.culture ?? 0;
  const unrest = Math.max(0, needHappy(n) - (made.happiness ?? 0));
  n.culture = Math.max(0, n.culture - unrest);
  g.log.push({ k: 'turn', p, made, ate, unrest });
  n.civil = n.gov.civil + leaderCivil(n);
  n.military = n.gov.military;
  if (p === g.players - 1) endRound(g);
  else g.turn = p + 1;
}

/** Who is lowest or highest at something (ties all count). */
const extreme = (g: Ages, f: (n: Nation) => number, low: boolean) => {
  const vals = g.ns.map(f);
  const best = low ? Math.min(...vals) : Math.max(...vals);
  return vals.map((v, p) => (v === best ? p : -1)).filter((p) => p >= 0);
};

function event(g: Ages) {
  const id = g.events[g.age - 1]!.shift();
  if (!id) return;
  const all = g.ns.map((_, p) => p);
  const str = (n: Nation) => stat(n, 'strength');
  let hit: number[] = [];
  const each = (ps: number[], f: (n: Nation) => void) => ps.forEach((p) => f(g.ns[p]!));
  switch (id) {
    case 'raid':
      hit = extreme(g, str, true);
      each(hit, (n) => (n.ore = Math.max(0, n.ore - 3)));
      break;
    case 'harvest-fair':
      hit = all;
      each(hit, (n) => (n.food += 2));
      break;
    case 'feud':
      hit = extreme(g, str, false);
      each(hit, (n) => (n.culture += 2));
      break;
    case 'scholars':
      hit = extreme(g, (n) => kindWorkers(n, 'lab'), false);
      each(hit, (n) => (n.science += 2));
      break;
    case 'drought':
      hit = all;
      each(hit, (n) => (n.food = Math.max(0, n.food - 2)));
      break;
    case 'pilgrims':
      hit = extreme(g, (n) => stat(n, 'happiness'), false);
      each(hit, (n) => (n.culture += 2));
      break;
    case 'invasion':
      hit = extreme(g, str, true);
      each(hit, (n) => (n.culture = Math.max(0, n.culture - 4)));
      break;
    case 'market':
      hit = all;
      each(hit, (n) => (n.ore += 3));
      break;
    case 'arms':
      hit = extreme(g, str, false);
      each(hit, (n) => (n.culture += 3));
      break;
    case 'enlightenment':
      hit = extreme(g, (n) => stat(n, 'science'), false);
      each(hit, (n) => (n.culture += 3));
      break;
    case 'famine':
      hit = extreme(g, (n) => stat(n, 'food') - eats(n), true);
      each(hit, (n) => {
        if (n.idle > 0) n.idle--;
        else {
          for (const k of KINDS)
            for (let l = 0; l < 3; l++)
              if (n.workers[k][l]! > 0) {
                n.workers[k][l]!--;
                return;
              }
        }
      });
      break;
    case 'celebration':
      hit = all;
      each(hit, (n) => (n.culture += kindWorkers(n, 'temple')));
      break;
    case 'war':
      hit = extreme(g, str, true);
      each(hit, (n) => (n.culture = Math.max(0, n.culture - 6)));
      break;
    case 'boomtime':
      hit = all;
      each(hit, (n) => (n.ore += 4));
      break;
    case 'supremacy':
      hit = extreme(g, str, false);
      each(hit, (n) => (n.culture += 5));
      break;
    case 'golden':
      hit = all;
      each(hit, (n) => (n.culture += Math.floor(stat(n, 'happiness') / 2)));
      break;
    case 'unrest':
      hit = extreme(g, (n) => stat(n, 'happiness'), true);
      each(hit, (n) => (n.culture = Math.max(0, n.culture - 4)));
      break;
    case 'exposition':
      hit = extreme(g, (n) => kindWorkers(n, 'theater'), false);
      each(hit, (n) => (n.culture += 4));
      break;
  }
  g.log.push({ k: 'event', id, hit });
}

function draw(g: Ages): number | null {
  return g.decks[g.age - 1]!.shift() ?? null;
}

function endRound(g: Ages) {
  event(g);
  if (g.round >= MAX_ROUNDS) {
    finish(g);
    return;
  }
  g.round++;
  const age = 1 + Math.floor((g.round - 1) / ROUNDS_PER_AGE);
  if (age !== g.age) {
    g.age = age;
    g.log.push({ k: 'age', age });
  }
  // Slide: the leftmost cards leave, the rest move left, and the row refills from this age.
  const kept = g.row.slice(SLIDE).filter((c): c is number => c !== null);
  while (kept.length < ROW) {
    const c = draw(g);
    if (c === null) break;
    kept.push(c);
  }
  g.row = kept;
  while (g.row.length < ROW) g.row.push(null);
  g.turn = 0;
  g.log.push({ k: 'round', r: g.round });
}

function finish(g: Ages) {
  const best = Math.max(...g.ns.map((n) => n.culture));
  g.winners = g.ns.map((n, p) => (n.culture === best ? p : -1)).filter((p) => p >= 0);
  g.phase = 'over';
  g.log.push({ k: 'end', winners: g.winners });
}

// ---------------------------------------------------------------------------------------------
// Validation

export function isValidAges(d: unknown): d is Ages {
  if (typeof d !== 'object' || d === null) return false;
  const g = d as Ages;
  if (![2, 3, 4].includes(g.players)) return false;
  if (!Array.isArray(g.rng) || g.rng.length !== 4) return false;
  if (!['turn', 'over'].includes(g.phase)) return false;
  if (!Array.isArray(g.row) || g.row.length !== ROW) return false;
  if (!Array.isArray(g.decks) || g.decks.length !== 3) return false;
  if (!Array.isArray(g.events) || g.events.length !== 3) return false;
  if (!Array.isArray(g.ns) || g.ns.length !== g.players) return false;
  for (const n of g.ns) {
    if (
      ![n.food, n.ore, n.science, n.culture, n.idle, n.civil, n.military].every(
        (x) => Number.isInteger(x) && x >= 0,
      )
    )
      return false;
    if (
      !KINDS.every(
        (k) =>
          Array.isArray(n.workers?.[k]) &&
          n.workers[k].length === 3 &&
          n.workers[k].every((x) => Number.isInteger(x) && x >= 0),
      )
    )
      return false;
    if (!KINDS.every((k) => Number.isInteger(n.known?.[k]) && n.known[k] >= 1 && n.known[k] <= 3))
      return false;
    if (!KINDS.every((k) => n.workers[k].every((x, l) => x === 0 || l < n.known[k]))) return false;
    if (totalWorkers(n) > MAX_WORKERS) return false;
    if (!Array.isArray(n.wonders)) return false;
  }
  return Array.isArray(g.log) && Array.isArray(g.winners);
}
