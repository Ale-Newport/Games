import { milestones } from './milestones';
import { dealComparisons, type ComparisonCode } from '../shared/daily/comparisons';
import { flybyName, PIONEER_FLYBY, astro, type EventData, type Kind } from './engine';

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
  const pairs = dealComparisons(rows, topics, code, (a, b) => {
    const gap = astro(b.value) - astro(a.value);
    const historical = ['battle', 'war', 'treaty'].includes(a.group);
    const distance = Math.abs(gap);
    return distance >= (historical ? 8 : 3) && distance <= (historical ? 250 : 100) ? gap : null;
  });
  // Apply the factual clarification after selection to keep every v1 pair,
  // including later sets, in the same order with the same score.
  return pairs.map((pair) => {
    if (pair.left.group === 'treaty') {
      const clarify = (item: typeof pair.left) => ({
        ...item,
        name: milestones[item.id]?.name ?? item.name,
      });
      return { ...pair, left: clarify(pair.left), right: clarify(pair.right) };
    }
    if (pair.left.id !== PIONEER_FLYBY && pair.right.id !== PIONEER_FLYBY) return pair;
    const label = (item: typeof pair.left) => ({
      ...item,
      group: 'milestone',
      name:
        item.id === PIONEER_FLYBY
          ? flybyName
          : {
              en: 'Launch of ' + item.name.en,
              es: 'Lanzamiento de ' + item.name.es,
            },
    });
    return { ...pair, left: label(pair.left), right: label(pair.right) };
  });
}
