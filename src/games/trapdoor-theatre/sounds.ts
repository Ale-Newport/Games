/** Original synthesized sounds: wood, brass, springs and one unkind horn. */
import type { SoundSpec } from '../../core/audio/audio-engine';

export const SOUNDS: Record<string, SoundSpec> = {
  jump: [{ wave: 'triangle', freq: 300, freqEnd: 560, duration: 0.09, gain: 0.09 }],
  land: [{ wave: 'noise', freq: 0, duration: 0.03, gain: 0.05, lowpass: 700 }],
  clack: [
    { wave: 'noise', freq: 0, duration: 0.05, gain: 0.16, lowpass: 1600 },
    { wave: 'square', freq: 130, freqEnd: 60, duration: 0.14, gain: 0.06 },
  ],
  creak: [{ wave: 'sawtooth', freq: 88, freqEnd: 124, duration: 0.16, gain: 0.035, lowpass: 900 }],
  poof: [{ wave: 'noise', freq: 0, duration: 0.12, gain: 0.07, lowpass: 2600 }],
  pins: [
    { wave: 'triangle', freq: 1900, freqEnd: 2600, duration: 0.05, gain: 0.07 },
    { wave: 'triangle', freq: 2300, freqEnd: 3100, duration: 0.05, delay: 0.04, gain: 0.05 },
  ],
  thud: [
    { wave: 'sine', freq: 96, freqEnd: 40, duration: 0.16, gain: 0.22 },
    { wave: 'noise', freq: 0, duration: 0.09, gain: 0.1, lowpass: 480 },
  ],
  spring: [
    { wave: 'triangle', freq: 210, freqEnd: 820, duration: 0.2, gain: 0.11 },
    { wave: 'sine', freq: 420, freqEnd: 1240, duration: 0.16, delay: 0.03, gain: 0.05 },
  ],
  flip: [{ wave: 'sine', freq: 640, freqEnd: 240, duration: 0.2, gain: 0.1 }],
  lever: [
    { wave: 'square', freq: 240, duration: 0.04, gain: 0.06 },
    { wave: 'square', freq: 170, duration: 0.05, delay: 0.07, gain: 0.07 },
  ],
  honk: [
    { wave: 'sawtooth', freq: 196, duration: 0.12, gain: 0.08, lowpass: 1200 },
    { wave: 'sawtooth', freq: 147, duration: 0.26, delay: 0.14, gain: 0.09, lowpass: 1000 },
  ],
  ticket: [
    { wave: 'triangle', freq: 1047, duration: 0.07, gain: 0.1 },
    { wave: 'triangle', freq: 1397, duration: 0.16, delay: 0.07, gain: 0.1 },
  ],
  break: [
    { wave: 'triangle', freq: 720, freqEnd: 150, duration: 0.24, gain: 0.1 },
    { wave: 'square', freq: 1300, freqEnd: 500, duration: 0.05, delay: 0.06, gain: 0.04 },
    { wave: 'square', freq: 980, freqEnd: 320, duration: 0.05, delay: 0.14, gain: 0.04 },
  ],
  bell: [
    { wave: 'sine', freq: 1568, duration: 0.6, gain: 0.15 },
    { wave: 'sine', freq: 3140, duration: 0.35, gain: 0.05 },
    { wave: 'sine', freq: 1568, duration: 0.5, delay: 0.16, gain: 0.1 },
  ],
};
