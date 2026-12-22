import { clue } from './clues';
import { country } from './world';

const points = {
  en: ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'],
  es: ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'],
};
type Language = 'en' | 'es';
export function bearingLabel(angle: number, lang: Language) {
  return points[lang][Math.round(angle / 45) % 8] + ' · ' + (Math.round(angle) % 360) + '°';
}

// Read the latest clue as a whole after a guess. Earlier directions remain
// available in the list without relying on a rotated glyph.
export function LastClue({
  guess,
  target,
  lang,
  units,
}: {
  guess?: string;
  target: string;
  lang: Language;
  units: (km: number) => string;
}) {
  const c = guess ? clue(guess, target) : null;
  return (
    <div role="status" aria-atomic="true" className="visually-hidden" data-testid="last-clue">
      {c &&
        guess &&
        (guess === target
          ? lang === 'es'
            ? 'Acierto'
            : 'Correct'
          : [
              country(guess).name[lang],
              units(c.km),
              bearingLabel(c.bearing, lang),
              c.proximity + '%',
            ].join(' · '))}
    </div>
  );
}
