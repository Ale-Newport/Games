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

describe('Quiz Arcade UI', () => {
  it('accepts typed answers without Enter, then gives up and reveals the rest', async () => {
    vi.useFakeTimers();
    const { services, calls } = createTestServices();
    render(<Game services={services} />);
    await settle(0);
    fireEvent.click(screen.getByTestId('qz-lang-en'));
    fireEvent.click(screen.getByTestId('qz-start-planets'));
    const input = screen.getByTestId('qz-input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Mar' } });
    expect(input.value).toBe('Mar');
    fireEvent.change(input, { target: { value: 'Mars' } });
    expect(input.value).toBe('');
    fireEvent.change(input, { target: { value: 'júpiter' } });
    expect(screen.getByTestId('qz-score').textContent).toBe('2/8');
    fireEvent.click(screen.getByTestId('qz-giveup'));
    expect(screen.getByTestId('qz-result').textContent).toContain('2/8');
    expect(calls.results[0]).toMatchObject({ score: 25, mode: 'planets' });
    fireEvent.click(screen.getAllByTestId('qz-menu-btn')[0]!);
    expect(screen.getByTestId('qz-best-planets').textContent).toContain('25');
  });

  it('plays a click quiz and a pick-all quiz', async () => {
    vi.useFakeTimers();
    const { services } = createTestServices();
    render(<Game services={services} />);
    await settle(0);
    fireEvent.click(screen.getByTestId('qz-lang-en'));
    fireEvent.click(screen.getByTestId('qz-start-pick-primes'));
    for (const n of [4, 6, 8]) {
      const tile = screen.getAllByRole('button').find((b) => b.textContent === String(n))!;
      fireEvent.click(tile);
    }
    expect(screen.getByTestId('qz-result').getAttribute('data-status')).toBe('gave-up');
  });

  it('times out', async () => {
    vi.useFakeTimers();
    const { services } = createTestServices();
    render(<Game services={services} />);
    await settle(0);
    fireEvent.click(screen.getByTestId('qz-start-rainbow'));
    for (let i = 0; i < 50; i++) await settle(1000);
    expect(screen.getByTestId('qz-result').getAttribute('data-status')).toBe('timeout');
  });
});

