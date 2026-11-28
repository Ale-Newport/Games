/**
 * Trade League content, all invented for this game: the land of Vallmont (a capital, 21 cities
 * in 7 provinces, land roads and sea lanes), five goods with prices and house costs, role cards
 * (the starting hand and the market), patrons that score the cards, and the end-of-game bonus.
 */

export const GOODS = ['brick', 'grain', 'tools', 'wine', 'cloth'] as const;
export type Good = (typeof GOODS)[number];
/** What a good sells for at the market (buying costs 1 more). */
export const PRICE: Record<Good, number> = { brick: 3, grain: 4, tools: 5, wine: 6, cloth: 7 };
/** A house in a city of this good: goods paid plus a base in coins (multiplied as the city fills). */
export const HOUSE_COST: Record<Good, { goods: Partial<Record<Good, number>>; coins: number }> = {
  brick: { goods: { grain: 1 }, coins: 1 },
  grain: { goods: { brick: 1, grain: 1 }, coins: 2 },
  tools: { goods: { brick: 1, tools: 1 }, coins: 3 },
  wine: { goods: { brick: 1, wine: 1 }, coins: 4 },
  cloth: { goods: { brick: 1, cloth: 1 }, coins: 5 },
};
export const STORE = 12;
export const HOUSES = 12;
export const MAX_COLONISTS = { land: 3, sea: 3 } as const;
export const COLONIST_COST: Partial<Record<Good, number>> = { grain: 1, tools: 1 };

// ---------------------------------------------------------------------------------------------
// Vallmont

