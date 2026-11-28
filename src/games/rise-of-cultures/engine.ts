/**
 * Rise of Cultures rules (pure): a civilization game for 2–4 players on a hex land over eight
 * rounds. On a turn a player takes three actions: learn an advance, found a city with a settler,
 * activate a city (collect from the land around it, add a building, raise a wonder, recruit a
 * settler or an army), move units, or celebrate to lift a city's mood. Activating a city twice in
 * a round makes it less happy; angry cities cannot act. Armies that enter enemy spaces fight with
 * dice from the seeded generator stored in the state, and can take cities. After every round the
 * public objectives are checked. At the end, points come from city sizes, advances, wonders,
 * objectives and culture.
 */
import { Rng, type RngState } from '../../core/game-engine/random';
import {
  ACTIONS,
  ADJ,
  ADVANCES,
  ADVANCE_COST,
  ARMY_COST,
  BUILD_COST,
  BUILDINGS,
  CULTURE_PER_VP,
  HIT_EVERY,
  HOMES,
  HOME_SEATS,
  MAX_ARMIES,
  MAX_SETTLERS,
  MAX_SIZE,
  MOVE_STEPS,
  OBJECTIVES,
  OBJECTIVES_DEALT,
  OBJECTIVE_VP,
  POS,
  RESOURCES,
  ROUNDS,
  SETTLER_COST,
  START_RES,
  STORE,
  TERRAIN_POOL,
  WONDERS,
  WONDER_COST,
  WONDER_CULTURE,
  WONDER_VP,
  YIELD,
  distance,
  type Building,
  type ObjectiveId,
  type Res,
  type Terrain,
} from './world';

export type Mood = 0 | 1 | 2;
export interface City {
  at: number;
  buildings: Building[];
  /** 0 angry, 1 neutral, 2 happy. */
  mood: Mood;
  /** Activations this round. */
  activations: number;
  wonders: string[];
}
export type UnitKind = 'settler' | 'army';
export interface Unit {
  kind: UnitKind;
  at: number;
}
export interface Player {
  cities: City[];
  units: Unit[];
  res: Record<Res, number>;
  mood: number;
  culture: number;
  advances: string[];
  objectives: ObjectiveId[];
  battlesWon: number;
  home: number;
}
export type Focus = 'food' | 'wood' | 'ore' | 'ideas';
export const FOCI: Focus[] = ['food', 'wood', 'ore', 'ideas'];

export type Action =
  | { t: 'advance'; id: string }
  | { t: 'found'; at: number }
  | { t: 'collect'; at: number; focus: Focus }
  | { t: 'build'; at: number; b: Building }
  | { t: 'wonder'; at: number; w: string }
  | { t: 'recruit'; at: number; kind: UnitKind }
  | { t: 'celebrate'; at: number }
  | { t: 'move' }
  | { t: 'step'; from: number; to: number; kind: UnitKind }
  | { t: 'done' }
  | { t: 'pass' };

export interface Battle {
  attacker: number;
  defender: number;
  at: number;
  rolls: { a: number[]; d: number[] }[];
  won: boolean;
  city: boolean;
}
export type LogEntry =
  | { k: 'advance'; p: number; id: string }
  | { k: 'found'; p: number; at: number }
  | { k: 'collect'; p: number; at: number; got: Partial<Record<Res, number>> }
  | { k: 'build'; p: number; at: number; b: Building }
  | { k: 'wonder'; p: number; at: number; w: string }
  | { k: 'recruit'; p: number; at: number; kind: UnitKind }
  | { k: 'celebrate'; p: number; at: number; mood: Mood }
  | { k: 'mood'; p: number; at: number; mood: Mood }
  | { k: 'step'; p: number; from: number; to: number; kind: UnitKind; n: number }
  | { k: 'battle'; b: Battle }
  | { k: 'raze'; p: number; at: number; victim: number; settlers: number; city: boolean }
  | { k: 'objective'; p: number; id: ObjectiveId }
  | { k: 'round'; r: number }
  | { k: 'end'; winners: number[] };

