/**
 * Ages of Nations content, all invented for this game: six kinds of building in three levels,
 * the starting nation, governments, technologies, wonders, leaders, boons, the card row and its
 * costs, three ages of cards and events, and the limits that make a nation grow.
 */
import type { LocalizedText } from '../../core/i18n';

export const KINDS = ['farm', 'mine', 'lab', 'temple', 'theater', 'barracks'] as const;
export type Kind = (typeof KINDS)[number];
export type Stat = 'food' | 'ore' | 'science' | 'culture' | 'happiness' | 'strength';
export type Yield = Partial<Record<Stat, number>>;

/** What one worker in a building of each kind and level makes (levels 1–3). */
export const OUTPUT: Record<Kind, Yield[]> = {
  farm: [{ food: 1 }, { food: 2 }, { food: 3 }],
  mine: [{ ore: 1 }, { ore: 2 }, { ore: 3 }],
  lab: [{ science: 1 }, { science: 2 }, { science: 3 }],
  temple: [{ happiness: 1 }, { happiness: 2, culture: 1 }, { happiness: 3, culture: 2 }],
  theater: [{ culture: 1 }, { culture: 2 }, { culture: 3 }],
  barracks: [{ strength: 1 }, { strength: 2 }, { strength: 3 }],
};
/** Ore to build at each level (upgrading pays the difference). */
export const BUILD_COST: Record<Kind, number[]> = {
  farm: [2, 4, 6],
  mine: [2, 4, 6],
  lab: [3, 5, 7],
  temple: [3, 5, 7],
  theater: [3, 6, 8],
  barracks: [2, 4, 6],
};
/** Labs, temples and theaters count against the government's limit per kind. */
export const URBAN: Kind[] = ['lab', 'temple', 'theater'];
/** Food each turn per this many workers. */
export const EAT_EVERY = 3;
/** Workers beyond this many need one happiness each. */
export const CONTENT = 8;
export const MAX_WORKERS = 18;
/** Food to grow the population: base plus one per 4 workers. */
export const GROW_BASE = 2;
export const STARVE_CULTURE = 2;

// ---------------------------------------------------------------------------------------------
// Cards

export type CardType = 'tech' | 'gov' | 'wonder' | 'leader' | 'boon';
export interface Wonder {
  /** Ore for each stage, one civil action each. */
  stages: number[];
  /** Every turn once complete. */
  perTurn: Yield;
  /** Once, when complete. */
  once?: Yield;
}
export interface Gov {
  civil: number;
  military: number;
  limit: number;
}
export interface Leader {
  perTurn?: Yield;
  extraCivil?: number;
  wonderDiscount?: number;
  buildDiscount?: Partial<Record<Kind, number>>;
}
export interface CardDef {
  id: string;
  name: LocalizedText;
  age: 1 | 2 | 3;
  type: CardType;
  /** Science to take a technology or a government. */
  science?: number;
  tech?: { kind: Kind; level: 2 | 3 };
  gov?: Gov;
  wonder?: Wonder;
  leader?: Leader;
  boon?: Yield;
}
const n = (en: string, es: string): LocalizedText => ({ en, es });
const tech = (
  id: string,
  en: string,
  es: string,
  age: 1 | 2 | 3,
  kind: Kind,
  level: 2 | 3,
  science: number,
): CardDef => ({
  id,
  name: n(en, es),
  age,
  type: 'tech',
  science,
  tech: { kind, level },
});

export const START_GOV: Gov = { civil: 4, military: 2, limit: 2 };

