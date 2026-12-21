import type { Vectors } from './semantic';

// A secret retains at least 120 kB of scores. Keep only the eight most recently
// used per vector table so extended practice and AI runs have a fixed budget.
export function cacheSecrets<T extends object>(compute: (v: Vectors, secret: string) => T) {
  const tables = new WeakMap<Vectors, Map<string, T>>();
  return (v: Vectors, secret: string): T => {
    let recent = tables.get(v);
    if (!recent) {
      recent = new Map();
      tables.set(v, recent);
    }
    const value = recent.get(secret) ?? compute(v, secret);
    recent.delete(secret);
    recent.set(secret, value);
    if (recent.size > 8) recent.delete(recent.keys().next().value!);
    return value;
  };
}
