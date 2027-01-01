import { placeKnown } from './kinds';
import type { LessonId } from '@/content/types';
import { asksKitSkills, asksRoleFocus, asksStrengths, kitForRole, kitOf, knowledgeOptions, toolsAnswered, topicsAnswered } from '@/lib/kits';
import { asksLinks } from '@/lib/links';
import { asksBest, bestOf, choosingNow, choseEarly, tooMany } from '@/lib/skills/best';
import type { CvState } from '@/store/schema';

// The journey as data (SDD section 9.1). Order follows PRD section 5.2, lessons placed as in SDD 9.1.

export type Stage = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const STAGES: Stage[] = [0, 1, 2, 3, 4, 5, 6, 7];

export type StepKind =
  | 'market'
  | 'cvLang'
  | 'lesson'
  | 'workIntro'
  | 'skillsIntro'
  | 'name'
  | 'city'
  | 'phone'
  | 'email'
  | 'kind'
  | 'world'
  | 'role'
  | 'roleFocus'
  | 'links'
  | 'roleAfter'
  | 'placeDates'
  | 'pickTools'
  | 'pickTopics'
  | 'bestTools'
  | 'bestTopics'
  | 'pickCan'
  | 'pickStrong'
  | 'sort'
  | 'levelUp'
  | 'flip'
  | 'another'
  | 'scenario'
  | 'toolGrid'
  | 'toolLadder'
  | 'knowledge'
  | 'skillList'
  | 'eduLevel'
  | 'eduSchool'
  | 'eduStatus'
  | 'eduAnother'
  | 'languages'
  | 'languageLadder'
  | 'certificates'
  | 'intro1'
  | 'intro2'
  | 'introReview'
  | 'checklist'
  | 'download';

export type StepDef = {
  id: string; // 'S0.2' … 'S7.2', or a lesson 'L1' … 'L8'
  stage: Stage;
  kind: StepKind;
  per?: 'experience' | 'education';
  lesson?: LessonId;
  scenario?: 0 | 1 | 2;
  /** Shown only when this is true. `index` is the experience or education position. */
  when?: (s: CvState, index: number) => boolean;
};

const lesson = (id: LessonId, stage: Stage, when?: StepDef['when']): StepDef => ({ id, stage, kind: 'lesson', lesson: id, when });
const first = (_s: CvState, index: number) => index === 0;
const hasKit = (s: CvState) => Boolean(kitOf(s));
const noKit = (s: CvState) => !hasKit(s);

/**
 * Quick lessons are off for now (the user's decision, 22 Dec 2026): people come to build a CV, so the journey
 * goes straight to it. The lessons, their player and their tests are kept. Set this to true to bring them back.
 */
export const LESSONS_ON: boolean = false;

/** The sheets before Work Experience (S2.0) and Skills (S3.0) are off for now too (the user's decisions, 29 Dec 2026): straight to the first question. */
export const INTROS_ON: boolean = false;