export const CARDS: CardDef[] = [
  // Age I
  tech('irrigation', 'Irrigation', 'Regadío', 1, 'farm', 2, 4),
  tech('bronze', 'Bronze Working', 'Trabajo del bronce', 1, 'mine', 2, 4),
  tech('writing', 'Writing', 'Escritura', 1, 'lab', 2, 5),
  tech('rites', 'Rites', 'Ritos', 1, 'temple', 2, 4),
  tech('chorus', 'Chorus', 'Coro', 1, 'theater', 2, 5),
  tech('drill', 'Drill', 'Instrucción', 1, 'barracks', 2, 3),
  {
    id: 'monarchy',
    name: n('Monarchy', 'Monarquía'),
    age: 1,
    type: 'gov',
    science: 6,
    gov: { civil: 5, military: 3, limit: 3 },
  },
  {
    id: 'granary',
    name: n('Great Granary', 'Gran granero'),
    age: 1,
    type: 'wonder',
    wonder: { stages: [3, 3], perTurn: { food: 2 } },
  },
  {
    id: 'beacon',
    name: n('Harbour Beacon', 'Faro del puerto'),
    age: 1,
    type: 'wonder',
    wonder: { stages: [2, 3], perTurn: { strength: 1, culture: 1 } },
  },
  {
    id: 'mason',
    name: n('Master Mason', 'Maestro cantero'),
    age: 1,
    type: 'leader',
    leader: { wonderDiscount: 1 },
  },
  {
    id: 'sage',
    name: n('The Sage', 'El sabio'),
    age: 1,
    type: 'leader',
    leader: { perTurn: { science: 1 } },
  },
  { id: 'land', name: n('Rich Land', 'Tierra rica'), age: 1, type: 'boon', boon: { ore: 3 } },
  {
    id: 'harvest',
    name: n('Bumper Harvest', 'Cosecha abundante'),
    age: 1,
    type: 'boon',
    boon: { food: 4 },
  },
  {
    id: 'scrolls',
    name: n('Old Scrolls', 'Viejos pergaminos'),
    age: 1,
    type: 'boon',
    boon: { science: 3 },
  },
  // Age II
  tech('rotation', 'Crop Rotation', 'Rotación de cultivos', 2, 'farm', 3, 7),
  tech('blast', 'Blast Furnace', 'Alto horno', 2, 'mine', 3, 7),
  tech('optics', 'Optics', 'Óptica', 2, 'lab', 3, 8),
  tech('choir', 'Grand Choir', 'Gran coro', 2, 'temple', 3, 6),
  tech('stagecraft', 'Stagecraft', 'Escenografía', 2, 'theater', 3, 8),
  tech('tactics', 'Tactics', 'Táctica', 2, 'barracks', 3, 6),
  {
    id: 'republic',
    name: n('Republic', 'República'),
    age: 2,
    type: 'gov',
    science: 9,
    gov: { civil: 7, military: 1, limit: 3 },
  },
  {
    id: 'library',
    name: n('Library of Ages', 'Biblioteca de las edades'),
    age: 2,
    type: 'wonder',
    wonder: { stages: [4, 4, 4], perTurn: { science: 2 }, once: { culture: 3 } },
  },
  {
    id: 'arena',
    name: n('Great Arena', 'Gran arena'),
    age: 2,
    type: 'wonder',
    wonder: { stages: [3, 5], perTurn: { happiness: 2, culture: 1 } },
  },
  {
    id: 'general',
    name: n('The General', 'El general'),
    age: 2,
    type: 'leader',
    leader: { perTurn: { strength: 2 } },
  },
  {
    id: 'poet',
    name: n('The Poet', 'El poeta'),
    age: 2,
    type: 'leader',
    leader: { perTurn: { culture: 2 } },
  },
  { id: 'trade', name: n('Trade Route', 'Ruta comercial'), age: 2, type: 'boon', boon: { ore: 5 } },
  {
    id: 'feast',
    name: n('Great Feast', 'Gran banquete'),
    age: 2,
    type: 'boon',
    boon: { food: 5, culture: 1 },
  },
  {
    id: 'academy',
    name: n('Academy Grant', 'Beca de academia'),
    age: 2,
    type: 'boon',
    boon: { science: 5 },
  },
  // Age III
  {
    id: 'federation',
    name: n('Federation', 'Federación'),
    age: 3,
    type: 'gov',
    science: 12,
    gov: { civil: 6, military: 4, limit: 4 },
  },
  {
    id: 'cathedral',
    name: n('Grand Cathedral', 'Gran catedral'),
    age: 3,
    type: 'wonder',
    wonder: { stages: [5, 5, 5], perTurn: { culture: 3, happiness: 2 } },
  },
  {
    id: 'observatory',
    name: n('Sky Observatory', 'Observatorio celeste'),
    age: 3,
    type: 'wonder',
    wonder: { stages: [4, 6], perTurn: { science: 3 }, once: { culture: 4 } },
  },
  {
    id: 'monument',
    name: n('Unity Monument', 'Monumento a la unidad'),
    age: 3,
    type: 'wonder',
    wonder: { stages: [6, 6], perTurn: {}, once: { culture: 12 } },
  },
  {
    id: 'reformer',
    name: n('The Reformer', 'El reformador'),
    age: 3,
    type: 'leader',
    leader: { extraCivil: 1 },
  },
  {
    id: 'magnate',
    name: n('The Industrialist', 'El industrial'),
    age: 3,
    type: 'leader',
    leader: { perTurn: { ore: 2 }, buildDiscount: { mine: 1, farm: 1 } },
  },
  {
    id: 'impresario',
    name: n('The Impresario', 'El empresario teatral'),
    age: 3,
    type: 'leader',
    leader: { perTurn: { culture: 3 } },
  },
  {
    id: 'boom',
    name: n('Industrial Boom', 'Auge industrial'),
    age: 3,
    type: 'boon',
    boon: { ore: 7 },
  },
  {
    id: 'gala',
    name: n('National Gala', 'Gala nacional'),
    age: 3,
    type: 'boon',
    boon: { culture: 4 },
  },
  {
    id: 'patent',
    name: n('Patent Office', 'Oficina de patentes'),
    age: 3,
    type: 'boon',
    boon: { science: 6 },
  },
  {
    id: 'surplus',
    name: n('Grain Surplus', 'Excedente de grano'),
    age: 3,
    type: 'boon',
    boon: { food: 6 },
  },
];
export const cardIndex = (id: string) => CARDS.findIndex((c) => c.id === id);

