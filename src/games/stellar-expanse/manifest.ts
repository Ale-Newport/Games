import type { GameManifest } from '../../core/game-engine/types';
import preview from './assets/preview.svg?url';
import { RULES_VERSION, RULESET_ID } from './rules-meta';

export const manifest: GameManifest = {
  id: 'stellar-expanse',
  number: 264,
  title: { en: 'Stellar Expanse', es: 'Expansión estelar' },
  tagline: {
    en: 'Explore, expand, research, refit your ships and fight for the galaxy in eight rounds.',
    es: 'Explora, expándete, investiga, reforma tus naves y lucha por la galaxia en ocho rondas.',
  },
  description: {
    en: 'A space-empire game for 2 to 4 players on an invented galaxy of 19 sectors around a guarded core. Each round empires take one action at a time until all pass: explore sectors that are face down, spread influence, research ten technologies, fit parts into the blueprints of interceptors, cruisers and dreadnoughts, build ships and move them. Every action and sector costs an influence disc and the discs cost upkeep. At the end of each round fleets fight dice battles against each other, the ancient warships and the core’s guardian. Points come from sectors, victories and technologies. Play against governors or emperors, or everyone on one device.',
    es: 'Un juego de imperios espaciales para 2 a 4 jugadores en una galaxia inventada de 19 sectores alrededor de un núcleo vigilado. Cada ronda los imperios hacen una acción cada vez hasta que todos pasan: explorar sectores boca abajo, extender su influencia, investigar diez tecnologías, montar piezas en los planos de interceptores, cruceros y acorazados, construir naves y moverlas. Cada acción y cada sector cuestan un disco de influencia, y los discos cuestan mantenimiento. Al final de cada ronda las flotas libran batallas con dados entre sí, contra las naves antiguas y contra el guardián del núcleo. Los puntos salen de los sectores, las victorias y las tecnologías. Juega contra gobernadores o emperadores, o todos en un mismo dispositivo.',
  },
  category: 'tabletop',
  genre: { en: 'Space empire', es: 'Imperio espacial' },
  players: { min: 1, max: 4 },
  vsComputer: true,
  complexity: 5,
  sessionMinutes: 40,
  inputs: ['keyboard', 'mouse', 'touch'],
  preview,
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  scoring: { label: { en: 'Points', es: 'Puntos' } },
  tags: ['board', 'map', 'space', '4x', 'war', 'multiplayer', 'vs-ai'],
  achievements: [
    {
      id: 'first-win',
      title: { en: 'Star Empire', es: 'Imperio estelar' },
      description: {
        en: 'Win a game against the computer.',
        es: 'Gana una partida contra el ordenador.',
      },
    },
    {
      id: 'emperor-win',
      title: { en: 'Out-ruled', es: 'Mejor soberano' },
      description: { en: 'Beat the emperors.', es: 'Vence a los emperadores.' },
    },
    {
      id: 'guardian',
      title: { en: 'Core Breaker', es: 'Rompenúcleos' },
      description: {
        en: 'Destroy the guardian of the core.',
        es: 'Destruye al guardián del núcleo.',
      },
    },
    {
      id: 'expanse',
      title: { en: 'Wide Expanse', es: 'Gran expansión' },
      description: { en: 'Hold six sectors at once.', es: 'Controla seis sectores a la vez.' },
    },
    {
      id: 'scholar',
      title: { en: 'Star Scholar', es: 'Sabio estelar' },
      description: { en: 'Research five technologies.', es: 'Investiga cinco tecnologías.' },
    },
  ],
};
