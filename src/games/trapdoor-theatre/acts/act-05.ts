/** Act 5 — Sandbags: they hurt on the way down and are furniture afterwards. */
import {
  after,
  air,
  at,
  bag,
  box,
  drop,
  go,
  lamp,
  lever,
  set,
  touch,
  trap,
  type Scene,
} from '../stagecraft';

export const ACT_05: readonly Scene[] = [
  {
    name: ['Heads Up', 'Agua va'],
    hint: ['Let it land. Then it is only a step.', 'Deja que caiga. Después solo es un escalón.'],
    props: { x: bag(11, 1, 2, 2) },
    cues: [at(8.8, 14, drop('x'))],
  },
  {
    name: ['Not There Either', 'Ahí tampoco'],
    hint: [
      'The second bag knows where people wait for the first.',
      'El segundo saco sabe dónde se espera al primero.',
    ],
    props: { x: bag(10, 1, 2, 2), y: bag(6, 1, 3, 2), z: bag(15, 1, 2, 2) },
    cues: [at(7.6, 13, drop('x'), drop('y', 14)), air(10.5, 15, drop('z', 4))],
  },
  {
    name: ['Bag Staircase', 'Escalera de sacos'],
    hint: [
      'You need every bag on the floor, and none on your head.',
      'Necesitas todos los sacos en el suelo y ninguno en la cabeza.',
    ],
    b: [21, 4],
    solid: [[18, 5, 5, 1]],
    pins: [[17, 10, 6]],
    props: { x: bag(10, 1, 2, 2), y: bag(13, 1, 3, 4) },
    cues: [at(7.8, 13, drop('x')), at(11.4, 17, drop('y', 6))],
    ticket: [11, 6],
  },
  {
    name: ['Matinee Downpour', 'Chaparrón de sábado'],
    hint: [
      'They fall at your pace. So keep a different one.',
      'Caen a tu paso. Así que cambia de paso.',
    ],
    props: {
      a: bag(18, 1, 2, 2),
      b: bag(15, 1, 2, 2),
      c: bag(12, 1, 2, 2),
      d: bag(9, 1, 2, 2),
      e: bag(6, 1, 2, 2),
    },
    cues: [at(3.4, 23, drop('a', 108), drop('b', 82), drop('c', 56), drop('d', 30), drop('e', 3))],
  },
  {
    name: ['Counterweight', 'Contrapeso'],
    hint: [
      'What goes down on your side comes up on the other. Pull and step away.',
      'Lo que baja a tu lado sube al otro. Tira y apártate.',
    ],
    gaps: [[9, 9]],
    props: { l: lever(6, 10), x: bag(5, 1, 3, 2), a: set(9, 15, 3, 1) },
    cues: [
      touch('l', drop('x', 4), go('a', 0, -4, 6, 30)),
      after(0, box(9.2, 12, 8, 11, go('a', 5, 0, 5))),
    ],
  },
  {
    name: ['Soft Floor', 'Suelo blando'],
    hint: [
      'The bag goes through the floor. The next one waits for your landing.',
      'El saco atraviesa el suelo. El siguiente espera tu aterrizaje.',
    ],
    props: { t: trap(9, 3), x: bag(9.5, 1, 2, 2), y: bag(13, 1, 2, 2) },
    cues: [at(6.8, 23, drop('x'), drop('t', 26)), air(8, 13, drop('y', 0))],
    ticket: [10, 8],
  },
  {
    name: ['Hot Lamps', 'Focos ardientes'],
    hint: [
      'Lamps on ropes keep perfect time. The bag only wants to rush you.',
      'Los focos llevan bien el compás. El saco solo quiere meterte prisa.',
    ],
    props: {
      a: lamp(8, 2, 1, 1, { osc: [0, 8, 110] }),
      b: lamp(13, 10, 1, 1, { osc: [0, -8, 110] }),
      c: lamp(18, 2, 1, 1, { osc: [0, 8, 100] }),
      x: bag(10, 1, 2, 2),
    },
    cues: [at(9.6, 12, drop('x', 6))],
  },
  {
    name: ['The One That Waited', 'El que esperaba'],
    hint: [
      'It let you pass the first time. Think about that on the way back.',
      'La primera vez te dejó pasar. Piénsalo a la vuelta.',
    ],
    props: { x: bag(7, 1, 1, 2), y: bag(16, 1, 2, 2), a: trap(11, 2) },
    cues: [
      at(
        17.8,
        23,
        go('bell', 0, -7, 20),
        go('bell', -19, 0, 26),
        go('bell', 0, 7, 20),
        drop('a', 20),
      ),
      after(0, at(5, 10.2, drop('x'))),
      at(14.2, 18, drop('y')),
    ],
  },
  {
    name: ['Avalanche', 'Avalancha'],
    hint: [
      'Each ledge has a bag of its own. Do not stay to meet it.',
      'Cada repisa tiene su saco. No te quedes a conocerlo.',
    ],
    solid: [
      [5, 9, 3, 1],
      [9, 7, 3, 1],
      [13, 9, 3, 1],
      [17, 8, 3, 1],
    ],
    pins: [[5, 10, 14]],
    props: { a: bag(5, 1, 3, 2), b: bag(9, 1, 3, 2), c: bag(13, 1, 3, 2), d: bag(17, 1, 3, 2) },
    cues: [
      box(4.6, 8.4, 0, 9, drop('a', 14)),
      box(8.6, 12.4, 0, 7, drop('b', 18)),
      box(12.6, 16.4, 0, 9, drop('c', 14)),
      box(16.6, 20.4, 0, 8, drop('d', 14)),
    ],
    ticket: [10, 4],
  },
];
