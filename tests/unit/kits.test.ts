import { describe, expect, it } from 'vitest';
import { cards, decks } from '@/content/generated/decks';
import { kits } from '@/content/generated/kits';
import { catalogRoleById } from '@/content/roles';
import { introDuration, introFieldOptions } from '@/lib/cv/intro-fields';
import { introText, toCvView, toPlainText } from '@/lib/cv/view';
import { blankExperience } from '@/lib/journey/actions';
import { current, timeline } from '@/lib/journey/engine';
import { fullQueue, nextRound } from '@/lib/journey/rounds';
import { knowledgeOptions } from '@/lib/kits';
import { pendingSuggestions } from '@/lib/skills/infer';
import { CvState, defaultState, type Sort } from '@/store/schema';
import { savedPart } from '@/store/store';

const KIT = ['IT1', 'IT2', 'IT3', 'IT4', 'T03'];

/** Someone who picked IT support and sorted the kit's cards. */
function support(sorts: Record<string, Sort> = {}, roleId = 'support'): CvState {
  const s = defaultState();
  const cards = Object.entries(sorts).map(([cardId, sort], order) => ({ cardId, sort, picks: {}, order, hidden: false }));
  s.experiences = [{ ...blankExperience('a'), decks: ['digital'], roleId, cards }];
  return s;
}
const steps = (s: CvState, stage: number) => timeline(s).filter((e) => e.def.stage === stage).map((e) => e.def.id);

/** Sam, the worked example in docs/06-tech-skill-kits.md, section 6. */
function sam(): CvState {
  const s = support({ IT1: 'lots', IT2: 'did', IT3: 'lots', IT4: 'not', T03: 'did' });
  s.knowledge = ['k.os', 'k.networks'];
  s.scenarioAnswers = [
    { scenarioId: 'TS1', optionId: 'o4', real: true },
    { scenarioId: 'TS2', optionId: 'o1', real: false },
  ];
  return s;
}

