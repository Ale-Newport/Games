// @vitest-environment jsdom
import { act as rtlAct, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Rng } from '../../../core/game-engine/random';
import { decide } from '../ai';
import { currentPlayer, newDraft, type Draft } from '../engine';
import { Game } from '../Game';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const settle = async (ms: number) => {
  await rtlAct(async () => {
    vi.advanceTimersByTime(ms);
  });
};
const click = (id: string) => fireEvent.click(screen.getByTestId(id));
const savedState = (s: ReturnType<typeof createTestServices>) =>
  (s.getSaved() as { state: Draft | null } | undefined)?.state ?? null;

describe('Wonder Draft UI', () => {
  it('plays the first age against apprentices through the table', async () => {
    vi.useFakeTimers();
    const svc = createTestServices({ launchParams: { deal: '4' } });
    render(<Game services={svc.services} />);
    await settle(0);
    click('wd-count-3');
    click('wd-level-apprentice');
    click('wd-start');
    await settle(10);
    const rng = new Rng(3);
    const modes = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const g = savedState(svc)!;
      if (g.age > 1) break;
      if (currentPlayer(g) === 0) {
        const a = decide(g, 'apprentice', rng);
        click(`wd-${a.mode}-${a.hand}`);
        modes.add(a.mode);
        expect(savedState(svc)!.pending[0]).toEqual(a);
      }
      await settle(400);
    }
    const g = savedState(svc)!;
    expect(g.age).toBe(2);
    expect(modes.has('build')).toBe(true);
    expect(g.cities[0]!.cards.length + g.cities[0]!.stages).toBeGreaterThan(0);
    expect(screen.getByTestId('wd-round').textContent).toMatch(
      /Age 2 · pick 1 of 6 · hands pass right/,
    );
    expect(screen.getByTestId('wd-log').textContent).toMatch(/End of age 1/);
  }, 60_000);

  it('everyone here: hands stay hidden until shown; a city can be viewed; resume', async () => {
    vi.useFakeTimers();
    const g = newDraft(3, 4);
    const first = createTestServices(
      {},
      { state: g, level: 'humans', record: { played: 0, won: 0, best: 0 } },
    );
    const view = render(<Game services={first.services} />);
    await settle(0);
    click('wd-resume');
    await settle(10);
    expect(screen.getByTestId('wd-prompt').textContent).toMatch(/Pass the device to City 1/);
    expect(screen.queryByTestId('wd-hand')).toBeNull();
    click('wd-show');
    expect(screen.getByTestId('wd-hand').children).toHaveLength(7);
    click('wd-sell-0');
    expect(savedState(first)!.pending[0]).toEqual({ mode: 'sell', hand: 0 });
    expect(screen.getByTestId('wd-prompt').textContent).toMatch(/Pass the device to City 2/);
    expect(screen.queryByTestId('wd-hand')).toBeNull();
    click('wd-show');
    click('wd-hint');
    expect(screen.getByTestId('wd-hint-text').textContent).toMatch(/Hint:/);
    click('wd-sell-1');
    click('wd-show');
    click('wd-sell-2');
    expect(savedState(first)!.pick).toBe(2);
    expect(screen.getByTestId('wd-last').textContent).toMatch(/City 3 sold a card for 3 coins/);
    click('wd-view-2');
    expect(screen.getByTestId('wd-city').textContent).toMatch(/Built by City 3/);
    view.unmount();
    const again = createTestServices({}, first.getSaved());
    render(<Game services={again.services} />);
    await settle(0);
    click('wd-resume');
    await settle(10);
    expect(screen.getByTestId('wd-round').textContent).toMatch(/pick 2 of 6/);
  });
});
