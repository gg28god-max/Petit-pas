import { describe, expect, it } from 'vitest';
import { canDo, kits } from '@/content/generated/kits';
import { skillGroups, skills, worldGroups } from '@/content/generated/skills';
import { GROUP_ICONS } from '@/components/icons/group-icons';
import { toCvView, toPlainText } from '@/lib/cv/view';
import { blankExperience } from '@/lib/journey/actions';
import { timeline } from '@/lib/journey/engine';
import { picksElsewhere, picksHere, toolGroups, topicsAnswered } from '@/lib/kits';
import { pendingSuggestions, skillOf } from '@/lib/skills/infer';
import { cleanOwn, nextOwnId, searchSkills } from '@/lib/skills/search';
import { CvState, defaultState, type Experience } from '@/store/schema';
import { savedPart } from '@/store/store';

// Tools and topics (PRD R-76, R-77): only what goes with the role, and a way to add the rest.

const job = (id: string, roleId?: string, more: Partial<Experience> = {}): Experience => ({ ...blankExperience(id), decks: ['digital'], roleId, ...more });
function person(...experiences: Experience[]): CvState {
  const s = defaultState();
  s.experiences = experiences;
  return s;
}
const groupId = (name: string) => skillGroups.find((g) => g.name.en === name)!.id;
const inGroup = (name: string) => skills.filter((s) => s.group === groupId(name)).map((s) => s.id);
const shown = (s: CvState) => toolGroups(s).flatMap((g) => g.skills);
const first = (text: string) => searchSkills(text).ids[0];

describe('one job’s tools stay off another job’s screen (R-77)', () => {
  const cafe = job('a', undefined, { decks: ['shops'] });
  const dev = job('b', 'software-dev');
  const after = (completed: string[], ...toolPicks: string[]) => {
    const s = person(cafe, dev);
    s.toolPicks = toolPicks;
    s.progress.completed = completed;
    return s;
  };

  it('never shows the tills of a café job, picked in stage 3, as added for a developer job', () => {
    const s = after(['S3.4', 'stage-3'], 'h.cash-handling', 'h.payment-processing', 'h.python');
    expect(picksElsewhere(s, 1, 'tools')).toEqual(expect.arrayContaining(['h.cash-handling', 'h.payment-processing']));
    expect(picksHere(s, 1, 'tools')).toEqual(['h.python']);
  });

  it('keeps showing a tool found with the search box of this screen', () => {
    expect(picksHere(after(['S2.4b#b'], 'h.cash-handling'), 1, 'tools')).toEqual(['h.cash-handling']);
  });
});

