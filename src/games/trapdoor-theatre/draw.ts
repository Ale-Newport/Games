/**
 * Draws the stage: a paper-cut toy theatre in the 480 × 260 coordinates of the rules. It only reads
 * the state. Honest tells are drawn on purpose — loose scenery has a brass hinge, painted scenery
 * has no nails, painted needles do not shine, and only a real bell has a clapper.
 */
import {
  ACT_SIZE,
  CLEARING,
  DYING,
  HERO_H,
  HERO_W,
  INTRO,
  POP,
  TILE,
  VIEW_H,
  VIEW_W,
  shadows,
  stageOf,
  windNow,
  type Piece,
  type Show,
} from './engine';
import type { Dir } from './stagecraft';

type Ctx = CanvasRenderingContext2D;
type Motif =
  | 'town'
  | 'bells'
  | 'spools'
  | 'castle'
  | 'peaks'
  | 'tents'
  | 'moons'
  | 'pages'
  | 'clouds'
  | 'candles'
  | 'masks'
  | 'rays';

interface Look {
  sky: [string, string];
  far: string;
  near: string;
  wood: string;
  edge: string;
  velvet: string;
  motif: Motif;
}

const look = (
  sky: [string, string],
  far: string,
  near: string,
  wood: string,
  edge: string,
  velvet: string,
  motif: Motif,
): Look => ({ sky, far, near, wood, edge, velvet, motif });

/** One set of colours and paper cut-outs per act. */
export const LOOKS: readonly Look[] = [
  look(['#f3d9b1', '#e8a87c'], '#d98c6a', '#b86b57', '#6b3f34', '#8f5a45', '#7d1f3a', 'town'),
  look(['#cfe8e2', '#8fc1b5'], '#74a99d', '#558a80', '#4a3b52', '#6d5a78', '#5b2a6e', 'bells'),
  look(['#fbe3e8', '#eeb0bf'], '#dd90a5', '#c16f8b', '#3f4a63', '#60708f', '#2f4f7a', 'spools'),
  look(['#d6dcf0', '#9fa9d6'], '#8590c4', '#6670a6', '#5a4636', '#7d654f', '#3d3a80', 'castle'),
  look(['#f6e6c4', '#d9b878'], '#c59f5f', '#a37f47', '#3e4d45', '#5c7065', '#355c4b', 'peaks'),
  look(['#fff0c9', '#ffc88a'], '#f3a469', '#d97f57', '#36436b', '#54649a', '#a8323e', 'tents'),
  look(['#3a3368', '#6a4f93'], '#5a4a8c', '#463a75', '#c9a56b', '#e6c88e', '#8e2f63', 'moons'),
  look(['#e9e4d6', '#c8bfa6'], '#b3a88b', '#93876c', '#4c3a5e', '#6f5887', '#b0572f', 'pages'),
  look(['#c4dcea', '#7ea9c6'], '#6b98b8', '#4f7c9d', '#5b4a3a', '#81694f', '#28597a', 'clouds'),
  look(['#26233f', '#3d3558'], '#352f52', '#2b2645', '#7a5b45', '#a17d5f', '#4a1f3f', 'candles'),
  look(['#dfe3e6', '#aab4bc'], '#96a1aa', '#78848e', '#3b3140', '#5c4d63', '#4d5661', 'masks'),
  look(['#ffe6a8', '#f08a5d'], '#d96a4f', '#b34a4a', '#432a4f', '#684678', '#8a1538', 'rays'),
];

const INK = '#241a2b';
const BRASS = '#f0b93a';
const BRASS_DARK = '#a8741a';

/* ---------- Backdrop ---------- */

function backdrop(ctx: Ctx, l: Look, t: number) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, l.sky[0]);
  g.addColorStop(1, l.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (const [color, base, scale, drift] of [
    [l.far, 150, 1, 0.1],
    [l.near, 190, 1.35, 0.2],
  ] as const) {
    ctx.fillStyle = color;
    const sway = Math.sin(t / 160) * 3 * drift * 5;
    for (let k = -1; k < 7; k++) cutout(ctx, l.motif, k * 84 * scale + sway, base, scale, k);
    ctx.fillRect(0, base + 28 * scale, VIEW_W, VIEW_H);
  }
}

