/**
 * Wonder Draft content, all invented for this game: seven resources, the cards of three ages
 * (with the player counts that add each copy), nine guilds, seven wonder boards, the military
 * tokens and the scoring constants.
 */
import type { LocalizedText } from '../../core/i18n';

export const RAW = ['wood', 'stone', 'clay', 'ore'] as const;
export const CRAFTED = ['glass', 'linen', 'parchment'] as const;
export const RESOURCES = [...RAW, ...CRAFTED] as const;
export type Res = (typeof RESOURCES)[number];
export const isRaw = (r: Res) => (RAW as readonly Res[]).includes(r);

export type CardType = 'raw' | 'crafted' | 'civic' | 'trade' | 'military' | 'science' | 'guild';
export const TYPES: CardType[] = [
  'raw',
  'crafted',
  'civic',
  'trade',
  'military',
  'science',
  'guild',
];
export type Sym = 'stars' | 'letters' | 'gears';
export const SYMBOLS: Sym[] = ['stars', 'letters', 'gears'];

export type Cost = { coins?: number } & Partial<Record<Res, number>>;
export type Who = 'self' | 'neighbours' | 'all';

export interface Effect {
  /** Produces one of these each turn (one option: `n` of it). */
  produce?: { res: Res[]; n?: number; tradable: boolean };
  points?: number;
  shields?: number;
  science?: Sym;
  /** Coins at once. */
  coins?: number;
  /** Buys these kinds from that side for 1 coin instead of 2. */
  discount?: { side: 'left' | 'right' | 'both'; kind: 'raw' | 'crafted' };
  /** Coins at once per card of a type owned by `who`. */
  coinsPer?: { type: CardType | 'stage'; who: Who; n: number };
  /** Points at the end per card of a type (or wonder stage) owned by `who`. */
  pointsPer?: { types: (CardType | 'stage')[]; who: Who; n: number };
  /** A science symbol of the owner's choice, counted at the end. */
  anySymbol?: boolean;
}

export interface CardDef {
  id: string;
  name: LocalizedText;
  age: 1 | 2 | 3;
  type: CardType;
  cost: Cost;
  /** Free to build when the owner already has one of these. */
  chain?: string[];
  /** One copy enters the deck for each of these player counts reached (guilds: none). */
  copies: number[];
  effect: Effect;
}

const n = (en: string, es: string): LocalizedText => ({ en, es });
type Spec = [
  id: string,
  en: string,
  es: string,
  type: CardType,
  cost: Cost,
  copies: number[],
  effect: Effect,
  chain?: string[],
];
const age =
  (a: 1 | 2 | 3) =>
  (specs: Spec[]): CardDef[] =>
    specs.map(([id, en, es, type, cost, copies, effect, chain]) => ({
      id,
      name: n(en, es),
      age: a,
      type,
      cost,
      copies,
      effect,
      ...(chain ? { chain } : {}),
    }));
const make = (res: Res, k = 1, tradable = true): Effect => ({
  produce: { res: [res], n: k, tradable },
});
const either = (...res: Res[]): Effect => ({ produce: { res, tradable: true } });

