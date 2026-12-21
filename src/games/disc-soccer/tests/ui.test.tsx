// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Game } from '../Game';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const settle = async (ms: number) => {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
};

const fake = () =>
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'performance',
      'Date',
    ],
  });

describe('Disc Soccer UI', () => {
  it('plays a match to the final whistle and records it', async () => {
    fake();
    const { services, calls } = createTestServices({ launchParams: { deal: '3' } });
    render(<Game services={services} />);
    await settle(0);
    fireEvent.click(screen.getByTestId('ds-size-1'));
    fireEvent.click(screen.getByTestId('ds-level-hard'));
    fireEvent.click(screen.getByTestId('ds-start'));
    fireEvent.pointerDown(screen.getByTestId('ds-pad-right'));
    await settle(300);
    fireEvent.pointerUp(screen.getByTestId('ds-pad-right'));
    expect(screen.getByTestId('ds-hud-hud.time').textContent).toMatch(/^[0-3]:\d\d$/);
    for (let i = 0; i < 600 && !screen.queryByTestId('ds-again'); i++) await settle(1000);
    expect(screen.getByTestId('ds-overlay').textContent).toMatch(/wins/);
    expect(Number(screen.getByTestId('ds-hud-hud.blue').textContent)).toBeGreaterThan(0);
    expect(calls.results).toHaveLength(1);
  }, 120_000);
});

it('opens an invitation and pauses the clock on focus loss', async () => {
  fake();
  const { services } = createTestServices({
    launchParams: { arena: '1', deal: '81', opt_level: 'hard' },
  });
  render(<Game services={services} />);
  await settle(0);
  expect(screen.getByTestId('ds-level-hard').getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(screen.getByTestId('ds-start'));
  await settle(400);
  fireEvent.keyDown(window, { key: 'ArrowRight' });
  fireEvent.blur(window);
  const clock = screen.getByTestId('ds-hud-hud.time');
  const time = clock.textContent;
  await settle(3000);
  expect(clock.textContent).toBe(time);
  fireEvent.click(screen.getByTestId('ds-resume-run'));
  await settle(5000);
  expect(clock.textContent).not.toBe(time);
});

it('stops spectator time in a hidden tab and keeps a manual pause on return', async () => {
  fake();
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  const context = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const { services, calls } = createTestServices({ launchParams: { mode: 'watch', deal: '81' } });
  render(<Game services={services} />);
  await settle(1800);
  const clock = screen.getByTestId('ds-hud-hud.time');
  const before = clock.textContent;
  const requests = context.mock.calls.length;
  expect(requests).toBeGreaterThan(0);
  const hide = (value: boolean) => {
    hidden.mockReturnValue(value);
    fireEvent(document, new Event('visibilitychange'));
  };
  hide(true);
  await settle(12000);
  expect(clock.textContent).toBe(before);
  hide(false);
  await settle(4000);
  expect(clock.textContent).not.toBe(before);
  fireEvent.click(screen.getByTestId('ds-pause'));
  const paused = clock.textContent;
  hide(true);
  hide(false);
  await settle(4000);
  expect(clock.textContent).toBe(paused);
  expect(context.mock.calls.length).toBe(requests);
  expect(calls.results).toHaveLength(0);
});
