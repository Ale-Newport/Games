import { daily, score, submit, type Run, type Saved } from './engine';

/** Return the original snapshot on conflict. Never apply a stale guess to a later question. */
export function advance(
  saved: Saved,
  mode: 'daily' | 'archive' | 'free',
  day: number,
  before: Run,
  value: number,
  today: number,
): Saved {
  const free = mode === 'free';
  const run = free ? saved.free : (saved.days[day] ?? daily(day));
  if (!run || run.ids.join() !== before.ids.join() || run.guesses.join() !== before.guesses.join())
    return saved;
  const i = run.guesses.length;
  const next = submit(run, i, value);
  if (next === run) return saved;
  const completed = next.guesses.length === 3;
  const data = { ...saved };
  if (free) {
    data.free = completed ? null : next;
    data.history = [...saved.history.filter((id) => id !== run.ids[i]), run.ids[i]!];
  } else data.days = { ...saved.days, [day]: next };
  if (completed && (free || (mode === 'daily' && day === today))) {
    const result = score(next);
    if (mode === 'daily') data.dailyScores = { ...saved.dailyScores, [day]: result };
    data.best = Math.min(result, saved.best ?? Infinity);
  }
  return data;
}
