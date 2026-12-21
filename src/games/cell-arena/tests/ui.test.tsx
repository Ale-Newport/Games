// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Game } from '../Game';
import { CELLS } from '../definition';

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

describe('Cell Arena UI', () => {
  it('standing still among hunters gets eaten; the run is recorded', async () => {
    fake();
    const { services, calls } = createTestServices({ launchParams: { deal: '4' } });
    render(<Game services={services} />);
    await settle(0);
    fireEvent.click(screen.getByTestId('ca-bots-25'));
    fireEvent.click(screen.getByTestId('ca-level-hard'));
    fireEvent.click(screen.getByTestId('ca-start'));
    expect(screen.getByTestId('ca-hud-hud.mass').textContent).toBe('12');
    // Holding still: sooner or later a hunter comes for you.
    for (let i = 0; i < 400 && !screen.queryByTestId('ca-again'); i++) await settle(1000);
    expect(screen.getByTestId('ca-overlay').textContent).toMatch(/eaten|gone/);
    expect(calls.results).toHaveLength(1);
  }, 120_000);
});

it('keeps aim with the first finger and discards cancelled taps', async () => {
  fake();
  const control = vi.spyOn(CELLS, 'control');
  const { services } = createTestServices({ launchParams: { deal: '4' } });
  render(<Game services={services} />);
  await settle(0);
  fireEvent.click(screen.getByTestId('ca-start'));
  const canvas = screen.getByTestId('ca-canvas');
  vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, CELLS.width, CELLS.height),
  );
  const touch = (pointerId: number, clientX: number) => ({
    pointerType: 'touch',
    pointerId,
    clientX,
    clientY: 100,
  });
  const aim = () => control.mock.calls.at(-1)?.[2];
  fireEvent.pointerDown(canvas, touch(1, 60));
  fireEvent.pointerDown(canvas, touch(2, 600));
  fireEvent.pointerMove(canvas, touch(2, 480));
  fireEvent.pointerUp(canvas, touch(2, 480));
  await settle(200);
  expect(aim()?.x).toBe(60);
  fireEvent.pointerMove(canvas, touch(1, 80));
  await settle(200);
  expect(aim()?.x).toBe(80);
  fireEvent.lostPointerCapture(canvas, touch(1, 80));
  await settle(200);
  expect(aim()).toBeNull();
  control.mockClear();
  fireEvent.pointerDown(canvas, touch(3, 120));
  fireEvent.pointerCancel(canvas, touch(3, 120));
  await settle(200);
  expect(control.mock.calls[0]?.[2]).toBeNull();
  control.mockClear();
  fireEvent.pointerDown(canvas, touch(4, 140));
  fireEvent.pointerUp(canvas, touch(4, 140));
  await settle(200);
  expect(control.mock.calls[0]?.[2]?.x).toBe(140);
  expect(aim()).toBeNull();
});
