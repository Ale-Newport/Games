/**
 * Trapdoor Theatre: the rules, at 60 ticks a second. Tock, a wind-up owl, must ring the call bell of
 * every scene while an unseen stagehand works against it: a scene is a set of props plus cues that
 * move, drop, show, hide or change them when Tock crosses a line, jumps, waits or touches something.
 *
 * Everything is deterministic (there is no chance anywhere): the same moves always meet the same
 * tricks, so a trick can be learnt. A breakage costs only the attempt. `step` is pure; `advance`
 * is the same step on a state the caller owns (the route finder uses it).
 */
import { SCENES } from './scenes';
import {
  PLAIN,
  type Act,
  type Dir,
  type Kind,
  type Mods,
  type Prop,
  type Rect,
} from './stagecraft';

export const TILE = 20;
export const COLS = 24;
export const ROWS = 13;
export const VIEW_W = COLS * TILE;
export const VIEW_H = ROWS * TILE;
export const HZ = 60;
export const ACT_SIZE = 9;
export const ACT_COUNT = SCENES.length / ACT_SIZE;

export const HERO_W = 12;
export const HERO_H = 16;
const RUN = 2.4;
const GROUND_ACCEL = 0.5;
const AIR_ACCEL = 0.38;
const SLIP_ACCEL = 0.05;
const GRAVITY = 0.42;
const JUMP = 6.6;
const JUMP_CUT = 2.4;
const FALL_CAP = 7.5;
const COYOTE = 6;
const BUFFER = 7;
/** Needles take this long to come out, and only then hurt. */
export const POP = 8;
export const DYING = 26;
export const CLEARING = 48;
export const INTRO = 26;
const EPS = 0.01;

export const ACTIONS = ['idle', 'left', 'right', 'jump', 'left-jump', 'right-jump'] as const;
export type Move = (typeof ACTIONS)[number];

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A piece of the set in play, in pixels. */
export interface Piece extends Box {
  id: string;
  k: Kind;
  dir: Dir;
  on: boolean;
  /** Ticks since it last appeared. */
  age: number;
  /** Legs still to travel: [dx, dy, pixels per tick]. */
  legs: [number, number, number][];
  /** Falling speed (0: not falling). */
  fall: number;
  chase: number;
  v: number;
  osc: [number, number, number, number] | null;
  blink: [number, number, number] | null;
  /** Pixels moved this tick (drawing, and which bags hurt). */
  mx: number;
  my: number;
  /** A sandbag that has landed; glass that has been touched; a lever that is thrown. */
  set: boolean;
  /** Whether the performer was touching it a tick ago. */
  met: boolean;
  /** Animation countdown after being used. */
  hit: number;
}

export interface Hero {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  ground: boolean;
  /** The piece underfoot (−1: fixed scenery, −2: nothing). */
  ride: number;
  coyote: number;
  buffer: number;
  /** Whether jump was held a tick ago, and whether letting go still shortens this jump. */
  held: boolean;
  rising: boolean;
  jumps: number;
  still: number;
}

export type Fate = 'fall' | 'pins' | 'crush' | 'lamp' | 'bag' | 'echo';

export interface Show {
  /** Scene being played, and the range of this run. */
  scene: number;
  first: number;
  last: number;
  /** Ticks into this attempt. */
  tick: number;
  hero: Hero;
  pieces: Piece[];
  /** For each cue: −1 not given yet; otherwise the tick it was given. */
  given: number[];
  /** For repeating cues: whether the trigger was active a tick ago. */
  armed: boolean[];
  queue: { at: number; act: Act }[];
  mods: Mods;
  /** Where the performer has been (only for shadows and reflections). */
  trail: [number, number][];
  /** Countdowns: broken, bell rung, curtain opening. */
  dying: number;
  clearing: number;
  intro: number;
  fate: Fate | null;
  /** Breakages: this scene and this run. */
  tries: number;
  deaths: number;
  /** Feathers left where Tock broke in this scene: the latest few. */
  marks: [number, number][];
  /** Ticket picked up in this attempt; scenes whose ticket is banked. */
  ticket: boolean;
  tickets: number[];
  score: number;
  cleared: number;
  /** Ticks of this whole run. */
  steps: number;
  over: boolean;
  won: boolean;
  events: string[];
}

