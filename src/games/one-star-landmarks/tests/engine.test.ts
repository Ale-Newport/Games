import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { Rng } from '../../../core/game-engine/random';
import { AGENT_PRESETS, consistent, DATA, env, observe } from '../ai-adapter';
import {
  bearing,
  closeness,
  compassOf,
  current,
  DAILY_ROUNDS,
  distanceKm,
  finish,
  fold,
  giveUp,
  guess,
  hintFor,
  isSession,
  linesShown,
  MAX_GUESSES,
  newDaily,
  newEndless,
  newTour,
  next,
  placeAt,
  pool,
  POINTS,
  REGIONS,
  reviewFor,
  search,
  shareText,
  type Session,
} from '../engine';
import { itinerary, readTour, tourCode, TOUR_REVIEWS } from '../tours';
import { REVIEWS, SECOND_VISITS } from '../reviews';

const idx = (en: string) => DATA.findIndex((r) => r[1] === en);
const place = (en: string) => placeAt(DATA, idx(en));

describe('data and reviews', () => {
  it('every reviewed place has Wikidata coordinates and names, and every place has a review', () => {
    expect(DATA.length).toBe(Object.keys(REVIEWS).length);
    expect(DATA.length).toBeGreaterThanOrEqual(130);
    for (const [qid, en, es, lat, lon, region, fame] of DATA) {
      expect(qid).toMatch(/^Q\d+$/);
      expect(en.length).toBeGreaterThan(2);
      expect(es.length).toBeGreaterThan(2);
      expect(Math.abs(lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(lon)).toBeLessThanOrEqual(180);
      expect(REGIONS).toContain(region);
      expect(fame).toBeGreaterThan(20);
    }
    expect(new Set(DATA.map((r) => r[0])).size).toBe(DATA.length);
  });

  it('each review has three lines per language and never names its place or country', () => {
    const lines = new Set<string>();
    for (const id of Object.keys(SECOND_VISITS)) expect(REVIEWS[id]).toBeDefined();
    for (const [qid, en, es] of DATA) {
      for (const r of [
        REVIEWS[qid]!,
        ...(TOUR_REVIEWS.has(qid) ? [{ ...REVIEWS[qid]!, ...TOUR_REVIEWS.get(qid)! }] : []),
        ...(SECOND_VISITS[qid] ? [{ ...REVIEWS[qid]!, ...SECOND_VISITS[qid]! }] : []),
      ]) {
        for (const line of [...r.en, ...r.es]) {
          const label = fold(line);
          expect(lines.has(label), qid + ': ' + line).toBe(false);
          lines.add(label);
        }
        expect(r.en).toHaveLength(3);
        expect(r.es).toHaveLength(3);
        const text = fold([...r.en, ...r.es].join(' '));
        // The distinctive words of the name (not “tower”, “palace”…) must not appear.
        const common = new Set(
          'the of and de la el del los las great mount monte tower torre palace palacio bridge puente castle castillo national park parque nacional museum museo cathedral catedral square plaza falls cataratas lake lago lakes lagos island isla gate puerta wall muro gran valley valle kings reyes st san sea mar dead muerto building edificio city ciudad temple templo museu sign chapel capilla basilica basilica stadium estadio de arc arco gallery galeria fountain fontana house opera abbey abadia new little sirenita glacier glaciar strip lines lineas giant gigante causeway calzada mountain montana table mesa tunnel cliffs acantilados monasterio arch towers torres harbour bahia'.split(
            ' ',
          ),
        );
        for (const name of [en, es])
          for (const w of fold(name).split(' '))
            if (w.length > 3 && !common.has(w))
              expect(text, `${en}: “${w}”`).not.toMatch(new RegExp(`\\b${w}\\b`));
        for (const c of r.country.flatMap((x) => x.split('/')))
          expect(text, `${en}: country`).not.toMatch(new RegExp(`\\b${fold(c)}\\b`));
      }
    }
  });

  it('places sit where they should', () => {
    const near = (en: string, lat: number, lon: number) => {
      const p = place(en);
      expect(Math.abs(p.lat - lat), en).toBeLessThan(0.5);
      expect(Math.abs(p.lon - lon), en).toBeLessThan(0.5);
    };
    near('Eiffel Tower', 48.858, 2.294);
    near('Statue of Liberty', 40.689, -74.045);
    near('Sydney Opera House', -33.857, 151.215);
    near('Machu Picchu', -13.163, -72.545);
    near('Alhambra', 37.176, -3.588);
  });
});

describe('distance and direction', () => {
  it('measures great-circle distance, bearing and closeness', () => {
    const paris = place('Eiffel Tower');
    const london = place('Big Ben');
    expect(distanceKm(paris, london)).toBeGreaterThan(330);
    expect(distanceKm(paris, london)).toBeLessThan(350);
    expect(compassOf(bearing(paris, london))).toBe('NW');
    expect(compassOf(bearing(london, paris))).toBe('SE');
    expect(compassOf(bearing(place('Statue of Liberty'), place('Christ the Redeemer')))).toBe('SE');
    expect(compassOf(0)).toBe('N');
    expect(compassOf(359)).toBe('N');
    expect(compassOf(91)).toBe('E');
    expect(closeness(0)).toBe(100);
    expect(closeness(20_015)).toBe(0);
    expect(closeness(10_007)).toBe(50);
    const h = hintFor(DATA, idx('Eiffel Tower'), idx('Big Ben'));
    expect(h).toMatchObject({ compass: 'NW', closeness: 98 });
  });
});

describe('rounds and sessions', () => {
  it('a hit scores by guess number; misses reveal lines; five misses lose', () => {
    let s = newEndless(DATA, 3, 'hard', 'all', new Set(), 3);
    const target = current(s).target;
    const others = DATA.map((_, i) => i).filter((i) => i !== target);
    expect(linesShown(0)).toBe(1);
    s = guess(s, DATA, others[0]!);
    expect(observe(s).lines.en).toHaveLength(2);
    expect(() => guess(s, DATA, others[0]!)).toThrow('Already');
    s = guess(s, DATA, target);
    expect(current(s)).toMatchObject({ status: 'won', score: POINTS[1] });
    expect(s.total).toBe(75);
    s = next(s, DATA);
    const t2 = current(s).target;
    for (const g of DATA.map((_, i) => i)
      .filter((i) => i !== t2)
      .slice(0, MAX_GUESSES))
      s = guess(s, DATA, g);
    expect(current(s)).toMatchObject({ status: 'lost', score: 0 });
    expect(
      observe({ ...s, rounds: [...s.rounds.slice(0, -1), { ...current(s), status: 'playing' }] })
        .lines.en,
    ).toHaveLength(3);
    s = next(s, DATA);
    s = giveUp(s);
    expect(current(s)).toMatchObject({ status: 'lost', score: 0 });
    expect(s.status).toBe('done');
    expect(s.count).toBe(3);
    expect(() => guess(s, DATA, 0)).toThrow();
  });

  it('the daily is five places, the same for everyone, never two in a row from one region', () => {
    const a = newDaily(DATA, 300);
    expect(a).toEqual(newDaily(DATA, 300));
    let s: Session = a;
    const regions: string[] = [];
    for (let i = 0; i < DAILY_ROUNDS; i++) {
      regions.push(DATA[current(s).target]![5]);
      s = guess(s, DATA, current(s).target);
      if (i < DAILY_ROUNDS - 1) {
        // The daily never depends on the player's history: avoiding exactly what comes next changes nothing.
        const n = next(s, DATA);
        expect(next(s, DATA, new Set([current(n).target]))).toEqual(n);
        s = n;
      }
    }
    for (let i = 1; i < regions.length; i++) expect(regions[i]).not.toBe(regions[i - 1]);
    expect(s.total).toBe(500);
    expect(shareText(s, 'One-Star')).toBe('One-Star #301 — 500/500\n🟩\n🟩\n🟩\n🟩\n🟩');
  });

  it('pools follow difficulty and region; endless runs avoid repeats, validate and end', () => {
    expect(pool(DATA, 'easy', 'all').length).toBeLessThan(pool(DATA, 'normal', 'all').length);
    expect(pool(DATA, 'hard', 'all')).toHaveLength(DATA.length);
    expect(pool(DATA, 'easy', 'all')).toContain(idx('Eiffel Tower'));
    for (const r of REGIONS) {
      const p = pool(DATA, 'normal', r);
      expect(p.length, r).toBeGreaterThan(5);
      for (const i of p) expect(DATA[i]![5]).toBe(r);
    }
    let s = newEndless(DATA, 8, 'normal', 'europe');
    const seen = new Set<number>();
    for (let i = 0; i < 10; i++) {
      expect(seen.has(current(s).target)).toBe(false);
      seen.add(current(s).target);
      s = giveUp(s);
      s = next(s, DATA);
    }
    expect(isSession(JSON.parse(JSON.stringify(s)), DATA)).toBe(true);
    expect(isSession({ ...s, region: 'mars' })).toBe(false);
    expect(
      isSession(
        { ...s, rounds: [{ target: 999, guesses: [], status: 'playing', score: null }] },
        DATA,
      ),
    ).toBe(false);
    s = finish(s);
    expect(s.count).toBe(10);
  });

  it('search matches either language, ignoring accents and case', () => {
    expect(search(DATA, 'eiffel').map((i) => DATA[i]![1])).toEqual(['Eiffel Tower']);
    expect(search(DATA, 'torre eiff').map((i) => DATA[i]![1])).toEqual(['Eiffel Tower']);
    expect(search(DATA, 'iguazu').map((i) => DATA[i]![1])).toEqual(['Iguaçu Falls']);
    expect(search(DATA, 'TAJ')[0]).toBe(idx('Taj Mahal'));
    expect(search(DATA, 'tower', new Set([idx('Eiffel Tower')]))).not.toContain(
      idx('Eiffel Tower'),
    );
    expect(search(DATA, 'zzzz')).toEqual([]);
    expect(search(DATA, '   ')).toEqual([]);
  });
});

describe('AI', () => {
  it('the consistent set always holds the answer', () => {
    for (let seed = 1; seed <= 30; seed++) {
      let s = newEndless(DATA, seed, 'hard', 'all', new Set(), 1);
      const target = current(s).target;
      const rng = new Rng(seed);
      while (s.status === 'playing') {
        const c = consistent(observe(s));
        expect(c).toContain(target);
        const options = DATA.map((_, i) => i).filter(
          (i) => !current(s).guesses.includes(i) && i !== target,
        );
        s = guess(s, DATA, rng.pick(options));
        if (current(s).status !== 'playing') break;
      }
    }
  });

  it('the review reader beats the triangulator, which beats random', () => {
    const avg = (id: string) => {
      let sum = 0;
      for (let seed = 1; seed <= 40; seed++) {
        const agent = AGENT_PRESETS.find((a) => a.id === id)!.create();
        let s = env.createInitialState(undefined, seed);
        const rng = new Rng(seed);
        while (!env.isTerminal(s)) s = env.applyAction(s, agent.selectAction(env, s, 0, { rng }));
        sum += s.total;
      }
      return sum / 40;
    };
    const tri = avg('triangulate');
    expect(tri).toBeGreaterThan(avg('random') + 200);
    expect(avg('reader')).toBeGreaterThan(tri);
  });
});

describeAdapterContract(env, {
  configs: [undefined, { difficulty: 'easy', region: 'americas', rounds: 2 }],
  playouts: 3,
  maxSteps: 30,
  checkObservation: (s) => {
    const o = observe(s);
    expect(Object.keys(o).sort()).toEqual(['guessed', 'hints', 'lines', 'round', 'total']);
    expect(JSON.stringify(o)).not.toContain(DATA[current(s).target]![0]);
  },
});

it('rotates every available region and difficulty through exhaustion, even across restarts', () => {
  for (const region of ['all', ...REGIONS] as const)
    for (const d of ['easy', 'normal', 'hard'] as const) {
      const n = pool(DATA, d, region).length;
      const seen = new Set<number>();
      for (let i = 0; i < n; i++) {
        const r = current(newEndless(DATA, 20, d, region, seen));
        expect(seen.has(r.target)).toBe(false);
        seen.add(r.target);
      }
      expect(current(newEndless(DATA, 20, d, region, seen)).target).toBe([...seen][0]);
    }
});

it.each([364, 365])(
  'keeps the bilingual deal and a partial save across the pack boundary on day %i',
  (day) => {
    let s = newDaily(DATA, day);
    const deal = [];
    for (let i = 0; i < DAILY_ROUNDS; i++) {
      const r = current(s);
      const p = placeAt(DATA, r.target);
      const review = reviewFor(p, r);
      deal.push([p.qid, review.en[0], review.es[0]]);
      const partial = guess(s, DATA, (r.target + 1) % DATA.length);
      const restored = JSON.parse(JSON.stringify(partial));
      expect(isSession(restored, DATA)).toBe(true);
      expect(reviewFor(p, current(restored))).toEqual(review);
      s = guess(restored, DATA, r.target);
      if (i + 1 < DAILY_ROUNDS) s = next(s, DATA);
    }
    expect(s.total).toBe(375);
    expect(deal).toMatchSnapshot();
  },
);

describe('four practice trips', () => {
  it.each([0, 37, 0xffffffff])(
    'covers 20 unique reviews in balanced trips with seed %i',
    (seed) => {
      const visited = new Set<string>();
      for (let set = 0; set < 4; set++) {
        const tour = { seed, set };
        expect(readTour(tourCode(tour))).toEqual(tour);
        const places = itinerary(tour);
        let s = newTour(DATA, tour);
        const regions = new Set();
        for (const id of places) {
          const i = current(s).target;
          const p = placeAt(DATA, i);
          expect(p.qid).toBe(id);
          expect(TOUR_REVIEWS.has(id)).toBe(true);
          visited.add(id);
          regions.add(DATA[i]![5]);
          s = guess(s, DATA, (i + 1) % DATA.length);
          s = guess(s, DATA, i);
          if (s.status === 'playing') s = next(s, DATA, new Set(DATA.map((_, j) => j)));
        }
        expect(s.total).toBe(375);
        expect(s.status).toBe('done');
        expect(shareText(s, '').split('\n').slice(1)).toEqual(Array(5).fill('🟥🟩'));
        expect(regions.size).toBe(4);
      }
      expect(visited.size).toBe(20);
      expect(TOUR_REVIEWS.size).toBe(20);
    },
  );
  it('rejects invalid packs, seeds, sets and extra fields', () => {
    for (const bad of ['', '2-4-1', '1-4294967296-2', '1-01-1', '1-6-4', '1-7-0-x', '1-8-0\n'])
      expect(readTour(bad)).toBeNull();
  });
});
