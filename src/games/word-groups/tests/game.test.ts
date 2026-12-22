import { describe, expect, it } from 'vitest';
import {
  dailyPuzzle,
  deselectAll,
  isValidState,
  newGame,
  puzzleById,
  revealOrder,
  shareGrid,
  shuffle,
  submit,
  toggle,
  type GroupsState,
} from '../engine';
import { PUZZLES, FIRST_EXPANSION, SECOND_EXPANSION } from '../puzzles';

const pick = (s: GroupsState, words: readonly string[]) =>
  words.reduce((acc, w) => toggle(acc, w), deselectAll(s));

describe('Word Groups puzzles', () => {
  it('has well-formed puzzles: four groups of four, sixteen distinct words', () => {
    expect(PUZZLES.filter((p) => p.lang === 'en').length).toBeGreaterThanOrEqual(16);
    expect(PUZZLES.filter((p) => p.lang === 'es').length).toBeGreaterThanOrEqual(12);
    expect(new Set(PUZZLES.map((p) => p.id)).size).toBe(PUZZLES.length);
    for (const p of PUZZLES) {
      const words = p.groups.flatMap((g) => g.words);
      expect(words, p.id).toHaveLength(16);
      expect(new Set(words).size, `${p.id} repeats a word`).toBe(16);
      for (const g of p.groups) expect(g.label.length, p.id).toBeGreaterThan(2);
    }
  });
});

describe('Word Groups rules', () => {
  const p = puzzleById('en-7');

  it('solves a group, says one away and counts mistakes', () => {
    let s = newGame(p, 1);
    s = pick(s, p.groups[1]!.words);
    let r = submit(s);
    expect(r.feedback).toBe('solved');
    expect(r.state.board).toHaveLength(12);
    s = pick(r.state, ['TOAST', 'EULOGY', 'LECTURE', 'NICK']);
    r = submit(s);
    expect(r.feedback).toBe('one-away');
    expect(r.state.mistakes).toBe(1);
    expect(submit(r.state).feedback).toBe('repeat');
    s = pick(r.state, ['TOAST', 'BACON', 'NICK', 'PINCH']);
    r = submit(s);
    expect(r.feedback).toBe('wrong');
    expect(
      toggle(
        toggle(toggle(toggle(toggle(deselectAll(r.state), 'TOAST'), 'BACON'), 'NICK'), 'PINCH'),
        'LIFT',
      ).selected,
    ).toHaveLength(4);
  });

  it('wins with all four groups and loses on the fourth mistake', () => {
    let s = newGame(p, 2);
    for (const g of [3, 0, 2, 1]) s = submit(pick(s, p.groups[g]!.words)).state;
    expect(s.status).toBe('won');
    expect(s.solved).toEqual([3, 0, 2, 1]);
    expect(shareGrid(s).split('\n')[0]).toBe('🟪🟪🟪🟪');
    let t = newGame(p, 3);
    const wrongs = [
      ['CEREAL', 'POACH', 'TOAST', 'NICK'],
      ['BACON', 'FRY', 'EULOGY', 'PINCH'],
      ['WAFFLE', 'SCRAMBLE', 'LECTURE', 'LIFT'],
      ['PORRIDGE', 'BOIL', 'SERMON', 'SWIPE'],
    ];
    for (const w of wrongs) t = submit(pick(t, w)).state;
    expect(t.status).toBe('lost');
    expect(revealOrder(t)).toEqual([0, 1, 2, 3]);
    expect(isValidState(t)).toBe(true);
  });

  it('shuffles only the board order and picks daily puzzles per language', () => {
    const s = newGame(p, 4);
    const t = shuffle(s);
    expect([...t.board].sort()).toEqual([...s.board].sort());
    expect(dailyPuzzle('es', 10).lang).toBe('es');
    expect(dailyPuzzle('en', 10)).toBe(dailyPuzzle('en', 10));
  });
});

