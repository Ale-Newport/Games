import { describe, expect, it } from 'vitest';
import {
  ballot,
  botCaption,
  botRating,
  newGame,
  nextRound,
  round,
  roundScores,
  setCaption,
  setRating,
  totals,
} from '../engine';
import { SCENES } from '../scenes';

describe('Caption Battle', () => {
  it('has original scenes with bot captions in both languages', () => {
    expect(new Set(SCENES.map((sc) => sc.id)).size).toBe(SCENES.length);
    expect(SCENES.length).toBeGreaterThanOrEqual(16);
    for (const lang of ['en', 'es'] as const) {
      const lines = SCENES.flatMap((s) => s.captions[lang]);
      expect(lines.length).toBeGreaterThanOrEqual(104);
      expect(new Set(lines).size).toBe(lines.length);
    }
    for (const sc of SCENES) {
      for (const lang of ['en', 'es'] as const) {
        expect(sc.description[lang].length).toBeGreaterThan(10);
        expect(new Set(sc.captions[lang]).size).toBeGreaterThanOrEqual(6);
        expect(sc.captions[lang].every((c) => c.trim() === c && c.length <= 90)).toBe(true);
        let s = newGame(lang, [], 6, 3, 7);
        s = { ...s, history: [{ ...round(s), scene: sc.id }] };
        for (let i = 0; i < 6; i++) s = setCaption(s, i, botCaption(s, i));
        expect(new Set(round(s).captions).size).toBe(6);
      }
      expect(sc.captions.es.length).toBe(sc.captions.en.length);
    }
  });

  it('deals every scene before repeating across mixed-length rematches', () => {
    for (let seed = 0; seed < 32; seed++) {
      let seen: readonly string[] = [];
      const dealt: string[] = [];
      for (let match = 0; match < 12; match++) {
        const rounds = match % 2 ? 5 : 3;
        let s = newGame(match % 2 ? 'en' : 'es', ['A', 'B', 'C'], 0, rounds, seed, seen);
        for (let i = 0; i < rounds; i++) {
          const scene = round(s).scene;
          expect(scene).not.toBe(dealt.at(-1));
          dealt.push(scene);
          s = nextRound({ ...s, phase: 'results' });
        }
        seen = s.seen!;
        expect(new Set(s.history.map((r) => r.scene)).size).toBe(rounds);
        expect(seen.length).toBeLessThanOrEqual(SCENES.length);
      }
      for (let i = 0; i < dealt.length; i += SCENES.length) {
        const cycle = dealt.slice(i, i + SCENES.length);
        expect(new Set(cycle).size).toBe(cycle.length);
      }
    }
  });

  it('collects captions, ratings and scores a round with the best-caption bonus', () => {
    let s = newGame('en', ['Ana', 'Ben'], 2, 3, 9);
    expect(s.players).toHaveLength(4);
    s = setCaption(s, 0, '  me   when the code compiles  ');
    s = setCaption(s, 1, '');
    expect(round(s).captions[0]).toBe('me when the code compiles');
    expect(round(s).captions[1]).toBe('…');
    s = setCaption(s, 2, botCaption(s, 2));
    s = setCaption(s, 3, botCaption(s, 3));
    expect(s.phase).toBe('rate');
    expect(round(s).captions[2]).not.toBe(round(s).captions[3]);
    for (let rater = 0; rater < 4; rater++)
      for (let author = 0; author < 4; author++) {
        if (rater === author) continue;
        const stars = rater < 2 ? (author === 0 ? 5 : 2) : botRating(s, rater, author);
        expect(stars).toBeGreaterThanOrEqual(1);
        expect(stars).toBeLessThanOrEqual(5);
        s = setRating(s, rater, author, stars);
      }
    expect(s.phase).toBe('results');
    const sc = roundScores(round(s));
    expect(sc[0]).toBeGreaterThanOrEqual(5 + 3);
    expect(totals(s)).toEqual(sc);
    s = nextRound(s);
    expect(s.phase).toBe('caption');
    expect(s.history[1]!.scene).not.toBe(s.history[0]!.scene);
  });

  it('bots like relatable captions more than one-word ones', () => {
    let s = newGame('en', ['A', 'B'], 3, 3, 4);
    s = setCaption(s, 0, 'me when the wifi drops during the meeting');
    s = setCaption(s, 1, 'lol');
    let a = 0;
    let b = 0;
    for (let bot = 2; bot < 5; bot++) {
      a += botRating(s, bot, 0);
      b += botRating(s, bot, 1);
    }
    expect(a).toBeGreaterThan(b);
  });
});

import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { Rng } from '../../../core/game-engine/random';
import { captionActions, crowdPleaser, env } from '../ai-adapter';

describe('Caption Battle environment', () => {
  it('rewards the crowd pleaser more than random lines', () => {
    let smart = 0;
    let rand = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const s = env.createInitialState(undefined, seed);
      smart += env.getReward(env.applyAction(s, crowdPleaser(s)), 0);
      rand += env.getReward(env.applyAction(s, new Rng(seed).pick(captionActions(s))), 0);
    }
    expect(smart).toBeGreaterThan(rand);
  });
});

describeAdapterContract(env, {
  configs: [undefined, { lang: 'es' }],
  playouts: 3,
  maxSteps: 3,
  illegalActions: () => ['c:99' as never, 'c:-1' as never],
});

it('shuffles each ballot reproducibly and never includes the voter or changes game randomness', () => {
  const orders = new Set<string>();
  for (let seed = 0; seed < 32; seed++) {
    const s = newGame('en', ['A', 'B', 'C', 'D'], 0, 3, seed);
    const before = JSON.stringify(s);
    for (let seat = 0; seat < 4; seat++) {
      const order = ballot(s, seat);
      expect(order).toEqual(ballot(s, seat));
      expect([...order].sort()).toEqual([0, 1, 2, 3].filter((i) => i !== seat));
      if (!seat) orders.add(order.join(''));
    }
    expect(JSON.stringify(s)).toBe(before);
  }
  expect(orders.size).toBeGreaterThan(3);
});
it('rejects invalid votes without corrupting the scoreboard', () => {
  const s = setCaption(setCaption(newGame('en', ['A', 'B'], 0, 3, 2), 0, 'One'), 1, 'Two');
  for (const n of [NaN, Infinity, -1, 0, 1.5, 6]) expect(setRating(s, 0, 1, n)).toBe(s);
});
