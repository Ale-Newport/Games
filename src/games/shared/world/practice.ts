import { Rng } from '../../../core/game-engine/random';

// Explicit seeds and AI sessions still use each game's original randomGame.
// For ordinary practice keep today's answer out of the pool. Once all eligible
// countries have appeared, mix the oldest fifth rather than looping in order.
export function practiceTarget(
  targets: readonly string[],
  seen: readonly string[],
  today: string,
  seed: number,
) {
  const eligible = new Set(targets.filter((id) => id !== today));
  const history = Array.from(new Set(seen.filter((id) => eligible.has(id)).reverse())).reverse();
  const recent = new Set(history);
  const fresh = Array.from(eligible).filter((id) => !recent.has(id));
  const pool = fresh.length ? fresh : history.slice(0, Math.ceil(history.length / 5));
  return new Rng(seed >>> 0).pick(pool);
}
