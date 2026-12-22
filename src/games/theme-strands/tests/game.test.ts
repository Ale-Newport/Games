import { Rng } from '../../../core/game-engine/random';
import { BONUS_ES, fold } from '../dictionary';
import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { findPaths } from '../ai';
import { DICTS, strandsActions, applyStrands, env, finderMove } from '../ai-adapter';
import {
  COLS,
  ROWS,
  adjacent,
  answers,
  boardCode,
  sharedBoard,
  dailyPuzzle,
  puzzlesFor,
  letterAt,
  newGame,
  puzzleById,
  shareLine,
  submitPath,
  takeHint,
  validTrace,
} from '../engine';
import { PUZZLES } from '../puzzles';

describe('Theme Strands puzzles', () => {
  it('cover all 48 cells exactly once with adjacent, spelled paths and a side-to-side spangram', () => {
    expect(PUZZLES.filter((p) => p.lang === 'en').length).toBeGreaterThanOrEqual(12);
    expect(PUZZLES.filter((p) => p.lang === 'es').length).toBeGreaterThanOrEqual(8);
    for (const p of PUZZLES) {
      expect(p.rows).toHaveLength(ROWS);
      expect(
        p.rows.every((r) => r.length === COLS),
        p.id,
      ).toBe(true);
      const cells = answers(p).flatMap((w) => p.paths[w]!);
      expect(cells.length, p.id).toBe(48);
      expect(new Set(cells).size, p.id).toBe(48);
      for (const w of answers(p)) {
        const path = p.paths[w]!;
        expect(path.map((c) => letterAt(p, c)).join(''), `${p.id} ${w}`).toBe(w);
        expect(
          path.every((c, i) => i === 0 || adjacent(path[i - 1]!, c)),
          `${p.id} ${w}`,
        ).toBe(true);
      }
      const sp = p.paths[p.spangram]!;
      const cols = sp.map((c) => c % COLS);
      const rows = sp.map((c) => Math.floor(c / COLS));
      const across = cols.includes(0) && cols.includes(COLS - 1);
      const down = rows.includes(0) && rows.includes(ROWS - 1);
      expect(across || down, `${p.id} spangram spans`).toBe(true);
    }
  });
});

describe('Theme Strands rules', () => {
  const p = puzzleById('en-desserts');
  const yes = (w: string) => DICTS.en.has(w);

  it('accepts theme words on their cells, the spangram, and hint words', () => {
    let s = newGame(p);
    const r1 = submitPath(s, p.paths.TART!, yes);
    expect(r1.result).toBe('theme');
    s = r1.state;
    expect(submitPath(s, p.paths.TART!, yes).result).toBe('invalid');
    const r2 = submitPath(s, p.paths[p.spangram]!, yes);
    expect(r2.result).toBe('spangram');
    s = r2.state;
    expect(validTrace(s, [0, 2])).toBe(false);
    expect(submitPath(s, [0, 1, 6], yes).result).toBe('too-short');
  });

  it('earns hints from three extra words, outlines then spells a word, and wins', () => {
    let s = newGame(p);
    const extras = findPaths(s, DICTS.en).filter(
      (path) => submitPath(s, path, (w) => DICTS.en.has(w)).result === 'hint-word',
    );
    expect(extras.length).toBeGreaterThanOrEqual(3);
    let added = 0;
    for (const path of extras) {
      const r = submitPath(s, path, (w) => DICTS.en.has(w));
      if (r.result === 'hint-word') {
        s = r.state;
        added++;
      }
      if (added === 6) break;
    }
    s = takeHint(s);
    expect(s.hint?.spelled).toBe(false);
    s = takeHint(s);
    expect(s.hint?.spelled).toBe(true);
    for (const w of answers(p)) s = submitPath(s, p.paths[w]!, yes).state;
    expect(s.status).toBe('won');
    expect(shareLine(s)).toContain('🟡');
    expect(shareLine(s).match(/💡/g)?.length).toBe(2);
  });

  it('lets the word finder complete every puzzle', () => {
    for (const puzzle of PUZZLES) {
      let s = env.createInitialState({ puzzle: puzzle.id }, 1);
      for (let i = 0; i < 400 && s.status === 'playing'; i++) s = applyStrands(s, finderMove(s));
      expect(s.status, puzzle.id).toBe('won');
    }
  });
});

describeAdapterContract(env, {
  configs: [{ puzzle: 'en-cats' }, { puzzle: 'es-mar' }],
  playouts: 2,
  maxSteps: 600,
  illegalActions: () => ['p:0,40', 'p:', 'hint'].filter((a) => a !== 'hint') as never[],
});

