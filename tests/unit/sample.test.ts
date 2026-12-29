import { describe, expect, it } from 'vitest';
import { current } from '@/lib/journey/engine';
import { STEPS } from '@/lib/journey/steps';
import { sampleAt } from '@/lib/lab/sample';

describe('review links (/see)', () => {
  it('open the sample CV on the step asked for', () => {
    for (const id of ['S1.4', 'S2.1', 'S2.5', 'S3.4', 'S3.6', 'S4.2', 'S6.1', 'S7.2']) expect(current(sampleAt(id)!).def.id).toBe(id);
    for (const id of ['S2.4b', 'S2.4e', 'S2.4c', 'S2.4d']) expect(current(sampleAt(id, 'support')!).def.id).toBe(id);
  });

  it('say no to a step that does not exist', () => {
    expect(sampleAt('S9.9')).toBeNull();
    expect(STEPS.length).toBeGreaterThan(0);
  });
});
