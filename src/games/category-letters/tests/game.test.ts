import { additions, corrections } from '../reviewed';
import { encodeTable, readTable } from '../invitation';
import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { Rng } from '../../../core/game-engine/random';
import { applyCl, clActions, clEnv, pickAnswer } from '../ai-adapter';
import {
  BANK,
  ALPHABET_BANK,
  ALL_LETTERS,
  categoryById,
  EXPANDED_BANK,
  DEFAULT_SETTINGS,
  DIE,
  alliterationBonus,
  ballot,
  castVote,
  candidates,
  confirmRound,
  currentRound,
  isValidState,
  isKnown,
  keyLetter,
  looksLikeWord,
  newGame,
  normalize,
  roundPoints,
  scoreRound,
  setVote,
  submitList,
  type CLState,
} from '../engine';
import { categoryAchievements } from '../Game';

describe('Category Letters rules', () => {
  it('has a large bilingual bank with answers for every die letter', () => {
    expect(BANK.length).toBeGreaterThanOrEqual(56);
    for (const lang of ['en', 'es'] as const)
      for (const letter of DIE[lang]) {
        const covered = BANK.filter((c) => candidates(c, lang, letter).length > 0).length;
        expect(covered, `${lang} ${letter}`).toBeGreaterThanOrEqual(12);
      }
  });

  it('reads the key letter past articles and accents, keeping Ñ', () => {
    expect(keyLetter('The Beatles')).toBe('B');
    expect(keyLetter('el Águila')).toBe('A');
    expect(keyLetter('ñandú')).toBe('Ñ');
    expect(keyLetter('el ñandú'.normalize('NFD'))).toBe('Ñ');
    expect(looksLikeWord('ñandú'.normalize('NFD'))).toBe(true);
    expect(keyLetter('a')).toBe('A');
    expect(alliterationBonus('Purple Penguin', 'P')).toBe(1);
    expect(alliterationBonus('Pretty Purple Penguin', 'P')).toBe(2);
    expect(alliterationBonus('Blue Penguin', 'P')).toBe(0);
    expect(looksLikeWord('Bramble')).toBe(true);
    expect(looksLikeWord('bbbx')).toBe(false);
    expect(looksLikeWord('zz')).toBe(false);
  });

  it('scores unique answers, cancels duplicates and handles votes', () => {
    let s = newGame({ ...DEFAULT_SETTINGS, bots: 0, humans: 2, size: 6, rounds: 1 }, 5, ['A', 'B']);
    const round = currentRound(s);
    const L = round.letter;
    const known = round.categories.map((id) =>
      candidates(
        BANK.find((c) => c.id === id)!,
        'en',
        L,
      ),
    );
    const first = known.findIndex((k) => k.length > 0);
    const name = known[first]![0]!.name;
    const listA = round.categories.map(() => '');
    const listB = round.categories.map(() => '');
    listA[first] = name;
    listB[first] = name.toUpperCase(); // duplicate
    listA[(first + 1) % 6] = `${L}orblesnap`; // unknown, looks like a word
    listB[(first + 2) % 6] = 'zzz'; // wrong letter (unless L is Z) or rejected
    s = submitList(submitList(s, listA), listB);
    expect(s.phase).toBe('review');
    const sc = scoreRound(s);
    expect(sc[0]![first]!.verdict).toBe('duplicate');
    expect(sc[1]![first]!.verdict).toBe('duplicate');
    expect(sc[0]![(first + 1) % 6]!.verdict).toBe('accepted');
    s = setVote(s, 0, (first + 1) % 6, false);
    expect(scoreRound(s)[0]![(first + 1) % 6]!.verdict).toBe('rejected');
    expect(roundPoints(s)).toEqual([0, 0]);
    s = confirmRound(s);
    expect(s.phase).toBe('done');
    expect(isValidState(s)).toBe(true);
  });

  it('runs several rounds with fresh letters and bot answers that use the letter', () => {
    let s = newGame({ ...DEFAULT_SETTINGS, bots: 5, skill: 'hard', rounds: 5 }, 77, ['Me']);
    const letters = new Set<string>();
    while (s.phase !== 'done') {
      const r = currentRound(s);
      letters.add(r.letter);
      for (let p = 1; p < s.players.length; p++)
        for (const a of r.answers[p]!) if (a) expect(keyLetter(a)).toBe(r.letter);
      s = confirmRound(
        submitList(
          s,
          r.categories.map(() => ''),
        ),
      );
    }
    expect(letters.size).toBe(5);
    expect(s.totals.slice(1).some((t) => t > 0)).toBe(true);
  });

  it('lets an original thinker outscore an obvious one against bots', () => {
    const play = (rare: boolean) => {
      let total = 0;
      for (let seed = 1; seed <= 25; seed++) {
        let s: CLState = clEnv.createInitialState({ bots: 4, skill: 'easy' }, seed);
        const rng = new Rng(seed);
        while (s.phase !== 'done') s = applyCl(s, pickAnswer(s, rng, rare));
        total += roundPoints(s, 0)[0]!;
      }
      return total;
    };
    expect(play(true)).toBeGreaterThan(play(false));
  });

  it('unlocks achievements for a winning human', () => {
    let s = newGame({ ...DEFAULT_SETTINGS, bots: 1, skill: 'hard', rounds: 1, size: 12 }, 9, [
      'Me',
    ]);
    const r = currentRound(s);
    s = submitList(
      s,
      r.categories.map((id) => {
        const c = candidates(
          BANK.find((x) => x.id === id)!,
          'en',
          r.letter,
        );
        return c.at(-1)?.name ?? '';
      }),
    );
    s = confirmRound(s);
    const got: string[] = [];
    categoryAchievements(s, (id) => got.push(id));
    if (s.totals[0]! > s.totals[1]!) expect(got).toContain('beat-sharp');
    expect(clActions(s)).toEqual([]);
  });
});