export interface Rise {
  seed: number;
  rng: RngState;
  players: number;
  round: number;
  /** Seat whose turn it is and the seat that started the round. */
  turn: number;
  first: number;
  actions: number;
  phase: 'action' | 'move' | 'over';
  steps: number;
  terrain: Terrain[];
  objectives: ObjectiveId[];
  ps: Player[];
  log: LogEntry[];
  winners: number[];
}

export interface Score {
  cities: number;
  advances: number;
  wonders: number;
  objectives: number;
  culture: number;
  total: number;
}

const advance = (id: string) => ADVANCES.find((a) => a.id === id)!;
export const has = (pl: Player, id: string) => pl.advances.includes(id);
export const size = (c: City) => 1 + c.buildings.length;
export const armies = (pl: Player) => pl.units.filter((u) => u.kind === 'army').length;
export const settlers = (pl: Player) => pl.units.filter((u) => u.kind === 'settler').length;

export function newRise(players: number, seed: number): Rise {
  const rng = new Rng(seed >>> 0);
  const pool = rng.shuffle([...TERRAIN_POOL]);
  const terrain: Terrain[] = POS.map((_, s) => (HOMES.includes(s) ? 'plains' : pool.pop()!));
  const objectives = rng.shuffle([...OBJECTIVES]).slice(0, OBJECTIVES_DEALT);
  const seats = HOME_SEATS[players]!;
  const ps: Player[] = seats.map((h) => {
    const home = HOMES[h]!;
    return {
      cities: [{ at: home, buildings: [], mood: 1, activations: 0, wonders: [] }],
      units: [
        { kind: 'settler', at: home },
        { kind: 'army', at: home },
      ],
      res: { ...START_RES },
      mood: 1,
      culture: 0,
      advances: [],
      objectives: [],
      battlesWon: 0,
      home,
    };
  });
  return {
    seed: seed >>> 0,
    rng: rng.state,
    players,
    round: 1,
    turn: 0,
    first: 0,
    actions: ACTIONS,
    phase: 'action',
    steps: 0,
    terrain,
    objectives,
    ps,
    log: [{ k: 'round', r: 1 }],
    winners: [],
  };
}

// ---------------------------------------------------------------------------------------------
// Queries

export const currentPlayer = (g: Rise) => (g.phase === 'over' ? -1 : g.turn);
export const cityAt = (g: Rise, s: number): { p: number; c: City } | null => {
  for (let p = 0; p < g.players; p++) {
    const c = g.ps[p]!.cities.find((x) => x.at === s);
    if (c) return { p, c };
  }
  return null;
};
export const unitsAt = (g: Rise, p: number, s: number, kind?: UnitKind) =>
  g.ps[p]!.units.filter((u) => u.at === s && (!kind || u.kind === kind)).length;
const enemyUnits = (g: Rise, p: number, s: number) =>
  g.ps.reduce((n, pl, q) => (q === p ? n : n + pl.units.filter((u) => u.at === s).length), 0);
export const coastal = (g: Rise, s: number) => ADJ[s]!.some((x) => g.terrain[x] === 'water');
export const builtWonders = (g: Rise) => g.ps.flatMap((pl) => pl.cities.flatMap((c) => c.wonders));
const ownsWonder = (pl: Player, w: string) => pl.cities.some((c) => c.wonders.includes(w));

/** Pays a cost; ideas then gold stand in for food on advances, gold for anything. */
export function pay(
  res: Record<Res, number>,
  cost: Partial<Record<Res, number>>,
  ideasForFood = false,
): Record<Res, number> | null {
  const r = { ...res };
  let missing = 0;
  for (const k of RESOURCES) {
    const need = cost[k] ?? 0;
    const use = Math.min(need, r[k]);
    r[k] -= use;
    let short = need - use;
    if (k === 'food' && ideasForFood) {
      const i = Math.min(short, r.ideas);
      r.ideas -= i;
      short -= i;
    }
    missing += short;
  }
  if (missing > r.gold) return null;
  r.gold -= missing;
  return r;
}

