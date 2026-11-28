/**
 * Stellar Expanse rules (pure): a space-empire game for 2–4 players over eight rounds on a galaxy
 * of 19 sectors. In turn, players take one action at a time until all have passed: explore a
 * neighbouring sector (revealing a tile, claiming it when unguarded), influence a sector, research
 * a technology, upgrade a ship blueprint, build a ship, or move a ship. Every action and every
 * sector held takes an influence disc off the track, and the discs off the track cost upkeep. At
 * the end of the round battles are fought wherever rivals (or the ancients and the core's guardian)
 * share a sector, rolling dice from the seeded generator stored in the state; then income comes in.
 * Points come from sectors held, destroyed enemies, battles won and technologies.
 */
import { Rng, type RngState } from '../../core/game-engine/random';
import {
  ADJ,
  ANCIENT,
  BASE_INITIATIVE,
  BATTLE_VP,
  CLASSES,
  CORE,
  CORE_SECTOR,
  CORNERS,
  DISCS,
  GUARDIAN,
  HOME_SECTOR,
  HOME_SEATS,
  KILL_VP,
  NPC_INITIATIVE,
  PART,
  PARTS,
  POS,
  RESOURCES,
  ROUNDS,
  SECTORS,
  SHIP_COST,
  SHIP_LIMIT,
  START_BLUEPRINTS,
  START_RES,
  TECHS,
  TECH_VP,
  UPKEEP,
  type Blueprint,
  type Part,
  type Production,
  type Sector,
  type ShipClass,
} from './world';

export interface Hex {
  explored: boolean;
  /** Index in SECTORS; −1 the core, −2 a home system. */
  tile: number;
  owner: number | null;
  ancients: number;
  guardian: boolean;
}
export interface Ship {
  owner: number;
  cls: ShipClass;
  at: number;
}
export interface Empire {
  res: Production;
  actions: number;
  passed: boolean;
  techs: string[];
  blueprints: Record<ShipClass, Blueprint>;
  vp: number;
  home: number;
}
export type Action =
  | { t: 'explore'; to: number }
  | { t: 'influence'; to: number }
  | { t: 'research'; tech: string }
  | { t: 'upgrade'; cls: ShipClass; slot: number; part: Part }
  | { t: 'build'; cls: ShipClass; at: number }
  | { t: 'move'; cls: ShipClass; from: number; to: number }
  | { t: 'pass' };

export type Side = number | 'npc';
export type LogEntry =
  | { k: 'explore'; p: number; at: number; tile: number; claimed: boolean }
  | { k: 'influence'; p: number; at: number }
  | { k: 'research'; p: number; tech: string }
  | { k: 'upgrade'; p: number; cls: ShipClass; slot: number; part: Part }
  | { k: 'build'; p: number; cls: ShipClass; at: number }
  | { k: 'move'; p: number; cls: ShipClass; from: number; to: number }
  | { k: 'pass'; p: number }
  | {
      k: 'battle';
      at: number;
      sides: Side[];
      winner: Side | null;
      losses: { side: Side; what: string }[];
    }
  | { k: 'income'; p: number; got: Production; upkeep: number; lost: number[] }
  | { k: 'round'; n: number }
  | { k: 'end'; winners: number[] };

export interface Stellar {
  seed: number;
  rng: RngState;
  players: number;
  round: number;
  first: number;
  turn: number;
  phase: 'action' | 'over';
  hexes: Hex[];
  tiles: number[];
  ships: Ship[];
  es: Empire[];
  log: LogEntry[];
  winners: number[];
}

