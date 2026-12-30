import { describe, expect, it } from 'vitest';
import { cards, worldCards } from '@/content/generated/decks';
import { roleCatalog } from '@/content/roles';
import { skills } from '@/content/generated/skills';
import { toCvView } from '@/lib/cv/view';
import { jobCard, jobEdits, jobPanel, jobTabs, type JobPanel } from '@/lib/cv/job-panel';
import { current } from '@/lib/journey/engine';
import { nextRound } from '@/lib/journey/rounds';
import { decksOf, WORLD_DECKS, type WorldId } from '@/lib/journey/worlds';
import { sampleAt } from '@/lib/lab/sample';
import type { CvState } from '@/store/schema';
import type { Draft } from '@/store/ui-store';

const panel = (step: string, change: (s: CvState) => void = () => {}, draft?: Draft): JobPanel => {
  const s = sampleAt(step)!;
  change(s);
  return jobPanel(s, current(s), 'en', 'CA', draft);
};
const job = (s: CvState) => s.experiences[0]!;

describe('the live panel of a job (R-110)', () => {
  it('lights one spot: where the next answer goes', () => {
    expect(panel('S2.1')).toMatchObject({ tab: null, title: '', spot: 'pick', leads: [] });
    expect(panel('S2.2')).toMatchObject({ tab: { choice: 'paid' }, spot: 'title', thenWhere: true, leads: [] });
    expect(panel('S2.4', (s) => void Object.assign(job(s), { place: '', start: undefined, end: undefined, current: false, cards: [] }))).toMatchObject({ title: 'Barista', spot: 'where', thenWhere: false });
    expect(panel('S2.5', (s) => void (job(s).cards = []))).toMatchObject({ spot: 'task', lines: [], room: 3, leads: [] });
    expect(panel('S2.5', (s) => void (job(s).cards = job(s).cards.slice(0, 2)))).toMatchObject({ spot: 'task', room: 1 });
    expect(panel('S2.5')).toMatchObject({ spot: null }); // 4 tasks: no room left
    const line = panel('S2.6', undefined, { card: 'R02' });
    expect(line.lines.map((l) => l.cardId)).toContain(line.lineHere);
  });

  it('shows a pick before it is saved, and the tasks it leads to', () => {
    const tech = panel('S2.2', undefined, { worlds: ['tech'] });
    expect(tech.tab).toEqual({ worlds: ['tech'] });
    expect(tech.leads).toEqual(['IT1', 'IT2', 'D05']);
    expect(panel('S2.2', undefined, { worlds: ['digital'] }).leads).not.toEqual(tech.leads);
    expect(panel('S2.2', (s) => void (job(s).worlds = ['tech']), { worlds: [] })).toMatchObject({ tab: { choice: 'paid' }, leads: [] });
  });

  it('promises the tasks that really come first', () => {
    for (const world of Object.keys(WORLD_DECKS) as WorldId[]) {
      const { leads } = panel('S2.2', undefined, { worlds: [world] });
      expect(nextRound({ worlds: [world], decks: decksOf([world]), stuck: [], cards: [], rounds: 1 }).slice(0, 3), world).toEqual(leads);
    }
  });

  // A UX job, asked about on one screen, with these picks.
  const ux = (step: string, picks: Partial<CvState>, draft?: Draft, jobs = 1) => {
    const s = sampleAt(step, 'ux-designer', jobs)!;
    s.experiences[0]!.roleId = 'ux-designer';
    Object.assign(s, { toolPicks: [], ownTools: [], tools: [], knowledge: [], canDo: [], countOn: [], best: [], skills: [] }, picks);
    return s.experiences.map((e) => jobPanel(s, { ...current(s), itemId: e.id }, 'en', 'CA', draft));
  };
  const words = (p: JobPanel) => p.skills?.lines.map((l) => `${l.label} ${l.names.map((n) => n.text).join(', ')}`);

  it('shows the picks as the lines of the CV, with the places left (R-113)', () => {
    const [topics] = ux('S2.4e', { toolPicks: ['h.figma', 'h.excel'] }, { skills: ['h.figma', 'h.excel', 'k.usability'] });
    expect(topics!.skills!.heading).toBe('Skills');
    expect(topics!.skills!.lines).toMatchObject([
      { id: 'tools', label: 'Tools and practical skills:', here: false, over: null },
      { id: 'topics', label: 'Knowledge:', here: true, shown: 1, max: 8, over: null },
    ]);
    expect(topics!.skills!.lines[1]!.names.map((n) => n.text)).toEqual(['Usability principles']);
    // Before the first pick, only the line that is asked about.
    expect(ux('S2.4b', {}, { skills: [] })[0]!.skills!.lines).toMatchObject([{ id: 'tools', names: [], here: true }]);
    // "Later, you choose…" is not said where they are choosing.
    expect([topics!.skills!.later, ux('S3.4b', {})[0]!.skills!.later]).toEqual([true, false]);
    // Before the questions about skills, nothing.
    expect(ux('S2.3', {})[0]!.skills).toBeNull();
  });

  it('prints exactly what the CV will print', () => {
    const s = sampleAt('S2.4d', 'ux-designer')!;
    const ids = ['h.figma', 'h.sketch', 'k.usability', 's.empathy'];
    Object.assign(s, { toolPicks: ids.slice(0, 2), ownTools: [], tools: [], knowledge: [ids[2]], countOn: [ids[3]], best: [], skills: [] });
    for (const lang of ['en', 'fr'] as const) {
      const lines = words(jobPanel(s, current(s), lang, 'CA'));
      const yes = { ...s, skills: ids.map((skillId, order) => ({ skillId, order, status: 'added' as const })) };
      expect(lines).toEqual(toCvView(yes, lang, 'CA').sections.find((x) => x.id === 'skills')!.lines.map((l) => l.text));
    }
  });

  it('says when there is no more room, and opens the question there and then (R-113)', () => {
    const topics = skills.filter((x) => x.id.startsWith('k.')).slice(0, 12).map((x) => x.id);
    const at = (more: Partial<CvState> = {}, step = 'S2.4e') => ux(step, { knowledge: topics, ...more })[0]!.skills!.lines.find((l) => l.id === 'topics');
    expect(at()).toMatchObject({ shown: 8, max: 8, picked: 12, over: 'mix', choose: 'S2.4g' });
    expect(at({ best: topics.slice(0, 5) })).toMatchObject({ shown: 5, over: 'kept', choose: 'S2.4g' });
    expect(at({ knowledge: topics.slice(0, 8) })).toMatchObject({ shown: 8, over: null, choose: undefined });
    // On the other screens the line is plain: one thing at a time.
    expect(at({}, 'S2.4d')).toMatchObject({ shown: 8, here: false, choose: undefined });
  });

  it('shows the tasks "I can…" can become, and never prints the sentence (R-113)', () => {
    const now = ux('S2.4c', {}, { canDo: ['UX1'] })[0]!;
    expect(now.may).toMatchObject({ here: true, more: 0 });
    expect(now.may!.lines).toHaveLength(1);
    expect(now.may!.lines[0]!.text).not.toMatch(/^I can/);
    // Once the cards ask about them, they are lines or they are not.
    expect(ux('S2.5', { canDo: ['UX1'] })[0]!.may).toBeNull();
  });

  it('has a tab for each experience, and opens only questions that job has (R-112)', () => {
    const s = sampleAt('S2.4e', 'ux-designer', 2)!;
    const [cafe, design] = s.experiences.map((e) => e.id) as [string, string];
    expect(jobTabs(s, 'en', 'CA').map((x) => x.title)).toEqual(['Barista', 'UX / UI designer']);
    expect(jobCard(s, cafe, 'en', 'CA')).toMatchObject({ title: 'Barista', spot: null, leads: [] });
    expect(jobEdits(s, cafe)).toMatchObject({ title: 'S2.3', where: 'S2.4', lines: 'S2.6', tools: undefined });
    expect(jobEdits(s, design)).toMatchObject({ tools: 'S2.4b', topics: 'S2.4e', lines: undefined });
    Object.assign(s.experiences[1]!, { choice: undefined, kind: undefined, roleId: undefined });
    expect(jobEdits(s, design)).toEqual({ title: 'S2.1' });
  });

  it('never says a type of work the person did not pick', () => {
    expect(panel('S2.3', (s) => void Object.assign(job(s), { worlds: undefined, decks: ['digital'] })).tab).toEqual({ choice: 'paid' });
  });
});

