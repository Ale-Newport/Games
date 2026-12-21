import { expect, it } from 'vitest';
import { parseEstimate } from '../format';
import { readNumber } from '../../shared/daily/number';
it('converts displayed Celsius into absolute temperatures including subzero guesses', () => {
  expect(parseEstimate('0', 'en', { kind: 'melting' })).toBe(273.15);
  expect(parseEstimate('−195,8', 'es', { kind: 'boiling' })).toBeCloseTo(77.35);
  expect(parseEstimate('-273.15', 'en', { kind: 'melting' })).toBeNull();
  expect(parseEstimate('0,05', 'es', { kind: 'price' })).toBe(0.05);
  expect(parseEstimate('-12', 'en', { kind: 'distance' })).toBeNull();
});
it('rejects malformed numbers without silently joining unrelated digits', () => {
  for (const bad of ['3e4e5', '1,5', '1 2', '1,23,456', '4.5e999', '5e--1'])
    expect(readNumber(bad, 'en')).toBeNull();
  expect(readNumber('1 234 567,89', 'es')).toBe(1234567.89);
  expect(readNumber('3.2e+4', 'en')).toBe(32000);
});
