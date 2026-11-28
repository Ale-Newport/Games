// @vitest-environment jsdom
import { act as rtlAct, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Rng } from '../../../core/game-engine/random';
import { decide } from '../ai';
import { currentPlayer, legalActions, newStellar, type Action, type Stellar } from '../engine';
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
  (s.getSaved() as { state: Stellar | null } | undefined)?.state ?? null;

/** Presses the button that carries an action. */
function press(a: Action) {
  const el = [...document.querySelectorAll('button[data-action]')].find(
    (b) => b.getAttribute('data-action') === JSON.stringify(a),
  );
  if (!el) throw new Error(`No button for ${JSON.stringify(a)}`);
  fireEvent.click(el);
}
/** Makes a move the way a player would: the sector on the map, the blueprint slot, the buttons. */
function perform(a: Action) {
  if ('to' in a || 'at' in a) {
    const s = 'to' in a ? a.to : a.at;
    const el = screen.getByTestId(`st-hex-${s}`);
    if (el.getAttribute('data-selected') !== 'true') fireEvent.click(el);
  }
  if (a.t === 'upgrade') click(`st-slot-${a.cls}-${a.slot}`);
  press(a);
}

describe('Stellar Expanse UI', () => {
  it('plays three rounds against governors through the table', async () => {
    vi.useFakeTimers();
    const svc = createTestServices({ launchParams: { deal: '4' } });
    render(<Game services={svc.services} />);
    await settle(0);
    click('st-count-2');
    click('st-level-governor');
    click('st-start');
    await settle(10);
    const rng = new Rng(3);
    const kinds = new Set<string>();
    for (let i = 0; i < 1500; i++) {
      const g = savedState(svc)!;
      if (g.round > 3 || g.phase === 'over') break;
      if (currentPlayer(g) === 0) {
        const a = decide(g, 'governor', rng);
        perform(a);
        kinds.add(a.t);
        expect(savedState(svc)).not.toEqual(g);
      }
      await settle(500);
    }
    const g = savedState(svc)!;
    expect(g.round).toBeGreaterThan(3);
    expect(kinds.has('pass')).toBe(true);
    expect(kinds.size).toBeGreaterThan(1);
    expect(screen.getByTestId('st-round').textContent).toMatch(/Round 4 of 8/);
  }, 120_000);

  it('explores, researches, refits by clicking, passes; resume', async () => {
    vi.useFakeTimers();
    const g = newStellar(2, 4);
    g.es[0]!.res.science = 10;
    const first = createTestServices(
      {},
      { state: g, level: 'humans', record: { played: 0, won: 0, best: 0 } },
    );
    const view = render(<Game services={first.services} />);
    await settle(0);
    click('st-resume');
    await settle(10);
    expect(screen.getByTestId('st-prompt').textContent).toMatch(/Empire 1: take an action/);
    const home = g.es[0]!.home;
    const to = ADJ[home]!.find((i) => !g.hexes[i]!.explored)!;
    click(`st-hex-${to}`);
    press({ t: 'explore', to });
    expect(savedState(first)!.hexes[to]!.explored).toBe(true);
    // Player 2's turn: pass back.
    click('st-pass');
    click('st-research-plasma');
    expect(savedState(first)!.es[0]!.techs).toEqual(['plasma']);
    click('st-pass');
    // Round 1 ends when both passed... player 2 passed already, so the round is over.
    const s = savedState(first)!;
    expect(s.round).toBe(2);
    if (legalActions(s).some((a) => a.t === 'upgrade')) {
      while (currentPlayer(savedState(first)!) !== 0) click('st-pass');
      click('st-slot-interceptor-2');
      click('st-part-plasma');
      expect(savedState(first)!.es[0]!.blueprints.interceptor[2]).toBe('plasma');
    }
    click('st-hint');
    view.unmount();
    const again = createTestServices({}, first.getSaved());
    render(<Game services={again.services} />);
    await settle(0);
    click('st-resume');
    await settle(10);
    expect(screen.getByTestId('st-log').textContent).toMatch(/researched Plasma Cannon/);
  });
});
