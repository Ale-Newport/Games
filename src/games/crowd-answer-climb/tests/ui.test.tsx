// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { newRun, sheetById } from '../../shared/survey/engine';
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

const answer = (text: string) => {
  fireEvent.change(screen.getByTestId('sv-input'), { target: { value: text } });
  fireEvent.click(screen.getByTestId('sv-go'));
};

describe('Crowd Answer Climb UI', () => {
  it('counts down three tries, then scores crowd favourites and records the daily climb', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 17, 12));
    const { services, calls } = createTestServices();
    render(<Game services={services} />);
    await settle(0);
    fireEvent.click(screen.getByTestId('sv-lang-en'));
    fireEvent.click(screen.getByTestId('sv-daily'));
    const run = newRun({ polarity: 'common', lang: 'en', kind: 'daily', seed: 1, day: 20261117 });
    await settle(3100);
    answer('qqqq zzz');
    expect(screen.getByTestId('sv-feedback').textContent).toContain('2 tries left');
    answer('qqqq yyy');
    expect(screen.getByTestId('sv-feedback').textContent).toContain('Last try');
    answer('qqqq xxx');
    expect(screen.getByTestId('sv-timeout').textContent).toContain('Out of tries');
    for (let p = 1; p < 7; p++) {
      fireEvent.click(screen.getByTestId('sv-next'));
      await settle(3100);
      answer(sheetById(run.prompts[p]!).entries.find((e) => e.band === 'a')!.name.en);
      expect(screen.getByTestId('sv-points').textContent).toBe('+100');
    }
    fireEvent.click(screen.getByTestId('sv-next'));
    expect(screen.getByTestId('sv-total').textContent).toContain('600 km');
    expect(calls.results.at(-1)).toMatchObject({ score: 600, mode: 'daily' });
    expect(calls.achievements).toEqual(expect.arrayContaining(['karman', 'station', 'orbit']));
    fireEvent.click(screen.getByTestId('sv-menu-btn'));
    expect(screen.getByTestId('sv-daily-done').textContent).toContain('600');
  });
});

it('resumes a daily after two misses with the partial answer and only the unspent time', async () => {
  vi.useFakeTimers();
  const setup = createTestServices();
  const view = render(<Game services={setup.services} />);
  await settle(0);
  fireEvent.click(screen.getByTestId('sv-daily'));
  await settle(3000);
  answer('zzz qqq');
  answer('zzz vvv');
  await settle(8400);
  fireEvent.change(screen.getByTestId('sv-input'), { target: { value: 'appl' } });
  fireEvent(window, new Event('pagehide'));
  view.unmount();
  await settle(60000);
  const again = createTestServices({}, setup.getSaved());
  render(<Game services={again.services} />);
  await settle(0);
  fireEvent.click(screen.getByTestId('sv-daily'));
  expect(screen.getByTestId('sv-input')).toHaveProperty('value', 'appl');
  expect(screen.getByTestId('sv-feedback').textContent).toContain('Last try');
  expect(screen.getByRole('timer').getAttribute('aria-label')).toBe('17 s');
  await settle(16500);
  expect(screen.queryByTestId('sv-timeout')).toBeNull();
  await settle(100);
  expect(screen.getByTestId('sv-timeout')).toBeTruthy();
  expect(again.getSaved()).toMatchObject({ run: { prompt: 1 } });
  expect(again.getSaved()).not.toHaveProperty('turn.draft');
});

it('keeps restored party answers behind the handoff and clears them for the next player', async () => {
  vi.useFakeTimers();
  const { services } = createTestServices();
  render(<Game services={services} />);
  await settle(0);
  const click = (id: string) => fireEvent.click(screen.getByTestId('sv-' + id));
  click('party');
  click('ready');
  await settle(5000);
  fireEvent.change(screen.getByTestId('sv-input'), { target: { value: 'private' } });
  click('menu-btn');
  click('resume');
  expect(screen.getByTestId('sv-pass')).toBeTruthy();
  expect(screen.queryByDisplayValue('private')).toBeNull();
  await settle(30000);
  click('ready');
  expect(screen.getByTestId('sv-input')).toHaveProperty('value', 'private');
  expect(screen.getByRole('timer').getAttribute('aria-label')).toBe('23 s');
  await settle(23100);
  click('next');
  click('ready');
  expect(screen.getByTestId('sv-input')).toHaveProperty('value', '');
  expect(screen.getByTestId('sv-input')).toHaveProperty('disabled', true);
});
