import { RandomAgent } from '../../ai/agents/random-agent';
import type { AiBundle } from '../../ai/protocols/bundle';
import { NO_PLAYER, IllegalActionError, type GameEnvironment } from '../../ai/protocols/types';
import { deal, isRun, score, submit, type Run } from './engine';
import { bank, describeQuestion } from './questions';
const done = (s: Run) => s.guesses.length === 3;
const actions = Array.from(
  { length: 64 },
  (_, i) => [1, 2, 5, 8][i % 4]! * 10 ** (Math.floor(i / 4) - 2),
);
const reward = (s: Run) => (done(s) ? 1 / score(s) : 0);
export const env: GameEnvironment<Run, number> = {
  id: 'scale-shift',
  version: '1.0.0',
  rulesetId: 'scale-shift-v1',
  info: {
    kind: 'puzzle',
    minPlayers: 1,
    maxPlayers: 1,
    stochastic: true,
    hiddenInformation: true,
    zeroSum: false,
  },
  createInitialState: (_, seed) => deal(seed),
  reset: (seed) => deal(seed),
  getObservation: (s) => {
    if (done(s)) return { score: score(s) };
    const { title, prompt, unit } = describeQuestion(bank[s.ids[s.guesses.length]!]!, 'en');
    return { title, prompt, unit, round: s.guesses.length + 1 };
  },
  getLegalActions: (s) => (done(s) ? [] : [...actions]),
  applyAction: (s, a) => {
    if (done(s) || !actions.includes(a)) throw new IllegalActionError('Invalid estimate');
    return submit(s, s.guesses.length, a);
  },
  getCurrentPlayer: (s) => (done(s) ? NO_PLAYER : 0),
  isTerminal: done,
  getOutcome: (s) =>
    done(s)
      ? { returns: [reward(s)], scores: [score(s)], winners: [0], draw: false, reason: 'complete' }
      : null,
  getReward: reward,
  serializeState: (s) => JSON.stringify(s),
  deserializeState: (d) => {
    const s: unknown = JSON.parse(d);
    if (!isRun(s)) throw new Error('Invalid run');
    return s;
  },
  cloneState: (s) => structuredClone(s),
  actionToString: String,
};
export const bundle: AiBundle<Run, number> = {
  env,
  agents: [
    {
      id: 'random',
      kind: 'random',
      label: { en: 'Random', es: 'Aleatorio' },
      description: {
        en: 'Sample logarithmic estimates.',
        es: 'Elige estimaciones en escala logarítmica.',
      },
      create: () => new RandomAgent(),
    },
  ],
};
