import type { GameManifest } from '../../core/game-engine/types';
import preview from './assets/preview.svg?url';
import { RULES_VERSION, RULESET_ID } from './rules-meta';

export const manifest: GameManifest = {
  id: 'ages-of-nations',
  number: 258,
  title: { en: 'Ages of Nations', es: 'Eras de naciones' },
  tagline: {
    en: 'Lead a nation through three ages of cards, buildings, wonders and events to the most culture.',
    es: 'Guía una nación por tres eras de cartas, edificios, maravillas y sucesos hasta la mayor cultura.',
  },
  description: {
    en: 'A civilization card game for 2 to 4 players over fifteen rounds in three ages. Each turn you spend civil and military actions: take technologies, governments, wonders, leaders and boons from a row of cards that grows cheaper as it slides, grow your population, build and upgrade farms, mines, labs, temples, theaters and barracks, and build wonders stage by stage. At the end of your turn your nation produces, eats, and loses culture to hunger or unrest. After every round an event of the age strikes the weakest or rewards the leaders. When the third age ends, the most culture wins. Play against chieftains or sovereigns, or everyone on one device.',
    es: 'Un juego de cartas de civilización para 2 a 4 jugadores en quince rondas y tres eras. En cada turno gastas acciones civiles y militares: tomas tecnologías, gobiernos, maravillas, líderes y bonanzas de una fila de cartas que se abarata al deslizarse, haces crecer tu población, construyes y mejoras granjas, minas, laboratorios, templos, teatros y cuarteles, y levantas maravillas fase a fase. Al final de tu turno tu nación produce, come y pierde cultura por hambre o descontento. Tras cada ronda un suceso de la era castiga a los más débiles o premia a los mejores. Al terminar la tercera era gana quien tenga más cultura. Juega contra caudillos o soberanos, o todos en un mismo dispositivo.',
  },
  category: 'tabletop',
  genre: { en: 'Civilization card game', es: 'Civilización con cartas' },
  players: { min: 1, max: 4 },
  vsComputer: true,
  complexity: 4,
  sessionMinutes: 40,
  inputs: ['keyboard', 'mouse', 'touch'],
  preview,
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  scoring: { label: { en: 'Culture', es: 'Cultura' } },
  tags: ['board', 'cards', 'civilization', 'engine-building', 'multiplayer', 'vs-ai'],
  achievements: [
    {
      id: 'first-win',
      title: { en: 'Enduring Nation', es: 'Nación perdurable' },
      description: {
        en: 'Win a game against the computer.',
        es: 'Gana una partida contra el ordenador.',
      },
    },
    {
      id: 'sovereign-win',
      title: { en: 'Above Sovereigns', es: 'Por encima de los soberanos' },
      description: { en: 'Beat the sovereigns.', es: 'Vence a los soberanos.' },
    },
    {
      id: 'wonders',
      title: { en: 'Builder of Wonders', es: 'Constructor de maravillas' },
      description: {
        en: 'Complete two wonders in one game.',
        es: 'Termina dos maravillas en una partida.',
      },
    },
    {
      id: 'populous',
      title: { en: 'Teeming Cities', es: 'Ciudades rebosantes' },
      description: { en: 'Have fifteen workers.', es: 'Ten quince trabajadores.' },
    },
    {
      id: 'renaissance',
      title: { en: 'Renaissance', es: 'Renacimiento' },
      description: {
        en: 'Finish a game against the computer with 60 culture or more.',
        es: 'Termina una partida contra el ordenador con 60 de cultura o más.',
      },
    },
  ],
};
