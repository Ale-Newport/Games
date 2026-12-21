import { expect, it } from 'vitest';
import { runs, switchRun } from './runs';

it('upgrades a single session, replaces only its own run and expires older dailies', () => {
  const day = (n: number) => ({
    mode: 'daily' as const,
    day: n,
    status: 'playing' as const,
    level: 0,
  });
  const endless = (level: number) => ({ ...day(-1), mode: 'endless' as const, level });
  type Run = Omit<ReturnType<typeof day>, 'mode' | 'status'> & {
    mode: 'daily' | 'endless';
    status: 'playing' | 'done';
  };
  let save: { session: Run | null; paused?: Run[] } = { session: day(4) };
  function update(target: Run | null, today = 5) {
    save = switchRun(save, target, today, (a, b) => a.level === b.level);
    return runs(save);
  }
  expect(update(day(5))).toEqual([day(5), day(4)]);
  update(endless(1));
  update(endless(2));
  expect(update(endless(1))).toEqual([endless(1), endless(2), day(5), day(4)]);
  expect(update(null)).toEqual([endless(2), day(5), day(4)]);
  expect(update(day(6), 6)).toEqual([day(6), endless(2), day(5)]);
  expect(update({ ...day(6), status: 'done' }, 6)).toEqual([endless(2), day(5)]);
});