/* ---------- Setting the stage ---------- */

interface Needles extends Box {
  dir: Dir;
}
export interface Stage {
  solids: Box[];
  needles: Needles[];
  start: [number, number];
  ticket: [number, number] | null;
}

const px = ([x, y, w, h]: Rect): Box => ({ x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE });

/** The columns left between holes, as [x, width] runs. */
function spans(holes: readonly (readonly [number, number])[]): [number, number][] {
  const open = new Set<number>();
  for (const [x, w] of holes) for (let k = 0; k < w; k++) open.add(x + k);
  const out: [number, number][] = [];
  for (let x = 0; x < COLS; x++) {
    if (open.has(x)) continue;
    const tail = out.at(-1);
    if (tail && tail[0] + tail[1] === x) tail[1]++;
    else out.push([x, 1]);
  }
  return out;
}

const stages = new Map<number, Stage>();

/** The fixed scenery of a scene: walls, floor and ceiling (with their holes), needles, start. */
export function stageOf(index: number): Stage {
  const known = stages.get(index);
  if (known) return known;
  const def = SCENES[index]!;
  const cuts = Object.values(def.props ?? {}).filter((p) => p.cut);
  const under = cuts.filter((p) => p.r[1] > 5).map((p) => [p.r[0], p.r[2]] as const);
  const over = cuts.filter((p) => p.r[1] <= 5).map((p) => [p.r[0], p.r[2]] as const);
  const stage: Stage = {
    solids: [
      ...spans([...(def.cgaps ?? []), ...over]).map(([x, w]) => px([x, 0, w, 1])),
      ...spans([...(def.gaps ?? []), ...under]).map(([x, w]) => px([x, 11, w, 2])),
      // The wings: solid far above and below, so nobody walks round them.
      px([-2, -4, 3, 22]),
      px([23, -4, 3, 22]),
      ...(def.solid ?? []).map(px),
    ],
    needles: (def.pins ?? []).map(([x, y, n, dir = 'u']) => ({
      ...px(dir === 'u' || dir === 'd' ? [x, y, n, 1] : [x, y, 1, n]),
      dir,
    })),
    start: [...(def.p ?? [2, 10])] as [number, number],
    ticket: def.ticket ? [def.ticket[0] * TILE, def.ticket[1] * TILE] : null,
  };
  stages.set(index, stage);
  return stage;
}

function newPiece(id: string, p: Prop): Piece {
  const blink = p.blink ? ([p.blink[0], p.blink[1], p.blink[2] ?? 0] as Piece['blink']) : null;
  const piece: Piece = {
    id,
    k: p.k,
    dir: p.dir ?? 'u',
    ...px(p.r),
    on: !p.off,
    age: 99,
    legs: [],
    fall: 0,
    chase: 0,
    v: p.v ?? 0,
    osc: p.osc ? [p.osc[0] * TILE, p.osc[1] * TILE, p.osc[2], p.osc[3] ?? 0] : null,
    blink,
    mx: 0,
    my: 0,
    set: false,
    met: false,
    hit: 0,
  };
  if (blink) piece.on = blinkOn(blink, 0);
  if (piece.osc) {
    piece.x += piece.osc[0] * swing(piece.osc, 0);
    piece.y += piece.osc[1] * swing(piece.osc, 0);
  }
  return piece;
}

const blinkOn = ([on, off, phase]: [number, number, number], tick: number) =>
  (tick + phase) % (on + off) < on;

/** Where a swinging piece is, 0..1 of its reach: out and back at a steady pace. */
function swing(osc: [number, number, number, number], tick: number): number {
  const f = ((tick + osc[3]) % osc[2]) / osc[2];
  return f < 0.5 ? f * 2 : 2 - f * 2;
}

