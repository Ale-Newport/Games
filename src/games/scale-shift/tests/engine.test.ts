import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { expect, it } from 'vitest';
import { env } from '../ai-adapter';
import { bank, describeQuestion } from '../questions';
import {
  calculate,
  daily,
  deal,
  factor,
  invitation,
  score,
  submit,
  isSaved,
  empty,
} from '../engine';
import { TOPICS, DIFFICULTIES } from '../../order-of-magnitude/engine';
describeAdapterContract(env, { playouts: 6, maxSteps: 3, illegalActions: () => [-1, 0, Infinity] });
it('validates each reference, both prompts and every difficulty pool', () => {
  expect(bank.length).toBeGreaterThan(4500);
  expect(new Set(bank.map((q) => q.id)).size).toBe(bank.length);
  expect(new Set(bank.map((q) => q.kind)).size).toBe(15);
  for (const q of bank) {
    if (
      !q.url.match(/\/Q\d+$|indicator\/[A-Z.0-9]+\?locations=[A-Z]{3}$/) ||
      !(q.answer > 0 && q.answer <= 1e18) ||
      q.base <= 0
    )
      throw Error(q.id);
    for (const lang of ['en', 'es'] as const)
      if (!q.subject[lang] || !Object.values(describeQuestion(q, lang)).every(Boolean))
        throw Error(q.id);
  }
  for (const topic of TOPICS)
    for (const level of DIFFICULTIES) {
      const r = deal(42, topic, level);
      expect(deal(42, topic, level, r.ids).ids.some((i) => r.ids.includes(i))).toBe(false);
    }
});
it('deals the same trio across clients without repeats in the first year', () => {
  const ids = new Set<number>();
  for (let i = 0; i < 365; i++) {
    const r = daily(i);
    expect(r).toEqual(daily(i));
    expect(invitation('v1-' + r.ids.join('-'))).toEqual(r);
    r.ids.forEach((id) => ids.add(id));
  }
  expect(ids.size).toBe(1095);
  expect(invitation('v1-1-2-2')).toBeNull();
  expect(isSaved({ ...empty, days: { 1: daily(2) } })).toBe(false);
});
it('scores exact, over and under with one lock per round', () => {
  let r = daily(0);
  for (const [i, k] of [1, 2, 0.5].entries()) {
    r = submit(r, i, bank[r.ids[i]!]!.answer * k);
    expect(submit(r, i, 3)).toBe(r);
  }
  expect(score(r)).toBeCloseTo(5 / 3);
  expect(factor(10, 100)).toBe(10);
  expect(() => factor(Infinity, 1)).toThrow();
});
it('parses safe arithmetic and rejects malformed or extreme inputs', () => {
  expect(calculate('(1,5+2)*4÷2')).toBe(7);
  expect(calculate('1e6+4*5')).toBe(1000020);
  for (const v of [
    '0',
    '-1',
    '1/0',
    'Infinity',
    '1e19',
    '1e-10',
    '1;alert(1)',
    '2(2)',
    '1,2.3',
    '1+',
    '()',
  ])
    expect(calculate(v)).toBeNull();
});

it('pins the source order used by v1 invitations and saves', async () => {
  const { readFile } = await import('node:fs/promises');
  const { createHash } = await import('node:crypto');
  const raw = await readFile(new URL('../../order-of-magnitude/questions.json', import.meta.url));
  expect(createHash('sha256').update(raw).digest('hex')).toBe(
    '7e3a893f6b42d13a490356f9c7c0b0258887d6d33f2774f4b4451f704f0cc17b',
  );
});
