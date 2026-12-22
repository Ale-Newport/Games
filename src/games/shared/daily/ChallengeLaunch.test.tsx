// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ChallengeLaunch } from './ChallengeLaunch';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function launch(invite?: number) {
  const fresh = vi.fn(() => 37);
  const start = vi.fn<(n: number) => void>();
  render(
    <ChallengeLaunch
      gameId="fact-match"
      locale="en"
      testId="start"
      fresh={fresh}
      start={start}
      label="Start"
      sharedLabel="Play shared boards"
      invite={invite}
      link={(seed) => '#match-1-' + seed}
    />,
  );
  return { fresh, start };
}

it('reserves the outbound seed even when copying is blocked', async () => {
  vi.stubGlobal('navigator', { ...navigator, clipboard: undefined });
  const { fresh, start } = launch();
  fireEvent.click(screen.getByTestId('invite-copy'));
  expect(((await screen.findByTestId('invite-link')) as HTMLInputElement).value).toBe(
    '#match-1-37',
  );
  fireEvent.click(screen.getByTestId('start'));
  expect(fresh).toHaveBeenCalledTimes(1);
  expect(start).toHaveBeenCalledWith(37);
});

it('preserves a zero seed and can explicitly release a copied deal', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
  const { fresh, start } = launch(0);
  fireEvent.click(screen.getByTestId('invite-copy'));
  await screen.findByText('Link copied');
  expect(writeText).toHaveBeenCalledWith('#match-1-0');
  expect(fresh).not.toHaveBeenCalled();
  fireEvent.click(screen.getByTestId('invite-release'));
  expect(screen.queryByText('Link copied')).toBeNull();
  fireEvent.click(screen.getByTestId('start'));
  expect(start).toHaveBeenCalledWith(37);
});
