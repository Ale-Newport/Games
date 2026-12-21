import { useEffect, useMemo, useState } from 'react';
import { useLatest } from '../../../core/game-engine/hooks';
import type { GameServices } from '../../../core/game-engine/types';

interface Board {
  puzzleId: string;
  status: string;
}
interface Saved<S, R> {
  state: S | null;
  results: Record<string, R>;
  // Schema 1 previously kept only the most recent board.
  paused?: S[];
}

type Edit<S, R> = { state: S } | { finished: string; result: R };

// Merge only the board this tab edited. A completion can concern a paused
// board if another tab opened a different puzzle since our previous save.
export function mergeBoard<S extends Board, R>(before: Saved<S, R>, edit: Edit<S, R>): Saved<S, R> {
  const id = 'state' in edit ? edit.state.puzzleId : edit.finished;
  const paused = (before.paused ?? []).filter((s) => s.puzzleId !== id);
  const latest = before.state;
  if (latest?.status === 'playing' && latest.puzzleId !== id) paused.push(latest);
  if ('state' in edit) return { state: edit.state, paused, results: before.results };
  return { state: paused.pop() ?? null, paused, results: { ...before.results, [id]: edit.result } };
}

function clean<S extends Board, R>(
  saved: Saved<S, R> | null,
  isBoard: (value: unknown) => value is S,
): Saved<S, R> {
  if (!saved) return { state: null, results: {} };
  const paused = Array.isArray(saved.paused)
    ? saved.paused.filter(
        (s) => isBoard(s) && s.status === 'playing' && s.puzzleId !== saved.state?.puzzleId,
      )
    : [];
  return { ...saved, paused };
}

export function useBoardSaves<S extends Board, R>(
  services: GameServices,
  isBoard: (value: unknown) => value is S,
) {
  const slot = useMemo(
    () =>
      services.saveSlot<Saved<S, R>>({
        schema: 1,
        validate: (d: unknown): d is Saved<S, R> => {
          if (!d || typeof d !== 'object') return false;
          const { state, results } = d as Saved<S, R>;
          return (
            (state === null || isBoard(state)) &&
            !!results &&
            typeof results === 'object' &&
            !Array.isArray(results)
          );
        },
      }),
    [services, isBoard],
  );
  const [saved, setSaved] = useState<Saved<S, R>>({ state: null, results: {} });
  const [ready, setReady] = useState(false);
  const latestRef = useLatest(saved);
  const [saveError, setSaveError] = useState(false);
  useEffect(() => {
    let alive = true;
    async function read() {
      const atStart = latestRef.current;
      try {
        const data = await slot.load();
        if (alive && latestRef.current === atStart) {
          const next = clean(data, isBoard);
          latestRef.current = next;
          setSaved(next);
        }
      } catch {
        if (alive) setSaveError(true);
      } finally {
        if (alive) setReady(true);
      }
    }
    const refresh = () => {
      if (!document.hidden) void read();
    };
    void read();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [slot, isBoard, latestRef]);

  const draft = (id: string) =>
    saved.state?.puzzleId === id && saved.state.status === 'playing'
      ? saved.state
      : saved.paused?.find((s) => s.puzzleId === id);

  function persist(edit: Edit<S, R>) {
    const next = mergeBoard(latestRef.current, edit);
    latestRef.current = next;
    setSaved(next);
    const write = slot.update
      ? slot.update((data) => mergeBoard(clean(data, isBoard), edit))
      : slot.save(next).then(() => next);
    void write.then(
      (committed) => {
        if (latestRef.current !== next) return;
        setSaveError(false);
        if (committed !== next) {
          latestRef.current = committed;
          setSaved(committed);
        }
      },
      () => setSaveError(true),
    );
  }
  return { saved, ready, draft, persist, saveError };
}
