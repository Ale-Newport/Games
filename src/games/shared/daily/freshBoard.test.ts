import { expect, it } from 'vitest';
import { freshBoard } from './useBoardPicker';
it('skips the daily, all results and paused boards, then retires the shortcut', () => {
  const boards = ['new', 'today', 'solved', 'perfect', 'lost', 'paused'].map((id) => ({ id }));
  const results = { solved: 'won', perfect: 0, lost: 'lost' };
  const draft = (id: string) => id === 'paused';
  expect(freshBoard(boards, 'today', results, draft)).toBe(boards[0]);
  expect(freshBoard(boards, 'today', { ...results, new: 2 }, draft)).toBeUndefined();
  expect(freshBoard(boards, 'today', {}, () => null)).toBe(boards.at(-1));
});
