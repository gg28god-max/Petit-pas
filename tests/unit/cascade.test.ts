import { describe, expect, it } from 'vitest';
import { scenarioIds } from '@/components/steps/strengths';
import { cardFor } from '@/lib/cards';
import { certificateChoices } from '@/lib/certificates';
import { dynChipId, rowsForState } from '@/lib/cv/dynamic-rows';
import { introField, introFieldOptions } from '@/lib/cv/intro-fields';
import { cardLine } from '@/lib/cv/line';
import { experienceEntry, introText, toCvView } from '@/lib/cv/view';
import { blankExperience } from '@/lib/journey/actions';
import { nextRound } from '@/lib/journey/rounds';
import { hasAdaptiveTopGroup, kitCanDoGroups, kitGroups, kitStrengths, knowledgeBacked, roleSpecialties, specialtyOf } from '@/lib/kits';
import { picksInFocus, suggestBest } from '@/lib/skills/best';
import { signals } from '@/lib/skills/infer';
import { defaultState, type CvState, type Experience } from '@/store/schema';

const job = (more: Partial<Experience> = {}): Experience => ({ ...blankExperience('a'), decks: ['digital'], ...more });
const stateWith = (exp: Experience, extra: Partial<CvState> = {}): CvState => ({ ...defaultState(), experiences: [exp], ...extra });

describe('Tier 1: multi-role specialties, cross-role hats, and topic backing', () => {
  it('offers Front-end developer under Software developer as well as Web developer', () => {
    expect(roleSpecialties(job({ roleId: 'software-dev' })).map((s) => s.id)).toContain('frontend');
    expect(specialtyOf(job({ roleId: 'software-dev', focus: 'frontend' }))?.en).toBe('Front-end developer');
    expect(specialtyOf(job({ roleId: 'webdev', focus: 'frontend' }))?.en).toBe('Front-end developer');
    expect(specialtyOf(job({ roleId: 'webdev', focus: 'android' }))).toBeUndefined();
  });

  it('carries outside-role hats into S2.4b Tools and S2.4e Topics without duplicating skills', () => {
    const uxWithCode = job({ roleId: 'ux-designer', focus: 'ux-research', alsoFocus: ['kit:dev'] });
    const uxToolGroups = kitGroups(uxWithCode, 'tools');
    expect(uxToolGroups.map((g) => g.name.en)).toContain('Frameworks and libraries');
    const uxToolIds = uxToolGroups.flatMap((g) => g.skills);
    expect(new Set(uxToolIds).size).toBe(uxToolIds.length);

    const uxTopicGroups = kitGroups(uxWithCode, 'topics');
    expect(uxTopicGroups.map((g) => g.name.en)).toContain('Web and apps');
    const uxTopicIds = uxTopicGroups.flatMap((g) => g.skills);
    expect(new Set(uxTopicIds).size).toBe(uxTopicIds.length);

    const devWithUx = job({ roleId: 'software-dev', focus: 'backend', alsoFocus: ['kit:ux'] });
    expect(kitGroups(devWithUx, 'tools').map((g) => g.name.en)).toContain('Design and prototypes');
    expect(kitGroups(devWithUx, 'topics').map((g) => g.name.en)).toContain('Design principles');
  });

  it('backs knowledge topics with new UX6-11, DV6-10, and AD1-4 cards', () => {
    const did = (cardId: string) => ({ cardId, sort: 'did' as const, picks: {}, order: 0, hidden: false });
    expect(knowledgeBacked(stateWith(job({ roleId: 'ux-designer', cards: [did('UX6')] })), 'k.interviews')).toBe(true);
    expect(knowledgeBacked(stateWith(job({ roleId: 'ux-designer', cards: [did('UX8')] })), 'k.design-systems')).toBe(true);
    expect(knowledgeBacked(stateWith(job({ roleId: 'ux-designer', cards: [did('UX9')] })), 'k.accessibility')).toBe(true);
    expect(knowledgeBacked(stateWith(job({ roleId: 'software-dev', cards: [did('DV6')] })), 'k.apis')).toBe(true);
    expect(knowledgeBacked(stateWith(job({ roleId: 'software-dev', cards: [did('DV7')] })), 'k.databases')).toBe(true);
    expect(knowledgeBacked(stateWith(job({ roleId: 'software-dev', cards: [did('DV8')] })), 'k.tests')).toBe(true);
    expect(knowledgeBacked(stateWith(job({ roleId: 'software-dev', cards: [did('AD1')] })), 'k.mobile-guidelines')).toBe(true);
  });

  it('weights primary, secondary (+ Also), and outside-role hats in Suggest for me', () => {
    const s = stateWith(job({ roleId: 'ux-designer', focus: 'ux-research', alsoFocus: ['ui-designer', 'kit:dev'] }), {
      toolPicks: ['h.slack', 'h.jira', 'h.trello', 'h.notion', 'h.confluence', 'h.canva', 'h.maze', 'h.framer', 'h.react', 'h.photoshop'],
    });
    const focus = picksInFocus(s, 'tools');
    expect(focus[0]).toBe('h.maze');
    expect(focus).toContain('h.framer');
    expect(focus).toContain('h.react');
    expect(focus.indexOf('h.maze')).toBeLessThan(focus.indexOf('h.framer'));
    expect(focus.indexOf('h.framer')).toBeLessThan(focus.indexOf('h.react'));
    expect(suggestBest(s, 'tools')).toEqual(expect.arrayContaining(['h.maze', 'h.framer', 'h.react']));
  });

  it('auto-opens the top group only when a specialty or upstream signal adapted the order', () => {
    const generalistDev = job({ roleId: 'software-dev' });
    expect(hasAdaptiveTopGroup(generalistDev, 'tools')).toBe(false);
    expect(hasAdaptiveTopGroup(generalistDev, 'topics', { toolPicks: [] })).toBe(false);
    expect(hasAdaptiveTopGroup(generalistDev, 'topics', { toolPicks: ['h.kotlin'] })).toBe(true);
    expect(hasAdaptiveTopGroup(generalistDev, 'canDo', { toolPicks: ['h.kotlin'], knowledge: [] })).toBe(true);
    expect(hasAdaptiveTopGroup(job({ roleId: 'ux-designer', focus: 'ux-research' }), 'tools')).toBe(true);
  });
});

