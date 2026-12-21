/** Parse explicit separators, accepting grouped integers only in groups of three.
 * A decimal comma in English must not silently turn 1,5 into 15. */
export function readNumber(text: string, locale: string): number | null {
  const raw = text.trim().replace('−', '-');
  if (!raw || raw.length > 80) return null;
  const normalized = locale === 'es' ? raw.replace(/[.,]/g, (c) => (c === ',' ? '.' : ',')) : raw;
  const matched =
    /^[+-]?(?:(?:\d{1,3}([, \u00a0\u202f])\d{3}(?:\1\d{3})*|\d+)(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i.test(
      normalized,
    );
  if (!matched) return null;
  const value = Number(normalized.replace(/[,\s]/g, ''));
  return Number.isFinite(value) ? value : null;
}
