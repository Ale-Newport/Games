import { it, expect } from 'vitest';
import {
  TARGETS,
  rotatedPractice,
  readSpin,
  guess,
  rotation,
  isValidState,
  randomGame,
} from '../engine';

it('round trips every target and all seven rotations including the bonus order', () => {
  const angles = new Set<number>();
  for (const target of TARGETS)
    for (const seed of [0, 0xdeadbeef, 0xffffffff]) {
      const state = rotatedPractice(target, seed);
      expect(readSpin('1-' + state.spin)).toEqual(state);
      expect(isValidState(state)).toBe(true);
      expect(isValidState({ ...state, gameNo: 0 })).toBe(false);
      expect(guess(state, target).spin).toBe(state.spin);
      angles.add(rotation(state.spin!));
    }
  expect([...angles].sort((a, b) => a - b)).toEqual([45, 90, 135, 180, 225, 270, 315]);
});
it('pins the version 1 pool, draw and angle for a practice invitation', () => {
  const round = rotatedPractice(randomGame(9).target, 9);
  expect([TARGETS.join(''), round, rotation(round.spin!)]).toMatchSnapshot();
});
it('rejects invalid codes and incompatible slots', () => {
  for (const bad of ['1--1', '1-001', '1-255', '2-0', '1-4294967296', '1-2?foo=9', '1-2.5', ''])
    expect(readSpin(bad)).toBeNull();
  const r = readSpin('1-0')!;
  expect(isValidState({ ...r, target: TARGETS.find((id) => id !== r.target) })).toBe(false);
});
