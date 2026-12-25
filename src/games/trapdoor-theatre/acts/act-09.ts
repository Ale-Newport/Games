/** Act 9 — Wind Machine: wind, updraughts and boards that roll. */
import {
  again,
  air,
  at,
  bag,
  belt,
  drop,
  go,
  lamp,
  mod,
  OFF,
  on,
  pins,
  set,
  show,
  spin,
  spring,
  time,
  type Scene,
} from '../stagecraft';

export const ACT_09: readonly Scene[] = [
  {
    name: ['Headwind', 'Viento en contra'],
    hint: [
      'Jumps are shorter here. Go right up to the edge.',
      'Aquí se salta menos. Apura hasta el borde.',
    ],
    mods: { wind: -2.6 },
    gaps: [
      [8, 2],
      [14, 2],
    ],
    props: { q: pins(18, 10, 1, 'u', OFF) },
    cues: [at(16.4, 23, show('q'))],
  },
  {
    name: ['Tailwind', 'Viento a favor'],
    hint: ['Lean back the moment you land.', 'Échate atrás en cuanto aterrices.'],
    mods: { wind: 3.4 },
    gaps: [
      [5, 4],
      [15, 3],
    ],
    pins: [
      [11, 10, 1],
      [19, 10, 1],
    ],
  },
  {
    name: ['Revolving Stage', 'Escenario giratorio'],
    hint: [
      'The first belt fights you, the second one shoves you. The lamp likes both.',
      'La primera cinta te frena, la segunda te empuja. Al foco le gustan las dos.',
    ],
    pins: [
      [10, 10, 1],
      [16, 10, 2],
    ],
    props: {
      a: belt(4, 11, 6, 2, { cut: true, v: -5 }),
      b: belt(11, 11, 5, 2, { cut: true, v: 5 }),
      l: lamp(7, 4, 1, 1, { osc: [0, 6, 120] }),
      m: lamp(13, 4, 1, 1, { osc: [0, 6, 110, 45] }),
    },
    ticket: [10, 7],
  },
  {
    name: ['Gusts', 'Rachas'],
    hint: [
      'The wind changes its mind all the time. Jump when it agrees with you.',
      'El viento cambia de idea a cada rato. Salta cuando te dé la razón.',
    ],
    mods: { gust: 3.4, gustP: 80 },
    gaps: [
      [5, 4],
      [11, 4],
      [17, 3],
    ],
  },
  {
    name: ['Updraught', 'Corriente de aire'],
    hint: [
      'Two fans under the pit, and nothing between them. Come in low.',
      'Dos ventiladores bajo el foso y nada en medio. Entra bajo.',
    ],
    gaps: [[7, 9]],
    pins: [[7, 1, 9, 'd']],
    cues: [
      again(at(7, 10, mod({ float: -0.35 }))),
      again(at(10, 12.5, mod({ float: 1 }))),
      again(at(12.5, 15.5, mod({ float: -0.35 }))),
      again(at(15.5, 24, mod({ float: 1 }))),
      again(at(0, 7, mod({ float: 1 }))),
    ],
  },
  {
    name: ['Belt and Braces', 'Cinta sin fin'],
    hint: [
      'The belts turn round when you trust them.',
      'Las cintas se dan la vuelta en cuanto te fías.',
    ],
    gaps: [
      [9, 2],
      [16, 2],
    ],
    pins: [[3, 10, 1]],
    props: {
      a: belt(4, 11, 5, 2, { cut: true, v: 4 }),
      b: belt(11, 11, 5, 2, { cut: true, v: 4 }),
      c: belt(18, 11, 3, 2, { cut: true, v: 3 }),
    },
    cues: [on('a', spin('a', -8, 22)), on('b', spin('b', -8, 12)), on('c', spin('c', -9, 2))],
    ticket: [13, 8],
  },
  {
    name: ['Assembly Line', 'Cadena de montaje'],
    hint: [
      'The scenery is leaving the other way. Step from piece to piece.',
      'El decorado se va en sentido contrario. Pasa de pieza en pieza.',
    ],
    gaps: [[4, 16]],
    props: {
      a: set(24, 10, 3, 1),
      b: set(24, 9, 3, 1),
      c: set(24, 10, 3, 1),
      d: set(24, 8, 3, 1),
      e: set(24, 10, 3, 1),
      f: set(24, 9, 3, 1),
      i: set(24, 10, 3, 1),
    },
    cues: [
      time(
        1,
        go('a', -28, 0, 4),
        go('b', -28, 0, 4, 80),
        go('c', -28, 0, 4, 160),
        go('d', -28, 0, 4, 240),
        go('e', -28, 0, 4, 320),
        go('f', -28, 0, 4, 400),
        go('i', -28, 0, 4, 480),
      ),
    ],
  },
  {
    name: ['Eye of the Storm', 'El ojo del huracán'],
    hint: [
      'Calm in the middle, trouble on both sides. Leave the calm running.',
      'Calma en el centro, lío a los lados. Sal de la calma corriendo.',
    ],
    gaps: [
      [7, 2],
      [16, 2],
    ],
    pins: [
      [3, 10, 1],
      [20, 10, 1],
    ],
    cues: [
      again(at(4, 10.5, mod({ wind: -3.6 }))),
      again(at(10.5, 13.5, mod({ wind: 0 }))),
      again(at(13.5, 23, mod({ wind: 4.4 }))),
      again(at(0, 4, mod({ wind: 0 }))),
    ],
  },
  {
    name: ['Hurricane', 'Huracán'],
    hint: [
      'The trampoline throws you, the wind steers. Pick the gust before you bounce.',
      'La cama te lanza y el viento conduce. Elige la racha antes de botar.',
    ],
    mods: { gust: 3, gustP: 100 },
    solid: [[9, 6, 1, 5]],
    gaps: [[14, 3]],
    props: { s: spring(6, 10, 7), x: bag(11, 1, 2, 2), l: lamp(19, 9, 1, 1, { osc: [0, -5, 90] }) },
    cues: [air(9, 13, drop('x', 26))],
    ticket: [9, 3],
  },
];
