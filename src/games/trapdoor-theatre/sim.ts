/**
 * The game as the shared arcade environment sees it: a run is one act (or the whole show), one move
 * per tick, and the score adds up over the scenes cleared.
 */
import type { ArcadeSim } from '../shared/arcade/environment';
import {
  ACTIONS,
  ACT_COUNT,
  ACT_SIZE,
  HZ,
  isShow,
  newShow,
  step,
  type Move,
  type Show,
} from './engine';
import { POLICIES } from './players';
import { SCENES } from './scenes';

export const SIM: ArcadeSim<Show, Move> = {
  id: 'trapdoor-theatre',
  hz: HZ,
  actions: ACTIONS,
  options: [
    {
      id: 'act',
      label: 'act',
      values: ['all', ...Array.from({ length: ACT_COUNT }, (_, i) => String(i + 1))],
      initial: '1',
    },
  ],
  // There is no chance on this stage, so the seed changes nothing.
  init: (_seed, options) => {
    const act = Number(options.act);
    return Number.isInteger(act) && act >= 1 && act <= ACT_COUNT
      ? newShow((act - 1) * ACT_SIZE, act * ACT_SIZE - 1)
      : newShow(0, SCENES.length - 1);
  },
  step,
  over: (s) => s.over,
  score: (s) => s.score,
  result: (s) => ({ outcome: s.won ? 'win' : 'complete', score: s.score }),
  validate: isShow,
  policies: { ...POLICIES },
};
