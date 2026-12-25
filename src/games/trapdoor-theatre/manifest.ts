import type { GameManifest } from '../../core/game-engine/types';
import preview from './assets/preview.svg?url';
import { RULES_VERSION, RULESET_ID } from './rules-meta';

export const manifest: GameManifest = {
  id: 'trapdoor-theatre',
  number: 266,
  title: { en: 'Trapdoor Theatre', es: 'El teatro de las trampillas' },
  tagline: {
    en: '108 short scenes, one bell in each, and a stagehand who cheats.',
    es: '108 escenas cortas, una campana en cada una y un tramoyista que hace trampas.',
  },
  description: {
    en: 'A trick platformer with an original cast and stage. Tock, a wind-up owl, only has to ring the bell of each scene, but the scenery is against it: boards give way, bells run off, needles pop, walls close, gravity turns over, the lights go out and your own shadow learns your part. Twelve acts of nine scenes, each act built around its own piece of stage machinery. There are no lives and a new attempt starts at once; nothing is random, so every trick can be learnt. Hints are always there, thirty-six golden tickets are hidden in awkward places, and only you decide whether to skip a scene.',
    es: 'Un juego de plataformas con trampa, con reparto y escenario originales. Tock, un búho de cuerda, solo tiene que tocar la campana de cada escena, pero el decorado está en su contra: las tablas ceden, las campanas huyen, salen agujas, las paredes se cierran, la gravedad se da la vuelta, se va la luz y tu propia sombra se aprende tu papel. Doce actos de nueve escenas, cada uno con su propia maquinaria teatral. No hay vidas y se vuelve a empezar al instante; nada depende del azar, así que toda trampa se puede aprender. Siempre hay pistas, treinta y seis entradas doradas esperan en sitios incómodos y solo tú decides si saltarte una escena.',
  },
  category: 'arcade',
  genre: { en: 'Trick platformer', es: 'Plataformas con trampa' },
  players: { min: 1, max: 1 },
  vsComputer: false,
  complexity: 2,
  sessionMinutes: 10,
  inputs: ['keyboard', 'touch'],
  preview,
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  scoring: { label: { en: 'Best scene', es: 'Mejor escena' } },
  fullscreen: true,
  tags: ['arcade', 'real-time', 'platformer', 'levels', 'traps'],
  achievements: [
    {
      id: 'first',
      title: { en: 'Ding', es: 'Tilín' },
      description: { en: 'Ring your first bell.', es: 'Toca tu primera campana.' },
    },
    {
      id: 'act',
      title: { en: 'End of the Act', es: 'Fin del acto' },
      description: {
        en: 'Clear the nine scenes of an act.',
        es: 'Supera las nueve escenas de un acto.',
      },
    },
    {
      id: 'sixth-sense',
      title: { en: 'I Smelt It Coming', es: 'Me lo olía' },
      description: {
        en: 'Clear a scene from act 4 onwards without breaking once.',
        es: 'Supera una escena del acto 4 en adelante sin romperte ni una vez.',
      },
    },
    {
      id: 'stubborn',
      title: { en: 'Rewound', es: 'Otra vuelta de cuerda' },
      description: {
        en: 'Clear a scene after breaking 25 times in it.',
        es: 'Supera una escena tras romperte 25 veces en ella.',
      },
    },
    {
      id: 'tickets',
      title: { en: 'Good Seats', es: 'Buenas butacas' },
      description: { en: 'Find 12 golden tickets.', es: 'Encuentra 12 entradas doradas.' },
    },
    {
      id: 'interval',
      title: { en: 'Interval', es: 'Descanso' },
      description: { en: 'Clear 54 scenes.', es: 'Supera 54 escenas.' },
    },
    {
      id: 'box-office',
      title: { en: 'Sold Out', es: 'Aforo completo' },
      description: {
        en: 'Find all 36 golden tickets.',
        es: 'Encuentra las 36 entradas doradas.',
      },
    },
    {
      id: 'curtain',
      title: { en: 'Final Curtain', es: 'Telón final' },
      description: { en: 'Clear all 108 scenes.', es: 'Supera las 108 escenas.' },
    },
  ],
};
