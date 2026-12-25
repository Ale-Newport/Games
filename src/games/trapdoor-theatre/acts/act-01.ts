/** Act 1 — Loose Boards: trapdoors, lifts and floors that leave. */
import { after, air, at, box, drop, go, on, set, trap, type Scene } from '../stagecraft';

export const ACT_01: readonly Scene[] = [
  {
    name: ['Opening Night', 'Noche de estreno'],
    hint: [
      'The boards in the middle are not nailed down. Jump early.',
      'Las tablas del centro no están clavadas. Salta antes.',
    ],
    props: { a: trap(11, 3) },
    cues: [at(10.6, 14, drop('a'))],
  },
  {
    name: ['Soft Landing', 'Aterrizaje suave'],
    hint: ['Land, and leave at once.', 'Aterriza y vete enseguida.'],
    gaps: [[6, 3]],
    props: { a: trap(9, 4) },
    cues: [on('a', drop('a', 2))],
  },
  {
    name: ['Patience', 'Paciencia'],
    hint: [
      'The second trapdoor opens at your first jump, and closes again. Jump on the spot.',
      'La segunda trampilla se abre con tu primer salto y se vuelve a cerrar. Salta en el sitio.',
    ],
    props: { a: trap(8, 3), b: trap(11, 3) },
    cues: [at(6, 20, drop('a')), air(5.5, 13, go('b', 0, 3, 14), go('b', 0, -3, 5, 70))],
    ticket: [9, 8],
  },
  {
    name: ['Domino Floor', 'Suelo dominó'],
    hint: [
      'Run and do not look back. One board cannot wait its turn.',
      'Corre y no mires atrás. Hay una tabla que no sabe esperar.',
    ],
    props: { a: trap(4, 3), b: trap(7, 3), c: trap(10, 3), d: trap(13, 3), e: trap(16, 3) },
    cues: [at(3.4, 23, drop('a', 40), drop('b', 68), drop('c', 94), drop('d', 132), drop('e', 95))],
  },
  {
    name: ['Going Up', 'Sube, sube'],
    hint: [
      'Two boards are lifts, and the ceiling is lower than you think.',
      'Dos tablas son ascensores, y el techo está más cerca de lo que crees.',
    ],
    props: { a: trap(8, 3), b: trap(15, 3) },
    cues: [on('a', go('a', 0, -9.4, 32)), on('b', go('b', 0, -9.4, 36))],
  },
  {
    name: ['Stepping Stones', 'Piedras de paso'],
    hint: [
      'The second one sinks. The third comes to meet you: jump short.',
      'La segunda se hunde. La tercera sale a tu encuentro: salta corto.',
    ],
    gaps: [[5, 14]],
    props: { a: set(6, 11, 2, 2), b: set(10, 11, 2, 2), c: set(14, 11, 2, 2) },
    cues: [on('b', drop('b', 15)), air(11.4, 13.8, go('c', -1.2, 0, 12), go('c', 1.2, 0, 2, 40))],
    ticket: [12, 8],
  },
  {
    name: ['Exit, Stage Left', 'Mutis por la izquierda'],
    hint: [
      'When forward fails, try walking back to the wings.',
      'Si adelante no se puede, vuelve hacia bastidores.',
    ],
    p: [6, 10],
    props: { w: set(13, 1, 1, 10), a: trap(9, 3) },
    cues: [at(9.6, 12, drop('a')), at(0, 2.2, go('w', 0, 10, 14))],
  },
  {
    name: ['Leap of Faith', 'Salto de fe'],
    hint: ['Nobody can jump that far. Jump anyway.', 'Nadie salta tan lejos. Salta igualmente.'],
    gaps: [[8, 8]],
    props: { a: set(9, 16, 6, 1) },
    cues: [air(7.8, 11, go('a', 0, -4.6, 18)), on('a', drop('a', 48))],
  },
  {
    name: ['The Lower Stage', 'El foso'],
    hint: [
      'The bell takes the lift. Follow it down, then keep following.',
      'La campana coge el ascensor. Bájate con ella y no dejes de seguirla.',
    ],
    p: [2, 5],
    b: [21, 5],
    solid: [
      [1, 6, 7, 1],
      [11, 6, 9, 1],
    ],
    pins: [[15, 10, 2]],
    props: { a: set(8, 6, 3, 1), c: set(20, 6, 3, 1) },
    cues: [
      at(8.5, 11, drop('a')),
      at(15, 23, go('c', 0, 5, 10), go('bell', 0, 5, 10)),
      after(1, box(19.5, 23, 8, 12, go('bell', -13, 0, 16))),
    ],
    ticket: [2, 10],
  },
];
