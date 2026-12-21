import { expect, it } from 'vitest';
import { dailyRecord, localDay } from './calendar';
it('protects pending streaks until midnight and keeps the two word languages separate', () => {
  const h = { '0': 3, '1': 4, 'es:0': 1, 'es:1': -2 };
  expect(dailyRecord(h, 2)).toEqual({ streak: 2, result: undefined });
  expect(dailyRecord(h, 3).streak).toBe(0);
  expect(dailyRecord(h, 1, 'es')).toEqual({ streak: 0, result: -2 });
  expect(dailyRecord({ ...h, '2': 0 }, 2).streak).toBe(0);
  expect(localDay(new Date(2026, 1, 1, 0, 0)) - localDay(new Date(2026, 0, 31, 23, 59))).toBe(1);
});
