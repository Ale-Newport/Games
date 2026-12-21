import { expect, it } from 'vitest';
import { QUIZZES } from '../../../quiz-arcade/quizzes';
import { newAttempt } from '../engine';
import { cleanSave, updateAttempt, type Saved } from '../attempts';

const planets = QUIZZES.find((q) => q.id === 'planets')!;
const en = newAttempt(planets, 'en', 10);
const es = newAttempt(planets, 'es', 12);
const empty: Saved = { attempt: null, bests: {} };

it('merges independent language saves and keeps the higher shared score on finish', () => {
  const first = updateAttempt(empty, empty, en);
  const both = updateAttempt(first, empty, es);
  expect(both.paused).toEqual([en]);
  const finished = updateAttempt(both, first, { ...en, status: 'gave-up' }, 75);
  expect(finished.attempt).toEqual(es);
  expect(finished.paused).toEqual([]);
  const second = updateAttempt(finished, both, { ...es, status: 'timeout' }, 25);
  expect(second).toEqual({ attempt: null, paused: [], bests: { planets: 75 } });
});

it('rejects stale drafts, stale results and a timer tick after another tab finishes', () => {
  const previous = { ...empty, attempt: en };
  const changed = updateAttempt(previous, previous, { ...en, draft: 'ma' });
  expect(updateAttempt(changed, previous, { ...en, elapsedMs: 250 })).toBe(changed);
  expect(updateAttempt(changed, previous, { ...en, status: 'gave-up' }, 0)).toBe(changed);
  const finished = updateAttempt(changed, structuredClone(changed), { ...en, status: 'won' }, 100);
  expect(finished.bests.planets).toBe(100);
  expect(updateAttempt(finished, changed, { ...en, elapsedMs: 500 })).toBe(finished);
  expect(updateAttempt(finished, changed, { ...en, status: 'won' }, 100)).toBe(finished);
});

it('loads a legacy solo save and drops invalid parked entries before merging', () => {
  const index = new Map([[planets.id, planets]]);
  expect(cleanSave({ ...empty, attempt: en }, index).paused).toEqual([]);
  expect(
    cleanSave(
      { ...empty, paused: [es, { ...es, status: 'won' }, { ...en, quizId: 'missing' }] },
      index,
    ).paused,
  ).toEqual([es]);
});
