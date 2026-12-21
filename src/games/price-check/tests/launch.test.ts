import { expect, it } from 'vitest';
import { DATA } from '../ai-adapter';
import { current, guess, itemAt, next, scale, shareText } from '../engine';
import { launchDeck, readLaunch, SETS } from '../launch';

it('rejects malformed or unknown sets, including overflowing seeds', () => {
  for (const bad of [
    '2-3-0',
    'g1-2-2',
    'g1-00-0',
    'g2-37-0',
    'g1-4294967296-1',
    'p1-2-2',
    'p1-01-0',
    'p2-5-1',
    '1-42-4',
    '1-00-0',
    '1-1.1-0',
    '1-4294967296-2',
    '1--1-0',
    '1-4-3&x=3',
  ])
    expect(readLaunch(bad)).toBeNull();
});
it.each([0, 37, 42, 4294967295])(
  'plays 24 launch prices once each across four sets from seed %i',
  (seed) => {
    const names = new Set<string>(),
      sources = new Set<string>();
    for (let set = 0; set < SETS; set++) {
      const deck = launchDeck(DATA, seed, set);
      const { data } = deck;
      expect(readLaunch(deck.code)).toEqual({ pack: '1', seed, set });
      const labels = [];
      let s = deck.session;
      for (;;) {
        const i = current(s).item;
        const it = itemAt(data, i);
        labels.push(it.name.en);
        names.add(it.name.en);
        expect(scale(data, it)).toEqual([0, 4]);
        expect(it.description.es).not.toBe(it.description.en);
        expect(it.price).toBeGreaterThan(1);
        expect(it.price).toBeLessThan(10000);
        expect(it.currency).toBe('USD');
        const url = deck.sources[i]!;
        expect(new URL(url).protocol).toBe('https:');
        sources.add(url);
        s = guess(s, data, it.price);
        if (s.status === 'done') break;
        s = next(s, data);
      }
      expect(s.total).toBe(600);
      for (const name of labels) expect(shareText(s, 'Launch')).not.toContain(name);
      if (seed === 37 && !set)
        expect(labels).toEqual([
          'Google Pixel Watch · LTE',
          'PlayStation 5 Digital Edition',
          'iPad · 16 GB',
          'Google Daydream View',
          'Google Pixel Watch · Wi-Fi',
          'iPhone 12 mini',
        ]);
    }
    expect(names.size).toBe(24);
    expect(sources.size).toBe(11);
  },
);

for (const pack of ['p1', 'g1'] as const) {
  it.each([0, 37, 42, 4294967295])(
    `plays both ${pack} sets without repeats for seed %i`,
    (seed) => {
      const names = new Set<string>(),
        sources = new Set<string>();
      for (const set of [0, 1]) {
        const deck = launchDeck(DATA, seed, set, pack);
        expect(readLaunch(deck.code)).toEqual({ pack, seed, set });
        expect(deck.sets).toBe(2);
        let s = deck.session;
        for (let j = 0; j < 6; j++) {
          const id = current(s).item;
          const it = itemAt(deck.data, id);
          expect(it.description.es).not.toBe(it.description.en);
          expect(it.currency).toBe('USD');
          names.add(it.name.en);
          const url = deck.sources[id]!;
          expect(new URL(url).protocol).toBe('https:');
          sources.add(url);
          s = guess(s, deck.data, it.price);
          if (j !== 5) s = next(s, deck.data);
        }
        expect(s.total).toBe(600);
      }
      expect(names.size).toBe(12);
      expect(sources.size).toBe(pack === 'p1' ? 10 : 6);
      expect(() => launchDeck(DATA, seed, 2, pack)).toThrow(RangeError);
    },
  );
}

it('links the two new accessory lines to their announcements independently of the older headsets and consoles', () => {
  const announcements = new Map<string, string>();
  for (const pack of ['1', 'p1', 'g1'] as const) {
    for (let i = 0; i < (pack === '1' ? 4 : 2); i++) {
      const deck = launchDeck(DATA, 37, i, pack);
      deck.data.items.forEach((row, index) => announcements.set(row[5], deck.sources[index]!));
    }
  }
  expect(announcements.get('PlayStation VR2')).toContain('playstation-vr2');
  expect(announcements.get('PS VR2 Sense · Charging Station')).toContain('playstation-vr2');
  expect(announcements.get('Xbox Stereo Headset')).toContain('stereo-headset');
  expect(announcements.get('Xbox Series S')).toContain('FACT-SHEET');
  expect(new Set(announcements.values()).size).toBe(27);
});
