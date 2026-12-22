import { Rng } from '../../core/game-engine/random';

export interface Point {
  x: number;
  y: number;
}
export interface Target extends Point {
  id: string;
  width: number;
  height: number;
  en: string;
  es: string;
}

// Coordinates refer to the untrimmed local thumbnails. Keep v1 order and
// dimensions stable. A new crop needs a fresh review and a new link version.
function target(
  id: number,
  width: number,
  height: number,
  x: number,
  y: number,
  en: string,
  es: string,
): Target {
  return { id: 'Q' + id, width, height, x, y, en, es };
}
export const TARGETS: readonly Target[] = [
  target(
    61,
    380,
    247,
    116,
    206,
    'Mark the base of the white obelisk.',
    'Marca la base del obelisco blanco.',
  ),
  target(
    107635,
    380,
    253,
    169,
    134,
    'Find the centre of the dark lake inside the snowy rim.',
    'Busca el centro del lago oscuro rodeado de nieve.',
  ),
  target(
    168714,
    380,
    252,
    187,
    131,
    'Mark the centre of the circular crater, including its shadowed half.',
    'Marca el centro del cráter circular, contando también la mitad en sombra.',
  ),
  target(
    172732,
    380,
    198,
    236,
    117,
    'Find the little blue pond inside the race track.',
    'Busca el pequeño estanque azul dentro del circuito.',
  ),
  target(
    19520501,
    380,
    330,
    118,
    60,
    'Find the centre of the small white oval beyond the stadium roof.',
    'Busca el centro del óvalo blanco pequeño que hay más allá del techo del estadio.',
  ),
  target(
    116601,
    380,
    313,
    173,
    116,
    'Mark the centre of the green pitch inside the stadium.',
    'Marca el centro del campo verde dentro del estadio.',
  ),
  target(
    16990,
    380,
    279,
    230,
    141,
    'Find the vent where the darker plume starts.',
    'Busca la boca del volcán de donde sale la columna más oscura.',
  ),
  target(
    144880,
    380,
    330,
    237,
    301,
    'Mark the lowest tip of the main island in the photo.',
    'Marca el extremo de la isla principal más cercano al borde inferior.',
  ),
  target(
    49149,
    380,
    251,
    218,
    65,
    'Find the tip of the thin sand hook that curls upward.',
    'Busca la punta de la fina lengua de arena que se curva hacia arriba.',
  ),
  target(
    266698,
    380,
    253,
    296,
    39,
    'Find the roof of the tallest square tower.',
    'Busca el tejado de la torre cuadrada más alta.',
  ),
  target(
    34020,
    304,
    380,
    187,
    40,
    'Find the highest point of the coastline in the frame.',
    'Busca el punto de la costa más cercano al borde superior de la foto.',
  ),
  target(
    697,
    345,
    380,
    314,
    234,
    'Mark the point where the island reaches farthest to the right.',
    'Marca el punto de la isla que queda más a la derecha.',
  ),
  target(
    155721,
    380,
    285,
    91,
    217,
    'Find the short dark tower casting a long shadow on the grass.',
    'Busca la torre baja y oscura que proyecta una sombra larga en la hierba.',
  ),
  target(
    31063,
    380,
    380,
    252,
    243,
    'Mark the rounded tip of the lower right arm of the island.',
    'Marca la punta redondeada del brazo inferior derecho de la isla.',
  ),
  target(
    1297,
    380,
    285,
    353,
    155,
    'Find the middle of the curved beach beside the high-rises.',
    'Busca el centro de la playa curva junto a los rascacielos.',
  ),
];
export const PER_SET = 5;
export const SETS = TARGETS.length / PER_SET;
export interface Flight {
  seed: number;
  set: number;
}
export function readFlight(raw?: string): Flight | undefined {
  const match = /^1-(0|[1-9]\d{0,9})-([0-2])$/.exec(raw ?? '');
  if (!match || Number(match[1]) > 0xffffffff) return;
  return { seed: Number(match[1]), set: Number(match[2]) };
}
export function flightTargets({ seed, set }: Flight) {
  const start = set * PER_SET;
  return new Rng(seed).shuffle([...TARGETS]).slice(start, start + PER_SET);
}
export function clampPoint(t: Target, p: Point): Point {
  return {
    x: Math.max(0, Math.min(t.width, Math.round(p.x))),
    y: Math.max(0, Math.min(t.height, Math.round(p.y))),
  };
}
export function fromScreen(
  t: Target,
  bounds: { left: number; top: number; width: number; height: number },
  clientX: number,
  clientY: number,
) {
  return clampPoint(t, {
    x: ((clientX - bounds.left) * t.width) / bounds.width,
    y: ((clientY - bounds.top) * t.height) / bounds.height,
  });
}
export const RADIUS = 14;
export const distance = (t: Target, p: Point) => Math.hypot(p.x - t.x, p.y - t.y);
export function points(t: Target, p: Point) {
  return Math.max(0, 100 - Math.ceil(Math.max(0, distance(t, p) - RADIUS)));
}
