/**
 * Rise of Cultures content, all invented for this game: a hex land of 61 spaces with home sites
 * at its corners, the terrains and what they yield, five resources, seven buildings, fifteen
 * advances, four wonders, ten objectives, the starting position and the limits.
 */
import type { LocalizedText } from '../../core/i18n';

// ---------------------------------------------------------------------------------------------
// The land

export const RADIUS = 4;
const DIRS: [number, number][] = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];
export const POS: [number, number][] = (() => {
  const out: [number, number][] = [[0, 0]];
  for (let ring = 1; ring <= RADIUS; ring++) {
    let q = -ring;
    let r = ring;
    for (let side = 0; side < 6; side++)
      for (let step = 0; step < ring; step++) {
        out.push([q, r]);
        q += DIRS[side]![0];
        r += DIRS[side]![1];
      }
  }
  return out;
})();
const key = (q: number, r: number) => `${q},${r}`;
const INDEX = new Map(POS.map(([q, r], i) => [key(q, r), i]));
export const at = (q: number, r: number) => INDEX.get(key(q, r))!;
export const ADJ: number[][] = POS.map(([q, r]) =>
  DIRS.map(([dq, dr]) => INDEX.get(key(q + dq, r + dr))).filter(
    (x): x is number => x !== undefined,
  ),
);
export const hexXY = (i: number): [number, number] => {
  const [q, r] = POS[i]!;
  return [Math.sqrt(3) * (q + r / 2), 1.5 * r];
};
export const distance = (a: number, b: number) => {
  const [q1, r1] = POS[a]!;
  const [q2, r2] = POS[b]!;
  return (Math.abs(q1 - q2) + Math.abs(r1 - r2) + Math.abs(q1 + r1 - q2 - r2)) / 2;
};
/** Home sites: one space in from each corner of the outer ring. */
/** An invented place name for every space. */
const PRE = ['Al', 'Bel', 'Cor', 'Dun', 'Esk', 'Fen', 'Gal', 'Har', 'Ist', 'Jor', 'Kel'];
const SUF = ['ra', 'mor', 'den', 'is', 'um', 'eth'];
export const PLACE = POS.map((_, s) => PRE[s % PRE.length]! + SUF[Math.floor(s / PRE.length)]!);
export const HOMES = [at(3, 0), at(3, -3), at(0, -3), at(-3, 0), at(-3, 3), at(0, 3)];
export const HOME_SEATS: Record<number, number[]> = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4] };

export type Terrain = 'plains' | 'forest' | 'hills' | 'mountain' | 'barren' | 'water';
export const RESOURCES = ['food', 'wood', 'ore', 'ideas', 'gold'] as const;
export type Res = (typeof RESOURCES)[number];
/** What a space yields when a city collects from it. */
export const YIELD: Partial<Record<Terrain, Res>> = {
  plains: 'food',
  forest: 'wood',
  hills: 'ore',
  mountain: 'ideas',
};
/** Terrains dealt on the spaces that are not homes, per seed (the homes are plains). */
export const TERRAIN_POOL: Terrain[] = [
  ...Array<Terrain>(15).fill('plains'),
  ...Array<Terrain>(12).fill('forest'),
  ...Array<Terrain>(11).fill('hills'),
  ...Array<Terrain>(6).fill('mountain'),
  ...Array<Terrain>(5).fill('barren'),
  ...Array<Terrain>(6).fill('water'),
];

// ---------------------------------------------------------------------------------------------
// Buildings, advances, wonders

export const BUILDINGS = [
  'farm',
  'mine',
  'academy',
  'market',
  'temple',
  'fortress',
  'port',
] as const;
export type Building = (typeof BUILDINGS)[number];
export const BUILD_COST: Partial<Record<Res, number>> = { food: 1, wood: 1, ore: 1 };

