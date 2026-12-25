/** Act 10 — Lights Out: darkness, painted flats and very clean glass. */
import {
  at,
  fake,
  glass,
  lamp,
  mod,
  OFF,
  paint,
  pins,
  set,
  show,
  still,
  time,
  touch,
  trap,
  drop,
  type Scene,
} from '../stagecraft';

export const ACT_10: readonly Scene[] = [
  {
    name: ['Blackout', 'A oscuras'],
    hint: [
      'Learn the stage while you can see it. Something is added later.',
      'Apréndete el escenario mientras se ve. Luego añaden algo.',
    ],
    gaps: [
      [6, 2],
      [11, 3],
      [18, 1],
    ],
    props: { q: pins(16, 10, 1, 'u', OFF) },
    cues: [time(50, mod({ dark: 2.2 }), show('q'))],
  },
  {
    name: ['Trompe-l’œil', 'Trampantojo'],
    hint: [
      'The floor is a painting. The hole is a window.',
      'El suelo es un cuadro. El hueco es un cristal.',
    ],
    gaps: [[13, 6]],
    props: { a: paint(8, 11, 3, 2, { cut: true }), g: glass(13, 11, 6, 1) },
  },
  {
    name: ['Clean Glass', 'Cristal limpio'],
    hint: [
      'Glass shows where it has been touched. Start left of the needles.',
      'El cristal se ve donde lo tocan. Empieza a la izquierda de las agujas.',
    ],
    b: [21, 3],
    solid: [[18, 4, 5, 1]],
    pins: [[7, 10, 16]],
    props: {
      a: glass(5, 9, 2, 1),
      b: glass(9, 7, 2, 1),
      c: glass(14, 6, 2, 1),
      m: set(11.5, 8, 1.5, 1),
    },
    ticket: [12, 4],
  },
  {
    name: ['Follow Spots', 'Cañones de luz'],
    hint: ['The lamps are the only light, and they burn.', 'Los focos son la única luz, y queman.'],
    mods: { dark: 2.6 },
    gaps: [
      [10, 2],
      [16, 1],
    ],
    props: {
      l: lamp(5, 9.6, 1, 1, { osc: [2.8, 0, 170] }),
      m: lamp(12.5, 9.6, 1, 1, { osc: [1.4, 0, 140] }),
      n: lamp(18.5, 5, 1, 1, { osc: [0, 5, 140] }),
    },
  },
  {
    name: ['Paper Wall', 'Pared de papel'],
    hint: [
      'You can walk through it. Just not all the way on foot.',
      'Se puede atravesar. Pero no todo a pie.',
    ],
    props: { w: paint(9, 1, 5, 10), f: paint(10, 11, 3, 2, { cut: true }) },
  },
  {
    name: ['Flicker', 'Parpadeo'],
    hint: [
      'Each flat is there for a little over a second. Leave before it does.',
      'Cada bastidor dura poco más de un segundo. Vete antes que él.',
    ],
    gaps: [[5, 14]],
    props: {
      a: set(6, 10, 3, 1, { blink: [80, 50] }),
      b: set(10, 9, 3, 1, { blink: [80, 50, 65] }),
      c: set(14, 10, 3, 1, { blink: [80, 50] }),
    },
    ticket: [11, 6],
  },
  {
    name: ['Glass House', 'Casa de cristal'],
    hint: [
      'Low, high, low. Feel your way with your beak.',
      'Abajo, arriba, abajo. Tantea con el pico.',
    ],
    pins: [
      [9, 10, 1],
      [17, 10, 1],
    ],
    props: {
      a: glass(7, 1, 1, 7),
      b: glass(13, 6.2, 1, 4.8),
      c: glass(10.5, 8.6, 1.5, 1),
      d: glass(15, 1, 5, 7.4),
      q: pins(8, 1, 5, 'd'),
    },
  },
  {
    name: ['False Exit', 'Salida falsa'],
    hint: ['Tock has its back to the answer.', 'Tock está de espaldas a la respuesta.'],
    p: [8, 10],
    b: [2, 10],
    props: { w: paint(1, 1, 3, 10), f: fake(21, 10), t: trap(19, 4), u: trap(5, 2) },
    cues: [touch('f', drop('t')), at(4.6, 7.6, drop('u'))],
  },
  {
    name: ['Encore in the Dark', 'Bis a oscuras'],
    hint: [
      'A painted board, a pane of glass and a flat that blinks, in that order.',
      'Una tabla pintada, un cristal y un bastidor que parpadea, por ese orden.',
    ],
    mods: { dark: 3 },
    gaps: [
      [11, 4],
      [17, 3],
    ],
    props: {
      a: paint(6, 11, 2, 2, { cut: true }),
      g: glass(11, 11, 2, 1),
      b: set(17, 11, 2, 1, { blink: [70, 60] }),
      q: pins(9, 10, 1, 'u', OFF),
    },
    cues: [still(120, show('q')), at(7, 9, show('q'))],
    ticket: [13, 8],
  },
];
