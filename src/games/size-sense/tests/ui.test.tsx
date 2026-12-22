// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { DatedGame } from '../../shared/daily/Archive';
import { Game } from '../Game';

afterEach(cleanup);

describe('Size Sense UI', () => {
  it('plays the daily challenge with keyboard and slider, records it, shows it in the menu', async () => {
    const { services, calls } = createTestServices();
    render(<Game services={services} />);
    fireEvent.click(await screen.findByTestId('ss-daily', {}, { timeout: 10_000 }));
    for (let round = 1; round <= 5; round++) {
      expect(screen.getByTestId('ss-round').textContent).toBe(`Object ${round} / 5`);
      const before = Number(screen.getByTestId('ss-guess-m').textContent);
      if (round % 2) {
        const stage = screen.getByTestId('ss-stage');
        fireEvent.keyDown(stage, { key: 'ArrowUp', shiftKey: true });
        fireEvent.keyDown(stage, { key: 'ArrowUp' });
        expect(Number(screen.getByTestId('ss-guess-m').textContent)).toBeCloseTo(
          before * 1.1 * 1.02,
          6,
        );
        fireEvent.keyDown(stage, { key: 'Enter' });
      } else {
        fireEvent.change(screen.getByTestId('ss-slider'), { target: { value: '300' } });
        expect(Number(screen.getByTestId('ss-guess-m').textContent)).toBeLessThan(before);
        fireEvent.click(screen.getByTestId('ss-lock'));
      }
      const score = Number(screen.getByTestId('ss-score').textContent);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
      expect(screen.getByTestId('ss-ratio').textContent).toMatch(/×|Spot on|Less than 0.5%/);
      fireEvent.click(screen.getByTestId('ss-next'));
    }
    const final = screen.getByTestId('ss-final').textContent!;
    expect(final).toMatch(/^\d+ \/ 500$/);
    expect(calls.results).toEqual([
      expect.objectContaining({
        outcome: 'complete',
        mode: 'daily',
        score: Number(final.split(' ')[0]),
      }),
    ]);
    expect(calls.achievements).toContain('first-size');
    fireEvent.click(screen.getByTestId('ss-menu-btn'));
    expect(screen.getByTestId('ss-daily-done').textContent).toBe(
      `Today: ${final.split(' ')[0]} / 500`,
    );
  });

  it('switches to imperial units and resumes an endless run after a reload', async () => {
    const first = createTestServices({ launchParams: { deal: '7' } });
    const view = render(<Game services={first.services} />);
    fireEvent.click(await screen.findByTestId('ss-units-imperial', {}, { timeout: 10_000 }));
    fireEvent.click(screen.getByTestId('ss-topic-space'));
    fireEvent.click(screen.getByTestId('ss-endless'));
    fireEvent.click(screen.getByTestId('ss-lock'));
    expect(screen.getByTestId('ss-reveal').textContent).toMatch(/\d (mi|ft|in)/);
    fireEvent.click(screen.getByTestId('ss-next'));
    const name = screen.getByTestId('ss-name').textContent;
    view.unmount();
    const again = createTestServices({}, first.getSaved());
    render(<Game services={again.services} />);
    fireEvent.click(await screen.findByTestId('ss-resume', {}, { timeout: 10_000 }));
    expect(screen.getByTestId('ss-name').textContent).toBe(name);
    expect(screen.getByTestId('ss-round').textContent).toBe('Object 2');
    fireEvent.click(screen.getByTestId('ss-end'));
    await waitFor(() => expect(screen.getByTestId('ss-results')).toBeTruthy());
    expect(again.calls.results[0]).toMatchObject({ mode: 'endless:normal' });
  });
});

it('stores exact metres across unit changes and independent endless runs', async () => {
  const first = createTestServices();
  const el = (id: string) => screen.getByTestId('ss-' + id);
  const click = (id: string) => fireEvent.click(el(id));
  const view = render(<Game services={first.services} />);
  await screen.findByTestId('ss-daily');
  click('daily');
  fireEvent.keyDown(el('stage'), { key: 'ArrowUp', shiftKey: true });
  const metres = el('guess-m').textContent;
  click('pause');
  click('units-imperial');
  click('endless');
  click('lock');
  const ratio = el('ratio').textContent;
  click('pause');
  click('diff-hard');
  click('endless');
  fireEvent.change(el('slider'), { target: { value: '723' } });
  view.unmount();
  const second = createTestServices({}, first.getSaved());
  render(<Game services={second.services} />);
  await screen.findByTestId('ss-resume');
  click('endless');
  expect((el('slider') as HTMLInputElement).value).toBe('723');
  click('end');
  click('daily');
  expect(el('guess-m').textContent).toBe(metres);
  for (let i = 0; i < 5; i++) {
    click('lock');
    click('next');
  }
  click('menu-btn');
  click('resume');
  expect(el('ratio').textContent).toBe(ratio);
  click('end');
  expect(second.calls.results.map((r) => r.mode)).toEqual(['daily', 'endless:normal']);
  expect(second.getSaved()).toMatchObject({ session: null, record: { rounds: 6 } });
});

