/**
 * How Draw Telephone bots play: they write sentences from templates around a drawable subject,
 * describe drawings with the doodle recognizer's best guess, and draw a sentence by picking the
 * drawable subject closest in meaning to its words (shared word vectors) and replaying a real
 * human doodle of it (Quick Draw, CC BY 4.0).
 */
import type { Rng } from '../../core/game-engine/random';
import { CLASSES, classify, type Model, type Stroke } from '../shared/doodle/doodle';
import { CLASS_NAMES } from '../shared/doodle/words';
import { lookup, similarity, type Vectors } from '../shared/semantic/semantic';

const name = (cls: string, lang: 'en' | 'es') => {
  const [en = '', es = ''] = CLASS_NAMES[cls]!.split('|');
  return (lang === 'en' ? en : es).split('/')[0]!;
};

// Keep the subject first. A prop later in the scene can be drawable too.
export const SCENES = [
  { en: 'on holiday', es: 'de vacaciones' },
  { en: 'under a waterfall', es: 'bajo una cascada' },
  { en: 'in the rain', es: 'bajo la lluvia' },
  { en: 'at night', es: 'de noche' },
  { en: 'having lunch', es: 'a la hora de comer' },
  { en: 'in space', es: 'en el espacio' },
  { en: 'on the beach', es: 'en la playa' },
  { en: 'on fire', es: 'en llamas' },
  { en: 'with a curly moustache', es: 'con bigote rizado' },
  { en: 'on roller skates', es: 'en patines' },
  { en: 'crossing the finish line', es: 'al cruzar la meta' },
  { en: 'at the bottom of the sea', es: 'en el fondo del mar' },
  { en: 'on a postage stamp', es: 'en un sello postal' },
  { en: 'on a pirate ship', es: 'en un barco pirata' },
  { en: 'inside a soap bubble', es: 'dentro de una pompa de jabón' },
  { en: 'with a superhero cape', es: 'con capa de superhéroe' },
  { en: 'at a birthday party', es: 'en una fiesta de cumpleaños' },
  { en: 'on a trampoline', es: 'en un trampolín' },
  { en: 'in a hot air balloon', es: 'en un globo aerostático' },
  { en: 'on a flying carpet', es: 'en una alfombra voladora' },
  { en: 'in a snowstorm', es: 'en una tormenta de nieve' },
  { en: 'inside a maze', es: 'dentro de un laberinto' },
  { en: 'in a museum', es: 'en un museo' },
  { en: 'on a skateboard', es: 'en monopatín' },
  { en: 'in a hammock', es: 'en una hamaca' },
  { en: 'in a volcano', es: 'dentro de un volcán' },
  { en: 'under a spotlight', es: 'bajo un foco' },
  { en: 'with a medal', es: 'con una medalla' },
  { en: 'on a concert stage', es: 'en el escenario de un concierto' },
  { en: 'inside a treasure chest', es: 'dentro de un cofre del tesoro' },
  { en: 'on a desert island', es: 'en una isla desierta' },
  { en: 'with a parachute', es: 'con paracaídas' },
];

function subjectName(cls: string, lang: 'en' | 'es') {
  const noun = name(cls, lang);
  if (lang === 'es') return noun;
  if (cls === 'scissors' || cls === 'pants') return 'a pair of ' + noun;
  if (cls === 'lightning') return 'a bolt of lightning';
  if (cls === 'ice cream') return 'an ice cream cone';
  return (/^[aeiou]/.test(noun) ? 'an ' : 'a ') + noun;
}

export function promptFor(subject: string, lang: 'en' | 'es', scene: (typeof SCENES)[number]) {
  const text = subjectName(subject, lang) + ' ' + scene[lang];
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function botSentence(lang: 'en' | 'es', rng: Rng, used: ReadonlySet<string> = new Set()) {
  const available = CLASSES.filter((id) => !used.has(id));
  const subject = rng.pick(available.length ? available : CLASSES);
  return { text: promptFor(subject, lang, rng.pick(SCENES)), subject };
}

export function botDescribe(
  model: Model,
  strokes: readonly Stroke[],
  lang: 'en' | 'es',
  rng: Rng,
): string {
  if (!strokes.length) return lang === 'en' ? 'an empty page' : 'una página en blanco';
  const [top, second] = classify(model, strokes, 2);
  const pick = second && top!.p < 0.4 && rng.chance(0.3) ? second : top!;
  const n = subjectName(pick.label, lang);
  return lang === 'en' ? n : n.charAt(0).toUpperCase() + n.slice(1);
}

const normalise = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z]+/g, ' ')
    .trim();
const subjects = CLASSES.flatMap((cls) =>
  CLASS_NAMES[cls]!.split(/[|/]/).map((alias) => [' ' + normalise(alias) + ' ', cls] as const),
).sort(([a], [b]) => b.length - a.length);

/** The drawable subject a sentence is most about: a named class, else the nearest by meaning. */
export function subjectOf(text: string, vectors: Vectors | null, rng: Rng): string {
  const joined = ' ' + normalise(text) + ' ';
  let first = Infinity;
  let match = '';
  for (const [phrase, cls] of subjects) {
    const index = joined.indexOf(phrase);
    if (index >= 0 && index < first) {
      first = index;
      match = cls;
    }
  }
  if (match) return match;
  if (vectors) {
    let best = '';
    let score = -1;
    // Vector lookups keep ñ and accents (the vectors fold them their own way).
    const rows = text
      .toLowerCase()
      .split(/[^a-záéíóúüñ]+/)
      .filter((w) => w.length > 1)
      .map((w) => lookup(vectors, w))
      .filter((x): x is number => x !== null);
    for (const cls of CLASSES) {
      // Each class is compared through its name in the vectors' language.
      const name =
        vectors.lang === 'es' ? (CLASS_NAMES[cls]!.split('|')[1]?.split('/')[0] ?? cls) : cls;
      const r = lookup(vectors, name.split(' ').at(-1)!);
      if (r === null) continue;
      for (const w of rows) {
        const s = similarity(vectors, w, r);
        if (s > score) {
          score = s;
          best = cls;
        }
      }
    }
    if (best) return best;
  }
  return rng.pick(CLASSES);
}

export function botDraw(
  text: string,
  doodles: Record<string, Stroke[][]>,
  vectors: Vectors | null,
  rng: Rng,
): Stroke[] {
  const cls = subjectOf(text, vectors, rng);
  const list = doodles[cls] ?? [];
  return list.length ? rng.pick(list) : [];
}