export function newStellar(players: number, seed: number): Stellar {
  const rng = new Rng(seed >>> 0);
  const tiles = rng.shuffle(SECTORS.map((_, i) => i));
  const homes = HOME_SEATS[players]!.map((k) => CORNERS[k]!);
  const hexes: Hex[] = POS.map((_, i) => ({
    explored: i === CORE || homes.includes(i),
    tile: i === CORE ? -1 : homes.includes(i) ? -2 : -3,
    owner: homes.includes(i) ? homes.indexOf(i) : null,
    ancients: 0,
    guardian: i === CORE,
  }));
  const g: Stellar = {
    seed: seed >>> 0,
    rng: rng.state,
    players,
    round: 1,
    first: 0,
    turn: 0,
    phase: 'action',
    hexes,
    tiles,
    ships: homes.flatMap((h, p) => [
      { owner: p, cls: 'interceptor' as const, at: h },
      { owner: p, cls: 'interceptor' as const, at: h },
    ]),
    es: homes.map((home) => ({
      res: { ...START_RES },
      actions: 0,
      passed: false,
      techs: [],
      blueprints: structuredClone(START_BLUEPRINTS),
      vp: 0,
      home,
    })),
    log: [{ k: 'round', n: 1 }],
    winners: [],
  };
  return g;
}

// ---------------------------------------------------------------------------------------------
// Queries

export const currentPlayer = (g: Stellar) => (g.phase === 'over' ? -1 : g.turn);
export const sectorOf = (h: Hex): Sector | null =>
  h.tile === -1 ? CORE_SECTOR : h.tile === -2 ? HOME_SECTOR : h.tile >= 0 ? SECTORS[h.tile]! : null;
export const held = (g: Stellar, p: number) =>
  g.hexes.map((h, i) => (h.owner === p ? i : -1)).filter((i) => i >= 0);
/** Influence discs still on the track. */
export const discsLeft = (g: Stellar, p: number) => DISCS - held(g, p).length - g.es[p]!.actions;
export const upkeep = (g: Stellar, p: number) =>
  UPKEEP[Math.min(UPKEEP.length - 1, held(g, p).length + g.es[p]!.actions)]!;
export function production(g: Stellar, p: number): Production {
  const out: Production = { money: 0, science: 0, materials: 0 };
  const e = g.es[p]!;
  for (const i of held(g, p)) {
    const s = sectorOf(g.hexes[i]!)!;
    for (const r of RESOURCES) out[r] += s.production[r];
    for (const t of e.techs) {
      const boost = TECHS.find((x) => x.id === t)?.boost;
      if (boost) out[boost]++;
    }
  }
  return out;
}

export interface Stats {
  dice: number[];
  hp: number;
  aim: number;
  shield: number;
  move: number;
  initiative: number;
}
export function stats(bp: Blueprint, base: number): Stats {
  const s: Stats = { dice: [], hp: 1, aim: 0, shield: 0, move: 0, initiative: base };
  for (const part of bp) {
    if (!part) continue;
    const d = PART[part];
    if (d.damage) s.dice.push(d.damage);
    s.hp += d.hp ?? 0;
    s.aim += d.aim ?? 0;
    s.shield += d.shield ?? 0;
    s.move += d.move ?? 0;
    s.initiative += d.initiative ?? 0;
  }
  return s;
}
export const shipStats = (g: Stellar, ship: Ship) =>
  stats(g.es[ship.owner]!.blueprints[ship.cls], BASE_INITIATIVE[ship.cls]);

const hostileAt = (g: Stellar, p: number, i: number) =>
  g.hexes[i]!.ancients > 0 ||
  g.hexes[i]!.guardian ||
  g.ships.some((s) => s.at === i && s.owner !== p);
const presentAt = (g: Stellar, p: number, i: number) =>
  g.hexes[i]!.owner === p || g.ships.some((s) => s.at === i && s.owner === p);
const reachable = (g: Stellar, p: number, i: number) =>
  ADJ[i]!.some((j) => presentAt(g, p, j)) || presentAt(g, p, i);

/** Sectors a ship can reach: through explored sectors, stopping where enemies are. */
export function destinations(g: Stellar, ship: Ship): number[] {
  const move = shipStats(g, ship).move;
  const seen = new Map<number, number>([[ship.at, 0]]);
  const queue = [ship.at];
  while (queue.length) {
    const i = queue.shift()!;
    const d = seen.get(i)!;
    if (d >= move) continue;
    if (i !== ship.at && hostileAt(g, ship.owner, i)) continue;
    for (const j of ADJ[i]!) {
      if (seen.has(j) || !g.hexes[j]!.explored) continue;
      seen.set(j, d + 1);
      queue.push(j);
    }
  }
  return [...seen.keys()].filter((i) => i !== ship.at);
}

