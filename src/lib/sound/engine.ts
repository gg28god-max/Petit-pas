import { CELEBRATION_CUES, type Cue, RECIPES, type Voice } from './cues';

export type SoundSettings = { sound: boolean; volume: number; calmMode: boolean };

type Options = {
  createContext?: () => AudioContext;
  now?: () => number;
};

const THROTTLE_MS = 40;
const DEFAULT_ATTACK = 0.005;
const SILENT = 0.0001;

/**
 * Web Audio sound engine (SDD section 15). No audio files.
 * - While sound is off, no AudioContext exists at all.
 * - The context is made on the first sound after the user turns sound on (a click, so browsers allow it).
 * - The same cue never plays twice within 40 ms. Calm mode mutes celebration cues.
 */
export function createSoundEngine({ createContext, now = () => performance.now() }: Options = {}) {
  let settings: SoundSettings = { sound: false, volume: 0.6, calmMode: false };
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let noiseBuffer: AudioBuffer | null = null;
  const lastPlayed = new Map<Cue, number>();

  const make = createContext ?? (() => new AudioContext());

  function ensureContext(): AudioContext {
    if (ctx) return ctx;
    ctx = make();
    master = ctx.createGain();
    master.gain.value = settings.volume * 0.5;
    const compressor = ctx.createDynamicsCompressor();
    master.connect(compressor);
    compressor.connect(ctx.destination);
    return ctx;
  }

  function getNoise(audio: AudioContext): AudioBuffer {
    if (noiseBuffer) return noiseBuffer;
    const buffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffer = buffer;
    return buffer;
  }

  function envelope(audio: AudioContext, start: number, voice: Voice): GainNode {
    const gain = audio.createGain();
    const attack = voice.kind === 'tone' ? (voice.attack ?? DEFAULT_ATTACK) : DEFAULT_ATTACK;
    gain.gain.setValueAtTime(SILENT, start);
    gain.gain.linearRampToValueAtTime(voice.gain, start + attack);
    gain.gain.exponentialRampToValueAtTime(SILENT, start + voice.length);
    gain.connect(master!);
    return gain;
  }

  function playVoice(audio: AudioContext, base: number, voice: Voice) {
    const start = base + voice.at;
    const stop = start + voice.length + 0.02;
    const out = envelope(audio, start, voice);

    if (voice.kind === 'tone') {
      const osc = audio.createOscillator();
      osc.type = voice.wave;
      osc.frequency.setValueAtTime(voice.from, start);
      if (voice.to) osc.frequency.exponentialRampToValueAtTime(voice.to, start + voice.length);
      if (voice.vibrato) {
        const lfo = audio.createOscillator();
        const depth = audio.createGain();
        lfo.frequency.value = voice.vibrato.rate;
        depth.gain.value = voice.vibrato.depth;
        lfo.connect(depth);
        depth.connect(osc.frequency);
        lfo.start(start);
        lfo.stop(stop);
      }
      osc.connect(out);
      osc.start(start);
      osc.stop(stop);
      return;
    }

    const source = audio.createBufferSource();
    source.buffer = getNoise(audio);
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = voice.band.q;
    filter.frequency.setValueAtTime(voice.band.from, start);
    if (voice.band.to) filter.frequency.exponentialRampToValueAtTime(voice.band.to, start + voice.length);
    source.connect(filter);
    filter.connect(out);
    source.start(start);
    source.stop(stop);
  }

  return {
    configure(next: SoundSettings) {
      settings = next;
      if (master && ctx) master.gain.setTargetAtTime(next.volume * 0.5, ctx.currentTime, 0.01);
    },

    /** Plays a cue if sound is on. Returns true when it was played (tests use this). */
    play(cue: Cue): boolean {
      if (!settings.sound || settings.volume <= 0) return false;
      if (settings.calmMode && CELEBRATION_CUES.has(cue)) return false;
      const t = now();
      const last = lastPlayed.get(cue);
      if (last !== undefined && t - last < THROTTLE_MS) return false;
      lastPlayed.set(cue, t);

      const audio = ensureContext();
      if (audio.state === 'suspended') void audio.resume();
      const base = audio.currentTime + 0.005;
      for (const voice of RECIPES[cue]) playVoice(audio, base, voice);
      return true;
    },

    hasContext: () => ctx !== null,
  };
}

export type SoundEngine = ReturnType<typeof createSoundEngine>;

/** The app's single engine. Safe to import on the server: nothing runs until play() in the browser. */
export const sound = createSoundEngine();
