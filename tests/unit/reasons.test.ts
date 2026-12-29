import { describe, expect, it } from 'vitest';
import { kits } from '@/content/generated/kits';
import { blankExperience } from '@/lib/journey/actions';
import { decide, toggleSkill } from '@/lib/skills/decide';
import { foundSkills } from '@/lib/skills/infer';
import { skillReasons } from '@/lib/skills/reasons';
import { type CvState, defaultState } from '@/store/schema';

// The skills you showed (PRD R-102): a reason under each, taken from the person's own answers.

function worked(...roles: string[]): CvState {
  const s = defaultState();
  s.experiences = roles.map((roleId, i) => ({
    ...blankExperience(`job${i}`),
    decks: ['digital' as const],
    roleId,
    cards: kits.find((k) => k.roles.includes(roleId))!.cards.map((cardId, order) => ({ cardId, sort: 'lots' as const, picks: {}, order, hidden: false })),
  }));
  return s;
}

describe('the skills you showed (R-102)', () => {
  it('every skill found has a reason, for every kit and language', () => {
    for (const kit of kits)
      for (const lang of ['en', 'fr'] as const) {
        const s = worked(kit.roles[0]!);
        const ids = foundSkills(s, 'job0');
        expect(ids.length, kit.id).toBeGreaterThan(1);
        const reasons = skillReasons(s, ids, lang, 'job0');
        for (const id of ids) expect(reasons[id], `${kit.id} ${id}`).toBeTruthy();
        expect(new Set(Object.values(reasons)).size, kit.id).toBeGreaterThan(1);
      }
  });

  it('uses their answer: never a card they said no to, and the details they gave', () => {
    const s = worked('software-dev');
    s.experiences[0]!.cards = [
      { cardId: 'DV1', sort: 'not', picks: {}, order: 0, hidden: false },
      { cardId: 'DV3', sort: 'lots', picks: {}, order: 1, hidden: false },
    ];
    expect(skillReasons(s, ['h.software-dev'], 'en')).toEqual({ 'h.software-dev': 'Updated and improved existing code' });
    expect(skillReasons(s, ['h.barista'], 'en')).toEqual({ 'h.barista': undefined });
  });

  it('stays the same after Back, and does not offer an added skill again for the next job', () => {
    const s = worked('software-dev', 'webdev');
    const first = foundSkills(s, 'job0');
    toggleSkill(s, first[0]!);
    expect(foundSkills(s, 'job0')).toEqual(first);
    expect(foundSkills(s, 'job1')).not.toContain(first[0]);
    // Taken off is not a no: it can be offered again.
    toggleSkill(s, first[0]!);
    expect(s.skills).toEqual([]);
    expect(foundSkills(s, 'job1')).toContain(first[0]);
    decide(s, first[0]!, 'notNow'); // from an older CV
    expect(foundSkills(s, 'job0')).not.toContain(first[0]);
  });

  it('a skill added after another was taken off still goes last', () => {
    const s = defaultState();
    for (const id of ['s.teamwork', 's.patience', 's.teamwork', 's.empathy']) toggleSkill(s, id);
    expect(s.skills.map((x) => [x.skillId, x.order])).toEqual([['s.patience', 1], ['s.empathy', 2]]);
  });
});
