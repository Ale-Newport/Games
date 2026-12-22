// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Game } from '../Game';

afterEach(cleanup);

describe('Year Guess UI', () => {
  it('plays the five-event daily with the slider, nudges and a typed year, then shows the recap', async () => {
    const { services, calls } = createTestServices();
    render(<Game services={services} />);
    fireEvent.click(await screen.findByTestId('yg-daily', {}, { timeout: 15_000 }));
    for (let round = 1; round <= 5; round++) {
      expect(screen.getByTestId('yg-round').textContent).toBe(`Event ${round} / 5`);
      expect(screen.getByTestId('yg-question').textContent).toMatch(/^In what year/);
      const slider = screen.getByTestId('yg-slider');
      const before = slider.getAttribute('aria-valuenow');
      fireEvent.keyDown(slider, { key: 'ArrowRight', shiftKey: true });
      expect(Number(slider.getAttribute('aria-valuenow'))).toBe(Number(before) + 10);
      if (round === 2) fireEvent.click(screen.getByTestId('yg-nudge--100'));
      if (round === 3) {
        fireEvent.change(screen.getByTestId('yg-typed'), { target: { value: '44 BC' } });
        expect(screen.getByTestId('yg-lock').textContent).toMatch(/44 BC/);
      }
      if (round === 4) fireEvent.keyDown(slider, { key: 'Enter' });
      else fireEvent.click(screen.getByTestId('yg-lock'));
      const prefix = screen.queryByTestId('yg-context')
        ? 'Archive date used for scoring · '
        : 'Answer: ';
      const answer = screen.getByTestId('yg-answer').textContent!;
      expect(answer.startsWith(prefix)).toBe(true);
      expect(answer.slice(prefix.length)).toMatch(/^(AD )?\d+( BC)?$/);
      expect(screen.getByTestId('yg-off').textContent).toMatch(/years? off|Exactly right/);
      expect(screen.getByTestId('yg-answer-star')).toBeTruthy();
      fireEvent.click(screen.getByTestId('yg-next'));
    }
    expect(screen.getByTestId('yg-final').textContent).toMatch(/^\d+ \/ 500$/);
    for (let i = 0; i < 5; i++) expect(screen.getByTestId(`yg-recap-${i}`)).toBeTruthy();
    expect(calls.results).toEqual([expect.objectContaining({ mode: 'daily' })]);
    expect(calls.achievements).toContain('first-year');
    fireEvent.click(screen.getByTestId('yg-menu-btn'));
    expect(screen.getByTestId('yg-daily-done')).toBeTruthy();
  });

  it('rejects a bad typed year, and resumes an endless run after a reload', async () => {
    const first = createTestServices({ launchParams: { deal: '4' } });
    const view = render(<Game services={first.services} />);
    fireEvent.click(await screen.findByTestId('yg-era-c20', {}, { timeout: 15_000 }));
    fireEvent.click(screen.getByTestId('yg-topic-conflict'));
    fireEvent.click(screen.getByTestId('yg-endless'));
    fireEvent.change(screen.getByTestId('yg-typed'), { target: { value: '0' } });
    fireEvent.click(screen.getByTestId('yg-lock'));
    expect(screen.getByRole('alert').textContent).toMatch(/between 3000 BC and 2025/);
    fireEvent.change(screen.getByTestId('yg-typed'), { target: { value: '1930' } });
    fireEvent.click(screen.getByTestId('yg-lock'));
    const answer = Number(screen.getByTestId('yg-answer').textContent!.replace(/\D/g, ''));
    expect(answer).toBeGreaterThanOrEqual(1900);
    expect(answer).toBeLessThan(1960);
    fireEvent.click(screen.getByTestId('yg-next'));
    const subject = screen.getByTestId('yg-subject').textContent;
    view.unmount();
    const again = createTestServices({}, first.getSaved());
    render(<Game services={again.services} />);
    fireEvent.click(await screen.findByTestId('yg-resume', {}, { timeout: 15_000 }));
    expect(screen.getByTestId('yg-subject').textContent).toBe(subject);
    fireEvent.click(screen.getByTestId('yg-end'));
    await waitFor(() => expect(screen.getByTestId('yg-results')).toBeTruthy());
    expect(screen.getByTestId('yg-final').textContent).toBe(
      `${again.calls.results[0]!.score} / 100`,
    );
    expect(again.calls.results[0]).toMatchObject({ mode: 'endless:normal' });
  });
});

