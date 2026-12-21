import { it, expect, vi, afterEach } from 'vitest';
import { ToastBus } from '../../src/app/platform';
afterEach(() => {
  vi.useRealTimers();
});
it('times achievement notices one at a time and cancels dismissed timers', () => {
  vi.useFakeTimers();
  const bus = new ToastBus();
  const names = () => bus.get().map((t) => t.body);
  for (const body of ['first', 'second', 'third'])
    bus.push({ kind: 'achievement', title: 'Unlocked', body }, 1000);
  vi.advanceTimersByTime(900);
  bus.dismiss(bus.get()[0]!.id);
  vi.advanceTimersByTime(999);
  expect(names()).toEqual(['second', 'third']);
  vi.advanceTimersByTime(1);
  expect(names()).toEqual(['third']);
  vi.advanceTimersByTime(1000);
  expect(names()).toEqual([]);
  expect(vi.getTimerCount()).toBe(0);
});