export const CARDS: CardDef[] = [
  ...age(1)([
    ['lumber', 'Lumber Camp', 'Campamento maderero', 'raw', {}, [3, 4], make('wood')],
    ['stonepit', 'Stone Pit', 'Pozo de piedra', 'raw', {}, [3, 5], make('stone')],
    ['claybed', 'Clay Bed', 'Lecho de arcilla', 'raw', {}, [3, 5], make('clay')],
    ['oreseam', 'Ore Seam', 'Veta de mineral', 'raw', {}, [3, 4], make('ore')],
    ['treefarm', 'Tree Farm', 'Vivero', 'raw', { coins: 1 }, [3], either('wood', 'clay')],
    [
      'hillquarry',
      'Hill Quarry',
      'Cantera del cerro',
      'raw',
      { coins: 1 },
      [3],
      either('stone', 'clay'),
    ],
    [
      'forestcave',
      'Forest Cave',
      'Cueva del bosque',
      'raw',
      { coins: 1 },
      [5],
      either('wood', 'ore'),
    ],
    [
      'openmine',
      'Open Mine',
      'Mina a cielo abierto',
      'raw',
      { coins: 1 },
      [4],
      either('stone', 'ore'),
    ],
    ['glassworks', 'Glassworks', 'Vidriería', 'crafted', {}, [3, 5], make('glass')],
    ['weavery', 'Weavery', 'Tejeduría', 'crafted', {}, [3], make('linen')],
    ['scribehouse', 'Scribe House', 'Casa de escribas', 'crafted', {}, [3], make('parchment')],
    ['altar', 'Altar', 'Altar', 'civic', {}, [3, 5], { points: 2 }],
    ['bathhouse', 'Bathhouse', 'Casa de baños', 'civic', { stone: 1 }, [3, 4], { points: 3 }],
    ['well', 'Town Well', 'Pozo del pueblo', 'civic', {}, [3], { points: 2 }],
    ['tavern', 'Tavern', 'Taberna', 'trade', {}, [4, 5], { coins: 5 }],
    [
      'eastpost',
      'East Trading Post',
      'Puesto del este',
      'trade',
      {},
      [3],
      { discount: { side: 'right', kind: 'raw' } },
    ],
    [
      'westpost',
      'West Trading Post',
      'Puesto del oeste',
      'trade',
      {},
      [3],
      { discount: { side: 'left', kind: 'raw' } },
    ],
    [
      'bazaar',
      'Bazaar',
      'Bazar',
      'trade',
      {},
      [3],
      { discount: { side: 'both', kind: 'crafted' } },
    ],
    ['palisade', 'Palisade', 'Empalizada', 'military', { wood: 1 }, [3, 5], { shields: 1 }],
    ['barracks', 'Barracks', 'Cuartel', 'military', { ore: 1 }, [3], { shields: 1 }],
    ['watchtower', 'Watchtower', 'Atalaya', 'military', { clay: 1 }, [3, 4], { shields: 1 }],
    ['infirmary', 'Infirmary', 'Enfermería', 'science', { linen: 1 }, [3], { science: 'stars' }],
    ['workshop', 'Workshop', 'Taller', 'science', { glass: 1 }, [3], { science: 'gears' }],
    [
      'schoolhouse',
      'Schoolhouse',
      'Escuela',
      'science',
      { parchment: 1 },
      [3, 4],
      { science: 'letters' },
    ],
  ]),
  ...age(2)([
    ['sawmill', 'Sawmill', 'Aserradero', 'raw', { coins: 1 }, [3, 4], make('wood', 2)],
    ['quarry', 'Quarry', 'Cantera', 'raw', { coins: 1 }, [3, 4], make('stone', 2)],
    ['brickyard', 'Brickyard', 'Tejar', 'raw', { coins: 1 }, [3, 4], make('clay', 2)],
    ['foundry', 'Foundry', 'Fundición', 'raw', { coins: 1 }, [3, 4], make('ore', 2)],
    ['glassblower', 'Glassblower', 'Soplador de vidrio', 'crafted', {}, [3, 5], make('glass')],
    ['loom', 'Loom', 'Telar', 'crafted', {}, [3, 5], make('linen')],
    ['press', 'Paper Press', 'Prensa de papel', 'crafted', {}, [3, 5], make('parchment')],
    ['aqueduct', 'Aqueduct', 'Acueducto', 'civic', { stone: 3 }, [3], { points: 5 }, ['bathhouse']],
    [
      'temple',
      'Temple',
      'Templo',
      'civic',
      { wood: 1, clay: 1, glass: 1 },
      [3],
      { points: 3 },
      ['altar'],
    ],
    ['statue', 'Statue', 'Estatua', 'civic', { ore: 2, wood: 1 }, [3], { points: 4 }, ['well']],
    ['courthouse', 'Courthouse', 'Juzgado', 'civic', { clay: 2, linen: 1 }, [3], { points: 4 }],
    [
      'forum',
      'Forum',
      'Foro',
      'trade',
      { clay: 2 },
      [3, 4],
      { produce: { res: ['glass', 'linen', 'parchment'], tradable: false } },
      ['eastpost', 'westpost'],
    ],
    [
      'caravan',
      'Caravanserai',
      'Caravasar',
      'trade',
      { wood: 2 },
      [3, 5],
      { produce: { res: ['wood', 'stone', 'clay', 'ore'], tradable: false } },
      ['bazaar'],
    ],
    [
      'vineyard',
      'Vineyard',
      'Viñedo',
      'trade',
      {},
      [3],
      { coinsPer: { type: 'raw', who: 'all', n: 1 } },
    ],
    [
      'markethall',
      'Market Hall',
      'Lonja',
      'trade',
      {},
      [3],
      { coinsPer: { type: 'crafted', who: 'all', n: 2 } },
    ],
    ['walls', 'Walls', 'Murallas', 'military', { stone: 3 }, [3], { shields: 2 }],
    [
      'training',
      'Training Ground',
      'Campo de instrucción',
      'military',
      { ore: 2, wood: 1 },
      [4, 5],
      { shields: 2 },
    ],
    [
      'stables',
      'Stables',
      'Establos',
      'military',
      { clay: 1, wood: 1, ore: 1 },
      [3, 5],
      { shields: 2 },
      ['barracks'],
    ],
    [
      'archery',
      'Archery Range',
      'Campo de tiro',
      'military',
      { wood: 2, ore: 1 },
      [3],
      { shields: 2 },
      ['watchtower'],
    ],
    [
      'dispensary',
      'Dispensary',
      'Botica',
      'science',
      { ore: 2, glass: 1 },
      [3, 4],
      { science: 'stars' },
      ['infirmary'],
    ],
    [
      'laboratory',
      'Laboratory',
      'Laboratorio',
      'science',
      { clay: 2, parchment: 1 },
      [3, 5],
      { science: 'gears' },
      ['workshop'],
    ],
    [
      'library',
      'Library',
      'Biblioteca',
      'science',
      { stone: 2, linen: 1 },
      [3],
      { science: 'letters' },
      ['schoolhouse'],
    ],
  ]),
  ...age(3)([
    [
      'pantheon',
      'Pantheon',
      'Panteón',
      'civic',
      { clay: 2, ore: 1, glass: 1, linen: 1, parchment: 1 },
      [3],
      { points: 7 },
      ['temple'],
    ],
    [
      'gardens',
      'Gardens',
      'Jardines',
      'civic',
      { clay: 2, wood: 1 },
      [3, 4],
      { points: 5 },
      ['statue'],
    ],
    [
      'townhall',
      'Town Hall',
      'Ayuntamiento',
      'civic',
      { stone: 2, ore: 1, glass: 1 },
      [3, 5],
      { points: 6 },
    ],
    [
      'palace',
      'Palace',
      'Palacio',
      'civic',
      { wood: 1, stone: 1, clay: 1, ore: 1, glass: 1, linen: 1, parchment: 1 },
      [3],
      { points: 8 },
    ],
    [
      'senate',
      'Senate',
      'Senado',
      'civic',
      { wood: 2, stone: 1, ore: 1 },
      [3, 5],
      { points: 6 },
      ['library'],
    ],
    [
      'haven',
      'Haven',
      'Puerto',
      'trade',
      { wood: 1, ore: 1, linen: 1 },
      [3, 4],
      {
        coinsPer: { type: 'raw', who: 'self', n: 1 },
        pointsPer: { types: ['raw'], who: 'self', n: 1 },
      },
      ['forum'],
    ],
    [
      'lighthouse',
      'Lighthouse',
      'Faro',
      'trade',
      { glass: 1, stone: 1 },
      [3],
      {
        coinsPer: { type: 'trade', who: 'self', n: 1 },
        pointsPer: { types: ['trade'], who: 'self', n: 1 },
      },
      ['caravan'],
    ],
    [
      'chamber',
      'Chamber of Commerce',
      'Cámara de comercio',
      'trade',
      { clay: 2, parchment: 1 },
      [4],
      {
        coinsPer: { type: 'crafted', who: 'self', n: 2 },
        pointsPer: { types: ['crafted'], who: 'self', n: 2 },
      },
    ],
    [
      'arena',
      'Arena',
      'Arena',
      'trade',
      { stone: 2, ore: 1 },
      [3, 5],
      {
        coinsPer: { type: 'stage', who: 'self', n: 3 },
        pointsPer: { types: ['stage'], who: 'self', n: 1 },
      },
      ['dispensary'],
    ],
    [
      'fortress',
      'Fortifications',
      'Fortificaciones',
      'military',
      { ore: 3, stone: 1 },
      [3],
      { shields: 3 },
      ['walls'],
    ],
    [
      'circus',
      'Circus',
      'Circo',
      'military',
      { stone: 3, ore: 1 },
      [3, 5],
      { shields: 3 },
      ['training'],
    ],
    [
      'arsenal',
      'Arsenal',
      'Arsenal',
      'military',
      { wood: 2, ore: 1, linen: 1 },
      [3, 4],
      { shields: 3 },
    ],
    [
      'siege',
      'Siege Workshop',
      'Taller de asedio',
      'military',
      { clay: 3, wood: 1 },
      [3, 5],
      { shields: 3 },
      ['laboratory'],
    ],
    [
      'lodge',
      'Lodge',
      'Logia',
      'science',
      { clay: 2, linen: 1, parchment: 1 },
      [3],
      { science: 'stars' },
      ['dispensary'],
    ],
    [
      'observatory',
      'Observatory',
      'Observatorio',
      'science',
      { ore: 2, glass: 1, linen: 1 },
      [3],
      { science: 'gears' },
      ['laboratory'],
    ],
    [
      'university',
      'University',
      'Universidad',
      'science',
      { wood: 2, parchment: 1, glass: 1 },
      [3, 4],
      { science: 'letters' },
      ['library'],
    ],
    [
      'academy',
      'Academy',
      'Academia',
      'science',
      { stone: 3, glass: 1 },
      [3],
      { science: 'stars' },
    ],
    [
      'study',
      'Study',
      'Gabinete',
      'science',
      { wood: 1, linen: 1, parchment: 1 },
      [4, 5],
      { science: 'gears' },
    ],
  ]),
];

