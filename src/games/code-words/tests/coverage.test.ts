import { expect, it } from 'vitest';
import { loadVectors } from '../../shared/semantic/semantic';
import { clueProblem, giveClue, newGame, wordPoolFor } from '../engine';
import { operativeGuess, SKILLS, spymasterClue } from '../bots';

it.each(['en', 'es'] as const)(
  'reports every hidden %s label as a board word before checking clue vocabulary',
  async (lang) => {
    const v = await loadVectors(lang);
    const s = newGame(42, lang);
    for (const word of wordPoolFor(lang)) {
      s.words[0] = word;
      expect(
        clueProblem(s, word.toUpperCase(), 1, (w) => v.index.has(w)),
        word,
      ).toBe('on-board');
    }
  },
);

it.each([
  ['pants', 'jeans'],
  ['snowman', 'frosty'],
] as const)('allows both bot roles to associate %s with related clues', async (word, clue) => {
  const v = await loadVectors();
  const s = newGame(42);
  s.revealed.fill(true);
  s.words[0] = 'cloud';
  s.roles[0] = 'bystander';
  s.words[1] = word;
  s.roles[1] = s.turn;
  s.revealed[0] = s.revealed[1] = false;
  expect(operativeGuess(v, giveClue(s, clue, 1), 0.2)).toBe(1);
  const result = spymasterClue(v, s, s.turn, SKILLS.normal);
  expect(result.targets).toEqual([1]);
  expect(clueProblem(s, result.word, 1, (w) => v.index.has(w))).toBeNull();
  expect(operativeGuess(v, giveClue(s, result.word, 1), 0.2)).toBe(1);
});
