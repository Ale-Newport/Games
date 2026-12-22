import { expect, it } from 'vitest';
import { DATA } from '../ai-adapter';
import { current, eraOf, guess, isSession, newDaily, next, pool } from '../engine';
import { BLOCK_DAYS, calendarEras, cohort, cohortCounts } from '../calendar';

function play(day: number) {
  let s = newDaily(DATA, day);
  const ids: number[] = [];
  for (let n = 0; n < 5; n++) {
    const id = current(s).event;
    ids.push(id);
    const answer = DATA.events[id]![1];
    const era = eraOf(answer);
    if ((era === 'medieval' ? 'ancient' : era) !== s.plan[n])
      throw new Error('wrong era on ' + day);
    s = guess(s, DATA, answer);
    if (n < 4) s = next(s, DATA);
  }
  if (s.total !== 500 || s.status !== 'done') throw new Error('incomplete deal on ' + day);
  return ids;
}

it('has enough cards even if earlier eras exclude the largest kinds on the last day', () => {
  const eligible = pool(DATA, 'normal', 'all', 'all');
  for (const [position, count] of cohortCounts.entries()) {
    const seen = new Set<number>();
    for (let block = 0; block < count; block++) {
      const sizes = new Map<number, number>();
      const cards = cohort(DATA, eligible, eraOf, position, block);
      for (const id of cards) {
        if (seen.has(id)) throw new Error('duplicate in adjacent cohorts');
        seen.add(id);
        const kind = DATA.events[id]![0];
        sizes.set(kind, (sizes.get(kind) ?? 0) + 1);
      }
      const remaining = [...sizes.values()]
        .sort((a, b) => b - a)
        .slice(position)
        .reduce((a, b) => a + b, 0);
      expect(remaining, calendarEras[position]).toBeGreaterThanOrEqual(BLOCK_DAYS);
    }
  }
});

it('keeps five kinds per day and separates every recurrence across four leap cycles', () => {
  const last = new Map<number, number>();
  const kinds = new Set<number>();
  for (let day = 365; day < 365 + 4 * 1461; day++) {
    const ids = play(day);
    const types = new Set(ids.map((id) => DATA.events[id]![0]));
    if (types.size !== 5) throw new Error('repeated kind on day ' + day);
    for (const kind of types) kinds.add(kind);
    for (const id of ids) {
      if (day - (last.get(id) ?? -Infinity) <= 108) throw new Error('early repeat on day ' + day);
      last.set(id, day);
    }
    if (day === 729) expect(last.size).toBe(1337);
  }
  expect(kinds.size).toBe(13);
});

it('reconstructs the same deal after an unrelated date is opened and a saved run resumes', () => {
  const deal = play(365);
  let s = newDaily(DATA, 365);
  expect(isSession(s, DATA)).toBe(true);
  expect(isSession({ ...s, calendar: 3 }, DATA)).toBe(false);
  expect(isSession({ ...s, plan: ['ancient', 'medieval', 'early', 'c19', 'modern'] }, DATA)).toBe(
    false,
  );
  expect(isSession({ ...s, plan: [] }, DATA)).toBe(false);
  expect(isSession({ ...s, day: 364 }, DATA)).toBe(false);
  for (let i = 0; i < 5; i++) {
    play(5000 + i * 127);
    expect(current(s).event).toBe(deal[i]);
    s = guess(s, DATA, 1789);
    if (i < 4) s = next(JSON.parse(JSON.stringify(s)), DATA, new Set(deal));
  }
});