export const GUILDS: CardDef[] = age(3)([
  [
    'workers',
    'Workers Guild',
    'Gremio de obreros',
    'guild',
    { ore: 2, clay: 1, stone: 1, wood: 1 },
    [],
    { pointsPer: { types: ['raw'], who: 'neighbours', n: 1 } },
  ],
  [
    'craftsmen',
    'Craftsmen Guild',
    'Gremio de artesanos',
    'guild',
    { ore: 2, stone: 2 },
    [],
    { pointsPer: { types: ['crafted'], who: 'neighbours', n: 2 } },
  ],
  [
    'traders',
    'Traders Guild',
    'Gremio de comerciantes',
    'guild',
    { linen: 1, parchment: 1, glass: 1 },
    [],
    { pointsPer: { types: ['trade'], who: 'neighbours', n: 1 } },
  ],
  [
    'philosophers',
    'Philosophers Guild',
    'Gremio de filósofos',
    'guild',
    { clay: 3, linen: 1, parchment: 1 },
    [],
    { pointsPer: { types: ['science'], who: 'neighbours', n: 1 } },
  ],
  [
    'spies',
    'Spies Guild',
    'Gremio de espías',
    'guild',
    { clay: 3, glass: 1 },
    [],
    { pointsPer: { types: ['military'], who: 'neighbours', n: 1 } },
  ],
  [
    'magistrates',
    'Magistrates Guild',
    'Gremio de magistrados',
    'guild',
    { wood: 3, stone: 1, linen: 1 },
    [],
    { pointsPer: { types: ['civic'], who: 'neighbours', n: 1 } },
  ],
  [
    'shipowners',
    'Shipowners Guild',
    'Gremio de navieros',
    'guild',
    { wood: 3, glass: 1, parchment: 1 },
    [],
    { pointsPer: { types: ['raw', 'crafted', 'guild'], who: 'self', n: 1 } },
  ],
  [
    'scientists',
    'Scientists Guild',
    'Gremio de científicos',
    'guild',
    { wood: 2, ore: 2, parchment: 1 },
    [],
    { anySymbol: true },
  ],
  [
    'builders',
    'Builders Guild',
    'Gremio de constructores',
    'guild',
    { stone: 2, clay: 2, glass: 1 },
    [],
    { pointsPer: { types: ['stage'], who: 'all', n: 1 } },
  ],
]);

