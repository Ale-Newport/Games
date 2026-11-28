// @vitest-environment jsdom
import { act as rtlAct, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Rng } from '../../../core/game-engine/random';
import { decide } from '../ai';
import { currentPlayer, newGuilds, type Action, type Guilds } from '../engine';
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
  (s.getSaved() as { state: Guilds | null } | undefined)?.state ?? null;

/** Makes a move the way a player would: pick the card, then the space; or the buttons. */
function perform(a: Action) {
  switch (a.t) {
    case 'send':
      click(`ga-card-${a.card}`);
      return click(`ga-send-${a.space}-${a.deploy}`);
    case 'reveal':
      return click('ga-reveal');
    case 'buy':
      return click(`ga-buy-${a.slot}`);
    case 'done':
      return click('ga-done');
  }
}

describe('Guild Ascendancy UI', () => {
  it('plays three rounds against envoys through the table', async () => {
    vi.useFakeTimers();
    const svc = createTestServices({ launchParams: { deal: '4' } });
    render(<Game services={svc.services} />);
    await settle(0);
    click('ga-count-2');
    click('ga-level-envoy');
    click('ga-start');
    await settle(10);
    const rng = new Rng(3);
    const kinds = new Set<string>();
    for (let i = 0; i < 1000; i++) {
      const g = savedState(svc)!;
      if (g.round > 3 || g.phase === 'over') break;
      if (currentPlayer(g) === 0) {
        const a = decide(g, 'envoy', rng);
        perform(a);
        kinds.add(a.t);
        expect(savedState(svc)).not.toEqual(g);
      }
      await settle(600);
    }
    const g = savedState(svc)!;
    expect(g.round).toBeGreaterThan(3);
    expect([...kinds]).toEqual(expect.arrayContaining(['send', 'reveal']));
    expect(screen.getByTestId('ga-round').textContent).toMatch(/Round 4 of 10/);
    expect(screen.getByTestId('ga-log').textContent).toMatch(/House 1 \(you\)|House 2/);
  }, 120_000);

  it('everyone here: hidden hands, sending an agent by card and space, revealing; resume', async () => {
    vi.useFakeTimers();
    const g = newGuilds(2, 4);
    const first = createTestServices(
      {},
      { state: g, level: 'humans', record: { played: 0, won: 0, best: 0 } },
    );
    const view = render(<Game services={first.services} />);
    await settle(0);
    click('ga-resume');
    await settle(10);
    expect(screen.getByTestId('ga-prompt').textContent).toMatch(/Pass the device to House 1/);
    expect(screen.queryByTestId('ga-hand')).toBeNull();
    click('ga-show');
    const card = [0, 1, 2, 3, 4].find(
      (i) => !screen.getByTestId(`ga-card-${i}`).hasAttribute('disabled'),
    )!;
    click(`ga-card-${card}`);
    const target = document.querySelector('[data-testid^="ga-space-"][data-target="true"]')!;
    const s = Number(target.getAttribute('data-testid')!.split('-')[2]);
    click(`ga-send-${s}-0`);
    expect(savedState(first)!.occupied[s]).toBe(0);
    expect(screen.getByTestId('ga-prompt').textContent).toMatch(/Pass the device to House 2/);
    click('ga-show');
    click('ga-reveal');
    expect(savedState(first)!.ps[1]!.revealed).toBe(true);
    click('ga-hint');
    view.unmount();
    const again = createTestServices({}, first.getSaved());
    render(<Game services={again.services} />);
    await settle(0);
    click('ga-resume');
    await settle(10);
    expect(screen.getByTestId('ga-log').textContent).toMatch(/sent an agent/);
  });
});
