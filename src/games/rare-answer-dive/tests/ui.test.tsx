// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { ALL_SHEETS, newRun, sheetById } from '../../shared/survey/engine';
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

describe('Rare Answer Dive UI', () => {
  it('plays a full unlimited dive: preview, misses, typos, timeouts, reveal and review', async () => {
    vi.useFakeTimers();
    const { services, calls } = createTestServices({ launchParams: { deal: '42' } });
    render(<Game services={services} />);
    await settle(0);
    fireEvent.click(screen.getByTestId('sv-lang-en'));
    fireEvent.click(screen.getByTestId('sv-unlimited'));
    const run = newRun({ polarity: 'rare', lang: 'en', kind: 'unlimited', seed: 42 });
    const first = sheetById(run.prompts[0]!);
    expect(screen.getByTestId('sv-question').textContent).toBe(first.q.en);
    expect(screen.getByTestId('sv-input')).toHaveProperty('disabled', true);
    await settle(3100);
    expect(screen.getByTestId('sv-input')).toHaveProperty('disabled', false);
    answer('zzzz qqq');
    expect(screen.getByTestId('sv-feedback').textContent).toMatch(/No echo/);
    const prize = first.entries.find((e) => e.band === 'f')!;
    answer(prize.name.en.slice(0, -1) + prize.name.en.slice(-1).repeat(2)); // typo: doubled last letter
    expect(screen.getByTestId('sv-reveal').textContent).toContain('Abyssal Pearl');
    expect(screen.getByTestId('sv-points').textContent).toBe('+100');
    expect(screen.getByTestId('sv-score').textContent).toBe('1,000 m');
    fireEvent.click(screen.getByTestId('sv-next'));
    // Let the second prompt time out.
    await settle(3100 + 25_200);
    expect(screen.getByTestId('sv-timeout')).toBeTruthy();
    for (let p = 2; p < 7; p++) {
      fireEvent.click(screen.getByTestId('sv-next'));
      await settle(3100);
      const sheet = sheetById(run.prompts[p]!);
      answer(sheet.entries.find((e) => e.band === 'a')!.name.en);
    }
    fireEvent.click(screen.getByTestId('sv-next'));
    expect(screen.getByTestId('sv-end')).toBeTruthy();
    expect(screen.getByTestId('sv-total').textContent).toContain('1,500 m');
    expect(calls.results.at(-1)).toMatchObject({
      outcome: 'complete',
      score: 150,
      mode: 'unlimited',
    });
    expect(calls.achievements).toEqual(expect.arrayContaining(['first-dive', 'pearl']));
    expect(screen.getByTestId('sv-review').querySelectorAll('li')).toHaveLength(7);
  });

  it('runs a two-player party with hidden hand-overs and a winner', async () => {
    vi.useFakeTimers();
    const { services } = createTestServices({ launchParams: { deal: '7' } });
    render(<Game services={services} />);
    await settle(0);
    fireEvent.click(screen.getByTestId('sv-lang-es'));
    fireEvent.change(screen.getByTestId('sv-players'), { target: { value: '2' } });
    fireEvent.click(screen.getByTestId('sv-party'));
    const run = newRun({ polarity: 'rare', lang: 'es', kind: 'party', seed: 7, players: 2 });
    for (let p = 0; p < 7; p++) {
      for (let player = 0; player < 2; player++) {
        expect(screen.getByTestId('sv-pass')).toBeTruthy();
        fireEvent.click(screen.getByTestId('sv-ready'));
        await settle(3100);
        const sheet = sheetById(run.prompts[p]!);
        answer(sheet.entries.find((e) => e.band === (player === 0 ? 'e' : 'a'))!.name.es);
        fireEvent.click(screen.getByTestId('sv-next'));
      }
    }
    expect(screen.getByTestId('sv-winner').textContent).toBeTruthy();
  });

  it('lets the AI play a whole run in watch mode', async () => {
    vi.useFakeTimers();
    const { services, calls } = createTestServices({ launchParams: { mode: 'watch', deal: '3' } });
    render(<Game services={services} />);
    await settle(0);
    for (let i = 0; i < 7 * 110 && !screen.queryByTestId('sv-end'); i++) await settle(100);
    expect(screen.getByTestId('sv-end')).toBeTruthy();
    expect(calls.results).toHaveLength(0);
  });
});

