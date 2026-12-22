import { useRunSaves } from './useRunSaves';
import type { SaveSlot } from '../../../core/game-engine/types';
import { runs, type TimedRun } from './runs';

type Selection =
  | { difficulty: string; topic?: string }
  | { difficulty: string; category: string }
  | { size: string };
type NumericSave<T> = Selection & {
  daily: Record<string, number>;
  session: T | null;
  paused?: T[];
};
function matches(a: Selection, b: Selection) {
  if ('size' in a || 'size' in b) return 'size' in a && 'size' in b && a.size === b.size;
  if (a.difficulty !== b.difficulty) return false;
  if ('category' in a || 'category' in b)
    return 'category' in a && 'category' in b && a.category === b.category;
  return a.topic === b.topic;
}

export function useNumericSaves<T extends TimedRun & Selection, S extends NumericSave<T>>(
  slot: SaveSlot<S>,
  empty: S,
  today: number,
  valid: (value: unknown) => boolean,
  // Chart saves keep the active draft at the top level for older clients.
  // Move it with its own session only when that session is parked.
  park?: (saved: S) => T | null,
) {
  const state = useRunSaves<T, S>(slot, empty, today, valid, matches, park);
  const { saved, savedRef, saveRun, checkpoint } = state;
  function persist(patch: Partial<S>) {
    const target = patch.session ?? ('draft' in patch ? savedRef.current.session : null);
    if (target) saveRun(target, () => patch);
    else state.pick(patch);
  }
  const active = runs<T>(saved);
  const daily = active.find((run) => run.mode === 'daily' && run.day === today);
  const endless = active.find((run) => run.mode === 'endless' && matches(run, saved));
  return {
    ...state,
    persist,
    daily,
    endless,
    checkpoint: {
      ...checkpoint,
      queue: ({ session }: { session: T }) => checkpoint.queue(session),
    },
  };
}