const gain = (pl: Player, k: Res, n: number) => {
  pl.res[k] = Math.min(STORE, pl.res[k] + n);
};

export const advanceCost = (pl: Player) =>
  Math.max(1, ADVANCE_COST - (ownsWonder(pl, 'echoes') ? 1 : 0));
export const canLearn = (pl: Player, id: string) => {
  const a = advance(id);
  return !has(pl, id) && (!a.requires || has(pl, a.requires));
};
export const buildCost = (pl: Player): Partial<Record<Res, number>> =>
  has(pl, 'engineering') ? { food: 1, ore: 1 } : BUILD_COST;
export const unlocked = (pl: Player, b: Building) =>
  ADVANCES.some((a) => a.unlocks === b && has(pl, a.id));
export const celebrateCost = (pl: Player, c: City) =>
  Math.max(1, size(c) - (has(pl, 'monarchy') ? 1 : 0));
/** A city's size may not pass its owner's number of cities plus one. */
export const sizeCap = (pl: Player) => Math.min(MAX_SIZE, pl.cities.length + 1);

/** The spaces a city collects from, best first for a focus. */
export function collectSpaces(g: Rise, p: number, c: City, focus: Focus): number[] {
  const pl = g.ps[p]!;
  const order: Res[] = [focus, ...FOCI.filter((f) => f !== focus)];
  const yieldOf = (s: number): Res | undefined => {
    const t = g.terrain[s]!;
    if (t === 'barren' && has(pl, 'irrigation')) return 'food';
    return YIELD[t];
  };
  const spaces = [c.at, ...ADJ[c.at]!].filter((s) => {
    if (!yieldOf(s)) return false;
    if (s !== c.at && cityAt(g, s)) return false;
    return enemyUnits(g, p, s) === 0;
  });
  // The city's own space and one more per size point; happy cities one more, angry ones only one.
  const n = c.mood === 2 ? size(c) + 2 : c.mood === 0 ? 1 : size(c) + 1;
  return spaces
    .sort((a, b) => order.indexOf(yieldOf(a)!) - order.indexOf(yieldOf(b)!) || a - b)
    .slice(0, n);
}
export function collectYield(g: Rise, p: number, c: City, focus: Focus) {
  const pl = g.ps[p]!;
  const got: Partial<Record<Res, number>> = {};
  const add = (k: Res, v: number) => (got[k] = (got[k] ?? 0) + v);
  for (const s of collectSpaces(g, p, c, focus)) {
    const t = g.terrain[s]!;
    add(t === 'barren' ? 'food' : YIELD[t]!, 1);
  }
  if (c.buildings.includes('farm')) add('food', 1);
  if (c.buildings.includes('mine')) add('ore', 1);
  if (c.buildings.includes('market')) add('gold', 1);
  if (c.buildings.includes('port')) add('gold', 1);
  if (has(pl, 'currency')) add('gold', 1);
  if (c.wonders.includes('terraces')) add('food', 2);
  return got;
}

// ---------------------------------------------------------------------------------------------
// Legal actions

const canActivate = (c: City) => c.mood > 0;