function newHero(stage: Stage, g: 1 | -1): Hero {
  const [tx, ty] = stage.start;
  return {
    x: tx * TILE + (TILE - HERO_W) / 2,
    y: g > 0 ? (ty + 1) * TILE - HERO_H : ty * TILE,
    vx: 0,
    vy: 0,
    facing: tx < COLS / 2 ? 1 : -1,
    ground: true,
    ride: -1,
    coyote: COYOTE,
    buffer: 0,
    held: false,
    rising: false,
    jumps: 0,
    still: 0,
  };
}

/** Puts everything back where the scene starts (the counters of the run stay). */
function setScene(s: Show): void {
  const def = SCENES[s.scene]!;
  const [bx, by] = def.b ?? [21, 10];
  s.tick = 0;
  s.mods = { ...PLAIN, ...def.mods };
  s.hero = newHero(stageOf(s.scene), s.mods.g);
  s.pieces = [
    newPiece('bell', { k: 'bell', r: [bx, by, 1, 1], ...def.bell }),
    ...Object.entries(def.props ?? {}).map(([id, p]) => newPiece(id, p)),
  ];
  s.given = (def.cues ?? []).map(() => -1);
  s.armed = (def.cues ?? []).map(() => false);
  s.queue = [];
  s.trail = [];
  s.dying = 0;
  s.clearing = 0;
  s.fate = null;
  s.ticket = false;
}

/** A run from one scene to another (both included). */
export function newShow(first = 0, last = SCENES.length - 1): Show {
  const s = {
    scene: first,
    first,
    last,
    intro: INTRO,
    tries: 0,
    deaths: 0,
    marks: [],
    tickets: [],
    score: 0,
    cleared: 0,
    steps: 0,
    over: false,
    won: false,
    events: [],
  } as unknown as Show;
  setScene(s);
  return s;
}

/** A copy that shares nothing (the fixed parts of a piece are never written to). */
export function cloneShow(s: Show): Show {
  return {
    ...s,
    hero: { ...s.hero },
    pieces: s.pieces.map((p) => ({ ...p, legs: p.legs.map((l) => [...l] as typeof l) })),
    given: s.given.slice(),
    armed: s.armed.slice(),
    queue: s.queue.slice(),
    mods: { ...s.mods },
    trail: s.trail.slice(),
    marks: s.marks.slice(),
    tickets: s.tickets.slice(),
    events: [],
  };
}

/* ---------- Collisions ---------- */

const overlaps = (x: number, y: number, w: number, h: number, b: Box) =>
  x < b.x + b.w - EPS && x + w > b.x + EPS && y < b.y + b.h - EPS && y + h > b.y + EPS;

export const isSolid = (p: Piece) =>
  p.on && (p.k === 'set' || p.k === 'belt' || p.k === 'glass' || (p.k === 'bag' && p.set));

function heroHits(s: Show, stage: Stage, skip: number): boolean {
  const { x, y } = s.hero;
  for (const b of stage.solids) if (overlaps(x, y, HERO_W, HERO_H, b)) return true;
  for (let i = 0; i < s.pieces.length; i++) {
    const p = s.pieces[i]!;
    if (i !== skip && isSolid(p) && overlaps(x, y, HERO_W, HERO_H, p)) return true;
  }
  return false;
}

/** Moves the performer along one axis up to the first obstacle; returns what stopped it. */
function slide(s: Show, stage: Stage, axis: 'x' | 'y', d: number): number | null {
  if (d === 0) return null;
  const h = s.hero;
  const size = axis === 'x' ? HERO_W : HERO_H;
  const from = h[axis];
  let to = from + d;
  let stop: number | null = null;
  const test = (b: Box, index: number) => {
    const x = axis === 'x' ? to : h.x;
    const y = axis === 'y' ? to : h.y;
    if (!overlaps(x, y, HERO_W, HERO_H, b)) return;
    // Already inside (a corner case of moving scenery): let it out instead of sticking.
    if (overlaps(h.x, h.y, HERO_W, HERO_H, b)) return;
    to = d > 0 ? b[axis] - size : b[axis] + (axis === 'x' ? b.w : b.h);
    stop = index;
  };
  for (const b of stage.solids) test(b, -1);
  for (let i = 0; i < s.pieces.length; i++) if (isSolid(s.pieces[i]!)) test(s.pieces[i]!, i);
  h[axis] = to;
  return stop;
}

