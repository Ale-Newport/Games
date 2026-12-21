import { useEffect, useState } from 'react';
import { useLatest } from '../../../core/game-engine/hooks';
import type { SaveSlot } from '../../../core/game-engine/types';
import { runs, switchRun, type TimedRun } from './runs';
import { useDraftCheckpoint } from './useDraftCheckpoint';

interface Selection {
  difficulty: string;
  topic: string;
}
interface NumericSave<T> extends Selection {
  session: T | null;
  paused?: T[];
}
const matches = (a: Selection, b: Selection) =>
  a.difficulty === b.difficulty && a.topic === b.topic;

export function useNumericSaves<T extends TimedRun & Selection, S extends NumericSave<T>>(
  slot: SaveSlot<S>,
  empty: S,
  today: number,
  valid: (value: unknown) => boolean,
) {
  const [saved, setSaved] = useState<S>(empty);
  const [loaded, setLoaded] = useState(false);
  const savedRef = useLatest(saved);
  useEffect(() => {
    let alive = true;
    void slot.load().then((data) => {
      if (!alive) return;
      if (data)
        setSaved({
          ...data,
          paused: Array.isArray(data.paused)
            ? data.paused.filter((s) => valid(s) && s.status === 'playing')
            : [],
        });
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [slot, valid]);

  const persist = (patch: Partial<S>) => {
    const previous = savedRef.current;
    const slots =
      patch.session === undefined ? {} : switchRun<T>(previous, patch.session, today, matches);
    const next = { ...previous, ...patch, ...slots };
    savedRef.current = next;
    setSaved(next);
    void slot.save(next);
  };
  const checkpoint = useDraftCheckpoint<Partial<S>>(persist);
  const active = runs<T>(saved);
  const daily = active.find((run) => run.mode === 'daily' && run.day === today);
  const endless = active.find((run) => run.mode === 'endless' && matches(run, saved));
  return { saved, savedRef, loaded, persist, checkpoint, daily, endless };
}