export function legalActions(g: Rise): Action[] {
  const p = currentPlayer(g);
  if (p < 0) return [];
  const pl = g.ps[p]!;
  const out: Action[] = [];
  if (g.phase === 'move') {
    const froms = [...new Set(pl.units.map((u) => u.at))];
    for (const from of froms)
      for (const kind of ['army', 'settler'] as UnitKind[]) {
        if (!unitsAt(g, p, from, kind)) continue;
        for (const to of ADJ[from]!)
          if (canStep(g, p, from, to, kind)) out.push({ t: 'step', from, to, kind });
      }
    out.push({ t: 'done' });
    return out;
  }
  for (const a of ADVANCES)
    if (canLearn(pl, a.id) && pay(pl.res, { food: advanceCost(pl) }, true))
      out.push({ t: 'advance', id: a.id });
  for (const s of [...new Set(pl.units.filter((u) => u.kind === 'settler').map((u) => u.at))])
    if (canFound(g, s)) out.push({ t: 'found', at: s });
  for (const c of pl.cities) {
    if (canActivate(c)) {
      for (const focus of FOCI) out.push({ t: 'collect', at: c.at, focus });
      if (size(c) < sizeCap(pl) && pay(pl.res, buildCost(pl)))
        for (const b of BUILDINGS)
          if (unlocked(pl, b) && !c.buildings.includes(b) && (b !== 'port' || coastal(g, c.at)))
            out.push({ t: 'build', at: c.at, b });
      if (
        c.mood === 2 &&
        size(c) >= 3 &&
        c.wonders.length === 0 &&
        pl.culture >= WONDER_CULTURE &&
        pay(pl.res, WONDER_COST)
      ) {
        const taken = builtWonders(g);
        for (const w of WONDERS)
          if (has(pl, w.requires) && !taken.includes(w.id))
            out.push({ t: 'wonder', at: c.at, w: w.id });
      }
      if (settlers(pl) < MAX_SETTLERS && pay(pl.res, SETTLER_COST))
        out.push({ t: 'recruit', at: c.at, kind: 'settler' });
      if (armies(pl) < MAX_ARMIES && pay(pl.res, ARMY_COST))
        out.push({ t: 'recruit', at: c.at, kind: 'army' });
    }
    if (c.mood < 2 && pl.mood >= celebrateCost(pl, c)) out.push({ t: 'celebrate', at: c.at });
  }
  if (pl.units.length) out.push({ t: 'move' });
  out.push({ t: 'pass' });
  return out;
}

export function canFound(g: Rise, s: number) {
  if (g.terrain[s] === 'water') return false;
  return !g.ps.some((pl) => pl.cities.some((c) => distance(c.at, s) <= 1));
}

export function canStep(g: Rise, p: number, from: number, to: number, kind: UnitKind) {
  if (!ADJ[from]!.includes(to) || g.terrain[to] === 'water') return false;
  const city = cityAt(g, to);
  const hostile = enemyUnits(g, p, to) > 0 || (city !== null && city.p !== p);
  // Settlers never walk into enemies; armies may attack.
  return kind === 'army' || !hostile;
}

const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);
export const isLegal = (g: Rise, a: Action) => legalActions(g).some((b) => same(a, b));

// ---------------------------------------------------------------------------------------------
// Applying actions

export function act(state: Rise, a: Action): Rise {
  if (!isLegal(state, a)) throw new Error(`Illegal action ${JSON.stringify(a)}`);
  return apply(state, a);
}

function activate(g: Rise, p: number, c: City) {
  c.activations++;
  if (c.activations > 1 && c.mood > 0) {
    c.mood = (c.mood - 1) as Mood;
    g.log.push({ k: 'mood', p, at: c.at, mood: c.mood });
  }
}