function die(s: Show, fate: Fate): void {
  if (s.dying || s.clearing) return;
  s.dying = DYING;
  s.fate = fate;
  s.tries++;
  s.deaths++;
  s.marks.push([
    Math.round(s.hero.x),
    Math.round(Math.min(Math.max(s.hero.y, 0), VIEW_H - HERO_H)),
  ]);
  if (s.marks.length > 6) s.marks.shift();
  s.events.push('break');
}

/* ---------- Scenery ---------- */

/** Moves a solid piece one axis at a time, carrying or pushing the performer, or squashing it. */
function shiftSolid(s: Show, stage: Stage, i: number, dx: number, dy: number): void {
  const p = s.pieces[i]!;
  const h = s.hero;
  // What falls drops away from under the feet; it carries nobody down.
  const rides = h.ride === i && !(p.fall > 0);
  for (const axis of ['x', 'y'] as const) {
    const d = axis === 'x' ? dx : dy;
    if (d === 0) continue;
    p[axis] += d;
    if (rides) {
      const before = h[axis];
      h[axis] += d;
      if (heroHits(s, stage, i)) {
        h[axis] = before;
        if (overlaps(h.x, h.y, HERO_W, HERO_H, p)) {
          // Against the ceiling, with the floor still coming up.
          h[axis] += d;
          die(s, 'crush');
        }
      }
    } else if (overlaps(h.x, h.y, HERO_W, HERO_H, p)) {
      const size = axis === 'x' ? HERO_W : HERO_H;
      h[axis] = d > 0 ? p[axis] + (axis === 'x' ? p.w : p.h) : p[axis] - size;
      if (axis === 'y' && h.vy * d < 0) h.vy = 0;
      if (heroHits(s, stage, i)) die(s, 'crush');
    }
  }
}

function movePieces(s: Show, stage: Stage): void {
  const h = s.hero;
  for (let i = 0; i < s.pieces.length; i++) {
    const p = s.pieces[i]!;
    p.age++;
    if (p.hit > 0) p.hit--;
    if (p.blink) {
      const on = blinkOn(p.blink, s.tick);
      if (on && !p.on) {
        p.age = 0;
        p.on = true;
        if (isSolid(p) && overlaps(h.x, h.y, HERO_W, HERO_H, p)) die(s, 'crush');
      } else p.on = on;
    }
    p.mx = 0;
    p.my = 0;
    if (!p.on && !p.legs.length && !p.osc) continue;
    let dx = 0;
    let dy = 0;
    if (p.osc) {
      const f = swing(p.osc, s.tick) - swing(p.osc, s.tick - 1 < 0 ? 0 : s.tick - 1);
      dx += p.osc[0] * f;
      dy += p.osc[1] * f;
    }
    const leg = p.legs[0];
    if (leg) {
      const far = Math.hypot(leg[0], leg[1]);
      if (far <= leg[2]) {
        dx += leg[0];
        dy += leg[1];
        p.legs.shift();
      } else {
        const mx = (leg[0] / far) * leg[2];
        const my = (leg[1] / far) * leg[2];
        dx += mx;
        dy += my;
        leg[0] -= mx;
        leg[1] -= my;
      }
    }
    if (p.fall > 0) {
      p.fall = Math.min(p.fall + 0.5, 9);
      dy += p.fall;
    }
    if (p.chase > 0) {
      const cx = h.x + HERO_W / 2 - (p.x + p.w / 2);
      const cy = h.y + HERO_H / 2 - (p.y + p.h / 2);
      const far = Math.hypot(cx, cy);
      if (far > 0.5) {
        dx += (cx / far) * Math.min(p.chase, far);
        dy += (cy / far) * Math.min(p.chase, far);
      }
    }
    p.mx = dx;
    p.my = dy;
    if (dx === 0 && dy === 0) continue;
    if (isSolid(p)) shiftSolid(s, stage, i, dx, dy);
    else {
      p.x += dx;
      p.y += dy;
    }
    if (p.k === 'bag' && p.fall > 0) {
      const under = [...stage.solids, ...s.pieces.filter((q) => q !== p && isSolid(q))].find((b) =>
        overlaps(p.x + 2, p.y, p.w - 4, p.h, b),
      );
      if (under) {
        p.y = under.y - p.h;
        p.fall = 0;
        // It lands as a block — on top of the performer if it is there.
        p.set = true;
        s.events.push('thud');
        if (overlaps(h.x, h.y, HERO_W, HERO_H, p)) die(s, 'bag');
      }
    }
    if (p.y > VIEW_H + 120 || p.y < -260) {
      p.on = false;
      p.fall = 0;
    }
  }
}

