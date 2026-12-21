import { describe, expect, it } from 'vitest';
import { yearPairs } from '../../year-guess/comparisons';
import { sizePairs } from '../../size-sense/comparisons';
import type { SizeData } from '../../size-sense/engine';
import type { EventData } from '../../year-guess/engine';
import sizes from '../../size-sense/objects.json';
import events from '../../year-guess/events.json';
import { comparisonCode, readComparison, SET_COUNT } from './comparisons';

it('accepts only a known comparison pack, unsigned seed and set', () => {
  for (const bad of [
    '',
    '-1',
    '1-42',
    '1-04-3',
    '1-1-8',
    '1-4294967296-3',
    '1-2-2-x',
    '2-1-0',
    '1-2-0\n',
  ])
    expect(readComparison(bad)).toBeNull();
});
describe.each(['year', 'size'])('%s comparisons', (kind) => {
  it.each([0, 37, 42, 314159, 0xffffffff])(
    'deals 80 clear pairs across eight sets for %i',
    (seed) => {
      const unique = new Set<string>();
      for (let set = 0; set < SET_COUNT; set++) {
        const code = { seed, set };
        expect(readComparison(comparisonCode(code))).toEqual(code);
        const pairs =
          kind === 'year'
            ? yearPairs(events as unknown as EventData, code)
            : sizePairs(sizes as unknown as SizeData, code);
        expect(pairs).toHaveLength(10);
        expect(new Set(pairs.map((p) => p.left.group)).size).toBe(10);
        for (const { left, right, correct } of pairs) {
          expect(left.group).toBe(right.group);
          expect(left.value).not.toBe(right.value);
          const aFirst = kind === 'year' ? left.value < right.value : left.value > right.value;
          expect(correct).toBe(aFirst ? 0 : 1);
          if (kind === 'size') {
            const ratio = Math.max(left.value, right.value) / Math.min(left.value, right.value);
            expect(ratio).toBeGreaterThanOrEqual(1.2);
            expect(ratio).toBeLessThanOrEqual(8);
          }
          for (const item of [left, right]) {
            expect(item.id).toMatch(/^Q\d+$/);
            unique.add(item.id);
            for (const lang of ['en', 'es'] as const) {
              expect(item.name[lang].trim()).not.toBe('');
              if (kind === 'year') expect(item.name[lang]).not.toMatch(/\b\d{4}\b/);
              unique.add(lang + ':' + item.name[lang].toLowerCase());
            }
          }
        }
      }
      expect(unique.size).toBe(480);
    },
  );
});
