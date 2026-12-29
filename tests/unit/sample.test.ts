import { describe, expect, it } from 'vitest';
import { current } from '@/lib/journey/engine';
import { STEPS } from '@/lib/journey/steps';
import { sampleAt } from '@/lib/lab/sample';

describe('review links (/see)', () => {
  it('open the sample CV on the step asked for', () => {
    for (const id of ['S1.4', 'S2.1', 'S2.5', 'S3.4', 'S3.6', 'S4.2', 'S6.1', 'S7.2']) expect(current(sampleAt(id)!).def.id).toBe(id);
    for (const id of ['S2.4b', 'S2.4e', 'S2.4c', 'S2.4d']) expect(current(sampleAt(id, 'support')!).def.id).toBe(id);
    for (const id of ['S2.4b', 'S3.4b', 'S3.5e']) expect(current(sampleAt(id, 'ux-designer')!).def.id).toBe(id);
    expect(sampleAt('S2.4b', 'astronaut')).toBeNull();
  });

  it('open the first questions about a job with nothing picked', () => {
    const job = sampleAt('S2.3')!.experiences[0]!;
    expect([job.roleId, job.customTitle, job.cards.length]).toEqual([undefined, undefined, 0]);
    expect(sampleAt('S2.2')!.experiences[0]!.worlds).toBeUndefined();
    expect(sampleAt('S2.1')!.experiences[0]!.choice).toBeUndefined();
  });

  it('say no to a step that does not exist', () => {
    expect(sampleAt('S9.9')).toBeNull();
    expect(STEPS.length).toBeGreaterThan(0);
  });
});