describe('role kits (R-76)', () => {
  it('starts with the 5 kit cards, then the shared tech cards, then the usual deck', () => {
    const exp = { decks: ['digital' as const], stuck: [] as string[], cards: [] as Array<{ cardId: string }>, rounds: 1, roleId: 'support' };
    expect(nextRound(exp)).toEqual(KIT);
    const second = nextRound({ ...exp, rounds: 2, cards: KIT.map((cardId) => ({ cardId })) });
    expect(second).toHaveLength(8);
    expect(second.slice(0, 2)).toEqual(['T01', 'T02']);
    const usual = fullQueue({ ...exp, roleId: undefined });
    expect([...fullQueue(exp)].sort()).toEqual([...usual, ...KIT, 'T01', 'T02'].sort());
    expect(fullQueue({ ...exp, stuck: ['D07'] })[0]).toBe('D07');
  });

  it('never shows kit cards to another role', () => {
    const kitCards = kits.flatMap((k) => [...k.cards, ...k.more]);
    for (const roleId of [undefined, 'copywriter', 'barista']) {
      const queue = fullQueue({ decks: ['digital'], stuck: [], roleId });
      expect(queue.filter((id) => kitCards.includes(id))).toEqual([]);
    }
  });

  it('gives a UX / UI designer design cards, wherever they worked', () => {
    for (const deck of ['office', 'digital', 'shops', 'universal'] as const) {
      const exp = { decks: [deck], stuck: [], roleId: 'ux-designer' };
      const first = nextRound({ ...exp, cards: [], rounds: 1 });
      expect(first).toEqual(['UX1', 'UX2', 'UX3', 'UX4', 'UX5']);
      const second = nextRound({ ...exp, cards: first.map((cardId) => ({ cardId })), rounds: 2 });
      expect(second.slice(0, 4)).toEqual(['UX6', 'UX7', 'UX8', 'UX9']);
      expect(second.filter((id) => /^[ORSC]\d/.test(id))).toEqual([]);
    }
    const s = support({ UX1: 'did', UX3: 'did' }, 'ux-designer');
    expect(knowledgeOptions(s)).toEqual(expect.arrayContaining(['k.usability', 'k.accessibility', 'k.visual', 'k.responsive', 'k.interviews']));
    expect(knowledgeOptions(s)).not.toContain('k.typography'); // goes with UX4, not done
    expect(steps(s, 3)).toEqual(['S3.4', 'S3.5b', 'S3.5c', 'S3.5d', 'S3.6']);
    s.profile.fields = ['ux'];
    expect(introText(s, 'en', 'CA')).toBe('UX and UI design experience for websites and apps.');
    expect(introText(s, 'fr', 'CA')).toBe('Expérience en design UX et UI pour des sites et des applications.');
  });

  it('asks tools, then knowledge, then the two kit situations', () => {
    expect(steps(support({ IT1: 'did' }), 3)).toEqual(['S3.4', 'S3.5b', 'S3.5c', 'S3.5d', 'S3.6']);
    expect(steps(support({}, 'barista'), 3)).toEqual(['S3.1', 'S3.2', 'S3.3', 'S3.4', 'S3.6']);
  });

  it('only asks about knowledge linked to a task they did', () => {
    for (const kit of kits)
      for (const done of kit.cards) {
        const options = knowledgeOptions(support({ [done]: 'did' }, kit.roles[0]));
        expect(options, `${kit.id} ${done}`).toEqual(kit.knowledge.filter((k) => k.usedIn.includes(done)).map((k) => k.skill));
      }
    expect(knowledgeOptions(support({ IT1: 'not', IT4: 'did' }))).toEqual(['k.privacy', 'k.priorities', 'k.help-articles', 'k.itil', 'k.assets']);
    // No linked task: the screen is left out.
    expect(steps(support({ T03: 'did' }), 3)).not.toContain('S3.5b');
  });

  it('shows the kit cards when the role was named after sorting', () => {
    const s = support();
    expect(steps(s, 2)).not.toContain('S2.5c');
    s.experiences[0]!.nameLater = true;
    const ids = steps(s, 2);
    expect(ids[ids.indexOf('S2.5b') + 1]).toBe('S2.5c');
  });

  it('suggests what the worked example promises, and nothing on one signal', () => {
    expect(pendingSuggestions(sam()).sort()).toEqual(
      ['h.tech-support', 'k.networks', 'k.os', 's.calm-under-pressure', 's.customer-service', 's.patience', 's.problem-solving'].sort(),
    );
    // Knowledge without a linked task never counts, even if it was saved.
    const unlinked = support({ T03: 'did' });
    unlinked.knowledge = ['k.os'];
    expect(pendingSuggestions(unlinked)).toEqual([]);
  });

  it('puts knowledge on its own CV line, in both languages', () => {
    const s = sam();
    s.skills = ['h.tech-support', 'k.os', 'k.networks', 's.patience'].map((skillId, order) => ({ skillId, status: 'added' as const, order }));
    expect(toPlainText(toCvView(s, 'en', 'CA'))).toContain('Knowledge: Windows and macOS systems, Network and Wi-Fi basics');
    const fr = toPlainText(toCvView(s, 'fr', 'CA')).replace(/\u00A0/g, ' ');
    expect(fr).toContain('Connaissances : systèmes Windows et macOS, notions de réseaux et de Wi-Fi');
    expect(fr).toContain('Diagnostic et résolution de problèmes informatiques');
  });

  it.each([
    ['webdev', 'DV', ['TS3', 'SC6'], 'Software and web development experience for websites and apps.', 'Expérience en développement Web et logiciel pour des sites et des applications.'],
    ['software-dev', 'DV', ['TS3', 'SC6'], 'Software and web development experience for websites and apps.', 'Expérience en développement Web et logiciel pour des sites et des applications.'],
    ['qa-tester', 'QA', ['TS4', 'TS5'], 'Software testing experience for websites and apps.', 'Expérience en test de logiciels pour des sites et des applications.'],
    ['data-analyst', 'DA', ['TS8', 'TS9'], 'Data analysis experience with spreadsheets and charts.', 'Expérience en analyse de données avec des tableurs et des graphiques.'],
    ['project-coordinator', 'PC', ['TS10', 'TS2'], 'Project coordination experience from planning to follow-up.', 'Expérience en coordination de projets de la planification au suivi.'],
  ])('gives %s its own cards, knowledge, situations and intro, wherever they worked', (roleId, prefix, situations, en, fr) => {
    const own = [1, 2, 3, 4, 5].map((n) => `${prefix}${n}`);
    const kit = kits.find((k) => k.roles.includes(roleId))!;
    for (const deck of ['office', 'digital', 'shops', 'universal'] as const) {
      const exp = { decks: [deck], stuck: [], roleId };
      expect(nextRound({ ...exp, cards: [], rounds: 1 })).toEqual(own);
      expect(nextRound({ ...exp, cards: own.map((cardId) => ({ cardId })), rounds: 2 }).slice(0, 3)).toEqual(kit.more.slice(0, 3));
    }
    const s = support(Object.fromEntries(own.map((id) => [id, 'did' as const])), roleId);
    // All five cards done: every topic of the kit can count.
    expect(knowledgeOptions(s)).toEqual(kits.find((k) => k.roles.includes(roleId))!.topics.flatMap((g) => g.skills));
    expect(kits.find((k) => k.roles.includes(roleId))!.scenarios).toEqual(situations);
    expect(steps(s, 3)).toEqual(['S3.4', 'S3.5b', 'S3.5c', 'S3.5d', 'S3.6']);
    s.profile.fields = ['digital'];
    expect(introText(s, 'en', 'CA')).toBe(en);
    expect(introText(s, 'fr', 'CA')).toBe(fr);
  });

  it('gives a sales representative sales cards, tools, topics, situations and intro, wherever they worked', () => {
    const own = ['SA1', 'SA2', 'SA3', 'SA4', 'SA5'];
    for (const place of decks) {
      const exp = { decks: [place.id], stuck: [], roleId: 'sales-rep' };
      expect(nextRound({ ...exp, cards: [], rounds: 1 })).toEqual(own);
      expect(nextRound({ ...exp, cards: own.map((cardId) => ({ cardId })), rounds: 2 }).slice(0, 4)).toEqual(['SA6', 'SA7', 'SA8', 'T02']);
    }
    const kit = kits.find((k) => k.id === 'sales')!;
    const s = support(Object.fromEntries(own.map((id) => [id, 'did' as const])), 'sales-rep');
    expect(knowledgeOptions(s)).toEqual(kit.topics.flatMap((g) => g.skills));
    expect(kit.scenarios).toEqual(['TS11', 'TS12']);
    // The kit's wording takes the place of "administrative support", but only for this job.
    s.experiences[0]!.decks = ['office', 'shops'];
    expect(introFieldOptions(s)).toEqual(['sales', 'shops']);
    s.profile.fields = ['office'];
    expect(introText(s, 'en', 'CA')).toBe('Sales experience with businesses and individuals.');
    expect(introText(s, 'fr', 'CA')).toBe('Expérience en vente auprès d’entreprises et de particuliers.');
    s.experiences.push({ ...blankExperience('b'), decks: ['office'], roleId: 'admin' });
    expect(introText(s, 'en', 'CA')).toContain('Administrative support experience');
  });

  it('gives the urban planning and environment roles their own cards, topics, situations and intro', () => {
    const own = ['UP1', 'UP2', 'UP3', 'UP4', 'UP5'];
    const kit = kits.find((k) => k.id === 'city')!;
    expect(kit.roles).toHaveLength(8);
    for (const roleId of kit.roles)
      for (const place of decks) {
        const exp = { decks: [place.id], stuck: [], roleId };
        expect(nextRound({ ...exp, cards: [], rounds: 1 })).toEqual(own);
        expect(nextRound({ ...exp, cards: own.map((cardId) => ({ cardId })), rounds: 2 }).slice(0, 4)).toEqual(['UP6', 'UP7', 'UP8', 'T02']);
      }
    const s = support(Object.fromEntries(own.map((id) => [id, 'did' as const])), 'urban-planning-assistant');
    expect(knowledgeOptions(s)).toEqual(kit.topics.flatMap((g) => g.skills));
    expect(kit.scenarios).toEqual(['TS13', 'TS14']);
    s.experiences[0]!.decks = ['office'];
    s.profile.fields = ['city'];
    expect(introText(s, 'en', 'CA')).toBe('Urban and environmental project experience for cities and communities.');
    expect(introText(s, 'fr', 'CA')).toBe('Expérience en projets urbains et environnementaux au service des villes et des collectivités.');
  });

  it('keeps the second round close to the role too', () => {
    const byId = new Map(cards.map((c) => [c.id, c]));
    for (const kit of kits)
      for (const roleId of kit.roles)
        for (const place of decks) {
          const skills = catalogRoleById(roleId)!.skills.filter((s) => s.startsWith('h.'));
          const second = nextRound({ decks: [place.id], stuck: [], roleId, rounds: 2, cards: kit.cards.map((cardId) => ({ cardId })) });
          const unrelated = second.filter((id) => !kit.more.includes(id) && byId.get(id)!.deck !== 'universal' && !byId.get(id)!.skills.some((s) => skills.includes(s)));
          expect(unrelated, `${roleId} in ${place.id}`).toEqual([]);
        }
  });

  it('writes an IT support intro, in both languages and markets', () => {
    const s = support();
    expect(introFieldOptions(s)).toEqual(['it']);
    s.profile.fields = ['it'];
    s.profile.duration = 'y1to2';
    expect(introText(s, 'en', 'CA')).toBe('1 to 2 years of IT support experience with hardware and software.');
    expect(introText(s, 'fr', 'CA')).toBe('1 à 2 ans d’expérience en soutien informatique pour le matériel et les logiciels.');
    expect(introText(s, 'fr', 'FR')).toBe('1 à 2 ans d’expérience en support informatique pour le matériel et les logiciels.');
    s.profile.duration = undefined;
    expect(introText(s, 'en', 'CA')).toBe('IT support experience with hardware and software.');
    expect(introText(s, 'fr', 'CA')).toMatch(/^Expérience en soutien informatique/);
  });

  it('keeps the intro in step with the roles', () => {
    // Saved before kits had their own wording.
    const s = support();
    s.profile.fields = ['digital'];
    expect(introText(s, 'en', 'CA')).toContain('IT support experience');
    // Another digital job: both are offered, and the saved choice stays.
    s.experiences.push({ ...blankExperience('b'), decks: ['digital', 'shops'], roleId: 'copywriter' });
    expect(introFieldOptions(s)).toEqual(['it', 'digital', 'shops']);
    expect(introText(s, 'en', 'CA')).toContain('Digital content and design experience');
    // The IT support job is gone: its wording goes too.
    s.profile.fields = ['it'];
    s.experiences.shift();
    expect(introText(s, 'en', 'CA')).toContain('Digital content and design experience');
  });

  it('counts only the years of the jobs the intro is about', () => {
    const now = new Date(2026, 11, 1);
    const s = support();
    Object.assign(s.experiences[0]!, { start: { year: 2026, month: 6 }, current: true });
    const cafe = { ...blankExperience('b'), decks: ['shops' as const], roleId: 'barista', start: { year: 2022, month: 1 }, end: { year: 2025, month: 6 } };
    s.experiences.push(cafe);
    expect(introDuration(s, 'it', now)).toBe('lt1');
    expect(introDuration(s, 'shops', now)).toBe('gt3');
    // Never worked in this field, or no dates: nothing is preselected.
    expect(introDuration(s, 'digital', now)).toBeUndefined();
    expect(introDuration(support(), 'it', now)).toBeUndefined();
    // Two jobs in a row add up; two jobs at the same time do not.
    const job = (id: string, from: number, to: number) => ({ ...cafe, id, start: { year: from, month: 1 }, end: { year: to, month: 1 } });
    s.experiences = [job('c', 2022, 2024), job('d', 2024, 2026)];
    expect(introDuration(s, 'shops', now)).toBe('gt3');
    s.experiences = [job('c', 2022, 2024), job('d', 2022, 2024)];
    expect(introDuration(s, 'shops', now)).toBe('y1to2');
  });

  it('keeps knowledge when saving, and still opens a CV saved before kits', () => {
    expect(savedPart(sam()).knowledge).toEqual(['k.os', 'k.networks']);
    const old: Record<string, unknown> = { ...support() };
    delete old.knowledge;
    expect(CvState.parse(old).knowledge).toEqual([]);
    // Saved on a general situation that an IT support CV no longer shows: go to the first open step.
    const s = support();
    s.progress.cursor = { stepId: 'S3.1' };
    const done = timeline(s).filter((e) => e.def.stage < 3).map((e) => e.key);
    s.progress.completed = done.filter((key) => !key.startsWith('S2.4')).concat('S2.4#a');
    expect(current(s).def.id).toBe('S3.4');
    // Tools picked at S2.4b since then: the tool screen is gone too, so go on, never back.
    s.progress.completed = done;
    s.progress.cursor = { stepId: 'S3.4' };
    expect(current(s).def.id).toBe('S3.5c');
  });
});
