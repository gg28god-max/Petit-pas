import { describe, expect, it } from 'vitest';
import { kits } from '@/content/generated/kits';
import { blankExperience, finish, skip } from '@/lib/journey/actions';
import { timeline } from '@/lib/journey/engine';
import { BEST_MAX, bestOf, chosenBest, saveBest, suggestBest } from '@/lib/skills/best';
import { chosenSkills, pendingSuggestions, pickedWithoutExample } from '@/lib/skills/infer';
import { CvState, defaultState } from '@/store/schema';
import { savedPart } from '@/store/store';

// "Pick your best" (PRD R-78): no limit on the picking, then the few that go on the CV.

const dev = kits.find((k) => k.id === 'dev')!;
const TOOLS = dev.tools.flatMap((g) => g.skills).slice(0, 20);
const TOPICS = dev.topics.flatMap((g) => g.skills).slice(0, 9);
const person = (...roles: string[]): CvState => ({
  ...defaultState(),
  experiences: roles.map((roleId, i) => ({ ...blankExperience(`job${i}`), decks: ['office'], roleId })),
});
const ids = (s: CvState) => timeline(s).map((e) => e.def.id);

describe('pick your best (R-78)', () => {
  it('is asked right after the picking, only when there is something to choose', () => {
    const s = person('software-dev');
    s.toolPicks = TOOLS.slice(0, 6);
    s.knowledge = TOPICS.slice(0, 3);
    expect(ids(s)).not.toContain('S2.4f');
    expect(ids(s)).not.toContain('S2.4g');
    expect(bestOf(s, 'tools')).toEqual(s.toolPicks);
    s.toolPicks = TOOLS;
    s.knowledge = TOPICS;
    const all = ids(s);
    expect(all.slice(all.indexOf('S2.4b'), all.indexOf('S2.4d') + 1)).toEqual(['S2.4b', 'S2.4e', 'S2.4f', 'S2.4g', 'S2.4c', 'S2.4d']);
  });

  it('comes back in stage 3 if skipped, before the tools are rated, and never twice', () => {
    const s = person('software-dev');
    s.toolPicks = TOOLS;
    s.progress.cursor = { stepId: 'S2.4f', itemId: 'job0' };
    const skipped = structuredClone(s);
    skipped.progress.completed = ['S2.4b#job0'];
    skip(skipped);
    const later = ids(skipped);
    expect(later.indexOf('S3.4b')).toBeGreaterThan(-1);
    expect(later.indexOf('S3.4b')).toBeLessThan(later.indexOf('S3.5'));
    saveBest(s, 'tools', TOOLS.slice(0, 4));
    finish(s);
    expect(ids(s)).not.toContain('S3.4b');
    // Skipped both times: still only a few tools to rate, not all 20.
    expect(bestOf(skipped, 'tools')).toHaveLength(BEST_MAX.tools);
  });

  it('works for a role without a kit too', () => {
    const s = person('barista');
    s.toolPicks = TOOLS;
    expect(ids(s)).not.toContain('S2.4f');
    expect(ids(s)).toContain('S3.4b');
  });

  it('suggests a mix from different groups, and keeps what was already chosen', () => {
    // A role without job-ad numbers.
    const qa = kits.find((k) => k.id === 'qa')!;
    expect(qa.inAds).toEqual({});
    const s = person('qa-tester');
    s.toolPicks = [...qa.tools.flatMap((g) => g.skills), 'h.own-a'];
    s.ownTools = [{ id: 'h.own-a', name: 'Perl' }];
    const mix = suggestBest(s, 'tools');
    expect(mix).toEqual(qa.tools.slice(0, 6).map((g) => g.skills[0]));
    const last = s.toolPicks[5]!;
    const kept = suggestBest(s, 'tools', [last]);
    expect(kept[0]).toBe(last);
    expect(new Set(kept).size).toBe(6);
    // All from one group, or only typed tools: still fills the places.
    s.toolPicks = 'abcdefgh'.split('').map((x) => `h.own-${x}`);
    s.ownTools = s.toolPicks.map((id) => ({ id, name: id }));
    expect(suggestBest(s, 'tools')).toEqual(s.toolPicks.slice(0, 6));
  });

  it('suggests what job ads often ask for first (R-101)', () => {
    const s = person('ux-designer');
    const ux = kits.find((k) => k.id === 'ux')!;
    s.toolPicks = ux.tools.flatMap((g) => g.skills);
    const ads = ux.inAds['ux-designer']!;
    expect(ads).toHaveLength(6);
    expect(suggestBest(s, 'tools')).toEqual(ads);
    // Only what the person picked: never a tool they did not say they used.
    s.toolPicks = s.toolPicks.filter((id) => id !== 'h.figma' && id !== 'h.javascript');
    const mix = suggestBest(s, 'tools');
    expect(mix.slice(0, 4)).toEqual(['h.html-css', 'h.adobe-xd', 'h.photoshop', 'h.illustrator']);
    expect(mix).toHaveLength(6);
    expect(mix).not.toContain('h.figma');
    expect(suggestBest(s, 'tools', ['h.miro'])[0]).toBe('h.miro');
  });

  it('has one job-ads list for each role, not for each kit (R-101)', () => {
    const suggested = (role: string) => {
      const s = person(role);
      s.toolPicks = dev.tools.flatMap((g) => g.skills);
      return suggestBest(s, 'tools');
    };
    expect(suggested('software-dev')).toEqual(['h.python', 'h.aws', 'h.java', 'h.sql', 'h.azure', 'h.javascript']);
    expect(suggested('webdev')).toEqual(['h.javascript', 'h.react', 'h.html-css', 'h.aws', 'h.java', 'h.typescript']);
  });

  it('puts only the best ones on the CV, and never deletes a pick', () => {
    const s = person('software-dev');
    s.toolPicks = TOOLS;
    s.knowledge = TOPICS;
    s.countOn = ['s.teamwork'];
    saveBest(s, 'tools', TOOLS.slice(0, 6));
    saveBest(s, 'topics', TOPICS.slice(0, 3));
    expect(chosenSkills(s)).toEqual([...TOOLS.slice(0, 6), ...TOPICS.slice(0, 3)]);
    expect(s.toolPicks).toEqual(TOOLS);
    // The other topics don't come back one by one on the skill list.
    expect([...pendingSuggestions(s), ...pickedWithoutExample(s)].filter((id) => id.startsWith('k.'))).toEqual([]);
    // A swap: the old one comes off, with its rating. The rest does not move.
    s.tools = [{ skillId: TOOLS[0]!, ladder: 'own' }];
    saveBest(s, 'tools', [...TOOLS.slice(1, 6), TOOLS[9]!]);
    expect(chosenSkills(s)).not.toContain(TOOLS[0]);
    expect(chosenSkills(s)).toContain(TOOLS[9]);
    expect(s.tools).toEqual([]);
    expect(chosenBest(s, 'topics')).toEqual(TOPICS.slice(0, 3));
  });

  it('keeps later decisions when the screen is opened again without a change', () => {
    const s = person('software-dev');
    s.toolPicks = TOOLS;
    saveBest(s, 'tools', TOOLS.slice(0, 6));
    s.skills.find((x) => x.skillId === TOOLS[0])!.status = 'notNow';
    saveBest(s, 'tools', chosenBest(s, 'tools'));
    expect(chosenSkills(s)).not.toContain(TOOLS[0]);
  });

  it('leaves a skill that came from a card alone', () => {
    const s = person('software-dev');
    s.toolPicks = TOOLS;
    s.best = [TOOLS[1]!];
    s.skills = [{ skillId: TOOLS[0]!, status: 'added', order: 0 }];
    saveBest(s, 'tools', [TOOLS[2]!]);
    expect(chosenSkills(s)).toContain(TOOLS[0]);
  });

  it('a second job asks again only when it has picks, with the first choice kept', () => {
    const s = person('software-dev', 'ux-designer');
    s.toolPicks = TOOLS;
    s.best = TOOLS.slice(0, 6);
    const ux = kits.find((k) => k.id === 'ux')!.tools[0]!.skills.filter((id) => !TOOLS.includes(id));
    s.toolPicks = TOOLS.filter((id) => !kits.find((k) => k.id === 'ux')!.tools.some((g) => g.skills.includes(id)));
    expect(timeline(s).filter((e) => e.def.id === 'S2.4f').map((e) => e.itemId)).toEqual(['job0']);
    s.toolPicks = [...s.toolPicks, ux[0]!];
    expect(timeline(s).filter((e) => e.def.id === 'S2.4f').map((e) => e.itemId)).toEqual(['job0', 'job1']);
    expect(chosenBest(s, 'tools')).toEqual(s.best.filter((id) => s.toolPicks.includes(id)));
  });

  it('leaves out a saved tool the app no longer has', () => {
    const s = person('software-dev');
    s.toolPicks = ['h.gone', ...TOOLS.slice(0, 7)];
    s.best = ['h.gone', TOOLS[0]!];
    expect(suggestBest(s, 'tools')).not.toContain('h.gone');
    expect(chosenBest(s, 'tools')).toEqual([TOOLS[0]]);
    expect(bestOf(s, 'tools')).toEqual([TOOLS[0]]);
    s.toolPicks = ['h.gone', TOOLS[0]!];
    expect(bestOf(s, 'tools')).toEqual([TOOLS[0]]);
  });

  it('opens a CV saved before this screen, with what it already had', () => {
    const s = person('software-dev');
    s.toolPicks = TOOLS.slice(0, 12);
    s.tools = s.toolPicks.map((skillId) => ({ skillId, ladder: 'own' as const }));
    const old: Record<string, unknown> = { ...s };
    delete old.best;
    const loaded = CvState.parse(old);
    expect(loaded.best).toEqual([]);
    expect(bestOf(loaded, 'tools')).toEqual(s.toolPicks);
    expect(chosenBest(loaded, 'tools')).toHaveLength(6);
    expect(savedPart({ ...s, best: ['h.react'] }).best).toEqual(['h.react']);
  });
});
