import type { Progress } from '@/store/schema';

// Points and progress (SDD section 9.3). Pure: change a draft of progress, return what to celebrate.

export const XP = { step: 10, lesson: 5, stage: 25 } as const;
const STREAK_GAP_MS = 10 * 60 * 1000;
export const STREAK_BADGES = [3, 5, 10];

export type Gain = { xp: number; streak?: number; milestone?: number; stageDone?: number };

const dayOf = (now: number) => new Date(now).toISOString().slice(0, 10);

export function onStep(p: Progress, now: number, xp: number = XP.step): Gain {
  p.xp += xp;
  p.streak = now - p.lastStepAt < STREAK_GAP_MS ? p.streak + 1 : 1;
  p.lastStepAt = now;
  const day = dayOf(now);
  if (p.lastDay !== day) {
    p.daysCount += 1;
    p.lastDay = day;
  }
  return { xp, streak: STREAK_BADGES.includes(p.streak) ? p.streak : undefined };
}

export function onMilestone(p: Progress, milestone: number): number | undefined {
  if (p.milestones.includes(milestone)) return undefined;
  p.milestones.push(milestone);
  return milestone;
}

/** Stage 1 → milestone 2, stage 3 → milestone 3, stage 7 → milestone 4 (PRD 5.2, R-46). */
export function milestoneForStage(stage: number): number | undefined {
  return ({ 1: 2, 3: 3, 7: 4 } as Record<number, number>)[stage];
}
