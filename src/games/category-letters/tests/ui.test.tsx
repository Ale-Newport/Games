// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { BANK, DEFAULT_SETTINGS, candidates, currentRound, newGame } from '../engine';
import { Game } from '../Game';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const settle = async (ms: number) => {
  for (let t = 0; t < ms; t += 100)
    await act(async () => {
      vi.advanceTimersByTime(100);
    });
};

describe('Category Letters UI', () => {
  it('rolls, fills a list, reviews with a vote and finishes a one-round game', async () => {
    vi.useFakeTimers();
    const { services, calls } = createTestServices({ launchParams: { deal: '31' } });
    render(<Game services={services} />);
    await settle(100);
    fireEvent.click(screen.getByTestId('cl-lang-en'));
    fireEvent.click(screen.getByTestId('cl-size-6'));
    fireEvent.click(screen.getByTestId('cl-rounds-1'));
    fireEvent.click(screen.getByTestId('cl-bots-2'));
    fireEvent.click(screen.getByTestId('cl-start'));
    await settle(2500);
    const s = newGame({ ...DEFAULT_SETTINGS, size: 6, rounds: 1, bots: 2 }, 31, ['x']);
    const round = currentRound(s);
    expect(screen.getByTestId('cl-letter').textContent).toBe(round.letter);
    round.categories.forEach((id, i) => {
      const c = candidates(
        BANK.find((x) => x.id === id)!,
        'en',
        round.letter,
      );
      const value = i === 5 ? `${round.letter}wozzle` : (c.at(-1)?.name ?? '');
      fireEvent.change(screen.getByTestId(`cl-input-${i}`), { target: { value } });
    });
    fireEvent.click(screen.getByTestId('cl-done-btn'));
    expect(screen.getByTestId('cl-review')).toBeTruthy();
    expect(screen.getByTestId('cl-answer-0-5').getAttribute('data-verdict')).toBe('accepted');
    expect(screen.queryByTestId('cl-vote-0-5')).toBeNull(); // only other humans may vote
    fireEvent.click(screen.getByTestId('cl-next-round'));
    expect(screen.getByTestId('cl-done')).toBeTruthy();
    expect(calls.results).toHaveLength(1);
    expect(calls.results[0]!.mode).toBe('bots:normal');
  });

  it('hands the device over between two humans and ends the list on the timer', async () => {
    vi.useFakeTimers();
    const { services } = createTestServices({ launchParams: { deal: '8' } });
    render(<Game services={services} />);
    await settle(100);
    fireEvent.click(screen.getByTestId('cl-humans-2'));
    fireEvent.click(screen.getByTestId('cl-bots-0'));
    fireEvent.click(screen.getByTestId('cl-seconds-60'));
    fireEvent.click(screen.getByTestId('cl-rounds-1'));
    fireEvent.click(screen.getByTestId('cl-start'));
    await settle(2500);
    expect(screen.getByTestId('cl-pass')).toBeTruthy();
    fireEvent.click(screen.getByTestId('cl-ready'));
    fireEvent.change(screen.getByTestId('cl-input-0'), { target: { value: 'Qwopple' } });
    await settle(61_000);
    expect(screen.getByTestId('cl-pass')).toBeTruthy();
    fireEvent.click(screen.getByTestId('cl-ready'));
    fireEvent.click(screen.getByTestId('cl-done-btn'));
    expect(screen.getByTestId('cl-review')).toBeTruthy();
  });

  it('lets the AI fill its list in watch mode', async () => {
    vi.useFakeTimers();
    const { services } = createTestServices({ launchParams: { mode: 'watch', deal: '4' } });
    render(<Game services={services} />);
    await settle(2600 + 13 * 700);
    expect(screen.getByTestId('cl-review')).toBeTruthy();
  });
});

