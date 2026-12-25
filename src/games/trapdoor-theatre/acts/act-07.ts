/** Act 7 — Upside-Down Matinee: gravity turns over, by hoop, by jump, by place and by the clock. */
import {
  after,
  again,
  at,
  ctrap,
  go,
  hoop,
  jumped,
  lamp,
  mod,
  near,
  OFF,
  pins,
  show,
  trap,
  drop,
  type Scene,
} from '../stagecraft';

export const ACT_07: readonly Scene[] = [
  {
    name: ['The Hoop', 'El aro'],
    hint: [
      'The ceiling has needles too. They are only shy.',
      'El techo también tiene agujas. Solo que son tímidas.',
    ],
    pins: [[8, 10, 10]],
    props: { h: hoop(6, 10), i: hoop(19, 1), q: pins(13, 1, 2, 'd', OFF) },
    cues: [at(5, 8), after(0, at(12, 18, show('q')))],
  },
  {
    name: ['Nothing Above', 'Nada encima'],
    hint: [
      'A trapdoor in the ceiling drops upwards. Jump down over it.',
      'Una trampilla en el techo cae hacia arriba. Sáltala hacia abajo.',
    ],
    pins: [[7, 10, 11]],
    props: { h: hoop(5, 10), i: hoop(19, 1), a: ctrap(11, 3) },
    cues: [at(11.1, 14, go('a', 0, -6, 24))],
  },
  {
    name: ['Head over Heels', 'Patas arriba'],
    hint: ['Here you do not jump: you change floors.', 'Aquí no se salta: se cambia de suelo.'],
    mods: { flipjump: true },
    pins: [
      [5, 10, 3],
      [9, 1, 3, 'd'],
      [13, 10, 3],
      [17, 1, 2, 'd'],
    ],
    props: { q: pins(18, 10, 2, 'u', OFF) },
    cues: [at(15.8, 23, show('q'))],
    ticket: [12, 5],
  },
  {
    name: ['Unrequested', 'Sin pedirlo'],
    hint: [
      'Every jump you make turns the stage. Count them.',
      'Cada salto le da la vuelta al escenario. Cuéntalos.',
    ],
    gaps: [[6, 2]],
    pins: [
      [12, 1, 2, 'd'],
      [17, 10, 2],
    ],
    cues: [
      jumped(1, mod({ g: -1 }, 14)),
      jumped(2, mod({ g: 1 }, 14)),
      jumped(3, mod({ g: -1 }, 14)),
      jumped(4, mod({ g: 1 }, 14)),
      jumped(5, mod({ g: -1 }, 14)),
      jumped(6, mod({ g: 1 }, 14)),
    ],
  },
  {
    name: ['Half and Half', 'Mitad y mitad'],
    hint: [
      'The right half falls up, and its ceiling is missing. Cross at a full run.',
      'La mitad derecha cae hacia arriba y le falta techo. Cruza a toda carrera.',
    ],
    b: [21, 1],
    cgaps: [[12, 4]],
    pins: [[16, 10, 7]],
    props: { q: pins(18, 1, 1, 'd', OFF) },
    cues: [
      again(at(12, 24, mod({ g: -1 }))),
      again(at(0, 12, mod({ g: 1 }))),
      at(16.4, 23, show('q')),
    ],
  },
  {
    name: ['Metronome', 'Metrónomo'],
    hint: [
      'The stage turns every second and a half. Be where it is clean.',
      'El escenario gira cada segundo y medio. Ponte donde esté limpio.',
    ],
    mods: { tilt: 95 },
    pins: [
      [7, 10, 4],
      [12, 1, 3, 'd'],
      [16, 10, 3],
    ],
    ticket: [9, 5],
  },
  {
    name: ['The Bell Falls Up', 'La campana cae hacia arriba'],
    hint: [
      'The hoop comes out behind you, once you know you need it.',
      'El aro sale detrás de ti, cuando ya sabes que lo necesitas.',
    ],
    props: { h: hoop(12, 10, OFF), q: pins(15, 1, 2, 'd', OFF) },
    cues: [
      near('bell', 4.5, go('bell', 0, -9, 16), show('h', 20)),
      after(0, at(13, 18, show('q'))),
    ],
  },
  {
    name: ['Corkscrew', 'Sacacorchos'],
    hint: [
      'Under, over, under. The hoops are where you must not dawdle.',
      'Por abajo, por arriba, por abajo. Donde hay aros no te entretengas.',
    ],
    solid: [
      [7, 1, 1, 7],
      [13, 4, 1, 7],
      [18, 1, 1, 7],
    ],
    pins: [
      [11, 10, 2],
      [8, 1, 2, 'd'],
      [14, 10, 2],
    ],
    props: { h: hoop(9, 10), i: hoop(16, 1), q: pins(20, 10, 1, 'u', OFF) },
    cues: [at(18.4, 23, show('q'))],
  },
  {
    name: ['Somersault', 'Voltereta'],
    hint: [
      'Floor, ceiling, floor. None of the three wants you for long.',
      'Suelo, techo, suelo. Ninguno te quiere mucho rato.',
    ],
    mods: { flipjump: true },
    pins: [[9, 10, 5]],
    props: {
      a: trap(5, 3),
      b: ctrap(9, 4),
      c: trap(15, 3),
      l: lamp(14, 1, 1, 1, { osc: [0, 9, 130] }),
      q: pins(19, 1, 3, 'd', OFF),
    },
    cues: [
      at(4.6, 8, drop('a', 6)),
      at(9.6, 13, go('b', 0, -6, 12, 18)),
      at(15.4, 18, drop('c', 12)),
      at(17.4, 23, show('q')),
    ],
    ticket: [17, 5],
  },
];