describe('Word Groups AI', () => {
  it('clusters by meaning well enough to solve some English puzzles', async () => {
    const { env, applyGroups, vectors } = await import('../ai-adapter');
    const { clusterMove } = await import('../ai');
    let solvedGroups = 0;
    for (const p of PUZZLES.filter((x) => x.lang === 'en')) {
      let s = env.createInitialState({ puzzle: p.id }, 1);
      while (s.status === 'playing') s = applyGroups(s, clusterMove(vectors, s));
      solvedGroups += s.solved.length;
    }
    expect(solvedGroups).toBeGreaterThanOrEqual(12); // measured: 16 groups over 16 puzzles
  });

  it('clusters Spanish puzzles with Spanish vectors', async () => {
    const { env, applyGroups, AGENT_PRESETS } = await import('../ai-adapter');
    const agent = AGENT_PRESETS.find((a) => a.id === 'clusterer')!.create();
    const { Rng } = await import('../../../core/game-engine/random');
    let solvedGroups = 0;
    for (const p of PUZZLES.filter((x) => x.lang === 'es')) {
      let s = env.createInitialState({ puzzle: p.id }, 1);
      while (s.status === 'playing')
        s = applyGroups(s, agent.selectAction(env, s, 0, { rng: new Rng(1) }));
      solvedGroups += s.solved.length;
    }
    // measured: 25 groups over 12 puzzles (0 when English vectors read Spanish words)
    expect(solvedGroups).toBeGreaterThanOrEqual(18);
  });
});

it('keeps the original 2026 rotation and deals 36 unique puzzles per language from January 2027', () => {
  for (const lang of ['en', 'es'] as const) {
    const at = (day: number) => dailyPuzzle(lang, day).id;
    expect([0, 100, 364].map(at)).toEqual(
      lang === 'en' ? ['en-11', 'en-1', 'en-11'] : ['es-17', 'es-10', 'es-10'],
    );
    const cycle = Array.from({ length: 36 }, (_, i) => at(365 + i));
    expect(new Set(cycle)).toEqual(
      new Set(FIRST_EXPANSION.filter((p) => p.lang === lang).map((p) => p.id)),
    );
    expect(new Set(cycle).size).toBe(36);
    expect(at(364)).not.toBe(at(365));
    for (let i = 0; i < 365; i++) expect(at(365 + i)).toBe(cycle[i % 36]);
    const next = Array.from({ length: 44 }, (_, i) => at(730 + i));
    expect(new Set(next)).toEqual(
      new Set(SECOND_EXPANSION.filter((p) => p.lang === lang).map((p) => p.id)),
    );
    expect(new Set(next).size).toBe(44);
    expect(at(729)).not.toBe(at(730));
    for (let i = 0; i < 366; i++) expect(at(730 + i)).toBe(next[i % 44]);
    const latest = Array.from({ length: 56 }, (_, i) => at(1096 + i));
    expect(new Set(latest)).toEqual(
      new Set(PUZZLES.filter((p) => p.lang === lang).map((p) => p.id)),
    );
    expect(new Set(latest).size).toBe(56);
    expect(at(1095)).not.toBe(at(1096));
    expect(at(1152)).toBe(at(1096));
  }
});

it('has distinct solutions across the catalogue and solves each new board with a reload per group', () => {
  const groups = new Set<string>();
  for (const p of PUZZLES) {
    for (const g of p.groups) {
      const key = [...g.words].sort().join('|');
      expect(groups.has(key), p.id + ' ' + key).toBe(false);
      groups.add(key);
    }
  }
  const additions = PUZZLES.slice(52);
  expect(additions).toHaveLength(60);
  for (const p of additions) {
    expect(p.groups[3].explanation?.length).toBeGreaterThan(20);
    let s = newGame(p, 1);
    for (const g of p.groups) {
      const restored: unknown = JSON.parse(JSON.stringify(s));
      if (!isValidState(restored)) throw new Error('Rejected ' + p.id);
      s = submit(pick(restored, g.words)).state;
    }
    expect(s.status).toBe('won');
    expect(shareGrid(s)).not.toContain(p.groups[3].explanation);
  }
});