describe('tools and topics fit the role', () => {
  const unrelated = ['Money and tills', 'Food', 'Caring and community', 'Stock and upkeep', 'Events and speaking'].flatMap(inGroup);

  it('never offers tills, food or stock to a tech role, wherever they worked', () => {
    expect(unrelated).toContain('h.cash-handling');
    for (const kit of kits)
      for (const roleId of kit.roles)
        for (const deck of ['office', 'digital', 'shops', 'universal'] as const) {
          const ids = shown(person(job('a', roleId, { decks: [deck] })));
          expect(ids.filter((id) => unrelated.includes(id)), `${roleId} in ${deck}`).toEqual([]);
          expect(ids).toEqual(kit.tools.flatMap((g) => g.skills));
        }
  });

  it('has thorough lists, in groups small enough to read, with nothing listed twice', () => {
    for (const kit of kits) {
      const tools = kit.tools.flatMap((g) => g.skills);
      const topics = kit.topics.flatMap((g) => g.skills);
      expect(tools.length, kit.id).toBeGreaterThanOrEqual(35);
      expect(topics.length, kit.id).toBeGreaterThanOrEqual(18);
      expect(new Set(tools).size).toBe(tools.length);
      expect(new Set(topics).size).toBe(topics.length);
      expect(tools.every((id) => id.startsWith('h.'))).toBe(true);
      expect(topics.every((id) => id.startsWith('k.'))).toBe(true);
      expect(kit.knowledge.map((k) => k.skill)).toEqual(topics);
      for (const g of [...kit.tools, ...kit.topics]) expect(g.skills.length, `${kit.id} ${g.name.en}`).toBeLessThanOrEqual(20);
      expect(new Set(kit.tools.map((g) => g.name.en)).size).toBe(kit.tools.length);
    }
    const used = new Set([...kits.flatMap((k) => [...k.tools, ...k.topics].flatMap((g) => g.skills)), ...canDo.map((c) => c.skill)]);
    for (const s of skills) if (!s.id.startsWith('s.') && !s.group) expect(used.has(s.id), s.id).toBe(true);
  });

  it('gives every group an icon, never the same one twice on a screen', () => {
    const worlds = Object.values(worldGroups).map((ids) => ids.map((id) => skillGroups.find((g) => g.id === id)!));
    const screens = [...kits.flatMap((k) => [k.tools, k.topics, ...(k.canDoGroups ? [k.canDoGroups] : [])]), ...worlds];
    for (const groups of screens) {
      const icons = groups.map((g) => GROUP_ICONS[g.name.en]);
      for (const g of groups) expect(GROUP_ICONS[g.name.en], g.name.en).toBeDefined();
      expect(new Set(icons).size, groups.map((g) => g.name.en).join(', ')).toBe(icons.length);
    }
    const names = new Set([...screens.flat(), ...skillGroups].map((g) => g.name.en));
    expect(Object.keys(GROUP_ICONS).filter((n) => !names.has(n))).toEqual([]);
  });

  it('without a kit, shows the groups of the place first asked about, and never the tech lists', () => {
    const names = (s: CvState) => toolGroups(s).map((g) => g.name.en);
    expect(names(person(job('a', 'barista', { decks: ['shops'] })))[0]).toBe('Money and tills');
    expect(names(person(job('a', undefined, { decks: ['office'] })))).toEqual(['Office and documents', 'Data and projects', 'Events and speaking']);
    expect(names(person()).length).toBeGreaterThan(0);
    // Two very different jobs: both lists, nothing twice.
    const both = person(job('a', 'software-dev'), job('b', 'barista', { decks: ['shops'] }));
    expect(shown(both)).toEqual(expect.arrayContaining(['h.typescript', 'h.cash-handling']));
    expect(new Set(shown(both)).size).toBe(shown(both).length);
    // Two tech jobs share one "AI assistants" group.
    const twoKits = names(person(job('a', 'software-dev'), job('b', 'qa-tester')));
    expect(twoKits.filter((n) => n === 'AI assistants')).toHaveLength(1);
  });
});

describe('the search box', () => {
  it.each([
    ['C', 'h.c'], ['c++', 'h.cpp'], ['C#', 'h.csharp'], ['c sharp', 'h.csharp'], ['r', 'h.r'], ['.net', 'h.dotnet'], ['asp.net', 'h.dotnet'],
    ['js', 'h.javascript'], ['ts', 'h.typescript'], ['NodeJS', 'h.nodejs'], ['node.js', 'h.nodejs'], ['Go', 'h.go'], ['golang', 'h.go'],
    ['k8s', 'h.kubernetes'], ['postgres', 'h.postgresql'], ['VSCode', 'h.vs-code'], ['azure ad', 'h.entra-id'], ['Looker Studio', 'h.data-studio'],
    ['  git  ', 'h.version-control'], ['salesforce', 'h.salesforce'], ['CRM', 'h.crm'], ['zoho', 'h.zoho-crm'], ['devis', 'h.quotes'], ['javascirpt', 'h.javascript'], ['pyhton', 'h.python'], ['kubernets', 'h.kubernetes'], ['caisse enregistreuse', 'h.pos'], ['accessibilité', 'k.accessibility'],
  ])('%s', (text, id) => expect(first(text)).toBe(id));

  it('knows when we already have the tool, and stays quiet on nonsense', () => {
    expect(searchSkills('Figma').exact).toBe(true);
    expect(searchSkills('Figm').exact).toBe(false);
    for (const text of ['', '   ', '!!!', 'zzzzzz']) expect(searchSkills(text)).toEqual({ ids: [], exact: false });
    // A French name never sneaks into an English search, but a French word still works when nothing else fits.
    expect(searchSkills('doc').ids).toEqual(expect.arrayContaining(['h.docker', 'h.documentation']));
    expect(searchSkills('doc').ids).not.toContain('h.filing');
    expect(searchSkills('doc', { lang: 'fr' }).ids).toContain('h.filing');
    expect(searchSkills('typographie').ids).toEqual(['k.typography']);
    expect(searchSkills('listen').ids).not.toContain('s.active-listening');
    // The same nickname for two tools: the one for the person's role comes first.
    expect(searchSkills('copilot', { near: ['h.ms-copilot'] }).ids[0]).toBe('h.ms-copilot');
    expect(searchSkills('copilot', { near: ['h.github-copilot'] }).ids[0]).toBe('h.github-copilot');
  });

  it('no two tools have the same name, so nobody has to guess', () => {
    const names = skills.filter((s) => !s.id.startsWith('s.')).map((s) => s.name.en.toLowerCase());
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });
});

