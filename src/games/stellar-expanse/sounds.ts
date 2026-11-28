import type { SoundSpec } from '../../core/audio/audio-engine';

/** Synthesized Stellar Expanse sounds: exploring, building, moving, a battle, a turn, a hint, the end. */
export const SOUNDS = {
  explore: [{ wave: 'sine', freq: 330, freqEnd: 880, duration: 0.3, gain: 0.08 }],
  build: [
    { wave: 'square', freq: 220, duration: 0.06, gain: 0.05 },
    { wave: 'square', freq: 330, duration: 0.08, delay: 0.07, gain: 0.05 },
  ],
  move: [{ wave: 'sine', freq: 520, freqEnd: 260, duration: 0.22, gain: 0.07 }],
  battle: [
    { wave: 'noise', freq: 0, duration: 0.15, gain: 0.12, lowpass: 900 },
    { wave: 'square', freq: 98, duration: 0.25, delay: 0.12, gain: 0.08 },
    { wave: 'noise', freq: 0, duration: 0.15, delay: 0.3, gain: 0.1, lowpass: 700 },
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
