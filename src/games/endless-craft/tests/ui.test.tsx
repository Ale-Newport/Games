// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { ELEMENT_IDS, combineIds, goalHint, newCraft, isCraft, GOALS } from '../engine';
import { Game } from '../Game';

const count = (n: number) => new RegExp(`${n} / ${ELEMENT_IDS.length}`);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const tap = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerId: 1, button: 0, clientX: 10, clientY: 10 });
  fireEvent.pointerUp(el, { pointerId: 1, button: 0, clientX: 10, clientY: 10 });
};

describe('Endless Craft UI', () => {
  it('saves an optional goal in Spanish and reveals one playable step at a time', async () => {
    const { services } = createTestServices({ locale: 'es' });
    const view = render(<Game services={services} />);
    await act(async () => {});
    const choose = (value: string) =>
      fireEvent.change(screen.getByTestId('ec-goal'), { target: { value } });
    const clue = () => screen.getByTestId('ec-guide').textContent;
    const hint = () => fireEvent.click(screen.getByTestId('ec-hint'));
    choose('steam');
    hint();
    expect(clue()).toContain('Agua');
    expect(clue()).not.toContain('Fuego');
    hint();
    expect(clue()).toContain('Fuego');
    hint();
    expect(clue()).not.toContain('Agua');
    view.unmount();
    render(<Game services={services} />);
    await act(async () => {});
    expect((screen.getByTestId('ec-goal') as HTMLSelectElement).value).toBe('steam');
    tap(screen.getByTestId('ec-chip-water'));
    tap(screen.getByTestId('ec-chip-fire'));
    expect(clue()).toContain('Objetivo logrado');
    choose('regatta');
    expect(clue()).toContain('Pulsa Pista');
    choose('');
    expect(clue()).toBe('');
    expect(screen.getByTestId('ec-item-steam')).toBeTruthy();
  });

  it('places, combines, discovers, hints, saves and resets', async () => {
    const { services, calls } = createTestServices();
    const view = render(<Game services={services} />);
    await act(async () => {});
    expect(screen.getByTestId('ec-count').textContent).toMatch(count(4));
    // Combine the starting water and fire chips by tapping one then the other.
    tap(screen.getByTestId('ec-chip-water'));
    tap(screen.getByTestId('ec-chip-fire'));
    expect(screen.getByTestId('ec-toast').textContent).toMatch(/New discovery: ♨️ Steam/);
    expect(screen.getByTestId('ec-count').textContent).toMatch(count(5));
    expect(screen.getByTestId('ec-item-steam')).toBeTruthy();
    expect(calls.achievements).toContain('first');
    // Tap a list item to place it, then use the keyboard to combine.
    tap(screen.getByTestId('ec-item-earth'));
    const earths = screen.getAllByTestId('ec-chip-earth');
    expect(earths).toHaveLength(2);
    fireEvent.keyDown(earths[0]!, { key: 'Enter' });
    fireEvent.keyDown(earths[1]!, { key: 'Enter' });
    expect(screen.getByTestId('ec-chip-mountain')).toBeTruthy();
    // Nothing happens for an unknown pair.
    tap(screen.getByTestId('ec-chip-mountain'));
    tap(screen.getByTestId('ec-chip-steam'));
    expect(screen.getByTestId('ec-toast').textContent).toMatch(/Nothing happens/);
    fireEvent.click(screen.getByTestId('ec-hint'));
    expect(screen.getByTestId('ec-toast').textContent).toMatch(/Try combining/);
    fireEvent.change(screen.getByTestId('ec-search'), { target: { value: 'moun' } });
    expect(screen.getByTestId('ec-list').textContent).toBe('⛰️Mountain');
    fireEvent.click(screen.getByTestId('ec-clear'));
    expect(screen.queryByTestId('ec-chip-mountain')).toBeNull();
    fireEvent.click(screen.getByTestId('ec-undo'));
    expect(screen.getByTestId('ec-chip-mountain')).toBeTruthy();
    fireEvent.click(screen.getByTestId('ec-undo'));
    expect(screen.getAllByTestId('ec-chip-earth')).toHaveLength(2);
    expect(screen.getByTestId('ec-count').textContent).toMatch(count(6));
    // Leaving records the session's discoveries.
    view.unmount();
    expect(calls.results.at(-1)).toMatchObject({ score: 6, mode: 'sandbox' });
    // The save restores progress; reset starts over.
    render(<Game services={services} />);
    await act(async () => {});
    expect(screen.getByTestId('ec-count').textContent).toMatch(count(6));
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(screen.getByTestId('ec-reset'));
    expect(screen.getByTestId('ec-count').textContent).toMatch(count(4));
  });
});

it('continues a 500-element collection across languages and searches either spelling', async () => {
  let c = newCraft();
  // Only use legal discoveries, including recipes with two identical inputs.
  for (const id of ELEMENT_IDS) {
    while (!c.found.includes(id) && c.found.length < 500) {
      const pair = goalHint(c.found, id);
      expect(pair, id).toBeTruthy();
      c = combineIds(c, ...pair!);
      expect(c.last?.fresh).toBe(true);
    }
    if (c.found.length === 500) break;
  }
  expect(c.found).toHaveLength(500);
  const goal = GOALS.find((g) => !c.found.includes(g))!;
  expect(goal).toBeTruthy();
  c.goal = goal;
  expect(isCraft(c)).toBe(true);
  const first = createTestServices({ locale: 'en' }, structuredClone(c));
  const view = render(<Game services={first.services} />);
  const el = (k: string) => screen.getByTestId('ec-' + k);
  await screen.findByText(count(500));
  expect((el('goal') as HTMLSelectElement).value).toBe(goal);
  fireEvent.click(el('hint'));
  fireEvent.click(el('hint'));
  const change = (value: string) => fireEvent.change(el('search'), { target: { value } });
  const enter = () => fireEvent.keyDown(el('search'), { key: 'Enter' });
  change('no such discovery');
  enter();
  expect(el('matches').textContent).toContain('No matches');
  change('a');
  enter();
  expect(first.getSaved()).toMatchObject({ chips: c.chips });
  change('  ARCOIRIS ');
  expect(el('list').textContent).toContain('Rainbow');
  expect(el('item-rainbow').getAttribute('role')).not.toBe('listitem');
  enter();
  expect(el('chip-rainbow')).toBeTruthy();
  expect(first.calls.results).toHaveLength(0);
  view.unmount();
  const again = createTestServices({ locale: 'es' }, first.getSaved());
  render(<Game services={again.services} />);
  await screen.findByText(count(500));
  expect(el('chip-rainbow').textContent).toContain('Arcoíris');
  change('rainbow');
  expect(el('list').textContent).toContain('Arcoíris');
  change('arcoi\u0301ris');
  expect(el('item-rainbow')).toBeTruthy();
  fireEvent.click(el('item-rainbow'), { detail: 0 });
  expect(screen.getAllByTestId('ec-chip-rainbow')).toHaveLength(2);
  expect((el('goal') as HTMLSelectElement).value).toBe(goal);
  for (const id of ELEMENT_IDS) {
    while (!c.found.includes(id)) {
      const pair = goalHint(c.found, id);
      expect(pair, id).toBeTruthy();
      c = combineIds(c, ...pair!);
      expect(c.last?.fresh).toBe(true);
    }
  }
  expect(c.found).toHaveLength(ELEMENT_IDS.length);
  expect(isCraft(c)).toBe(true);
}, 15000);
