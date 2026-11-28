import type { SoundSpec } from '../../core/audio/audio-engine';

/** Synthesized Ages of Nations sounds: a card, building, growth, a wonder, a turn, an event, a hint, the end. */
export const SOUNDS = {
  card: [
    { wave: 'triangle', freq: 523, duration: 0.07, gain: 0.09 },
    { wave: 'triangle', freq: 698, duration: 0.09, delay: 0.07, gain: 0.09 },
  ],
  build: [
    { wave: 'noise', freq: 0, duration: 0.05, gain: 0.08, lowpass: 800 },
    { wave: 'noise', freq: 0, duration: 0.05, delay: 0.1, gain: 0.08, lowpass: 800 },
  ],
  grow: [{ wave: 'sine', freq: 392, freqEnd: 587, duration: 0.2, gain: 0.09 }],
  wonder: [
    { wave: 'triangle', freq: 392, duration: 0.14, gain: 0.14 },
    { wave: 'triangle', freq: 523, duration: 0.14, delay: 0.12, gain: 0.14 },
    { wave: 'triangle', freq: 659, duration: 0.14, delay: 0.24, gain: 0.14 },
    { wave: 'triangle', freq: 784, duration: 0.35, delay: 0.36, gain: 0.16 },
  ],
  turn: [{ wave: 'sine', freq: 294, duration: 0.12, gain: 0.06 }],
  event: [
    { wave: 'square', freq: 196, duration: 0.12, gain: 0.05 },
    { wave: 'square', freq: 247, duration: 0.18, delay: 0.12, gain: 0.05 },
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
