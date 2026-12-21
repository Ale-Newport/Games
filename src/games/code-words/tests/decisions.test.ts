import { expect, it } from 'vitest';
import { loadVectors } from '../../shared/semantic/semantic';
import { newGame } from '../engine';
import { SKILLS, spymasterClue } from '../bots';

it.each(['en', 'es'] as const)(
  'preserves %s clue choices as cards are uncovered and skill changes',
  async (lang) => {
    const v = await loadVectors(lang);
    const game = newGame(42, lang);
    const clues = [SKILLS.easy, SKILLS.normal, SKILLS.hard, SKILLS.easy].map((skill, i) => {
      const state = { ...game, revealed: game.revealed.map((_, j) => j < i * 4) };
      return spymasterClue(v, state, i % 2 ? 'blue' : 'red', skill);
    });
    expect(clues).toMatchSnapshot();
  },
);
