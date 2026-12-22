export interface TimedRun {
  mode: 'daily' | 'endless' | 'custom';
  day: number;
  status: 'playing' | 'done';
}
interface RunSlots<T> {
  session: T | null;
  paused?: T[];
}

export function runs<T extends TimedRun>(saved: RunSlots<T>) {
  return [saved.session, ...(saved.paused ?? [])].filter((s): s is T => s?.status === 'playing');
}
// A daily begun before midnight can be finished the next day. Endless runs
// are independent for each combination of game settings.
// Keep the most recent in schema 1's session field for older saves.
export function switchRun<T extends TimedRun>(
  saved: RunSlots<T>,
  target: T | null,
  today: number,
  sameSettings: (a: T, b: T) => boolean,
): RunSlots<T> {
  const others = runs(saved).filter((s) => {
    if (s.mode === 'daily' && s.day < today - 1) return false;
    if (!target) return s !== saved.session;
    if (target.mode !== s.mode) return true;
    return s.mode === 'daily' ? s.day !== target.day : !sameSettings(s, target);
  });
  if (target?.status === 'playing') return { session: target, paused: others };
  return { session: others.shift() ?? null, paused: others };
}
