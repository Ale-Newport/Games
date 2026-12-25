/** How routes are written down: a letter per tenth of a second (capitals and J jump). */
import { ACTIONS, type Move } from './engine';

/** Ticks each letter is held. */
export const MACRO = 6;
/** In the order of ACTIONS: idle, left, right, jump, left-jump, right-jump. */
export const MOVE_CODES = ['.', 'l', 'r', 'J', 'L', 'R'] as const;

/** The move a route makes `tick` ticks into an attempt. */
export function routeMove(route: string, tick: number): Move {
  const code = route[Math.floor(tick / MACRO)];
  return ACTIONS[Math.max(0, MOVE_CODES.indexOf(code as (typeof MOVE_CODES)[number]))]!;
}
