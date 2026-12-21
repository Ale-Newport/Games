import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  newGame,
  confirmRound,
  isValidState,
  submitList,
} from '../../src/games/category-letters/engine';

// Captured from 57 categories at b302353. The unversioned case starts from
// the same first round to isolate the older continuation shuffle at rounds 2–5.
it.each([
  ['en', 1, '49b40f1337079ef80032137a9cba9f26c3aa70bcc378666fc6e510818efc4640'],
  ['es', 1, 'da224ea1185fcf0783bd626963728b5c89e0b7a8cc748db10dfb8fae1da0bd16'],
  ['en', undefined, '410ee342cbe4a49f6cb2875e21cba9b8da6ee7dfe75d4dc2d97761535d11ccf9'],
  ['es', undefined, '8e30e038feffc704d3b623ad4d8210899895c4aa77b5e290d6c3f1cbb3e8a46b'],
] as const)(
  'preserves %s legacy letters, categories and bot answers for version %s',
  (lang, version, expected) => {
    let s = newGame({ ...DEFAULT_SETTINGS, lang, rounds: 5, bots: 3, skill: 'hard', size: 12 }, 42);
    if (!version) delete s.dealVersion;
    while (s.phase !== 'done') {
      const restored: unknown = JSON.parse(JSON.stringify(s));
      if (!isValidState(restored)) throw new Error('Rejected historical table');
      s = confirmRound(submitList(restored, []));
    }
    expect(createHash('sha256').update(JSON.stringify(s.rounds)).digest('hex')).toBe(expected);
  },
);
