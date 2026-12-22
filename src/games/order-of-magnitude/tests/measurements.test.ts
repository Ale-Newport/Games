import { expect, test } from 'vitest';
import { measurementFor } from '../../shared/stats/measurements';
import { bank } from '../../scale-shift/questions';
import { compareMeasurement } from '../../scale-shift/measurements';
import raw from '../questions.json';
import { questionAt, type MagnitudeData } from '../engine';

test('matches only complete quantity IDs, including the Auckland tower outside the Scale Shift packs', () => {
  const data = raw as unknown as MagnitudeData;
  const checked = new Set<string>();
  for (const [index] of data.questions.entries()) {
    const q = questionAt(data, index);
    const id = q.kind + ':' + q.id;
    const note = measurementFor(id);
    if (!note) continue;
    expect(checked.has(id)).toBe(false);
    checked.add(id);
    expect(note.url).toMatch(/^https:\/\//);
    expect(note.en).not.toEqual(note.es);
    expect(measurementFor(q.id)).toBeUndefined();
    expect(measurementFor(id + '0')).toBeUndefined();
    if (q.id === 'Q722125:building-height') {
      expect([q.value, note.value]).toEqual([328, 328]);
    } else {
      const pair = bank.find((row) => row.id === id)!;
      expect(pair.base).toBe(q.value);
      expect(compareMeasurement(pair)).toMatchObject(note);
    }
  }
  expect(checked.size).toBe(34);
});
