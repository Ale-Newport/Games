/** Act 6 — The Trampoline Act: good bounces, bad bounces and one that walks. */
import {
  after,
  at,
  hide,
  lamp,
  near,
  OFF,
  pins,
  put,
  set,
  show,
  spring,
  still,
  touch,
  trap,
  drop,
  type Scene,
} from '../stagecraft';

export const ACT_06: readonly Scene[] = [
  {
    name: ['Boing', 'Boing'],
    hint: [
      'Lean over the wall from the very first moment.',
      'Inclínate hacia el muro desde el primer momento.',
    ],
    solid: [[11, 5, 2, 6]],
    pins: [[6, 1, 4, 'd']],
    props: { s: spring(8, 10, 9.4), q: pins(14, 10, 3, 'u', OFF) },
    cues: [at(12.4, 23, show('q'))],
  },
  {
    name: ['Wrong Bounce', 'Bote equivocado'],
    hint: [
      'The first one helps. The second one wants you on the ceiling.',
      'La primera ayuda. La segunda te quiere en el techo.',
    ],
    solid: [[9, 7, 1, 4]],
    pins: [[12, 1, 8, 'd']],
    props: { s: spring(6, 10, 5.4), r: spring(15, 10, 9.6), t: trap(17, 2) },
    cues: [at(16.2, 19, drop('t'))],
  },
  {
    name: ['Hop, Skip and', 'A la pata coja'],
    hint: [
      'Hold the direction only half the time.',
      'Mantén la dirección solo la mitad del tiempo.',
    ],
    gaps: [[5, 14]],
    solid: [
      [7, 11, 1, 2],
      [11, 11, 1, 2],
      [15, 11, 1, 2],
    ],
    props: { a: spring(7, 10, 4), b: spring(11, 10, 6), c: spring(15, 10, 4) },
    ticket: [13, 5],
  },
  {
    name: ['One Use Only', 'De un solo uso'],
    hint: [
      'No way over? Stand still. The house provides, once.',
      '¿No hay paso? Quédate quieto. La casa invita, una vez.',
    ],
    solid: [[13, 6, 1, 5]],
    props: { s: spring(10, 10, 6.6, OFF), q: pins(5, 10, 3, 'u', OFF) },
    cues: [still(70, show('s')), touch('s', hide('s', 3)), at(9, 13, show('q'))],
  },
  {
    name: ['The Walking Trampoline', 'La cama que camina'],
    hint: [
      'It walks at a steady pace. So can you, in the air.',
      'Camina a paso constante. Tú también puedes, en el aire.',
    ],
    pins: [[6, 10, 12]],
    props: { s: spring(6, 9, 4.4, { osc: [11, 0, 300] }) },
  },
  {
    name: ['Over the Lamps', 'Por encima de los focos'],
    hint: [
      'Bounce in place until the lamp is out of the way.',
      'Rebota en el sitio hasta que el foco se aparte.',
    ],
    solid: [
      [8, 7, 1, 4],
      [14, 7, 1, 4],
    ],
    props: {
      a: spring(5, 10, 6),
      b: spring(11, 10, 6),
      c: spring(17, 10, 6),
      l: lamp(8, 2, 1, 1, { osc: [0, 3, 100] }),
      m: lamp(14, 2, 1, 1, { osc: [0, 3, 84] }),
    },
    ticket: [11, 4],
  },
  {
    name: ['Bait and Bounce', 'Cebo con muelles'],
    hint: [
      'It runs from you twice. The third time it is tired.',
      'Huye de ti dos veces. A la tercera se cansa.',
    ],
    b: [12, 3],
    solid: [[11, 4, 3, 1]],
    props: { s: spring(8, 10, 8) },
    cues: [
      near('s', 2.6, put('s', 17, 10)),
      after(0, at(14.4, 23, put('s', 3, 10))),
      after(1, at(3, 6, put('s', 9, 10))),
    ],
  },
  {
    name: ['Tall Order', 'Muy alto'],
    hint: [
      'Two bounces up. The third goes too far, so hop it.',
      'Dos botes hacia arriba. El tercero se pasa: esquívalo.',
    ],
    b: [21, 3],
    solid: [
      [7, 7, 4, 1],
      [12, 4, 5, 1],
      [18, 4, 5, 1],
    ],
    pins: [
      [15, 1, 1, 'd'],
      [12, 10, 11],
    ],
    props: { a: spring(5, 10, 5.4), b: spring(10, 6, 4.6), c: spring(15, 3, 6) },
  },
  {
    name: ['Pinball', 'Pinball'],
    hint: ['Every bumper works once. Keep going.', 'Cada tope funciona una vez. No pares.'],
    gaps: [[5, 14]],
    props: {
      a: spring(7, 10, 4.6),
      b: spring(11, 9, 5),
      c: spring(15, 10, 4.6),
      l: lamp(9, 3, 1, 1, { osc: [6, 0, 140] }),
      w: set(18, 9, 1, 2),
    },
    cues: [touch('a', hide('a', 3)), touch('b', hide('b', 3)), touch('c', hide('c', 3))],
    ticket: [13, 5],
  },
];
