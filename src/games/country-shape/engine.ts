/**
 * Pure rules for #209 Country Shape (ruleset `country-shape-6`): name the country from its
 * silhouette in six guesses. Each wrong guess shows the distance between the two countries'
 * centroids, a compass arrow towards the target and a proximity percentage. After the round,
 * two bonus questions: the capital and the flag, each from four options.
 */
import { Rng } from '../../core/game-engine/random';
import { clue } from '../shared/world/clues';
import { COUNTRIES, centroidKm } from '../shared/world/world';

export const MAX_GUESSES = 6;
export const EPOCH = Date.UTC(2026, 0, 1);

/** Targets: countries large enough to recognise (1,000 km² or more), excluding non-sovereign shapes. */
export const TARGETS: readonly string[] = COUNTRIES.filter(
  (c) => c.area >= 1000 && !['GL', 'PR', 'EH'].includes(c.iso2),
).map((c) => c.iso2);
export const GUESSABLE = new Set(COUNTRIES.map((c) => c.iso2));

export type BonusResult = 'pending' | 'right' | 'wrong';

export interface ShapeState {
  target: string;
  spin?: number;
  gameNo: number | null;
  guesses: string[];
  status: 'playing' | 'won' | 'lost';
  capitalOptions: string[];
  flagOptions: string[];
  capital: BonusResult;
  flag: BonusResult;
}

export { clue, type Clue } from '../shared/world/clues';

export function gameNumber(date = new Date()): number {
  return Math.floor(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - EPOCH) / 86_400_000,
  );
}

export function dailyTarget(gameNo: number): string {
  const order = new Rng(20260209).shuffle(TARGETS);
  return order[((gameNo % order.length) + order.length) % order.length]!;
}

/** Four options including the target: its nearest other countries make good decoys. */
function options(target: string, rng: Rng): string[] {
  const near = TARGETS.filter((c) => c !== target)
    .sort((a, b) => centroidKm(a, target) - centroidKm(b, target))
    .slice(0, 8);
  return rng.shuffle([target, ...rng.shuffle(near).slice(0, 3)]);
}

export function newGame(target: string, gameNo: number | null, seed: number): ShapeState {
  const rng = new Rng(seed >>> 0);
  return {
    target,
    gameNo,
    guesses: [],
    status: 'playing',
    capitalOptions: options(target, rng),
    flagOptions: options(target, rng),
    capital: 'pending',
    flag: 'pending',
  };
}

export function randomGame(seed: number): ShapeState {
  return newGame(new Rng(seed >>> 0).pick(TARGETS), null, seed);
}

// A v1 code selects a row in a seeded permutation of the frozen target pool.
// Both the rotation and the bonus order can be reconstructed without history.
function spinOrder(nonce: number) {
  return new Rng(nonce ^ 0x3068af01).shuffle(TARGETS);
}
export function rotatedPractice(target: string, seed: number): ShapeState {
  const nonce = (seed >>> 0) >>> 8;
  const index = spinOrder(nonce).indexOf(target);
  if (index < 0 || index >= 256) throw new RangeError('Unknown rotation target');
  const spin = nonce * 256 + index;
  return { ...newGame(target, null, spin), spin };
}
export function readSpin(value: string | undefined): ShapeState | null {
  if (!value || !/^1-(0|[1-9]\d{0,9})$/.test(value)) return null;
  const spin = Number(value.slice(2));
  if (spin > 0xffffffff) return null;
  const target = spinOrder(spin >>> 8)[spin % 256];
  return target ? { ...newGame(target, null, spin), spin } : null;
}
export function rotation(spin: number) {
  return new Rng(spin ^ 0x4abc3132).pick([45, 90, 135, 180, 225, 270, 315]);
}

export function guess(s: ShapeState, iso2: string): ShapeState {
  if (s.status !== 'playing' || !GUESSABLE.has(iso2) || s.guesses.includes(iso2)) return s;
  const guesses = [...s.guesses, iso2];
  const status = iso2 === s.target ? 'won' : guesses.length >= MAX_GUESSES ? 'lost' : 'playing';
  return { ...s, guesses, status };
}

export function answerBonus(s: ShapeState, kind: 'capital' | 'flag', iso2: string): ShapeState {
  if (s.status === 'playing' || s[kind] !== 'pending') return s;
  return { ...s, [kind]: iso2 === s.target ? 'right' : 'wrong' };
}

export function share(s: ShapeState, label: string): string {
  const rows = s.guesses.map((g) => {
    const c = clue(g, s.target);
    const full = Math.floor(c.proximity / 20);
    const half = c.proximity % 20 >= 10 ? 1 : 0;
    return `${'🟩'.repeat(full)}${'🟨'.repeat(half)}${'⬜'.repeat(5 - full - half)}${c.arrow}`;
  });
  const best = Math.max(0, ...s.guesses.map((g) => clue(g, s.target).proximity));
  const head = `${label}${s.gameNo !== null ? ` #${s.gameNo + 1}` : ''} ${s.status === 'won' ? s.guesses.length : 'X'}/${MAX_GUESSES} (${best}%)`;
  const stars = `${s.capital === 'right' ? '⭐' : ''}${s.flag === 'right' ? '⭐' : ''}`;
  return [head, ...rows, stars].filter(Boolean).join('\n');
}

export function isValidState(v: unknown): v is ShapeState {
  if (typeof v !== 'object' || v === null) return false;
  const s = v as ShapeState;
  return (
    (s.spin === undefined ||
      (s.gameNo === null &&
        Number.isInteger(s.spin) &&
        readSpin('1-' + s.spin)?.target === s.target)) &&
    typeof s.target === 'string' &&
    GUESSABLE.has(s.target) &&
    Array.isArray(s.guesses) &&
    s.guesses.every((g) => GUESSABLE.has(g)) &&
    Array.isArray(s.capitalOptions) &&
    Array.isArray(s.flagOptions) &&
    ['playing', 'won', 'lost'].includes(s.status)
  );
}
