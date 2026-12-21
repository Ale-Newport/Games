import type { GameServices } from '../../../core/game-engine/types';
import { emptyModeStats } from '../../../core/profiles/profile-store';

const epoch = Date.UTC(2026, 0, 1);
const ms = 86400000;
export function localDay(now = new Date()) {
  return (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - epoch) / ms;
}
export function dateOf(day: number) {
  return new Date(epoch + ms * day).toISOString().slice(0, 10);
}
export function readDate(value: string | undefined, today: number): number | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const n = (Date.parse(value) - epoch) / ms;
  return Number.isInteger(n) && n >= 0 && n <= today && dateOf(n) === value ? n : null;
}

/** Past dates play in memory. An archived game never sees the live save slot. */
export function practiceServices(base: GameServices): GameServices {
  return {
    ...base,
    launchParams: {},
    saveSlot: () => ({ load: async () => null, save: async () => {}, clear: async () => {} }),
    getStats: () => undefined,
    recordResult: () => ({ ...emptyModeStats(), firstPlayed: 0, lastPlayed: 0, modes: {} }),
    unlockAchievement: () => {},
    isAchievementUnlocked: () => false,
  };
}