/* ---------- The performer ---------- */

/** Which way the wind pushes now, in tiles per second. */
export const windNow = (s: Show) =>
  s.mods.wind +
  (s.mods.gust ? s.mods.gust * (Math.floor(s.tick / s.mods.gustP) % 2 === 0 ? 1 : -1) : 0);

function moveHero(s: Show, stage: Stage, move: Move): void {
  const h = s.hero;
  const m = s.mods;
  let dir = move.startsWith('left') ? -1 : move.startsWith('right') ? 1 : 0;
  let jump = move.endsWith('jump');
  if (m.mirror) dir = -dir;
  if (dir) h.facing = dir as 1 | -1;
  else if (m.autorun) dir = h.facing;
  h.still = dir === 0 && !jump && h.ground ? h.still + 1 : 0;
  if (m.hop && s.tick % m.hop === 0 && h.ground) {
    h.buffer = 1;
    h.held = jump = true;
  }

  const top = RUN * m.fast;
  const accel = h.ground ? (m.slip ? SLIP_ACCEL : GROUND_ACCEL) : AIR_ACCEL;
  const want = dir * top;
  h.vx = h.vx < want ? Math.min(h.vx + accel, want) : Math.max(h.vx - accel, want);

  if (jump && !h.held) h.buffer = BUFFER;
  if (h.buffer > 0 && (h.ground || h.coyote > 0) && m.jumps !== 0) {
    h.buffer = 0;
    h.coyote = 0;
    h.jumps++;
    if (m.jumps > 0) m.jumps--;
    if (m.flipjump) {
      m.g = -m.g as 1 | -1;
      h.vy = 0;
      s.events.push('flip');
    } else {
      h.vy = -JUMP * m.g;
      h.rising = true;
      s.events.push('jump');
    }
    h.ground = false;
    h.ride = -2;
  } else if (h.buffer > 0) h.buffer--;
  h.held = jump;
  // Letting go early makes a shorter hop.
  if (h.rising && !jump && h.vy * m.g < -JUMP_CUT) h.vy = -JUMP_CUT * m.g;
  if (h.vy * m.g >= 0) h.rising = false;

  h.vy += GRAVITY * m.float * m.g;
  h.vy = Math.max(-12, Math.min(12, h.vy));
  if (h.vy * m.g > FALL_CAP) h.vy = FALL_CAP * m.g;

  const under = h.ride >= 0 ? s.pieces[h.ride] : undefined;
  const carried = under?.k === 'belt' ? (under.v * TILE) / HZ : 0;
  const side = slide(s, stage, 'x', h.vx + carried + (windNow(s) * TILE) / HZ);
  if (side !== null) {
    h.vx = 0;
    if (side >= 0) s.pieces[side]!.set ||= s.pieces[side]!.k === 'glass';
  }
  const was = h.ground;
  const hit = slide(s, stage, 'y', h.vy);
  h.ground = false;
  h.ride = -2;
  if (hit !== null) {
    if (h.vy * m.g > 0) {
      h.ground = true;
      h.ride = hit;
      if (!was) s.events.push('land');
    } else h.rising = false;
    h.vy = 0;
    if (hit >= 0 && s.pieces[hit]!.k === 'glass') s.pieces[hit]!.set = true;
  }
  h.coyote = h.ground ? COYOTE : Math.max(0, h.coyote - 1);
}

