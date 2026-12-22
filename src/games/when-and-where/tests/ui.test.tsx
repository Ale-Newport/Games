// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Game } from '../Game';

afterEach(cleanup);

describe('When & Where UI', () => {
  it('pins, picks a year, reveals and totals five rounds', async () => {
    const { services, calls } = createTestServices({ launchParams: { deal: '6' } });
    render(<Game services={services} />);
    fireEvent.click(screen.getByTestId('ww-timer-0'));
    fireEvent.click(screen.getByTestId('ww-start'));
    for (let round = 0; round < 5; round++) {
      await act(async () => {
        await new Promise((r) => setTimeout(r, 0));
      });
      const map = screen.getByTestId('ww-map');
      map.getBoundingClientRect = () => ({
        left: 0,
        top: 0,
        width: 960,
        height: 500,
        right: 960,
        bottom: 500,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });
      expect((screen.getByTestId('ww-guess') as HTMLButtonElement).disabled).toBe(true);
      fireEvent.pointerDown(map, { clientX: 480, clientY: 200, pointerId: 1 });
      fireEvent.pointerUp(map, { clientX: 480, clientY: 200, pointerId: 1 });
      expect(screen.getByTestId('ww-pin')).toBeTruthy();
      fireEvent.change(screen.getByTestId('ww-year-range'), { target: { value: '1960' } });
      expect(screen.getByTestId('ww-year').textContent).toBe('1960');
      fireEvent.click(screen.getByTestId('turn-hide'));
      expect(screen.queryByTestId('ww-pin')).toBeNull();
      fireEvent.click(screen.getByTestId('turn-resume'));
      expect(screen.getByTestId('ww-year').textContent).toBe('1960');
      expect(screen.getByTestId('ww-pin')).toBeTruthy();
      fireEvent.click(screen.getByTestId('ww-guess'));
      expect(screen.getByTestId('ww-reveal').textContent).toMatch(/km away/);
      expect(screen.getByTestId('ww-truth')).toBeTruthy();
      fireEvent.click(screen.getByTestId('ww-next'));
    }
    expect(screen.getByTestId('ww-summary').textContent).toMatch(/Total: [\d,]+ \/ 50,000/);
    expect(calls.results).toHaveLength(1);
    expect(calls.results[0]).toMatchObject({ mode: 'untimed' });
  });
});

it('wraps longitude, clamps latitude and restores the entire map on reveal', () => {
  const { services } = createTestServices({ locale: 'es' });
  render(<Game services={services} />);
  const el = (id: string) => screen.getByTestId('ww-' + id);
  fireEvent.click(el('timer-0'));
  fireEvent.click(el('start'));
  const key = (key: string, shiftKey = false) => fireEvent.keyDown(el('map'), { key, shiftKey });
  for (let i = 0; i < 19; i++) key('ArrowRight', true);
  for (let i = 0; i < 10; i++) key('ArrowDown', true);
  expect(el('coordinates').textContent).toBe('90° S · 170° O');
  key('Home');
  fireEvent.click(screen.getByRole('button', { name: 'Acercar' }));
  key('ArrowLeft');
  expect(el('coordinates').textContent).toBe('0° N · 0,1° O');
  fireEvent.click(el('guess'));
  expect(el('map').getAttribute('viewBox')).toBe('0 0 960 500');
  key('ArrowDown');
  expect(el('coordinates').textContent).toBe('0° N · 0,1° O');
  fireEvent.click(el('next'));
  expect(screen.queryByTestId('ww-pin')).toBeNull();
});

it('ignores off-globe taps, cancelled pointers, drags and releases from other fingers', () => {
  const { services } = createTestServices();
  render(<Game services={services} />);
  fireEvent.click(screen.getByTestId('ww-start'));
  const map = screen.getByTestId('ww-map');
  map.getBoundingClientRect = () => new DOMRect(0, 0, 960, 500);
  const a = { pointerId: 1, clientX: 480, clientY: 250 };
  const b = { ...a, pointerId: 2 };
  const corner = { ...a, clientX: 7, clientY: 9 };
  fireEvent.pointerDown(map, corner);
  fireEvent.pointerUp(map, corner);
  fireEvent.pointerDown(map, a);
  fireEvent.pointerDown(map, b);
  fireEvent.pointerUp(map, b);
  fireEvent.pointerCancel(map, a);
  fireEvent.pointerUp(map, a);
  fireEvent.pointerDown(map, a);
  fireEvent.pointerUp(map, { ...a, clientY: 390 });
  expect(screen.queryByTestId('ww-pin')).toBeNull();
  fireEvent.pointerDown(map, a);
  fireEvent.pointerUp(map, a);
  expect(screen.getByTestId('ww-pin')).toBeTruthy();
});
