import { useCallback, useEffect, useRef, useState } from 'react';
import type { SaveSlot } from '../../../core/game-engine/types';
import type { Locale } from '../../../core/i18n';
import { runs, switchRun, type TimedRun } from './runs';
import { useDraftCheckpoint } from './useDraftCheckpoint';

interface State<T> {
  session: T | null;
  paused?: T[];
  daily: Record<string, number>;
}
interface Edit<S> {
  matches: (current: S) => boolean;
  apply: (current: S) => S;
  committed?: (saved: S) => void;
}

// Compare the individual deal even when another tab has moved it to paused.
// Derive tallies and history from the transaction's current value, never from
// the tab's optimistic copy. Retain schema 1 and the original selection keys.
export function useRunSaves<T extends TimedRun, S extends State<T>>(
  slot: SaveSlot<S>,
  empty: S,
  today: number,
  valid: (value: unknown) => boolean,
  sameSettings: (a: T, b: T) => boolean,
  park?: (saved: S) => T | null,
) {
  const [saved, setSaved] = useState(empty);
  const savedRef = useRef(empty);
  const [writing, setWriting] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [issue, setIssue] = useState<'load' | 'write' | 'conflict' | null>(null);
  const [attempt, setAttempt] = useState(0);
  const queue = useRef<Edit<S>[]>([]);
  const busy = useRef(false);
  const blocked = useRef(false);
  const publish = useCallback((value: S) => {
    savedRef.current = value;
    setSaved(value);
  }, []);
  const clean = useCallback(
    (data: S | null) => {
      if (!data) return empty;
      return {
        ...data,
        // Older validators accept null and malformed entries as an object.
        // Keep valid scores, including zero, without dropping the active draft.
        daily: Object.fromEntries(
          Object.entries(data.daily ?? {}).filter(([, score]) => Number.isFinite(score)),
        ),
        paused: Array.isArray(data.paused)
          ? data.paused.filter((r) => valid(r) && r.status === 'playing')
          : [],
      };
    },
    [empty, valid],
  );
  useEffect(() => {
    // The route remounts for a different launch. A new adapter on this
    // mount (locale, motion or colour settings) must not rebase a live edit.
    if (loaded) return;
    let alive = true;
    void slot.load().then(
      (data) => {
        if (!alive) return;
        publish(clean(data));
        setIssue(null);
        setLoaded(true);
      },
      () => {
        if (alive) setIssue('load');
      },
    );
    return () => {
      alive = false;
    };
  }, [slot, attempt, clean, publish, loaded]);

  // Include any top-level chart drawing in both the comparison and the
  // parked run. Moving a run between tabs must not look like a new edit.
  function withDraft(source: S) {
    return park ? { ...source, session: park(source) } : source;
  }
  function snapshot(source: S, target: T) {
    const run = runs<T>(withDraft(source)).find(
      (r) =>
        r.mode === target.mode &&
        (r.mode === 'daily' ? r.day === target.day : sameSettings(r, target)),
    );
    return JSON.stringify([run, target.mode === 'daily' ? source.daily[target.day] : null]);
  }

  // Keep the queued writes ordered even if the user answers and advances
  // before the draft transaction finishes. Retry from the failed edit.
  async function drain() {
    if (busy.current || blocked.current) return;
    busy.current = true;
    setWriting(true);
    try {
      while (queue.current.length) {
        const edit = queue.current[0]!;
        let accepted = true;
        let committed: S;
        try {
          committed = await slot.update!((raw) => {
            const current = clean(raw);
            accepted = edit.matches(current);
            return accepted ? edit.apply(current) : current;
          });
        } catch {
          blocked.current = true;
          setIssue('write');
          return;
        }
        if (!accepted) {
          queue.current = [];
          checkpoint.cancel();
          blocked.current = true;
          publish(committed);
          setIssue('conflict');
          return;
        }
        queue.current.shift();
        if (!queue.current.length) publish(committed);
        edit.committed?.(committed);
      }
    } finally {
      busy.current = false;
      setWriting(false);
    }
  }
  function enqueue(edit: Edit<S>) {
    const previous = savedRef.current;
    const next = edit.apply(previous);
    publish(next);
    if (!slot.update) {
      // Legacy single-tab adapters apply writes synchronously.
      void slot.save(next).catch(() => {
        if (savedRef.current === next) setIssue('write');
      });
      edit.committed?.(next);
      return;
    }
    queue.current.push(edit);
    void drain();
  }
  function saveRun(
    target: T,
    changes?: (current: S) => Partial<S>,
    committed?: (value: S) => void,
  ) {
    const expected = snapshot(savedRef.current, target);
    enqueue({
      matches: (current) => snapshot(current, target) === expected,
      apply: (current) => ({
        ...current,
        ...changes?.(current),
        ...switchRun(withDraft(current), target, today, sameSettings),
      }),
      committed,
    });
  }

  const checkpoint = useDraftCheckpoint<T>(saveRun);
  function pick(patch: Partial<S>) {
    enqueue({ matches: () => true, apply: (current) => ({ ...current, ...patch }) });
  }
  function resume() {
    blocked.current = false;
    setIssue(null);
    if (issue === 'load') setAttempt((n) => n + 1);
    if (issue === 'write') {
      if (slot.update) void drain();
      else void slot.save(savedRef.current).catch(() => setIssue('write'));
    }
  }
  return { saved, savedRef, loaded, writing, saveRun, checkpoint, pick, issue, resume };
}

export function RunNotice({
  locale,
  issue,
  resume,
  leave,
}: {
  locale: Locale;
  issue: 'load' | 'write' | 'conflict';
  resume: () => void;
  leave: () => void;
}) {
  const es = locale === 'es';
  const conflict = issue === 'conflict';
  const message = conflict
    ? es
      ? 'La partida cambió en otra pestaña. Se ha conservado la versión guardada.'
      : 'This run changed in another tab. The saved version has been kept.'
    : issue === 'load'
      ? es
        ? 'No se pudo leer la partida.'
        : 'Could not read the saved run.'
      : es
        ? 'No se pudo guardar. Mantén esta pestaña abierta y vuelve a intentarlo.'
        : 'Could not save. Keep this tab open and retry.';
  return (
    <section>
      <p role="alert" data-testid={conflict ? 'run-conflict' : 'run-error'}>
        {message}
      </p>
      <button
        type="button"
        className="btn btn-primary"
        data-testid={conflict ? 'run-return' : 'run-retry'}
        onClick={() => {
          if (conflict) leave();
          resume();
        }}
      >
        {conflict ? (es ? 'Volver al menú' : 'Return to menu') : es ? 'Reintentar' : 'Retry'}
      </button>
    </section>
  );
}
