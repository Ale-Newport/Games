import type { GameManifest } from '../../core/game-engine/types';
import preview from './assets/preview.svg?url';
import { RULES_VERSION, RULESET_ID } from './rules-meta';

export const manifest: GameManifest = {
  id: 'trade-league',
  number: 257,
  title: { en: 'Trade League', es: 'Liga mercantil' },
  tagline: {
    en: 'One card a turn: colonists, houses, provinces and trade, all scored by your cards’ patrons.',
    es: 'Una carta por turno: colonos, casas, provincias y comercio, todo puntuado por los patronos de tus cartas.',
  },
  description: {
    en: 'A card-driven trading game for 2 to 4 players on the invented land of Vallmont: a capital and 21 cities in 7 provinces joined by roads and sea lanes, each city making one of five goods. Every turn you play one role card from your hand — builder, reeve, merchant, patrician, settler, mimic, specialists and the steward who takes the played cards back. Move colonists, build houses next to them, make provinces produce, trade, found colonists and buy more cards from the market. When someone builds their twelfth house or the market runs dry, everyone else plays one more turn and each card scores for its patron: wealth, houses, provinces, kinds of goods, colonists or a craft. Play against clerks or magnates, or everyone on one device.',
    es: 'Un juego de comercio guiado por cartas para 2 a 4 jugadores en la tierra inventada de Vallmont: una capital y 21 ciudades en 7 provincias unidas por caminos y rutas marítimas, cada ciudad con uno de cinco bienes. En cada turno juegas una carta de oficio de tu mano —constructor, alguacil, mercader, patricio, colono, imitador, especialistas y el administrador que recupera las cartas jugadas—. Mueve colonos, construye casas junto a ellos, haz producir las provincias, comercia, funda colonos y compra más cartas del mercado. Cuando alguien construye su duodécima casa o el mercado se agota, los demás juegan un turno más y cada carta puntúa por su patrono: riqueza, casas, provincias, tipos de bienes, colonos u oficio. Juega contra escribientes o magnates, o todos en un mismo dispositivo.',
  },
  category: 'tabletop',
  genre: { en: 'Card-driven trading', es: 'Comercio con cartas' },
  players: { min: 1, max: 4 },
  vsComputer: true,
  complexity: 4,
  sessionMinutes: 40,
  inputs: ['keyboard', 'mouse', 'touch'],
  preview,
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  scoring: { label: { en: 'Points', es: 'Puntos' } },
  tags: ['board', 'cards', 'trading', 'map', 'multiplayer', 'vs-ai'],
  achievements: [
    {
      id: 'first-win',
      title: { en: 'Guild Master', es: 'Maestro del gremio' },
      description: {
        en: 'Win a game against the computer.',
        es: 'Gana una partida contra el ordenador.',
      },
    },
    {
      id: 'magnate-win',
      title: { en: 'Out-traded', es: 'Mejor negociante' },
      description: { en: 'Beat the magnates.', es: 'Vence a los magnates.' },
    },
    {
      id: 'closer',
      title: { en: 'Closing Time', es: 'Hora de cerrar' },
      description: { en: 'End the game yourself.', es: 'Termina tú la partida.' },
    },
    {
      id: 'everywhere',
      title: { en: 'Everywhere', es: 'En todas partes' },
      description: { en: 'Have a house in every province.', es: 'Ten una casa en cada provincia.' },
    },
    {
      id: 'collector',
      title: { en: 'Full Hand', es: 'Mano llena' },
      description: { en: 'Own fourteen cards.', es: 'Ten catorce cartas.' },
    },
  ],
};
