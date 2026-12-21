/** Optional, device-local counters. Only registered game ids and event names enter this file. */
const STORAGE_ID = 'aal.activity.v1';
export type EventName =
  | 'visit'
  | 'catalogueClick'
  | 'variant'
  | 'open'
  | 'firstInput'
  | 'result'
  | 'dailyResult'
  | 'shareClick'
  | 'nativeShare'
  | 'copy'
  | 'challengeOpen'
  | 'challengeStart'
  | 'challengeFinish'
  | 'error';
type Counts = Partial<Record<EventName, number>>;
interface Day {
  totals: Counts;
  games: Record<string, Counts>;
}
export type Report = Record<string, Day>;
export function activity(): Report | null {
  try {
    const raw = localStorage.getItem(STORAGE_ID);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    return data as Report;
  } catch {
    return null;
  }
}
export function optIn(enabled: boolean) {
  try {
    if (enabled) localStorage.setItem(STORAGE_ID, '{}');
    else localStorage.removeItem(STORAGE_ID);
  } catch {
    return false;
  }
  return true;
}
export function count(event: EventName, game?: string) {
  const report = activity();
  if (!report) return;
  try {
    const now = Date.now();
    const today = new Date(now).toISOString().slice(0, 10);
    const oldest = new Date(now - 27 * 86400000).toISOString().slice(0, 10);
    for (const d of Object.keys(report)) if (d < oldest) delete report[d];
    const day = (report[today] ??= { totals: {}, games: {} });
    const add = (c: Counts) => {
      c[event] = (c[event] ?? 0) + 1;
    };
    add(day.totals);
    if (game) add((day.games[game] ??= {}));
    localStorage.setItem(STORAGE_ID, JSON.stringify(report));
  } catch {
    /* Blocked or full storage must not interrupt a match. */
  }
}