/* ---------- What hurts, helps and rings ---------- */

/** The part of a needle strip that hurts: a little less than what is drawn. */
export function sting(b: Box, dir: Dir): Box {
  if (dir === 'u') return { x: b.x + 4, y: b.y + 8, w: b.w - 8, h: b.h - 8 };
  if (dir === 'd') return { x: b.x + 4, y: b.y, w: b.w - 8, h: b.h - 8 };
  if (dir === 'l') return { x: b.x + 8, y: b.y + 4, w: b.w - 8, h: b.h - 8 };
  return { x: b.x, y: b.y + 4, w: b.w - 8, h: b.h - 8 };
}

/** Where the shadow and the reflection are now (null: not on stage). */
export function shadows(s: Show): { echo: [number, number] | null; twin: [number, number] | null } {
  const past = (delay: number) =>
    delay > 0 && s.trail.length >= delay ? s.trail[s.trail.length - delay]! : null;
  const t = past(s.mods.twin);
  return { echo: past(s.mods.echo), twin: t && [VIEW_W - t[0] - HERO_W, t[1]] };
}

/** `nerve` widens everything that hurts by so many pixels (only the route finder uses it). */
function contacts(s: Show, stage: Stage, nerve: number): void {
  const h = s.hero;
  const hurts = (b: Box) =>
    overlaps(h.x - nerve, h.y - nerve, HERO_W + nerve * 2, HERO_H + nerve * 2, b);
  if (h.y > VIEW_H + 10 || h.y < -40) return die(s, 'fall');
  for (const n of stage.needles) if (hurts(sting(n, n.dir))) return die(s, 'pins');
  const { echo, twin } = shadows(s);
  for (const e of [echo, twin])
    if (e && hurts({ x: e[0] + 3, y: e[1] + 3, w: HERO_W - 6, h: HERO_H - 6 }))
      return die(s, 'echo');

  for (const p of s.pieces) {
    if (!p.on) {
      p.met = false;
      continue;
    }
    const meets = overlaps(h.x, h.y, HERO_W, HERO_H, p);
    switch (p.k) {
      case 'pins':
        if (p.age >= POP && hurts(sting(p, p.dir))) return die(s, 'pins');
        break;
      case 'lamp':
        if (hurts({ x: p.x + 3, y: p.y + 3, w: p.w - 6, h: p.h - 6 })) return die(s, 'lamp');
        break;
      case 'bag':
        if (!p.set && p.fall > 0 && hurts({ x: p.x + 2, y: p.y, w: p.w - 4, h: p.h }))
          return die(s, 'bag');
        break;
      case 'bell':
        if (meets) {
          s.clearing = CLEARING;
          p.hit = CLEARING;
          s.events.push('bell');
          return;
        }
        break;
      case 'fake':
        if (meets) {
          p.on = false;
          s.events.push('honk');
        }
        break;
      case 'spring': {
        const pad: Box = { x: p.x + 1, y: p.dir === 'd' ? p.y : p.y + 10, w: p.w - 2, h: 10 };
        const up = p.dir === 'd' ? -1 : 1;
        if (up === s.mods.g && h.vy * up >= 0 && overlaps(h.x, h.y, HERO_W, HERO_H + 0.5, pad)) {
          h.vy = -Math.sqrt(2 * GRAVITY * p.v * TILE) * up;
          h.rising = false;
          h.ground = false;
          h.ride = -2;
          h.coyote = 0;
          h.buffer = 0;
          p.hit = 14;
          s.events.push('spring');
        }
        break;
      }
      case 'hoop':
        if (meets && !p.met) {
          s.mods.g = -s.mods.g as 1 | -1;
          h.ground = false;
          h.ride = -2;
          h.coyote = 0;
          h.rising = false;
          p.hit = 14;
          s.events.push('flip');
        }
        break;
      case 'lever':
        if (meets && !p.set) {
          p.set = true;
          s.events.push('lever');
        }
        break;
      default:
        break;
    }
    p.met = meets;
  }
  const t = stage.ticket;
  if (
    t &&
    !s.ticket &&
    overlaps(h.x, h.y, HERO_W, HERO_H, { x: t[0] + 2, y: t[1] + 4, w: 16, h: 12 })
  ) {
    s.ticket = true;
    s.events.push('ticket');
  }
}