it('preserves typed years, timeline position and locked events when switching games', async () => {
  const first = createTestServices();
  const el = (id: string) => screen.getByTestId('yg-' + id);
  const click = (id: string) => fireEvent.click(el(id));
  const view = render(<Game services={first.services} />);
  await screen.findByTestId('yg-daily');
  click('daily');
  click('nudge--100');
  const pos = el('slider').getAttribute('aria-valuenow');
  fireEvent.change(el('typed'), { target: { value: '44 a. C.' } });
  click('pause');
  click('endless');
  click('lock');
  const answer = el('answer').textContent;
  click('pause');
  click('diff-hard');
  click('endless');
  fireEvent.change(el('typed'), { target: { value: '0' } });
  fireEvent(window, new Event('pagehide'));
  view.unmount();
  const second = createTestServices({ locale: 'es' }, first.getSaved());
  render(<Game services={second.services} />);
  await screen.findByTestId('yg-resume');
  click('resume');
  expect((el('typed') as HTMLInputElement).value).toBe('0');
  click('lock');
  expect(screen.getByRole('alert')).toBeTruthy();
  click('end');
  click('daily');
  expect(el('slider').getAttribute('aria-valuenow')).toBe(pos);
  expect((el('typed') as HTMLInputElement).value).toBe('44 a. C.');
  for (let i = 0; i < 5; i++) {
    click('lock');
    click('next');
  }
  click('menu-btn');
  click('resume');
  expect(el('answer').textContent?.match(/\d+/)?.[0]).toBe(answer?.match(/\d+/)?.[0]);
  click('end');
  expect(second.calls.results.map((r) => r.mode)).toEqual(['daily', 'endless:normal']);
  expect(second.getSaved()).toMatchObject({ session: null, record: { rounds: 6 } });
});

it('times five foreground rounds without affecting an unfinished game or recording a result', async () => {
  const { services, calls } = createTestServices();
  render(<Game services={services} />);
  const el = (id: string) => screen.getByTestId('yg-' + id);
  const type = (value: string) => fireEvent.change(el('typed'), { target: { value } });
  fireEvent.click(await screen.findByTestId('yg-endless', {}, { timeout: 15000 }));
  type('1880');
  fireEvent.click(el('pause'));
  const saved = calls.saves.length;
  vi.useFakeTimers();
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  const advance = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  try {
    fireEvent.click(el('timed'));
    advance(12000);
    expect(el('clock').textContent).toBe('8 s');
    hidden.mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    advance(30000);
    expect(el('clock').textContent).toBe('8 s');
    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    type('44 BC');
    advance(8000);
    expect(el('timeout').textContent).toContain('44 BC');
    expect(screen.queryByTestId('yg-clock')).toBeNull();
    advance(30000);
    fireEvent.click(el('next'));
    expect(el('clock').textContent).toBe('20 s');
    fireEvent.keyDown(el('slider'), { key: 'End' });
    type('0');
    fireEvent.click(el('lock'));
    expect(screen.getByRole('alert')).toBeTruthy();
    advance(20000);
    expect(el('timeout').textContent).toContain('2025');
    for (let i = 3; i <= 5; i++) {
      fireEvent.click(el('next'));
      fireEvent.click(el('lock'));
      expect(screen.queryByTestId('yg-timeout')).toBeNull();
      expect(el('round').textContent).toBe('Event ' + i + ' / 5');
    }
    fireEvent.click(el('next'));
    expect(el('final').textContent).toMatch(/500$/);
    fireEvent.click(el('again'));
    expect(el('clock')).toBeTruthy();
    fireEvent.click(el('end'));
    advance(21000);
    expect(el('menu')).toBeTruthy();
    expect(calls.results).toHaveLength(0);
    expect(calls.saves).toHaveLength(saved);
    expect(calls.achievements).toHaveLength(0);
    fireEvent.click(el('endless'));
    expect((el('typed') as HTMLInputElement).value).toBe('1880');
  } finally {
    hidden.mockRestore();
    vi.useRealTimers();
  }
});

