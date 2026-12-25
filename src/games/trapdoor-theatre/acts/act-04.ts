/** Act 4 — Flying Scenery: walls, ceilings, stairs and floors on the move. */
import { air, at, bag, drop, go, on, set, time, trap, type Scene, near } from '../stagecraft';

export const ACT_04: readonly Scene[] = [
  {
    name: ['Close Quarters', 'Entre la espada y la pared'],
    hint: [
      'The gate opens late but it does open. Get there first.',
      'La puerta se abre tarde, pero se abre. Llega antes.',
    ],
    gaps: [[13, 2]],
    solid: [[9, 9, 1, 2]],
    props: { w: set(0, 1, 1, 10), g: set(18, 1, 1, 10) },
    cues: [at(4, 23, go('w', 16, 0, 5.4), go('g', 0, -9, 9, 130))],
  },
  {
    name: ['Low Ceiling', 'Techo bajo'],
    hint: [
      'Step in, step out, let it fall, and then go.',
      'Entra, sal, deja que caiga y entonces pasa.',
    ],
    props: { c: set(9, 1, 6, 3) },
    cues: [at(10.2, 15, go('c', 0, 7, 17), go('c', 0, -7, 3, 50))],
  },
  {
    name: ['Moving Day', 'Día de mudanza'],
    hint: [
      'The ferry goes back for nobody in particular. The next one backs away.',
      'La barca vuelve por nadie en especial. La siguiente retrocede.',
    ],
    gaps: [[6, 13]],
    props: { a: set(6, 11, 3, 1), b: set(14, 11, 2, 1) },
    cues: [on('a', go('a', 4, 0, 5), go('a', -4, 0, 5, 90)), air(11, 14.5, go('b', 1.5, 0, 12))],
    ticket: [13, 8],
  },
  {
    name: ['Boxed In', 'En una caja'],
    hint: [
      'Trapped is not the same as finished. Someone opens the floor.',
      'Atrapado no es lo mismo que acabado. Alguien abre el suelo.',
    ],
    p: [2, 5],
    solid: [
      [1, 6, 9, 1],
      [13, 6, 10, 1],
    ],
    pins: [
      [10, 10, 1],
      [17, 10, 2],
    ],
    props: { a: set(10, 6, 3, 1), l: set(8, -6, 1, 5), r: set(14, -6, 1, 5), c: set(9, -4, 5, 3) },
    cues: [
      at(10.6, 13, go('l', 0, 7, 26), go('r', 0, 7, 26), go('c', 0, 8, 4.4, 20), drop('a', 100)),
    ],
  },
  {
    name: ['Shrinking Stage', 'Escenario menguante'],
    hint: [
      'The bell comes down in its own time. Stay in the middle, and look up.',
      'La campana bajará cuando quiera. Quédate en el centro y mira arriba.',
    ],
    b: [12, 1],
    props: {
      a: trap(1, 4),
      b: trap(5, 4),
      c: trap(19, 4),
      d: trap(15, 4),
      x: bag(9, 1, 2, 2),
      y: bag(13, 1, 2, 2),
      z: bag(11, 1, 2, 2),
    },
    cues: [
      time(70, drop('a')),
      time(110, drop('c')),
      time(150, drop('b')),
      time(200, drop('d')),
      time(230, drop('x')),
      time(310, drop('z')),
      time(390, drop('y')),
      time(440, go('bell', 0, 6.6, 4)),
    ],
  },
  {
    name: ['Trick Stairs', 'Escalera con truco'],
    hint: [
      'The stairs fold when you reach the second step. Be on the third.',
      'La escalera se pliega al pisar el segundo peldaño. Llega ya al tercero.',
    ],
    b: [21, 4],
    solid: [[15, 5, 8, 1]],
    pins: [[13, 10, 10]],
    props: { a: set(6, 9, 2, 2), b: set(8, 7, 2, 4), c: set(10, 5, 3, 6) },
    cues: [
      on(
        'b',
        go('a', 0, 2, 12),
        go('b', 0, 4, 12, 9),
        go('c', 0, 6, 12, 34),
        go('a', 0, -2, 3, 120),
        go('b', 0, -4, 3, 120),
        go('c', 0, -6, 3, 120),
      ),
    ],
    ticket: [16, 2],
  },
  {
    name: ['Pistons', 'Pistones'],
    hint: [
      'Each one is a little faster than the one before.',
      'Cada uno va un poco más deprisa que el anterior.',
    ],
    props: {
      a: set(5, 1, 3, 6, { osc: [0, 4, 130] }),
      b: set(10, 1, 3, 6, { osc: [0, 4, 100, 30] }),
      c: set(15, 1, 3, 6, { osc: [0, 4, 80] }),
    },
  },
  {
    name: ['Hole in the Wall', 'Agujero en la pared'],
    hint: [
      'The hole moves. Do not jump until the wall has made up its mind.',
      'El agujero se mueve. No saltes hasta que la pared se decida.',
    ],
    p: [5, 10],
    pins: [[1, 1, 10, 'r']],
    props: {
      a: set(24, 1, 1, 6),
      b: set(24, 9, 1, 2),
      c: set(24, 1, 1, 7.6),
      d: set(24, 1, 1, 5.5),
      e: set(24, 8.5, 1, 2.5),
    },
    cues: [
      time(
        20,
        go('a', -24, 0, 5),
        go('b', -24, 0, 5),
        go('c', -24, 0, 5, 100),
        go('d', -24, 0, 6.5, 210),
        go('e', -24, 0, 6.5, 210),
      ),
      near('b', 4.2, go('b', 0, -3.4, 26)),
    ],
  },
  {
    name: ['Grand Shuffle', 'La gran mudanza'],
    hint: [
      'Wall, sinker, dodger, lift: four boards, four tempers.',
      'Muro, hundida, esquiva y ascensor: cuatro tablas, cuatro genios.',
    ],
    props: { a: trap(5, 3), b: trap(9, 3), c: trap(13, 3), d: trap(17, 3) },
    cues: [
      at(3.4, 8, go('a', 0, -4, 18), go('a', 0, 4, 4, 50)),
      on('b', drop('b', 11)),
      air(11.5, 14, go('c', 0, 3, 16), go('c', 0, -3, 7, 40)),
      on('d', go('d', 0, -9.4, 26)),
    ],
    ticket: [14, 8],
  },
];