export interface Advance {
  id: string;
  name: LocalizedText;
  requires?: string;
  unlocks?: Building;
  /** A token gained with the advance. */
  token: 'mood' | 'culture';
}
const n = (en: string, es: string): LocalizedText => ({ en, es });
export const ADVANCES: Advance[] = [
  { id: 'farming', name: n('Farming', 'Agricultura'), unlocks: 'farm', token: 'mood' },
  { id: 'mining', name: n('Mining', 'Minería'), unlocks: 'mine', token: 'culture' },
  { id: 'writing', name: n('Writing', 'Escritura'), unlocks: 'academy', token: 'culture' },
  { id: 'bartering', name: n('Bartering', 'Trueque'), unlocks: 'market', token: 'mood' },
  { id: 'myths', name: n('Myths', 'Mitos'), unlocks: 'temple', token: 'mood' },
  { id: 'bronze', name: n('Bronze Working', 'Bronce'), unlocks: 'fortress', token: 'culture' },
  { id: 'fishing', name: n('Fishing', 'Pesca'), unlocks: 'port', token: 'mood' },
  { id: 'roads', name: n('Roads', 'Caminos'), requires: 'mining', token: 'culture' },
  { id: 'irrigation', name: n('Irrigation', 'Regadío'), requires: 'farming', token: 'mood' },
  { id: 'philosophy', name: n('Philosophy', 'Filosofía'), requires: 'writing', token: 'culture' },
  { id: 'monarchy', name: n('Monarchy', 'Monarquía'), requires: 'myths', token: 'mood' },
  { id: 'engineering', name: n('Engineering', 'Ingeniería'), requires: 'mining', token: 'culture' },
  { id: 'currency', name: n('Currency', 'Moneda'), requires: 'bartering', token: 'mood' },
  { id: 'steel', name: n('Steel', 'Acero'), requires: 'bronze', token: 'culture' },
  { id: 'astronomy', name: n('Astronomy', 'Astronomía'), requires: 'writing', token: 'culture' },
];
export const advanceIndex = (id: string) => ADVANCES.findIndex((a) => a.id === id);
/** Food for an advance (ideas, then gold, may stand in for it). */
export const ADVANCE_COST = 2;

export interface Wonder {
  id: string;
  name: LocalizedText;
  requires: string;
}
export const WONDERS: Wonder[] = [
  { id: 'echoes', name: n('Hall of Echoes', 'Sala de los Ecos'), requires: 'philosophy' },
  { id: 'terraces', name: n('Sky Terraces', 'Terrazas del Cielo'), requires: 'irrigation' },
  { id: 'bulwark', name: n('Iron Bulwark', 'Baluarte de Hierro'), requires: 'steel' },
  { id: 'startower', name: n('Star Tower', 'Torre de las Estrellas'), requires: 'astronomy' },
];
export const WONDER_COST: Partial<Record<Res, number>> = { food: 2, wood: 3, ore: 3 };
export const WONDER_CULTURE = 2;
export const WONDER_VP = 4;

// ---------------------------------------------------------------------------------------------
// Objectives

export type ObjectiveId =
  | 'cities4'
  | 'advances8'
  | 'size5'
  | 'battles2'
  | 'happy3'
  | 'armies5'
  | 'kinds5'
  | 'rich'
  | 'wonder'
  | 'spread';
export const OBJECTIVES: ObjectiveId[] = [
  'cities4',
  'advances8',
  'size5',
  'battles2',
  'happy3',
  'armies5',
  'kinds5',
  'rich',
  'wonder',
  'spread',
];
/** Objectives in play per game. */
export const OBJECTIVES_DEALT = 6;
export const OBJECTIVE_VP = 2;

// ---------------------------------------------------------------------------------------------
// Limits and the start

export const ACTIONS = 3;
export const ROUNDS = 10;
export const MAX_SIZE = 5;
/** Steps in one move action (with Roads: one more). */
export const MOVE_STEPS = 3;
export const STORE = 8;
export const MAX_SETTLERS = 4;
export const MAX_ARMIES = 8;
export const SETTLER_COST: Partial<Record<Res, number>> = { food: 2 };
export const ARMY_COST: Partial<Record<Res, number>> = { food: 1, ore: 1 };
export const START_RES: Record<Res, number> = { food: 2, wood: 2, ore: 2, ideas: 1, gold: 1 };
/** Culture tokens per victory point at the end. */
export const CULTURE_PER_VP = 3;
/** Hits: every full 5 of a side's dice total. */
export const HIT_EVERY = 5;
