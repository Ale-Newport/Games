// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Game } from '../Game';
import { getOffsets, setOffsets } from '../RichEditor';

afterEach(cleanup);

const type = (text: string) => {
  const el = screen.getByTestId('pw-input');
  el.textContent = text;
  fireEvent.input(el);
};

describe('Password Rules UI', () => {
  it('navigates a single line by grapheme and formats before selectionchange fires', async () => {
    const { services } = createTestServices();
    render(<Game services={services} />);
    await act(async () => {});
    type('a🧭b');
    const el = screen.getByTestId('pw-input');
    el.focus();
    setOffsets(el, 1, 1);
    fireEvent.keyDown(el, { key: 'End', shiftKey: true });
    expect(getOffsets(el)).toEqual({ start: 1, end: 3 });
    fireEvent.keyDown(el, { key: 'Home', shiftKey: true });
    expect(getOffsets(el)).toEqual({ start: 0, end: 1 });
    fireEvent.keyDown(el, { key: 'End' });
    expect(getOffsets(el)).toEqual({ start: 3, end: 3 });
    fireEvent.keyDown(el, { key: 'Home' });
    expect(getOffsets(el)).toEqual({ start: 0, end: 0 });
    setOffsets(el, 1, 2);
    fireEvent.click(screen.getByTestId('pw-bold'));
    expect(el.querySelector('span[data-b="1"]')?.textContent).toBe('🧭');
  });

  it('reveals rules as they are met, formats characters and inserts emoji', async () => {
    const { services } = createTestServices({ launchParams: { deal: '7' } });
    render(<Game services={services} />);
    await act(async () => {});
    type('abc');
    expect(screen.getByTestId('pw-rule-length5').dataset.ok).toBe('false');
    expect(screen.getByTestId('pw-length').textContent).toBe('3');
    type('Abcde1!');
    expect(screen.getByTestId('pw-rule-special').dataset.ok).toBe('true');
    expect(screen.getByTestId('pw-rule-digits25').dataset.ok).toBe('false');
    expect(screen.getByTestId('pw-met').textContent).toMatch(/4 of 5/);
    type('Abcde1!996');
    expect(screen.getByTestId('pw-rule-month')).toBeTruthy();
    // Bold the "e": select it and press the toolbar button.
    const el = screen.getByTestId('pw-input');
    el.focus();
    setOffsets(el, 4, 5);
    document.dispatchEvent(new Event('selectionchange'));
    fireEvent.click(screen.getByTestId('pw-bold'));
    const bold = el.querySelector('span[data-b="1"]');
    expect(bold?.textContent).toBe('e');
    // Emoji buttons insert at the caret.
    setOffsets(el, 0, 0);
    document.dispatchEvent(new Event('selectionchange'));
    fireEvent.click(screen.getByTestId('pw-emoji-💪'));
    expect(el.textContent!.startsWith('💪Abcd')).toBe(true);
    expect(screen.getByTestId('pw-length').textContent).toBe('11');
  });
});

it('keeps new puzzles in memory until chosen and erases saved copies on opt-out', async () => {
  const { services, getSaved, calls } = createTestServices();
  render(<Game services={services} />);
  await act(async () => {});
  type('fiction1');
  expect(calls.saves).toHaveLength(0);
  fireEvent.click(screen.getByTestId('pw-save'));
  expect(getSaved()).toBeTruthy();
  fireEvent.click(screen.getByTestId('pw-save'));
  await act(async () => {});
  type('fiction2');
  expect(getSaved()).toBeNull();
  expect(screen.getByTestId('pw-length').textContent).toBe('8');
});

it('finishes a delayed write before clearing and offers a retry if deletion fails', async () => {
  const { services } = createTestServices({ locale: 'es' });
  const operations: string[] = [];
  let release!: () => void;
  let fail = true;
  const wait = new Promise<void>((resolve) => {
    release = resolve;
  });
  services.saveSlot = () => ({
    load: async () => null,
    save: async () => {
      await wait;
      operations.push('write');
    },
    clear: async () => {
      operations.push('clear');
      if (fail) throw new Error('offline');
    },
  });
  render(<Game services={services} />);
  await act(async () => {});
  type('fake');
  fireEvent.click(screen.getByTestId('pw-save'));
  type('edited');
  fireEvent.click(screen.getByTestId('pw-save'));
  const state = () => screen.getByTestId('pw-storage').dataset.state;
  expect(state()).toBe('clearing');
  expect(operations).toEqual([]);
  await act(async () => release());
  expect(operations).toEqual(['write', 'clear']);
  expect(state()).toBe('clearError');
  fail = false;
  await act(async () => {
    fireEvent.click(screen.getByTestId('pw-clear-retry'));
  });
  expect(operations).toEqual(['write', 'clear', 'clear']);
  expect(state()).toBe('cleared');
  expect(screen.getByTestId('pw-input').textContent).toBe('edited');
});
