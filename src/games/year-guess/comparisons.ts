import { dealComparisons, type ComparisonCode } from '../shared/daily/comparisons';
import { astro, type EventData, type Kind } from './engine';

const topics = [
  'battle',
  'war',
  'treaty',
  'spaceflight',
  'film',
  'book',
  'album',
  'game',
  'opened',
  'company',
] as const satisfies readonly Kind[];

export function yearPairs(data: EventData, code: ComparisonCode) {
  const rows = data.events.flatMap(([k, value, en, es, , , id, fame]) => {
    const group = data.kinds[k]!;
    if (fame < 40 || /\b\d{4}\b/.test(en + ' ' + es)) return [];
    return [{ id, name: { en, es }, value, group }];
  });
  return dealComparisons(rows, topics, code, (a, b) => {
    const gap = astro(b.value) - astro(a.value);
    const historical = ['battle', 'war', 'treaty'].includes(a.group);
    const distance = Math.abs(gap);
    return distance >= (historical ? 8 : 3) && distance <= (historical ? 250 : 100) ? gap : null;
  });
}