describe('a tool we do not have', () => {
  it('is cleaned up, gets an ID that fits, and is found again', () => {
    expect(cleanOwn('  Perl \n  6 ')).toBe('Perl 6');
    expect(cleanOwn('x'.repeat(90))).toHaveLength(40);
    const used: string[] = [];
    for (let i = 0; i < 60; i++) used.push(nextOwnId(used));
    expect(new Set(used).size).toBe(60);
    expect(used.slice(0, 2)).toEqual(['h.own-a', 'h.own-b']);
    expect(used[26]).toBe('h.own-aa');
    expect(searchSkills('perl', { own: [{ id: 'h.own-a', name: 'Perl' }] })).toEqual({ ids: ['h.own-a'], exact: true });
  });

  it('reaches the CV in both languages, is saved, and older CVs still open', () => {
    const s = person(job('a', 'software-dev'));
    s.ownTools = [{ id: 'h.own-a', name: 'Perl' }];
    s.toolPicks = ['h.python', 'h.own-a'];
    s.tools = [{ skillId: 'h.own-a', ladder: 'own' }];
    s.skills = ['h.python', 'h.own-a'].map((skillId, order) => ({ skillId, status: 'added' as const, order }));
    expect(toPlainText(toCvView(s, 'en', 'CA'))).toContain('Tools and practical skills: Python, Perl');
    expect(toPlainText(toCvView(s, 'fr', 'CA')).replace(/\u00A0/g, ' ')).toContain('Outils et compétences pratiques : Python, Perl');
    expect(CvState.parse(JSON.parse(JSON.stringify(savedPart(s)))).ownTools).toEqual(s.ownTools);
    const old: Record<string, unknown> = { ...savedPart(s) };
    delete old.ownTools;
    expect(CvState.parse(old).ownTools).toEqual([]);
    // Its name is gone, for example from a cut-off save: left out, never shown as an ID.
    expect(toPlainText(toCvView({ ...s, ownTools: [] }, 'en', 'CA'))).not.toContain('own-a');
    expect(skillOf({ ownTools: [] }, 'h.own-a')).toBeUndefined();
    expect(pendingSuggestions({ ...s, ownTools: [], skills: [] })).toEqual([]);
  });
});

describe('topics have their own screen', () => {
  it('stage 3 does not ask again, also when topics were picked on the old tools screen', () => {
    const s = person(job('a', 'support', { cards: [{ cardId: 'IT1', sort: 'did', picks: {}, order: 0, hidden: false }] }));
    const has = () => timeline(s).some((e) => e.def.id === 'S3.5b');
    s.progress.completed = ['S2.4b#a'];
    expect(topicsAnswered(s)).toBe(false);
    expect(has()).toBe(true);
    s.knowledge = ['k.os'];
    expect(has()).toBe(false);
    s.knowledge = [];
    s.progress.completed = ['S2.4b#a', 'S2.4e#a']; // answered with "None of these"
    expect(has()).toBe(false);
  });
});
