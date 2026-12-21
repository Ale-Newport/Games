import { isValidAttempt, type Lang, type Quiz, type QuizState } from './engine';

export type SavedAttempt = QuizState & { draft?: string };
export interface Saved {
  attempt: SavedAttempt | null;
  paused?: SavedAttempt[];
  bests: Record<string, number>;
}

export function cleanSave(data: Saved, quizzes: ReadonlyMap<string, Quiz>): Saved {
  return {
    ...data,
    paused: Array.isArray(data.paused)
      ? data.paused.filter((a) => {
          const q = quizzes.get(a?.quizId);
          return q && isValidAttempt(a, q) && a.status === 'playing';
        })
      : [],
  };
}

export function attempts(saved: Saved) {
  return [saved.attempt, ...(saved.paused ?? [])].filter(
    (s): s is SavedAttempt => s?.status === 'playing',
  );
}
export function findAttempt(saved: Saved, q: Pick<Quiz, 'id'>, lang: Lang) {
  return attempts(saved).find((a) => a.quizId === q.id && a.lang === lang);
}

// Compare just this quiz and language. The other tab can freely update other
// quizzes, reorder the list and improve a shared personal best.
export function updateAttempt(
  current: Saved,
  previous: Saved,
  next: SavedAttempt,
  score?: number,
): Saved {
  const { quizId: id, lang } = next;
  const before = findAttempt(previous, { id }, lang);
  const stored = findAttempt(current, { id }, lang);
  if (before !== stored && JSON.stringify(before) !== JSON.stringify(stored)) return current;
  const others = attempts(current).filter((a) => a.quizId !== id || a.lang !== lang);
  if (score === undefined) return { attempt: next, paused: others, bests: current.bests };
  const [attempt, ...paused] = others;
  return {
    attempt: attempt ?? null,
    paused,
    bests: { ...current.bests, [id]: Math.max(current.bests[id] ?? 0, score) },
  };
}