describe('Tier 2: screen-to-screen cascade memory (S2.4b -> S2.6)', () => {
  it('steers S2.4e topics from S2.4b toolPicks even for all-around roles', () => {
    const allDev = job({ roleId: 'software-dev' });
    const devTopics = kitGroups(allDev, 'topics', { toolPicks: ['h.kotlin', 'h.android-studio', 'h.jetpack-compose'] });
    expect(devTopics[0]!.skills[0]).toBe('k.mobile-guidelines');

    const allUx = job({ roleId: 'ux-designer' });
    const uxTopics = kitGroups(allUx, 'topics', { toolPicks: ['h.maze', 'h.dovetail', 'h.usertesting'] });
    expect(uxTopics[0]!.name.en).toBe('Understanding people');
    expect(uxTopics[0]!.skills.slice(0, 2)).toEqual(expect.arrayContaining(['k.usability-tests', 'k.interviews']));
  });

  it('steers S2.4c Craft Pillars from S2.4b tools and S2.4e topics', () => {
    const allDev = job({ roleId: 'software-dev' });
    const devPillars = kitCanDoGroups(allDev, { toolPicks: ['h.kotlin', 'h.android-studio'], knowledge: ['k.mobile-guidelines'] });
    expect(devPillars[0]!.name.en).toBe('Android apps');

    const allUx = job({ roleId: 'ux-designer' });
    const uxPillars = kitCanDoGroups(allUx, { toolPicks: ['h.stark', 'h.storybook'], knowledge: ['k.accessibility', 'k.design-systems'] });
    expect(uxPillars[0]!.name.en).toBe('Design and systems');
  });

  it('ranks S2.4d Personal Skills from tapped S2.4c practical cards and specialty', () => {
    const uxResearch = job({ roleId: 'ux-designer', focus: 'ux-research' });
    const uxSoft = kitStrengths(uxResearch, ['UX6', 'UX3']);
    expect(uxSoft.slice(0, 2)).toEqual(expect.arrayContaining(['s.active-listening', 's.empathy']));

    const devReview = job({ roleId: 'software-dev' });
    const devSoft = kitStrengths(devReview, ['DV9', 'DV10']);
    expect(devSoft.slice(0, 3)).toEqual(expect.arrayContaining(['s.teamwork', 's.attention-to-detail', 's.responsibility']));
  });

  it('orders S2.5 cards by S2.4c depth (owned -> solo -> unset -> tried)', () => {
    const dev = job({ roleId: 'software-dev' });
    const round = nextRound({
      ...dev,
      stuck: [],
      cards: [],
      rounds: 1,
      canDo: ['DV1', 'DV6', 'DV7', 'DV8'],
      canDoDepth: { DV1: 'tried', DV6: 'solo', DV8: 'owned' },
    });
    expect(round.slice(0, 4)).toEqual(['DV8', 'DV6', 'DV7', 'DV1']);
  });

  it('injects picked S2.4b tools into S2.6 Level Up rows, renders EN/FR CV lines, and counts signals', () => {
    const tsChip = dynChipId('h.typescript');
    const framerChip = dynChipId('h.framer');

    const devState = stateWith(
      job({
        roleId: 'software-dev',
        cards: [{ cardId: 'DV1', sort: 'did', picks: { 'DV1.what': ['webapp'], 'tool.code': [tsChip], 'DV1.for': ['business'] }, order: 0, hidden: false }],
      }),
      { toolPicks: ['h.typescript', 'h.react', 'h.kotlin'] },
    );

    const devRows = rowsForState(devState);
    expect(devRows['tool.code']!.chips.map((c) => c.id)).toEqual(expect.arrayContaining([tsChip, dynChipId('h.react'), dynChipId('h.kotlin')]));

    const dv1 = cardFor(devState.experiences[0], 'DV1')!;
    expect(cardLine(dv1, { lang: 'en', market: 'CA', picks: devState.experiences[0]!.cards[0]!.picks, rows: devRows })).toBe(
      'Built a web app with TypeScript for a small business',
    );
    expect(cardLine(dv1, { lang: 'fr', market: 'CA', picks: devState.experiences[0]!.cards[0]!.picks, rows: devRows })).toBe(
      'Développement d’une application Web en TypeScript pour une petite entreprise',
    );

    // Even if toolPicks is cleared later, saved CV bullets still resolve cleanly!
    expect(experienceEntry(devState.experiences[0]!, 'en', 'CA').bullets[0]!.text).toBe(
      'Built a web app with TypeScript for a small business',
    );
    expect(toCvView(devState, 'en', 'CA').sections.some((s) => s.entries.some((e) => e.bullets[0]?.text.includes('TypeScript')))).toBe(true);
    // And skill inference counts the chosen dynamic chip as an action signal.
    expect(signals(devState).get('h.typescript')).toEqual({ total: 1, actions: 1 });

    // UX Framer injection in UX2.how
    const uxState = stateWith(
      job({
        roleId: 'ux-designer',
        cards: [{ cardId: 'UX2', sort: 'did', picks: { 'ux.product': ['app'], 'UX2.how': [framerChip] }, order: 0, hidden: false }],
      }),
      { toolPicks: ['h.framer', 'h.figma'] },
    );
    const uxRows = rowsForState(uxState);
    expect(uxRows['UX2.how']!.chips[0]!.id).toBe('figma');
    expect(uxRows['UX2.how']!.chips.map((c) => c.id)).toContain(framerChip);
    const ux2 = cardFor(uxState.experiences[0], 'UX2')!;
    expect(cardLine(ux2, { lang: 'en', market: 'CA', picks: uxState.experiences[0]!.cards[0]!.picks, rows: uxRows })).toBe(
      'Built clickable prototypes of a mobile app in Framer to test ideas',
    );
  });
});

