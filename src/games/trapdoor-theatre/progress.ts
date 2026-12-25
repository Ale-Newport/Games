/** What the theatre remembers between visits: scenes cleared, tickets found, scenes skipped. */
import { ACT_SIZE } from './engine';
import { SCENES } from './scenes';

export interface Progress {
  /** Per cleared scene: fewest breakages, and the fastest attempt in ticks. */
  done: Record<string, { breaks: number; ticks: number }>;
  tickets: number[];
  skipped: number[];
  /** The scene last on stage. */
  at: number;
  /** Breakages in total. */
  breaks: number;
}

export const newProgress = (): Progress => ({
  done: {},
  tickets: [],
  skipped: [],
  at: 0,
  breaks: 0,
});

const isScene = (v: unknown): v is number =>
  Number.isInteger(v) && (v as number) >= 0 && (v as number) < SCENES.length;
const isCount = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;

export function isProgress(d: unknown): d is Progress {
  if (typeof d !== 'object' || d === null) return false;
  const p = d as Partial<Progress>;
  return (
    typeof p.done === 'object' &&
    p.done !== null &&
    Object.entries(p.done).every(
      ([k, v]) => isScene(Number(k)) && isCount(v?.breaks) && isCount(v?.ticks),
    ) &&
    Array.isArray(p.tickets) &&
    p.tickets.every(isScene) &&
    Array.isArray(p.skipped) &&
    p.skipped.every(isScene) &&
    isScene(p.at) &&
    isCount(p.breaks)
  );
}

export const isDone = (p: Progress, scene: number) => String(scene) in p.done;

/** A scene opens once the one before it has been cleared or skipped. */
export const isOpen = (p: Progress, scene: number) =>
  scene === 0 || isDone(p, scene) || isDone(p, scene - 1) || p.skipped.includes(scene - 1);

export function withCleared(
  p: Progress,
  scene: number,
  run: { breaks: number; ticks: number; ticket: boolean },
): Progress {
  const before = p.done[scene];
  return {
    ...p,
    done: {
      ...p.done,
      [scene]: {
        breaks: Math.min(run.breaks, before?.breaks ?? Infinity),
        ticks: Math.min(run.ticks, before?.ticks ?? Infinity),
      },
    },
    tickets:
      run.ticket && !p.tickets.includes(scene)
        ? [...p.tickets, scene].sort((a, b) => a - b)
        : p.tickets,
    skipped: p.skipped.filter((s) => s !== scene),
  };
}

export const withSkipped = (p: Progress, scene: number): Progress =>
  isDone(p, scene) || p.skipped.includes(scene) ? p : { ...p, skipped: [...p.skipped, scene] };

/** Scenes cleared in an act (0-based). */
export const actDone = (p: Progress, act: number) =>
  Array.from({ length: ACT_SIZE }, (_, i) => act * ACT_SIZE + i).filter((s) => isDone(p, s));

export const TICKET_COUNT = SCENES.filter((s) => s.ticket).length;

/** Achievements earned, given what is remembered and the scene just cleared. */
export function earned(p: Progress, scene: number, breaks: number): string[] {
  const out = ['first'];
  const cleared = Object.keys(p.done).length;
  if (breaks === 0 && scene >= ACT_SIZE * 3) out.push('sixth-sense');
  if (breaks >= 25) out.push('stubborn');
  if (actDone(p, Math.floor(scene / ACT_SIZE)).length === ACT_SIZE) out.push('act');
  if (cleared >= SCENES.length / 2) out.push('interval');
  if (cleared === SCENES.length) out.push('curtain');
  if (p.tickets.length >= 12) out.push('tickets');
  if (p.tickets.length === TICKET_COUNT) out.push('box-office');
  return out;
}
