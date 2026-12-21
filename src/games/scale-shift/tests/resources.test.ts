import { describe, it, expect } from 'vitest';
import { DIFFICULTIES, TOPICS } from '../../order-of-magnitude/engine';
import { bank, PACK_SIZE, describeQuestion } from '../questions';
import { deal, invitation, trioCode, packOf, daily, isRun, calculate, valid } from '../engine';

describe('Resource planning', () => {
  it('gives each existing source a distinct bilingual calculation with a reproducible answer', () => {
    expect(PACK_SIZE).toBe(5008);
    expect(bank).toHaveLength(2 * PACK_SIZE);
    const prompts = { en: new Set<string>(), es: new Set<string>() };
    for (let i = 0; i < PACK_SIZE; i++) {
      const first = bank[i]!,
        second = bank[i + PACK_SIZE]!;
      if (second.url !== first.url || second.base !== first.base || !valid(second.answer))
        throw Error(second.id);
      for (const locale of ['en', 'es'] as const) {
        const scenario = describeQuestion(second, locale);
        if (describeQuestion(first, locale).prompt === scenario.prompt) throw Error(second.id);
        prompts[locale].add(scenario.prompt);
        const expression = scenario.method
          .slice(scenario.method.search(/[×÷]/))
          .replaceAll(' ', '');
        const ratio = calculate('1' + expression);
        if (!ratio || Math.abs((ratio * second.base) / second.answer - 1) > 1e-10)
          throw Error(second.id + ' ' + expression);
      }
    }
    expect([prompts.en.size, prompts.es.size]).toEqual([17, 17]);
  });
  it('keeps classic invitations, history and daily indices separate', () => {
    expect(invitation('v1-0-1-2')?.ids).toEqual([0, 1, 2]);
    expect(invitation('v2-0-1-2')?.ids).toEqual([5008, 5009, 5010]);
    for (const bad of ['v1-5008-1-2', 'v2-0-5008-2', 'v2-2-2-3', 'v3-1-2-3'])
      expect(invitation(bad)).toBeNull();
    expect(isRun({ ids: [0, 1, 5008], guesses: [] })).toBe(false);
    for (let day = 0; day < 730; day++) expect(packOf(daily(day))).toBe('v1');
    for (const topic of TOPICS)
      for (const level of DIFFICULTIES) {
        const legacy = deal(42, topic, level);
        const run = deal(42, topic, level, legacy.ids, 'v2');
        expect(packOf(run)).toBe('v2');
        expect(invitation(trioCode(run))).toEqual(run);
        expect(new Set(run.ids.map((i) => describeQuestion(bank[i]!, 'en').prompt)).size).toBe(3);
        expect(deal(42, topic, level, run.ids)).toEqual(legacy);
        const history = legacy.ids.concat(run.ids);
        expect(
          deal(42, topic, level, history, 'v2').ids.every(
            (i) => i >= PACK_SIZE && !history.includes(i),
          ),
        ).toBe(true);
      }
    const exhausted = Array.from({ length: bank.length }, (_, i) => i);
    expect(deal(1, 'all', 'hard', exhausted, 'v2').ids).toEqual([5008, 5009, 5010]);
  });
});
