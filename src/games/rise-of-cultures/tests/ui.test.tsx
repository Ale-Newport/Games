// @vitest-environment jsdom
import { act as rtlAct, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Rng } from '../../../core/game-engine/random';
import { decide } from '../ai';
import { currentPlayer, newRise, type Action, type Rise } from '../engine';
import { Game } from '../Game';
import { ADJ } from '../world';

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
  (s.getSaved() as { state: Rise | null } | undefined)?.state ?? null;

/** Selects a space on the map (clearing another selection first). */
function select(s: number) {
  const cur = document.querySelector('[data-testid^="rc-space-"][data-selected="true"]');
  if (cur && cur.getAttribute('data-testid') !== `rc-space-${s}`) fireEvent.click(cur);
  if (!document.querySelector(`[data-testid="rc-space-${s}"][data-selected="true"]`))
    click(`rc-space-${s}`);
}

/** Makes a move the way a player would: the map, the space panel, the buttons. */
function perform(a: Action) {
  switch (a.t) {
    case 'advance':
      return click(`rc-adv-${a.id}`);
    case 'found':
      select(a.at);
      return click('rc-found');
    case 'collect':
      select(a.at);
      return click(`rc-collect-${a.focus}`);
    case 'build':
      select(a.at);
      return click(`rc-build-${a.b}`);
    case 'wonder':
      select(a.at);
      return click(`rc-wonder-${a.w}`);
    case 'recruit':
      select(a.at);
      return click(`rc-recruit-${a.kind}`);
    case 'celebrate':
      select(a.at);
      return click('rc-celebrate');
    case 'step':
      click(`rc-units-${a.from}`);
      if (screen.queryByTestId(`rc-kind-${a.kind}`)) click(`rc-kind-${a.kind}`);
      return click(`rc-space-${a.to}`);
    case 'move':
    case 'done':
    case 'pass':
      return click(`rc-${a.t}`);
  }
}

describe('Rise of Cultures UI', () => {
  it('plays three rounds against chiefs through the table', async () => {
    vi.useFakeTimers();
    const svc = createTestServices({ launchParams: { deal: '4' } });
    render(<Game services={svc.services} />);
    await settle(0);
    click('rc-count-2');
    click('rc-level-chief');
    click('rc-start');
    await settle(10);
    const rng = new Rng(3);
    const kinds = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      const g = savedState(svc)!;
      if (g.round > 3 || g.phase === 'over') break;
      if (currentPlayer(g) === 0) {
        const a = decide(g, 'chief', rng);
        perform(a);
        kinds.add(a.t);
        expect(savedState(svc)).not.toEqual(g);
      }
      await settle(500);
    }
    const g = savedState(svc)!;
    expect(g.round).toBeGreaterThan(3);
    expect([...kinds]).toEqual(expect.arrayContaining(['collect', 'advance']));
    expect(screen.getByTestId('rc-round').textContent).toMatch(/Round 4 of 10/);
    expect(screen.getByTestId('rc-log').textContent).toMatch(/People 1 \(you\)|People 2/);
  }, 120_000);

  it('moves an army by clicking, collects, learns, ends the turn; resume', async () => {
    vi.useFakeTimers();
    const g = newRise(2, 4);
    const first = createTestServices(
      {},
      { state: g, level: 'humans', record: { played: 0, won: 0, best: 0 } },
    );
    const view = render(<Game services={first.services} />);
    await settle(0);
    click('rc-resume');
    await settle(10);
    expect(screen.getByTestId('rc-prompt').textContent).toMatch(/People 1: take an action/);
    const h = g.ps[0]!.home;
    click(`rc-space-${h}`);
    click('rc-collect-food');
    expect(savedState(first)!.ps[0]!.res.food).toBeGreaterThan(2);
    click('rc-adv-farming');
    expect(savedState(first)!.ps[0]!.advances).toEqual(['farming']);
    click('rc-move');
    click(`rc-units-${h}`);
    click('rc-kind-army');
    const to = ADJ[h]!.find(
      (s) => screen.getByTestId(`rc-space-${s}`).getAttribute('data-target') === 'true',
    )!;
    click(`rc-space-${to}`);
    expect(savedState(first)!.ps[0]!.units.find((u) => u.kind === 'army')!.at).toBe(to);
    click('rc-done');
    expect(savedState(first)!.turn).toBe(1);
    expect(screen.getByTestId('rc-prompt').textContent).toMatch(/People 2: take an action/);
    view.unmount();
    const again = createTestServices({}, first.getSaved());
    render(<Game services={again.services} />);
    await settle(0);
    click('rc-resume');
    await settle(10);
    expect(screen.getByTestId('rc-log').textContent).toMatch(/learned Farming/);
  });
});
