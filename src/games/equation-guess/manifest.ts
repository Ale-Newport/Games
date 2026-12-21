import type { GameManifest } from '../../core/game-engine/types';
import preview from './assets/preview.svg?url';
import { RULES_VERSION, RULESET_ID } from './rules-meta';

export const manifest: GameManifest = {
  id: 'equation-guess',
  number: 246,
  title: { en: 'Equation Guess', es: 'Adivina la ecuación' },
  tagline: {
    en: 'Find the hidden equation in a few tries. Every guess must be true.',
    es: 'Descubre la ecuación oculta en pocos intentos. Cada intento tiene que ser cierto.',
  },
  description: {
    en: 'Find a hidden equation such as 82−57=25. Every guess must be true. Green symbols are in place, yellow symbols belong elsewhere and grey ones are used up or missing. Solve Mini, Classic and Hard each day or try Seven in endless mode to see how each guess narrows the possibilities.',
    es: 'Descubre una ecuación oculta como 82−57=25. Cada intento debe ser cierto. El verde indica un acierto, el amarillo otra posición y el gris un símbolo ausente o agotado. Resuelve Mini, Clásica y Difícil cada día o prueba Siete en el modo sin fin para ver cuántas opciones quedan tras cada intento.',
  },
  category: 'estimation',
  genre: { en: 'Arithmetic deduction', es: 'Deducción aritmética' },
  players: { min: 1, max: 1 },
  vsComputer: false,
  complexity: 2,
  sessionMinutes: 6,
  inputs: ['keyboard', 'mouse', 'touch'],
  preview,
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  scoring: { label: { en: 'Points', es: 'Puntos' } },
  tags: ['math', 'logic', 'deduction', 'numbers', 'daily'],
  achievements: [
    {
      id: 'first-solve',
      title: { en: 'Balanced', es: 'Equilibrada' },
      description: { en: 'Solve your first equation.', es: 'Resuelve tu primera ecuación.' },
    },
    {
      id: 'lightning',
      title: { en: 'Lightning Calculator', es: 'Calculadora relámpago' },
      description: {
        en: 'Solve an equation in two tries or fewer.',
        es: 'Resuelve una ecuación en dos intentos o menos.',
      },
    },
    {
      id: 'hard-solve',
      title: { en: 'Under Pressure', es: 'Bajo presión' },
      description: { en: 'Solve a Hard equation.', es: 'Resuelve una ecuación Difícil.' },
    },
    {
      id: 'mathematician',
      title: { en: 'Mathematician', es: 'Matemático' },
      description: { en: 'Solve 25 equations.', es: 'Resuelve 25 ecuaciones.' },
    },
    {
      id: 'week',
      title: { en: 'Daily Sums', es: 'Cuentas diarias' },
      description: {
        en: 'Play the daily seven days in a row.',
        es: 'Juega el diario siete días seguidos.',
      },
    },
  ],
};
