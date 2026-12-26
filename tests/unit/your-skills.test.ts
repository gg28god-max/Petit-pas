import { describe, expect, it } from 'vitest';
import { cards } from '@/content/generated/decks';
import { canDo, kits } from '@/content/generated/kits';
import { skills } from '@/content/generated/skills';
import { blankExperience, finish, skip } from '@/lib/journey/actions';
import { timeline } from '@/lib/journey/engine';
import { nextRound } from '@/lib/journey/rounds';
import { pendingSuggestions, pickedWithoutExample, signals } from '@/lib/skills/infer';
import { CvState, defaultState, type Experience } from '@/store/schema';
import { savedPart } from '@/store/store';

// "Your skills" (PRD R-77): S2.4b tools, S2.4e topics, S2.4c can do, S2.4d be, before the cards.

const job = (id: string, roleId?: string, more: Partial<Experience> = {}): Experience => ({ ...blankExperience(id), decks: ['digital'], roleId, ...more });
function person(...experiences: Experience[]): CvState {
  const s = defaultState();
  s.experiences = experiences;
  return s;
}
const did = (cardId: string, sort: 'did' | 'not' = 'did') => ({ cardId, sort, picks: {}, order: 0, hidden: false });
const keys = (s: CvState) => timeline(s).map((e) => e.key);
const picks = (s: CvState) => keys(s).filter((k) => /^S2\.4[bcde]/.test(k));

describe('your skills (R-77)', () => {
  it('comes right before the cards for the sixteen roles with a kit, and for nobody else yet', () => {
    const roles = kits.flatMap((k) => k.roles);
    expect(roles).toHaveLength(16);
    for (const role of roles) {
      const all = keys(person(job('a', role)));
      const i = all.indexOf('S2.4#a');
      expect(all.slice(i, i + 6)).toEqual(['S2.4#a', 'S2.4b#a', 'S2.4e#a', 'S2.4c#a', 'S2.4d#a', 'S2.5#a']);
    }
    for (const role of [undefined, 'barista', 'copywriter']) expect(picks(person(job('a', role)))).toEqual([]);
    // Role named after the cards: stage 3 asks for tools and knowledge, as before.
    expect(picks(person(job('a', 'support', { nameLater: true })))).toEqual([]);
  });

  it('never asks the same thing twice', () => {
    expect(picks(person(job('a', 'webdev'), job('b', 'software-dev')))).toEqual(['S2.4b#a', 'S2.4e#a', 'S2.4c#a', 'S2.4d#a']);
    expect(picks(person(job('a', 'webdev'), job('b', 'qa-tester')))).toEqual(['S2.4b#a', 'S2.4e#a', 'S2.4c#a', 'S2.4d#a', 'S2.4b#b', 'S2.4e#b', 'S2.4c#b']);

    const s = person(job('a', 'support', { cards: [did('IT1')] }));
    const stage3 = () => timeline(s).filter((e) => e.def.stage === 3).map((e) => e.def.id);
    expect(stage3()).toEqual(['S3.0', 'S3.4', 'S3.5b', 'S3.5c', 'S3.5d', 'S3.6']);
    s.progress.cursor = { stepId: 'S2.4b', itemId: 'a' };
    const skipped = structuredClone(s);
    skip(skipped);
    expect(skipped.progress.cursor.stepId).toBe('S2.4e');
    expect(timeline(skipped).some((e) => e.def.id === 'S3.4')).toBe(true); // skipped is not answered
    s.toolPicks = ['h.windows'];
    finish(s);
    expect(s.progress.cursor).toEqual({ stepId: 'S2.4e', itemId: 'a' });
    finish(s);
    expect(stage3()).toEqual(['S3.0', 'S3.5', 'S3.5c', 'S3.5d', 'S3.6']);
  });

  it('puts the cards for the picks first, and leaves none out', () => {
    for (const kit of kits) {
      const exp = { decks: ['office' as const], stuck: [], cards: [], rounds: 1, roleId: kit.roles[0]! };
      expect(nextRound(exp)).toEqual(kit.cards);
      const last = kit.cards[4]!;
      expect(nextRound({ ...exp, canDo: [last] })).toEqual([last, ...kit.cards.slice(0, 4)]);
      // A pick from the kit's other cards joins the first round.
      const extra = kit.more[0]!;
      const round = nextRound({ ...exp, canDo: [extra] });
      expect(round).toEqual([extra, ...kit.cards]);
      const second = nextRound({ ...exp, canDo: [extra], rounds: 2, cards: round.map((cardId) => ({ cardId })) });
      expect(second).not.toContain(extra);
      // Picks from another kit change nothing.
      expect(nextRound({ ...exp, canDo: ['XX1'] })).toEqual(kit.cards);
    }
  });

  it('suggests a pick once a card backs it up, and gives the others back at the end (R-24)', () => {
    const s = person(job('a', 'ux-designer'));
    s.canDo = ['UX3', 'UX4'];
    s.countOn = ['s.empathy', 's.creativity'];
    s.knowledge = ['k.interviews', 'k.visual'];
    expect(pendingSuggestions(s)).toEqual([]);
    expect(signals(s).get('h.user-research')).toEqual({ total: 1, actions: 0 });
    expect(pickedWithoutExample(s).sort()).toEqual(['h.graphic-design', 'h.user-research', 'k.interviews', 'k.visual', 's.creativity', 's.empathy']);

    s.experiences[0]!.cards = [did('UX3'), did('UX4', 'not')];
    expect(pendingSuggestions(s).sort()).toEqual(['h.user-research', 'k.interviews', 's.empathy']);
    expect(pickedWithoutExample(s).sort()).toEqual(['h.graphic-design', 'k.visual', 's.creativity']);
    s.skills = [{ skillId: 's.creativity', status: 'notNow', order: 0 }];
    expect(pickedWithoutExample(s)).not.toContain('s.creativity');
  });

  it('has a sentence for every kit card and every people skill, in both languages', () => {
    const byId = new Map(cards.map((c) => [c.id, c]));
    for (const id of kits.flatMap((k) => [...k.cards, ...k.more])) expect(canDo.filter((c) => c.card === id), id).toHaveLength(1);
    for (const c of canDo) {
      expect(byId.get(c.card)!.skills).toContain(c.skill);
      expect(c.text.en).toMatch(/^I can /);
      for (const fr of typeof c.text.fr === 'string' ? [c.text.fr] : Object.values(c.text.fr)) expect(fr).toMatch(/^Je sais /);
    }
    const people = skills.filter((s) => s.id.startsWith('s.'));
    for (const s of people) expect(s.says?.en, s.id).toMatch(/^I /);
    for (const k of kits) expect(new Set(k.strengths).size).toBe(6);
  });

  it('is saved, and a CV saved before it still opens', () => {
    const s = person(job('a', 'support'));
    s.canDo = ['IT1'];
    s.countOn = ['s.patience'];
    expect(savedPart(s)).toMatchObject({ canDo: ['IT1'], countOn: ['s.patience'] });
    const old: Record<string, unknown> = { ...s };
    delete old.canDo;
    delete old.countOn;
    expect(CvState.parse(old)).toMatchObject({ canDo: [], countOn: [] });
  });
});