it('finishes and rematches an invitation without displacing a live save', async () => {
  vi.useFakeTimers();
  const setup = createTestServices({ launchParams: { deal: '42' } });
  const view = render(<Game services={setup.services} />);
  await settle(0);
  fireEvent.click(screen.getByTestId('sv-unlimited'));
  const original = screen.getByTestId('sv-question').textContent;
  view.unmount();
  const invited = createTestServices(
    { launchParams: { set: 'v1-en-1-0-1-2-3-4-5-6' } },
    setup.getSaved(),
  );
  render(<Game services={invited.services} />);
  await settle(0);
  fireEvent.click(screen.getByTestId('sv-invite'));
  for (let i = 0; i < 7; i++) {
    await settle(3100);
    answer(ALL_SHEETS[i]!.entries[0]!.name.en);
    fireEvent.click(screen.getByTestId('sv-next'));
  }
  fireEvent.click(screen.getByTestId('sv-again'));
  expect(ALL_SHEETS.slice(0, 7).map((q) => q.q.en)).not.toContain(
    screen.getByTestId('sv-question').textContent,
  );
  fireEvent.click(screen.getByTestId('sv-menu-btn'));
  expect(invited.calls.results).toHaveLength(0);
  expect(invited.calls.saves).toHaveLength(0);
  expect(invited.calls.achievements).toHaveLength(0);
  fireEvent.click(screen.getByTestId('sv-resume'));
  expect(screen.getByTestId('sv-question').textContent).toBe(original);
});

it('resumes today at the next question and keeps the original party roster on reload', async () => {
  vi.useFakeTimers();
  const setup = createTestServices();
  const view = render(<Game services={setup.services} />);
  await settle(0);
  const click = (id: string) => fireEvent.click(screen.getByTestId('sv-' + id));
  click('daily');
  await settle(28500);
  click('next');
  const second = screen.getByTestId('sv-question').textContent;
  click('menu-btn');
  click('daily');
  expect(screen.getByTestId('sv-question').textContent).toBe(second);
  view.unmount();

  const party = createTestServices();
  const table = render(<Game services={party.services} />);
  await settle(0);
  const rename = (name: string) =>
    fireEvent.change(screen.getAllByRole('textbox')[0]!, { target: { value: name } });
  rename('Ada');
  click('party');
  click('menu-btn');
  rename('Luis');
  table.unmount();
  const restored = createTestServices({}, party.getSaved());
  render(<Game services={restored.services} />);
  await settle(0);
  click('resume');
  expect(screen.getByTestId('sv-pass').textContent).toContain('Ada');
  click('menu-btn');
  expect(screen.getAllByRole('textbox')[0]).toHaveProperty('value', 'Luis');
});

it('protects the original run on cancel and practice until replacement is explicit', async () => {
  vi.useFakeTimers();
  const original = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal');
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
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
    const makeSlot = services.saveSlot;
    let fail = false;
    services.saveSlot = (spec) => {
      const slot = makeSlot(spec);
      return {
        ...slot,
        save: async (data) => {
          if (fail) throw new Error('Storage full');
          return slot.save(data);
        },
      };
    };
    render(<Game services={services} />);
    await settle(0);
    const click = (id: string) => fireEvent.click(screen.getByTestId('sv-' + id));
    click('unlimited');
    const before = getSaved();
    click('menu-btn');
    click('party');
    click('cancel');
    expect(getSaved()).toEqual(before);
    click('party');
    click('practice');
    expect(screen.getByTestId('sv-pass')).toBeTruthy();
    click('ready');
    await settle(28500);
    click('menu-btn');
    expect(getSaved()).toEqual(before);
    expect(calls.results).toHaveLength(0);
    click('party');
    fail = true;
    click('replace');
    expect(screen.queryByTestId('sv-pass')).toBeNull();
    await settle(0);
    expect(screen.getByTestId('sv-save-error').textContent).toContain('Could not save');
    expect(getSaved()).toEqual(before);
    fail = false;
    click('replace');
    expect(screen.queryByTestId('sv-pass')).toBeNull();
    await settle(0);
    expect(screen.getByTestId('sv-pass')).toBeTruthy();
    expect(getSaved()).toMatchObject({ run: { kind: 'party', players: 2 } });
  } finally {
    if (original) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', original);
    else Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  }
});

