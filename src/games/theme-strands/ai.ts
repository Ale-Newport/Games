/**
 * Theme Strands search: every free path in the grid that spells a dictionary word (or an answer),
 * found by a depth-first search guided by a prefix trie. The word-finder agent submits the longest
 * words first — theme words are usually long — and takes hints when it can.
 */
import {
  COLS,
  ROWS,
  adjacent,
  answers,
  letterAt,
  puzzleById,
  usedCells,
  type StrandsState,
} from './engine';

interface Trie {
  end: boolean;
  next: Map<string, Trie>;
}

const tries = new WeakMap<Set<string>, Trie>();

function trieOf(words: Set<string>): Trie {
  let t = tries.get(words);
  if (!t) {
    t = { end: false, next: new Map() };
    tries.set(words, t);
    for (const w of words) add(t, w);
  }
  return t;
}

function add(t: Trie, w: string) {
  let node = t;
  for (const ch of w) {
    let n = node.next.get(ch);
    if (!n) {
      n = { end: false, next: new Map() };
      node.next.set(ch, n);
    }
    node = n;
  }
  node.end = true;
}

/** Every legal path (4+ letters) through free cells that spells a word of the dictionary. */
export function findPaths(s: StrandsState, dict: Set<string>, maxLen = 12): number[][] {
  const p = puzzleById(s.puzzleId);
  // Only the dictionary is shared. Adding answers to its cached trie made
  // results depend on which puzzles were searched earlier in the session.
  const root = trieOf(dict);
  const local: Trie = { end: false, next: new Map() };
  for (const w of answers(p)) add(local, w);
  const used = usedCells(s);
  const out: number[][] = [];
  const rec = (path: number[], node: Trie | undefined, answer: Trie | undefined) => {
    if ((node?.end || answer?.end) && path.length >= 4) out.push([...path]);
    if (path.length >= maxLen) return;
    const last = path[path.length - 1]!;
    for (let c = 0; c < COLS * ROWS; c++) {
      if (used.has(c) || path.includes(c) || !adjacent(last, c)) continue;
      const letter = letterAt(p, c);
      const n = node?.next.get(letter);
      const a = answer?.next.get(letter);
      if (n || a) {
        path.push(c);
        rec(path, n, a);
        path.pop();
      }
    }
  };
  for (let c = 0; c < COLS * ROWS; c++) {
    if (used.has(c)) continue;
    const letter = letterAt(p, c);
    const n = root.next.get(letter);
    const a = local.next.get(letter);
    if (n || a) rec([c], n, a);
  }
  return out;
}

export function wordOf(s: StrandsState, path: readonly number[]): string {
  const p = puzzleById(s.puzzleId);
  return path.map((c) => letterAt(p, c)).join('');
}
