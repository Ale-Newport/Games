/**
 * Reef Dominion content, all invented for this game: twelve reefs with their coral suit and
 * building slots, the currents between them, the deck of suited cards, and the three factions'
 * pieces, costs and scoring tracks.
 */

export const SUITS = ['flame', 'sun', 'tide'] as const;
export type Suit = (typeof SUITS)[number];

export interface Reef {
  name: string;
  suit: Suit;
  slots: number;
  x: number;
  y: number;
}
export const REEFS: Reef[] = [
  { name: 'Brinecorner', suit: 'flame', slots: 1, x: 80, y: 80 },
  { name: 'Glassreef', suit: 'sun', slots: 2, x: 290, y: 60 },
  { name: 'Kelpgarden', suit: 'tide', slots: 2, x: 520, y: 70 },
  { name: 'Pearlhold', suit: 'flame', slots: 1, x: 720, y: 90 },
  { name: 'Saltspire', suit: 'tide', slots: 2, x: 130, y: 250 },
  { name: 'Middlewater', suit: 'flame', slots: 2, x: 360, y: 220 },
  { name: 'Shellward', suit: 'sun', slots: 3, x: 560, y: 250 },
  { name: 'Driftdeep', suit: 'tide', slots: 2, x: 740, y: 280 },
  { name: 'Anemone', suit: 'sun', slots: 1, x: 90, y: 450 },
  { name: 'Coralmaze', suit: 'tide', slots: 3, x: 300, y: 420 },
  { name: 'Sandbar', suit: 'flame', slots: 2, x: 520, y: 450 },
  { name: 'Abyss', suit: 'sun', slots: 1, x: 730, y: 470 },
];
const EDGES: [number, number][] = [
  [0, 1],
  [0, 4],
  [1, 2],
  [1, 5],
  [2, 3],
  [2, 6],
  [3, 7],
  [4, 5],
  [4, 8],
  [5, 6],
  [5, 9],
  [5, 10],
  [6, 7],
  [6, 10],
  [7, 11],
  [8, 9],
  [9, 10],
  [10, 11],
];
export const ADJ: number[][] = REEFS.map((_, i) =>
  EDGES.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])),
);
/** The Shoal's home corner and the Court's, opposite. */
export const SHOAL_HOME = 0;
export const COURT_HOME = 11;

// ---------------------------------------------------------------------------------------------
// Factions

export const FACTIONS = ['shoal', 'court', 'alliance'] as const;
export type Faction = (typeof FACTIONS)[number];

/** Shoal buildings: cost in kelp and points for each one placed (first to sixth). */
export const SHOAL_KINDS = ['farm', 'forge', 'nursery'] as const;
export type ShoalKind = (typeof SHOAL_KINDS)[number];
export const SHOAL_COST = [1, 1, 2, 3, 3, 4];
export const SHOAL_POINTS: Record<ShoalKind, number[]> = {
  farm: [0, 1, 1, 2, 2, 3],
  forge: [0, 1, 2, 3, 3, 4],
  nursery: [0, 1, 1, 2, 2, 3],
};
export const SHOAL_WARRIORS = 25;
export const SHOAL_ACTIONS = 3;

/** Court roosts: points each evening by how many stand. */
export const ROOSTS = 7;
export const ROOST_POINTS = [0, 1, 2, 3, 3, 4, 5, 5];
export const COURT_WARRIORS = 20;
export const DECREE = ['recruit', 'move', 'battle', 'build'] as const;
export type Column = (typeof DECREE)[number];

/** Alliance sympathy: supporters to spread it and points for each token placed. */
export const SYMPATHY = 10;
export const SYMPATHY_COST = [1, 1, 1, 2, 2, 2, 3, 3, 3, 3];
export const SYMPATHY_POINTS = [0, 1, 1, 1, 2, 2, 3, 3, 4, 4];
export const ALLIANCE_WARRIORS = 10;
export const SUPPORTERS_CAP = 5;
/** Officers the Alliance can have, each giving one night operation. */
export const OFFICERS = 5;

/** Points for removing an enemy building or token. */
export const REMOVE_POINTS = 1;
export const WIN_POINTS = 30;
export const MAX_ROUNDS = 20;
export const HAND_LIMIT = 5;
export const CARDS_PER_SUIT = 12;
