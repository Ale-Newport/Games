import { resourceModel } from './resources';
import raw from '../order-of-magnitude/questions.json' with { type: 'json' };
import { TOPIC_OF, type Kind, type MagnitudeData } from '../order-of-magnitude/engine';
import type { Locale } from '../../core/i18n';

// Each challenge specifies a hypothetical model. The only measured number
// comes from the dated magnitude snapshot. Keep fractional units throughout.
export type Model = [string, string, string, string, string, string, number, string];
const models: Record<Kind, Model> = {
  'city-pop': [
    'If each city resident filled two 750 mL bottles, how much water would that take?',
    'Si cada habitante de la ciudad llenara dos botellas de 750 ml, ¿cuánta agua haría falta?',
    'L',
    'L',
    'residents',
    'habitantes',
    1.5,
    '× 2 × 0.75',
  ],
  'country-pop': [
    'If every resident recorded a 30-second message, how long would playback take?',
    'Si cada habitante grabara un mensaje de 30 segundos, ¿cuánto duraría la reproducción?',
    'days',
    'días',
    'residents',
    'habitantes',
    30 / 86400,
    '× 30 ÷ 86 400',
  ],
  gdp: [
    'What would one minute of GDP be worth, spread evenly over 365 days?',
    '¿A cuánto equivaldría un minuto de PIB repartido en 365 días?',
    'US$',
    'USD',
    'US$',
    'USD',
    1 / 525600,
    '÷ 365 ÷ 24 ÷ 60',
  ],
  'air-passengers': [
    'If each passenger carried 8 kg of luggage, what mass did airlines registered here carry in bags that year?',
    'Con 8 kg de equipaje por pasajero, ¿qué masa de equipaje transportaron las aerolíneas registradas aquí ese año?',
    'tonnes',
    'toneladas',
    'passengers',
    'pasajeros',
    0.008,
    '× 8 ÷ 1 000',
  ],
  tourists: [
    'How many rooms per night would international tourist arrivals need at 3 nights per visit, 2 people per room, over 365 days?',
    '¿Cuántas habitaciones por noche necesitarían las llegadas de turistas internacionales con 3 noches por visita, 2 personas por habitación y 365 días?',
    'rooms',
    'habitaciones',
    'arrivals',
    'llegadas',
    3 / 730,
    '× 3 ÷ 2 ÷ 365',
  ],
  'river-length': [
    'At 6 km/h, paddling 8 hours a day, how many days would the full river length take?',
    'A 6 km/h y remando 8 horas al día, ¿cuántos días llevaría recorrer toda la longitud del río?',
    'days',
    'días',
    'km',
    'km',
    1 / 48,
    '÷ 6 ÷ 8',
  ],
  'mountain-elev': [
    'How many 17 cm stair risers would reach this summit from sea level?',
    '¿Cuántos escalones de 17 cm harían falta para alcanzar esta cima desde el nivel del mar?',
    'steps',
    'escalones',
    'm',
    'm',
    100 / 17,
    '× 100 ÷ 17',
  ],
  'lake-area': [
    'How much rain would fall on this lake in a 1 mm shower?',
    '¿Qué volumen de agua caería sobre este lago con 1 mm de lluvia?',
    'm³',
    'm³',
    'km²',
    'km²',
    1000,
    '× 1 000 000 × 0.001',
  ],
  'island-area': [
    'If 1% of this island were replanted with one tree per 25 m², how many trees would grow there?',
    'Si se reforestara el 1 % de esta isla con un árbol por cada 25 m², ¿cuántos árboles habría?',
    'trees',
    'árboles',
    'km²',
    'km²',
    400,
    '× 1 000 000 × 0.01 ÷ 25',
  ],
  'country-area': [
    'At a scale of 1 to 1 million, how much paper would this territory cover on an equal-area map?',
    'A escala 1 a 1 millón, ¿cuánto papel ocuparía este territorio en un mapa de áreas equivalentes?',
    'cm²',
    'cm²',
    'km²',
    'km²',
    0.01,
    '× (100 000 ÷ 1 000 000)²',
  ],
  'building-height': [
    'How long would a lift at a constant 3 m/s take to rise the full height of this building?',
    '¿Cuánto tardaría un ascensor a 3 m/s constantes en subir toda la altura de este edificio?',
    'seconds',
    'segundos',
    'm',
    'm',
    1 / 3,
    '÷ 3',
  ],
  'bridge-length': [
    'How many 75 cm strides would span the entire bridge?',
    '¿Cuántos pasos de 75 cm cubrirían la longitud total del puente?',
    'steps',
    'pasos',
    'm',
    'm',
    1 / 0.75,
    '÷ 0.75',
  ],
  'ship-length': [
    'How many 25 m pool lengths equal the length of this ship?',
    '¿A cuántos largos de piscina de 25 m equivale la eslora del barco?',
    'lengths',
    'largos',
    'm',
    'm',
    1 / 25,
    '÷ 25',
  ],
  'body-diameter': [
    'Flying at 900 km/h, how long to circle this spherical world just above the surface?',
    'A 900 km/h, ¿cuánto se tardaría en dar la vuelta a este mundo esférico a ras de la superficie?',
    'hours',
    'horas',
    'km Ø',
    'km Ø',
    Math.PI / 900,
    '× π ÷ 900',
  ],
  'star-diameter': [
    'At 300,000 km/s, how long would light take to travel a distance equal to this star’s diameter in a vacuum?',
    'A 300 000 km/s, ¿cuánto tardaría la luz en recorrer en el vacío una distancia igual al diámetro de esta estrella?',
    'seconds',
    'segundos',
    'km Ø',
    'km Ø',
    1 / 300000,
    '÷ 300 000',
  ],
};
// Different physical models within space so a themed trio can exercise three
// reasoning strategies even though the source records contain only diameters.
const extra: Model[] = [
  [
    'At a scale where 1 cm represents 1,000 km, what diameter would a model of this world have?',
    'Si 1 cm representa 1000 km, ¿qué diámetro tendría la maqueta de este astro?',
    'cm',
    'cm',
    'km Ø',
    'km Ø',
    0.001,
    '÷ 1 000',
  ],
  [
    'How many hours would a ship travelling 50 km/s need to cover the circumference of this spherical star?',
    '¿Cuántas horas tardaría una nave a 50 km/s en recorrer la circunferencia de esta estrella esférica?',
    'hours',
    'horas',
    'km Ø',
    'km Ø',
    Math.PI / 180000,
    '× π ÷ 50 ÷ 3 600',
  ],
  [
    'If one pixel represents 2,000 km, how wide would this star look on screen?',
    'Si cada píxel representa 2000 km, ¿qué anchura tendría esta estrella en pantalla?',
    'pixels',
    'píxeles',
    'km Ø',
    'km Ø',
    1 / 2000,
    '÷ 2 000',
  ],
];
const codes: Partial<Record<Kind, string>> = {
  'country-pop': 'SP.POP.TOTL',
  gdp: 'NY.GDP.MKTP.CD',
  'air-passengers': 'IS.AIR.PSGR',
  tourists: 'ST.INT.ARVL',
};
const rows = (raw as unknown as MagnitudeData).questions;
const names = new Map<string, number>();
for (const [, k, , en, es] of rows)
  for (const key of [k + 'en' + en, k + 'es' + es]) names.set(key, (names.get(key) ?? 0) + 1);
