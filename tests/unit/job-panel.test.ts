import { describe, expect, it } from 'vitest';
import { cards, worldCards } from '@/content/generated/decks';
import { roleCatalog } from '@/content/roles';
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

  it('keeps every pick, each under its own name (tools, topics, what they can do, strengths)', () => {
    const at = (step: string, draft?: Draft, jobs = 1) => {
      const s = sampleAt(step, 'ux-designer', jobs)!;
      s.experiences[0]!.roleId = 'ux-designer';
      Object.assign(s, { toolPicks: ['h.figma', 'h.excel'], knowledge: ['k.usability'], canDo: [], countOn: [] });
      return s.experiences.map((e) => jobPanel(s, { ...current(s), itemId: e.id }, 'en', 'CA', draft));
    };
    const [topics] = at('S2.4e', { skills: [] });
    expect(topics!.picks.map((l) => [l.heading, l.names.length, l.here])).toEqual([['panel_tools', 1, false], ['panel_topics', 0, true]]);
    expect(at('S2.5')[0]!.picks.map((l) => l.id)).toEqual(['tools', 'topics']);
    const s = sampleAt('S2.4b', 'ux-designer')!;
    const best = { ...current(s), def: { ...current(s).def, kind: 'bestTools' as const } };
    expect(jobPanel(s, best, 'en', 'CA', { skills: ['Figma'] }).picks[0]).toMatchObject({ heading: 'panel_best_tools', names: ['Figma'], here: true });
    // A second job of the same kind is not asked again, so the picks stay with the first one.
    expect(at('S2.5', undefined, 2)[1]!.picks).toEqual([]);
  });

  it('has a tab for each experience, and opens only questions that job has (R-112)', () => {
    const s = sampleAt('S2.4e', 'ux-designer', 2)!;
    const [cafe, design] = s.experiences.map((e) => e.id) as [string, string];
    expect(jobTabs(s, 'en', 'CA').map((x) => x.title)).toEqual(['Barista', 'UX / UI designer']);
    expect(jobCard(s, cafe, 'en', 'CA')).toMatchObject({ title: 'Barista', spot: null, leads: [], picks: [] });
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
