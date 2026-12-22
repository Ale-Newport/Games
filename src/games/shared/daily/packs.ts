import { dateOf } from './calendar';

// Each date has exactly one canonical deal, including for links made before pack tags.
// Append boundaries only. Keep the corresponding old reader in the game's engine.
export const calendarGames = new Set([
  'word-rank',
  'word-warmth',
  'country-shape',
  'flag-reveal',
  'globe-hot-cold',
  'graph-forecast',
  'size-sense',
  'order-of-magnitude',
  'rough-guess',
  'closest-call',
  'plot-the-point',
  'price-check',
  'clue-ladder',
  'year-guess',
  'one-star-landmarks',
  'fact-match',
  'aerial-eye',
  'number-line',
  'trend-draw',
  'gap-graph',
  'equation-guess',
]);
export const ROTATION_START = 365; // Price Check and Aerial Eye
export const YEAR_PACK_TWO = 365; // 1 January 2027
export function packFor(id: string, day: number) {
  if (!calendarGames.has(id) || day < 0) return undefined;
  if (id === 'size-sense' && day >= 730) return '3'; // 1 January 2028
  if ((id === 'price-check' || id === 'aerial-eye') && day >= ROTATION_START) return '2';
  if (id === 'year-guess' && day >= YEAR_PACK_TWO) return '2';
  if ((id === 'one-star-landmarks' || id === 'plot-the-point' || id === 'size-sense') && day >= 365)
    return '2'; // 1 January 2027
  return '1';
}

export function challengeParams(id: string, day: number, wordLang?: 'en' | 'es') {
  const pack = packFor(id, day);
  return {
    challengeDate: dateOf(day),
    ...(pack ? { pack } : {}),
    ...(wordLang ? { wordLang } : {}),
  };
}
