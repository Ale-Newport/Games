/** Act 11 — The Understudy: a shadow that repeats you and a reflection that meets you. */
import {
  after,
  air,
  at,
  box,
  go,
  lever,
  OFF,
  pins,
  set,
  show,
  touch,
  type Scene,
} from '../stagecraft';

export const ACT_11: readonly Scene[] = [
  {
    name: ['Your Shadow', 'Tu sombra'],
    hint: [
      'On the way back you will meet yourself. Jump over.',
      'A la vuelta te encontrarás contigo. Salta por encima.',
    ],
    mods: { echo: 70 },
    gaps: [[9, 2]],
    cues: [at(17.4, 23, go('bell', 0, -7, 20), go('bell', -19, 0, 26), go('bell', 0, 7, 20))],
  },
  {
    name: ['No Waiting', 'Prohibido esperar'],
    hint: [
      'The door is slow and your shadow is not. Dance around it.',
      'La puerta es lenta y tu sombra no. Baila a su alrededor.',
    ],
    mods: { echo: 50 },
    props: { g: set(14, 1, 1, 10) },
    cues: [at(9, 14, go('g', 0, -9.5, 9, 100))],
  },
  {
    name: ['Round Trip', 'Ida y vuelta'],
    hint: [
      'The lever is far and the door is home. The shadow takes the same road.',
      'La palanca está lejos y la puerta en casa. La sombra va por el mismo camino.',
    ],
    mods: { echo: 80 },
    b: [2, 4],
    solid: [
      [1, 5, 4, 1],
      [7, 7, 3, 1],
      [11, 9, 3, 1],
    ],
    props: { l: lever(20, 10), g: set(5, 1, 1, 5) },
    cues: [touch('l', go('g', 0, -5.5, 12))],
    ticket: [8, 4],
  },
  {
    name: ['Reflection', 'Reflejo'],
    hint: [
      'It copies you from the other side, a moment late. Be in the air first.',
      'Te copia desde el otro lado, con retraso. Salta tú primero.',
    ],
    mods: { twin: 28 },
    props: { q: pins(17, 10, 2, 'u', OFF) },
    cues: [at(15.4, 23, show('q'))],
  },
  {
    name: ['Narrow Bridge', 'Puente estrecho'],
    hint: [
      'Two on one plank is one too many. Take the high road.',
      'Dos en una tabla son multitud. Ve por arriba.',
    ],
    mods: { twin: 40 },
    gaps: [
      [6, 3],
      [15, 3],
    ],
    solid: [[10, 8.6, 1, 2.4]],
  },
  {
    name: ['Stage Fright', 'Miedo escénico'],
    hint: [
      'Pistons ahead, yourself behind. Arrive on the beat, not before it.',
      'Pistones delante y tú detrás. Llega a compás, no antes.',
    ],
    mods: { echo: 55 },
    props: {
      a: set(8, 1, 2, 6, { osc: [0, 4, 110, 60] }),
      b: set(14, 1, 2, 6, { osc: [0, 4, 90] }),
    },
    ticket: [11, 7],
  },
  {
    name: ['Low Bridge', 'Puente bajo'],
    hint: [
      'There is just enough room for two, one over the other.',
      'Hay el sitio justo para dos, uno encima del otro.',
    ],
    mods: { twin: 26 },
    solid: [[8, 1, 8, 6.6]],
    pins: [
      [5, 10, 1],
      [18, 10, 1],
    ],
  },
  {
    name: ['Full Cast', 'Reparto completo'],
    hint: [
      'One follows, one comes. Neither can hear you.',
      'Una te sigue, otra viene. Ninguna te oye.',
    ],
    mods: { echo: 60, twin: 36 },
    cues: [at(17.2, 23, go('bell', 0, -7, 20), go('bell', -18, 0, 26), go('bell', 0, 7, 20))],
  },
  {
    name: ['Pas de Trois', 'Pas de trois'],
    hint: [
      'Up the stairs, over the top, down the other side. Nobody stops.',
      'Escaleras arriba, por la cima y al otro lado. Nadie se para.',
    ],
    mods: { echo: 48, twin: 30 },
    solid: [
      [6, 9, 3, 2],
      [9, 7, 2, 4],
      [13, 7, 2, 4],
      [15, 9, 3, 2],
    ],
    props: { q: pins(11, 10, 2, 'u'), r: pins(19, 10, 1, 'u', OFF) },
    cues: [box(14, 23, 0, 9, show('r')), after(0, air(20, 23))],
    ticket: [11.5, 4],
  },
];