it.each([
  ['en', 'fly past Jupiter'],
  ['es', 'junto a Júpiter'],
] as const)(
  'asks for the Pioneer encounter rather than its launch in %s',
  async (locale, question) => {
    const { services } = createTestServices({ locale, launchParams: { deal: '294' } });
    render(<Game services={services} />);
    fireEvent.click(await screen.findByTestId('yg-topic-science'));
    fireEvent.click(screen.getByTestId('yg-endless'));
    expect(screen.getByTestId('yg-subject').textContent).toContain('Pioneer 10');
    expect(screen.getByTestId('yg-question').textContent).toContain(question);
    expect(screen.queryByTestId('yg-flyby')).toBeNull();
    fireEvent.click(screen.getByTestId('yg-lock'));
    expect(screen.getByTestId('yg-answer').textContent).toContain('1973');
    expect(screen.getByTestId('yg-flyby').textContent).toMatch(/1972.*1973/);
    expect(screen.getByTestId('yg-flyby').querySelector('a')?.href).toBe(
      'https://science.nasa.gov/mission/pioneer-10/',
    );
  },
);

it.each([
  ['en', 'French Guiana'],
  ['es', 'Guayana Francesa'],
] as const)('shows a Webb clue and saves the source for the reveal in %s', async (locale, clue) => {
  const { services } = createTestServices({ locale, launchParams: { deal: '786' } });
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('yg-topic-science'));
  fireEvent.click(screen.getByTestId('yg-endless'));
  expect(screen.getByText(new RegExp(clue))).toBeTruthy();
  expect(screen.queryByTestId('yg-launch-source')).toBeNull();
  fireEvent.click(screen.getByTestId('yg-lock'));
  expect(screen.getByTestId('yg-answer').textContent).toContain('2021');
  expect(screen.getByTestId('yg-launch-source').getAttribute('href')).toBe(
    'https://science.nasa.gov/mission/webb/',
  );
});

it.each([
  ['en', '1 BC', 'AD 1'],
  ['es', '1 a. C.', '1 d. C.'],
] as const)(
  'adjusts a typed date across the missing year zero and moves focus in %s',
  async (locale, bc, ad) => {
    const { services } = createTestServices({ locale });
    render(<Game services={services} />);
    const el = (key: string) => screen.getByTestId('yg-' + key);
    fireEvent.click(await screen.findByTestId('yg-endless'));
    const type = (value: string) => fireEvent.change(el('typed'), { target: { value } });
    type(bc);
    fireEvent.click(el('nudge-1'));
    expect(el('slider').getAttribute('aria-valuenow')).toBe('1');
    expect(el('slider').getAttribute('aria-valuetext')).toBe(ad);
    expect((el('typed') as HTMLInputElement).value).toBe('');
    type('0');
    fireEvent.click(el('nudge-10'));
    expect(el('typed').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(el('typed'));
    expect((el('typed') as HTMLInputElement).value).toBe('0');
    type('44 BC');
    fireEvent.click(el('nudge--1'));
    expect(el('slider').getAttribute('aria-valuenow')).toBe('-45');
    fireEvent.click(el('lock'));
    expect(document.activeElement).toBe(el('answer'));
    fireEvent.click(el('next'));
    expect(document.activeElement).toBe(el('subject'));
    fireEvent.click(el('end'));
    expect(document.activeElement).toBe(el('final'));
  },
);
