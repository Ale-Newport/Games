import { Rng } from '../../core/game-engine/random';
import { MIN_FAME, type Difficulty, type Topic } from '../order-of-magnitude/engine';
import { bank, PACK_SIZE } from './questions';

export const EPOCH = Date.UTC(2026, 11, 1);
export const dayNumber = (now = Date.now()) => Math.floor((now - EPOCH) / 86400000);
export const iso = (day: number) => new Date(EPOCH + day * 86400000).toISOString().slice(0, 10);
export const valid = (n: unknown): n is number => typeof n === 'number' && n >= 1e-9 && n <= 1e18;
export function factor(guess: number, answer: number) {
  if (!valid(guess) || !valid(answer)) throw new RangeError('Outside estimate range');
  return Math.max(guess / answer, answer / guess);
}
// Restricted arithmetic parser. No script evaluation or implicit multiplication.
export function calculate(input: string): number | null {
  if (input.length > 100) return null;
  const s = input.trim().replaceAll(',', '.').replaceAll('×', '*').replaceAll('÷', '/');
  let i = 0;
  function atom(): number {
    if (s[i] === '(') {
      i++;
      const v = sum();
      if (s[i++] !== ')') return NaN;
      return v;
    }
    const token = /^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i.exec(s.slice(i))?.[0];
    if (!token) return NaN;
    i += token.length;
    return Number(token);
  }
  function product() {
    let n = atom();
    while (s[i] === '*' || s[i] === '/') {
      const op = s[i++];
      const x = atom();
      n = op === '*' ? n * x : n / x;
    }
    return n;
  }
  function sum() {
    let n = product();
    while (s[i] === '+' || s[i] === '-') {
      const op = s[i++];
      const x = product();
      n = op === '+' ? n + x : n - x;
    }
    return n;
  }
  const result = sum();
  return i === s.length && valid(result) ? result : null;
}

export interface Run {
  ids: number[];
  guesses: number[];
}
export function isRun(value: unknown): value is Run {
  const s = value as Run;
  return (
    !!s &&
    Array.isArray(s.ids) &&
    s.ids.length === 3 &&
    new Set(s.ids).size === 3 &&
    s.ids.every(
      (i) => Number.isInteger(i) && !!bank[i] && i < PACK_SIZE === s.ids[0]! < PACK_SIZE,
    ) &&
    Array.isArray(s.guesses) &&
    s.guesses.length <= 3 &&
    s.guesses.every(valid)
  );
}
export function submit(run: Run, round: number, value: number): Run {
  if (run.guesses.length !== round || round >= 3 || !valid(value)) return run;
  return { ...run, guesses: [...run.guesses, value] };
}
export function factors(run: Run) {
  return run.guesses.map((g, i) => factor(g, bank[run.ids[i]!]!.answer));
}
export function score(run: Run) {
  if (run.guesses.length !== 3) throw new Error('Unfinished round');
  return factors(run).reduce((a, b) => a + b, 0) / 3;
}
export type Pack = 'v1' | 'v2';
const indices = Array.from({ length: PACK_SIZE }, (_, i) => i);
const resourceIndices = indices.map((i) => i + PACK_SIZE);
export const packOf = (run: Run): Pack => (run.ids[0]! < PACK_SIZE ? 'v1' : 'v2');
export function trioCode(run: Run) {
  return [packOf(run), ...run.ids.map((i) => i % PACK_SIZE)].join('-');
}
const dailyDeck = new Rng(630265).shuffle(indices.filter((i) => bank[i]!.fame >= 30));
// Interleave different model types within each trio without discarding any questions.
for (let i = 0; i < dailyDeck.length; i++) {
  const used = dailyDeck.slice(i - (i % 3), i).map((j) => bank[j]!.kind);
  let j = i;
  while (j < dailyDeck.length && used.includes(bank[dailyDeck[j]!]!.kind)) j++;
  if (j < dailyDeck.length) [dailyDeck[i], dailyDeck[j]] = [dailyDeck[j]!, dailyDeck[i]!];
}
export function daily(day: number): Run {
  return { ids: [0, 1, 2].map((n) => dailyDeck[(3 * day + n) % dailyDeck.length]!), guesses: [] };
}
export function deal(
  seed: number,
  topic: Topic = 'all',
  level: Difficulty = 'normal',
  history: number[] = [],
  pack: Pack = 'v1',
): Run {
  const rng = new Rng(seed);
  const recent = new Set(history);
  const allowed = (i: number) =>
    i < PACK_SIZE === (pack === 'v1') &&
    bank[i]!.fame >= MIN_FAME[level] &&
    (topic === 'all' || bank[i]!.topic === topic);
  const pool = pack === 'v1' ? indices : resourceIndices;
  const fresh = rng.shuffle(pool.filter((i) => allowed(i) && !recent.has(i)));
  const ids: number[] = [];
  for (let i = 0; i < 3; i++) {
    const k = fresh.findIndex((x) =>
      ids.every((y) => bank[y]!.kind !== bank[x]!.kind || bank[y]!.variant !== bank[x]!.variant),
    );
    const next =
      fresh.splice(Math.max(k, 0), 1)[0] ?? history.find((x) => allowed(x) && !ids.includes(x));
    if (next === undefined) throw new Error('Insufficient questions');
    ids.push(next);
  }
  return { ids, guesses: [] };
}
export function invitation(value?: string): Run | null {
  if (!value || !/^v[12]-\d{1,5}-\d{1,5}-\d{1,5}$/.test(value)) return null;
  const positions = value.split('-').slice(1).map(Number);
  if (positions.some((i) => i >= PACK_SIZE)) return null;
  const offset = value.startsWith('v2-') ? PACK_SIZE : 0;
  const run = { ids: positions.map((i) => i + offset), guesses: [] };
  return isRun(run) ? run : null;
}
export interface Saved {
  days: Record<number, Run>;
  dailyScores: Record<number, number>;
  history: number[];
  free: Run | null;
  best: number | null;
}
export const empty: Saved = { days: {}, dailyScores: {}, history: [], free: null, best: null };
export function isSaved(value: unknown): value is Saved {
  const s = value as Saved;
  return (
    !!s &&
    !!s.days &&
    typeof s.days === 'object' &&
    Object.entries(s.days).every(
      ([d, r]) => /^\d{1,6}$/.test(d) && isRun(r) && daily(+d).ids.join() === r.ids.join(),
    ) &&
    !!s.dailyScores &&
    typeof s.dailyScores === 'object' &&
    Object.values(s.dailyScores).every((n) => Number.isFinite(n) && n >= 1) &&
    Array.isArray(s.history) &&
    s.history.every((i) => Number.isInteger(i) && !!bank[i]) &&
    (s.free === null || (isRun(s.free) && s.free.guesses.length < 3)) &&
    (s.best === null || (Number.isFinite(s.best) && s.best >= 1))
  );
}
