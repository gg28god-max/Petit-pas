import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { finish, goBack, skip } from '@/lib/journey/actions';
import { addFromCv, changeFromCv, questionsOf, removeItem, startOver } from '@/lib/journey/change';
import { current } from '@/lib/journey/engine';
import { CvState } from '@/store/schema';

// Changing the CV from the full CV (R-128).
const [barista, volunteer, school] = ['fkhhbcuv', 'ic11qv6d', 'v4v6z1o2'];
const end = { stepId: 'S7.2' };
const walk = (): CvState => {
  const s = CvState.parse(JSON.parse(readFileSync('tests/fixtures/walkthrough.json', 'utf8')));
  s.progress.cursor = { ...end };
  s.progress.completed = ['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'stage-5', 'stage-6'];
  return s;
};
const ids = (s: CvState, section: Parameters<typeof questionsOf>[1]) => questionsOf(s, section).map((q) => q.id);
/** Every question asked until the way back, answering none. */
const asked = (s: CvState) => {
  const out: string[] = [];
  let cv: string | undefined;
  while (cv === undefined && out.length < 30) {
    out.push(current(s).def.id);
    cv = finish(s).cv;
  }
  return { out, cv };
};

describe('one answer', () => {
  it('offers only the questions this person has', () => {
    const s = walk();
    expect(ids(s, { part: 'contact' })).toEqual(['name', 'city', 'phone', 'email']);
    expect(ids(s, { part: 'job', id: volunteer! })).toEqual(['title', 'where', 'tasks', 'details', 'kind']);
    expect(ids(s, { part: 'skills' })).toEqual(['skills', 'tools']);
    s.experiences[0]!.roleId = 'ux-designer';
    expect(ids(s, { part: 'contact' })).toContain('links');
    expect(ids(s, { part: 'skills' })).toContain('topics');
    s.languages = s.languages.slice(0, 1);
    expect(ids(s, { part: 'languages' })).toEqual(['languages']);
  });

  it('comes back to the CV, whichever way it is left', () => {
    for (const leave of [finish, skip, goBack]) {
      const s = walk();
      changeFromCv(s, { stepId: 'S2.4', itemId: volunteer }, 'lines-2');
      expect(leave(s)?.cv).toBe('lines-2');
      expect([s.progress.cursor, s.progress.fix]).toEqual([end, undefined]);
    }
  });
});

describe('a section from zero', () => {
  it('asks a job again from the first question, and only that job', () => {
    const s = walk();
    const other = structuredClone(s.experiences[1]);
    startOver(s, { part: 'job', id: barista! }, 'lines-1');
    expect(s.experiences.map((e) => e.id)).toEqual([barista, volunteer]);
    expect(s.experiences[0]!.cards).toEqual([]);
    expect(s.experiences[1]).toEqual(other);
    s.experiences[0]!.kind = 'paid';
    finish(s);
    expect(current(s)).toMatchObject({ itemId: barista, def: { id: 'S2.2' } });
    // Back stays inside the section.
    expect(goBack(s)?.cv).toBeUndefined();
    expect(current(s).def.id).toBe('S2.1');
    const { out, cv } = asked(s);
    expect(out).toEqual(['S2.1', 'S2.2', 'S2.3', 'S2.4', 'S2.5', 'S2.7']);
    expect(cv).toBe('lines-1');
    expect(s.progress.cursor).toEqual(end);
  });

  it('clears each other section alone', () => {
    const cases = [
      ['contact', ['S1.1', 'S1.2', 'S1.3', 'S1.4']],
      ['languages', ['S5.1']],
      ['certs', ['S5.3']],
      ['profile', ['S6.1', 'S6.2', 'S6.3']],
    ] as const;
    for (const [part, steps] of cases) {
      const s = walk();
      const before = structuredClone(s);
      startOver(s, { part }, `part-${part}`);
      expect(asked(s), part).toEqual({ out: steps, cv: `part-${part}` });
      const key = part === 'certs' ? 'certificates' : part;
      expect(s[key], part).not.toEqual(before[key]);
      expect({ ...s, [key]: 0, progress: 0, noCertificates: 0 }).toEqual({ ...before, [key]: 0, progress: 0, noCertificates: 0 });
    }
  });

  it('asks the tools, topics and strengths of a role again with the skills', () => {
    const s = walk();
    s.experiences[0]!.roleId = 'ux-designer';
    s.progress.completed.push(`S2.4b#${barista}`, `S2.4e#${barista}`);
    startOver(s, { part: 'skills' }, 'part-skills');
    expect([s.skills, s.toolPicks, s.knowledge]).toEqual([[], [], []]);
    expect(s.experiences[0]!.cards.length).toBeGreaterThan(0);
    const { out } = asked(s);
    expect(out.slice(0, 4)).toEqual(['S2.4b', 'S2.4e', 'S2.4c', 'S2.4d']);
    expect(out.at(-1)).toBe('S3.6');
    expect(out).not.toContain('S3.4');
    expect(out).not.toContain('S2.5');
  });
});

describe('one more, one less', () => {
  it('keeps an added job only when something was answered', () => {
    const s = walk();
    addFromCv(s, 'job', 'lines-3');
    expect(current(s).def.id).toBe('S2.1');
    expect(goBack(s)?.cv).toBe('lines-3');
    expect(s.experiences).toHaveLength(2);
    addFromCv(s, 'school', 'school-2');
    s.education[1]!.levelId = 'ca.hs';
    expect(asked(s)).toEqual({ out: ['S4.1', 'S4.2', 'S4.3'], cv: 'school-2' });
    expect(s.education).toHaveLength(2);
  });

  it('deletes a job or a school, and never leads back to it', () => {
    const s = walk();
    s.progress.cursor = { stepId: 'S2.6', itemId: volunteer };
    s.progress.completed.push(`S2.5#${volunteer}`);
    s.profile.example = `${volunteer}:C01`;
    removeItem(s, volunteer!);
    removeItem(s, school!);
    expect([s.experiences.length, s.education.length, s.profile.example]).toEqual([1, 0, undefined]);
    expect(s.progress.completed.some((k) => k.includes(volunteer!))).toBe(false);
    expect(s.progress.cursor.itemId).toBe(barista);
    removeItem(s, barista!);
    expect(current(s).def.id).toBe('S2.1');
    addFromCv(s, 'job', 'lines-1');
    // Already on that question: nothing to come back to.
    expect([s.experiences.length, s.progress.fix]).toEqual([0, undefined]);
  });
});
