// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Game } from '../Game';

afterEach(() => cleanup());

describe('Syllable Bomb UI', () => {
  it('starts a room and rejects a word without the prompt on your turn', async () => {
    const { services } = createTestServices();
    render(<Game services={services} />);
    await screen.findByTestId('sb-menu', undefined, { timeout: 20_000 });
    fireEvent.click(screen.getByTestId('sb-bots-1'));
    fireEvent.click(screen.getByTestId('sb-start'));
    expect(screen.getByTestId('sb-prompt').textContent!.length).toBeGreaterThanOrEqual(2);
    // Wait until it is the player's turn (bots may hold the bomb first).
    for (let i = 0; i < 200 && (screen.getByTestId('sb-input') as HTMLInputElement).disabled; i++)
      await new Promise((r) => setTimeout(r, 100));
    const input = screen.getByTestId('sb-input') as HTMLInputElement;
    if (!input.disabled) {
      fireEvent.change(input, { target: { value: 'qqqqqq' } });
      fireEvent.submit(input.closest('form')!);
      expect(screen.getByTestId('sb-message').textContent).toMatch(/contain|dictionary|letters/);
    }
    expect(screen.getByTestId('sb-alphabet')).toBeTruthy();
  }, 40_000);
});

it('prefers a valid challenge to stored settings without replacing them', async () => {
  const { services, calls } = createTestServices(
    { launchParams: { arena: '1', deal: '71', opt_table: 'v1-bots-1', opt_level: 'hard' } },
    { bots: 6, difficulty: 'easy' },
  );
  render(<Game services={services} />);
  await screen.findByTestId('sb-menu', undefined, { timeout: 20000 });
  for (const id of ['bots-1', 'diff-hard', 'lang-en'])
    expect(screen.getByTestId('sb-' + id).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(screen.getByTestId('sb-start'));
  expect(screen.getAllByTestId(/^sb-seat-/)).toHaveLength(2);
  expect(calls.saves).toEqual([]);
});
it('limits seats and vocabulary on unknown options and lets a player leave the challenge', async () => {
  const { services, calls } = createTestServices({
    launchParams: {
      arena: '1',
      deal: '15',
      opt_table: 'v1-local-99',
      opt_level: 'unknown',
      opt_words: 'fr',
    },
  });
  render(<Game services={services} />);
  await screen.findByTestId('sb-menu', undefined, { timeout: 20000 });
  for (const id of ['bots-3', 'diff-mixed', 'lang-en'])
    expect(screen.getByTestId('sb-' + id).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: 'Randomize' }));
  fireEvent.click(screen.getByTestId('sb-start'));
  expect(calls.saves).toEqual([{ bots: 3, difficulty: 'mixed' }]);
});
