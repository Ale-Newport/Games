import { it, expect } from 'vitest';
import { createTestServices } from '../../src/core/game-engine/test-services';
import {
  dateOf,
  localDay,
  readDate,
  practiceServices,
} from '../../src/games/shared/daily/calendar';

it('round trips local challenge dates and rejects impossible or future days', () => {
  expect(localDay(new Date(2026, 0, 1, 23, 59))).toBe(0);
  for (let day = 0; day < 1500; day++) expect(readDate(dateOf(day), day)).toBe(day);
  for (const bad of [
    '2026-02-29',
    '2026-13-01',
    '2026-1-2',
    '2025-12-31',
    '2027-01-01',
    '2026-01-01Z',
  ])
    expect(readDate(bad, 364)).toBeNull();
});
it('practice cannot read or replace a live slot, grant awards or post a result', async () => {
  const original = { score: 44 };
  const fake = createTestServices({}, original);
  const services = practiceServices(fake.services);
  const slot = services.saveSlot({ schema: 1, validate: (v): v is typeof original => !!v });
  expect(await slot.load()).toBeNull();
  await slot.save({ score: 10 });
  await slot.clear();
  services.recordResult({ outcome: 'complete', score: 10 });
  services.unlockAchievement('first');
  expect(fake.getSaved()).toEqual(original);
  expect(fake.calls).toMatchObject({ results: [], saves: [], achievements: [] });
});
