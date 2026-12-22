import { measurementFor } from '../shared/stats/measurements';
import type { Question } from './questions';

// Both packs apply a linear conversion to the same frozen measurement.
// Keep external comparisons independent from the scored model and share code.
export function compareMeasurement(q: Question) {
  const reading = measurementFor(q.id.replace(/^resources:/, ''));
  if (!reading) return;
  const alternative =
    reading.value === null || reading.value === q.base ? null : q.answer * (reading.value / q.base);
  return { ...reading, alternative };
}