/** Applies an action already known to be legal (the AI's own simulations). */
export function apply(state: Rise, a: Action): Rise {
  const g = structuredClone(state);
  const p = currentPlayer(g);
  const pl = g.ps[p]!;
  const city = (s: number) => pl.cities.find((c) => c.at === s)!;
  let spent = true;
  switch (a.t) {
    case 'advance': {
      pl.res = pay(pl.res, { food: advanceCost(pl) }, true)!;
      pl.advances.push(a.id);
      if (advance(a.id).token === 'mood') pl.mood++;
      else pl.culture++;
      if (a.id === 'philosophy' || has(pl, 'philosophy')) gain(pl, 'ideas', 1);
      g.log.push({ k: 'advance', p, id: a.id });
      break;
    }
    case 'found': {
      const k = pl.units.findIndex((u) => u.kind === 'settler' && u.at === a.at);
      pl.units.splice(k, 1);
      pl.cities.push({ at: a.at, buildings: [], mood: 1, activations: 0, wonders: [] });
      g.log.push({ k: 'found', p, at: a.at });
      break;
    }
    case 'collect': {
      const c = city(a.at);
      const got = collectYield(g, p, c, a.focus);
      for (const k of RESOURCES) if (got[k]) gain(pl, k, got[k]);
      g.log.push({ k: 'collect', p, at: a.at, got });
      activate(g, p, c);
      break;
    }
    case 'build': {
      const c = city(a.at);
      pl.res = pay(pl.res, buildCost(pl))!;
      c.buildings.push(a.b);
      if (a.b === 'academy') gain(pl, 'ideas', 2);
      if (a.b === 'temple') {
        pl.mood++;
        pl.culture++;
      }
      g.log.push({ k: 'build', p, at: a.at, b: a.b });
      activate(g, p, c);
      break;
    }
    case 'wonder': {
      const c = city(a.at);
      pl.res = pay(pl.res, WONDER_COST)!;
      pl.culture -= WONDER_CULTURE;
      c.wonders.push(a.w);
      g.log.push({ k: 'wonder', p, at: a.at, w: a.w });
      activate(g, p, c);
      break;
    }
    case 'recruit': {
      const c = city(a.at);
      pl.res = pay(pl.res, a.kind === 'army' ? ARMY_COST : SETTLER_COST)!;
      pl.units.push({ kind: a.kind, at: a.at });
      g.log.push({ k: 'recruit', p, at: a.at, kind: a.kind });
      activate(g, p, c);
      break;
    }
    case 'celebrate': {
      const c = city(a.at);
      pl.mood -= celebrateCost(pl, c);
      c.mood = (c.mood + 1) as Mood;
      g.log.push({ k: 'celebrate', p, at: a.at, mood: c.mood });
      break;
    }
    case 'move':
      g.phase = 'move';
      g.steps = MOVE_STEPS + (has(pl, 'roads') ? 1 : 0);
      spent = false;
      break;
    case 'step': {
      step(g, p, a.from, a.to, a.kind);
      g.steps--;
      spent = false;
      if (g.steps <= 0) {
        g.phase = 'action';
        spent = true;
      }
      break;
    }
    case 'done':
      g.phase = 'action';
      break;
    case 'pass':
      g.actions = 0;
      spent = false;
      break;
  }
  if (spent) g.actions--;
  if (g.phase === 'action' && g.actions <= 0) endTurn(g);
  return g;
}

function step(g: Rise, p: number, from: number, to: number, kind: UnitKind) {
  const pl = g.ps[p]!;
  const moving = pl.units.filter((u) => u.at === from && u.kind === kind);
  g.log.push({ k: 'step', p, from, to, kind, n: moving.length });
  const city = cityAt(g, to);
  const defenders = g.ps
    .map((q, i) => ({ i, n: q.units.filter((u) => u.at === to && u.kind === 'army').length }))
    .filter((x) => x.i !== p && x.n > 0);
  if (kind === 'army' && (defenders.length > 0 || (city && city.p !== p))) {
    const d = defenders[0]?.i ?? city!.p;
    const won = fight(g, p, d, from, to, moving.length, city && city.p === d ? city.c : null);
    if (!won) return;
  }
  for (const u of moving) u.at = to;
  if (kind === 'army') {
    // Undefended settlers are lost; an undefended city changes hands.
    for (let q = 0; q < g.players; q++) {
      if (q === p) continue;
      const before = g.ps[q]!.units.length;
      g.ps[q]!.units = g.ps[q]!.units.filter((u) => u.at !== to);
      const lost = before - g.ps[q]!.units.length;
      const k = g.ps[q]!.cities.findIndex((c) => c.at === to);
      if (k >= 0) {
        const [c] = g.ps[q]!.cities.splice(k, 1);
        c!.mood = 0;
        c!.activations = 0;
        pl.cities.push(c!);
        g.log.push({ k: 'raze', p, at: to, victim: q, settlers: lost, city: true });
      } else if (lost) g.log.push({ k: 'raze', p, at: to, victim: q, settlers: lost, city: false });
    }
  }
}

