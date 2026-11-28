// @vitest-environment jsdom
import { act as rtlAct, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Rng } from '../../../core/game-engine/random';
import { decide } from '../ai';
import { currentPlayer, newAges, type Action, type Ages } from '../engine';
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
  (s.getSaved() as { state: Ages | null } | undefined)?.state ?? null;

/** Makes a move the way a player would: the row, the buildings, the action buttons. */
function perform(a: Action) {
  switch (a.t) {
    case 'take':
      return click(`an-take-${a.slot}`);
    case 'build':
      return click(`an-build-${a.kind}-${a.level}`);
    case 'upgrade':
      return click(`an-upgrade-${a.kind}-${a.from}-${a.to}`);
    case 'grow':
    case 'stage':
    case 'end':
      return click(`an-${a.t}`);
  }
}

describe('Ages of Nations UI', () => {
  it('plays four rounds against chieftains through the table', async () => {
    vi.useFakeTimers();
    const svc = createTestServices({ launchParams: { deal: '4' } });
    render(<Game services={svc.services} />);
    await settle(0);
    click('an-count-2');
    click('an-level-chieftain');
    click('an-start');
    await settle(10);
    const rng = new Rng(3);
    const kinds = new Set<string>();
    for (let i = 0; i < 3000; i++) {
      const g = savedState(svc)!;
      if (g.round > 4 || g.phase === 'over') break;
      if (currentPlayer(g) === 0) {
        const a = decide(g, 'chieftain', rng);
        perform(a);
        kinds.add(a.t);
        expect(savedState(svc)).not.toEqual(g);
      }
      await settle(450);
    }
    const g = savedState(svc)!;
    expect(g.round).toBeGreaterThan(4);
    expect([...kinds]).toEqual(expect.arrayContaining(['end', 'build']));
    expect(screen.getByTestId('an-round').textContent).toMatch(/Age 1 · round 5 of 15/);
    expect(screen.getByTestId('an-round-1').getAttribute('data-state')).toBe('past');
    expect(screen.getByTestId('an-log').textContent).toMatch(/Nation 1 \(you\)/);
  }, 120_000);

  it('builds, takes a card and ends the turn by clicking; another nation can be viewed; resume', async () => {
    vi.useFakeTimers();
    const g = newAges(2, 4);
    const first = createTestServices(
      {},
      { state: g, level: 'humans', record: { played: 0, won: 0, best: 0 } },
    );
    const view = render(<Game services={first.services} />);
    await settle(0);
    click('an-resume');
    await settle(10);
    expect(screen.getByTestId('an-prompt').textContent).toMatch(/Nation 1: take cards/);
    click('an-build-farm-1');
    expect(savedState(first)!.ns[0]!.workers.farm).toEqual([3, 0, 0]);
    expect(screen.getByTestId('an-build-mine-1')).toHaveProperty('disabled', true);
    const slot = g.row.findIndex(
      (_, s) => !screen.getByTestId(`an-take-${s}`).hasAttribute('disabled'),
    );
    click(`an-take-${slot}`);
    expect(savedState(first)!.row[slot]).toBeNull();
    click('an-view-1');
    expect(screen.getByTestId('an-nation').textContent).toMatch(/Nation 2/);
    expect(screen.queryByTestId('an-build-farm-1')).toBeNull();
    click('an-back');
    click('an-hint');
    expect(screen.getByTestId('an-hint-text').textContent).toMatch(/Hint:/);
    click('an-end');
    expect(savedState(first)!.turn).toBe(1);
    expect(screen.getByTestId('an-prompt').textContent).toMatch(/Nation 2: take cards/);
    view.unmount();
    const again = createTestServices({}, first.getSaved());
    render(<Game services={again.services} />);
    await settle(0);
    click('an-resume');
    await settle(10);
    expect(screen.getByTestId('an-log').textContent).toMatch(/built a farm \(level 1\)/);
  });
});
