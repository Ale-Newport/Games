/**
 * Guild Ascendancy content, all invented for this game: four guilds, twelve board spaces with
 * their icons and effects, the starting deck, the market cards, the conflicts of each round and
 * the limits.
 */
import type { LocalizedText } from '../../core/i18n';

export const GUILDS = ['merchants', 'scholars', 'wardens', 'mystics'] as const;
export type Guild = (typeof GUILDS)[number];
export const ICONS = ['guild', 'city', 'deep'] as const;
export type Icon = (typeof ICONS)[number];
export const RESOURCES = ['coins', 'amber'] as const;
export type Resource = (typeof RESOURCES)[number];

export interface Effect {
  coins?: number;
  amber?: number;
  troops?: number;
  draw?: number;
  /** Influence with a guild. */
  influence?: Guild;
  vp?: number;
  persuasion?: number;
}

export interface Space {
  id: string;
  name: LocalizedText;
  icon: Icon;
  guild?: Guild;
  cost?: { coins?: number; amber?: number };
  gain: Effect;
  /** Troops may be sent to the conflict from here. */
  combat: boolean;
}
const n = (en: string, es: string): LocalizedText => ({ en, es });
export const SPACES: Space[] = [
  {
    id: 'hall',
    name: n('Merchants’ Hall', 'Lonja de mercaderes'),
    icon: 'guild',
    guild: 'merchants',
    gain: { coins: 2 },
    combat: false,
  },
  {
    id: 'archive',
    name: n('Scholars’ Archive', 'Archivo de eruditos'),
    icon: 'guild',
    guild: 'scholars',
    gain: { draw: 1 },
    combat: false,
  },
  {
    id: 'keep',
    name: n('Wardens’ Keep', 'Torre de guardianes'),
    icon: 'guild',
    guild: 'wardens',
    gain: { troops: 2 },
    combat: true,
  },
  {
    id: 'grove',
    name: n('Mystics’ Grove', 'Arboleda de místicos'),
    icon: 'guild',
    guild: 'mystics',
    gain: { amber: 1 },
    combat: false,
  },
  {
    id: 'square',
    name: n('Market Square', 'Plaza del mercado'),
    icon: 'city',
    gain: { coins: 2 },
    combat: false,
  },
  {
    id: 'barracks',
    name: n('Barracks', 'Cuartel'),
    icon: 'city',
    cost: { coins: 2 },
    gain: { troops: 3 },
    combat: true,
  },
  {
    id: 'council',
    name: n('High Council', 'Alto consejo'),
    icon: 'city',
    cost: { coins: 3 },
    gain: { persuasion: 2, vp: 1 },
    combat: false,
  },
  {
    id: 'harbor',
    name: n('Harbor', 'Puerto'),
    icon: 'city',
    cost: { amber: 2 },
    gain: { coins: 5 },
    combat: false,
  },
  {
    id: 'flats',
    name: n('Amber Flats', 'Llanos de ámbar'),
    icon: 'deep',
    gain: { amber: 2 },
    combat: true,
  },
  {
    id: 'rift',
    name: n('The Great Rift', 'La Gran Grieta'),
    icon: 'deep',
    cost: { coins: 1 },
    gain: { amber: 3 },
    combat: true,
  },
  {
    id: 'sanctum',
    name: n('Hidden Sanctum', 'Santuario oculto'),
    icon: 'deep',
    cost: { amber: 3 },
    gain: { vp: 1, draw: 1 },
    combat: false,
  },
  {
    id: 'ruins',
    name: n('Old Ruins', 'Viejas ruinas'),
    icon: 'deep',
    gain: { troops: 1, draw: 1 },
    combat: true,
  },
];

export interface CardDef {
  id: string;
  name: LocalizedText;
  cost: number;
  icons: Icon[];
  /** When played to send an agent. */
  agent: Effect;
  /** When revealed. */
  persuasion: number;
  swords: number;
  /** A guild the card belongs to (for buying discounts later? only flavour and influence). */
  guild?: Guild;
}
type Spec = [string, string, string, number, Icon[], Effect, number, number, Guild?];
const card = ([id, en, es, cost, icons, agent, persuasion, swords, guild]: Spec): CardDef => ({
  id,
  name: n(en, es),
  cost,
  icons,
  agent,
  persuasion,
  swords,
  ...(guild ? { guild } : {}),
});

