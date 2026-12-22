import { useEffect, useMemo, useRef, useState } from 'react';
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

// Pin the state opened by this tab. The menu can refresh on visibility
// changes, but a refresh must never make an old move look current.
function snapshot<S extends Board, R>(saved: Saved<S, R>, id: string) {
  const state =
    saved.state?.puzzleId === id ? saved.state : saved.paused?.find((s) => s.puzzleId === id);
  return JSON.stringify([state, saved.results[id]]);
}
type Cursor = { expected: string; stale: boolean; leave: () => void };
type Job<S, R> = { cursor: Cursor; edit: Edit<S, R>; done?: (results: Record<string, R>) => void };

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
  const [conflict, setConflict] = useState(false);
  const active = useRef<Cursor | null>(null);
  const pending = useRef(new Map<string, Job<S, R>>());
  const failed = useRef(new Set<string>());
  const [readAttempt, setReadAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    async function read() {
      if (pending.current.size) return;
      const atStart = latestRef.current;
      try {
        const data = await slot.load();
        if (alive && latestRef.current === atStart) {
          const next = clean(data, isBoard);
          latestRef.current = next;
          setSaved(next);
          setSaveError(false);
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
  }, [slot, isBoard, latestRef, readAttempt]);

  const draft = (id: string) =>
    saved.state?.puzzleId === id && saved.state.status === 'playing'
      ? saved.state
      : saved.paused?.find((s) => s.puzzleId === id);

  function write(id: string, job: Job<S, R>) {
    const { cursor, edit, done } = job;
    pending.current.set(id, job);
    failed.current.delete(id);
    const next = mergeBoard(latestRef.current, edit);
    latestRef.current = next;
    setSaved(next);
    let accepted = true;
    const transaction = slot.update
      ? slot.update((data) => {
          const current = clean(data, isBoard);
          if (cursor.stale || snapshot(current, id) !== cursor.expected) {
            accepted = false;
            return current;
          }
          return mergeBoard(current, edit);
        })
      : slot.save(next).then(() => next);
    if (!slot.update && done) {
      // Synchronous adapters report the result once, even after a retry.
      done(next.results);
      job.done = undefined;
    }
    void transaction.then(
      (committed) => {
        // IndexedDB serializes read-write transactions in creation order.
        // Only advance after commit, so a failed write can be retried.
        if (accepted) {
          cursor.expected = snapshot(committed, id);
          if (slot.update) done?.(committed.results);
        } else cursor.stale = true;
        if (pending.current.get(id) !== job) return;
        pending.current.delete(id);
        setSaveError(failed.current.size > 0);
        let combined = committed;
        for (const other of pending.current.values()) combined = mergeBoard(combined, other.edit);
        latestRef.current = combined;
        setSaved(combined);
        if (!accepted) {
          setConflict(true);
          if (active.current === cursor) cursor.leave();
        }
      },
      () => {
        if (pending.current.get(id) !== job) return;
        failed.current.add(id);
        setSaveError(true);
      },
    );
  }

  function open(state: S, leave: () => void) {
    const id = state.puzzleId;
    const queued = pending.current.get(id);
    // A replay must not replace a failed completion before it can be retried.
    if (queued && 'finished' in queued.edit && failed.current.has(id)) return false;
    const cursor = queued?.cursor ?? { expected: snapshot(saved, id), stale: false, leave };
    active.current = cursor;
    setConflict(false);
    write(id, { cursor, edit: { state } });
    return true;
  }

  function persist(edit: Edit<S, R>, done?: (results: Record<string, R>) => void) {
    const cursor = active.current;
    if (!cursor || cursor.stale) return;
    const id = 'state' in edit ? edit.state.puzzleId : edit.finished;
    write(id, { cursor, edit, done });
  }

  function retry() {
    if (!failed.current.size) {
      setReadAttempt((a) => a + 1);
      return;
    }
    for (const id of [...failed.current]) {
      const job = pending.current.get(id);
      if (job) write(id, job);
    }
  }
  return { saved, ready, draft, open, persist, saveError, conflict, retry };
}
