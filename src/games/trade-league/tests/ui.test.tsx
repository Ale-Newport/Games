// @vitest-environment jsdom
import { act as rtlAct, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Rng } from '../../../core/game-engine/random';
import { decide } from '../ai';
import { card, currentPlayer, newLeague, type Action, type League } from '../engine';
import { Game } from '../Game';
import { CAPITAL, LAND_ADJ } from '../world';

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
  (s.getSaved() as { state: League | null } | undefined)?.state ?? null;

/** Makes a move the way a player would: the hand, the map, the panels. */
function perform(g: League, a: Action) {
  switch (a.t) {
    case 'play':
      return click(`tl-play-${card(a.card).id}`);
    case 'copy':
      return click(`tl-copy-${card(a.card).id}`);
    case 'move': {
      const at = g.ps[currentPlayer(g)]!.colonists[a.colonist]!.at;
      click(`tl-city-${at}`);
      click(`tl-colonist-${a.colonist}`);
      return click(`tl-city-${a.to}`);
    }
    case 'build':
      return click(`tl-city-${a.city}`);
    case 'buy':
      return click(`tl-buy-${a.slot}`);
    case 'province':
      return click(`tl-province-${a.i}`);
    case 'sell':
      return click(`tl-sell-${a.good}`);
    case 'purchase':
      return click(`tl-purchase-${a.good}`);
    case 'colonist':
      return click(`tl-colonist-${a.kind}-${a.at}`);
    case 'collect':
    case 'cash':
    case 'done':
      return click(`tl-${a.t}`);
  }
}

describe('Trade League UI', () => {
  it('plays ten turns against clerks through the table', async () => {
    vi.useFakeTimers();
    const svc = createTestServices({ launchParams: { deal: '4' } });
    render(<Game services={svc.services} />);
    await settle(0);
    click('tl-count-2');
    click('tl-level-clerk');
    click('tl-start');
    await settle(10);
    const rng = new Rng(3);
    const kinds = new Set<string>();
    for (let i = 0; i < 3000; i++) {
      const g = savedState(svc)!;
      if (g.ps[0]!.turns >= 10 || g.phase === 'over') break;
      if (currentPlayer(g) === 0) {
        const a = decide(g, 'clerk', rng);
        perform(g, a);
        kinds.add(a.t);
        expect(savedState(svc)).not.toEqual(g);
      }
      await settle(500);
    }
    const g = savedState(svc)!;
    expect(g.ps[0]!.turns).toBeGreaterThanOrEqual(10);
    expect([...kinds]).toEqual(expect.arrayContaining(['play']));
    expect(screen.getByTestId('tl-turn').textContent).toMatch(/Turn \d+ · market \d+ left/);
  }, 120_000);

  it('the builder by clicking the map, then resume', async () => {
    vi.useFakeTimers();
    const g = newLeague(2, 4);
    const first = createTestServices(
      {},
      { state: g, level: 'humans', record: { played: 0, won: 0, best: 0 } },
    );
    const view = render(<Game services={first.services} />);
    await settle(0);
    click('tl-resume');
    await settle(10);
    expect(screen.getByTestId('tl-prompt').textContent).toMatch(/House 1: play a card/);
    click('tl-play-s-builder');
    click(`tl-city-${CAPITAL}`);
    expect(screen.getByTestId('tl-colonist-0').getAttribute('aria-pressed')).toBe('true');
    const to = LAND_ADJ[CAPITAL]![0]!;
    expect(screen.getByTestId(`tl-city-${to}`).getAttribute('data-target')).toBe('true');
    click(`tl-city-${to}`);
    expect(savedState(first)!.ps[0]!.colonists[0]!.at).toBe(to);
    click('tl-done');
    expect(screen.getByTestId('tl-prompt').textContent).toMatch(/build houses/);
    const spot = savedState(first)!
      .cityGood.map((_, i) => i)
      .find((i) => screen.getByTestId(`tl-city-${i}`).getAttribute('data-target') === 'true')!;
    click(`tl-city-${spot}`);
    expect(savedState(first)!.ps[0]!.houses).toEqual([spot]);
    click('tl-done');
    expect(savedState(first)!.turn).toBe(1);
    view.unmount();
    const again = createTestServices({}, first.getSaved());
    render(<Game services={again.services} />);
    await settle(0);
    click('tl-resume');
    await settle(10);
    expect(screen.getByTestId('tl-log').textContent).toMatch(/built a house/);
  });
});
