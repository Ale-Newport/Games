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
  useEffect(() => {
    let alive = true;
    void slot.load().then((d) => {
      if (!alive) return;
      if (d) {
        // Salvage valid boards even if one of the optional drafts is unreadable.
        const paused = Array.isArray(d.paused)
          ? d.paused.filter(
              (s) => isBoard(s) && s.status === 'playing' && s.puzzleId !== d.state?.puzzleId,
            )
          : [];
        setSaved({ ...d, paused });
      }
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [slot, isBoard]);

  const draft = (id: string) =>
    saved.state?.puzzleId === id && saved.state.status === 'playing'
      ? saved.state
      : saved.paused?.find((s) => s.puzzleId === id);

  function persist({
    state,
    results,
  }: Pick<Saved<S, R>, 'state'> & { results?: Record<string, R> }) {
    const previous = latestRef.current;
    const paused = (previous.paused ?? []).filter((s) => s.puzzleId !== state?.puzzleId);
    if (state && previous.state?.status === 'playing' && previous.state.puzzleId !== state.puzzleId)
      paused.push(previous.state);
    // On completion, Resume goes back to the last unfinished puzzle.
    const next = {
      state: state ?? paused.pop() ?? null,
      paused,
      results: results ?? previous.results,
    };
    latestRef.current = next;
    setSaved(next);
    void slot.save(next);
  }
  return { saved, ready, draft, persist };
}
