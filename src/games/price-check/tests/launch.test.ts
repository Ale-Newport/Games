import { expect, it } from 'vitest';
import { DATA } from '../ai-adapter';
import { current, guess, itemAt, next, scale, shareText } from '../engine';
import { launchDeck, readLaunch, SETS } from '../launch';

it('rejects malformed or unknown sets, including overflowing seeds', () => {
  for (const bad of [
    '2-3-0',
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
      expect(readLaunch(deck.code)).toEqual({ seed, set });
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
