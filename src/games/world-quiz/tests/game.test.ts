import { positions } from '../../shared/quiz/QuizMap';
import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import {
  clickCountry,
  currentItem,
  foundCount,
  featuredQuiz,
  normalize,
  newAttempt,
  total,
  typeAnswer,
} from '../../shared/quiz/engine';
import { env } from '../ai-adapter';
import { worldAchievements } from '../Game';
import { QUIZZES, SOVEREIGN } from '../quizzes';

const quiz = (id: string) => QUIZZES.find((q) => q.id === id)!;

describe('World Quiz bank', () => {
  it('has 30 quizzes over 196 sovereign countries', () => {
    expect(QUIZZES).toHaveLength(30);
    expect(SOVEREIGN).toHaveLength(196);
    expect(total(quiz('countries-world'))).toBe(196);
    expect(total(quiz('flags-world'))).toBe(196);
    const continents = ['eu', 'as', 'af', 'na', 'sa', 'oc'].map((c) =>
      total(quiz(`countries-${c}`)),
    );
    expect(continents.reduce((a, b) => a + b, 0)).toBe(196);
  });

  it('accepts every country and capital by name in both languages', () => {
    for (const q of QUIZZES.filter((x) => x.format !== 'map-click' && x.format !== 'slideshow'))
      for (const lang of ['en', 'es'] as const) {
        let s = newAttempt(q, lang, 1);
        for (const it of q.items) s = typeAnswer(q, s, it.display[lang]).state;
        expect(s.status, `${q.id} ${lang}`).toBe('won');
      }
  });

  it('accepts common alternative names', () => {
    const q = quiz('countries-world');
    let s = newAttempt(q, 'en', 1);
    for (const w of ['USA', 'Holland', 'Burma', 'Ivory Coast', 'UK', 'eeuu'])
      s = typeAnswer(q, s, w).state;
    expect(foundCount(q, s)).toBe(5);
    const c = quiz('capitals-americas');
    let t = newAttempt(c, 'es', 1);
    t = typeAnswer(c, t, 'Washington').state;
    t = typeAnswer(c, t, 'La Paz').state;
    expect(foundCount(c, t)).toBe(2);
  });

  it('runs a map-click quiz by country code', () => {
    const q = quiz('click-eu');
    let s = newAttempt(q, 'en', 4);
    const target = q.items[currentItem(q, s)!]!.iso2!;
    s = clickCountry(q, s, target === 'FR' ? 'ES' : 'FR').state;
    expect(s.wrong).toBe(1);
    s = clickCountry(q, s, target).state;
    expect(foundCount(q, s)).toBe(1);
    while (s.status === 'playing') s = clickCountry(q, s, q.items[currentItem(q, s)!]!.iso2!).state;
    const got: string[] = [];
    worldAchievements(q, s, (id) => got.push(id), {});
    expect(got).toContain('perfect');
    expect(got).not.toContain('sharp-shooter');
  });
});

describeAdapterContract(env, {
  configs: [
    undefined,
    { quiz: 'click-americas', lang: 'es' },
    { quiz: 'flags-eu' },
    { quiz: 'capitals-oc' },
  ],
  playouts: 2,
  maxSteps: 400,
  illegalActions: () => ['a:-1', 'a:9999', 'pass' as never],
});

it('covers every flag in regional play and accepts both languages for all new slides', () => {
  expect(featuredQuiz(QUIZZES, 20260101).id).toBe('capitals-eu');
  expect(featuredQuiz(QUIZZES, 20261231).id).toBe('click-eu');
  expect(new Set(QUIZZES.map((q) => q.id)).size).toBe(QUIZZES.length);
  const flags = QUIZZES.filter((q) => q.id.startsWith('flags-') && q.id !== 'flags-world').flatMap(
    (q) => q.items.map((it) => it.iso2),
  );
  expect(flags.length).toBe(196);
  expect(new Set(flags).size).toBe(196);
  const extras = QUIZZES.filter((q) => q.featuredFrom);
  expect(extras).toHaveLength(9);
  for (const q of extras) {
    expect(q.items.length).toBeGreaterThan(5);
    for (const lang of ['en', 'es'] as const) {
      let s = newAttempt(q, lang, 32);
      const hints = new Set<string>();
      for (let i = 0; i < q.items.length; i++) {
        const it = q.items[currentItem(q, s)!]!;
        if (q.id.startsWith('from-capital-')) {
          const clue = normalize(it.hint![lang]);
          expect(clue).not.toContain(normalize(it.display[lang]));
          expect(hints.has(clue), clue).toBe(false);
          hints.add(clue);
        }
        s = typeAnswer(q, s, it.display[lang]).state;
      }
      expect(s.status, q.id).toBe('won');
    }
  }
  expect(extras.map((q) => [q.id, q.items.length])).toMatchInlineSnapshot(`
    [
      [
        "flags-af",
        54,
      ],
      [
        "flags-as",
        48,
      ],
      [
        "flags-oc",
        13,
      ],
      [
        "from-capital-eu",
        41,
      ],
      [
        "from-capital-as",
        46,
      ],
      [
        "from-capital-af",
        52,
      ],
      [
        "from-capital-na",
        19,
      ],
      [
        "from-capital-sa",
        11,
      ],
      [
        "from-capital-oc",
        13,
      ],
    ]
  `);
});

it('has a selectable coordinate for each remaining country across all four click maps', () => {
  const maps = QUIZZES.filter((q) => q.format === 'map-click');
  expect(maps).toHaveLength(4);
  for (const q of maps) {
    const points = positions(q);
    expect(new Set(points.map((p) => p.id)).size).toBe(total(q));
    expect(
      points.every(
        ({ lon, lat }, i) =>
          Number.isFinite(lat) && Number.isFinite(lon) && (!i || points[i - 1]!.lon <= lon),
      ),
    ).toBe(true);
    let s = newAttempt(q, 'es', 34);
    while (s.status === 'playing') {
      const id = q.items[currentItem(q, s)!]!.iso2;
      const point = points.find((p) => p.id === id)!;
      s = clickCountry(q, s, point.id).state;
    }
    expect(s.status).toBe('won');
  }
});