export interface Province {
  id: string;
  name: string;
}
export const PROVINCES: Province[] = [
  { id: 'orlan', name: 'Orlan' },
  { id: 'brennic', name: 'Brennic' },
  { id: 'sarre', name: 'Sarre' },
  { id: 'vael', name: 'Vael' },
  { id: 'hollin', name: 'Hollin' },
  { id: 'strand', name: 'Strand' },
  { id: 'merrow', name: 'Merrow' },
];
export interface City {
  name: string;
  /** Province index, or −1 for the capital. */
  province: number;
  x: number;
  y: number;
}
export const CITIES: City[] = [
  { name: 'Port Ardent', province: -1, x: 28, y: 33 },
  { name: 'Calder', province: 0, x: 9, y: 12 },
  { name: 'Wyre', province: 0, x: 22, y: 6 },
  { name: 'Haskel', province: 0, x: 17, y: 22 },
  { name: 'Tarsel', province: 1, x: 37, y: 7 },
  { name: 'Loam', province: 1, x: 49, y: 13 },
  { name: 'Fenwick', province: 1, x: 39, y: 22 },
  { name: 'Mireval', province: 2, x: 63, y: 7 },
  { name: 'Ostra', province: 2, x: 77, y: 11 },
  { name: 'Quellin', province: 2, x: 69, y: 23 },
  { name: 'Durn', province: 3, x: 89, y: 22 },
  { name: 'Pell', province: 3, x: 92, y: 38 },
  { name: 'Rookby', province: 3, x: 79, y: 37 },
  { name: 'Ambry', province: 4, x: 52, y: 30 },
  { name: 'Corriss', province: 4, x: 63, y: 40 },
  { name: 'Ebbet', province: 4, x: 46, y: 45 },
  { name: 'Glent', province: 5, x: 11, y: 49 },
  { name: 'Iver', province: 5, x: 23, y: 59 },
  { name: 'Jarrow', province: 5, x: 31, y: 47 },
  { name: 'Kestle', province: 6, x: 57, y: 58 },
  { name: 'Lundy', province: 6, x: 71, y: 53 },
  { name: 'Nairn', province: 6, x: 84, y: 59 },
];
export const CAPITAL = 0;
const C = (name: string) => CITIES.findIndex((c) => c.name === name);
const pairs = (list: [string, string][]) => list.map(([a, b]) => [C(a), C(b)] as [number, number]);
export const ROADS = pairs([
  ['Port Ardent', 'Haskel'],
  ['Port Ardent', 'Fenwick'],
  ['Port Ardent', 'Jarrow'],
  ['Port Ardent', 'Ebbet'],
  ['Calder', 'Wyre'],
  ['Calder', 'Haskel'],
  ['Wyre', 'Tarsel'],
  ['Haskel', 'Fenwick'],
  ['Tarsel', 'Loam'],
  ['Tarsel', 'Fenwick'],
  ['Loam', 'Mireval'],
  ['Loam', 'Ambry'],
  ['Fenwick', 'Ambry'],
  ['Mireval', 'Ostra'],
  ['Mireval', 'Quellin'],
  ['Ostra', 'Durn'],
  ['Quellin', 'Durn'],
  ['Quellin', 'Corriss'],
  ['Ambry', 'Corriss'],
  ['Ambry', 'Ebbet'],
  ['Corriss', 'Rookby'],
  ['Durn', 'Pell'],
  ['Pell', 'Rookby'],
  ['Rookby', 'Lundy'],
  ['Corriss', 'Kestle'],
  ['Ebbet', 'Kestle'],
  ['Ebbet', 'Jarrow'],
  ['Jarrow', 'Iver'],
  ['Glent', 'Iver'],
  ['Glent', 'Jarrow'],
  ['Kestle', 'Lundy'],
  ['Lundy', 'Nairn'],
  ['Nairn', 'Pell'],
]);
export const LANES = pairs([
  ['Port Ardent', 'Calder'],
  ['Port Ardent', 'Glent'],
  ['Calder', 'Wyre'],
  ['Wyre', 'Tarsel'],
  ['Tarsel', 'Mireval'],
  ['Mireval', 'Ostra'],
  ['Ostra', 'Durn'],
  ['Durn', 'Pell'],
  ['Pell', 'Nairn'],
  ['Nairn', 'Kestle'],
  ['Kestle', 'Iver'],
  ['Iver', 'Glent'],
]);
const adjacency = (edges: [number, number][]) => {
  const out: number[][] = CITIES.map(() => []);
  for (const [a, b] of edges) {
    out[a]!.push(b);
    out[b]!.push(a);
  }
  return out;
};
export const LAND_ADJ = adjacency(ROADS);
export const SEA_ADJ = adjacency(LANES);
/** City goods dealt per game: never cloth or wine next to the capital. */
export const CITY_GOODS: Good[] = [
  ...Array<Good>(5).fill('brick'),
  ...Array<Good>(5).fill('grain'),
  ...Array<Good>(4).fill('tools'),
  ...Array<Good>(4).fill('wine'),
  ...Array<Good>(3).fill('cloth'),
];

// ---------------------------------------------------------------------------------------------
// Cards and patrons

export type Role =
  'steward' | 'builder' | 'patrician' | 'reeve' | 'merchant' | 'settler' | 'mimic' | 'specialist';
