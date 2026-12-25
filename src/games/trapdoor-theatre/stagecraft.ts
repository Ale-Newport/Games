/**
 * The vocabulary scenes are written in: props (pieces of the set), cues (what makes them misbehave)
 * and house rules (mods). Everything is plain data in tile units; `engine.ts` brings it to life.
 */

/** Tile rectangle: x, y, width, height. */
export type Rect = readonly [number, number, number, number];
export type Dir = 'u' | 'd' | 'l' | 'r';

/**
 * - `set` solid scenery · `belt` solid that carries whoever stands on it · `glass` solid, unseen
 *   until touched · `paint` looks solid, is not · `pins` needles · `mock` painted needles
 * - `lamp` hot stage lamp (always hurts) · `bag` sandbag: hangs, hurts while falling, then is solid
 * - `bell` the goal · `fake` a bell with no clapper · `spring` trampoline · `hoop` turns gravity
 *   over · `lever` a switch for cues
 */
export type Kind =
  | 'set'
  | 'belt'
  | 'glass'
  | 'paint'
  | 'pins'
  | 'mock'
  | 'lamp'
  | 'bag'
  | 'bell'
  | 'fake'
  | 'spring'
  | 'hoop'
  | 'lever';

export interface Prop {
  k: Kind;
  r: Rect;
  /** Which way needles point (or a trampoline throws). */
  dir?: Dir;
  /** Starts hidden. */
  off?: boolean;
  /** Fills a hole cut in the floor or the ceiling (a trapdoor). */
  cut?: boolean;
  /** Swings by (dx, dy) tiles and back every `period` ticks, starting at `phase`. */
  osc?: readonly [dx: number, dy: number, period: number, phase?: number];
  /** On for `on` ticks, off for `off`, starting at `phase`. */
  blink?: readonly [on: number, off: number, phase?: number];
  /** Belt speed in tiles/s, or trampoline power in tiles of height. */
  v?: number;
}

/** House rules: how the performer and the stage behave. */
export interface Mods {
  /** Gravity: 1 down, −1 up. */
  g: 1 | -1;
  /** Left is right and right is left. */
  mirror: boolean;
  /** Tock cannot stop running (only turn round). */
  autorun: boolean;
  /** Hops on its own every so many ticks (0: never). */
  hop: number;
  /** Jumps left (−1: no limit). */
  jumps: number;
  /** Jumping turns gravity over instead. */
  flipjump: boolean;
  /** Gravity's strength. */
  float: number;
  /** Running speed. */
  fast: number;
  /** Slippery boards. */
  slip: boolean;
  /** Wind, in tiles/s. */
  wind: number;
  /** Wind that turns round every `gustP` ticks. */
  gust: number;
  gustP: number;
  /** Gravity turns over every so many ticks (0: never). */
  tilt: number;
  /** Lights out: how many tiles Tock can see (0: lit). */
  dark: number;
  /** A shadow repeats every move this many ticks later (0: none). Touching it hurts. */
  echo: number;
  /** A reflection does the same from the other side of the stage. */
  twin: number;
}

export const PLAIN: Mods = {
  g: 1,
  mirror: false,
  autorun: false,
  hop: 0,
  jumps: -1,
  flipjump: false,
  float: 1,
  fast: 1,
  slip: false,
  wind: 0,
  gust: 0,
  gustP: 90,
  tilt: 0,
  dark: 0,
  echo: 0,
  twin: 0,
};

export type Act =
  | { t: 'go'; id: string; dx: number; dy: number; v: number; wait: number }
  | { t: 'put'; id: string; x: number; y: number; wait: number }
  | { t: 'drop'; id: string; wait: number }
  | { t: 'show'; id: string; wait: number }
  | { t: 'hide'; id: string; wait: number }
  | { t: 'chase'; id: string; v: number; wait: number }
  /** Changes a belt's speed. */
  | { t: 'spin'; id: string; v: number; wait: number }
  | { t: 'mod'; set: Partial<Mods>; wait: number };

export type Trigger =
  /** The performer's middle is inside the tile box. `air`: only while off the ground. */
  | { t: 'zone'; x0: number; x1: number; y0: number; y1: number; air?: boolean }
  | { t: 'time'; n: number }
  /** The n-th jump of this attempt. */
  | { t: 'jump'; n: number }
  | { t: 'touch'; id: string }
  /** Standing on a piece. */
  | { t: 'on'; id: string }
  /** Within so many tiles of a piece. */
  | { t: 'near'; id: string; d: number }
  /** Standing still for so many ticks. */
  | { t: 'still'; n: number };

export interface Cue {
  on: Trigger;
  do: Act[];
  /** Only after the cue with this index has been given. */
  need?: number;
  /** Given again every time the trigger starts (not just once). */
  rep?: boolean;
}

export type Pair = readonly [en: string, es: string];

