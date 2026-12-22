import { expect, it } from 'vitest';
import { challengeParams, readOptions } from '../../shared/arcade/Challenge';
import { DECKS, DRAW_OPTIONS } from '../decks';
import { newGame, ROUNDS, wordName, WORDS } from '../engine';
import { CLASSES } from '../../shared/doodle/doodle';

it('covers every trained label once and preserves the classic seed order', () => {
  const groups = Object.entries(DECKS).filter(([id]) => id !== 'mix');
  const labels = groups.flatMap(([, words]) => [...words]);
  expect(labels.sort()).toEqual([...CLASSES].sort());
  expect(newGame(11, DECKS.mix).words).toEqual([
    'hamburger',
    'fish',
    'rabbit',
    'tree',
    'cup',
    'lightning',
  ]);
  expect(WORDS).toEqual(DECKS.mix);
  expect(
    readOptions(DRAW_OPTIONS, { arena: '1', deal: '11', opt_deck: 'bad', opt_pace: 'unknown' }),
  ).toEqual({ deck: 'mix', pace: 'clock' });
  for (const [deck, pool] of groups) {
    expect(pool.length).toBeGreaterThan(ROUNDS);
    const seen = new Set<string>();
    for (let seed = 1; seed <= 50; seed++) {
      const { words } = newGame(seed, pool);
      expect(new Set(words).size).toBe(ROUNDS);
      for (const word of words) {
        seen.add(word);
        for (const lang of ['en', 'es'] as const)
          expect(wordName(word, lang).length).toBeGreaterThan(0);
      }
      const invite = challengeParams(
        DRAW_OPTIONS,
        { deck, pace: 'practice', other: 'private' },
        seed,
      );
      expect(readOptions(DRAW_OPTIONS, invite)).toEqual({ deck, pace: 'practice' });
      expect(Object.keys(invite).sort()).toEqual(['arena', 'deal', 'opt_deck', 'opt_pace']);
    }
    expect([...seen].sort()).toEqual([...pool].sort());
  }
});
