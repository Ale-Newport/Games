/** The AI environment: one act per episode, one move per 1/60 s tick (see `../shared/arcade/environment.ts`). */
import type { AiBundle } from '../../ai/protocols/bundle';
import { arcadeAgents, arcadeEnv, type ArcadeRun } from '../shared/arcade/environment';
import type { Move, Show } from './engine';
import { RULES_VERSION, RULESET_ID } from './rules-meta';
import { SIM } from './sim';

/** Ten minutes end runs that never ring the last bell. */
export const MAX_STEPS = 60 * 60 * 10;
export const env = arcadeEnv(SIM, RULES_VERSION, RULESET_ID, MAX_STEPS);

export const bundle: AiBundle<ArcadeRun<Show>, Move> = {
  env: env as unknown as AiBundle<ArcadeRun<Show>, Move>['env'],
  agents: arcadeAgents(SIM, {
    prompter: {
      label: { en: 'Prompter', es: 'Apuntador' },
      description: {
        en: 'Has read the script: replays, move by move, the route that an offline search with the real rules found for each scene.',
        es: 'Se ha leído el guion: repite, movimiento a movimiento, la ruta que una búsqueda previa con las reglas reales encontró para cada escena.',
      },
    },
    rookie: {
      label: { en: 'Rookie', es: 'Novato' },
      description: {
        en: 'Believes what it sees: walks to the nearest bell and hops over needles, holes and walls, noticing changes a fifth of a second late.',
        es: 'Se cree lo que ve: va hacia la campana más cercana y salta agujas, huecos y paredes, y tarda un quinto de segundo en notar los cambios.',
      },
    },
  }),
};
export default bundle;
