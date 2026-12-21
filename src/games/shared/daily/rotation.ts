/** History is kept in last-play order, oldest first. Ignore other filters' entries. */
export function unseenFirst<T>(eligible: readonly T[], recent: ReadonlySet<T>): T[] {
  const fresh = eligible.filter((id) => !recent.has(id));
  if (fresh.length) return fresh;
  const allowed = new Set(eligible);
  for (const id of recent) if (allowed.has(id)) return [id];
  return [];
}
