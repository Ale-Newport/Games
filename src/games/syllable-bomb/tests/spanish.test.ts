import { it, expect } from 'vitest';
import { Rng } from '../../../core/game-engine/random';
import { fold } from '../../shared/semantic/semantic';
import { botPlan } from '../bots';
import { burn, newGame, playWord, wordProblem } from '../engine';
import { vocabularies } from '../vocabulary';

const seats = [
  { name: 'A', bot: true },
  { name: 'B', bot: true },
];

it('checks support and difficulty independently for every Spanish prompt', async () => {
  const { all, prompts } = await vocabularies.es();
  expect(all.length).toBe(29771);
  const keys = Object.values(prompts)
    .flat()
    .map(([s]) => s);
  expect(new Set(keys).size).toBe(1427);
  expect(keys).toContain('año');
  const counts = new Map<string, Set<number>>();
  all.forEach((word, index) => {
    for (let i = 0; i < word.length - 1; i++)
      for (const n of [2, 3]) {
        if (i + n > word.length) continue;
        const key = word.slice(i, i + n);
        if (!counts.has(key)) counts.set(key, new Set());
        counts.get(key)!.add(index);
      }
  });
  const actual = new Map<string, string>();
  for (const [tier, list] of Object.entries(prompts))
    for (const [key, n] of list) {
      expect(n).toBe(counts.get(key)?.size);
      actual.set(key, tier);
    }
  for (const [s, ids] of counts) {
    const common = [...ids].filter((n) => n < 4000).length;
    const tier =
      ids.size >= 450 && common >= 50
        ? 'easy'
        : ids.size >= 100 && common >= 10
          ? 'medium'
          : ids.size >= 25 && common >= 3
            ? 'hard'
            : undefined;
    expect(actual.get(s)).toBe(tier);
  }
});

it('matches accents, keeps ñ and rejects an accent-only repeat', async () => {
  const { all, prompts } = await vocabularies.es();
  const words = new Set(all);
  const state = { ...newGame(seats, 'easy', 4, prompts), prompt: 'ar' };
  const key = fold('ÁRBOL', 'es');
  expect(wordProblem(state, key, (w) => words.has(w))).toBeNull();
  const next = playWord(state, key, prompts);
  expect(wordProblem({ ...next, prompt: 'bo' }, 'arbol', (w) => words.has(w))).toBe('used');
  expect(wordProblem({ ...state, prompt: 'añ' }, fold('ANO', 'es'), (w) => words.has(w))).toBe(
    'missing-prompt',
  );
  expect(
    wordProblem({ ...state, prompt: 'añ' }, fold('AÑO', 'es'), (w) => words.has(w)),
  ).toBeNull();
});

it('uses Spanish prompts after passing and exploding and gives bots legal words', async () => {
  const { all, common, prompts } = await vocabularies.es();
  const words = new Set(all);
  for (const difficulty of ['easy', 'medium', 'hard'] as const) {
    const pool = new Set(prompts[difficulty].map(([s]) => s));
    for (let seed = 1; seed <= 40; seed++) {
      const s = newGame(seats, difficulty, seed, prompts);
      expect(pool.has(s.prompt)).toBe(true);
      const plan = botPlan(s, common, all, new Rng(seed));
      expect(plan.word).toBeTruthy();
      expect(wordProblem(s, plan.word!, (w) => words.has(w))).toBeNull();
      const next = playWord(s, plan.word!, prompts);
      expect(pool.has(next.prompt)).toBe(true);
      expect(pool.has(burn(next, 31, prompts).prompt)).toBe(true);
    }
  }
});
