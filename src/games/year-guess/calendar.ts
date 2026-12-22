import { YEAR_PACK_TWO } from '../shared/daily/packs';
import { Rng } from '../../core/game-engine/random';
import type { Era, EventData } from './engine';

// The source date needs a more specific or verifiable event before these
// rows can return to the calendar. Do not delete saved indices.
export const excludedDiscoveries: ReadonlySet<string> = new Set([
  'Q11472', // Paper
  'Q650', // Fluorine
  'Q618', // Boron
  'Q1386', // Praseodymium
  'Q36359', // Hammurabi
  'Q12757', // Internal combustion engine
  'Q83152', // Coulomb’s law
  'Q228036', // Caesarean section
  'Q172587', // Stainless steel
  'Q191667', // Hydroponics
]);

export const calendarEras = ['ancient', 'early', 'c19', 'c20', 'modern'] as const;
// Separate cohorts keep subjects from recurring for at least 108 intervening
// days, even at block boundaries. Later eras have room for more cohorts.
export const cohortCounts = [3, 3, 4, 4, 8] as const;
export const BLOCK_DAYS = 54;
const cache = new WeakMap<EventData, { block: number; deals: Map<Era, number[]> }>();

// Build a fixed-size block directly from the requested day. The oldest
// period has the fewest subjects, so let it choose before the others.
// Presentation order is shuffled separately by the existing daily seed.
export function calendarEvent(
  data: EventData,
  eligible: number[],
  eraOf: (year: number) => Era,
  day: number,
  era: Era,
) {
  const block = Math.floor((day - YEAR_PACK_TWO) / BLOCK_DAYS);
  let hit = cache.get(data);
  if (!hit || hit.block !== block) {
    const deals = new Map<Era, number[]>();
    const used = Array.from({ length: BLOCK_DAYS }, () => new Set<number>());
    for (const [position, period] of calendarEras.entries()) {
      const candidates = cohort(data, eligible, eraOf, position, block);
      const bag = new Rng(Math.imul(block + 1, 0x9e3779b9) ^ position).shuffle(candidates);
      const order = used.map((kinds) => {
        const at = bag.findIndex((i) => !kinds.has(data.events[i]![0]));
        if (at < 0) throw new Error('Insufficient Year Guess events for ' + period);
        const event = bag.splice(at, 1)[0]!;
        kinds.add(data.events[event]![0]);
        return event;
      });
      deals.set(period, order);
    }
    hit = { block, deals };
    cache.set(data, hit);
  }
  return hit.deals.get(era)![(day - YEAR_PACK_TWO) % BLOCK_DAYS]!;
}

export function cohort(
  data: EventData,
  eligible: number[],
  eraOf: (year: number) => Era,
  position: number,
  block: number,
) {
  const period = calendarEras[position];
  const count = cohortCounts[position]!;
  // Deal round-robin within each kind so no cohort is dominated by
  // consecutive rows of one kind in the original snapshot.
  return eligible
    .filter((i) => {
      const [, year, , , , , id] = data.events[i]!;
      const e = eraOf(year);
      return (
        (e === period || (period === 'ancient' && e === 'medieval')) && !excludedDiscoveries.has(id)
      );
    })
    .filter((_, i) => i % count === block % count);
}
