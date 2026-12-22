// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { puzzleById } from '../engine';
import { Game } from '../Game';

afterEach(() => cleanup());

const tap = (cell: number) => {
  fireEvent.pointerDown(screen.getByTestId('ts-cell-' + cell), { pointerId: 1, isPrimary: true });
  fireEvent.pointerUp(window, { pointerId: 1, isPrimary: true });
};

describe('Theme Strands UI', () => {
  it('traces theme words by tapping and finishes a puzzle', async () => {
    const { services, calls } = createTestServices();
    render(<Game services={services} />);
    await screen.findByTestId('ts-menu');
    fireEvent.click(screen.getByTestId('ts-lang-en'));
    fireEvent.click(screen.getByTestId('ts-pick-en-cats'));
    await new Promise((r) => setTimeout(r, 300)); // dictionary
    const p = puzzleById('en-cats');
    const words = [p.spangram, ...p.words];
    for (const w of words) {
      const path = p.paths[w]!;
      for (const c of [...path, path.at(-1)!]) tap(c);
    }
    expect(screen.getByTestId('ts-result')).toBeTruthy();
    expect(calls.achievements).toEqual(
      expect.arrayContaining(['first-solve', 'no-hints', 'spangram-first']),
    );
  });
});

it('shares a finished foreign-language board without replacing an unfinished save', async () => {
  const before = createTestServices();
  const view = render(<Game services={before.services} />);
  fireEvent.click(await screen.findByTestId('ts-pick-en-cats'));
  view.unmount();
  const invited = createTestServices({ launchParams: { board: 'es-9' } }, before.getSaved());
  render(<Game services={invited.services} />);
  fireEvent.click(await screen.findByTestId('ts-invite'));
  const p = puzzleById('es-aeropuerto');
  expect(screen.getByTestId('ts-clue').textContent).toBe(p.clue);
  for (const path of Object.values(p.paths)) {
    for (const c of [...path, path.at(-1)!]) tap(c);
  }
  expect(screen.getByTestId('ts-share')).toBeTruthy();
  fireEvent.click(screen.getByTestId('ts-next'));
  expect(invited.calls.saves).toHaveLength(0);
  expect(invited.calls.results).toHaveLength(0);
  fireEvent.click(screen.getByTestId('ts-menu-btn'));
  fireEvent.click(screen.getByTestId('ts-resume'));
  expect(screen.getByTestId('ts-clue').textContent).toBe(puzzleById('en-cats').clue);
});

it('restores found words from a legacy slot after switching boards and reloading', async () => {
  const { services, getSaved } = createTestServices();
  const view = render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('ts-pick-en-desserts'));
  for (const c of [4, 3, 2, 7, 7]) tap(c);
  const { state, results } = getSaved() as { state: unknown; results: unknown };
  view.unmount();
  const old = createTestServices({}, { state, results });
  const second = render(<Game services={old.services} />);
  fireEvent.click(await screen.findByTestId('ts-pick-en-cats'));
  second.unmount();
  render(<Game services={old.services} />);
  fireEvent.click(await screen.findByTestId('ts-pick-en-desserts'));
  expect(screen.getByTestId('ts-count').textContent).toContain('1 of');
});

it('allows native keyboard activation of the menu button', async () => {
  const { services } = createTestServices();
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('ts-daily'));
  const menu = screen.getByTestId('ts-menu-btn');
  menu.focus();
  for (const key of ['Enter', ' ']) expect(fireEvent.keyDown(menu, { key })).toBe(true);
});

it('exposes keyboard position and rolls back an interrupted second stroke', async () => {
  const { services } = createTestServices();
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('ts-daily'));
  const grid = screen.getByRole('grid');
  const cell = (n: number) => screen.getByTestId('ts-cell-' + n);
  expect(screen.getAllByRole('row')).toHaveLength(8);
  expect(screen.getAllByRole('gridcell')).toHaveLength(48);
  grid.focus();
  fireEvent.keyDown(grid, { key: 'ArrowRight' });
  fireEvent.keyDown(grid, { key: ' ' });
  expect(grid.getAttribute('aria-activedescendant')).toBe(cell(1).id);
  expect(cell(1).getAttribute('aria-selected')).toBe('true');
  fireEvent.pointerDown(cell(2), { pointerId: 2, isPrimary: true });
  fireEvent.pointerDown(cell(3), { pointerId: 3, isPrimary: false });
  fireEvent.pointerUp(window, { pointerId: 3 });
  expect(cell(2).getAttribute('aria-selected')).toBe('true');
  expect(cell(3).getAttribute('aria-selected')).toBe('false');
  fireEvent.pointerCancel(window, { pointerId: 2 });
  expect(cell(1).getAttribute('aria-selected')).toBe('true');
  expect(cell(2).getAttribute('aria-selected')).toBe('false');
  tap(2);
  expect(cell(2).getAttribute('aria-selected')).toBe('true');
});