/** Civil actions to take the card in each slot of the row, left to right. */
export const ROW_COSTS = [1, 1, 1, 2, 2, 2, 3, 3];
export const ROW = ROW_COSTS.length;
/** Cards that slide off the left end at the end of every round. */
export const SLIDE = 2;

// ---------------------------------------------------------------------------------------------
// Events

export type EventId =
  | 'raid'
  | 'harvest-fair'
  | 'feud'
  | 'scholars'
  | 'drought'
  | 'pilgrims'
  | 'invasion'
  | 'market'
  | 'arms'
  | 'enlightenment'
  | 'famine'
  | 'celebration'
  | 'war'
  | 'boomtime'
  | 'supremacy'
  | 'golden'
  | 'unrest'
  | 'exposition';
export interface EventDef {
  id: EventId;
  age: 1 | 2 | 3;
}
export const EVENTS: EventDef[] = [
  { id: 'raid', age: 1 },
  { id: 'harvest-fair', age: 1 },
  { id: 'feud', age: 1 },
  { id: 'scholars', age: 1 },
  { id: 'drought', age: 1 },
  { id: 'pilgrims', age: 1 },
  { id: 'invasion', age: 2 },
  { id: 'market', age: 2 },
  { id: 'arms', age: 2 },
  { id: 'enlightenment', age: 2 },
  { id: 'famine', age: 2 },
  { id: 'celebration', age: 2 },
  { id: 'war', age: 3 },
  { id: 'boomtime', age: 3 },
  { id: 'supremacy', age: 3 },
  { id: 'golden', age: 3 },
  { id: 'unrest', age: 3 },
  { id: 'exposition', age: 3 },
];
/** Five rounds to each age; the game ends after the fifteenth. */
export const ROUNDS_PER_AGE = 5;
export const MAX_ROUNDS = 15;