describe('Tier 3: specialty scenarios, certificates, and profile intro', () => {
  it('adapts Stage 3 scenarios per UX and Dev specialty', () => {
    expect(scenarioIds(stateWith(job({ roleId: 'ux-designer', focus: 'ux-research' })))).toEqual(['TS6', 'TS9']);
    expect(scenarioIds(stateWith(job({ roleId: 'ux-designer', focus: 'design-systems' })))).toEqual(['TS7', 'TS5']);
    expect(scenarioIds(stateWith(job({ roleId: 'ux-designer' })))).toEqual(['TS6', 'TS7']);
    expect(scenarioIds(stateWith(job({ roleId: 'software-dev', focus: 'android' })))).toEqual(['TS3', 'TS4']);
    expect(scenarioIds(stateWith(job({ roleId: 'software-dev', focus: 'backend' })))).toEqual(['TS3', 'TS4']);
    expect(scenarioIds(stateWith(job({ roleId: 'software-dev' })))).toEqual(['TS3', 'SC6']);
  });

  it('ranks S5.3 certificates by specialty and includes outside-role hat certs', () => {
    const dsCerts = certificateChoices(stateWith(job({ roleId: 'ux-designer', focus: 'design-systems' })), 'CA').first.map((c) => c.id);
    expect(dsCerts[0]).toBe('in.cpacc');

    const androidCerts = certificateChoices(stateWith(job({ roleId: 'software-dev', focus: 'android' })), 'CA').first.map((c) => c.id);
    expect(androidCerts[0]).toBe('in.meta-android');

    const backendCerts = certificateChoices(stateWith(job({ roleId: 'software-dev', focus: 'backend' })), 'CA').first.map((c) => c.id);
    expect(backendCerts[0]).toBe('in.aws-dev');

    const frontendCerts = certificateChoices(stateWith(job({ roleId: 'software-dev', focus: 'frontend' })), 'CA').first.map((c) => c.id);
    expect(frontendCerts.slice(0, 2)).toEqual(['in.meta-front', 'in.cpacc']);

    const uxWithDevHat = certificateChoices(stateWith(job({ roleId: 'ux-designer', alsoFocus: ['kit:dev'] })), 'CA').first.map((c) => c.id);
    expect(uxWithDevHat).toContain('in.aws-cloud');
  });

  it('tailors S6.1 Profile Intro to specialty while keeping broad kit option and handling specialty switches', () => {
    const uxRes = stateWith(job({ roleId: 'ux-designer', focus: 'ux-research' }));
    expect(introFieldOptions(uxRes)).toEqual(['ux-research', 'ux']);
    uxRes.profile.fields = ['ux-research', 'ux'];
    expect(introText(uxRes, 'en', 'CA')).toBe('UX research experience for websites and apps.');
    expect(introText(uxRes, 'fr', 'CA')).toBe('Expérience en recherche UX pour des sites et des applications.');

    // Switching specialty later resets stale saved specialty field to the new one.
    const switched = stateWith(job({ roleId: 'ux-designer', focus: 'ui-designer' }), {
      profile: { fields: ['ux-research'], strengths: [], variant: 0 },
    });
    expect(introField(switched)).toBe('ui-designer');

    const android = stateWith(job({ roleId: 'software-dev', focus: 'android' }), {
      profile: { fields: ['android', 'dev'], strengths: [], variant: 0 },
    });
    expect(introFieldOptions(android)).toEqual(['android', 'dev']);
    expect(introText(android, 'en', 'CA')).toBe('Android app development experience for mobile devices.');
    expect(introText(android, 'fr', 'CA')).toBe('Expérience en développement Android pour appareils mobiles.');
  });
});