it('practises only the missing answers untimed without credit or changing a saved run', async () => {
  vi.useFakeTimers();
  const { services, calls } = createTestServices({
    launchParams: { challenge: 'planets', language: 'en', order: '12' },
  });
  render(<Game services={services} />);
  await settle(0);
  fireEvent.click(screen.getByTestId('qz-challenge'));
  const type = (value: string) =>
    fireEvent.change(screen.getByTestId('qz-input'), { target: { value } });
  type('Mars');
  fireEvent.click(screen.getByTestId('qz-giveup'));
  fireEvent.click(screen.getByTestId('qz-practice'));
  await settle(600000);
  expect(screen.getByTestId('qz-score').textContent).toBe('0/7');
  expect(screen.getByTestId('qz-table').textContent).not.toContain('Mars');
  for (const name of ['Mercury', 'Venus', 'Earth', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'])
    type(name);
  expect(screen.getByTestId('qz-result').getAttribute('data-status')).toBe('won');
  expect(calls.results).toHaveLength(0);
  expect(calls.saves).toHaveLength(0);
  expect(calls.achievements).toHaveLength(0);
});

it('allows leaving a direct quiz launch', async () => {
  vi.useFakeTimers();
  const { services } = createTestServices({ launchParams: { quiz: 'planets' } });
  render(<Game services={services} />);
  await settle(0);
  await settle(1);
  fireEvent.click(screen.getByTestId('qz-menu-btn'));
  await settle(100);
  expect(screen.getByTestId('qz-resume')).toBeTruthy();
});

it('keeps distractors but allows unlimited practice mistakes and shrinks repeated retries', async () => {
  vi.useFakeTimers();
  const { services, calls } = createTestServices();
  render(<Game services={services} />);
  await settle(0);
  const tile = (n: number) => screen.getByRole('button', { name: String(n) });
  fireEvent.click(screen.getByTestId('qz-start-pick-primes'));
  fireEvent.click(tile(2));
  fireEvent.click(screen.getByTestId('qz-giveup'));
  fireEvent.click(screen.getByTestId('qz-practice'));
  expect(screen.queryByRole('button', { name: '2' })).toBeNull();
  for (const n of [4, 6, 8, 9, 10]) fireEvent.click(tile(n));
  fireEvent.click(tile(3));
  expect(screen.getByTestId('qz-score').textContent).toMatch(/^1\//);
  fireEvent.click(screen.getByTestId('qz-giveup'));
  fireEvent.click(screen.getByTestId('qz-practice'));
  expect(screen.queryByRole('button', { name: '3' })).toBeNull();
  expect(tile(4)).toBeTruthy();
  expect(calls.results).toHaveLength(1);
});

it('charges partial visible intervals but pauses while the tab is hidden', async () => {
  vi.useFakeTimers();
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  try {
    const { services, calls, getSaved } = createTestServices();
    render(<Game services={services} />);
    await settle(0);
    fireEvent.click(screen.getByTestId('qz-start-rainbow'));
    const elapsed = () => (getSaved() as { attempt: { elapsedMs: number } }).attempt.elapsedMs;
    await settle(625);
    const toggle = (v: boolean) => {
      hidden.mockReturnValue(v);
      fireEvent(document, new Event('visibilitychange'));
    };
    toggle(true);
    expect(elapsed()).toBe(625);
    const saves = calls.saves.length;
    await settle(120000);
    expect(calls.saves).toHaveLength(saves);
    expect(calls.results).toHaveLength(0);
    toggle(false);
    await settle(1375);
    expect(elapsed()).toBe(2000);
    await settle(60000);
    expect(calls.results).toHaveLength(1);
    expect(screen.getByTestId('qz-result').getAttribute('data-status')).toBe('timeout');
  } finally {
    hidden.mockRestore();
  }
});

it('accepts a longer Spanish name before its shorter alias without awarding the modern title', async () => {
  const { services } = createTestServices();
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('qz-start-world-cup'));
  const box = screen.getByTestId('qz-input') as HTMLInputElement;
  fireEvent.change(box, { target: { value: 'Alemania' } });
  expect(screen.getByTestId('qz-confirm')).toBeTruthy();
  fireEvent.change(box, { target: { value: 'Alemania occidental' } });
  expect(screen.getByTestId('qz-score').textContent).toMatch(/^3\//);
  expect(screen.queryByTestId('qz-confirm')).toBeNull();
  fireEvent.change(box, { target: { value: 'Alemania' } });
  expect(screen.getByTestId('qz-score').textContent).toMatch(/^4\//);
});

it('keeps the language-specific ending when a translation is shorter', async () => {
  const { services } = createTestServices();
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('qz-lang-es'));
  fireEvent.click(screen.getByTestId('qz-start-planets'));
  const box = screen.getByTestId('qz-input') as HTMLInputElement;
  fireEvent.change(box, { target: { value: 'Saturn' } });
  expect(box.value).toBe('Saturn');
  fireEvent.change(box, { target: { value: 'Saturno' } });
  expect(box.value).toBe('');
  expect(screen.getByTestId('qz-score').textContent).toBe('1/8');
});

it('resumes an unfinished list per language after finishing another quiz', async () => {
  const first = createTestServices();
  const view = render(<Game services={first.services} />);
  const id = (s: string) => screen.getByTestId('qz-' + s);
  const click = (s: string) => fireEvent.click(id(s));
  const type = (value: string) => fireEvent.change(id('input'), { target: { value } });
  await screen.findByTestId('qz-menu');
  click('lang-en');
  click('start-planets');
  type('Mars');
  type('Jup');
  click('menu-btn');
  click('lang-es');
  click('start-planets');
  expect(id('score').textContent).toBe('0/8');
  type('Saturn');
  view.unmount();
  const again = createTestServices({}, JSON.parse(JSON.stringify(first.getSaved())));
  render(<Game services={again.services} />);
  await screen.findByTestId('qz-menu');
  click('resume');
  expect((id('input') as HTMLInputElement).value).toBe('Saturn');
  click('confirm');
  expect(id('score').textContent).toBe('1/8');
  click('menu-btn');
  click('start-elements');
  click('giveup');
  click('menu-btn');
  click('lang-en');
  click('start-planets');
  expect(id('score').textContent).toBe('1/8');
  expect((id('input') as HTMLInputElement).value).toBe('Jup');
  type('Jupiter');
  expect(id('score').textContent).toBe('2/8');
  expect(again.calls.results).toHaveLength(1);
});
