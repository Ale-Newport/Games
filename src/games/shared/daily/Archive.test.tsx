// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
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

it('never confirms a different date when a delayed copy finishes', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2027, 0, 1, 12));
  let finish!: () => void;
  const writeText = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  try {
    const { services } = createTestServices({ launchParams: { deal: 'private' } });
    render(<DatedGame id="year-guess" Game={Day} services={services} />);
    const date = screen.getByLabelText('Challenge date');
    fireEvent.change(date, { target: { value: '2026-02-02' } });
    fireEvent.click(screen.getByText('Copy challenge link'));
    expect(writeText).toHaveBeenCalledWith(
      location.origin + location.pathname + '#/game/year-guess?challengeDate=2026-02-02&pack=1',
    );
    fireEvent.change(date, { target: { value: '2026-02-03' } });
    await act(async () => finish());
    expect(screen.queryByText('Link copied')).toBeNull();
    fireEvent.change(date, { target: { value: '' } });
    expect(screen.queryByText('Copy challenge link')).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

it('preserves the vocabulary and offers a selectable URL when clipboard access fails', async () => {
  const { services } = createTestServices({
    locale: 'es',
    launchParams: { challengeDate: '2026-04-04', wordLang: 'en' },
  });
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2027, 0, 1, 12));
  function Menu() {
    return <ArchivePicker lang="en" />;
  }
  render(<DatedGame id="word-rank" Game={Menu} services={services} />);
  fireEvent.click(screen.getByText('Copiar enlace del reto'));
  const box = await screen.findByLabelText<HTMLInputElement>('Enlace del reto');
  expect(box.value).toBe(
    location.origin +
      location.pathname +
      '#/game/word-rank?challengeDate=2026-04-03&pack=1&wordLang=en',
  );
  expect(box.readOnly).toBe(true);
});