/* ---------- Cues ---------- */

const pieceAt = (s: Show, id: string) => s.pieces.find((p) => p.id === id)!;

function triggered(s: Show, index: number): boolean {
  const h = s.hero;
  const on = SCENES[s.scene]!.cues![index]!.on;
  switch (on.t) {
    case 'zone': {
      const cx = (h.x + HERO_W / 2) / TILE;
      const cy = (h.y + HERO_H / 2) / TILE;
      return cx >= on.x0 && cx < on.x1 && cy >= on.y0 && cy < on.y1 && (!on.air || !h.ground);
    }
    case 'time':
      return s.tick >= on.n;
    case 'jump':
      return h.jumps >= on.n;
    case 'still':
      return h.still >= on.n;
    case 'on': {
      const i = h.ride;
      return i >= 0 && s.pieces[i]!.id === on.id;
    }
    case 'touch': {
      const p = pieceAt(s, on.id);
      if (p.k === 'fake') return !p.on;
      return p.on && overlaps(h.x - 1, h.y - 1, HERO_W + 2, HERO_H + 2, p);
    }
    case 'near': {
      const p = pieceAt(s, on.id);
      return (
        p.on &&
        Math.hypot(h.x + HERO_W / 2 - (p.x + p.w / 2), h.y + HERO_H / 2 - (p.y + p.h / 2)) <=
          on.d * TILE
      );
    }
  }
}

function giveCues(s: Show): void {
  const cues = SCENES[s.scene]!.cues;
  if (!cues) return;
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i]!;
    if (!cue.rep && s.given[i]! >= 0) continue;
    if (cue.need !== undefined && !(s.given[cue.need]! >= 0)) continue;
    const yes = triggered(s, i);
    if (yes && !s.armed[i]) {
      s.given[i] = s.tick;
      for (const act of cue.do) s.queue.push({ at: s.tick + act.wait, act });
    }
    s.armed[i] = yes;
  }
}

function perform(s: Show, act: Act): void {
  if (act.t === 'mod') {
    if (act.set.g !== undefined && act.set.g !== s.mods.g) s.events.push('flip');
    s.mods = { ...s.mods, ...act.set };
    return;
  }
  const p = pieceAt(s, act.id);
  switch (act.t) {
    case 'go':
      p.legs.push([act.dx * TILE, act.dy * TILE, (act.v * TILE) / HZ]);
      if (p.on && p.k !== 'bell') s.events.push('creak');
      break;
    case 'put':
      p.x = act.x * TILE;
      p.y = act.y * TILE;
      p.age = 0;
      s.events.push('poof');
      break;
    case 'drop':
      p.fall = 0.5;
      s.events.push('clack');
      break;
    case 'show':
      if (!p.on) {
        p.on = true;
        p.age = 0;
        s.events.push(p.k === 'pins' ? 'pins' : 'poof');
        if (isSolid(p) && overlaps(s.hero.x, s.hero.y, HERO_W, HERO_H, p)) die(s, 'crush');
      }
      break;
    case 'hide':
      if (p.on) s.events.push('poof');
      p.on = false;
      break;
    case 'chase':
      p.chase = (act.v * TILE) / HZ;
      break;
    case 'spin':
      p.v = act.v;
      s.events.push('creak');
      break;
  }
}

/* ---------- One tick ---------- */

export const sceneScore = (tries: number, ticks: number, ticket: boolean) =>
  Math.max(100, 1000 - 25 * tries) +
  Math.max(0, 200 - 5 * Math.floor(ticks / HZ)) +
  (ticket ? 500 : 0);

