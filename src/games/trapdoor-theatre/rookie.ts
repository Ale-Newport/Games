/**
 * The rookie: a player who believes everything it sees. It walks to the nearest bell-shaped thing
 * and hops over the needles, holes and walls in plain sight. It knows nothing about cues, paint or
 * clappers, and like anyone it takes a fifth of a second to notice that something has changed — so
 * a scene it walks through has no trick worth the name (the tests keep count).
 */
import { HERO_H, HERO_W, isSolid, shadows, stageOf, type Move, type Show } from './engine';

/** Ticks until a change is noticed; a falling board reaches this speed by then. */
const NOTICE = 12;
const NOTICE_FALL = 6;

export function rookiePolicy(s: Show): Move {
  if (s.dying || s.clearing || s.intro) return 'idle';
  const h = s.hero;
  const stage = stageOf(s.scene);
  const cx = h.x + HERO_W / 2;
  const bells = s.pieces.filter((p) => p.on && (p.k === 'bell' || p.k === 'fake'));
  const goal = bells.sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0];
  if (!goal) return 'idle';
  const gap = goal.x + goal.w / 2 - cx;
  const dir = Math.abs(gap) < 4 ? 0 : gap > 0 ? 1 : -1;
  const feet = s.mods.g > 0 ? h.y + HERO_H : h.y;
  const solids = [
    ...stage.solids,
    // A board that has only just given way still looks like floor.
    ...s.pieces
      .filter((p) => p.fall > 0 && p.fall < NOTICE_FALL && p.k === 'set')
      .map((p) => ({ x: p.x, y: 220, w: p.w, h: p.h })),
    ...s.pieces.filter((p) => (isSolid(p) && p.k !== 'glass') || (p.on && p.k === 'paint')),
  ];
  const inside = (x: number, y: number) =>
    solids.some((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
  const ahead = cx + dir * 16;
  const hole = !inside(ahead, feet + 6 * s.mods.g);
  const wall = inside(cx + dir * 12, h.y + HERO_H / 2);
  const danger = [
    ...stage.needles,
    ...s.pieces.filter(
      (p) => p.on && p.age >= NOTICE && (p.k === 'pins' || p.k === 'mock' || p.k === 'lamp'),
    ),
  ].some(
    (b) =>
      ahead + 8 > b.x && ahead - 8 < b.x + b.w && h.y + HERO_H > b.y - 4 && h.y < b.y + b.h + 4,
  );
  const { echo, twin } = shadows(s);
  const other = [echo, twin].some(
    (e) => e && Math.abs(e[0] - h.x) < 34 && (e[0] - h.x) * dir > 0 && Math.abs(e[1] - h.y) < 20,
  );
  const high = dir === 0 && (goal.y - h.y) * s.mods.g < -10;
  const jump = (h.ground && !h.held && (hole || wall || danger || other || high)) || h.rising;
  const side = dir > 0 ? 'right' : dir < 0 ? 'left' : '';
  if (!side) return jump ? 'jump' : 'idle';
  return jump ? `${side}-jump` : side;
}
