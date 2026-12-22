import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { ROADMAP } from '../../src/data/roadmap';
import { calendarGames, challengeParams, packFor } from '../../src/games/shared/daily/packs';
import wdi from '../../src/games/shared/stats/wdi.json';
import { seriesAt, entityAt, type StatsData } from '../../src/games/shared/stats/stats';
import objects from '../../src/games/size-sense/objects.json';
import type { SizeData } from '../../src/games/size-sense/engine';
import questions from '../../src/games/order-of-magnitude/questions.json';
import type { MagnitudeData } from '../../src/games/order-of-magnitude/engine';
import * as forecast from '../../src/games/graph-forecast/engine';
import * as size from '../../src/games/size-sense/engine';
import * as order from '../../src/games/order-of-magnitude/engine';
import * as rough from '../../src/games/rough-guess/engine';
import { BANK as data234 } from '../../src/games/rough-guess/ai-adapter';
import * as closest from '../../src/games/closest-call/engine';
import { BANK as data235 } from '../../src/games/closest-call/ai-adapter';
import * as plot from '../../src/games/plot-the-point/engine';
import * as price from '../../src/games/price-check/engine';
import { DATA as data237 } from '../../src/games/price-check/ai-adapter';
import * as ladder from '../../src/games/clue-ladder/engine';
import { BANK as data238 } from '../../src/games/clue-ladder/ai-adapter';
import * as year from '../../src/games/year-guess/engine';
import { DATA as data239 } from '../../src/games/year-guess/ai-adapter';
import * as stars from '../../src/games/one-star-landmarks/engine';
import { DATA as data240 } from '../../src/games/one-star-landmarks/ai-adapter';
import * as facts from '../../src/games/fact-match/engine';
import { BANK as data241 } from '../../src/games/fact-match/ai-adapter';
import * as aerial from '../../src/games/aerial-eye/engine';
import { DATA as data242 } from '../../src/games/aerial-eye/ai-adapter';
import * as line from '../../src/games/number-line/engine';
import { DATA as data243 } from '../../src/games/number-line/ai-adapter';
import * as trend from '../../src/games/trend-draw/engine';
import { DATA as data244 } from '../../src/games/trend-draw/ai-adapter';
import * as gap from '../../src/games/gap-graph/engine';
import { DATA as data245 } from '../../src/games/gap-graph/ai-adapter';
import * as equation from '../../src/games/equation-guess/engine';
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
    'graph-forecast': forecast.newDaily(wdi as unknown as StatsData, day),
    'size-sense': size.newDaily(objects as unknown as SizeData, day),
    'order-of-magnitude': order.newDaily(questions as unknown as MagnitudeData, day),
    'rough-guess': rough.newDaily(data234, day),
    'closest-call': closest.newDaily(data235, day, 'Player'),
    'plot-the-point': plot.newDaily(wdi as unknown as StatsData, day),
    'price-check': price.newDaily(data237, day),
    'clue-ladder': ladder.newDaily(data238, day),
    'year-guess': year.newDaily(data239, day),
    'one-star-landmarks': stars.newDaily(data240, day),
    'fact-match': facts.newDaily(data241, day),
    'aerial-eye': aerial.newDaily(data242, day),
    'number-line': line.newDaily(data243, day),
    'trend-draw': trend.newDaily(data244, day),
    'gap-graph': gap.newDaily(data245, day),
    'equation-guess': equation.newDaily(data246, day),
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

it('switches the landmark, size and scatter links at the first day of 2027', () => {
  expect(challengeParams('one-star-landmarks', 364)).toEqual({
    challengeDate: '2026-12-31',
    pack: '1',
  });
  expect(challengeParams('one-star-landmarks', 365)).toEqual({
    challengeDate: '2027-01-01',
    pack: '2',
  });
  expect(packFor('year-guess', 364)).toBe('1');
  expect(challengeParams('year-guess', 365)).toEqual({ challengeDate: '2027-01-01', pack: '2' });
  expect(packFor('size-sense', 364)).toBe('1');
  expect(packFor('size-sense', 365)).toBe('2');
  expect(packFor('size-sense', 729)).toBe('2');
  expect(packFor('size-sense', 730)).toBe('3');
  expect(packFor('plot-the-point', 364)).toBe('1');
  expect(packFor('plot-the-point', 365)).toBe('2');
  expect(challengeParams('word-rank', 365, 'es')).toEqual({
    challengeDate: '2027-01-01',
    pack: '1',
    wordLang: 'es',
  });
});