describeAdapterContract(clEnv, {
  configs: [undefined, { lang: 'es', bots: 2, skill: 'hard', size: 6 }],
  playouts: 3,
  maxSteps: 20,
  illegalActions: () => ['a:', 'a:not an answer at all', 'pass' as never],
});

describe('Seeded category tables', () => {
  it('starts with an answerable classic list and uses fresh supported categories before repeats', () => {
    for (const lang of ['en', 'es'] as const) {
      const seenLetters = new Set<string>();
      for (let seed = 0; seed < 80 && seenLetters.size < DIE[lang].length; seed++) {
        let s = newGame({ ...DEFAULT_SETTINGS, lang, rounds: 5, bots: 0 }, seed);
        const seen = new Set<string>();
        while (s.phase !== 'done') {
          const { letter, categories } = currentRound(s);
          seenLetters.add(letter);
          const supported = BANK.filter((c) => candidates(c, lang, letter).some((k) => k.key)).map(
            (c) => c.id,
          );
          expect(categories.every((id) => supported.includes(id))).toBe(true);
          expect(categories.filter((id) => !seen.has(id))).toHaveLength(
            Math.min(12, supported.filter((id) => !seen.has(id)).length),
          );
          categories.forEach((id) => seen.add(id));
          s = confirmRound(submitList(s, []));
        }
      }
      expect(seenLetters.size).toBe(DIE[lang].length);
    }
  });
  it('round trips options and rejects malformed invitations', () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      humans: 4,
      bots: 5,
      allLetters: true,
      alliteration: true,
    };
    for (const seed of [0, 42, 0xffffffff])
      for (const version of [1, 2, 3, 4, 5] as const)
        expect(readTable(encodeTable(seed, settings, version))).toEqual({
          version,
          seed,
          settings,
        });
    for (const bad of [
      'v4-1-es-6-60-1-1-2-hard-0-0',
      'v3-1-es-6-60-1-1-0-normal-0-0',
      'v1-0-en-12-120-3-5-5-normal-1-0',
      'v1-1-en-12-1-3-1-5-easy-1-0',
      encodeTable(0x100000000, settings),
      encodeTable(3, settings) + '-extra',
    ])
      expect(readTable(bad)).toBeNull();
  });
});

it.each(['en', 'es'] as const)(
  'deals all ten additional %s topics, preserves them on reload and rejects incompatible saves',
  (lang) => {
    expect(BANK).toHaveLength(57);
    expect(new Set(EXPANDED_BANK.map((c) => c.id)).size).toBe(67);
    const added = new Set(EXPANDED_BANK.slice(BANK.length).map((c) => c.id));
    const seen = new Set<string>();
    const support = new Map(
      [...DIE[lang]].map((letter) => [
        letter,
        EXPANDED_BANK.filter((c) => candidates(c, lang, letter).some((k) => k.key)),
      ]),
    );
    for (let seed = 0; seed < 25; seed++) {
      const settings = { ...DEFAULT_SETTINGS, lang, bots: 2, rounds: 5 as const };
      const invitation = readTable(encodeTable(seed, settings, 2))!;
      let game = newGame(invitation.settings, invitation.seed, [], invitation.version);
      const played = new Set<string>();
      while (game.phase !== 'done') {
        const { letter, categories } = currentRound(game);
        const supported = support.get(letter)!;
        expect(categories.filter((id) => !played.has(id))).toHaveLength(
          Math.min(settings.size, supported.filter((c) => !played.has(c.id)).length),
        );
        for (const id of categories) {
          expect(supported.some((c) => c.id === id)).toBe(true);
          played.add(id);
          if (added.has(id)) {
            seen.add(id);
            expect(isValidState({ ...game, dealVersion: 1 })).toBe(false);
          }
        }
        const restored: unknown = JSON.parse(JSON.stringify(game));
        if (!isValidState(restored)) throw new Error('Rejected v2 table');
        game = confirmRound(submitList(restored, []));
      }
      expect(isValidState({ ...game, dealVersion: 3 })).toBe(false);
    }
    expect(seen).toEqual(added);
  },
);