const partAllowed = (e: Empire, part: Part) => {
  const tech = PART[part].tech;
  return !tech || e.techs.includes(tech);
};

export function legalActions(g: Stellar): Action[] {
  const p = currentPlayer(g);
  if (p < 0) return [];
  const e = g.es[p]!;
  const out: Action[] = [];
  const discs = discsLeft(g, p);
  if (discs >= 1) {
    g.hexes.forEach((h, i) => {
      if (!h.explored && g.tiles.length && ADJ[i]!.some((j) => presentAt(g, p, j)))
        out.push({ t: 'explore', to: i });
      if (
        discs >= 2 &&
        h.explored &&
        h.owner === null &&
        !h.guardian &&
        h.ancients === 0 &&
        !g.ships.some((s) => s.at === i && s.owner !== p) &&
        reachable(g, p, i)
      )
        out.push({ t: 'influence', to: i });
    });
    for (const t of TECHS)
      if (!e.techs.includes(t.id) && e.res.science >= t.cost)
        out.push({ t: 'research', tech: t.id });
    for (const cls of CLASSES) {
      const bp = e.blueprints[cls];
      bp.forEach((cur, slot) => {
        for (const part of PARTS)
          if (part !== cur && partAllowed(e, part)) out.push({ t: 'upgrade', cls, slot, part });
      });
      const count = g.ships.filter((s) => s.owner === p && s.cls === cls).length;
      if (count < SHIP_LIMIT[cls] && e.res.materials >= SHIP_COST[cls])
        for (const i of held(g, p)) out.push({ t: 'build', cls, at: i });
    }
    const seen = new Set<string>();
    for (const ship of g.ships) {
      if (ship.owner !== p) continue;
      const k = `${ship.cls}@${ship.at}`;
      if (seen.has(k)) continue;
      seen.add(k);
      for (const to of destinations(g, ship))
        out.push({ t: 'move', cls: ship.cls, from: ship.at, to });
    }
  }
  out.push({ t: 'pass' });
  return out;
}

const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);
export const isLegal = (g: Stellar, a: Action) => legalActions(g).some((b) => same(a, b));

// ---------------------------------------------------------------------------------------------
// Applying actions

export function act(state: Stellar, a: Action): Stellar {
  if (!isLegal(state, a)) throw new Error(`Illegal action ${JSON.stringify(a)}`);
  return apply(state, a);
}

