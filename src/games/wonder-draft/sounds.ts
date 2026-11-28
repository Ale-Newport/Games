import type { SoundSpec } from '../../core/audio/audio-engine';

/** Synthesized Wonder Draft sounds: a pick, the reveal, a war, a hint, the end. */
export const SOUNDS = {
  pick: [{ wave: 'triangle', freq: 587, duration: 0.07, gain: 0.08 }],
  reveal: [
    { wave: 'noise', freq: 0, duration: 0.04, gain: 0.07, lowpass: 2400 },
    { wave: 'triangle', freq: 440, duration: 0.08, delay: 0.04, gain: 0.08 },
    { wave: 'triangle', freq: 659, duration: 0.1, delay: 0.11, gain: 0.08 },
  ],
  war: [
    { wave: 'square', freq: 110, duration: 0.12, gain: 0.07 },
    { wave: 'square', freq: 110, duration: 0.12, delay: 0.16, gain: 0.07 },
    { wave: 'square', freq: 147, duration: 0.25, delay: 0.32, gain: 0.07 },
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
