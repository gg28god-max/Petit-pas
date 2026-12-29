import { describe, expect, it } from 'vitest';
import { catalogRoleById } from '@/content/roles';
import { blankExperience } from '@/lib/journey/actions';
import { timeline } from '@/lib/journey/engine';
import { CHOICE_IDS, CHOICES, choiceOf, choose, placeKnown, rolesForChoice } from '@/lib/journey/kinds';
import { defaultState, Experience } from '@/store/schema';

const picked = (choice: (typeof CHOICE_IDS)[number]) => {
  const exp = blankExperience('e1');
  choose(exp, choice);
  return exp;
};

describe('eight kinds of experience (R-94)', () => {
  it('each choice can be saved, has a CV section, and suggests roles that exist', () => {
    expect(CHOICE_IDS).toHaveLength(8);
    for (const id of CHOICE_IDS) {
      const exp = picked(id);
      expect(Experience.parse(exp)).toMatchObject({ choice: id, kind: CHOICES[id].kind });
      for (const role of (CHOICES[id] as { roles?: string[] }).roles ?? []) expect(catalogRoleById(role), role).toBeDefined();
    }
  });

  it('asks where it happened only when the answer does not say it', () => {
    const asked = CHOICE_IDS.filter((id) => {
      const s = defaultState('en');
      s.experiences = [picked(id)];
      return timeline(s).some((e) => e.def.id === 'S2.2' && e.itemId === 'e1');
    });
    expect(asked).toEqual(['paid', 'internship', 'odd', 'volunteer', 'project']);
  });

  it('a changed answer drops the place it brought, and the same answer keeps the place picked', () => {
    const exp = picked('family');
    expect(exp.decks).toEqual(['caring']);
    choose(exp, 'paid');
    expect(exp.decks).toEqual([]);
    exp.decks = ['shops'];
    exp.worlds = ['warehouse'];
    choose(exp, 'paid');
    choose(exp, 'internship');
    expect([exp.decks, exp.worlds]).toEqual([['shops'], ['warehouse']]);
  });

  it('works with a CV saved before', () => {
    expect(choiceOf({ kind: 'paid' })).toBe('paid');
    expect(choiceOf({ kind: 'volunteer' })).toBe('volunteer');
    expect(choiceOf({ kind: 'other' })).toBeUndefined();
    expect(placeKnown({})).toBe(false);
  });

  it('puts roles from the place picked first', () => {
    const exp = { ...picked('odd'), decks: ['caring' as const] };
    expect(rolesForChoice(exp)?.[0]?.id).toBe('babysitter');
    expect(rolesForChoice(picked('paid'))).toBeUndefined();
  });
});