/** Every player's starting ten cards. */
export const START: CardDef[] = (
  [
    ['recruit', 'Recruit', 'Recluta', 0, ['city', 'guild'], {}, 1, 1],
    ['recruit', 'Recruit', 'Recluta', 0, ['city', 'guild'], {}, 1, 1],
    ['envoy', 'Envoy', 'Enviado', 0, ['guild'], {}, 1, 0],
    ['envoy', 'Envoy', 'Enviado', 0, ['guild'], {}, 1, 0],
    ['scout', 'Scout', 'Explorador', 0, ['deep'], {}, 0, 1],
    ['scout', 'Scout', 'Explorador', 0, ['deep'], {}, 0, 1],
    ['purse', 'Coin Purse', 'Bolsa de monedas', 0, ['city'], {}, 2, 0],
    ['purse', 'Coin Purse', 'Bolsa de monedas', 0, ['city'], {}, 2, 0],
    ['pathfinder', 'Pathfinder', 'Guía', 0, ['deep', 'city'], { draw: 1 }, 0, 0],
    ['oath', 'Oath of Service', 'Juramento', 0, ['guild', 'city', 'deep'], {}, 1, 1],
  ] as Spec[]
).map(card);

/** The market deck (one of each). */
export const MARKET_CARDS: CardDef[] = (
  [
    [
      'trader',
      'Travelling Trader',
      'Comerciante viajero',
      2,
      ['city'],
      { coins: 2 },
      1,
      0,
      'merchants',
    ],
    [
      'factor',
      'Guild Factor',
      'Factor del gremio',
      3,
      ['guild'],
      { influence: 'merchants', coins: 1 },
      1,
      0,
      'merchants',
    ],
    ['banker', 'Banker', 'Banquero', 5, ['city', 'guild'], { coins: 3 }, 2, 0, 'merchants'],
    [
      'magnate',
      'Amber Magnate',
      'Magnate del ámbar',
      7,
      ['city', 'deep'],
      { coins: 2, amber: 2 },
      2,
      1,
      'merchants',
    ],
    ['scribe', 'Scribe', 'Escriba', 2, ['guild'], { draw: 1 }, 1, 0, 'scholars'],
    [
      'loremaster',
      'Loremaster',
      'Maestro del saber',
      4,
      ['guild'],
      { influence: 'scholars', draw: 1 },
      1,
      0,
      'scholars',
    ],
    [
      'cartographer',
      'Cartographer',
      'Cartógrafo',
      4,
      ['deep', 'guild'],
      { draw: 2 },
      0,
      0,
      'scholars',
    ],
    [
      'sage',
      'Sage of the Deep',
      'Sabio de las profundidades',
      6,
      ['guild', 'deep'],
      { influence: 'scholars', draw: 1, vp: 1 },
      1,
      0,
      'scholars',
    ],
    ['sergeant', 'Sergeant', 'Sargento', 2, ['city'], { troops: 1 }, 0, 2, 'wardens'],
    [
      'captain',
      'Keep Captain',
      'Capitán de la torre',
      4,
      ['guild', 'city'],
      { influence: 'wardens', troops: 1 },
      0,
      2,
      'wardens',
    ],
    ['veteran', 'Veteran', 'Veterano', 3, ['deep'], { troops: 1 }, 0, 3, 'wardens'],
    [
      'marshal',
      'Field Marshal',
      'Mariscal de campo',
      6,
      ['guild', 'deep'],
      { troops: 2, influence: 'wardens' },
      0,
      4,
      'wardens',
    ],
    ['acolyte', 'Acolyte', 'Acólito', 2, ['guild'], { amber: 1 }, 1, 0, 'mystics'],
    [
      'seer',
      'Seer',
      'Vidente',
      4,
      ['guild', 'deep'],
      { influence: 'mystics', amber: 1 },
      1,
      1,
      'mystics',
    ],
    ['oracle', 'Oracle', 'Oráculo', 5, ['deep'], { amber: 2, draw: 1 }, 1, 0, 'mystics'],
    [
      'hierophant',
      'Hierophant',
      'Hierofante',
      7,
      ['guild', 'deep', 'city'],
      { influence: 'mystics', vp: 1 },
      2,
      1,
      'mystics',
    ],
    ['smuggler', 'Smuggler', 'Contrabandista', 3, ['deep', 'city'], { amber: 1, coins: 1 }, 1, 1],
    ['diplomat', 'Diplomat', 'Diplomático', 5, ['guild', 'city'], { persuasion: 2 }, 2, 0],
    ['duelist', 'Duelist', 'Duelista', 3, ['city', 'deep'], {}, 0, 3],
    ['spy', 'Spy', 'Espía', 2, ['guild', 'city', 'deep'], { draw: 1 }, 0, 1],
    ['quartermaster', 'Quartermaster', 'Intendente', 4, ['city'], { troops: 2 }, 1, 1],
    ['prospector', 'Prospector', 'Buscador', 3, ['deep'], { amber: 2 }, 0, 1],
    ['herald', 'Herald', 'Heraldo', 6, ['guild', 'city'], { vp: 1 }, 2, 1],
    ['warlord', 'Warlord', 'Señor de la guerra', 7, ['deep', 'city'], { troops: 3 }, 0, 5],
    ['treasurer', 'Treasurer', 'Tesorero', 5, ['city', 'guild'], { coins: 2, draw: 1 }, 1, 0],
    ['pilgrim', 'Pilgrim', 'Peregrino', 2, ['deep', 'guild'], {}, 2, 0],
    ['archivist', 'Archivist', 'Archivero', 3, ['guild'], { draw: 1, coins: 1 }, 1, 0],
    ['outrider', 'Outrider', 'Batidor', 3, ['deep', 'city'], { troops: 1, amber: 1 }, 0, 2],
  ] as Spec[]
).map(card);

