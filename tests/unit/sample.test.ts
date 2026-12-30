import { describe, expect, it } from 'vitest';
import { current } from '@/lib/journey/engine';
import { STEPS } from '@/lib/journey/steps';
import { sampleAt } from '@/lib/lab/sample';
import { tooMany } from '@/lib/skills/best';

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
    const { toolPicks, tools, skills, certificates } = sampleAt('S2.3')!;
    expect([toolPicks, tools, skills, certificates], 'nothing of the sample café job is left').toEqual([[], [], [], []]);
    expect(sampleAt('S2.2')!.experiences[0]!.worlds).toBeUndefined();
    expect(sampleAt('S2.1')!.experiences[0]!.choice).toBeUndefined();
  });

  it('say no to a step that does not exist', () => {
    expect(sampleAt('S9.9')).toBeNull();
    expect(STEPS.length).toBeGreaterThan(0);
  });

  it('opens a skill question with the ones before it answered, so a link shows the panel as a person sees it (R-110)', () => {
    const tools = sampleAt('S2.4b', 'ux-designer')!;
    expect([tools.toolPicks.length, tools.knowledge.length, tools.experiences[0]!.cards.length]).toEqual([0, 0, 0]);
    const topics = sampleAt('S2.4e', 'ux-designer')!;
    expect(topics.toolPicks.length).toBeGreaterThan(2);
    expect([topics.knowledge.length, topics.canDo.length, topics.countOn.length]).toEqual([0, 0, 0]);
    const sort = sampleAt('S2.5', 'ux-designer')!;
    expect([sort.knowledge.length, sort.canDo.length, sort.countOn.length]).toEqual([3, 2, 2]);
  });

  it('can open the list after the task cards, with room left on the CV (R-116)', () => {
    const exp = sampleAt('S2.5', 'ux-designer', 1, true)!.experiences[0]!;
    expect([exp.sortDone, exp.cards.filter((c) => c.sort !== 'not').length]).toEqual([true, 3]);
    expect(sampleAt('S2.5', 'ux-designer')!.experiences[0]!.sortDone).toBe(false);
  });

  it('can open a pick list with more picks than the CV has room for', () => {
    for (const job of ['ux-designer', 'support']) {
      expect(tooMany(sampleAt('S2.4b', job, 1, true)!, 'tools'), job).toBe(true);
      expect(tooMany(sampleAt('S2.4e', job, 1, true)!, 'topics'), job).toBe(true);
      expect(tooMany(sampleAt('S2.4b', job)!, 'tools'), job).toBe(false);
    }
  });
});