it('preserves local progress when watching or joining a shared table', async () => {
  vi.useFakeTimers();
  const { services, calls } = createTestServices({
    launchParams: { table: 'v1-42-es-6-60-1-1-0-normal-0-0' },
  });
  render(<Game services={services} />);
  await settle(100);
  fireEvent.click(screen.getByTestId('cl-start'));
  await settle(1000);
  fireEvent.change(screen.getByTestId('cl-input-0'), { target: { value: 'My draft' } });
  fireEvent.click(screen.getByTestId('cl-menu-btn'));
  expect(screen.getByTestId('cl-resume')).toBeTruthy();
  const saves = calls.saves.length;
  fireEvent.click(screen.getByTestId('cl-watch'));
  await settle(1000);
  fireEvent.click(screen.getByTestId('cl-menu-btn'));
  fireEvent.click(screen.getByTestId('cl-invite'));
  await settle(1000);
  expect(screen.getAllByRole('textbox')).toHaveLength(6);
  fireEvent.click(screen.getByTestId('cl-done-btn'));
  fireEvent.click(screen.getByTestId('cl-next-round'));
  expect(calls.results).toHaveLength(0);
  expect(calls.saves).toHaveLength(saves);
  fireEvent.click(screen.getByTestId('cl-menu-btn'));
  fireEvent.click(screen.getByTestId('cl-resume'));
  expect((screen.getByTestId('cl-input-0') as HTMLInputElement).value).toBe('My draft');
});

it('uses the expanded pack for ordinary new tables', async () => {
  vi.useFakeTimers();
  const { services, getSaved } = createTestServices();
  render(<Game services={services} />);
  await settle(100);
  fireEvent.click(screen.getByTestId('cl-start'));
  await settle(1000);
  expect(getSaved()).toMatchObject({ state: { dealVersion: 5, settings: { allLetters: false } } });
});

it('freezes an invited Spanish list across a hidden minute without writing to the profile', async () => {
  vi.useFakeTimers();
  const hidden = vi.spyOn(document, 'hidden', 'get');
  try {
    const { services, calls } = createTestServices({
      locale: 'es',
      launchParams: { table: 'v2-1-es-6-60-1-1-0-normal-0-0' },
    });
    render(<Game services={services} />);
    await settle(100);
    fireEvent.click(screen.getByTestId('cl-invite'));
    await settle(10600);
    fireEvent.change(screen.getByTestId('cl-input-3'), { target: { value: 'berbiqui' } });
    const toggle = (value: boolean) => {
      hidden.mockReturnValue(value);
      fireEvent(document, new Event('visibilitychange'));
    };
    toggle(true);
    await act(async () => {
      vi.advanceTimersByTime(70000);
    });
    toggle(false);
    expect(screen.getByTestId('cl-clock').textContent).toBe('0:50');
    expect(screen.getByTestId('cl-input-3')).toHaveProperty('value', 'berbiqui');
    await act(async () => {
      vi.advanceTimersByTime(50200);
    });
    expect(screen.getByTestId('cl-answer-0-3').getAttribute('data-verdict')).toBe('known');
    expect(calls.saves).toHaveLength(0);
  } finally {
    hidden.mockRestore();
  }
});

it('shields a resumed party draft, restores its clock and preserves review votes at the menu', async () => {
  vi.useFakeTimers();
  const first = createTestServices({ launchParams: { deal: '12' } });
  const view = render(<Game services={first.services} />);
  await settle(100);
  const click = (id: string) => fireEvent.click(screen.getByTestId('cl-' + id));
  click('humans-2');
  click('bots-0');
  click('seconds-60');
  click('start');
  await settle(1000);
  click('ready');
  await settle(12000);
  const draft = screen.getByTestId('cl-letter').textContent + 'wozzle';
  fireEvent.change(screen.getByTestId('cl-input-0'), { target: { value: draft } });
  fireEvent(window, new Event('pagehide'));
  view.unmount();
  const again = createTestServices({}, first.getSaved());
  render(<Game services={again.services} />);
  await settle(100);
  click('resume');
  expect(screen.getByTestId('cl-pass')).toBeTruthy();
  expect(screen.queryByDisplayValue(draft)).toBeNull();
  await settle(5000);
  click('ready');
  expect(screen.getByTestId('cl-clock').textContent).toBe('0:48');
  expect(screen.getByTestId('cl-input-0')).toHaveProperty('value', draft);
  click('done-btn');
  expect(screen.queryByDisplayValue(draft)).toBeNull();
  click('ready');
  expect(screen.getByTestId('cl-input-0')).toHaveProperty('value', '');
  expect(screen.getByTestId('cl-clock').textContent).toBe('1:00');
  click('done-btn');
  click('vote-0-0');
  const verdict = screen.getByTestId('cl-answer-0-0').getAttribute('data-verdict');
  click('menu-btn');
  click('resume');
  expect(screen.getByTestId('cl-answer-0-0').getAttribute('data-verdict')).toBe(verdict);
});

