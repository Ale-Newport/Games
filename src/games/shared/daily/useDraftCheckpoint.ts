import { useCallback, useEffect, useRef } from 'react';

// Only the latest unsubmitted estimate is pending. A score or a new run supersedes it.
export function useDraftCheckpoint<T>(save: (value: T) => void) {
  const pending = useRef<{ value: T; save: (value: T) => void; timer: number } | null>(null);
  const cancel = useCallback(() => {
    if (pending.current) window.clearTimeout(pending.current.timer);
    pending.current = null;
  }, []);
  const flush = useCallback(() => {
    const edit = pending.current;
    cancel();
    if (edit) edit.save(edit.value);
  }, [cancel]);
  function queue(value: T) {
    cancel();
    pending.current = { value, save, timer: window.setTimeout(flush, 200) };
  }
  useEffect(() => {
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', flush);
      flush();
    };
  }, [flush]);
  return { queue, cancel, flush };
}
