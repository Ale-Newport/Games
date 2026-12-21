import { dealComparisons, type ComparisonCode } from '../shared/daily/comparisons';
import type { Family, SizeData } from './engine';

const families = [
  'bridge',
  'ship',
  'skyscraper',
  'train',
  'lighthouse',
  'planet',
  'plane',
  'wings',
  'tower',
  'car',
] as const satisfies readonly Family[];
export function sizePairs(data: SizeData, code: ComparisonCode) {
  const rows = data.objects.flatMap(([id, group, , value, en, es, fame]) =>
    fame >= (group === 'train' ? 5 : 10) ? [{ id, name: { en, es }, value, group }] : [],
  );
  return dealComparisons(rows, families, code, (a, b) => {
    const ratio = Math.max(a.value, b.value) / Math.min(a.value, b.value);
    return ratio >= 1.2 && ratio <= 8 ? a.value - b.value : null;
  });
}
