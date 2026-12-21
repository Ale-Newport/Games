// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { puzzleById } from '../engine';
import { Game } from '../Game';

afterEach(() => cleanup());

describe('Word Groups UI', () => {
  it('solves groups, reports one away, and finishes with a share grid', async () => {
    const { services, calls } = createTestServices();
    render(<Game services={services} />);
    await screen.findByTestId('wg2-menu');
    fireEvent.click(screen.getByTestId('wg2-lang-en'));
    fireEvent.click(screen.getByTestId('wg2-pick-en-1'));
    const p = puzzleById('en-1');
    const pick = (words: readonly string[]) => {
      for (const w of words) fireEvent.click(screen.getByTestId(`wg2-tile-${w}`));
      fireEvent.click(screen.getByTestId('wg2-submit'));
    };
    pick(['BANANA', 'GRAPE', 'LEMON', 'APPLE']);
    expect(screen.getByTestId('wg2-toast').textContent).toBe('One away…');
    expect(screen.getByTestId('wg2-mistakes').querySelectorAll('span')).toHaveLength(3);
    fireEvent.click(screen.getByTestId('wg2-deselect'));
    for (const g of [3, 0, 1, 2]) pick(p.groups[g]!.words);
    expect(screen.getByTestId('wg2-result').getAttribute('data-status')).toBe('won');
    expect(screen.getByTestId('wg2-bar-3')).toBeTruthy();
    expect(calls.results[0]).toMatchObject({ outcome: 'win', score: 3 });
    expect(calls.achievements).toEqual(expect.arrayContaining(['first-solve', 'purple-first']));
  });
});

it('keeps the original board while solving an invite and starting a follow-up puzzle', async () => {
  const { services, calls } = createTestServices({ launchParams: { board: 'es-1' } });
  render(<Game services={services} />);
  const el = (id: string) => screen.getByTestId('wg2-' + id);
  fireEvent.click(await screen.findByTestId('wg2-pick-en-1'));
  fireEvent.click(el('tile-BANANA'));
  fireEvent.click(el('menu-btn'));
  const count = calls.saves.length;
  fireEvent.click(el('invite'));
  for (const group of puzzleById('es-1').groups) {
    for (const word of group.words) fireEvent.click(el('tile-' + word));
    fireEvent.click(el('submit'));
  }
  expect(el('share')).toBeTruthy();
  fireEvent.click(el('next'));
  fireEvent.click(el('shuffle'));
  fireEvent.click(el('menu-btn'));
  expect(calls.results).toHaveLength(0);
  expect(calls.saves).toHaveLength(count);
  expect(calls.achievements).toHaveLength(0);
  fireEvent.click(el('resume'));
  expect(el('tile-BANANA').getAttribute('aria-pressed')).toBe('true');
});

it('retains the other language after completing a restored board', async () => {
  const { services, calls } = createTestServices();
  const view = render(<Game services={services} />);
  const click = (id: string) => fireEvent.click(screen.getByTestId('wg2-' + id));
  fireEvent.click(await screen.findByTestId('wg2-pick-en-1'));
  click('tile-BANANA');
  click('menu-btn');
  click('lang-es');
  click('pick-es-32');
  click('tile-DEDOS');
  view.unmount();
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('wg2-pick-en-1'));
  expect(screen.getByTestId('wg2-tile-BANANA').getAttribute('aria-pressed')).toBe('true');
  click('deselect');
  for (const g of puzzleById('en-1').groups) {
    for (const w of g.words) click('tile-' + w);
    click('submit');
  }
  click('menu-btn');
  expect(screen.getByTestId('wg2-pick-en-1').getAttribute('data-result')).toBe('won');
  click('resume');
  expect(screen.getByTestId('wg2-tile-DEDOS').getAttribute('aria-pressed')).toBe('true');
  expect(calls.results).toHaveLength(1);
});

it('allows native keyboard activation of the menu button', async () => {
  const { services } = createTestServices();
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('wg2-daily'));
  const menu = screen.getByTestId('wg2-menu-btn');
  menu.focus();
  for (const key of ['Enter', ' ']) expect(fireEvent.keyDown(menu, { key })).toBe(true);
});
