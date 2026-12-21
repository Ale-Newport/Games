import { it, expect } from 'vitest';
import { mergeBoard } from './useBoardSaves';

it('finishes an older tab without dropping another draft or reverting other results', () => {
  const board = (puzzleId: string, step = 0) => ({ puzzleId, status: 'playing', step });
  const initial = {
    state: board('B'),
    paused: [board('A'), board('C')],
    results: { D: 2 } as Record<string, number>,
  };
  const finish = mergeBoard(initial, { finished: 'A', result: 0 });
  expect(finish).toEqual({ state: board('B'), paused: [board('C')], results: { A: 0, D: 2 } });
  const edit = mergeBoard(finish, { state: board('C', 1) });
  expect(edit).toEqual({ state: board('C', 1), paused: [board('B')], results: { A: 0, D: 2 } });
  expect(mergeBoard(edit, { finished: 'C', result: 4 })).toEqual({
    state: board('B'),
    paused: [],
    results: { A: 0, C: 4, D: 2 },
  });
  expect(initial.paused).toHaveLength(2);
});
