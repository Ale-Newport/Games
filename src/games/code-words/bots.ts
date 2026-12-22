/**
 * Code Words bots, reasoning with the shared word vectors of the board's language.
 * Spymaster: among frequent words that are not on the board, find the clue that is closer to the
 * most of its team's words than to any word it must avoid (enemy agents, bystanders, and above all
 * the assassin), by a safety margin. Operative: touch the unrevealed words most similar to the clue,
 * stopping when the similarity drops.
 */
import { lookup, similarity, type Vectors } from '../shared/semantic/semantic';
import { clueValidator, type CodeState, type Team } from './engine';

export interface SpymasterSkill {
  /** Candidate clue words scanned (most frequent first). */
  vocabulary: number;
  /** Required gap between the clue's similarity to its targets and to any word to avoid. */
  margin: number;
  maxNumber: number;
}

export const SKILLS: Record<'easy' | 'normal' | 'hard', SpymasterSkill> = {
  easy: { vocabulary: 3000, margin: 0.1, maxNumber: 2 },
  normal: { vocabulary: 8000, margin: 0.06, maxNumber: 3 },
  hard: { vocabulary: 15000, margin: 0.04, maxNumber: 4 },
};

// Keep just the latest board per dictionary (at most 25 × 15,000 doubles for hard).
// Double precision preserves scores and tie order. Reveals, roles and clue legality
// are evaluated again on each turn and never enter the similarity table.
const boards = new WeakMap<Vectors, { words: string[]; scores: Float64Array[] }>();

// The English dictionary lacks two board nouns. Use the same average
// association for both seats. Never use these hints to validate human clues.
function cardSimilarity(v: Vectors, word: string) {
  const row = lookup(v, word);
  if (row !== null) return (clue: number) => similarity(v, clue, row);
  if (v.lang === 'en' && (word === 'pants' || word === 'snowman')) {
    const related = word === 'pants' ? ['jeans', 'clothing'] : ['snowball', 'frosty'];
    const rows = related.map((w) => lookup(v, w)).filter((r) => r !== null);
    if (rows.length)
      return (clue: number) =>
        rows.reduce((sum, r) => sum + similarity(v, clue, r), 0) / rows.length;
  }
  return () => 0;
}

function boardScores(v: Vectors, words: string[], count: number) {
  const cached = boards.get(v);
  if (
    cached &&
    cached.words.length === words.length &&
    cached.words.every((w, i) => w === words[i]) &&
    cached.scores[0]!.length >= count
  )
    return cached.scores;
  const scores = words.map((word) => {
    const score = cardSimilarity(v, word);
    const values = new Float64Array(count);
    for (let c = 0; c < count; c++) values[c] = score(c);
    return values;
  });
  boards.set(v, { words: [...words], scores });
  return scores;
}

export function spymasterClue(
  v: Vectors,
  s: CodeState,
  team: Team,
  skill: SpymasterSkill,
): { word: string; number: number; targets: number[] } {
  const open = s.words.map((_, i) => i).filter((i) => !s.revealed[i]);
  const count = Math.min(skill.vocabulary, v.words.length);
  const scores = boardScores(v, s.words, count);
  const own = open.filter((i) => s.roles[i] === team);
  const avoid = open.filter((i) => s.roles[i] !== team);
  let best = { word: '', number: 0, targets: [] as number[], score: -Infinity };
  const problem = clueValidator(s, (w) => v.index.has(w));
  for (let c = 0; c < count; c++) {
    const cw = v.words[c]!;
    if (cw.length < 3 || problem(cw, 1)) continue;
    const sim = (i: number) => scores[i]![c]!;
    // The danger line: the closest word to avoid, with the assassin weighted heavier.
    let danger = -1;
    for (const i of avoid)
      danger = Math.max(
        danger,
        sim(i) + (s.roles[i] === 'assassin' ? 0.08 : s.roles[i] === 'bystander' ? -0.02 : 0),
      );
    const targets = own
      .filter((i) => sim(i) > danger + skill.margin)
      .map((i) => [i, sim(i)] as const)
      .sort((a, b) => b[1] - a[1])
      .slice(0, skill.maxNumber);
    if (!targets.length) continue;
    const weakest = targets.at(-1)![1];
    const score = targets.length * 10 + (weakest - danger) * 5 + weakest;
    if (score > best.score)
      best = { word: cw, number: targets.length, targets: targets.map(([i]) => i), score };
  }
  if (!best.word) {
    // Nothing safe: point at the single closest own word with the best word that is legal.
    return {
      word:
        v.words.find((w) => w.length >= 3 && !problem(w, 1)) ??
        (v.lang === 'es' ? 'cosa' : 'thing'),
      number: 1,
      targets: own.slice(0, 1),
    };
  }
  return { word: best.word, number: best.number, targets: best.targets };
}

/** The operative's next touch for the current clue, or null to stop. */
export function operativeGuess(v: Vectors, s: CodeState, caution: number): number | null {
  if (!s.clue) return null;
  const c = lookup(v, s.clue.word);
  const open = s.words.map((_, i) => i).filter((i) => !s.revealed[i]);
  const scored = open
    .map((i) => {
      return [i, c === null ? 0 : cardSimilarity(v, s.words[i]!)(c)] as const;
    })
    .sort((a, b) => b[1] - a[1]);
  const [best, sim] = scored[0] ?? [null, 0];
  if (best === null) return null;
  // The first touch always happens; later ones only while the link is strong enough and the
  // clue's number has not been used up (the +1 bonus is taken only when confident).
  if (s.guessedThisTurn === 0) return best;
  if (s.guessedThisTurn >= s.clue.number && sim < caution + 0.15) return null;
  return sim >= caution ? best : null;
}
