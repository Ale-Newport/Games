/** Act 8 — The Wrong Script: the same buttons, other consequences. */
import {
  again,
  at,
  mock,
  mod,
  OFF,
  pins,
  show,
  trap,
  drop,
  type Scene,
  near,
  go,
} from '../stagecraft';

export const ACT_08: readonly Scene[] = [
  {
    name: ['Stage Directions', 'Acotaciones'],
    hint: ['Your left is their right.', 'Tu izquierda es su derecha.'],
    p: [5, 10],
    mods: { mirror: true },
    gaps: [
      [2, 2],
      [12, 2],
    ],
    pins: [[17, 10, 1]],
  },
  {
    name: ['Cannot Stop', 'Sin freno'],
    hint: ['You may turn round, but never rest.', 'Puedes dar la vuelta, pero no descansar.'],
    mods: { autorun: true },
    gaps: [[7, 2]],
    pins: [[12, 10, 1]],
    props: { a: trap(15, 3), q: pins(19, 10, 1, 'u', OFF) },
    cues: [at(14.4, 18, drop('a')), at(15, 23, show('q'))],
  },
  {
    name: ['Hiccups', 'Hipo'],
    hint: [
      'One hop every three quarters of a second. Use it or outrun it.',
      'Un saltito cada tres cuartos de segundo. Úsalo o adelántate.',
    ],
    mods: { hop: 45 },
    solid: [[7, 1, 7, 7]],
    gaps: [[17, 2]],
    pins: [
      [7, 8, 3, 'd'],
      [11, 8, 3, 'd'],
      [20, 10, 1],
    ],
    ticket: [10, 8],
  },
  {
    name: ['Plot Twist', 'Giro de guion'],
    hint: [
      'In the middle of the stage, forward is back.',
      'En el centro del escenario, adelante es atrás.',
    ],
    gaps: [
      [4, 2],
      [11, 2],
    ],
    pins: [[17, 10, 2]],
    cues: [
      again(at(8, 15, mod({ mirror: true }))),
      again(at(15, 24, mod({ mirror: false }))),
      again(at(0, 8, mod({ mirror: false }))),
    ],
  },
  {
    name: ['Three Jumps Only', 'Solo tres saltos'],
    hint: [
      'Four obstacles, three jumps. One of them is only painted.',
      'Cuatro obstáculos, tres saltos. Uno está pintado.',
    ],
    mods: { jumps: 3 },
    gaps: [
      [5, 2],
      [13, 2],
    ],
    pins: [[17, 10, 2]],
    props: { m: mock(9, 10, 2) },
  },
  {
    name: ['Waxed Boards', 'Tablas enceradas'],
    hint: [
      'Start braking long before you need to. The bell steps back when you brake too late.',
      'Empieza a frenar mucho antes de tiempo. La campana retrocede si llegas tarde.',
    ],
    b: [17, 10],
    mods: { slip: true },
    gaps: [
      [6, 2],
      [10, 2],
      [14, 2],
    ],
    pins: [[19, 10, 4]],
    props: { q: pins(4, 10, 1, 'u', OFF) },
    cues: [at(7.5, 23, show('q')), near('bell', 1.9, go('bell', -4.5, 0, 14))],
    ticket: [12, 7],
  },
  {
    name: ['Moon Shoes', 'Zapatos de luna'],
    hint: [
      'A tap is enough. Holding it takes you to the needles.',
      'Con un toque basta. Si lo mantienes, llegas a las agujas.',
    ],
    mods: { float: 0.35 },
    solid: [[6, 1, 13, 3]],
    gaps: [
      [7, 4],
      [14, 4],
    ],
    pins: [[6, 4, 13, 'd']],
  },
  {
    name: ['Double Time', 'A doble velocidad'],
    hint: [
      'Everything is closer than it looks. Jump sooner.',
      'Todo está más cerca de lo que parece. Salta antes.',
    ],
    mods: { fast: 1.8 },
    gaps: [
      [6, 4],
      [13, 5],
    ],
    solid: [[11, 9, 1, 2]],
    pins: [[20, 10, 1]],
  },
  {
    name: ['Rewrites', 'Correcciones'],
    hint: [
      'The script changes every few steps. Stop at the line and read it.',
      'El guion cambia cada pocos pasos. Para en la línea y léelo.',
    ],
    gaps: [
      [8, 2],
      [18, 2],
    ],
    pins: [[13, 10, 2]],
    cues: [
      again(at(5, 11, mod({ mirror: true, float: 1, autorun: false }))),
      again(at(11, 16, mod({ mirror: false, float: 0.5, autorun: false }))),
      again(at(16, 24, mod({ mirror: false, float: 1, autorun: true }))),
      again(at(0, 5, mod({ mirror: false, float: 1, autorun: false }))),
    ],
    ticket: [14, 6],
  },
];
