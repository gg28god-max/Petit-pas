import { describe, expect, it } from 'vitest';
import { CUES, cueLength, RECIPES } from '@/lib/sound/cues';
import { createSoundEngine } from '@/lib/sound/engine';

// A tiny stand-in for AudioContext that accepts every call.
function fakeContext() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ connect() {}, start() {}, stop() {}, gain: param(), frequency: param(), Q: param(), type: '', buffer: null });
  let made = 0;
  const create = () => {
    made++;
    return {
      currentTime: 0,
      sampleRate: 8000,
      state: 'running',
      destination: {},
      resume: async () => {},
      createGain: node,
      createOscillator: node,
      createBiquadFilter: node,
      createBufferSource: node,
      createDynamicsCompressor: node,
      createBuffer: () => ({ getChannelData: () => new Float32Array(8000) }),
    } as unknown as AudioContext;
  };
  return { create, made: () => made };
}

describe('sound engine', () => {
  it('creates no AudioContext while sound is off (R-50)', () => {
    const fake = fakeContext();
    const engine = createSoundEngine({ createContext: fake.create });
    expect(engine.play('tap')).toBe(false);
    expect(fake.made()).toBe(0);
    expect(engine.hasContext()).toBe(false);
  });

  it('plays once sound is on, with one shared context', () => {
    const fake = fakeContext();
    let t = 0;
    const engine = createSoundEngine({ createContext: fake.create, now: () => t });
    engine.configure({ sound: true, volume: 0.6, calmMode: false });
    for (const cue of CUES) {
      t += 100;
      expect(engine.play(cue), cue).toBe(true);
    }
    expect(fake.made()).toBe(1);
  });

  it('never plays the same cue twice within 40 ms', () => {
    let t = 1000;
    const engine = createSoundEngine({ createContext: fakeContext().create, now: () => t });
    engine.configure({ sound: true, volume: 0.6, calmMode: false });
    expect(engine.play('select')).toBe(true);
    t += 39;
    expect(engine.play('select')).toBe(false);
    expect(engine.play('tap')).toBe(true);
    t += 2;
    expect(engine.play('select')).toBe(true);
  });

  it('mutes celebrations in calm mode, and nothing at volume 0', () => {
    let t = 0;
    const engine = createSoundEngine({ createContext: fakeContext().create, now: () => (t += 100) });
    engine.configure({ sound: true, volume: 0.6, calmMode: true });
    expect(engine.play('streak')).toBe(false);
    expect(engine.play('sectionDone')).toBe(false);
    expect(engine.play('cvReady')).toBe(false);
    expect(engine.play('did')).toBe(true);
    engine.configure({ sound: true, volume: 0, calmMode: false });
    expect(engine.play('did')).toBe(false);
  });

  it('uses only gentle waves, never square or sawtooth', () => {
    for (const cue of CUES) {
      for (const voice of RECIPES[cue]) {
        if (voice.kind === 'tone') expect(['sine', 'triangle']).toContain(voice.wave);
      }
    }
  });

  it('keeps every cue within the lengths in the SDD table', () => {
    expect(cueLength('tap')).toBeCloseTo(0.018, 3);
    expect(cueLength('flip')).toBeCloseTo(0.22, 2);
    expect(cueLength('cvReady')).toBeCloseTo(1, 1);
    for (const cue of CUES) expect(cueLength(cue), cue).toBeLessThanOrEqual(1.01);
  });
});
