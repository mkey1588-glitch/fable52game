// Shared constants. Imported by BOTH the main thread and the audio worklet:
// keep this file free of DOM / AudioWorklet globals.

/** Encoder indices. Every screen maps its four parameters to these. */
export const ENC = { BLUE: 0, OCHRE: 1, GRAY: 2, ORANGE: 3 };
export const ENC_NAMES = ['blue', 'ochre', 'gray', 'orange'];

/** Hardware colours (encoder caps, body). */
export const HW = {
  blue: '#152746',
  ochre: '#b38e5e',
  gray: '#8c9599',
  orange: '#f05023',
  ink: '#231f20',
  key: '#eeebe6',
  body: '#c9cacb',
};

/**
 * Display palette. Screens are drawn on black with thin vector lines.
 * The four "enc" colours are the on-screen counterparts of the encoder caps
 * (index with ENC.*). `encDim` are darker versions for inactive/secondary parts.
 */
export const PAL = {
  bg: '#000000',
  enc: ['#3d6087', '#8b663c', '#a1a3a5', '#ef3e24'],
  encBright: ['#4d7ea9', '#b38e5e', '#cdd0c2', '#f05023'],
  encDim: ['#2c4362', '#5e452a', '#5b6770', '#bf2026'],
  white: '#cdd0c2',
  light: '#a1a3a5',
  slate: '#5b6770',
  dark: '#383e43',
  darker: '#1e252b',
  red: '#ef3e24',
  deepRed: '#cb2527',
  purple: '#57304a',
  deepPurple: '#331c29',
  navy: '#101c26',
};

/** Logical display size. All screen drawing uses these units. */
export const DISPLAY_W = 320;
export const DISPLAY_H = 160;

/** Musical keyboard: 24 keys, F to E. Index 0 is the lowest F. */
export const NUM_KEYS = 24;
/** MIDI note of key index 0 at octave shift 0. */
export const BASE_NOTE = 53; // F3
export const KEY_IS_BLACK = [0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0].map(Boolean);
export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/** Hardware key ids (non-musical). */
export const KEYS = [
  'help', 'tempo',
  'synth', 'drum', 'tape', 'mixer',
  't1', 't2', 't3', 't4',
  's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8',
  'seq', 'mic', 'com',
  'lift', 'drop', 'split',
  'rec', 'play', 'stop',
  'left', 'right', 'shift',
];

export const NUM_TRACKS = 4;
export const NUM_SLOTS = 8;
export const NUM_TAPES = 8;

/** Tape length at normal speed, seconds. */
export const TAPE_SECONDS = 360;

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const midiToFreq = (n) => 440 * Math.pow(2, (n - 69) / 12);