it('freezes the preview and answer budget while hidden, including a partial answer', async () => {
  vi.useFakeTimers();
  const { services } = createTestServices();
  render(<Game services={services} />);
  await settle(0);
  fireEvent.click(screen.getByTestId('sv-unlimited'));
  const hidden = vi.spyOn(document, 'hidden', 'get');
  const hideForAMinute = async () => {
    hidden.mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    await settle(60000);
    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
  };
  try {
    await settle(2000);
    await hideForAMinute();
    expect(screen.getByTestId('sv-input')).toHaveProperty('disabled', true);
    await settle(1100);
    fireEvent.change(screen.getByTestId('sv-input'), { target: { value: 'draft' } });
    await settle(23000);
    await hideForAMinute();
    expect(screen.getByTestId('sv-input')).toHaveProperty('value', 'draft');
    await settle(2000);
    expect(screen.getByTestId('sv-timeout')).toBeTruthy();
  } finally {
    hidden.mockRestore();
  }
});

it('cancels the bot answer when switching to a new run at the same prompt', async () => {
  vi.useFakeTimers();
  const { services } = createTestServices({ launchParams: { deal: '42' } });
  render(<Game services={services} />);
  await settle(0);
  const click = (id: string) => fireEvent.click(screen.getByTestId('sv-' + id));
  click('watch');
  await settle(3100);
  const field = screen.getByTestId('sv-input') as HTMLInputElement;
  let previous = '';
  for (let i = 0; i < 60; i++) {
    await settle(90);
    if (previous && previous === field.value) break;
    previous = field.value;
  }
  expect(previous).not.toBe('');
  click('menu-btn');
  click('unlimited');
  await settle(500);
  expect(screen.queryByTestId('sv-reveal')).toBeNull();
  expect(screen.getByTestId('sv-input')).toHaveProperty('disabled', true);
});

it('resumes a partial preview and safely ignores a mismatched player checkpoint', async () => {
  vi.useFakeTimers();
  const setup = createTestServices({ launchParams: { deal: '42' } });
  const view = render(<Game services={setup.services} />);
  await settle(0);
  fireEvent.click(screen.getByTestId('sv-unlimited'));
  const q = screen.getByTestId('sv-question').textContent;
  await settle(1900);
  fireEvent.click(screen.getByTestId('sv-menu-btn'));
  const saved = setup.getSaved() as { turn: unknown };
  fireEvent.click(screen.getByTestId('sv-resume'));
  await settle(1000);
  expect(screen.getByTestId('sv-input')).toHaveProperty('disabled', true);
  await settle(100);
  expect(screen.getByTestId('sv-input')).toHaveProperty('disabled', false);
  view.unmount();
  const again = createTestServices(
    {},
    {
      ...saved,
      turn: { phase: 'answer', player: 1, prompt: 0, remainingMs: 1000, draft: 'wrong player' },
    },
  );
  render(<Game services={again.services} />);
  await settle(0);
  fireEvent.click(screen.getByTestId('sv-resume'));
  expect(screen.getByTestId('sv-question').textContent).toBe(q);
  expect(screen.getByTestId('sv-input')).toHaveProperty('value', '');
  expect(screen.getByTestId('sv-input')).toHaveProperty('disabled', true);
});