// Preserve complete source rows (including both languages), answers and RNG
// across the pack boundary. Round-trip each playable state through the same
// JSON representation a player can reload. Drop insignificant math noise.
function play<S extends { status: string }>(
  initial: S,
  valid: (value: unknown) => boolean,
  round: (s: S, resume: (s: S) => S) => [S, unknown],
  next: (s: S) => S,
) {
  function resume(s: S): S {
    const restored: S = JSON.parse(JSON.stringify(s));
    expect(valid(restored)).toBe(true);
    return restored;
  }
  let s = initial;
  const prompts: unknown[] = [];
  while (s.status === 'playing') {
    if (prompts.length >= 20) throw new Error('Daily did not terminate');
    const [scored, content] = round(resume(s), resume);
    prompts.push(content);
    if (scored.status === 'done') {
      s = scored;
      break;
    }
    s = next(resume(scored));
    expect(s).toEqual(next(scored));
  }
  expect(s.status).toBe('done');
  expect(prompts.length).toBeGreaterThan(1);
  return createHash('sha256')
    .update(
      JSON.stringify([prompts, s], (_, v) =>
        typeof v === 'number' && !Number.isInteger(v) ? Number(v.toPrecision(10)) : v,
      ),
    )
    .digest('hex')
    .slice(0, 20);
}