/** Applies an action already known to be legal (the AI's own simulations). */
export function apply(state: Stellar, a: Action): Stellar {
  const g = structuredClone(state);
  const p = currentPlayer(g);
  const e = g.es[p]!;
  if (a.t === 'pass') {
    e.passed = true;
    g.log.push({ k: 'pass', p });
  } else {
    e.actions++;
    switch (a.t) {
      case 'explore': {
        const h = g.hexes[a.to]!;
        h.tile = g.tiles.shift()!;
        h.explored = true;
        h.ancients = SECTORS[h.tile]!.ancients;
        const claim =
          h.ancients === 0 &&
          discsLeft(g, p) >= 1 &&
          !g.ships.some((s) => s.at === a.to && s.owner !== p);
        if (claim) h.owner = p;
        g.log.push({ k: 'explore', p, at: a.to, tile: h.tile, claimed: claim });
        break;
      }
      case 'influence':
        g.hexes[a.to]!.owner = p;
        g.log.push({ k: 'influence', p, at: a.to });
        break;
      case 'research':
        e.res.science -= TECHS.find((t) => t.id === a.tech)!.cost;
        e.techs.push(a.tech);
        g.log.push({ k: 'research', p, tech: a.tech });
        break;
      case 'upgrade':
        e.blueprints[a.cls][a.slot] = a.part;
        g.log.push({ k: 'upgrade', p, cls: a.cls, slot: a.slot, part: a.part });
        break;
      case 'build':
        e.res.materials -= SHIP_COST[a.cls];
        g.ships.push({ owner: p, cls: a.cls, at: a.at });
        g.log.push({ k: 'build', p, cls: a.cls, at: a.at });
        break;
      case 'move': {
        const ship = g.ships.find((s) => s.owner === p && s.cls === a.cls && s.at === a.from)!;
        ship.at = a.to;
        g.log.push({ k: 'move', p, cls: a.cls, from: a.from, to: a.to });
        break;
      }
    }
  }
  // The next player who has not passed; the end of the round when everyone has.
  for (let k = 1; k <= g.players; k++) {
    const q = (p + k) % g.players;
    if (!g.es[q]!.passed) {
      g.turn = q;
      return g;
    }
  }
  endRound(g);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Battles

interface Unit {
  side: Side;
  ship: Ship | null;
  kind: 'ancient' | 'guardian' | ShipClass;
  s: Stats;
  damage: number;
}

function battle(g: Stellar, at: number, rng: Rng) {
  const h = g.hexes[at]!;
  const units: Unit[] = [];
  for (const ship of g.ships.filter((s) => s.at === at))
    units.push({ side: ship.owner, ship, kind: ship.cls, s: shipStats(g, ship), damage: 0 });
  for (let k = 0; k < h.ancients; k++)
    units.push({
      side: 'npc',
      ship: null,
      kind: 'ancient',
      s: stats(ANCIENT, NPC_INITIATIVE),
      damage: 0,
    });
  if (h.guardian)
    units.push({
      side: 'npc',
      ship: null,
      kind: 'guardian',
      s: stats(GUARDIAN, NPC_INITIATIVE),
      damage: 0,
    });
  const sides = [...new Set(units.map((u) => u.side))];
  if (sides.length < 2) return;
  const losses: { side: Side; what: string }[] = [];
  const alive = () => units.filter((u) => u.damage < u.s.hp);
  const order = [...units].sort((x, y) => y.s.initiative - x.s.initiative);
  for (let round = 0; round < 12 && new Set(alive().map((u) => u.side)).size > 1; round++) {
    for (const u of order) {
      if (u.damage >= u.s.hp) continue;
      for (const dmg of u.s.dice) {
        const targets = alive().filter((x) => x.side !== u.side);
        if (!targets.length) break;
        // Aim at whatever this die can finish off, the most valuable first; else the strongest.
        const kill = targets.filter((x) => x.s.hp - x.damage <= dmg);
        const pool = kill.length ? kill : targets;
        const target = pool.sort(
          (x, y) => y.s.hp - x.s.hp || y.s.dice.length - x.s.dice.length,
        )[0]!;
        const roll = 1 + rng.int(6);
        const hit = roll === 6 || (roll !== 1 && roll + u.s.aim - target.s.shield >= 6);
        if (!hit) continue;
        target.damage += dmg;
        if (target.damage >= target.s.hp) {
          losses.push({ side: target.side, what: target.kind });
          if (u.side !== 'npc') g.es[u.side]!.vp += KILL_VP[target.kind];
        }
      }
    }
  }
  const left = [...new Set(alive().map((u) => u.side))];
  const winner = left.length === 1 ? left[0]! : null;
  // Remove the fallen.
  g.ships = g.ships.filter((s) => !units.some((u) => u.ship === s && u.damage >= u.s.hp));
  h.ancients = units.filter((u) => u.kind === 'ancient' && u.damage < u.s.hp).length;
  h.guardian = units.some((u) => u.kind === 'guardian' && u.damage < u.s.hp);
  if (winner !== null && winner !== 'npc') {
    if (sides.some((s) => s !== 'npc' && s !== winner)) g.es[winner]!.vp += BATTLE_VP;
    // A sector held by a loser falls.
    if (h.owner !== null && h.owner !== winner) h.owner = null;
  }
  g.log.push({ k: 'battle', at, sides, winner, losses });
}

function endRound(g: Stellar) {
  const rng = Rng.from(g.rng);
  g.hexes.forEach((_, i) => battle(g, i, rng));
  g.rng = rng.state;
  g.es.forEach((e, p) => {
    const got = production(g, p);
    const cost = upkeep(g, p);
    e.res.money += got.money - cost;
    e.res.science += got.science;
    e.res.materials += got.materials;
    // Short of money: give up the poorest sectors (never home) until upkeep is met.
    const lost: number[] = [];
    while (e.res.money < 0) {
      const options = held(g, p).filter((i) => i !== e.home);
      if (!options.length) {
        e.res.money = 0;
        break;
      }
      const worst = options.sort(
        (x, y) => sectorOf(g.hexes[x]!)!.vp - sectorOf(g.hexes[y]!)!.vp,
      )[0]!;
      const before = upkeep(g, p);
      g.hexes[worst]!.owner = null;
      lost.push(worst);
      e.res.money += before - upkeep(g, p);
    }
    g.log.push({ k: 'income', p, got, upkeep: cost, lost });
    e.actions = 0;
    e.passed = false;
  });
  if (g.round >= ROUNDS) {
    finish(g);
    return;
  }
  g.round++;
  g.first = (g.first + 1) % g.players;
  g.turn = g.first;
  g.log.push({ k: 'round', n: g.round });
}

export function score(g: Stellar, p: number) {
  const e = g.es[p]!;
  const sectors = held(g, p).reduce((s, i) => s + sectorOf(g.hexes[i]!)!.vp, 0);
  const techs =
    TECH_VP[Math.min(TECH_VP.length - 1, e.techs.length)]! +
    e.techs.reduce((s, t) => s + (TECHS.find((x) => x.id === t)?.vp ?? 0), 0);
  return { sectors, battles: e.vp, techs, total: sectors + e.vp + techs };
}

function finish(g: Stellar) {
  const key = (p: number) => {
    const r = g.es[p]!.res;
    return score(g, p).total * 1000 + r.money + r.science + r.materials;
  };
  const best = Math.max(...g.es.map((_, p) => key(p)));
  g.winners = g.es.map((_, p) => p).filter((p) => key(p) === best);
  g.phase = 'over';
  g.log.push({ k: 'end', winners: g.winners });
}

// ---------------------------------------------------------------------------------------------
// Validation

export function isValidStellar(d: unknown): d is Stellar {
  if (typeof d !== 'object' || d === null) return false;
  const g = d as Stellar;
  if (![2, 3, 4].includes(g.players)) return false;
  if (!Array.isArray(g.rng) || g.rng.length !== 4) return false;
  if (!['action', 'over'].includes(g.phase)) return false;
  if (!Array.isArray(g.hexes) || g.hexes.length !== POS.length) return false;
  if (!Array.isArray(g.es) || g.es.length !== g.players) return false;
  if (
    !Array.isArray(g.ships) ||
    !g.ships.every(
      (s) =>
        CLASSES.includes(s.cls) && Number.isInteger(s.at) && s.owner >= 0 && s.owner < g.players,
    )
  )
    return false;
  for (const [p, e] of g.es.entries()) {
    if (!RESOURCES.every((r) => Number.isInteger(e.res?.[r]) && e.res[r] >= 0)) return false;
    if (!CLASSES.every((c) => Array.isArray(e.blueprints?.[c]))) return false;
    if (discsLeft(g, p) < 0) return false;
    for (const c of CLASSES)
      if (g.ships.filter((s) => s.owner === p && s.cls === c).length > SHIP_LIMIT[c]) return false;
  }
  const tiles = [...g.tiles, ...g.hexes.filter((h) => h.tile >= 0).map((h) => h.tile)];
  if (new Set(tiles).size !== tiles.length) return false;
  return Array.isArray(g.log) && Array.isArray(g.winners);
}
