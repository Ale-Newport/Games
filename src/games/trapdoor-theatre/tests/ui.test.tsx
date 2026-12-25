// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { MACRO, MOVE_CODES } from '../route-code';
import { ROUTES } from '../routes';
import { Game } from '../Game';
import { newProgress, withCleared, type Progress } from '../progress';
import { SKIP_AFTER } from '../Theatre';

const FAKE = [
  'setTimeout',
  'clearTimeout',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'performance',
  'Date',
] as const;
beforeEach(() => {
  vi.useFakeTimers({ toFake: [...FAKE] });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const settle = async (ms: number) => {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
};
const text = (id: string) => screen.getByTestId(id).textContent;

describe('Trapdoor Theatre UI', () => {
  it('offers the first scene only, and all 108 on the programme', async () => {
    const { services } = createTestServices();
    render(<Game services={services} />);
    await settle(0);
    expect(screen.getAllByTestId(/^td-scene-/)).toHaveLength(108);
    expect((screen.getByTestId('td-scene-1') as HTMLButtonElement).disabled).toBe(false);
    expect((screen.getByTestId('td-scene-2') as HTMLButtonElement).disabled).toBe(true);
  });

  it('running straight ahead breaks Tock; the skip appears only after several breakages', async () => {
    const { services, getSaved } = createTestServices();
    render(<Game services={services} />);
    await settle(0);
    fireEvent.click(screen.getByTestId('td-start'));
    fireEvent.click(screen.getByTestId('td-act-go'));
    fireEvent.pointerDown(screen.getByTestId('td-pad-right'));
    await settle(3500);
    expect(Number(text('td-hud-breaks'))).toBeGreaterThan(0);
    expect(screen.queryByTestId('td-skip')).toBeNull();
    for (let i = 0; i < 40 && Number(text('td-hud-breaks')) < SKIP_AFTER; i++) await settle(1000);
    fireEvent.pointerUp(screen.getByTestId('td-pad-right'));
    fireEvent.click(screen.getByTestId('td-skip'));
    await settle(100);
    expect(text('td-hud-scene')).toBe('2/108');
    expect((getSaved() as Progress).skipped).toEqual([0]);
  });

  it('clearing a scene by keyboard is recorded, saved and opens the next one', async () => {
    const { services, calls, getSaved } = createTestServices();
    render(<Game services={services} />);
    await settle(0);
    fireEvent.click(screen.getByTestId('td-start'));
    fireEvent.click(screen.getByTestId('td-act-go'));
    // Run, and jump from just before the loose boards (a tick is 1/60 s).
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    const scene = async () => Number(text('td-hud-scene')!.split('/')[0]);
    const jump = [...ROUTES[0]!].findIndex((c) => c === MOVE_CODES[5]);
    expect(jump).toBeGreaterThan(0);
    await settle(1000 * (26 / 60) + jump * MACRO * (1000 / 60) + 20);
    fireEvent.keyDown(window, { key: ' ' });
    await settle(400);
    fireEvent.keyUp(window, { key: ' ' });
    for (let i = 0; i < 40 && (await scene()) === 1; i++) await settle(100);
    fireEvent.keyUp(window, { key: 'ArrowRight' });
    expect(text('td-hud-scene')).toBe('2/108');
    expect(calls.results).toHaveLength(1);
    expect(calls.results[0]).toMatchObject({ outcome: 'complete', mode: 'act-1' });
    expect(calls.achievements).toContain('first');
    expect((getSaved() as Progress).done[0]).toBeDefined();
    fireEvent.click(screen.getByTestId('td-to-menu'));
    expect((screen.getByTestId('td-scene-2') as HTMLButtonElement).disabled).toBe(false);
  });

  it('pauses, shows hints, and speaks Spanish', async () => {
    const saved = withCleared(newProgress(), 0, { breaks: 2, ticks: 300, ticket: false });
    const { services } = createTestServices({ locale: 'es' }, { ...saved, at: 1 });
    render(<Game services={services} />);
    await settle(0);
    expect(text('td-start')).toContain('Continuar: acto 1, escena 2');
    fireEvent.click(screen.getByTestId('td-start'));
    fireEvent.keyDown(window, { key: 'h' });
    expect(text('td-hint-text')).toContain('Aterriza');
    fireEvent.keyDown(window, { key: 'p' });
    expect(text('td-paused')).toContain('Entreacto');
    fireEvent.click(screen.getByTestId('td-resume'));
    expect(screen.queryByTestId('td-paused')).toBeNull();
  });

  it('watch mode plays on by itself and records nothing', async () => {
    const { services, calls } = createTestServices({ launchParams: { mode: 'watch' } });
    render(<Game services={services} />);
    await settle(0);
    for (let i = 0; i < 20 && text('td-hud-scene') === '1/108'; i++) await settle(500);
    expect(text('td-hud-scene')).toBe('2/108');
    expect(calls.results).toHaveLength(0);
  });
});