// Keep only unambiguous labels in both languages.
const original = rows.flatMap(([id, kind, base, en, es, fame, year]) => {
  if (names.get(kind + 'en' + en) !== 1 || names.get(kind + 'es' + es) !== 1) return [];
  const number = Number(id.split(':')[0]!.slice(1));
  const variant =
    kind === 'body-diameter' && number % 2 === 0
      ? 0
      : kind === 'star-diameter' && number % 3 !== 0
        ? number % 3
        : -1;
  const model = extra[variant] ?? models[kind];
  const wb = id.startsWith('WB:');
  const url = wb
    ? 'https://data.worldbank.org/indicator/' + codes[kind] + '?locations=' + id.split(':')[1]
    : 'https://www.wikidata.org/wiki/' + id.split(':')[0];
  return [
    {
      id: kind + ':' + id,
      kind,
      variant,
      topic: TOPIC_OF[kind],
      fame,
      year,
      subject: { en, es },
      base,
      answer: base * model[6],
      url,
      source: wb ? 'World Bank · WDI · CC BY 4.0' : 'Wikidata · CC0',
    },
  ];
});
// The public index in each version is relative to the same frozen source order.
export const PACK_SIZE = original.length;
export const bank = [
  ...original,
  ...original.map((q, i) => {
    const variant = (q.kind === 'city-pop' || q.kind === 'star-diameter') && i % 2 === 1 ? -3 : -2;
    return {
      ...q,
      id: 'resources:' + q.id,
      variant,
      answer: q.base * resourceModel(q.kind, variant)[6],
    };
  }),
];
export type Question = (typeof bank)[number];
export function describeQuestion(q: Question, locale: Locale) {
  const [en, es, u, v, a, b, , expression] =
    q.variant <= -2 ? resourceModel(q.kind, q.variant) : (extra[q.variant] ?? models[q.kind]);
  const spanish = locale === 'es';
  return {
    title: q.subject[locale] + (q.year ? ' · ' + q.year : ''),
    prompt: spanish ? es : en,
    unit: spanish ? v : u,
    method:
      q.base.toLocaleString(locale, { maximumSignificantDigits: 9 }) +
      ' ' +
      (spanish ? b : a) +
      ' ' +
      (spanish ? expression.replaceAll('.', ',') : expression),
  };
}