it('protects the original draft through cancellation, practice, a rematch and explicit replacement', async () => {
  vi.useFakeTimers();
  const proto = HTMLDialogElement.prototype;
  const orig = Object.getOwnPropertyDescriptor(proto, 'showModal');
  Object.defineProperty(proto, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.open = true;
      this.close = () => {
        this.open = false;
      };
    },
  });
  try {
    const { services, calls, getSaved } = createTestServices();
    render(<Game services={services} />);
    await settle(100);
    const click = (id: string) => fireEvent.click(screen.getByTestId('cl-' + id));
    click('start');
    await settle(1000);
    fireEvent.change(screen.getByTestId('cl-input-0'), { target: { value: 'My secret draft' } });
    click('menu-btn');
    const before = getSaved();
    click('humans-2');
    click('bots-0');
    click('rounds-1');
    click('start');
    expect(screen.getByRole('dialog').textContent).not.toContain('secret draft');
    click('cancel');
    expect(getSaved()).toEqual(before);
    click('start');
    click('practice');
    await settle(1000);
    for (let i = 0; i < 2; i++) {
      click('ready');
      expect(screen.getByTestId('cl-input-0')).toHaveProperty('value', '');
      click('done-btn');
    }
    click('next-round');
    click('again');
    await settle(1000);
    click('ready');
    click('menu-btn');
    expect(getSaved()).toEqual(before);
    expect(calls.results).toHaveLength(0);
    expect(calls.achievements).toHaveLength(0);
    click('start');
    click('replace');
    expect(getSaved()).toMatchObject({ state: { settings: { humans: 2, rounds: 1 } }, draft: [] });
  } finally {
    if (orig) Object.defineProperty(proto, 'showModal', orig);
    else Reflect.deleteProperty(proto, 'showModal');
  }
});

it('uses the full alphabet pack only for new whole alphabet games', async () => {
  vi.useFakeTimers();
  const { services, getSaved } = createTestServices();
  render(<Game services={services} />);
  await settle(100);
  fireEvent.click(screen.getByTestId('cl-all-letters'));
  fireEvent.click(screen.getByTestId('cl-start'));
  await settle(1000);
  expect(getSaved()).toMatchObject({ state: { dealVersion: 5, settings: { allLetters: true } } });
});

it('keeps reference answers off the timed screen and shows examples on a blank Ñ review', async () => {
  vi.useFakeTimers();
  const { services } = createTestServices({
    locale: 'es',
    launchParams: { table: 'v3-31-es-12-120-1-1-0-normal-0-1' },
  });
  render(<Game services={services} />);
  await settle(100);
  fireEvent.click(screen.getByTestId('cl-invite'));
  await settle(1000);
  expect(screen.queryByText('ñandutí')).toBeNull();
  fireEvent.click(screen.getByTestId('cl-done-btn'));
  expect(screen.getAllByTestId(/^cl-examples-/)).toHaveLength(12);
  expect(screen.getByTestId('cl-examples-0').textContent).toContain('ñandutí');
  fireEvent.click(screen.getByTestId('cl-next-round'));
  expect(screen.getByTestId('cl-done').textContent).not.toContain('ñandutí');
});