describe('first cards for each type of work (R-111)', () => {
  const first = (worlds: WorldId[], roleId?: string) => nextRound({ worlds, decks: decksOf(worlds), stuck: [], cards: [], rounds: 1, roleId });

  it('no two types of work start with the same tasks', () => {
    const starts = (Object.keys(WORLD_DECKS) as WorldId[]).map((w) => first([w]).slice(0, 3).join());
    expect(new Set(starts).size).toBe(starts.length);
  });

  it('starts with its own list, then its deck, with no card twice', () => {
    for (const [world, ids] of Object.entries(worldCards)) expect(first([world as WorldId]), world).toEqual(ids);
    expect(first(['warehouse', 'shops'])).toEqual(['R10', 'R01', 'WH1', 'R02', 'WH2', 'R03']);
  });

  it('a role keeps the tasks close to it, and never counts the cash of another trade', () => {
    expect(first(['trades'], 'painter')).not.toContain('R03');
    expect(first(['nature'], 'landscaper')).not.toContain('R03');
    expect(first(['shops'], 'delivery-driver')[0]).toBe('DL1');
    expect(first(['warehouse'], 'cashier').slice(0, 2)).toEqual(['R02', 'R03']);
  });

  it('every new hands-on skill belongs to a role and a card', () => {
    const skills = (ids: Iterable<string>) => new Set(ids);
    const inRoles = skills(roleCatalog.flatMap((r) => r.skills));
    const inCards = skills(cards.flatMap((c) => c.skills));
    for (const id of ['h.packing', 'h.deliveries', 'h.driving', 'h.hand-tools', 'h.gardening', 'h.security-monitoring', 'h.beauty-care', 'h.animal-care']) {
      expect(inRoles.has(id), id).toBe(true);
      expect(inCards.has(id), id).toBe(true);
    }
  });
});
