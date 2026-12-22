import { expect, it } from 'vitest';
import { SCENES } from '../scenes';
import { newGame, round } from '../engine';
import { partyLines, seatBots, type LineQueues } from '../partyLines';

it('cycles through all local lines for mixed-size tables without remembering human captions', () => {
  const queues: LineQueues = new Map();
  for (const lang of ['en', 'es'] as const) {
    const all = SCENES.flatMap((sc) => partyLines(sc.id, lang));
    expect(new Set(all).size).toBe(192);
    for (const sc of SCENES) {
      const bank = partyLines(sc.id, lang);
      expect(bank).toHaveLength(12);
      for (const text of bank)
        expect(text.trim() === text && text.length <= 90 && text.length > 6, text).toBe(true);
      const draws: string[] = [];
      for (const n of [6, 6, 5, 4, 6, 3, 6]) {
        const initial = newGame(lang, ['Player'], n, 3, 29);
        const s = { ...initial, history: [{ ...round(initial), scene: sc.id }] };
        const result = seatBots(s, queues);
        expect(round(result).captions[0]).toBeNull();
        const lines = round(result).captions.slice(1) as string[];
        expect(new Set(lines).size).toBe(n);
        draws.push(...lines);
        expect(seatBots(result, queues)).toBe(result);
      }
      for (let i = 0; i < 36; i += 12)
        expect(new Set(draws.slice(i, i + 12))).toEqual(new Set(bank));
    }
  }
  expect(queues.size).toBe(32);
});