it('keeps DFS action order after extras and solved words in both languages', () => {
  for (const p of PUZZLES) {
    const dict = DICTS[p.lang];
    let s = newGame(p);
    for (const w of answers(p)) {
      const paths = findPaths(s, dict);
      const extra = paths.find(
        (path) => submitPath(s, path, (x) => dict.has(x)).result === 'hint-word',
      );
      if (extra) s = submitPath(s, extra, (x) => dict.has(x)).state;
      const legal = paths.filter((path) =>
        ['theme', 'spangram', 'hint-word'].includes(submitPath(s, path, (x) => dict.has(x)).result),
      );
      expect(strandsActions(s).filter((a) => a !== 'hint')).toEqual(
        legal.map((path) => 'p:' + path.join(',')),
      );
      s = submitPath(s, p.paths[w]!, (x) => dict.has(x)).state;
    }
  }
});

it('keeps the original calendar and cycles every new board before repeating', () => {
  expect(new Set(PUZZLES.map((p) => p.id)).size).toBe(84);
  for (const lang of ['en', 'es'] as const) {
    const list = puzzlesFor(lang);
    expect(list.length).toBe(42);
    for (let day = 0; day < 365; day++)
      expect(dailyPuzzle(lang, day)).toBe(list[day % (lang === 'en' ? 12 : 8)]);
    const cycle = Array.from({ length: 24 }, (_, i) => dailyPuzzle(lang, 365 + i));
    expect(cycle[0]!.id).toBe(lang === 'en' ? 'en-airport' : 'es-aeropuerto');
    expect(new Set(cycle)).toEqual(new Set(list.slice(0, 24)));
    for (let i = 0; i < 365; i++) expect(dailyPuzzle(lang, 365 + i)).toBe(cycle[i % 24]);
    const next = Array.from({ length: 32 }, (_, i) => dailyPuzzle(lang, 730 + i));
    expect(next[0]).toBe(list[24]);
    expect(new Set(next)).toEqual(new Set(list.slice(0, 32)));
    for (let i = 0; i < 366; i++) expect(dailyPuzzle(lang, 730 + i)).toBe(next[i % 32]);
    const latest = Array.from({ length: 42 }, (_, i) => dailyPuzzle(lang, 1096 + i));
    expect(latest[0]).toBe(list[32]);
    expect(new Set(latest)).toEqual(new Set(list));
    expect(dailyPuzzle(lang, 1138)).toBe(latest[0]);
  }
});
it('never crosses a diagonal in any generated solution', () => {
  for (const p of PUZZLES) {
    const diagonals = new Set<string>();
    for (const path of Object.values(p.paths)) {
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1]!,
          b = path[i]!;
        if (Math.abs(a - b) === 1 || Math.abs(a - b) === COLS) continue;
        const key = Math.min(a % COLS, b % COLS) + ':' + Math.floor(Math.min(a, b) / COLS);
        expect(diagonals.has(key), p.id).toBe(false);
        diagonals.add(key);
      }
    }
  }
});

it('round trips every board without putting the answer in its URL', () => {
  for (const puzzle of PUZZLES) {
    const code = boardCode(puzzle);
    expect(code).toMatch(/^(en|es)-[0-9]+$/);
    expect(sharedBoard(code)).toBe(puzzle);
  }
  for (const invalid of ['en-0', 'es-43', 'en-0002', 'es-aeropuerto', 'de-1', undefined])
    expect(sharedBoard(invalid)).toBeUndefined();
});

it('every supplemental Spanish word earns credit on a real grid and only once per board', () => {
  const bonus = new Set(BONUS_ES.map(fold));
  expect(bonus.size).toBe(260);
  const seen = new Set<string>();
  for (const p of puzzlesFor('es')) {
    const s = newGame(p);
    const board = new Set<string>();
    for (const path of findPaths(s, bonus)) {
      const { state, word, result } = submitPath(s, path, (w) => DICTS.es.has(w));
      if (!bonus.has(word) || result !== 'hint-word') continue;
      expect(state.progress).toBe(1);
      expect(submitPath(state, path, (w) => DICTS.es.has(w)).result).toBe('already');
      seen.add(word);
      board.add(word);
    }
    expect(board.size, p.id).toBeGreaterThanOrEqual(19);
  }
  expect(seen).toEqual(bonus);
});

it('preserves decomposed Ñ while stripping accents from hint words', () => {
  expect(fold('cañón'.normalize('NFD'))).toBe('CAÑON');
});

it('replays pre-expansion evaluation seeds and allows explicit new puzzles', () => {
  const legacy = PUZZLES.slice(0, 48);
  for (let seed = 0; seed < 64; seed++) {
    const expected = new Rng(seed).pick(legacy).id;
    expect(env.reset(seed).puzzleId).toBe(expected);
    expect(env.createInitialState({}, seed).puzzleId).toBe(expected);
    for (const lang of ['en', 'es'] as const) {
      const ids = legacy.filter((p) => p.lang === lang);
      expect(env.createInitialState({ lang }, seed).puzzleId).toBe(new Rng(seed).pick(ids).id);
    }
  }
  for (const p of PUZZLES.slice(48)) {
    expect(env.createInitialState({ puzzle: p.id }, 1).puzzleId).toBe(p.id);
  }
});
