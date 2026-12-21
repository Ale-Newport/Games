/** Length formatting in metric or imperial units, with sensible unit steps. */
export type Units = 'metric' | 'imperial';

function num(v: number, locale: string, digits = 3): string {
  const compact = Math.abs(v) >= 1e6;
  return new Intl.NumberFormat(locale === 'es' ? 'es-ES' : 'en-US', {
    notation: compact ? 'compact' : 'standard',
    maximumSignificantDigits: digits,
    useGrouping: true,
  }).format(v);
}

export function formatLength(m: number, units: Units, locale: string): string {
  if (units === 'imperial') {
    const ft = m / 0.3048;
    if (ft < 1) return `${num(ft * 12, locale)} in`;
    if (ft < 5280) return `${num(ft, locale)} ft`;
    return `${num(ft / 5280, locale, 4)} mi`;
  }
  if (m < 1) return `${num(m * 100, locale)} cm`;
  if (m < 1000) return `${num(m, locale)} m`;
  return `${num(m / 1000, locale, 4)} km`;
}

/** Larger measurement divided by the smaller (always ≥ 1). */
export const ratioOf = (guess: number, actual: number) => Math.max(guess / actual, actual / guess);

/** Slider position (0–1000) ↔ size on a log scale over the guess range. */
export const toSlider = (m: number, [lo, hi]: [number, number]) =>
  Math.round((Math.log(m / lo) / Math.log(hi / lo)) * 1000);
export const fromSlider = (v: number, [lo, hi]: [number, number]) =>
  v <= 0 ? lo : v >= 1000 ? hi : lo * Math.pow(hi / lo, v / 1000);

// With two decimal places, smaller differences round to a misleading 1×.
export function ratioHint(guess: number, actual: number) {
  if (guess === actual) return 'reveal.exact';
  if (ratioOf(guess, actual) < 1.005) return 'reveal.near';
  return guess < actual ? 'reveal.small' : 'reveal.big';
}
