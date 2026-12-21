// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { GameProps } from '../../../core/game-engine/types';
import { createTestServices } from '../../../core/game-engine/test-services';
import { DatedGame, ArchivePicker, useDailyNumber } from './Archive';
import { localDay } from './calendar';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
function Day({ services }: GameProps) {
  const n = useDailyNumber(localDay());
  return (
    <>
      <span data-testid="number">{n}</span>
      <ArchivePicker />
      <button onClick={() => services.unlockAchievement('complete')}>Finish</button>
    </>
  );
}
it.each([undefined, '2026-01-30', '2026-01-31'])(
  'refreshes at local midnight and pins the original save scope for %s',
  (challengeDate) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 31, 23, 59, 59));
    const { services, calls } = createTestServices({
      launchParams: challengeDate ? { challengeDate } : {},
    });
    render(<DatedGame id="year-guess" Game={Day} services={services} />);
    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(screen.getByTestId('number').textContent).toBe(
      challengeDate === '2026-01-30' ? '29' : challengeDate ? '30' : '31',
    );
    expect(screen.getByLabelText('Challenge date').getAttribute('max')).toBe('2026-01-31');
    screen.getByText('Finish').click();
    expect(calls.achievements.length).toBe(challengeDate === '2026-01-30' ? 0 : 1);
    if (challengeDate) expect(screen.getByText('Back to today')).toBeTruthy();
  },
);

it.each<Record<string, string>>([
  { challengeDate: '2026-02-29' },
  { challengeDate: '2027-01-01' },
  { pack: '1' },
  { challengeDate: '2026-12-30', pack: '99' },
])('never mounts the live game for an unavailable challenge %o', (launchParams) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 31));
  const { services } = createTestServices({ launchParams });
  render(<DatedGame id="year-guess" Game={Day} services={services} />);
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.queryByTestId('number')).toBeNull();
  expect(screen.getByText('Back to today').getAttribute('href')).toBe('#/game/year-guess');
});