/** Every step, lessons included, in PRD order. */
export const ALL_STEPS: StepDef[] = [
  // 0 Start. S0.1 is the welcome screen itself (app language, sound, privacy line).
  { id: 'S0.2', stage: 0, kind: 'market' },
  { id: 'S0.3', stage: 0, kind: 'cvLang' },
  lesson('L1', 0),
  // 1 Name and contact
  lesson('L2', 1),
  { id: 'S1.1', stage: 1, kind: 'name' },
  { id: 'S1.2', stage: 1, kind: 'city' },
  { id: 'S1.3', stage: 1, kind: 'phone' },
  { id: 'S1.4', stage: 1, kind: 'email' },
  // 2 Work Experience: S2.1 to S2.8 repeat for each experience
  lesson('L3', 2),
  // A short welcome (R-83, R-93). Off for now: see INTROS_ON.
  { id: 'S2.0', stage: 2, kind: 'workIntro', when: (s) => s.experiences.length === 0 },
  { id: 'S2.1', stage: 2, kind: 'kind', per: 'experience' },
  { id: 'S2.2', stage: 2, kind: 'world', per: 'experience', when: (s, i) => !placeKnown(s.experiences[i]) },
  { id: 'S2.3', stage: 2, kind: 'role', per: 'experience' },
  { id: 'S2.3b', stage: 2, kind: 'roleFocus', per: 'experience', when: asksRoleFocus },
  // Portfolio, GitHub, LinkedIn (R-118). Here and not in stage 1, because only some roles need it and the role is known now.
  { id: 'S2.3c', stage: 2, kind: 'links', per: 'experience', when: asksLinks },
  { id: 'S2.4', stage: 2, kind: 'placeDates', per: 'experience' },
  // "Your skills" (R-77), with a role kit: know, can do, be. Then the cards follow what was picked.
  { id: 'S2.4b', stage: 2, kind: 'pickTools', per: 'experience', when: asksKitSkills },
  { id: 'S2.4e', stage: 2, kind: 'pickTopics', per: 'experience', when: asksKitSkills },
  // The best ones for the CV (R-78). Asked at S3.4b and S3.5e, once all the jobs are in; here only for a job added or opened again after that, or from the live panel (R-113).
  { id: 'S2.4f', stage: 2, kind: 'bestTools', per: 'experience', when: (s, i) => asksBest(s, i, 'tools') || choosingNow(s, i, 'tools') },
  { id: 'S2.4g', stage: 2, kind: 'bestTopics', per: 'experience', when: (s, i) => asksBest(s, i, 'topics') || choosingNow(s, i, 'topics') },
  { id: 'S2.4c', stage: 2, kind: 'pickCan', per: 'experience', when: asksKitSkills },
  { id: 'S2.4d', stage: 2, kind: 'pickStrong', per: 'experience', when: asksStrengths },
  { ...lesson('L4', 2, first), per: 'experience' },
  { id: 'S2.5', stage: 2, kind: 'sort', per: 'experience' },
  { id: 'S2.5b', stage: 2, kind: 'roleAfter', per: 'experience', when: (s, i) => Boolean(s.experiences[i]?.nameLater) },
  // The role was named after sorting, and it has a kit: its cards come now (R-76).
  { id: 'S2.5c', stage: 2, kind: 'sort', per: 'experience', when: (s, i) => Boolean(s.experiences[i]?.nameLater && kitForRole(s.experiences[i]?.roleId)) },
  { ...lesson('L5', 2, first), per: 'experience' },
  { id: 'S2.6', stage: 2, kind: 'levelUp', per: 'experience', when: (s, i) => (s.experiences[i]?.cards ?? []).some((c) => c.sort !== 'not') },
  { id: 'S2.7', stage: 2, kind: 'flip', per: 'experience' },
  { id: 'S2.8', stage: 2, kind: 'another', per: 'experience' },
  // 3 Skills
  lesson('L6', 3),
  { id: 'S3.0', stage: 3, kind: 'skillsIntro', when: (s) => !s.progress.completed.includes('stage-3') },
  { id: 'S3.1', stage: 3, kind: 'scenario', scenario: 0, when: noKit },
  { id: 'S3.2', stage: 3, kind: 'scenario', scenario: 1, when: noKit },
  { id: 'S3.3', stage: 3, kind: 'scenario', scenario: 2, when: noKit },
  { id: 'S3.4', stage: 3, kind: 'toolGrid', when: (s) => !toolsAnswered(s) },
  // Every job is in, so the app knows how much room the CV has (R-78). Only when there are more picks than that.
  { id: 'S3.4b', stage: 3, kind: 'bestTools', when: (s) => tooMany(s, 'tools') && !choseEarly(s, 'tools') },
  { id: 'S3.5', stage: 3, kind: 'toolLadder', when: (s) => bestOf(s, 'tools').length > 0 },
  // With a role kit (R-76): tools, then knowledge (unless they were picked at S2.4b and S2.4e), then the kit's two situations.
  { id: 'S3.5b', stage: 3, kind: 'knowledge', when: (s) => !topicsAnswered(s) && knowledgeOptions(s).length > 0 },
  { id: 'S3.5e', stage: 3, kind: 'bestTopics', when: (s) => tooMany(s, 'topics') && !choseEarly(s, 'topics') },
  { id: 'S3.5c', stage: 3, kind: 'scenario', scenario: 0, when: hasKit },
  { id: 'S3.5d', stage: 3, kind: 'scenario', scenario: 1, when: hasKit },
  { id: 'S3.6', stage: 3, kind: 'skillList' },
  // 4 Education: S4.1 to S4.4 repeat for each school
  { id: 'S4.1', stage: 4, kind: 'eduLevel', per: 'education' },
  { id: 'S4.2', stage: 4, kind: 'eduSchool', per: 'education', when: (s, i) => Boolean(s.education[i]?.levelId) },
  { id: 'S4.3', stage: 4, kind: 'eduStatus', per: 'education', when: (s, i) => Boolean(s.education[i]?.levelId) },
  { id: 'S4.4', stage: 4, kind: 'eduAnother', per: 'education', when: (s, i) => Boolean(s.education[i]?.levelId) },
  // 5 Languages and Certifications
  { id: 'S5.1', stage: 5, kind: 'languages' },
  { id: 'S5.2', stage: 5, kind: 'languageLadder', when: (s) => s.languages.length > 0 },
  { id: 'S5.3', stage: 5, kind: 'certificates' },
  // 6 Profile
  lesson('L8', 6),
  { id: 'S6.1', stage: 6, kind: 'intro1' },
  { id: 'S6.2', stage: 6, kind: 'intro2' },
  { id: 'S6.3', stage: 6, kind: 'introReview' },
  // 7 Download
  lesson('L7', 7),
  { id: 'S7.1', stage: 7, kind: 'checklist' },
  { id: 'S7.2', stage: 7, kind: 'download' },
];

/** The steps the journey uses. */
export const STEPS: StepDef[] = ALL_STEPS.filter((s) => (LESSONS_ON || s.kind !== 'lesson') && (INTROS_ON || (s.kind !== 'workIntro' && s.kind !== 'skillsIntro')));

/** Screens that ask nothing: they are left out of "3 small steps left". */
export const asksNothing = ({ kind }: StepDef) => kind === 'lesson' || kind === 'workIntro' || kind === 'skillsIntro';

export const stepById = Object.fromEntries(STEPS.map((s) => [s.id, s])) as Record<string, StepDef>;

/** A placeholder item ID: the step creates the experience or school when the user answers. */
export const NEW_ITEM = 'new';
