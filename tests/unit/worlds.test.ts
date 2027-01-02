import { describe, expect, it } from 'vitest';
import { WORLD_ICONS } from '@/components/steps/experience';
import { introFields } from '@/content/generated/lists';
import { introFieldOptions } from '@/lib/cv/intro-fields';
import { introText } from '@/lib/cv/intro';
import { blankExperience } from '@/lib/journey/actions';
import { choose } from '@/lib/journey/kinds';
import { decksOf, pickedWorlds, WORLD_DECKS, worldsToShow, type WorldId } from '@/lib/journey/worlds';
import { defaultState } from '@/store/schema';

const ids = Object.keys(WORLD_DECKS) as WorldId[];
const cv = (worlds: string[], decks = decksOf(worlds as WorldId[])) => {
  const s = defaultState('en');
  s.experiences = [{ ...blankExperience('e1'), kind: 'paid', worlds, decks }];
  s.profile.fields = introFieldOptions(s);
  return s;
};

describe('every kind of place (R-95)', () => {
  it('each place has an icon and its own words in the intro', () => {
    for (const id of ids) {
      expect(WORLD_ICONS[id]).toBeTruthy();
      expect(introFields[id], id).toBeDefined();
      expect(introFieldOptions(cv([id]))).toEqual([id]);
    }
    expect(new Set(ids.map((id) => introText(cv([id]), 'en', 'CA'))).size).toBe(ids.length);
  });

  it('never borrows the words of another place', () => {
    expect(introText(cv(['warehouse']), 'en', 'CA')).toBe('Logistics and production experience in warehouses and factories.');
    expect(introText(cv(['childcare']), 'en', 'CA')).not.toMatch(/older/i);
    expect(introText(cv(['childcare']), 'fr', 'CA')).toBe('Expérience en garde d’enfants à la maison et dans la communauté.');
  });

  it('shows the likely places for the kind of experience, and keeps the picked ones', () => {
    const exp = blankExperience('e1');
    expect(worldsToShow(exp)).toHaveLength(19);
    choose(exp, 'volunteer');
    expect(worldsToShow(exp)).toHaveLength(13);
    choose(exp, 'project');
    expect(worldsToShow(exp)).toHaveLength(6);
    exp.worlds = ['shops'];
    expect(worldsToShow(exp).at(-1)).toBe('shops');
    for (const choice of ['paid', 'volunteer', 'project'] as const) expect(worldsToShow({ choice, kind: choice === 'project' ? 'other' : choice })).toContain('other');
  });

  it('works with a CV saved before', () => {
    expect(pickedWorlds({ worlds: ['school', 'office'] })).toEqual(['office']);
    // Stores and restaurants were one type of work (R-130): the old answer stays, and is only offered to those who have it.
    expect(worldsToShow({ kind: 'paid', worlds: ['shops'] }).at(-1)).toBe('shops');
    expect(worldsToShow({ kind: 'paid' })).not.toContain('shops');
    expect(introFieldOptions(cv(['school'], ['school']))).toEqual(['school']);
    // The intro was chosen when a warehouse still spoke like a shop.
    const s = cv(['warehouse'], ['shops']);
    s.profile.fields = ['shops'];
    expect(introText(s, 'en', 'CA')).toContain('in warehouses and factories');
  });
});
