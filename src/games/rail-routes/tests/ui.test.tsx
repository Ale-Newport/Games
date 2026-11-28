// @vitest-environment jsdom
import { act as rtlAct, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Rng } from '../../../core/game-engine/random';
import { decide } from '../ai';
import { currentPlayer, DECK_SLOT, newRail, type Action, type Rail } from '../engine';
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
  (s.getSaved() as { state: Rail | null } | undefined)?.state ?? null;

/** Makes a move the way a player would: checkboxes, the market, the map. */
function perform(a: Action) {
  switch (a.t) {
    case 'keep':
      for (let i = 0; i < 3; i++) if (a.mask & (1 << i)) click(`rr-offer-${i}`);
      return click('rr-keep');
    case 'draw':
      return click(a.slot === DECK_SLOT ? 'rr-deck' : `rr-market-${a.slot}`);
    case 'tickets':
      return click('rr-tickets');
    case 'claim':
      click(`rr-route-${a.route}`);
      return click(`rr-claim-${a.colour}`);
  }
}

describe('Rail Routes UI', () => {
  it('plays twelve turns against planners through the table', async () => {
    vi.useFakeTimers();
    const svc = createTestServices({ launchParams: { deal: '4' } });
    render(<Game services={svc.services} />);
    await settle(0);
    click('rr-count-2');
    click('rr-level-planner');
    click('rr-start');
    await settle(10);
    const rng = new Rng(3);
    const kinds = new Set<string>();
    let turns = 0;
    for (let i = 0; i < 3000 && turns < 12; i++) {
      const g = savedState(svc)!;
      if (g.phase === 'over') break;
      if (currentPlayer(g) === 0) {
        const a = decide(g, 'planner', rng);
        perform(a);
        kinds.add(a.t);
        const next = savedState(svc)!;
        expect(next).not.toEqual(g);
        if (next.turn !== 0) turns++;
      }
      await settle(600);
    }
    expect(turns).toBe(12);
    expect([...kinds]).toEqual(expect.arrayContaining(['keep', 'draw', 'claim']));
    expect(savedState(svc)!.ps[0]!.routes.length).toBeGreaterThan(0);
    expect(screen.getByTestId('rr-log').textContent).toMatch(/Player 1 \(you\) claimed/);
  }, 120_000);

  it('everyone here: hidden hands, tickets by checkbox, drawing, a route from the map; resume', async () => {
    vi.useFakeTimers();
    const g = newRail(2, 4);
    const first = createTestServices(
      {},
      { state: g, level: 'humans', record: { played: 0, won: 0, best: 0 } },
    );
    const view = render(<Game services={first.services} />);
    await settle(0);
    click('rr-resume');
    await settle(10);
    expect(screen.getByTestId('rr-prompt').textContent).toMatch(/Pass the device to Player 1/);
    expect(screen.queryByTestId('rr-hand')).toBeNull();
    click('rr-show');
    expect(screen.getByTestId('rr-keep')).toHaveProperty('disabled', true);
    click('rr-offer-0');
    click('rr-offer-2');
    click('rr-keep');
    expect(savedState(first)!.ps[0]!.tickets).toEqual([g.ps[0]!.offer[0], g.ps[0]!.offer[2]]);
    click('rr-show');
    click('rr-offer-0');
    click('rr-offer-1');
    click('rr-keep');
    click('rr-show');
    click('rr-deck');
    expect(savedState(first)!.phase).toBe('draw2');
    click('rr-deck');
    expect(savedState(first)!.turn).toBe(1);
    expect(screen.getByTestId('rr-prompt').textContent).toMatch(/Pass the device to Player 2/);
    click('rr-show');
    click('rr-route-0');
    expect(screen.getByTestId('rr-route-info').textContent).toMatch(/Frostholm–Pinegate/);
    click('rr-hint');
    expect(screen.getByTestId('rr-hint-text').textContent).toMatch(/Hint:/);
    view.unmount();
    const again = createTestServices({}, first.getSaved());
    render(<Game services={again.services} />);
    await settle(0);
    click('rr-resume');
    await settle(10);
    expect(screen.getByTestId('rr-log').textContent).toMatch(/drew from the deck/);
  });
});