it('restores the maximum slider position even for a fractional reference size', async () => {
  const { services } = createTestServices({ launchParams: { deal: '30' } });
  const view = render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('ss-endless'));
  fireEvent.change(screen.getByTestId('ss-slider'), { target: { value: '1000' } });
  fireEvent.click(screen.getByTestId('ss-pause'));
  view.unmount();
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('ss-resume'));
  expect((screen.getByTestId('ss-slider') as HTMLInputElement).value).toBe('1000');
});

it('announces the reference and the current estimate with units on both controls', async () => {
  const { services } = createTestServices({ locale: 'es', launchParams: { deal: '30' } });
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('ss-endless'));
  const stage = screen.getByTestId('ss-stage');
  const slider = screen.getByTestId('ss-slider');
  expect(stage.getAttribute('role')).toBe('slider');
  expect(stage.getAttribute('aria-label')).toContain('X-2');
  expect(stage.getAttribute('aria-valuetext')).toBe('11,5 m');
  for (const [key, value] of [
    ['End', '1000'],
    ['Home', '0'],
    ['PageUp', '100'],
    ['PageDown', '0'],
  ]) {
    fireEvent.keyDown(stage, { key });
    expect((slider as HTMLInputElement).value).toBe(value);
    expect(slider.getAttribute('aria-valuetext')).toBe(stage.getAttribute('aria-valuetext'));
  }
  fireEvent.keyDown(stage, { key: 'Enter' });
  const result = screen.getByTestId('ss-stage');
  expect(result.getAttribute('role')).toBe('img');
  expect(result.getAttribute('aria-valuenow')).toBeNull();
});

it.each([
  ['2026-02-08', 'Louvre', '204 cm'],
  ['2026-01-05', 'nivel del mar', '67 m'],
  ['2026-03-22', 'cruz', '136,57 m'],
])(
  'explains the height basis without revealing the measurement early on %s',
  async (date, hint, answer) => {
    const { services } = createTestServices({
      locale: 'es',
      launchParams: { challengeDate: date, pack: '1' },
    });
    render(<DatedGame id="size-sense" Game={Game} services={services} />);
    fireEvent.click(await screen.findByTestId('ss-daily'));
    expect(screen.getAllByTestId('ss-scope').some((el) => el.textContent?.includes(hint))).toBe(
      true,
    );
    expect(screen.queryByTestId('ss-source-note')).toBeNull();
    fireEvent.click(screen.getByTestId('ss-lock'));
    expect(
      screen.getAllByTestId('ss-source-note').some((el) => el.textContent?.includes(answer)),
    ).toBe(true);
  },
);

it.each([
  ['563', 'en', 'obelisk', '67.49 m', 'nps.gov'],
  ['563', 'es', 'obelisco', '67,49 m', 'nps.gov'],
  ['797', 'en', 'star', '172.92 m', 'sanjacinto-museum.org'],
  ['797', 'es', 'estrella', '172,92 m', 'sanjacinto-museum.org'],
] as const)(
  'clarifies the endpoints of structure deal %s in %s only giving numbers after lock',
  async (deal, locale, hint, answer, source) => {
    const { services } = createTestServices({ locale, launchParams: { deal } });
    render(<Game services={services} />);
    fireEvent.click(await screen.findByTestId('ss-diff-hard'));
    fireEvent.click(screen.getByTestId('ss-topic-structures'));
    fireEvent.click(screen.getByTestId('ss-endless'));
    const scope = screen.getAllByTestId('ss-scope').find((x) => x.textContent?.includes(hint));
    expect(scope).toBeTruthy();
    expect(scope?.textContent).not.toMatch(/\d/);
    expect(screen.queryByTestId('ss-source-note')).toBeNull();
    fireEvent.click(screen.getByTestId('ss-lock'));
    const note = screen
      .getAllByTestId('ss-source-note')
      .find((el) => el.textContent?.includes(answer));
    expect(note?.querySelector('a')?.href).toContain(source);
  },
);
