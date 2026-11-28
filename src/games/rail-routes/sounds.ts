import type { SoundSpec } from '../../core/audio/audio-engine';

/** Synthesized Rail Routes sounds: a card, a claimed route, tickets, a hint, the end. */
export const SOUNDS = {
  draw: [{ wave: 'triangle', freq: 587, duration: 0.07, gain: 0.08 }],
  claim: [
    { wave: 'square', freq: 196, duration: 0.07, gain: 0.05 },
    { wave: 'square', freq: 196, duration: 0.07, delay: 0.12, gain: 0.05 },
    { wave: 'triangle', freq: 523, duration: 0.18, delay: 0.24, gain: 0.1 },
  ],
  ticket: [{ wave: 'sine', freq: 440, freqEnd: 660, duration: 0.16, gain: 0.08 }],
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
