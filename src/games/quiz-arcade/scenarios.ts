import { Rng } from '../../core/game-engine/random';
import { item, type Quiz, type QuizItem } from '../shared/quiz/engine';

// Parameters, template order and shuffle are part of each challenge ID.
// Keep the original arithmetic next to the bilingual question for review.
function problem(answer: number, working: string, en: string, es: string) {
  return item(String(answer), { en, es }, { working });
}

function garden(r: Rng) {
  const w = r.range(6, 12),
    h = r.range(5, 15),
    gate = r.range(2, 4);
  const rows = r.range(4, 12),
    beds = r.range(3, 8),
    plants = r.range(5, 12);
  const edge = r.range(3, 12),
    path = r.range(2, 4),
    tub = r.range(4, 11);
  const bags = r.range(3, 7),
    cost = r.range(5, 16),
    cut = r.range(2, 5);
  const litres = r.range(4, 9),
    barrels = r.range(2, 7);
  return [
    problem(
      2 * (w + h) - gate,
      `2 * (${w} + ${h}) - ${gate}`,
      `Fence a ${w} × ${h} m garden except for a ${gate} m gate. How many metres of fence?`,
      `Un jardín de ${w} × ${h} m tiene una puerta de ${gate} m. ¿Cuántos metros de valla faltan para rodearlo?`,
    ),
    problem(
      rows * (plants - 2),
      `${rows} * (${plants} - 2)`,
      `${rows} rows have ${plants} seedlings each. Two per row wilt. How many survive?`,
      `Hay ${rows} filas de ${plants} brotes. Se marchitan dos por fila. ¿Cuántos sobreviven?`,
    ),
    problem(
      (edge + 2 * path) ** 2 - edge ** 2,
      `(${edge} + 2 * ${path}) * (${edge} + 2 * ${path}) - ${edge} * ${edge}`,
      `A square pond has sides of ${edge} m. A path ${path} m wide surrounds it outside, including corners. Path area in m²?`,
      `Un estanque cuadrado de ${edge} m de lado tiene un camino exterior de ${path} m de ancho, incluidas las esquinas. ¿Cuántos m² ocupa el camino?`,
    ),
    problem(
      beds * litres * 2,
      `${beds} * ${litres} * 2`,
      `Give each of ${beds} beds ${litres} litres at dawn and again at dusk. Litres per day?`,
      `Riegas ${beds} bancales con ${litres} litros cada uno al amanecer y otra vez al anochecer. ¿Litros al día?`,
    ),
    problem(
      bags * cost - cut,
      `${bags} * ${cost} - ${cut}`,
      `${bags} bags of soil cost ${cost} each. One coupon takes ${cut} off the order. Total paid?`,
      `Compras ${bags} sacos de tierra a ${cost} cada uno. Un cupón descuenta ${cut} del total. ¿Cuánto pagas?`,
    ),
    problem(
      tub * barrels,
      `${barrels} * ${tub * 5} / 5`,
      `${barrels} barrels hold ${tub * 5} litres each. How many full 5-litre cans can you fill from them?`,
      `Tienes ${barrels} barriles con ${tub * 5} litros cada uno. ¿Cuántas regaderas de 5 litros puedes llenar?`,
    ),
    problem(
      rows + 1,
      `${rows * gate} / ${gate} + 1`,
      `Place posts every ${gate} m on a straight ${rows * gate} m line. Include both ends. How many posts?`,
      `Colocas postes cada ${gate} m en una línea recta de ${rows * gate} m, incluidos los dos extremos. ¿Cuántos postes usas?`,
    ),
    problem(
      beds * plants,
      `${beds * plants * 4} / 4`,
      `A quarter of ${beds * plants * 4} seeds sprout. How many sprout?`,
      `Germina la cuarta parte de ${beds * plants * 4} semillas. ¿Cuántas germinan?`,
    ),
  ];
}

