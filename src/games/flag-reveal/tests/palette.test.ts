import { expect, it } from 'vitest';
import { mainColours } from '../palette';
import { bearingLabel } from '../../shared/world/LastClue';

it('describes large colour regions without counting transparent pixels or thin seams', () => {
  const pixels = new Uint8ClampedArray(
    [
      ...Array(64).fill([215, 0, 20, 255]),
      ...Array(20).fill([255, 218, 10, 255]),
      ...Array(12).fill([0, 5, 220, 0]),
      ...Array(4).fill([0, 255, 0, 255]),
    ].flat(),
  );
  expect(mainColours(pixels, 'en')).toEqual(['red', 'yellow']);
  expect(mainColours(pixels, 'es')).toEqual(['rojo', 'amarillo']);
});
it('announces compass directions and wraps a rounded bearing at north', () => {
  expect(bearingLabel(359.9, 'es')).toBe('norte · 0°');
  expect(bearingLabel(134, 'en')).toBe('southeast · 134°');
  expect(bearingLabel(271, 'es')).toBe('oeste · 271°');
});