/** Dice battle; returns whether the attacker cleared the space. */
function fight(g: Rise, p: number, d: number, from: number, at: number, n: number, c: City | null) {
  const rng = Rng.from(g.rng);
  const att = g.ps[p]!;
  const def = g.ps[d]!;
  let a = n;
  let dn = def.units.filter((u) => u.at === at && u.kind === 'army').length;
  // A fortress (and the Iron Bulwark) adds defending dice even with no army.
  const walls =
    (c?.buildings.includes('fortress') ? 1 : 0) + (c?.wonders.includes('bulwark') ? 2 : 0);
  const rolls: { a: number[]; d: number[] }[] = [];
  const die = (pl: Player) => 1 + rng.int(6) + (has(pl, 'steel') ? 1 : 0);
  // Rounds of dice until one side is gone; the walls fight in the first round only.
  for (let round = 0; a > 0 && dn + (round === 0 ? walls : 0) > 0 && round < 20; round++) {
    const ad = Array.from({ length: a }, () => die(att));
    const dd = Array.from({ length: dn + (round === 0 ? walls : 0) }, () => die(def));
    rolls.push({ a: ad, d: dd });
    const sum = (xs: number[]) => xs.reduce((t, x) => t + x, 0);
    dn = Math.max(0, dn - Math.floor(sum(ad) / HIT_EVERY));
    a = Math.max(0, a - Math.floor(sum(dd) / HIT_EVERY));
  }
  g.rng = rng.state;
  const won = a > 0 && dn === 0;
  // Remove the fallen.
  const lostA = n - a;
  const lostD = def.units.filter((u) => u.at === at && u.kind === 'army').length - dn;
  for (let k = 0; k < lostA; k++)
    att.units.splice(
      att.units.findIndex((u) => u.at === from && u.kind === 'army'),
      1,
    );
  for (let k = 0; k < lostD; k++)
    def.units.splice(
      def.units.findIndex((u) => u.at === at && u.kind === 'army'),
      1,
    );
  if (won) att.battlesWon++;
  else if (a === 0) def.battlesWon++;
  g.log.push({ k: 'battle', b: { attacker: p, defender: d, at, rolls, won, city: c !== null } });
  return won;
}

function endTurn(g: Rise) {
  g.phase = 'action';
  g.steps = 0;
  const next = (g.turn + 1) % g.players;
  if (next === g.first) {
    statusPhase(g);
    return;
  }
  g.turn = next;
  g.actions = ACTIONS;
}

export function meets(g: Rise, p: number, id: ObjectiveId): boolean {
  const pl = g.ps[p]!;
  switch (id) {
    case 'cities4':
      return pl.cities.length >= 4;
    case 'advances8':
      return pl.advances.length >= 8;
    case 'size5':
      return pl.cities.some((c) => size(c) >= 5);
    case 'battles2':
      return pl.battlesWon >= 2;
    case 'happy3':
      return pl.cities.filter((c) => c.mood === 2).length >= 3;
    case 'armies5':
      return armies(pl) >= 5;
    case 'kinds5':
      return new Set(pl.cities.flatMap((c) => c.buildings)).size >= 5;
    case 'rich':
      return RESOURCES.reduce((s, k) => s + pl.res[k], 0) >= 14;
    case 'wonder':
      return pl.cities.some((c) => c.wonders.length > 0);
    case 'spread':
      return pl.cities.some((c) => distance(c.at, pl.home) >= 4);
  }
}

