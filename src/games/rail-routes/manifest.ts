import type { GameManifest } from '../../core/game-engine/types';
import preview from './assets/preview.svg?url';
import { RULES_VERSION, RULESET_ID } from './rules-meta';

export const manifest: GameManifest = {
  id: 'rail-routes',
  number: 261,
  title: { en: 'Rail Routes', es: 'Rutas ferroviarias' },
  tagline: {
    en: 'Collect coloured train cards, claim routes and join the cities on your secret tickets.',
    es: 'Reúne cartas de tren de colores, reclama rutas y une las ciudades de tus billetes secretos.',
  },
  description: {
    en: 'A route-building card game for 2 to 4 players on the invented land of Vellmark: 26 cities joined by 67 routes of eight colours (and grey), some of them doubled. On your turn draw two train cards from five face up or the deck, claim a route by paying cards of its colour (wilds help), or draw destination tickets and keep at least one. Tickets score their value when your own routes join their cities and cost it when they do not. When someone is down to two trains, everyone plays one last turn, and the longest continuous line earns a bonus. Play against planners or conductors, or everyone on one device with hidden hands.',
    es: 'Un juego de cartas y rutas para 2 a 4 jugadores en la tierra inventada de Vellmark: 26 ciudades unidas por 67 rutas de ocho colores (y gris), algunas dobles. En tu turno roba dos cartas de tren de las cinco visibles o del mazo, reclama una ruta pagando cartas de su color (los comodines ayudan) o roba billetes de destino y quédate al menos uno. Los billetes suman su valor si tus rutas unen sus ciudades y lo restan si no. Cuando a alguien le quedan dos trenes, todos juegan un último turno, y la línea continua más larga gana una bonificación. Juega contra planificadores o maquinistas, o todos en un mismo dispositivo con las manos ocultas.',
  },
  category: 'tabletop',
  genre: { en: 'Route building', es: 'Construcción de rutas' },
  players: { min: 1, max: 4 },
  vsComputer: true,
  complexity: 3,
  sessionMinutes: 30,
  inputs: ['keyboard', 'mouse', 'touch'],
  preview,
  version: RULES_VERSION,
  rulesetId: RULESET_ID,
  scoring: { label: { en: 'Points', es: 'Puntos' } },
  tags: ['board', 'cards', 'map', 'trains', 'multiplayer', 'vs-ai'],
  achievements: [
    {
      id: 'first-win',
      title: { en: 'All Aboard', es: 'Viajeros al tren' },
      description: {
        en: 'Win a game against the computer.',
        es: 'Gana una partida contra el ordenador.',
      },
    },
    {
      id: 'conductor-win',
      title: { en: 'Out-routed', es: 'Mejor trazado' },
      description: { en: 'Beat the conductors.', es: 'Vence a los maquinistas.' },
    },
    {
      id: 'longest',
      title: { en: 'The Long Line', es: 'La línea larga' },
      description: {
        en: 'Earn the longest-line bonus against the computer.',
        es: 'Gana la bonificación de la línea más larga contra el ordenador.',
      },
    },
    {
      id: 'traveller',
      title: { en: 'Seasoned Traveller', es: 'Viajero curtido' },
      description: {
        en: 'Complete five tickets in one game.',
        es: 'Completa cinco billetes en una partida.',
      },
    },
    {
      id: 'long-haul',
      title: { en: 'Long Haul', es: 'Largo recorrido' },
      description: { en: 'Claim a six-train route.', es: 'Reclama una ruta de seis trenes.' },
    },
  ],
};