function parcels(r: Rng) {
  const loads = r.range(3, 9),
    cartons = r.range(6, 14),
    left = r.range(2, 5);
  const kg = r.range(2, 9),
    tare = r.range(2, 6),
    count = r.range(4, 11);
  const trucks = r.range(2, 7),
    distance = r.range(7, 28),
    laps = r.range(2, 5);
  const teams = r.range(3, 6),
    pace = r.range(4, 8),
    delay = r.range(3, 16);
  return [
    problem(
      loads + 1,
      `(${loads * cartons + left} - ${left}) / ${cartons} + 1`,
      `A van carries ${cartons} boxes at most. Minimum trips for ${loads * cartons + left} boxes?`,
      `Una furgoneta lleva como máximo ${cartons} cajas. ¿Cuántos viajes necesita como mínimo para ${loads * cartons + left} cajas?`,
    ),
    problem(
      kg * count + tare,
      `${count} * ${kg} + ${tare}`,
      `An empty crate weighs ${tare} kg. Add ${count} parcels of ${kg} kg each. Gross weight in kg?`,
      `Un cajón vacío pesa ${tare} kg. Añades ${count} paquetes de ${kg} kg cada uno. ¿Peso total en kg?`,
    ),
    problem(
      trucks * distance * 2,
      `${trucks} * 2 * ${distance}`,
      `${trucks} trucks each visit a depot ${distance} km away and return. Total km across the fleet?`,
      `${trucks} camiones van a un almacén a ${distance} km y vuelven. ¿Cuántos km recorre la flota en total?`,
    ),
    problem(
      teams * pace * laps,
      `${teams} * ${pace} * ${laps}`,
      `${teams} teams each pack ${pace} boxes per minute for ${laps} minutes. How many boxes?`,
      `${teams} equipos embalan ${pace} cajas por equipo y minuto durante ${laps} minutos. ¿Cuántas cajas embalan?`,
    ),
    problem(
      left,
      `${cartons * loads + left} - ${loads} * ${cartons}`,
      `Group ${cartons * loads + left} labels into full sheets of ${cartons}. How many loose labels remain?`,
      `Agrupas ${cartons * loads + left} etiquetas en hojas completas de ${cartons}. ¿Cuántas etiquetas quedan sueltas?`,
    ),
    problem(
      count,
      `(${count * trucks + delay} - ${delay}) / ${trucks}`,
      `Of ${count * trucks + delay} packages, ${delay} stay behind. Split the rest equally among ${trucks} trucks. Packages per truck?`,
      `De ${count * trucks + delay} paquetes se quedan ${delay} en el almacén. Repartes los demás entre ${trucks} camiones por igual. ¿Paquetes por camión?`,
    ),
    problem(
      laps * pace + delay,
      `${laps} * ${pace} + ${delay}`,
      `Scan ${laps} pallets for ${pace} minutes each, plus one ${delay}-minute break. Total minutes?`,
      `Escaneas ${laps} palés durante ${pace} minutos cada uno y haces una pausa de ${delay} minutos. ¿Minutos en total?`,
    ),
    problem(
      100 - loads * kg,
      `100 - ${loads} * ${kg}`,
      `A 100 kg lift holds ${loads} packages of ${kg} kg each. How many more kg can it take?`,
      `Un montacargas de 100 kg de capacidad lleva ${loads} paquetes de ${kg} kg. ¿Cuántos kg más admite?`,
    ),
  ];
}

function deck(
  id: string,
  title: Quiz['title'],
  description: Quiz['description'],
  salt: number,
  build: (rng: Rng) => QuizItem[],
): Quiz {
  const generate = (seed: number) => build(new Rng((seed ^ salt) >>> 0));
  return {
    id,
    title,
    description,
    category: 'maths',
    format: 'slideshow',
    seconds: 180,
    shuffle: true,
    featuredFrom: 20280101,
    wholeNumbers: true,
    generate,
    items: generate(0),
  };
}

export const SCENARIOS = [
  deck(
    'garden-1',
    { en: 'Plan a garden', es: 'Diseña un jardín' },
    {
      en: 'Solve eight garden problems. Type whole numbers without units. Each new game changes the figures.',
      es: 'Resuelve ocho problemas de jardinería. Escribe enteros sin unidades. Los datos cambian en cada partida.',
    },
    20401,
    garden,
  ),
  deck(
    'parcels-1',
    { en: 'Run a parcel depot', es: 'Organiza los envíos' },
    {
      en: 'Pack, weigh and route deliveries. Type whole numbers without units. Each new game changes the figures.',
      es: 'Embala, pesa y reparte envíos. Escribe enteros sin unidades. Los datos cambian en cada partida.',
    },
    20402,
    parcels,
  ),
];
