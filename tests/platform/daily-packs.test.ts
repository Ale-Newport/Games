import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { ROADMAP } from '../../src/data/roadmap';
import { calendarGames, challengeParams, packFor } from '../../src/games/shared/daily/packs';
import wdi from '../../src/games/shared/stats/wdi.json';
import type { StatsData } from '../../src/games/shared/stats/stats';
import objects from '../../src/games/size-sense/objects.json';
import type { SizeData } from '../../src/games/size-sense/engine';
import questions from '../../src/games/order-of-magnitude/questions.json';
import type { MagnitudeData } from '../../src/games/order-of-magnitude/engine';
import { newDaily as deal231 } from '../../src/games/graph-forecast/engine';
import { newDaily as deal232 } from '../../src/games/size-sense/engine';
import { newDaily as deal233 } from '../../src/games/order-of-magnitude/engine';
import { newDaily as deal234 } from '../../src/games/rough-guess/engine';
import { BANK as data234 } from '../../src/games/rough-guess/ai-adapter';
import { newDaily as deal235 } from '../../src/games/closest-call/engine';
import { BANK as data235 } from '../../src/games/closest-call/ai-adapter';
import { newDaily as deal236 } from '../../src/games/plot-the-point/engine';
import { newDaily as deal237 } from '../../src/games/price-check/engine';
import { DATA as data237 } from '../../src/games/price-check/ai-adapter';
import { newDaily as deal238 } from '../../src/games/clue-ladder/engine';
import { BANK as data238 } from '../../src/games/clue-ladder/ai-adapter';
import { newDaily as deal239 } from '../../src/games/year-guess/engine';
import { DATA as data239 } from '../../src/games/year-guess/ai-adapter';
import { newDaily as deal240 } from '../../src/games/one-star-landmarks/engine';
import { DATA as data240 } from '../../src/games/one-star-landmarks/ai-adapter';
import { newDaily as deal241 } from '../../src/games/fact-match/engine';
import { BANK as data241 } from '../../src/games/fact-match/ai-adapter';
import { newDaily as deal242 } from '../../src/games/aerial-eye/engine';
import { DATA as data242 } from '../../src/games/aerial-eye/ai-adapter';
import { newDaily as deal243 } from '../../src/games/number-line/engine';
import { DATA as data243 } from '../../src/games/number-line/ai-adapter';
import { newDaily as deal244 } from '../../src/games/trend-draw/engine';
import { DATA as data244 } from '../../src/games/trend-draw/ai-adapter';
import { newDaily as deal245 } from '../../src/games/gap-graph/engine';
import { DATA as data245 } from '../../src/games/gap-graph/ai-adapter';
import { newDaily as deal246 } from '../../src/games/equation-guess/engine';
import { DATA as data246 } from '../../src/games/equation-guess/ai-adapter';

it('registers the dated titles and keeps other challenge formats independent', () => {
  expect(calendarGames).toEqual(
    new Set(
      ROADMAP.filter(
        (g) => [206, 207, 209, 211, 212].includes(g.number) || (g.number >= 231 && g.number <= 246),
      ).map((g) => g.id),
    ),
  );
  expect(packFor('scale-shift', 0)).toBeUndefined();
});

// Pin the language-independent deal, including RNG state for continuing after reload.
function openings(day: number) {
  return {
    'graph-forecast': deal231(wdi as unknown as StatsData, day),
    'size-sense': deal232(objects as unknown as SizeData, day),
    'order-of-magnitude': deal233(questions as unknown as MagnitudeData, day),
    'rough-guess': deal234(data234, day),
    'closest-call': deal235(data235, day, 'Player'),
    'plot-the-point': deal236(wdi as unknown as StatsData, day),
    'price-check': deal237(data237, day),
    'clue-ladder': deal238(data238, day),
    'year-guess': deal239(data239, day),
    'one-star-landmarks': deal240(data240, day),
    'fact-match': deal241(data241, day),
    'aerial-eye': deal242(data242, day),
    'number-line': deal243(data243, day),
    'trend-draw': deal244(data244, day),
    'gap-graph': deal245(data245, day),
    'equation-guess': deal246(data246, day),
  };
}
it('pins all sixteen original openings at launch and the last day of 2026', () => {
  const first = openings(0),
    last = openings(364);
  const frozen = Object.keys(first).map((id) => {
    const key = id as keyof typeof first;
    const digest = createHash('sha256')
      .update(JSON.stringify([first[key], last[key]]))
      .digest('hex')
      .slice(0, 20);
    return [id, packFor(id, 364), digest];
  });
  expect(frozen).toMatchInlineSnapshot(`
    [
      [
        "graph-forecast",
        "1",
        "ce64a84d681a7973b26f",
      ],
      [
        "size-sense",
        "1",
        "a151f4b25541669640e1",
      ],
      [
        "order-of-magnitude",
        "1",
        "a44668db4e58334aeed5",
      ],
      [
        "rough-guess",
        "1",
        "125a776524820c3aa449",
      ],
      [
        "closest-call",
        "1",
        "0c290b511537cfab32af",
      ],
      [
        "plot-the-point",
        "1",
        "6e280ceeba1f41e4214c",
      ],
      [
        "price-check",
        "1",
        "f535ff8f5d06bf790b79",
      ],
      [
        "clue-ladder",
        "1",
        "8b0e45393b15e61350ed",
      ],
      [
        "year-guess",
        "1",
        "7b0b2713b3240bc91d22",
      ],
      [
        "one-star-landmarks",
        "1",
        "38ef144ff4a700451807",
      ],
      [
        "fact-match",
        "1",
        "2ea4fcf10649cda669de",
      ],
      [
        "aerial-eye",
        "1",
        "9f52e521e1a23e9c2a58",
      ],
      [
        "number-line",
        "1",
        "8ef75a25c8b5c8b1c023",
      ],
      [
        "trend-draw",
        "1",
        "257733ae4890ccb1cc08",
      ],
      [
        "gap-graph",
        "1",
        "ed06602a6b382a32011a",
      ],
      [
        "equation-guess",
        "1",
        "cce75a7922fddbdcf1d5",
      ],
    ]
  `);
});

it('switches the landmark and scatter links at the first day of 2027', () => {
  expect(challengeParams('one-star-landmarks', 364)).toEqual({
    challengeDate: '2026-12-31',
    pack: '1',
  });
  expect(challengeParams('one-star-landmarks', 365)).toEqual({
    challengeDate: '2027-01-01',
    pack: '2',
  });
  expect(packFor('plot-the-point', 364)).toBe('1');
  expect(packFor('plot-the-point', 365)).toBe('2');
  expect(challengeParams('word-rank', 365, 'es')).toEqual({
    challengeDate: '2027-01-01',
    pack: '1',
    wordLang: 'es',
  });
});
