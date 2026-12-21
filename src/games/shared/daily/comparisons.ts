import { Rng } from '../../../core/game-engine/random';

export interface ComparisonItem {
  id: string;
  name: { en: string; es: string };
  value: number;
  group: string;
}
export interface Pair {
  left: ComparisonItem;
  right: ComparisonItem;
  correct: 0 | 1;
}
export interface ComparisonCode {
  seed: number;
  set: number;
}
export const SET_COUNT = 8;
export function readComparison(raw?: string): ComparisonCode | null {
  const match = /^1-(0|[1-9]\d{0,9})-([0-7])$/.exec(raw ?? '');
  if (!match || Number(match[1]) > 0xffffffff) return null;
  return { seed: Number(match[1]), set: Number(match[2]) };
}
export function comparisonCode({ seed, set }: ComparisonCode) {
  return '1-' + seed + '-' + set;
}

// v1 depends on the frozen input snapshots and group order. Generate preceding sets
// too, so following a shared link yields exactly the same unused pool.
export function dealComparisons(
  rows: ComparisonItem[],
  groups: readonly string[],
  code: ComparisonCode,
  difference: (a: ComparisonItem, b: ComparisonItem) => number | null,
): Pair[] {
  if (!Number.isInteger(code.set) || code.set < 0 || code.set >= SET_COUNT)
    throw new RangeError('Unknown comparison set');
  const rng = new Rng(code.seed);
  const pools = groups.map((group) => rows.filter((r) => r.group === group));
  const used = new Set<string>();
  const keys = (item: ComparisonItem) => [
    item.id,
    'en:' + item.name.en.toLowerCase(),
    'es:' + item.name.es.toLowerCase(),
  ];
  const available = (item: ComparisonItem) => keys(item).every((k) => !used.has(k));
  function choose(pool: ComparisonItem[]): Pair {
    const candidates = rng.shuffle(pool.filter(available));
    for (const left of candidates) {
      for (const right of candidates) {
        if (
          left.id === right.id ||
          left.name.en === right.name.en ||
          left.name.es === right.name.es
        )
          continue;
        const diff = difference(left, right);
        if (!diff) continue;
        for (const k of [...keys(left), ...keys(right)]) used.add(k);
        return { left, right, correct: diff > 0 ? 0 : 1 };
      }
    }
    throw new Error('Insufficient eligible comparisons in ' + pool[0]?.group);
  }
  let result: Pair[] = [];
  for (let set = 0; set <= code.set; set++) result = rng.shuffle(pools.map(choose));
  return result;
}
