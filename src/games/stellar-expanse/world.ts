/**
 * Stellar Expanse content, all invented for this game: a galaxy of 19 hex sectors around a
 * guarded core, the sector tiles found by exploring, three resources, ship classes with their
 * blueprint slots, ship parts, technologies, the upkeep track and the scoring constants.
 */
import type { LocalizedText } from '../../core/i18n';

export const RADIUS = 2;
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
export const CORE = 0;
/** Home sectors: the corners of the outer ring. */
export const CORNERS = [at(2, 0), at(2, -2), at(0, -2), at(-2, 0), at(-2, 2), at(0, 2)];
export const HOME_SEATS: Record<number, number[]> = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4] };

export const RESOURCES = ['money', 'science', 'materials'] as const;
export type Resource = (typeof RESOURCES)[number];
export type Production = Record<Resource, number>;

export interface Sector {
  id: string;
  name: LocalizedText;
  production: Production;
  vp: number;
  /** Ancient warships guarding it. */
  ancients: number;
}
const n = (en: string, es: string): LocalizedText => ({ en, es });
const sector = (
  id: string,
  en: string,
  es: string,
  money: number,
  science: number,
  materials: number,
  vp: number,
  ancients = 0,
): Sector => ({ id, name: n(en, es), production: { money, science, materials }, vp, ancients });

export const CORE_SECTOR = sector('core', 'The Bright Core', 'El Núcleo Brillante', 2, 2, 2, 4);
export const HOME_SECTOR = sector('home', 'Home System', 'Sistema natal', 2, 2, 2, 3);
/** The tiles found by exploring, shuffled per seed (more than the map needs). */
export const SECTORS: Sector[] = [
  sector('veil', 'Veil Nebula', 'Nebulosa del Velo', 1, 1, 0, 1),
  sector('ember', 'Ember Reach', 'Confín de Ascuas', 0, 0, 2, 1),
  sector('lumen', 'Lumen Drift', 'Deriva Lumen', 0, 2, 0, 1),
  sector('cradle', 'Cradle Stars', 'Estrellas Cuna', 2, 0, 0, 1),
  sector('anvil', 'The Anvil', 'El Yunque', 1, 0, 2, 2, 1),
  sector('tide', 'Star Tide', 'Marea Estelar', 1, 1, 1, 2),
  sector('shard', 'Shard Belt', 'Cinturón de Esquirlas', 0, 1, 1, 1),
  sector('haven', 'Quiet Haven', 'Refugio Tranquilo', 2, 1, 0, 2),
  sector('maw', 'The Maw', 'Las Fauces', 0, 2, 2, 3, 2),
  sector('glimmer', 'Glimmer Field', 'Campo Destello', 1, 0, 1, 1),
  sector('ruin', 'Ancient Ruin', 'Ruina antigua', 0, 2, 1, 2, 1),
  sector('drift', 'Dust Drift', 'Deriva de polvo', 1, 0, 0, 1),
  sector('crown', 'Crown Cluster', 'Cúmulo de la Corona', 2, 2, 0, 3, 2),
  sector('hollow', 'The Hollow', 'El Hueco', 0, 0, 1, 1),
  sector('spire', 'Crystal Spire', 'Aguja de Cristal', 0, 1, 2, 2, 1),
  sector('mirror', 'Mirror Pools', 'Estanques Espejo', 1, 2, 0, 2),
  sector('forge', 'Forge World', 'Mundo Forja', 0, 0, 3, 2, 1),
  sector('bazaar', 'Void Bazaar', 'Bazar del Vacío', 3, 0, 0, 2),
];

// ---------------------------------------------------------------------------------------------
// Ships

export const CLASSES = ['interceptor', 'cruiser', 'dreadnought'] as const;
export type ShipClass = (typeof CLASSES)[number];
export const SLOTS: Record<ShipClass, number> = { interceptor: 4, cruiser: 6, dreadnought: 8 };
export const SHIP_COST: Record<ShipClass, number> = { interceptor: 3, cruiser: 5, dreadnought: 8 };
export const SHIP_LIMIT: Record<ShipClass, number> = { interceptor: 8, cruiser: 4, dreadnought: 2 };
export const BASE_INITIATIVE: Record<ShipClass, number> = {
  interceptor: 3,
  cruiser: 2,
  dreadnought: 1,
};

