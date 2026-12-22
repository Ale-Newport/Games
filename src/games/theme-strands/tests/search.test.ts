import { expect, it } from 'vitest';
import { findPaths, wordOf } from '../ai';
import { answers, newGame, puzzleById } from '../engine';
import { PUZZLES } from '../puzzles';

it('keeps answers local even when a dictionary is reused for different boards', () => {
  const empty = new Set<string>();
  const dessert = newGame(puzzleById('en-desserts'));
  expect(findPaths(dessert, empty).map((path) => wordOf(dessert, path))).toContain('TART');
  const orchestra = newGame(puzzleById('en-orchestra'));
  expect(findPaths(orchestra, empty).map((path) => wordOf(orchestra, path))).not.toContain('TART');
  expect(findPaths(orchestra, new Set(['TART'])).map((path) => wordOf(orchestra, path))).toContain(
    'TART',
  );
  for (const puzzle of PUZZLES) {
    const game = newGame(puzzle);
    const words = new Set(findPaths(game, empty).map((path) => wordOf(game, path)));
    expect(words, puzzle.id).toEqual(new Set(answers(puzzle)));
  }
});
