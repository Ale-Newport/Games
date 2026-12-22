import { expect, it } from 'vitest';
import { additions } from '../aliases';
import {
  ALL_SHEETS,
  decodeRun,
  encodeRun,
  matchAnswer,
  normalize,
  dailyPrompts,
  currentPrompt,
  isValidSurveyState,
  sheetById,
  randomPrompts,
} from '../engine';
import { EXTRA_SHEETS } from '../extra-sheets';
import { reviewedSheet } from '../revisions';
import { BANDS, SHEETS } from '../sheets';

it('resolves all listed spellings and new forms to one entry across languages', () => {
  let added = 0;
  let total = 0;
  const sources = [...SHEETS.map(reviewedSheet), ...EXTRA_SHEETS];
  for (const [index, s] of sources.entries()) {
    const sh = ALL_SHEETS[index]!;
    const old = sheetById(s.id);
    expect(sh.entries.map(({ name, band }) => ({ name, band }))).toEqual(
      old.entries.map(({ name, band }) => ({ name, band })),
    );
    let entry = 0;
    for (const band of BANDS)
      for (const item of s[band].split(';').filter(Boolean)) {
        const name = sh.entries[entry]!.name.en;
        const extra =
          additions[s.id]?.[name]?.flatMap((pair) => pair.split('/')).filter(Boolean) ?? [];
        added += extra.length;
        const originals = item
          .split(/[|/]/)
          .filter(
            (k) =>
              !(s.id === 'house-room' && name === 'scullery' && k === 'office') &&
              !(s.id === 'furniture' && name === 'chaise longue' && k === 'diván'),
          );
        for (const spelling of [...originals, ...extra]) {
          total++;
          for (const lang of ['en', 'es'] as const) {
            const match = matchAnswer(sh, spelling, lang);
            if (match?.entry !== entry || match.fuzzy)
              throw new Error([s.id, lang, name, spelling].join('/'));
          }
        }
        entry++;
      }
  }
  expect(added).toBe(92);
  expect(total).toBe(6020);
});

it('declines ambiguous single-letter omissions in both languages', () => {
  let ties = 0;
  for (const s of ALL_SHEETS) {
    const exact = new Set(s.entries.flatMap((e) => [...e.keys.en, ...e.keys.es]));
    for (const lang of ['en', 'es'] as const) {
      const errors = new Map<string, Set<number>>();
      s.entries.forEach((e, i) => {
        for (const k of e.keys[lang])
          for (let n = 0; n < k.length; n++) {
            const query = k.slice(0, n) + k.slice(n + 1);
            if (query.length < 5 || exact.has(query) || normalize(query) !== query) continue;
            if (!errors.has(query)) errors.set(query, new Set());
            errors.get(query)!.add(i);
          }
      });
      for (const [query, candidates] of errors)
        if (candidates.size > 1) {
          ties++;
          expect(matchAnswer(s, query, lang), query).toBeNull();
        }
    }
  }
  expect(ties).toBeGreaterThanOrEqual(13);
});

it.each(['rare', 'common'] as const)(
  'preserves %s historical bands, rotation and v4 invitations',
  (polarity) => {
    const suffix = '-es-2-12-31-38-0-41-42-50';
    const prev = decodeRun('v3' + suffix, polarity)!;
    const next = decodeRun('v4' + suffix, polarity)!;
    expect(encodeRun(prev)).toBe('v3' + suffix);
    expect(encodeRun(next)).toBe('v4' + suffix);
    expect(prev.prompts.map(currentPrompt)).toEqual(next.prompts);
    expect(randomPrompts(300, prev.prompts)).toEqual(randomPrompts(300, next.prompts));
    for (const [idx, word, oldName, newName] of [
      [0, 'diván', 'chaise longue', 'divan'],
      [1, 'office', 'scullery', 'office'],
    ] as const) {
      const answer = (id: string) => {
        const s = sheetById(id);
        return s.entries[matchAnswer(s, word, 'es')!.entry]!.name.en;
      };
      expect(answer(prev.prompts[idx]!)).toBe(oldName);
      expect(answer(next.prompts[idx]!)).toBe(newName);
    }
    expect(isValidSurveyState(next)).toBe(true);
    expect(
      isValidSurveyState({ ...prev, prompts: [prev.prompts[0], ...next.prompts.slice(1)] }),
    ).toBe(false);
    expect(decodeRun('v4-en-2-12-31-38-0-41-42-51', polarity)).toBeNull();
    const twoWeeks = (start: number) =>
      Array.from({ length: 14 }, (_, i) => dailyPrompts(start + i, polarity)).flat();
    const old = twoWeeks(20270101);
    const now = twoWeeks(20270115);
    expect(old.some((id) => id.endsWith('-v4'))).toBe(false);
    expect(new Set(now)).toEqual(new Set(old.map(currentPrompt)));
    expect(new Set(now.filter((id) => id.endsWith('-v4'))).size).toBe(37);
  },
);
