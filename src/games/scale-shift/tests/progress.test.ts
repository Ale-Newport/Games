import { expect, it } from 'vitest';
import { daily, empty, score, submit, isSaved } from '../engine';
import { advance } from '../progress';

it('accepts only the first estimate for a day and never replays the last lock', () => {
  const day = 12,
    run = daily(day);
  const saved = advance(empty, 'daily', day, run, 10, day);
  expect(saved.days[day]?.guesses).toEqual([10]);
  expect(advance(saved, 'daily', day, run, 20, day)).toBe(saved);
  const middle = advance(saved, 'daily', day, saved.days[day]!, 300, day);
  const end = advance(middle, 'daily', day, middle.days[day]!, 500, day);
  expect(end.dailyScores[day]).toBe(score(end.days[day]!));
  expect(advance(end, 'daily', day, middle.days[day]!, 1, day)).toBe(end);
  expect(isSaved(end)).toBe(true);
});

it('preserves independent modes, rejects replaced trios and keeps archived completions out of best', () => {
  const day = 3,
    run = daily(day),
    free = daily(4);
  let saved = advance({ ...empty, free }, 'free', day, free, 11, day);
  saved = advance(saved, 'archive', 1, daily(1), 5, day);
  saved = advance(saved, 'daily', day, run, 1, day);
  saved = advance(saved, 'daily', day, saved.days[day]!, 2, day);
  saved = advance(saved, 'daily', day, saved.days[day]!, 3, day + 1);
  expect(saved.best).toBeNull();
  expect(saved.dailyScores).toEqual({});
  expect(saved.days[day]?.guesses).toEqual([1, 2, 3]);
  expect(saved.days[1]?.guesses).toEqual([5]);
  expect(saved.free?.guesses).toEqual([11]);
  expect(saved.history).toEqual([free.ids[0]]);
  expect(advance(saved, 'free', day, run, 100, day)).toBe(saved);
  expect(advance(saved, 'free', day, submit(free, 0, 500), 100, day)).toBe(saved);
  const second = advance(saved, 'free', day, saved.free!, 2, day);
  const end = advance(second, 'free', day, second.free!, 3, day);
  expect(end.free).toBeNull();
  expect(end.best).not.toBeNull();
  expect(advance(end, 'free', day, second.free!, 3, day)).toBe(end);
  expect(isSaved(end)).toBe(true);
});
