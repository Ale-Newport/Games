import type { GameManifest } from '../../core/game-engine/types';
import preview from './assets/preview.svg?url';
import { RULES_VERSION, RULESET_ID } from './rules-meta';

export const manifest: GameManifest = {
  id: 'wonder-draft',
  number: 259,
  title: { en: 'Wonder Draft', es: 'Draft de maravillas' },
  tagline: {
    en: 'Pick a card, pass the rest: three ages to raise a city, its wonder and its score.',
    es: 'Elige una carta y pasa el resto: tres eras para levantar una ciudad, su maravilla y su puntuación.',
  },
  description: {
    en: 'A card-drafting game for 3 to 5 cities over three ages. Each age every city gets seven cards; on each of six picks everyone secretly keeps one card and passes the rest on. Build the card with your own goods or buy what you lack from your two neighbours, use it to raise the next stage of your invented wonder, or sell it for coins. Raw goods and crafts feed later buildings; civic buildings score; trade cards bring coins and discounts; military cards win the wars with your neighbours at the end of each age; science grows with the square of each symbol; guilds reward what your neighbours built. Play against apprentices or masters, or everyone on one device with hidden hands.',
    es: 'Un juego de draft de cartas para 3 a 5 ciudades en tres eras. En cada era cada ciudad recibe siete cartas; en cada una de las seis elecciones todos se quedan en secreto con una y pasan el resto. Construye la carta con tus bienes o compra lo que te falte a tus dos vecinos, úsala para alzar la siguiente fase de tu maravilla inventada o véndela por monedas. Las materias primas y la artesanía alimentan edificios posteriores; los edificios cívicos puntúan; las cartas de comercio dan monedas y descuentos; las militares ganan las guerras con tus vecinos al final de cada era; la ciencia crece con el cuadrado de cada símbolo; los gremios premian lo que construyeron tus vecinos. Juega contra aprendices o maestros, o todos en un mismo dispositivo con las manos ocultas.',
  },
  category: 'tabletop',
  genre: { en: 'Card drafting', es: 'Draft de cartas' },
  players: { min: 1, max: 5 },
  vsComputer: true,
  complexity: 4,
  sessionMinutes: 30,
  inputs: ['keyboard', 'mouse', 'touch'],
  preview,
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  scoring: { label: { en: 'Points', es: 'Puntos' } },
  tags: ['board', 'cards', 'drafting', 'civilization', 'multiplayer', 'vs-ai'],
  achievements: [
    {
      id: 'first-win',
      title: { en: 'City of Renown', es: 'Ciudad de renombre' },
      description: {
        en: 'Win a game against the computer.',
        es: 'Gana una partida contra el ordenador.',
      },
    },
    {
      id: 'master-win',
      title: { en: 'Out-drafted', es: 'Mejor elección' },
      description: { en: 'Beat the masters.', es: 'Vence a los maestros.' },
    },
    {
      id: 'wonder',
      title: { en: 'Wonder Complete', es: 'Maravilla terminada' },
      description: {
        en: 'Build all three stages of your wonder.',
        es: 'Construye las tres fases de tu maravilla.',
      },
    },
    {
      id: 'warlord',
      title: { en: 'Unbeaten', es: 'Invicto' },
      description: {
        en: 'Win all six wars with your neighbours in one game.',
        es: 'Gana las seis guerras con tus vecinos en una partida.',
      },
    },
    {
      id: 'scholar',
      title: { en: 'Seat of Learning', es: 'Sede del saber' },
      description: {
        en: 'Score 20 or more points from science against the computer.',
        es: 'Consigue 20 puntos o más de ciencia contra el ordenador.',
      },
    },
  ],
};
