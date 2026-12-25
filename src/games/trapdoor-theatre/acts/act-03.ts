/** Act 3 — Pins and Needles: they pop, blink, march, sew and pretend. */
import { air, at, go, mock, OFF, pins, set, show, time, type Scene } from '../stagecraft';

export const ACT_03: readonly Scene[] = [
  {
    name: ['First Fitting', 'Primera prueba'],
    hint: [
      'Two rows. The second is where the first one makes you land.',
      'Dos filas. La segunda está donde la primera te hace caer.',
    ],
    props: { q: pins(9, 10, 2, 'u', OFF), r: pins(13, 10, 2, 'u', OFF) },
    cues: [at(7.2, 23, show('q')), at(10.4, 23, show('r'))],
  },
  {
    name: ['In Time', 'A compás'],
    hint: [
      'In and out, once a second. Walk on the off beat.',
      'Entran y salen cada segundo. Pasa a contratiempo.',
    ],
    props: {
      a: pins(5, 10, 4, 'u', { blink: [60, 60] }),
      b: pins(11, 10, 4, 'u', { blink: [60, 60, 60] }),
      c: pins(17, 10, 3, 'u', { blink: [60, 60, 20] }),
    },
  },
  {
    name: ['Hemming', 'Dobladillo'],
    hint: [
      'The wall of needles never tires. Keep your jumps short.',
      'La pared de agujas no se cansa. Salta lo justo.',
    ],
    gaps: [[7, 2]],
    solid: [
      [12, 9, 1, 2],
      [16, 9, 2, 2],
    ],

    props: { w: pins(0, 1, 10, 'r', OFF), r: pins(20, 10, 1, 'u', OFF) },
    cues: [time(30, show('w'), go('w', 22, 0, 5.6)), at(18.3, 23, show('r'))],
    ticket: [12, 7],
  },
  {
    name: ['Mind Your Head', 'Cuidado con la cabeza'],
    hint: [
      'Tap jump, do not hold it: the ceiling is listening.',
      'Toca el salto, no lo mantengas: el techo escucha.',
    ],
    solid: [[7, 1, 10, 6.4]],
    gaps: [
      [9, 2],
      [13, 2],
    ],
    props: { d: pins(7, 7.4, 10, 'd', OFF) },
    cues: [air(6, 17, show('d'))],
  },
  {
    name: ['The Wave', 'La ola'],
    hint: ['The safe patch travels. Travel with it.', 'El trozo seguro viaja. Viaja con él.'],
    props: {
      a: pins(4, 10, 3, 'u', { blink: [95, 55, 35] }),
      b: pins(7, 10, 3, 'u', { blink: [95, 55, 10] }),
      c: pins(10, 10, 3, 'u', { blink: [95, 55, 135] }),
      d: pins(13, 10, 3, 'u', { blink: [95, 55, 110] }),
      e: pins(16, 10, 3, 'u', { blink: [95, 55, 85] }),
    },
  },
  {
    name: ['Two Lifts', 'Dos ascensores'],
    hint: [
      'Step off before the lift meets the ceiling.',
      'Baja antes de que el ascensor llegue al techo.',
    ],
    gaps: [[6, 11]],
    pins: [[6, 1, 11, 'd']],
    props: {
      a: set(7, 11, 2, 1, { osc: [0, -7, 240] }),
      b: set(10.5, 4, 2, 1, { osc: [0, 7, 240] }),
      c: set(13.6, 11, 2.4, 1, { osc: [0, -7, 200] }),
    },
    ticket: [9, 6],
  },
  {
    name: ['Sewing Machine', 'Máquina de coser'],
    hint: [
      'Two shuttles below and one needle above. Follow the shuttle.',
      'Dos lanzaderas abajo y una aguja arriba. Sigue a la lanzadera.',
    ],
    props: {
      a: pins(5, 10, 2, 'u', { osc: [5, 0, 150] }),
      b: pins(13, 10, 2, 'u', { osc: [5, 0, 120] }),
      n: pins(11.5, 2, 1, 'd', { osc: [0, 8, 80] }),
      m: pins(18.5, 2, 1, 'd', { osc: [0, 8, 64] }),
    },
  },
  {
    name: ['Wet Paint', 'Recién pintado'],
    hint: [
      'Painted needles do not shine. One of them does.',
      'Las agujas pintadas no brillan. Una de ellas sí.',
    ],
    pins: [[10, 10, 1]],
    props: { m: mock(6, 10, 4), n: mock(11, 10, 3), q: pins(16, 10, 2, 'u', OFF) },
    cues: [at(14.3, 23, show('q'))],
  },
  {
    name: ['Pincushion', 'Acerico'],
    hint: [
      'Every ledge has a beat. Land just after it.',
      'Cada repisa lleva su compás. Cae justo después.',
    ],
    b: [21, 4],
    solid: [
      [5, 9, 3, 1],
      [10, 7, 3, 1],
      [15, 6, 2, 1],
      [19, 5, 4, 1],
    ],
    pins: [[5, 10, 18]],
    props: {
      a: pins(5, 8, 3, 'u', { blink: [40, 95] }),
      b: pins(10, 6, 3, 'u', { blink: [40, 95, 67] }),
      c: pins(15, 5, 2, 'u', { blink: [40, 95] }),
    },
    ticket: [8, 5],
  },
];