/** Every card, the guilds last; a card's number is its index here. */
export const ALL_CARDS: CardDef[] = [...CARDS, ...GUILDS];
export const cardIndex = (id: string) => ALL_CARDS.findIndex((c) => c.id === id);

export interface Stage {
  cost: Cost;
  effect: Effect;
}
export interface Board {
  id: string;
  name: LocalizedText;
  /** What the city itself produces (tradable). */
  base: Res;
  stages: Stage[];
}

export const BOARDS: Board[] = [
  {
    id: 'sunspire',
    name: n('The Sunspire', 'La Aguja del Sol'),
    base: 'stone',
    stages: [
      { cost: { wood: 2 }, effect: { points: 3 } },
      { cost: { clay: 3 }, effect: { points: 5 } },
      { cost: { stone: 4 }, effect: { points: 7 } },
    ],
  },
  {
    id: 'forge',
    name: n('The Ember Forge', 'La Forja de Brasas'),
    base: 'ore',
    stages: [
      { cost: { clay: 2 }, effect: { points: 3 } },
      { cost: { wood: 3 }, effect: { shields: 2 } },
      { cost: { ore: 3, glass: 1 }, effect: { points: 7 } },
    ],
  },
  {
    id: 'gardens',
    name: n('The Glass Gardens', 'Los Jardines de Vidrio'),
    base: 'glass',
    stages: [
      { cost: { clay: 2 }, effect: { points: 3 } },
      { cost: { stone: 2, linen: 1 }, effect: { coins: 9 } },
      { cost: { ore: 2, parchment: 1 }, effect: { points: 7 } },
    ],
  },
  {
    id: 'bazaar',
    name: n('The Silk Exchange', 'La Lonja de la Seda'),
    base: 'linen',
    stages: [
      { cost: { stone: 2 }, effect: { points: 3 } },
      {
        cost: { wood: 2, glass: 1 },
        effect: { produce: { res: ['wood', 'stone', 'clay', 'ore'], tradable: false } },
      },
      { cost: { ore: 3 }, effect: { points: 7 } },
    ],
  },
  {
    id: 'archive',
    name: n('The Star Archive', 'El Archivo Estelar'),
    base: 'parchment',
    stages: [
      { cost: { clay: 2 }, effect: { points: 3 } },
      { cost: { wood: 3, glass: 1 }, effect: { anySymbol: true } },
      { cost: { stone: 3, linen: 1 }, effect: { points: 7 } },
    ],
  },
  {
    id: 'halls',
    name: n('The Timber Halls', 'Los Salones de Madera'),
    base: 'wood',
    stages: [
      { cost: { stone: 2 }, effect: { points: 3 } },
      { cost: { clay: 3 }, effect: { discount: { side: 'both', kind: 'raw' } } },
      { cost: { ore: 2, linen: 1 }, effect: { points: 7 } },
    ],
  },
  {
    id: 'citadel',
    name: n('The Clay Citadel', 'La Ciudadela de Barro'),
    base: 'clay',
    stages: [
      { cost: { wood: 2 }, effect: { points: 3 } },
      {
        cost: { ore: 2, linen: 1 },
        effect: { produce: { res: ['glass', 'linen', 'parchment'], tradable: false } },
      },
      { cost: { clay: 4 }, effect: { points: 7 } },
    ],
  },
];

export const HAND = 7;
export const PICKS = 6;
export const START_COINS = 3;
export const SELL_COINS = 3;
export const TRADE_PRICE = 2;
/** Points for beating a neighbour's strength at the end of each age; a loss costs one. */
export const VICTORY = [1, 3, 5];
export const DEFEAT = 1;
export const SET_BONUS = 7;
export const COINS_PER_POINT = 3;
/** Hands pass left in ages I and III, right in age II. */
export const PASS_LEFT = [true, false, true];
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 5;