function cutout(ctx: Ctx, motif: Motif, x: number, base: number, s: number, k: number) {
  const at = (px: number, py: number): [number, number] => [x + px * s, base + py * s];
  const poly = (...pts: [number, number][]) => {
    ctx.beginPath();
    pts.forEach(([a, b], i) => (i ? ctx.lineTo(...at(a, b)) : ctx.moveTo(...at(a, b))));
    ctx.fill();
  };
  const disc = (cx: number, cy: number, r: number) => {
    ctx.beginPath();
    ctx.arc(...at(cx, cy), r * s, 0, Math.PI * 2);
    ctx.fill();
  };
  const odd = k & 1;
  switch (motif) {
    case 'town':
      poly([6, 30], [6, -4 - odd * 16], [24, -24 - odd * 16], [42, -4 - odd * 16], [42, 30]);
      poly([48, 30], [48, 4], [62, -8], [76, 4], [76, 30]);
      break;
    case 'bells':
      poly([18, 30], [24, -12 - odd * 10], [32, -26 - odd * 10], [40, -12 - odd * 10], [46, 30]);
      disc(32, -30 - odd * 10, 4);
      disc(68, 22, 14);
      break;
    case 'spools':
      poly([10, 30], [10, 22], [16, 18], [16, -12], [10, -16], [10, -22], [44, -22], [44, -16]);
      poly([16, 30], [16, -16], [38, -16], [38, 30]);
      disc(66, 20, 10 + odd * 6);
      break;
    case 'castle':
      poly([8, 30], [8, -20], [14, -20], [14, -14], [20, -14], [20, -20], [26, -20], [26, 30]);
      poly([26, 30], [26, 4], [60, 4], [60, 30]);
      poly([58, 30], [58, -8 - odd * 14], [66, -26 - odd * 14], [74, -8 - odd * 14], [74, 30]);
      break;
    case 'peaks':
      poly([-10, 30], [26, -34 + odd * 18], [62, 30]);
      poly([38, 30], [64, -6], [92, 30]);
      break;
    case 'tents':
      poly([4, 30], [10, 2], [36, -30 - odd * 8], [62, 2], [68, 30]);
      poly([36, -44 - odd * 8], [50, -38 - odd * 8], [36, -32 - odd * 8]);
      break;
    case 'moons':
      ctx.beginPath();
      ctx.arc(...at(36, -34 + odd * 22), 15 * s, 0.6, 5.2);
      ctx.fill();
      disc(70, -8, 3);
      disc(8, 8, 2);
      poly([-4, 30], [30, 10], [84, 30]);
      break;
    case 'pages':
      poly([6, 30], [10, -26 + odd * 12], [40, -20 + odd * 12], [36, 30]);
      poly([42, 30], [40, 0], [70, -8], [74, 30]);
      break;
    case 'clouds':
      disc(20, -20 + odd * 20, 13);
      disc(36, -26 + odd * 20, 17);
      disc(54, -19 + odd * 20, 12);
      disc(60, 28, 22);
      break;
    case 'candles':
      poly([14, 30], [14, -8 - odd * 14], [26, -8 - odd * 14], [26, 30]);
      disc(20, -16 - odd * 14, 5);
      poly([52, 30], [52, 6], [62, 6], [62, 30]);
      disc(57, -1, 4);
      break;
    case 'masks':
      ctx.beginPath();
      ctx.ellipse(...at(32, -8 + odd * 16), 19 * s, 24 * s, 0.1 - odd * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'rays':
      poly([20, 30], [-10, -90], [10, -96]);
      poly([20, 30], [40, -100], [62, -94]);
      break;
  }
}

/* ---------- Scenery ---------- */

/** Wooden boards. `hinge` marks loose scenery, `nails` real wood. */
function boards(
  ctx: Ctx,
  l: Look,
  x: number,
  y: number,
  w: number,
  h: number,
  { hinge = false, nails = true } = {},
) {
  ctx.fillStyle = l.wood;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = l.edge;
  ctx.fillRect(x, y, w, Math.min(3, h));
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  const tall = h > w * 1.5;
  if (tall) {
    for (let k = TILE; k < h; k += TILE) {
      ctx.moveTo(x, y + k + 0.5);
      ctx.lineTo(x + w, y + k + 0.5);
    }
  } else {
    for (let k = TILE; k < w - 1; k += TILE) {
      ctx.moveTo(x + k + 0.5, y + 3);
      ctx.lineTo(x + k + 0.5, y + h);
    }
  }
  ctx.stroke();
  if (nails) {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let kx = 4; kx < w; kx += TILE)
      for (let ky = 7; ky < h; ky += TILE) ctx.fillRect(x + kx, y + ky, 1.5, 1.5);
  }
  if (hinge) {
    ctx.fillStyle = BRASS_DARK;
    ctx.fillRect(x + 0.5, y + 3.5, 2, 4);
    ctx.fillRect(x + w - 2.5, y + 3.5, 2, 4);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
}

function needles(
  ctx: Ctx,
  b: { x: number; y: number; w: number; h: number },
  dir: Dir,
  out: number,
  painted: boolean,
  t: number,
) {
  const flat = dir === 'u' || dir === 'd';
  const long = flat ? b.w : b.h;
  const n = Math.max(1, Math.round(long / 6.7));
  const heads = ['#e4475b', '#f4c542', '#58b7d6'];
  for (let i = 0; i < n; i++) {
    const c = ((i + 0.5) * long) / n;
    const reach = 16 * out;
    let x0 = b.x + c;
    let y0 = b.y + c;
    let dx = 0;
    let dy = 0;
    if (dir === 'u') [y0, dy] = [b.y + b.h, -reach];
    else if (dir === 'd') [y0, dy] = [b.y, reach];
    else if (dir === 'l') [x0, dx] = [b.x + b.w, -reach];
    else [x0, dx] = [b.x, reach];
    const wx = flat ? 1.8 : 0;
    const wy = flat ? 0 : 1.8;
    ctx.fillStyle = painted ? '#aab0ba' : '#e8edf4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x0 - wx, y0 - wy);
    ctx.lineTo(x0 + dx, y0 + dy);
    ctx.lineTo(x0 + wx, y0 + wy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!painted && (Math.floor(t / 9) + i * 5) % 23 === 0) {
      // A glint: painted needles never have one.
      ctx.fillStyle = '#fff';
      ctx.fillRect(x0 + dx * 0.75 - 1.2, y0 + dy * 0.75 - 1.2, 2.4, 2.4);
    }
    ctx.fillStyle = heads[i % 3]!;
    ctx.beginPath();
    ctx.arc(x0 + dx * 0.08, y0 + dy * 0.08, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function bell(ctx: Ctx, p: Piece, real: boolean, t: number, ringing: boolean) {
  const cx = p.x + 10;
  const swing = ringing ? Math.sin(t * 0.9) * 0.35 : Math.sin(t / 14) * 0.06;
  ctx.save();
  ctx.translate(cx, p.y + 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, 19);
  ctx.lineTo(-9, 0);
  ctx.lineTo(9, 0);
  ctx.lineTo(9, 19);
  ctx.stroke();
  ctx.rotate(swing);
  if (real) {
    ctx.fillStyle = INK;
    const c = Math.sin(t / 9) * (ringing ? 5 : 3);
    ctx.beginPath();
    ctx.arc(c, 16, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = BRASS;
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-8, 14);
  ctx.quadraticCurveTo(-5, 11, -4.5, 6);
  ctx.quadraticCurveTo(-4, 1.5, 0, 1.5);
  ctx.quadraticCurveTo(4, 1.5, 4.5, 6);
  ctx.quadraticCurveTo(5, 11, 8, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillRect(-2.6, 4, 1.6, 6);
  ctx.restore();
}

function lampAt(ctx: Ctx, p: Piece) {
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  ctx.strokeStyle = 'rgba(36,26,43,0.55)';
  ctx.lineWidth = 1.2;
  if (!p.chase) {
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, cy - 8);
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 20);
  glow.addColorStop(0, 'rgba(255,214,102,0.75)');
  glow.addColorStop(1, 'rgba(255,120,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 20, cy - 20, 40, 40);
  ctx.fillStyle = INK;
  ctx.fillRect(cx - 7, cy - 9, 14, 7);
  ctx.fillStyle = '#ff7a3c';
  ctx.beginPath();
  ctx.arc(cx, cy + 1, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(cx - 1, cy + 1, 3.4, 0, Math.PI * 2);
  ctx.fill();
}

function sandbag(ctx: Ctx, p: Piece) {
  if (!p.set && !p.fall) {
    ctx.strokeStyle = '#8a7350';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(p.x + p.w / 2, 0);
    ctx.lineTo(p.x + p.w / 2, p.y + 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a873';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(p.x + 0.6, p.y + 0.6, p.w - 1.2, p.h - 1.2, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(80,50,20,0.25)';
  ctx.fillRect(p.x + 3, p.y + p.h - 8, p.w - 6, 5);
  ctx.strokeStyle = '#7d6238';
  ctx.setLineDash([3, 2.5]);
  ctx.beginPath();
  ctx.moveTo(p.x + 5, p.y + 6);
  ctx.lineTo(p.x + p.w - 5, p.y + 6);
  ctx.stroke();
  ctx.setLineDash([]);
}

function trampoline(ctx: Ctx, p: Piece) {
  const down = p.dir === 'd';
  const dip = p.hit > 0 ? (p.hit / 14) * 4 : 0;
  ctx.save();
  if (down) {
    ctx.translate(0, p.y * 2 + p.h);
    ctx.scale(1, -1);
  }
  const top = p.y + 11 + dip;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x + 3, top);
  ctx.lineTo(p.x + 1.5, p.y + 20);
  ctx.moveTo(p.x + 17, top);
  ctx.lineTo(p.x + 18.5, p.y + 20);
  ctx.stroke();
  ctx.fillStyle = '#e4475b';
  ctx.beginPath();
  ctx.roundRect(p.x, top - 1.5, 20, 4.5, 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  for (const k of [3, 9, 15]) ctx.fillRect(p.x + k, top - 1, 2.5, 3.5);
  ctx.restore();
}

function hoopAt(ctx: Ctx, p: Piece, t: number) {
  const cx = p.x + 10;
  const cy = p.y + 10;
  const r = 11 + (p.hit > 0 ? p.hit / 5 : 0);
  for (let i = 0; i < 12; i++) {
    ctx.strokeStyle = i % 2 ? '#fff' : '#7a4fd0';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    const a = (i * Math.PI) / 6 + t / 40;
    ctx.arc(cx, cy, r, a, a + Math.PI / 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a4fd0';
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx - 3.5, cy + d * 2);
    ctx.lineTo(cx, cy + d * 7);
    ctx.lineTo(cx + 3.5, cy + d * 2);
    ctx.fill();
  }
}

function leverAt(ctx: Ctx, p: Piece) {
  ctx.fillStyle = INK;
  ctx.fillRect(p.x + 3, p.y + 15, 14, 5);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  const tip = p.set ? 16 : 4;
  ctx.beginPath();
  ctx.moveTo(p.x + 10, p.y + 16);
  ctx.lineTo(p.x + tip, p.y + 4);
  ctx.stroke();
  ctx.fillStyle = p.set ? '#4fae6b' : '#e4475b';
  ctx.beginPath();
  ctx.arc(p.x + tip, p.y + 4, 3.4, 0, Math.PI * 2);
  ctx.fill();
}

function piece(ctx: Ctx, l: Look, p: Piece, s: Show, t: number) {
  switch (p.k) {
    case 'set':
      return boards(ctx, l, p.x, p.y, p.w, p.h, { hinge: true });
    case 'paint':
      return boards(ctx, l, p.x, p.y, p.w, p.h, { nails: false });
    case 'belt': {
      boards(ctx, l, p.x, p.y, p.w, p.h, { nails: false });
      ctx.fillStyle = INK;
      ctx.fillRect(p.x, p.y, p.w, 6);
      ctx.fillStyle = BRASS;
      const run = ((((t * p.v * TILE) / 60) % 12) + 12) % 12;
      const d = p.v > 0 ? 1 : -1;
      for (let k = -1; k * 12 < p.w; k++) {
        const x = p.x + k * 12 + run;
        if (x < p.x || x > p.x + p.w - 6) continue;
        ctx.beginPath();
        ctx.moveTo(x + (d > 0 ? 0 : 5), p.y + 1);
        ctx.lineTo(x + (d > 0 ? 5 : 0), p.y + 3);
        ctx.lineTo(x + (d > 0 ? 0 : 5), p.y + 5);
        ctx.fill();
      }
      return;
    }
    case 'glass':
      if (!p.set) return;
      ctx.fillStyle = 'rgba(190,230,255,0.4)';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(p.x + 0.6, p.y + 0.6, p.w - 1.2, p.h - 1.2);
      ctx.beginPath();
      ctx.moveTo(p.x + 4, p.y + Math.min(p.h, 14));
      ctx.lineTo(p.x + Math.min(p.w, 14), p.y + 3);
      ctx.stroke();
      return;
    case 'pins':
      return needles(ctx, p, p.dir, Math.min(1, (p.age + 1) / POP), false, t);
    case 'mock':
      return needles(ctx, p, p.dir, 1, true, t);
    case 'lamp':
      return lampAt(ctx, p);
    case 'bag':
      return sandbag(ctx, p);
    case 'bell':
      return bell(ctx, p, true, t, s.clearing > 0);
    case 'fake':
      return bell(ctx, p, false, t, false);
    case 'spring':
      return trampoline(ctx, p);
    case 'hoop':
      return hoopAt(ctx, p, t);
    case 'lever':
      return leverAt(ctx, p);
  }
}

/* ---------- Tock ---------- */

interface Pose {
  x: number;
  y: number;
  facing: 1 | -1;
  g: 1 | -1;
  /** Tilt of the body, stretch, and the angle of the key. */
  stretch: number;
  key: number;
  walk: number;
  ghost?: string;
}

/** The wind-up owl (12 × 16 box, drawn a little larger); `ghost` paints it as one flat shape. */
export function drawTock(ctx: Ctx, p: Pose) {
  ctx.save();
  ctx.translate(p.x + HERO_W / 2, p.g > 0 ? p.y + HERO_H : p.y);
  ctx.scale(p.facing * (2 - p.stretch), p.g * p.stretch);
  const paint = (c: string) => (ctx.fillStyle = p.ghost ?? c);
  // Key on its back.
  ctx.save();
  ctx.translate(-7, -8);
  paint(BRASS);
  const turn = Math.abs(Math.cos(p.key));
  ctx.fillRect(-2, -0.8, 3, 1.6);
  ctx.beginPath();
  ctx.ellipse(-3, -2.4 * turn - 0.3, 1.8, 2.2 * turn + 0.5, 0, 0, Math.PI * 2);
  ctx.ellipse(-3, 2.4 * turn + 0.3, 1.8, 2.2 * turn + 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Feet.
  paint('#f08a3c');
  const s = Math.sin(p.walk) * 2.4;
  ctx.fillRect(-4 + s, -2, 3.4, 2);
  ctx.fillRect(1 - s, -2, 3.4, 2);
  // Body, belly, tufts.
  paint('#2f7f86');
  ctx.beginPath();
  ctx.ellipse(0, -8.4, 6.8, 7.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.lineTo(-5.4, -18);
  ctx.lineTo(-1.5, -14.6);
  ctx.moveTo(6, -12);
  ctx.lineTo(5.4, -18);
  ctx.lineTo(1.5, -14.6);
  ctx.fill();
  paint('#bfe6d8');
  ctx.beginPath();
  ctx.ellipse(1.2, -5.6, 4, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  if (p.ghost) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(-1.6, -12, 2, 2);
    ctx.fillRect(2.8, -12, 2, 2);
  } else {
    for (const ex of [-1.4, 3.6]) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex, -11, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ex + 0.7, -11 - Math.max(-1, Math.min(1, (p.stretch - 1) * 6)), 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f08a3c';
    ctx.beginPath();
    ctx.moveTo(0.4, -9.4);
    ctx.lineTo(4, -8.8);
    ctx.lineTo(1, -6.8);
    ctx.fill();
  }
  ctx.restore();
}

function feather(ctx: Ctx, x: number, y: number, a: number) {
  ctx.save();
  ctx.translate(x + HERO_W / 2, y + HERO_H - 3);
  ctx.rotate(a);
  ctx.fillStyle = 'rgba(47,127,134,0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 5.5, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(5, 0);
  ctx.stroke();
  ctx.restore();
}

/** Springs, cogs and feathers where Tock broke. */
function breakage(ctx: Ctx, s: Show, still: boolean) {
  const f = still ? 0.5 : 1 - s.dying / DYING;
  const [mx, my] = s.marks.at(-1) ?? [s.hero.x, s.hero.y];
  const cx = mx + HERO_W / 2;
  const cy = my + HERO_H / 2;
  const colors = [BRASS, '#2f7f86', '#bfe6d8', '#f08a3c'];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.3;
    const far = f * (26 + (i % 3) * 12);
    const x = cx + Math.cos(a) * far;
    const y = cy + Math.sin(a) * far + f * f * 26;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(f * 6 + i);
    ctx.globalAlpha = 1 - f * 0.7;
    ctx.fillStyle = colors[i % 4]!;
    if (i % 4 === 0) {
      ctx.fillRect(-3, -1, 6, 2);
      ctx.fillRect(-1, -3, 2, 6);
    } else ctx.fillRect(-2.5, -1.5, 5, 3);
    ctx.restore();
  }
}

/* ---------- Curtain, wings and light ---------- */

function velvet(ctx: Ctx, color: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  for (let k = 0; k < w; k += 10) {
    const g = ctx.createLinearGradient(x + k, 0, x + k + 10, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.32)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.10)');
    g.addColorStop(1, 'rgba(0,0,0,0.32)');
    ctx.fillStyle = g;
    ctx.fillRect(x + k, y, Math.min(10, w - k), h);
  }
}

/** The stagehand's glove: it tugs its rope whenever something is set off. */
function glove(ctx: Ctx, s: Show) {
  const last = Math.max(-1, ...s.given);
  const since = last >= 0 ? s.tick - last : 99;
  if (since > 26) return;
  const y = -14 + Math.sin((since / 26) * Math.PI) * 24;
  ctx.strokeStyle = '#8a7350';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(452, 0);
  ctx.lineTo(452, y + 14);
  ctx.stroke();
  ctx.fillStyle = '#fdfdf8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(444, y, 16, 12, 5);
  ctx.fill();
  ctx.stroke();
  for (const k of [447.5, 451.5, 455.5]) {
    ctx.beginPath();
    ctx.moveTo(k, y + 12);
    ctx.lineTo(k, y + 7);
    ctx.stroke();
  }
  ctx.fillStyle = INK;
  ctx.fillRect(445, y - 8, 14, 8);
}

export interface DrawOptions {
  reducedMotion: boolean;
}

export function drawShow(ctx: Ctx, s: Show, { reducedMotion }: DrawOptions): void {
  const l = LOOKS[Math.floor(s.scene / ACT_SIZE) % LOOKS.length]!;
  const stage = stageOf(s.scene);
  const t = s.steps;
  ctx.save();
  if (!reducedMotion && s.dying > DYING - 8) {
    const k = s.dying - (DYING - 8);
    ctx.translate(Math.sin(k * 2.1) * k * 0.4, Math.cos(k * 1.7) * k * 0.3);
  }
  backdrop(ctx, l, reducedMotion ? 0 : t);

  const wind = windNow(s);
  if (wind) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const y = 28 + ((i * 47) % 180);
      const move = reducedMotion ? 0 : t * wind * 1.3;
      const x = ((((i * 97 + move) % VIEW_W) + VIEW_W) % VIEW_W) | 0;
      ctx.moveTo(x, y);
      ctx.lineTo(x - Math.sign(wind) * (10 + Math.abs(wind) * 4), y);
    }
    ctx.stroke();
  }

  // Needles and loose scenery first: what sinks into the floor goes behind it.
  const front = new Set(['bell', 'fake', 'lamp', 'bag', 'spring', 'hoop', 'lever']);
  const shown = s.pieces.filter((p) => p.on);
  for (const n of stage.needles) needles(ctx, n, n.dir, 1, false, t);
  for (const p of shown) if (p.k === 'pins' || p.k === 'mock') piece(ctx, l, p, s, t);
  for (const p of shown) if (front.has(p.k)) piece(ctx, l, p, s, t);
  for (const p of shown)
    if (!front.has(p.k) && p.k !== 'pins' && p.k !== 'mock') piece(ctx, l, p, s, t);
  for (const b of stage.solids) {
    if (b.h > 400) continue;
    boards(ctx, l, b.x, b.y, b.w, b.h);
  }

  if (stage.ticket && !s.ticket) {
    const [x, y] = stage.ticket;
    const bob = reducedMotion ? 0 : Math.sin(t / 16) * 1.6;
    ctx.save();
    ctx.translate(x + 10, y + 10 + bob);
    ctx.rotate(-0.15);
    ctx.fillStyle = BRASS;
    ctx.strokeStyle = BRASS_DARK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-8, -5, 16, 10, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff6d8';
    ctx.fillRect(-4.5, -2.6, 9, 1.4);
    ctx.fillRect(-4.5, 0, 9, 1.4);
    ctx.restore();
  }

  s.marks.forEach(([x, y], i) => feather(ctx, x, y, (i * 1.7) % 3));

  const { echo, twin } = shadows(s);
  if (echo)
    drawTock(ctx, {
      x: echo[0],
      y: echo[1],
      facing: 1,
      g: s.mods.g,
      stretch: 1,
      key: 0,
      walk: t / 4,
      ghost: '#241a2b',
    });
  if (twin)
    drawTock(ctx, {
      x: twin[0],
      y: twin[1],
      facing: -1,
      g: s.mods.g,
      stretch: 1,
      key: 0,
      walk: t / 4,
      ghost: '#7b8aa0',
    });

  if (s.dying > 0) breakage(ctx, s, reducedMotion);
  else {
    const h = s.hero;
    const speed = Math.abs(h.vx);
    drawTock(ctx, {
      x: h.x,
      y: h.y,
      facing: h.facing,
      g: s.mods.g,
      stretch: h.ground ? 1 : 1 + Math.max(-0.12, Math.min(0.14, (-h.vy * s.mods.g) / 45)),
      key: s.tick / (speed > 0.3 ? 4 : 14),
      walk: h.ground && speed > 0.3 ? s.tick / 2.6 : 0,
    });
  }

  // The wings and the footlights frame everything.
  velvet(ctx, l.velvet, 0, 0, TILE, VIEW_H);
  velvet(ctx, l.velvet, VIEW_W - TILE, 0, TILE, VIEW_H);
  ctx.fillStyle = BRASS;
  for (let x = 50; x < VIEW_W - 30; x += 40) {
    if (stage.solids.every((b) => b.y !== 220 || x < b.x || x + 8 > b.x + b.w)) continue;
    ctx.beginPath();
    ctx.arc(x, 252, 4, Math.PI, 0);
    ctx.fill();
  }

  if (s.mods.dark) {
    const cx = s.hero.x + HERO_W / 2;
    const cy = s.hero.y + HERO_H / 2;
    const r = s.mods.dark * TILE;
    // Lamps keep their own pool of light.
    const night = ctx.createRadialGradient(cx, cy, r * 0.45, cx, cy, r);
    night.addColorStop(0, 'rgba(10,8,22,0)');
    night.addColorStop(1, 'rgba(10,8,22,0.97)');
    ctx.fillStyle = night;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    for (const p of shown) if (p.k === 'lamp') lampAt(ctx, { ...p, chase: 1 });
  }
  glove(ctx, s);

  // Curtain: closes on a rung bell, opens on a new scene.
  const shut =
    s.intro > 0
      ? s.intro / INTRO
      : s.clearing > 0
        ? Math.max(0, 1 - s.clearing / (CLEARING * 0.55))
        : 0;
  if (shut > 0) {
    if (reducedMotion) {
      ctx.fillStyle = l.velvet;
      ctx.globalAlpha = shut;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.globalAlpha = 1;
    } else {
      const w = (VIEW_W / 2) * shut;
      velvet(ctx, l.velvet, 0, 0, w, VIEW_H);
      velvet(ctx, l.velvet, VIEW_W - w, 0, w, VIEW_H);
      ctx.fillStyle = BRASS;
      ctx.fillRect(w - 3, 0, 3, VIEW_H);
      ctx.fillRect(VIEW_W - w, 0, 3, VIEW_H);
    }
  }
  ctx.restore();
}
