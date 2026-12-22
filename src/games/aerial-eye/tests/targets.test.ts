import { expect, it } from 'vitest';
import { TARGETS, RADIUS, readFlight, points, flightTargets, fromScreen } from '../targets';
import places from '../places.json';
import credits from '../credits.json';

it('keeps the reviewed photos and prompts distinct, licensed and within the frame', () => {
  expect(TARGETS.length).toBe(15);
  for (const key of ['id', 'en', 'es'] as const)
    expect(new Set(TARGETS.map((t) => t[key])).size).toBe(15);
  for (const t of TARGETS) {
    expect(Math.max(t.width, t.height)).toBe(380);
    const p = places.find((row) => row[0] === t.id)!;
    const c = credits[t.id as keyof typeof credits];
    expect(c.file).toBe(p[9]);
    expect(['CC0', 'Public domain']).toContain(c.license);
    expect(Math.min(t.x, t.y, t.width - t.x, t.height - t.y)).toBeGreaterThanOrEqual(RADIUS);
    expect(points(t, t)).toBe(100);
    expect(points(t, { x: t.x - RADIUS, y: t.y })).toBe(100);
    expect(points(t, { x: t.x - 15, y: t.y })).toBe(99);
    expect(points(t, { x: t.x - 114, y: t.y })).toBe(0);
    for (const scale of [0.54, 1, 1.35]) {
      const b = { left: 34, top: 201, width: t.width * scale, height: t.height * scale };
      expect(fromScreen(t, b, b.left + t.x * scale, b.top + t.y * scale)).toEqual({
        x: t.x,
        y: t.y,
      });
      expect(fromScreen(t, b, 0, 5000)).toEqual({ x: 0, y: t.height });
    }
  }
});
it('deals every target once per seed across all three sets and rejects malformed URLs', () => {
  for (let seed = 0; seed < 256; seed++) {
    const photos = [0, 1, 2].flatMap((set) => flightTargets({ seed, set }));
    expect(new Set(photos.map((p) => p.id)).size).toBe(15);
  }
  expect(flightTargets(readFlight('1-37-0')!).map((t) => t.id)).toEqual([
    'Q116601',
    'Q144880',
    'Q697',
    'Q34020',
    'Q168714',
  ]);
  expect(readFlight('1-0-2')).toEqual({ seed: 0, set: 2 });
  for (const bad of ['1-0-3', '1-+3-1', '2-1-0', '1-4294967296-2', '1-03-1'])
    expect(readFlight(bad)).toBeUndefined();
});