export interface Scene {
  name: Pair;
  hint: Pair;
  /** Start tile (default 2, 10). */
  p?: readonly [number, number];
  /** Bell tile (default 21, 10). */
  b?: readonly [number, number];
  /** Extra settings of the bell. */
  bell?: Partial<Prop>;
  /** Holes in the floor and in the ceiling: [x, width]. */
  gaps?: readonly (readonly [number, number])[];
  cgaps?: readonly (readonly [number, number])[];
  solid?: readonly Rect[];
  /** Fixed needles: [x, y, how many, direction]. */
  pins?: readonly (readonly [number, number, number, Dir?])[];
  props?: Record<string, Prop>;
  cues?: Cue[];
  mods?: Partial<Mods>;
  /** The golden ticket's tile (scenes 3, 6 and 9 of each act). */
  ticket?: readonly [number, number];
}

type Extra = Partial<Omit<Prop, 'k' | 'r'>>;
const prop =
  (k: Kind) =>
  (x: number, y: number, w = 1, h = 1, o: Extra = {}): Prop => ({ k, r: [x, y, w, h], ...o });

export const set = prop('set');
export const belt = prop('belt');
export const glass = prop('glass');
export const paint = prop('paint');
export const lamp = prop('lamp');
export const bag = prop('bag');
export const fake = (x: number, y: number, o: Extra = {}) => prop('fake')(x, y, 1, 1, o);
export const hoop = (x: number, y: number, o: Extra = {}) => prop('hoop')(x, y, 1, 1, o);
export const lever = (x: number, y: number, o: Extra = {}) => prop('lever')(x, y, 1, 1, o);
export const spring = (x: number, y: number, v = 5, o: Extra = {}) =>
  prop('spring')(x, y, 1, 1, { v, ...o });
/** `n` needles in a row (or a column, when they point sideways). */
export const pins = (x: number, y: number, n = 1, dir: Dir = 'u', o: Extra = {}): Prop => ({
  k: 'pins',
  r: dir === 'u' || dir === 'd' ? [x, y, n, 1] : [x, y, 1, n],
  dir,
  ...o,
});
export const mock = (x: number, y: number, n = 1, dir: Dir = 'u'): Prop => ({
  ...pins(x, y, n, dir),
  k: 'mock',
});
/** A trapdoor in the floor, and one in the ceiling. */
export const trap = (x: number, w: number, o: Extra = {}) => set(x, 11, w, 2, { cut: true, ...o });
export const ctrap = (x: number, w: number, o: Extra = {}) => set(x, 0, w, 1, { cut: true, ...o });
export const OFF: Extra = { off: true };

export const go = (id: string, dx: number, dy: number, v: number, wait = 0): Act => ({
  t: 'go',
  id,
  dx,
  dy,
  v,
  wait,
});
export const put = (id: string, x: number, y: number, wait = 0): Act => ({
  t: 'put',
  id,
  x,
  y,
  wait,
});
export const drop = (id: string, wait = 0): Act => ({ t: 'drop', id, wait });
export const show = (id: string, wait = 0): Act => ({ t: 'show', id, wait });
export const hide = (id: string, wait = 0): Act => ({ t: 'hide', id, wait });
export const chase = (id: string, v: number, wait = 0): Act => ({ t: 'chase', id, v, wait });
export const spin = (id: string, v: number, wait = 0): Act => ({ t: 'spin', id, v, wait });
export const mod = (m: Partial<Mods>, wait = 0): Act => ({ t: 'mod', set: m, wait });

/** Cue builders. Columns run from x0 up to (not including) x1. */
export const at = (x0: number, x1: number, ...acts: Act[]): Cue => ({
  on: { t: 'zone', x0, x1, y0: -9, y1: 99 },
  do: acts,
});
export const box = (x0: number, x1: number, y0: number, y1: number, ...acts: Act[]): Cue => ({
  on: { t: 'zone', x0, x1, y0, y1 },
  do: acts,
});
export const air = (x0: number, x1: number, ...acts: Act[]): Cue => ({
  on: { t: 'zone', x0, x1, y0: -9, y1: 99, air: true },
  do: acts,
});
export const time = (n: number, ...acts: Act[]): Cue => ({ on: { t: 'time', n }, do: acts });
export const jumped = (n: number, ...acts: Act[]): Cue => ({ on: { t: 'jump', n }, do: acts });
export const touch = (id: string, ...acts: Act[]): Cue => ({ on: { t: 'touch', id }, do: acts });
export const on = (id: string, ...acts: Act[]): Cue => ({ on: { t: 'on', id }, do: acts });
export const near = (id: string, d: number, ...acts: Act[]): Cue => ({
  on: { t: 'near', id, d },
  do: acts,
});
export const still = (n: number, ...acts: Act[]): Cue => ({ on: { t: 'still', n }, do: acts });
export const after = (need: number, cue: Cue): Cue => ({ ...cue, need });
export const again = (cue: Cue): Cue => ({ ...cue, rep: true });