function statusPhase(g: Rise) {
  g.ps.forEach((pl, p) => {
    for (const id of g.objectives)
      if (!pl.objectives.includes(id) && meets(g, p, id)) {
        pl.objectives.push(id);
        g.log.push({ k: 'objective', p, id });
      }
    if (ownsWonder(pl, 'startower')) pl.culture++;
    for (const c of pl.cities) c.activations = 0;
  });
  if (g.round >= ROUNDS) {
    finish(g);
    return;
  }
  g.round++;
  g.first = (g.first + 1) % g.players;
  g.turn = g.first;
  g.actions = ACTIONS;
  g.log.push({ k: 'round', r: g.round });
}

export function score(g: Rise, p: number): Score {
  const pl = g.ps[p]!;
  const s: Score = {
    cities: pl.cities.reduce((n, c) => n + size(c), 0),
    advances: Math.floor(pl.advances.length / 2),
    wonders: pl.cities.reduce((n, c) => n + c.wonders.length, 0) * WONDER_VP,
    objectives: pl.objectives.length * OBJECTIVE_VP,
    culture: Math.floor(pl.culture / CULTURE_PER_VP),
    total: 0,
  };
  s.total = s.cities + s.advances + s.wonders + s.objectives + s.culture;
  return s;
}
export const scoreAll = (g: Rise) => g.ps.map((_, p) => score(g, p));

function finish(g: Rise) {
  const key = (p: number) => score(g, p).total * 100 + g.ps[p]!.advances.length;
  const best = Math.max(...g.ps.map((_, p) => key(p)));
  g.winners = g.ps.map((_, p) => p).filter((p) => key(p) === best);
  g.phase = 'over';
  g.log.push({ k: 'end', winners: g.winners });
}

// ---------------------------------------------------------------------------------------------
// Validation

export function isValidRise(d: unknown): d is Rise {
  if (typeof d !== 'object' || d === null) return false;
  const g = d as Rise;
  if (![2, 3, 4].includes(g.players)) return false;
  if (!Array.isArray(g.rng) || g.rng.length !== 4) return false;
  if (!['action', 'move', 'over'].includes(g.phase)) return false;
  if (!Array.isArray(g.terrain) || g.terrain.length !== POS.length) return false;
  if (!Array.isArray(g.ps) || g.ps.length !== g.players) return false;
  if (!Number.isInteger(g.actions) || !Number.isInteger(g.steps)) return false;
  const okSpace = (s: unknown) =>
    Number.isInteger(s) && (s as number) >= 0 && (s as number) < POS.length;
  const seen = new Set<number>();
  for (const pl of g.ps) {
    if (
      !RESOURCES.every((k) => Number.isInteger(pl.res?.[k]) && pl.res[k] >= 0 && pl.res[k] <= STORE)
    )
      return false;
    if (
      !Number.isInteger(pl.mood) ||
      pl.mood < 0 ||
      !Number.isInteger(pl.culture) ||
      pl.culture < 0
    )
      return false;
    if (!Array.isArray(pl.cities) || !Array.isArray(pl.units) || !Array.isArray(pl.advances))
      return false;
    for (const c of pl.cities) {
      if (!okSpace(c.at) || seen.has(c.at) || g.terrain[c.at] === 'water') return false;
      seen.add(c.at);
      if (![0, 1, 2].includes(c.mood) || !Array.isArray(c.buildings) || size(c) > MAX_SIZE)
        return false;
    }
    if (!pl.units.every((u) => okSpace(u.at) && (u.kind === 'army' || u.kind === 'settler')))
      return false;
  }
  return Array.isArray(g.log) && Array.isArray(g.objectives) && Array.isArray(g.winners);
}