it('allows a v2 bot to play the only matching Spanish alias for a workshop tool', () => {
  const game = newGame(
    { ...DEFAULT_SETTINGS, lang: 'es', size: 6, bots: 5, skill: 'hard' },
    1,
    [],
    2,
  );
  const round = currentRound(game);
  expect(round.categories[3]).toBe('workshop');
  expect(round.answers.slice(1).map((a) => a[3])).toContain('berbiquí');
});

it.each(['en', 'es'] as const)(
  'has twelve playable categories for every %s letter with the full die',
  (lang) => {
    const settings = { ...DEFAULT_SETTINGS, lang, allLetters: true, rounds: 5 as const, bots: 0 };
    expect(new Set(ALPHABET_BANK.map((c) => c.id)).size).toBe(83);
    const letters = new Set(ALL_LETTERS[lang]);
    for (let seed = 0; seed < 500 && letters.size; seed++) {
      let game = newGame(settings, seed, [], 3);
      const rolled = new Set<string>();
      while (game.phase !== 'done') {
        const { categories, letter } = currentRound(game);
        expect(rolled.has(letter)).toBe(false);
        rolled.add(letter);
        letters.delete(letter);
        expect(new Set(categories).size).toBe(12);
        const words = categories.map((id) => {
          const known = candidates(categoryById(id), lang, letter).find((k) => k.key);
          expect(known, letter + ' ' + id).toBeDefined();
          return known!.name;
        });
        game = submitList(game, words);
        expect(roundPoints(game)).toEqual([12]);
        const restored: unknown = JSON.parse(JSON.stringify(game));
        if (!isValidState(restored)) throw new Error('Rejected full alphabet game');
        game = confirmRound(restored);
      }
    }
    expect([...letters]).toEqual([]);
  },
);

it('counts one vote per eligible judge, restores tied ballots and rejects self votes and bots', () => {
  let game = newGame({ ...DEFAULT_SETTINGS, humans: 4, bots: 1, size: 6 }, 31, [], 2);
  const word = currentRound(game).letter + 'wozzle';
  game = submitList(game, [word]);
  for (let i = 0; i < 3; i++) game = submitList(game, []);
  const accepted = () => scoreRound(game)[0]![0]!.verdict;
  expect(accepted()).toBe('accepted');
  for (const voter of [0, 4, 10]) expect(castVote(game, 0, 0, voter, false)).toBe(game);
  game = castVote(game, 0, 0, 1, false);
  expect(accepted()).toBe('rejected');
  game = castVote(game, 0, 0, 2, true);
  expect(accepted()).toBe('accepted');
  game = castVote(game, 0, 0, 3, false);
  game = JSON.parse(JSON.stringify(game));
  expect(isValidState(game)).toBe(true);
  expect(accepted()).toBe('rejected');
  expect(ballot(game, currentRound(game), 0, 0)).toMatchObject({ yes: 1, no: 2 });
  game = castVote(game, 0, 0, 3, true);
  expect(accepted()).toBe('accepted');
  game = castVote(game, 0, 0, 3, true);
  expect(ballot(game, currentRound(game), 0, 0)).toMatchObject({ yes: 1, no: 1 });
  game = confirmRound(game);
  expect(castVote(game, 0, 0, 1, true)).toBe(game);
});

