import { describe, expect, it } from 'vitest';
import { timeline } from '@/lib/journey/engine';
import { asksNothing } from '@/lib/journey/steps';
import { sectionProgress } from '@/lib/journey/section';
import { CvState, defaultState, Experience } from '@/store/schema';
import walkthrough from '../fixtures/walkthrough.json';

const full = () => CvState.parse(structuredClone(walkthrough));
const at = (s: CvState, stepId: string, itemId?: string): CvState => ({ ...s, progress: { ...s.progress, cursor: itemId ? { stepId, itemId } : { stepId } } });
const job = (change: Partial<Experience> = {}) => {
  const s = defaultState('en');
  s.experiences = [Experience.parse({ ...full().experiences[0], id: 'a', kind: 'paid', cards: [], sortDone: false, nameLater: undefined, ...change })];
  return s;
};

describe('what is left, and what comes next (R-80)', () => {
  it('counts down one section and names the next one', () => {
    const s = defaultState('en');
    expect(['S1.1', 'S1.2', 'S1.3', 'S1.4'].map((id) => sectionProgress(at(s, id)).left)).toEqual([4, 3, 2, 1]);
    expect(sectionProgress(at(s, 'S1.4')).next).toEqual({ stage: 2 });
    expect(sectionProgress(at(s, 'S5.3')).next).toEqual({ stage: 6 });
    expect(sectionProgress(at(s, 'S7.2'))).toEqual({ left: 1, part: 1, done: 2, total: 2 });
    // One piece of the bar for each small step (R-88): the empty ones are the steps left.
    expect(['S1.1', 'S1.2', 'S1.3', 'S1.4'].map((id) => sectionProgress(at(s, id)).done)).toEqual([0, 1, 2, 3]);
    expect(sectionProgress(at(s, 'S1.1')).total).toBe(4);
  });

  it('splits Work Experience in short chunks', () => {
    const s = job({ roleId: 'software-dev', decks: ['digital'] });
    expect(sectionProgress(at(s, 'S2.4', 'a'))).toMatchObject({ left: 1, next: { chunk: 'skills' } });
    expect(sectionProgress(at(s, 'S2.4b', 'a'))).toMatchObject({ part: 0, next: { chunk: 'did' } });
    expect(sectionProgress(at(s, 'S2.8', 'a'))).toMatchObject({ left: 1, next: { stage: 3 } });
  });

  it('promises nothing before the role is known, and never names the part already lit', () => {
    expect(sectionProgress(at(defaultState('en'), 'S2.1', 'new')).next).toBeUndefined();
    expect(sectionProgress(at(job({ roleId: undefined }), 'S2.3', 'a')).next).toBeUndefined();
    // "What are you good at" (the flip step) lights Skills, and Skills is the next stage.
    expect(sectionProgress(at(job(), 'S2.7', 'a')).next).toBeUndefined();
  });

  it('counts the school questions before a level is picked', () => {
    const s = defaultState('en');
    expect(sectionProgress(at(s, 'S4.1', 'new')).left).toBe(4);
    s.education = [{ ...full().education[0]!, id: 'e' }];
    expect(sectionProgress(at(s, 'S4.2', 'e')).left).toBe(3);
  });

  it('names where the person goes back to after an earlier part', () => {
    const s = at(full(), 'S1.4');
    s.progress.returnTo = { stepId: 'S5.1' };
    expect(sectionProgress(s).next).toEqual({ stage: 5 });
  });

  it('counts from the first question while a section is being introduced (R-83)', () => {
    const s = defaultState('en');
    expect(sectionProgress(at(s, 'S2.0a'))).toEqual(sectionProgress(at(s, 'S2.1', 'new')));
    expect(sectionProgress(at(s, 'S2.0'))).toEqual(sectionProgress(at(s, 'S2.1', 'new')));
    expect(sectionProgress(at(s, 'S3.0'))).toEqual(sectionProgress(at(s, 'S3.1')));
  });

  it('introduces Work Experience once, and Skills until it is done (R-83)', () => {
    const ids = (s: CvState) => timeline(s).map((e) => e.def.id);
    expect(ids(defaultState('en'))).toEqual(expect.arrayContaining(['S2.0a', 'S2.0', 'S3.0']));
    expect(ids(job())).not.toContain('S2.0');
    expect(ids(job())).not.toContain('S2.0a');
    const done = job();
    done.progress.completed = ['stage-3'];
    expect(ids(done)).not.toContain('S3.0');
  });

  it('stays small, and goes down by one at every step', () => {
    const dev = job({ roleId: 'software-dev', decks: ['digital'] });
    dev.education = full().education;
    for (const s of [full(), dev]) {
      const steps = timeline(s).filter((e) => !asksNothing(e.def)).map((e) => sectionProgress(at(s, e.def.id, e.itemId)));
      steps.forEach((p, i) => {
        expect(p.left).toBeLessThanOrEqual(7);
        expect(p.part).toBeLessThanOrEqual(1);
        const before = steps[i - 1];
        if (before && before.left > 1 && p.part > 0) expect(p.left).toBeLessThanOrEqual(before.left);
        if (p.part === 0 && before) expect(before.left).toBe(1);
      });
    }
  });

  it('moves the bar inside a step that asks one thing several times', () => {
    const s = at(full(), 'S5.2');
    expect(sectionProgress(s, 0.5).part).toBeGreaterThan(sectionProgress(s).part);
    expect(sectionProgress(s, 0.5).left).toBe(sectionProgress(s).left);
  });
});
