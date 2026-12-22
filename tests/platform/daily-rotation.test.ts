import { createHash } from 'node:crypto';
import { expect, test } from 'vitest';
import * as p from '../../src/games/price-check/engine';
import { DATA as pd } from '../../src/games/price-check/ai-adapter';
import * as a from '../../src/games/aerial-eye/engine';
import { DATA as ad } from '../../src/games/aerial-eye/ai-adapter';

function prices(day: number) {
  let s = p.newDaily(pd, day);
  return Array.from({ length: p.DAILY_ROUNDS }, (_, n) => {
    const { item } = p.current(s);
    const [key, kind, , price] = pd.items[item]!;
    if (n < p.DAILY_ROUNDS - 1) s = p.next(p.guess(s, pd, price), pd);
    return { key, kind, deal: item };
  });
}
function photos(day: number) {
  let s = a.newDaily(ad, day);
  return Array.from({ length: a.DAILY_ROUNDS }, (_, n) => {
    const { target, options } = a.current(s);
    const row = ad[target]!;
    if (n < a.DAILY_ROUNDS - 1) s = a.next(a.pick(s, target), ad);
    return { key: row[9], kind: row[1], deal: [target, ...options] };
  });
}
for (const [draw, count, gap, digest] of [
  [prices, 332, 3, '7100ff0faef9cc05e3e2'],
  [photos, 277, 5, '49fb6adc79a24170799c'],
] as const) {
  test(draw.name + ' keep every 2026 deal and choice in order', () => {
    const deals = Array.from({ length: 365 }, (_, day) => draw(day).map((r) => r.deal)).flat();
    expect(createHash('sha256').update(JSON.stringify(deals)).digest('hex').slice(0, 20)).toBe(
      digest,
    );
  });
  test(draw.name + ' visit the whole deck once per cycle and space categories across wraps', () => {
    const first = draw(365);
    const seen = new Set<string>(),
      last = new Map<string, number>(),
      recent: string[] = [];
    let min = Infinity,
      cycles = 0;
    for (let day = 365; day < 365 + 5844; day++) {
      for (const { key, kind } of draw(day)) {
        if (recent.includes(kind)) throw new Error('Repeated ' + kind + ' on day ' + day);
        recent.push(kind);
        if (recent.length === gap) recent.shift();
        if (seen.has(key)) throw new Error('Repeated ' + key + ' in cycle ' + cycles);
        seen.add(key);
        if (seen.size === count) {
          seen.clear();
          cycles++;
        }
        min = Math.min(min, day - (last.get(key) ?? -Infinity));
        last.set(key, day);
      }
    }
    expect(last.size).toBe(count);
    expect(cycles).toBeGreaterThan(100);
    expect(min).toBeGreaterThanOrEqual(28);
    expect(draw(365)).toEqual(first);
  });
}
