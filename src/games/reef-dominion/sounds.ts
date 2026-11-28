import type { SoundSpec } from '../../core/audio/audio-engine';

/** Synthesized Reef Dominion sounds: a move, a card, building, a battle, a hint, the end. */
export const SOUNDS = {
  move: [{ wave: 'sine', freq: 330, freqEnd: 262, duration: 0.15, gain: 0.07 }],
  card: [{ wave: 'triangle', freq: 587, duration: 0.07, gain: 0.08 }],
  build: [
    { wave: 'noise', freq: 0, duration: 0.05, gain: 0.08, lowpass: 800 },
    { wave: 'triangle', freq: 440, duration: 0.12, delay: 0.08, gain: 0.08 },
  ],
  battle: [
    { wave: 'noise', freq: 0, duration: 0.12, gain: 0.12, lowpass: 600 },
    { wave: 'square', freq: 110, duration: 0.2, delay: 0.1, gain: 0.08 },
  ],
  hint: [{ wave: 'sine', freq: 1320, freqEnd: 1560, duration: 0.18, gain: 0.12 }],
  win: [
    { wave: 'triangle', freq: 523, duration: 0.12, gain: 0.18 },
    { wave: 'triangle', freq: 659, duration: 0.12, delay: 0.1, gain: 0.18 },
    { wave: 'triangle', freq: 784, duration: 0.12, delay: 0.2, gain: 0.18 },
    { wave: 'triangle', freq: 1047, duration: 0.4, delay: 0.3, gain: 0.2 },
  ],
  lose: [
    { wave: 'triangle', freq: 392, duration: 0.18, gain: 0.15 },
    { wave: 'triangle', freq: 294, duration: 0.4, delay: 0.16, gain: 0.15 },
  ],
} satisfies Record<string, SoundSpec>;
