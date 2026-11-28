import type { GameManifest } from '../../core/game-engine/types';
import preview from './assets/preview.svg?url';
import { RULES_VERSION, RULESET_ID } from './rules-meta';

export const manifest: GameManifest = {
  id: 'reef-dominion',
  number: 262,
  title: { en: 'Reef Dominion', es: 'Dominio del arrecife' },
  tagline: {
    en: 'Three factions, three rulebooks, twelve reefs: build, decree or rise up to 30 points.',
    es: 'Tres facciones, tres reglamentos, doce arrecifes: construye, decreta o álzate hasta 30 puntos.',
  },
  description: {
    en: 'An asymmetric war game for 2 or 3 factions on twelve invented reefs joined by currents. The Shoal holds the reefs at the start and scores by building kelp farms, forges and nurseries with the kelp it gathers. The Tide Court arrives from the far corner and must carry out an ever-longer decree of recruiting, moving, battling and building roosts — or fall into turmoil — scoring for its roosts every evening. The Drift Alliance spreads sympathy with supporter cards, rises in revolt where it is loved and acts at night through its officers. Battles roll two dice. First to 30 points wins. Choose your faction and play against captains or admirals, or everyone on one device with hidden hands.',
    es: 'Un juego de guerra asimétrico para 2 o 3 facciones en doce arrecifes inventados unidos por corrientes. El Banco domina los arrecifes al empezar y puntúa construyendo granjas de algas, forjas y criaderos con las algas que recoge. La Corte de las Mareas llega desde la esquina opuesta y debe cumplir un decreto cada vez más largo de reclutar, mover, combatir y construir nidos —o caer en el caos—, y puntúa por sus nidos cada noche. La Alianza a la Deriva extiende su simpatía con cartas de simpatizantes, se alza en revuelta donde la quieren y actúa de noche con sus oficiales. Los combates se deciden con dos dados. Gana quien llegue antes a 30 puntos. Elige tu facción y juega contra capitanes o almirantes, o todos en un mismo dispositivo con las manos ocultas.',
  },
  category: 'tabletop',
  genre: { en: 'Asymmetric war game', es: 'Guerra asimétrica' },
  players: { min: 1, max: 3 },
  vsComputer: true,
  complexity: 5,
  sessionMinutes: 45,
  inputs: ['keyboard', 'mouse', 'touch'],
  preview,
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  scoring: { label: { en: 'Points', es: 'Puntos' } },
  tags: ['board', 'map', 'asymmetric', 'war', 'cards', 'multiplayer', 'vs-ai'],
  achievements: [
    {
      id: 'first-win',
      title: { en: 'Ruler of the Reef', es: 'Señor del arrecife' },
      description: {
        en: 'Win a game against the computer.',
        es: 'Gana una partida contra el ordenador.',
      },
    },
    {
      id: 'admiral-win',
      title: { en: 'Out-sailed', es: 'Mejor navegante' },
      description: { en: 'Beat the admirals.', es: 'Vence a los almirantes.' },
    },
    {
      id: 'builder',
      title: { en: 'Industrious Shoal', es: 'Banco laborioso' },
      description: {
        en: 'Have ten Shoal buildings on the reefs.',
        es: 'Ten diez edificios del Banco en los arrecifes.',
      },
    },
    {
      id: 'roosts',
      title: { en: 'Court in Splendour', es: 'Corte espléndida' },
      description: { en: 'Have five roosts as the Court.', es: 'Ten cinco nidos con la Corte.' },
    },
    {
      id: 'uprising',
      title: { en: 'Uprising', es: 'Levantamiento' },
      description: { en: 'Revolt as the Alliance.', es: 'Álzate en revuelta con la Alianza.' },
    },
  ],
};
