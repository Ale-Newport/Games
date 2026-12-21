import type { GameManifest } from '../../core/game-engine/types';
import preview from './assets/preview.svg?url';
export const manifest: GameManifest = {
  id: 'scale-shift',
  number: 265,
  category: 'estimation',
  preview,
  title: { en: 'Scale Shift', es: 'Cambio de escala' },
  tagline: {
    en: 'Three improbable questions. One estimate each. How close can you get to 1×?',
    es: 'Tres preguntas inesperadas. Un intento por pregunta. ¿Te acercas a 1×?',
  },
  description: {
    en: 'Estimate the world with mental arithmetic or the built-in calculator. See the measurements behind each question, then challenge a friend to the same trio.',
    es: 'Estima con cálculo mental o con la calculadora. Descubre los datos de cada pregunta y reta a tus amigos a jugar las mismas tres.',
  },
  genre: { en: 'Fermi estimation', es: 'Estimación de Fermi' },
  players: { min: 1, max: 1 },
  vsComputer: false,
  complexity: 2,
  sessionMinutes: 4,
  inputs: ['keyboard', 'mouse', 'touch'],
  version: '1.0.0',
  rulesetId: 'scale-shift-v1',
  scoring: { label: { en: 'Mean factor', es: 'Factor medio' }, lowerIsBetter: true },
  tags: ['daily', 'fermi', 'math', 'science', 'estimation'],
  achievements: [
    {
      id: 'close',
      title: { en: 'In range', es: 'En el rango' },
      description: {
        en: 'Finish within 2× on all three estimates.',
        es: 'Termina con un factor de 2× o menos en las tres estimaciones.',
      },
    },
  ],
};
