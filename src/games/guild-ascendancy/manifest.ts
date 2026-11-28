import type { GameManifest } from '../../core/game-engine/types';
import preview from './assets/preview.svg?url';
import { RULES_VERSION, RULESET_ID } from './rules-meta';

export const manifest: GameManifest = {
  id: 'guild-ascendancy',
  number: 263,
  title: { en: 'Guild Ascendancy', es: 'Ascenso de los gremios' },
  tagline: {
    en: 'Play cards to send agents, reveal to buy and fight, and win the guilds’ favour.',
    es: 'Juega cartas para enviar agentes, revela para comprar y combatir, y gana el favor de los gremios.',
  },
  description: {
    en: 'A deck-building and agent-placement game for 2 to 4 players in an invented city of four guilds. Each round you draw five cards: play one to send an agent to a free space showing one of its icons — gaining coins, amber, troops, cards or influence — or reveal the rest of your hand for persuasion to buy better cards and swords to fight. Troops sent from combat spaces fight the round’s conflict for its rewards. Influence with the Merchants, Scholars, Wardens and Mystics earns points and alliances. First to 10 points ends the game at the end of the round. Play against envoys or chancellors, or everyone on one device with hidden hands.',
    es: 'Un juego de construcción de mazo y colocación de agentes para 2 a 4 jugadores en una ciudad inventada de cuatro gremios. Cada ronda robas cinco cartas: juega una para enviar un agente a una casilla libre con uno de sus iconos —ganando monedas, ámbar, tropas, cartas o influencia— o revela el resto de tu mano para obtener persuasión con la que comprar mejores cartas y espadas para combatir. Las tropas enviadas desde casillas de combate luchan en el conflicto de la ronda por sus recompensas. La influencia con Mercaderes, Eruditos, Guardianes y Místicos da puntos y alianzas. Quien llega a 10 puntos termina la partida al final de la ronda. Juega contra emisarios o cancilleres, o todos en un mismo dispositivo con las manos ocultas.',
  },
  category: 'tabletop',
  genre: { en: 'Deck building and agents', es: 'Mazo y agentes' },
  players: { min: 1, max: 4 },
  vsComputer: true,
  complexity: 4,
  sessionMinutes: 35,
  inputs: ['keyboard', 'mouse', 'touch'],
  preview,
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  scoring: { label: { en: 'Points', es: 'Puntos' } },
  tags: ['board', 'cards', 'deck-building', 'worker-placement', 'multiplayer', 'vs-ai'],
  achievements: [
    {
      id: 'first-win',
      title: { en: 'Ascendant', es: 'En ascenso' },
      description: {
        en: 'Win a game against the computer.',
        es: 'Gana una partida contra el ordenador.',
      },
    },
    {
      id: 'chancellor-win',
      title: { en: 'Out-schemed', es: 'Mejor intriga' },
      description: { en: 'Beat the chancellors.', es: 'Vence a los cancilleres.' },
    },
    {
      id: 'alliance',
      title: { en: 'Sworn Ally', es: 'Aliado jurado' },
      description: { en: 'Win a guild’s alliance.', es: 'Gana la alianza de un gremio.' },
    },
    {
      id: 'victor',
      title: { en: 'Victor', es: 'Vencedor' },
      description: { en: 'Take first place in a conflict.', es: 'Queda primero en un conflicto.' },
    },
    {
      id: 'collector',
      title: { en: 'Deep Deck', es: 'Mazo profundo' },
      description: {
        en: 'Finish a game with twenty cards or more.',
        es: 'Termina una partida con veinte cartas o más.',
      },
    },
  ],
};
