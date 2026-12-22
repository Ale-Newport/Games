import { WORDS } from './engine';

// These orders are part of shared v1 deals. Use only labels the local model can recognize.
export const DECKS = {
  mix: WORDS,
  'animals-1': [
    'bird',
    'butterfly',
    'cat',
    'dog',
    'duck',
    'elephant',
    'fish',
    'octopus',
    'rabbit',
    'snake',
    'spider',
    'whale',
  ],
  'picnic-1': ['apple', 'banana', 'cake', 'hamburger', 'ice cream', 'mushroom', 'pizza'],
  'sky-1': [
    'cloud',
    'flower',
    'lightning',
    'moon',
    'mountain',
    'rainbow',
    'snowman',
    'star',
    'sun',
    'tree',
  ],
  'trip-1': [
    'airplane',
    'bicycle',
    'bus',
    'camera',
    'car',
    'hat',
    'pants',
    'shoe',
    'tent',
    'truck',
    'umbrella',
    'wheel',
  ],
  'home-1': [
    'bed',
    'chair',
    'cup',
    'guitar',
    'light bulb',
    'pencil',
    'scissors',
    'table',
    'wine glass',
  ],
  'tale-1': ['book', 'clock', 'crown', 'door', 'eye', 'house', 'key', 'ladder', 'sword'],
} as const;
export type Deck = keyof typeof DECKS;
export const DRAW_OPTIONS = [
  { id: 'deck', values: Object.keys(DECKS), initial: 'mix' },
  { id: 'pace', values: ['clock', 'practice'], initial: 'clock' },
];
