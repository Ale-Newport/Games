import type { GameManifest } from '../../core/game-engine/types';
import preview from './assets/preview.svg?url';
import { RULES_VERSION, RULESET_ID } from './rules-meta';

export const manifest: GameManifest = {
  id: 'rise-of-cultures',
  number: 260,
  title: { en: 'Rise of Cultures', es: 'Auge de culturas' },
  tagline: {
    en: 'Found cities, learn advances, keep your people happy and march your armies across a hex land.',
    es: 'Funda ciudades, aprende avances, mantén contento a tu pueblo y mueve tus ejércitos por una tierra de hexágonos.',
  },
  description: {
    en: 'A civilization game for 2 to 4 peoples on an invented land of 61 hex spaces over ten rounds. Each turn you take three actions: learn one of fifteen advances, found a city with a settler, activate a city to collect from the land around it, add a building, raise one of four wonders or recruit settlers and armies, move your units, or celebrate to lift a city’s mood. Working a city twice in a round makes it less happy, and angry cities stop working. Armies that march into enemy spaces fight with dice and can take cities. Meet the public objectives before your rivals; points come from city sizes, advances, wonders, objectives and culture. Play against chiefs or statesmen, or everyone on one device.',
    es: 'Un juego de civilización para 2 a 4 pueblos en una tierra inventada de 61 casillas hexagonales durante diez rondas. En cada turno haces tres acciones: aprender uno de quince avances, fundar una ciudad con un colono, activar una ciudad para recoger de la tierra que la rodea, añadir un edificio, alzar una de cuatro maravillas o reclutar colonos y ejércitos, mover tus unidades, o celebrar para mejorar el ánimo de una ciudad. Trabajar una ciudad dos veces en una ronda la pone menos contenta, y las ciudades enfadadas dejan de trabajar. Los ejércitos que entran en casillas enemigas luchan con dados y pueden tomar ciudades. Cumple los objetivos públicos antes que tus rivales; los puntos salen del tamaño de las ciudades, los avances, las maravillas, los objetivos y la cultura. Juega contra jefes o estadistas, o todos en un mismo dispositivo.',
  },
  category: 'tabletop',
  genre: { en: 'Civilization on a map', es: 'Civilización sobre mapa' },
  players: { min: 1, max: 4 },
  vsComputer: true,
  complexity: 4,
  sessionMinutes: 45,
  inputs: ['keyboard', 'mouse', 'touch'],
  preview,
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  scoring: { label: { en: 'Points', es: 'Puntos' } },
  tags: ['board', 'map', 'civilization', 'war', 'multiplayer', 'vs-ai'],
  achievements: [
    {
      id: 'first-win',
      title: { en: 'A Rising Culture', es: 'Una cultura en auge' },
      description: {
        en: 'Win a game against the computer.',
        es: 'Gana una partida contra el ordenador.',
      },
    },
    {
      id: 'statesman-win',
      title: { en: 'Out-governed', es: 'Mejor gobierno' },
      description: { en: 'Beat the statesmen.', es: 'Vence a los estadistas.' },
    },
    {
      id: 'empire',
      title: { en: 'Five Cities', es: 'Cinco ciudades' },
      description: { en: 'Rule five cities at once.', es: 'Gobierna cinco ciudades a la vez.' },
    },
    {
      id: 'wonder',
      title: { en: 'Wonder of the Land', es: 'Maravilla de la tierra' },
      description: { en: 'Raise a wonder.', es: 'Alza una maravilla.' },
    },
    {
      id: 'conquest',
      title: { en: 'Conqueror', es: 'Conquistador' },
      description: { en: 'Take a rival’s city.', es: 'Toma una ciudad rival.' },
    },
  ],
};
