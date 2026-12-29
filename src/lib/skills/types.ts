import type { StepKind } from '@/lib/journey/steps';

// The three types of skills people see, in the app and on the CV (PRD R-89).

export type SkillType = 'practical' | 'knowledge' | 'personal';

/** In the CV's order. */
export const SKILL_TYPES: SkillType[] = ['practical', 'knowledge', 'personal'];

/** Skill IDs start with their type: h. (tools and hard skills), k. (knowledge), s. (soft skills). */
export const typeOfSkill = (id: string): SkillType => (id.startsWith('k.') ? 'knowledge' : id.startsWith('s.') ? 'personal' : 'practical');

/** The questions that ask about one type. Its name stands above them. */
export const STEP_TYPE: Partial<Record<StepKind, SkillType>> = {
  pickTools: 'practical',
  bestTools: 'practical',
  toolGrid: 'practical',
  toolLadder: 'practical',
  pickCan: 'practical',
  pickTopics: 'knowledge',
  bestTopics: 'knowledge',
  knowledge: 'knowledge',
  pickStrong: 'personal',
  scenario: 'personal',
};
