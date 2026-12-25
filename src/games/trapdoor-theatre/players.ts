/** The computer players: the prompter, who has read the script, and the rookie, who has not. */
import { SCENES } from './scenes';
import type { Move, Show } from './engine';
import { rookiePolicy } from './rookie';
import { routeMove } from './route-code';
import { ROUTES } from './routes';

/**
 * Plays the route the route finder found for this scene (tools/solve-theatre.ts). The stage has no
 * chance in it, so a route that rang the bell once always does.
 */
export function prompterPolicy(s: Show): Move {
  if (s.dying || s.clearing || s.intro) return 'idle';
  return routeMove(ROUTES[s.scene]!, s.tick);
}

export const POLICIES = { prompter: prompterPolicy, rookie: rookiePolicy } as const;

/** What to call a scene in reports. */
export const sceneLabel = (scene: number) => `${scene + 1} ${SCENES[scene]!.name[0]}`;
