// @vitest-environment jsdom
import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Recap, summary } from './Recap';
import { useIntermission } from './Intermission';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it('covers the turn on page hide and compensates once for elapsed time', () => {
  const shift = vi.fn();
  const clock = vi.spyOn(Date, 'now').mockReturnValue(2000);
  function TestTurn() {
    const { cover, control } = useIntermission(true, 'es', shift);
    return (
      cover ?? (
        <>
          {control}
          <p>draft</p>
        </>
      )
    );
  }
  render(<TestTurn />);
  fireEvent(window, new Event('pagehide'));
  expect(screen.queryByText('draft')).toBeNull();
  clock.mockReturnValue(12000);
  fireEvent(window, new Event('pagehide'));
  fireEvent.click(screen.getByTestId('turn-resume'));
  expect(shift).toHaveBeenCalledExactlyOnceWith(10000);
  expect(screen.getByText('draft')).toBeTruthy();
});
it('copies only scores and a clean link', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  const scores = [2, 10, 5];
  render(<Recap result={{ id: 'caption-battle', scores }} title="Caption" locale="en" />);
  fireEvent.click(screen.getByTestId('party-copy'));
  await screen.findByText('Copied');
  expect(writeText.mock.calls[0]?.[0]).toBe(
    'Caption\nScores · 10 / 5 / 2\n' +
      location.origin +
      location.pathname +
      '#/game/caption-battle',
  );
  expect(scores).toEqual([2, 10, 5]);
  expect(summary({ id: 'code-words', winner: 'blue', revealed: 16 }, true)).toContain('azul');
});