export type Patron = 'hearth' | 'crown' | 'harvest' | 'coin' | 'banner' | 'craft';
export interface CardDef {
  id: string;
  role: Role;
  patron: Patron;
  /** Specialists: the good they produce and score. */
  good?: Good;
  /** Goods to buy it from the market. */
  cost: Partial<Record<Good, number>>;
  /** Market phase (1–4); 0 for starting cards. */
  phase: number;
}
export const CRAFT_VP: Record<Good, number> = { brick: 3, grain: 3, tools: 2, wine: 2, cloth: 2 };
export const START_HAND: CardDef[] = [
  { id: 's-steward', role: 'steward', patron: 'banner', cost: {}, phase: 0 },
  { id: 's-builder', role: 'builder', patron: 'crown', cost: {}, phase: 0 },
  { id: 's-patrician', role: 'patrician', patron: 'hearth', cost: {}, phase: 0 },
  { id: 's-reeve-a', role: 'reeve', patron: 'harvest', cost: {}, phase: 0 },
  { id: 's-reeve-b', role: 'reeve', patron: 'harvest', cost: {}, phase: 0 },
  { id: 's-merchant', role: 'merchant', patron: 'coin', cost: {}, phase: 0 },
  { id: 's-settler', role: 'settler', patron: 'banner', cost: {}, phase: 0 },
  { id: 's-mimic', role: 'mimic', patron: 'crown', cost: {}, phase: 0 },
];
const m = (
  id: string,
  role: Role,
  patron: Patron,
  phase: number,
  cost: Partial<Record<Good, number>>,
  good?: Good,
): CardDef => ({ id, role, patron, phase, cost, ...(good ? { good } : {}) });
export const MARKET: CardDef[] = [
  // Phase 1
  m('m-mason', 'specialist', 'craft', 1, { brick: 1, grain: 1 }, 'brick'),
  m('m-farmer', 'specialist', 'craft', 1, { grain: 2 }, 'grain'),
  m('m-builder-1', 'builder', 'crown', 1, { brick: 1, tools: 1 }),
  m('m-reeve-1', 'reeve', 'harvest', 1, { grain: 1, tools: 1 }),
  m('m-merchant-1', 'merchant', 'coin', 1, { wine: 1 }),
  m('m-settler-1', 'settler', 'banner', 1, { grain: 1, tools: 1 }),
  m('m-patrician-1', 'patrician', 'hearth', 1, { wine: 1, grain: 1 }),
  // Phase 2
  m('m-smith', 'specialist', 'craft', 2, { tools: 2 }, 'tools'),
  m('m-builder-2', 'builder', 'hearth', 2, { brick: 1, wine: 1 }),
  m('m-reeve-2', 'reeve', 'banner', 2, { grain: 2 }),
  m('m-merchant-2', 'merchant', 'harvest', 2, { wine: 1, tools: 1 }),
  m('m-mimic-1', 'mimic', 'coin', 2, { cloth: 1 }),
  m('m-settler-2', 'settler', 'crown', 2, { tools: 2 }),
  // Phase 3
  m('m-vintner', 'specialist', 'craft', 3, { wine: 2 }, 'wine'),
  m('m-builder-3', 'builder', 'coin', 3, { tools: 1, cloth: 1 }),
  m('m-reeve-3', 'reeve', 'crown', 3, { grain: 1, wine: 1 }),
  m('m-patrician-2', 'patrician', 'banner', 3, { cloth: 1, grain: 1 }),
  m('m-merchant-3', 'merchant', 'hearth', 3, { wine: 2 }),
  m('m-mimic-2', 'mimic', 'harvest', 3, { cloth: 1, brick: 1 }),
  // Phase 4
  m('m-weaver', 'specialist', 'craft', 4, { cloth: 2 }, 'cloth'),
  m('m-builder-4', 'builder', 'harvest', 4, { brick: 2, cloth: 1 }),
  m('m-reeve-4', 'reeve', 'coin', 4, { tools: 1, cloth: 1 }),
  m('m-settler-3', 'settler', 'hearth', 4, { grain: 1, cloth: 1 }),
  m('m-patrician-3', 'patrician', 'crown', 4, { wine: 1, cloth: 1 }),
  m('m-merchant-4', 'merchant', 'banner', 4, { tools: 1, wine: 1 }),
];
export const CARDS: CardDef[] = [...START_HAND, ...MARKET];
export const cardIndex = (id: string) => CARDS.findIndex((c) => c.id === id);
/** Coins added to a market card by its slot in the display, left to right. */
export const SLOT_COINS = [0, 1, 1, 2, 2, 3, 3];
export const DISPLAY = SLOT_COINS.length;
export const END_BONUS = 7;
export const MERCHANT_COINS = 3;
export const SETTLER_COINS = 5;
/** A safety limit: the game also ends after this many turns each. */
export const MAX_TURNS = 40;
