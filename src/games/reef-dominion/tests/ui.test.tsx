// @vitest-environment jsdom
import { act as rtlAct, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Rng } from '../../../core/game-engine/random';
import { decide } from '../ai';
import { encode } from '../ai-adapter';
import { currentPlayer, newReef, type Action, type Reef } from '../engine';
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
  (s.getSaved() as { state: Reef | null } | undefined)?.state ?? null;

/** Makes a move the way a player would: select its reef on the map, then its button. */
function perform(a: Action) {
  const r = 'from' in a ? a.from : 'r' in a && a.t !== 'overwork' && a.r >= 0 ? a.r : null;
  if (r !== null) {
    const el = screen.getByTestId(`rd-reef-${r}`);
    if (el.getAttribute('data-selected') !== 'true') fireEvent.click(el);
  }
  click(`rd-act-${encode(a)}`);
}

describe('Reef Dominion UI', () => {
  it('plays two rounds as the Shoal against captains through the table', async () => {
    vi.useFakeTimers();
    const svc = createTestServices({ launchParams: { deal: '4' } });
    render(<Game services={svc.services} />);
    await settle(0);
    click('rd-count-3');
    click('rd-faction-shoal');
    click('rd-level-captain');
    click('rd-start');
    await settle(10);
    const rng = new Rng(3);
    const kinds = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      const g = savedState(svc)!;
      if (g.round > 2 || g.phase === 'over') break;
      if (currentPlayer(g) === 0) {
        const a = decide(g, 'captain', rng);
        perform(a);
        kinds.add(a.t);
        expect(savedState(svc)).not.toEqual(g);
      }
      await settle(450);
    }
    const g = savedState(svc)!;
    expect(g.round).toBeGreaterThan(2);
    expect(kinds.size).toBeGreaterThan(1);
    expect(screen.getByTestId('rd-round').textContent).toMatch(/Round 3 of 20/);
    expect(screen.getByTestId('rd-log').textContent).toMatch(/The Shoal \(you\)|The Tide Court/);
  }, 120_000);

  it('everyone here: hidden hands, the Court decree, Alliance phases, viewing a reef; resume', async () => {
    vi.useFakeTimers();
    const g = newReef(3, 4);
    const first = createTestServices(
      {},
      { state: g, level: 'humans', you: 0, record: { played: 0, won: 0, best: 0 } },
    );
    const view = render(<Game services={first.services} />);
    await settle(0);
    click('rd-resume');
    await settle(10);
    expect(screen.getByTestId('rd-prompt').textContent).toMatch(/Pass the device to The Shoal/);
    expect(screen.queryByTestId('rd-hand')).toBeNull();
    click('rd-show');
    expect(screen.getByTestId('rd-hand').children).toHaveLength(3);
    click('rd-reef-5');
    expect(screen.getByTestId('rd-reef-info').textContent).toMatch(/Middlewater/);
    click(`rd-act-${encode({ t: 'next' })}`);
    expect(savedState(first)!.phase).toBe('decree');
    click('rd-show');
    const card = savedState(first)!.sides[1]!.hand[0]!;
    click(`rd-act-${encode({ t: 'decree', card, col: 'move' })}`);
    expect(savedState(first)!.sides[1]!.decree.move).toEqual([-1, card]);
    click('rd-hint');
    expect(screen.getByTestId('rd-hint-text').textContent).toMatch(/Hint:/);
    view.unmount();
    const again = createTestServices({}, first.getSaved());
    render(<Game services={again.services} />);
    await settle(0);
    click('rd-resume');
    await settle(10);
    expect(screen.getByTestId('rd-log').textContent).toMatch(/added a/);
  });
});
