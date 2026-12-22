// Sound recipes (SDD section 15). Only sine and triangle waves and filtered noise: never a buzzer.

export const CUES = [
  'tap',
  'select',
  'chip1',
  'chip2',
  'chip3',
  'notMe',
  'did',
  'lots',
  'flip',
  'lineLands',
  'notQuite',
  'sectionDone',
  'cvReady',
  'undo',
  'streak',
] as const;
export type Cue = (typeof CUES)[number];

/** Celebration cues that calm mode mutes. */
export const CELEBRATION_CUES: ReadonlySet<Cue> = new Set(['streak', 'sectionDone', 'cvReady']);

type Tone = {
  kind: 'tone';
  wave: 'sine' | 'triangle';
  from: number;
  to?: number; // glide target, Hz
  at: number; // start, seconds after the cue starts
  length: number; // seconds
  gain: number;
  attack?: number; // seconds, default 5 ms
  vibrato?: { rate: number; depth: number };
};

type Noise = {
  kind: 'noise';
  at: number;
  length: number;
  gain: number;
  band: { from: number; to?: number; q: number };
};

export type Voice = Tone | Noise;

const tone = (t: Omit<Tone, 'kind'>): Tone => ({ kind: 'tone', ...t });
const noise = (n: Omit<Noise, 'kind'>): Noise => ({ kind: 'noise', ...n });

const C5 = 523.25;
const D5 = 587.33;
const E5 = 659.25;
const G5 = 783.99;
const B5 = 987.77;
const C6 = 1046.5;
const E6 = 1318.51;
const G6 = 1567.98;

export const RECIPES: Record<Cue, Voice[]> = {
  tap: [noise({ at: 0, length: 0.018, gain: 0.18, band: { from: 1800, q: 1.2 } })],
  select: [tone({ wave: 'triangle', from: 660, to: 740, at: 0, length: 0.07, gain: 0.2 })],
  chip1: [tone({ wave: 'sine', from: E5, at: 0, length: 0.09, gain: 0.2 })],
  chip2: [tone({ wave: 'sine', from: G5, at: 0, length: 0.09, gain: 0.2 })],
  chip3: [tone({ wave: 'sine', from: B5, at: 0, length: 0.09, gain: 0.2 })],
  notMe: [tone({ wave: 'sine', from: 440, to: 400, at: 0, length: 0.06, gain: 0.12 })],
  did: [
    tone({ wave: 'triangle', from: C5, at: 0, length: 0.07, gain: 0.18 }),
    tone({ wave: 'triangle', from: E5, at: 0.07, length: 0.07, gain: 0.18 }),
  ],
  lots: [
    tone({ wave: 'sine', from: 880, to: 520, at: 0, length: 0.06, gain: 0.18 }),
    tone({ wave: 'sine', from: 880, to: 520, at: 0.05, length: 0.07, gain: 0.18 }),
  ],
  flip: [noise({ at: 0, length: 0.22, gain: 0.15, band: { from: 600, to: 2400, q: 1.5 } })],
  lineLands: [
    tone({ wave: 'sine', from: C6, at: 0, length: 0.18, gain: 0.18 }),
    tone({ wave: 'sine', from: E6, at: 0.09, length: 0.18, gain: 0.18 }),
  ],
  notQuite: [
    tone({ wave: 'sine', from: 220, at: 0, length: 0.22, gain: 0.12, attack: 0.02 }),
    tone({ wave: 'sine', from: 330, at: 0, length: 0.22, gain: 0.12, attack: 0.02 }),
  ],
  sectionDone: [C5, D5, E5, G5].map((f, i) => tone({ wave: 'triangle', from: f, at: i * 0.09, length: 0.18, gain: 0.18 })),
  cvReady: [
    tone({ wave: 'sine', from: C5, at: 0, length: 0.14, gain: 0.2 }),
    tone({ wave: 'sine', from: E5, at: 0.12, length: 0.14, gain: 0.2 }),
    tone({ wave: 'sine', from: G5, at: 0.24, length: 0.14, gain: 0.2 }),
    tone({ wave: 'sine', from: C6, at: 0.36, length: 0.64, gain: 0.2, vibrato: { rate: 5.5, depth: 6 } }),
  ],
  undo: [tone({ wave: 'triangle', from: 740, to: 660, at: 0, length: 0.07, gain: 0.2 })],
  streak: [0, 0.06, 0.12].map((at) => tone({ wave: 'sine', from: G6, at, length: 0.06, gain: 0.1 })),
};

/** How long a cue lasts, in seconds (tests check this against the table). */
export function cueLength(cue: Cue): number {
  return Math.max(...RECIPES[cue].map((v) => v.at + v.length));
}