/** One tick on a state the caller owns. */
export function advance(s: Show, move: Move, nerve = 0): void {
  if (s.over) return;
  if (s.events.length) s.events = [];
  s.steps++;
  if (s.intro > 0) {
    s.intro--;
    return;
  }
  if (s.dying > 0) {
    if (--s.dying === 0) setScene(s);
    return;
  }
  if (s.clearing > 0) {
    if (--s.clearing === 0) {
      s.score += sceneScore(s.tries, s.tick, s.ticket);
      s.cleared++;
      if (s.ticket) s.tickets.push(s.scene);
      if (s.scene >= s.last) {
        s.over = true;
        s.won = true;
        return;
      }
      s.scene++;
      s.tries = 0;
      s.marks = [];
      s.intro = INTRO;
      setScene(s);
    }
    return;
  }

  const stage = stageOf(s.scene);
  s.tick++;
  if (s.queue.length) {
    const due = s.queue.filter((q) => q.at < s.tick);
    if (due.length) {
      s.queue = s.queue.filter((q) => q.at >= s.tick);
      for (const q of due) perform(s, q.act);
    }
  }
  if (s.mods.tilt && s.tick % s.mods.tilt === 0) {
    s.mods.g = -s.mods.g as 1 | -1;
    s.hero.ground = false;
    s.hero.coyote = 0;
    s.hero.rising = false;
    s.events.push('flip');
  }
  movePieces(s, stage);
  if (s.dying) return;
  moveHero(s, stage, move);
  if (s.mods.echo || s.mods.twin) {
    const [sx] = stage.start;
    // The shadow wakes up once Tock leaves its mark.
    if (s.trail.length || Math.abs(s.hero.x - (sx * TILE + (TILE - HERO_W) / 2)) > 8) {
      s.trail.push([s.hero.x, s.hero.y]);
      if (s.trail.length > Math.max(s.mods.echo, s.mods.twin) + 1) s.trail.shift();
    }
  }
  contacts(s, stage, nerve);
  if (s.dying || s.clearing) return;
  giveCues(s);
}

/** One tick, leaving the given state as it was. */
export function step(s: Show, move: Move): Show {
  const next = cloneShow(s);
  advance(next, move);
  return next;
}

/** Starts the attempt again without counting a breakage. */
export function resetScene(s: Show): Show {
  const next = cloneShow(s);
  setScene(next);
  return next;
}

/** Leaves the scene unplayed (offered after many breakages; it scores nothing). */
export function skipScene(s: Show): Show {
  if (s.scene >= s.last) return s;
  const next = cloneShow(s);
  next.scene++;
  next.tries = 0;
  next.marks = [];
  next.intro = INTRO;
  setScene(next);
  return next;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function isShow(d: unknown): d is Show {
  if (typeof d !== 'object' || d === null) return false;
  const s = d as Partial<Show>;
  return (
    [s.scene, s.first, s.last, s.tick, s.dying, s.clearing, s.intro, s.tries, s.deaths].every(
      isNum,
    ) &&
    [s.score, s.cleared, s.steps].every(isNum) &&
    Number.isInteger(s.scene) &&
    s.scene! >= s.first! &&
    s.scene! <= s.last! &&
    s.first! >= 0 &&
    s.last! < SCENES.length &&
    typeof s.hero === 'object' &&
    s.hero !== null &&
    [s.hero.x, s.hero.y, s.hero.vx, s.hero.vy].every(isNum) &&
    Array.isArray(s.pieces) &&
    s.pieces.length === 1 + Object.keys(SCENES[s.scene!]!.props ?? {}).length &&
    s.pieces.every((p) => isNum(p?.x) && isNum(p?.y)) &&
    Array.isArray(s.given) &&
    s.given.length === (SCENES[s.scene!]!.cues ?? []).length &&
    Array.isArray(s.armed) &&
    Array.isArray(s.queue) &&
    Array.isArray(s.trail) &&
    Array.isArray(s.marks) &&
    Array.isArray(s.tickets) &&
    typeof s.mods === 'object' &&
    s.mods !== null &&
    typeof s.over === 'boolean' &&
    typeof s.won === 'boolean'
  );
}
