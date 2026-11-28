import type { SoundSpec } from '../../core/audio/audio-engine';

/** Synthesized Rise of Cultures sounds: collecting, building, an advance, a city, a step, a battle, a turn, a hint, the end. */
export const SOUNDS = {
  collect: [
    { wave: 'triangle', freq: 660, duration: 0.05, gain: 0.08 },
    { wave: 'triangle', freq: 880, duration: 0.07, delay: 0.05, gain: 0.08 },
  ],
  build: [
    { wave: 'noise', freq: 0, duration: 0.05, gain: 0.08, lowpass: 800 },
    { wave: 'noise', freq: 0, duration: 0.05, delay: 0.1, gain: 0.08, lowpass: 800 },
  ],
  advance: [{ wave: 'sine', freq: 523, freqEnd: 784, duration: 0.22, gain: 0.1 }],
  found: [
    { wave: 'triangle', freq: 392, duration: 0.12, gain: 0.13 },
    { wave: 'triangle', freq: 523, duration: 0.12, delay: 0.11, gain: 0.13 },
    { wave: 'triangle', freq: 659, duration: 0.25, delay: 0.22, gain: 0.14 },
  ],
  step: [{ wave: 'square', freq: 220, duration: 0.05, gain: 0.04 }],
  battle: [
    { wave: 'noise', freq: 0, duration: 0.12, gain: 0.12, lowpass: 600 },
    { wave: 'square', freq: 110, duration: 0.2, delay: 0.1, gain: 0.08 },
    { wave: 'noise', freq: 0, duration: 0.15, delay: 0.25, gain: 0.1, lowpass: 500 },
  ],
  turn: [{ wave: 'sine', freq: 294, duration: 0.12, gain: 0.06 }],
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