// Epoch, both legacy USD console deals, pack switch, the following year-end
// and 29 February 2028. Derive indices in UTC so local DST cannot shift a case.
const sampleDates = [
  '2026-01-01',
  '2026-09-11',
  '2026-10-26',
  '2026-12-31',
  '2027-01-01',
  '2027-12-31',
  '2028-02-29',
];
const sampleDays = sampleDates.map((date) => (Date.parse(date) - Date.UTC(2026, 0, 1)) / 86400000);
it.each(sampleDays)('finishes every estimation daily after reloads on day %i', (day) => {
  const start = openings(day);
  const stats = wdi as unknown as StatsData;
  const sizes = objects as unknown as SizeData;
  const magnitudes = questions as unknown as MagnitudeData;
  const entity = (e: number) => entityAt(stats, e);
  const results: Record<keyof typeof start, string> = {
    'graph-forecast': play(
      start['graph-forecast'],
      (s) => forecast.isSession(s, stats),
      (s) => {
        const { c } = forecast.current(s);
        const series = seriesAt(stats, c.s);
        return [forecast.submit(s, stats, forecast.hiddenValues(series, c)), series];
      },
      (s) => forecast.next(s, stats),
    ),
    'size-sense': play(
      start['size-sense'],
      (s) => size.isSession(s, sizes),
      (s) => {
        const { ref, target } = size.current(s);
        const reference = size.refThing(sizes, ref);
        return [size.lockIn(s, sizes, reference.metres), [reference, size.thingAt(sizes, target)]];
      },
      (s) => size.next(s, sizes),
    ),
    'order-of-magnitude': play(
      start['order-of-magnitude'],
      (s) => order.isSession(s, magnitudes),
      (s, resume) => {
        const q = order.questionAt(magnitudes, order.current(s).q);
        const attempt = order.guess(s, magnitudes, order.toSci(1000));
        return [order.canLock(attempt) ? order.lock(resume(attempt), magnitudes) : attempt, q];
      },
      (s) => order.next(s, magnitudes),
    ),
    'rough-guess': play(
      start['rough-guess'],
      (s) => rough.isSession(s, data234),
      (s) => {
        const q = rough.question(data234, rough.current(s).key);
        const [lo, hi] = rough.domain(data234, q);
        return [rough.answer(s, data234, 10 ** lo, 10 ** hi), q];
      },
      (s) => rough.next(s, data234),
    ),
    'closest-call': play(
      start['closest-call'],
      closest.isGame,
      (s, resume) => {
        const q = rough.question(data235, closest.currentRound(s).key);
        for (let i = 0; i < s.players.length; i++) s = closest.guess(resume(s), data235, q.value);
        return [s, q];
      },
      (s) => closest.nextRound(s, data235),
    ),
    'plot-the-point': play(
      start['plot-the-point'],
      plot.isSession,
      (s) => {
        const { c } = plot.current(s);
        const pair = plot.PAIRS[c.pair]!;
        return [
          plot.submit(s, stats, plot.truth(stats, c)),
          [
            plot.indicatorOf(pair.x),
            plot.indicatorOf(pair.y),
            plot.layout(stats, c).points.map((p) => [entity(p.ent), p.x, p.y]),
          ],
        ];
      },
      (s) => plot.next(s, stats),
    ),
    'price-check': play(
      start['price-check'],
      (s) => price.isSession(s, data237),
      (s) => {
        const item = price.itemAt(data237, price.current(s).item);
        return [price.guess(s, data237, item.price), item];
      },
      (s) => price.next(s, data237),
    ),
    'clue-ladder': play(
      start['clue-ladder'],
      (s) => ladder.isSession(s, data238),
      (s) => {
        const { key, clueSeed } = ladder.current(s);
        const q = rough.question(data238, key);
        return [ladder.guess(s, data238, q.value), [q, ladder.cluesFor(data238, key, clueSeed)]];
      },
      (s) => ladder.next(s, data238),
    ),
    'year-guess': play(
      start['year-guess'],
      (s) => year.isSession(s, data239),
      (s) => {
        const event = year.eventAt(data239, year.current(s).event);
        return [year.guess(s, data239, event.year), event];
      },
      (s) => year.next(s, data239),
    ),
    'one-star-landmarks': play(
      start['one-star-landmarks'],
      (s) => stars.isSession(s, data240),
      (s, resume) => {
        const r = stars.current(s);
        const place = stars.placeAt(data240, r.target);
        const miss = stars.guess(s, data240, (r.target + 1) % data240.length);
        return [stars.guess(resume(miss), data240, r.target), [place, stars.reviewFor(place, r)]];
      },
      (s) => stars.next(s, data240),
    ),
    'fact-match': play(
      start['fact-match'],
      (s) => facts.isSession(s, data241),
      (s, resume) => {
        const b = facts.current(s);
        b.answer.forEach((value, i) => {
          s = facts.placeIn(resume(s), i, value);
        });
        return [
          facts.checkIn(s),
          [...b.facts, ...b.decoyFacts].map((k) => rough.question(data241, k)),
        ];
      },
      (s) => facts.next(s, data241),
    ),
    'aerial-eye': play(
      start['aerial-eye'],
      (s) => aerial.isSession(s, data242),
      (s, resume) => {
        const { options, target } = aerial.current(s);
        const missed = aerial.pick(
          s,
          options.find((o) => o !== target)!,
        );
        return [
          aerial.pick(resume(missed), target),
          options.map((o) => aerial.placeAt(data242, o)),
        ];
      },
      (s) => aerial.next(s, data242),
    ),
    'number-line': play(
      start['number-line'],
      (s) => line.isSession(s, data243),
      (s, resume) => {
        const b = line.current(s);
        b.targets.forEach((_, i) => {
          s = line.place(resume(s), i, line.truePosition(data243, b, i));
        });
        return [
          line.lock(s, data243),
          [
            plot.indicatorOf(b.code),
            [...b.refs, ...b.targets].map((e) => [
              entity(e),
              plot.valueOf(stats, b.code, e, b.year),
            ]),
          ],
        ];
      },
      (s) => line.next(s, data243),
    ),
    'trend-draw': play(
      start['trend-draw'],
      (s) => trend.isSession(s, data244),
      (s) => {
        const { c } = trend.current(s);
        return [
          trend.submit(s, data244, trend.actual(data244, c).slice(1)),
          [seriesAt(stats, c.s), trend.worldValues(stats, c)],
        ];
      },
      (s) => trend.next(s, data244),
    ),
    'gap-graph': play(
      start['gap-graph'],
      (s) => gap.isSession(s, data245),
      (s, resume) => {
        const { c } = gap.current(s);
        gap.truth(data245, c).forEach((value, i) => {
          s = gap.setGap(resume(s), i, value);
        });
        return [
          gap.lock(s, data245),
          [
            plot.indicatorOf(c.code),
            gap.values(stats, c),
            c.kind === 'line' ? entity(c.entity) : c.countries.map(entity),
          ],
        ];
      },
      (s) => gap.next(s, data245),
    ),
    'equation-guess': play(
      start['equation-guess'],
      equation.isSession,
      (s, resume) => {
        const p = equation.current(s);
        const other = equation.answersFor(data246, p.size).find((v) => v !== p.answer)!;
        return [
          equation.submit(resume(equation.submit(s, other)), p.answer),
          equation.mark(other, p.answer),
        ];
      },
      (s) => equation.next(s, data246),
    ),
  };
  expect(results).toMatchSnapshot();
});

it('keeps all 1,825 positions from the original Year Guess 2026 calendar', () => {
  const ids: number[] = [];
  for (let day = 0; day < 365; day++) {
    let s = year.newDaily(data239, day);
    for (let n = 0; n < 5; n++) {
      ids.push(year.current(s).event);
      if (n < 4) s = year.next(year.guess(s, data239, 1950), data239);
    }
  }
  expect(createHash('sha256').update(JSON.stringify(ids)).digest('hex').slice(0, 20)).toBe(
    '6a7b23b51f2b97e37db0',
  );
});