export const PARTS = [
  'cannon',
  'plasma',
  'hull',
  'armor',
  'computer',
  'positron',
  'shield',
  'drive',
  'fusion',
] as const;
export type Part = (typeof PARTS)[number];
export interface PartDef {
  /** Damage per die. */
  damage?: number;
  hp?: number;
  aim?: number;
  shield?: number;
  move?: number;
  initiative?: number;
  /** The technology it needs, if any. */
  tech?: string;
}
export const PART: Record<Part, PartDef> = {
  cannon: { damage: 1 },
  plasma: { damage: 2, tech: 'plasma' },
  hull: { hp: 1 },
  armor: { hp: 2, tech: 'armor' },
  computer: { aim: 1 },
  positron: { aim: 2, initiative: 1, tech: 'positron' },
  shield: { shield: 1, tech: 'shield' },
  drive: { move: 1, initiative: 1 },
  fusion: { move: 2, initiative: 2, tech: 'fusion' },
};
export type Blueprint = (Part | null)[];
export const START_BLUEPRINTS: Record<ShipClass, Blueprint> = {
  interceptor: ['cannon', 'drive', null, null],
  cruiser: ['cannon', 'hull', 'computer', 'drive', null, null],
  dreadnought: ['cannon', 'cannon', 'hull', 'hull', 'computer', 'drive', null, null],
};
/** Ancients: two cannons, two hull, a computer; the guardian of the core is stronger. */
export const ANCIENT: Blueprint = ['cannon', 'cannon', 'hull', 'hull', 'computer'];
export const GUARDIAN: Blueprint = [
  'plasma',
  'plasma',
  'cannon',
  'armor',
  'armor',
  'hull',
  'computer',
  'computer',
];
export const NPC_INITIATIVE = 2;

// ---------------------------------------------------------------------------------------------
// Technologies

export interface Tech {
  id: string;
  name: LocalizedText;
  cost: number;
  /** Extra production of a resource in every sector held. */
  boost?: Resource;
  /** Points at the end. */
  vp?: number;
}
export const TECHS: Tech[] = [
  { id: 'plasma', name: n('Plasma Cannon', 'Cañón de plasma'), cost: 5 },
  { id: 'armor', name: n('Composite Armor', 'Blindaje compuesto'), cost: 3 },
  { id: 'positron', name: n('Positron Computer', 'Computadora de positrones'), cost: 5 },
  { id: 'shield', name: n('Deflector Shield', 'Escudo deflector'), cost: 4 },
  { id: 'fusion', name: n('Fusion Drive', 'Motor de fusión'), cost: 4 },
  { id: 'mining', name: n('Deep Mining', 'Minería profunda'), cost: 5, boost: 'materials' },
  { id: 'trade', name: n('Star Trade', 'Comercio estelar'), cost: 5, boost: 'money' },
  { id: 'labs', name: n('Orbital Labs', 'Laboratorios orbitales'), cost: 6, boost: 'science' },
  { id: 'monument', name: n('Star Monument', 'Monumento estelar'), cost: 8, vp: 3 },
  { id: 'archive', name: n('Galactic Archive', 'Archivo galáctico'), cost: 6, vp: 2 },
];

// ---------------------------------------------------------------------------------------------
// Economy and scoring

/** Money owed each round for the influence discs off the track (sectors held + actions taken). */
export const UPKEEP = [0, 0, 0, 1, 1, 2, 2, 3, 4, 5, 6, 7, 9, 11, 13, 15, 18, 21];
export const DISCS = 14;
export const ROUNDS = 8;
export const START_RES: Production = { money: 4, science: 3, materials: 4 };
/** Points for each enemy destroyed (ancients, the guardian, players' ships by class). */
export const KILL_VP = {
  ancient: 1,
  guardian: 3,
  interceptor: 0,
  cruiser: 1,
  dreadnought: 2,
} as const;
/** Points for winning a battle against another player. */
export const BATTLE_VP = 1;
/** Points for technologies held: one at 4, two at 7. */
export const TECH_VP = [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2];