it.each(['en', 'es'] as const)(
  'leaves a bank answer for every %s prompt against five sharp bots without changing the deal',
  (lang) => {
    const settings = {
      ...DEFAULT_SETTINGS,
      lang,
      allLetters: true,
      rounds: 5 as const,
      bots: 5,
      skill: 'hard' as const,
      size: 12 as const,
    };
    const letters = new Set(ALL_LETTERS[lang]);
    let covered = 0;
    for (let seed = 0; seed < 100 && letters.size; seed++) {
      let legacy = newGame(settings, seed, [], 3);
      let game = newGame(settings, seed, [], 4);
      for (let turn = 0; turn < 5; turn++) {
        const prev = currentRound(legacy);
        const round = currentRound(game);
        expect(round.letter).toBe(prev.letter);
        expect(round.categories).toEqual(prev.categories);
        expect(game.rng).toEqual(legacy.rng);
        letters.delete(round.letter);
        const words = round.categories.map((id, c) => {
          const options = candidates(categoryById(id), lang, round.letter).filter((o) => o.key);
          const taken = (lists: string[][]) => new Set(lists.slice(1).map((a) => normalize(a[c]!)));
          const used = taken(round.answers);
          const earlier = taken(prev.answers);
          if (options.every((o) => earlier.has(o.key))) covered++;
          else expect(used).toEqual(earlier);
          const free = options.find((o) => !used.has(o.key));
          expect(free, round.letter + ' ' + id).toBeDefined();
          return free!.name;
        });
        game = submitList(game, words);
        expect(roundPoints(game)[0]).toBe(12);
        expect(isValidState(JSON.parse(JSON.stringify(game)))).toBe(true);
        game = confirmRound(game);
        legacy = confirmRound(submitList(legacy, []));
      }
    }
    expect(letters.size).toBe(0);
    expect(covered).toBeGreaterThan(0);
  },
  30000,
);

describe('reviewed tables', () => {
  it('adds distinct playable examples without mutating earlier dictionaries', () => {
    for (const [id, words] of Object.entries(additions)) {
      for (const lang of ['en', 'es'] as const) {
        const original = categoryById(id, 4).known[lang];
        const keys = new Set(original.map((k) => k.key));
        for (const word of words[lang] ?? []) {
          const key = normalize(word);
          expect(key).toBeTruthy();
          expect(keys.has(key), id + ' ' + word).toBe(false);
          keys.add(key);
          expect(ALL_LETTERS[lang]).toContain(keyLetter(word));
          expect(word.length).toBeLessThanOrEqual(40);
          expect(isKnown(categoryById(id, 5), lang, word.normalize('NFD'))).toBe(true);
        }
      }
    }
  });
  it('keeps mistakes out of examples, bot choices and automatic points but allows a table ruling', () => {
    const base = newGame({ ...DEFAULT_SETTINGS, humans: 2, bots: 0 }, 23, [], 5);
    for (const [id, words] of Object.entries(corrections)) {
      for (const word of words) {
        const round = {
          ...currentRound(base),
          letter: keyLetter(word),
          categories: [id],
          answers: [[word], ['']],
        };
        const game = { ...base, rounds: [round], phase: 'review' as const };
        expect(isKnown(categoryById(id, 5), 'es', word), word).toBe(false);
        expect(scoreRound(game)[0]![0]!.verdict, word).toBe('rejected');
        expect(
          scoreRound({ ...game, rounds: [{ ...round, votes: { '0:0:1': true } }] })[0]![0]!.verdict,
        ).toBe('accepted');
      }
    }
    expect(isKnown(categoryById('element', 4), 'en', 'water')).toBe(true);
    expect(isKnown(categoryById('drink', 5), 'en', 'water')).toBe(true);
  });
  it('restores both v5 pools and leaves a free example at maximum bot count', () => {
    for (const lang of ['en', 'es'] as const)
      for (const allLetters of [true, false]) {
        const settings = {
          ...DEFAULT_SETTINGS,
          allLetters,
          lang,
          humans: 1,
          bots: 5,
          skill: 'hard' as const,
          size: 12 as const,
          rounds: 5 as const,
        };
        const table = readTable(encodeTable(31, settings, 5))!;
        let game = newGame(table.settings, table.seed, [], table.version);
        for (let i = 0; i < 5; i++) {
          const round = currentRound(game);
          expect(isValidState(JSON.parse(JSON.stringify(game)))).toBe(true);
          const list = round.categories.map((id, j) => {
            if (!allLetters) expect(EXPANDED_BANK.some((c) => c.id === id)).toBe(true);
            const taken = new Set(round.answers.map((a) => normalize(a[j]!)));
            const free = candidates(categoryById(id, 5), lang, round.letter).find(
              (k) => k.key && !taken.has(k.key),
            );
            expect(free, lang + ' ' + id + ' ' + round.letter).toBeDefined();
            return free!.name;
          });
          game = submitList(game, list);
          expect(roundPoints(game)[0]).toBe(12);
          game = confirmRound(game);
        }
      }
  });
});