/** Always available: an extra persuasion card and an extra sword card. */
export const RESERVE: CardDef[] = [
  card(['ally', 'Loyal Ally', 'Aliado leal', 3, ['guild', 'city'], {}, 2, 0]),
  card(['blade', 'Hired Blade', 'Espada a sueldo', 3, ['city', 'deep'], { troops: 1 }, 0, 2]),
];
export const ALL_CARDS: CardDef[] = [
  ...START.filter((c, i) => START.findIndex((d) => d.id === c.id) === i),
  ...MARKET_CARDS,
  ...RESERVE,
];
export const cardIndex = (id: string) => ALL_CARDS.findIndex((c) => c.id === id);

export interface Conflict {
  id: string;
  name: LocalizedText;
  /** Rewards for first, second and third place. */
  rewards: [Effect, Effect, Effect];
  level: 1 | 2 | 3;
}
export const CONFLICTS: Conflict[] = [
  {
    id: 'skirmish',
    name: n('Border Skirmish', 'Escaramuza fronteriza'),
    level: 1,
    rewards: [{ vp: 1 }, { coins: 2 }, { amber: 1 }],
  },
  {
    id: 'raiders',
    name: n('Raiders at the Gate', 'Saqueadores a las puertas'),
    level: 1,
    rewards: [{ coins: 3, troops: 1 }, { coins: 2 }, {}],
  },
  {
    id: 'caravan',
    name: n('Caravan Ambush', 'Emboscada a la caravana'),
    level: 1,
    rewards: [{ amber: 3 }, { amber: 1, coins: 1 }, { coins: 1 }],
  },
  {
    id: 'rivalry',
    name: n('Guild Rivalry', 'Rivalidad de gremios'),
    level: 1,
    rewards: [{ vp: 1, coins: 1 }, { amber: 2 }, { coins: 1 }],
  },
  {
    id: 'siege',
    name: n('Siege of the Rift', 'Asedio de la Grieta'),
    level: 2,
    rewards: [{ vp: 2 }, { amber: 2, coins: 2 }, { coins: 2 }],
  },
  {
    id: 'uprising',
    name: n('City Uprising', 'Revuelta en la ciudad'),
    level: 2,
    rewards: [{ vp: 1, amber: 2 }, { vp: 1 }, { amber: 1 }],
  },
  {
    id: 'harbor',
    name: n('Battle for the Harbor', 'Batalla por el puerto'),
    level: 2,
    rewards: [{ vp: 1, coins: 4 }, { coins: 3 }, { coins: 1 }],
  },
  {
    id: 'crown',
    name: n('War for the Crown', 'Guerra por la corona'),
    level: 3,
    rewards: [{ vp: 3 }, { vp: 1, amber: 2 }, { amber: 2 }],
  },
  {
    id: 'deep',
    name: n('Battle in the Deep', 'Batalla en las profundidades'),
    level: 3,
    rewards: [{ vp: 2, amber: 3 }, { vp: 1, coins: 2 }, { coins: 2 }],
  },
  {
    id: 'reckoning',
    name: n('The Reckoning', 'El ajuste de cuentas'),
    level: 3,
    rewards: [{ vp: 3, coins: 2 }, { vp: 2 }, { vp: 1 }],
  },
];

export const HAND = 5;
/** A hand never holds more than this (extra draws are lost). */
export const MAX_HAND = 12;
export const AGENTS = 2;
export const MARKET_ROW = 5;
export const MAX_ROUNDS = 10;
export const WIN_VP = 10;
/** Troops each player may send from the garrison when an agent goes to a combat space. */
export const DEPLOY = 2;
export const START_TROOPS = 3;
export const MAX_TROOPS = 12;
/** Influence for the point on each guild, and for its alliance. */
export const INFLUENCE_VP = 2;
export const ALLIANCE_AT = 4;
export const MAX_INFLUENCE = 6;
export const START_RES = { coins: 2, amber: 1 };
