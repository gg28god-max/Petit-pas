import type { CvState } from '@/store/schema';

/** Saves what the person decided about a skill. A new one goes last. */
export function decide(d: CvState, skillId: string, status: 'added' | 'notNow') {
  const found = d.skills.find((s) => s.skillId === skillId);
  if (found) found.status = status;
  else d.skills.push({ skillId, status, order: Math.max(-1, ...d.skills.map((s) => s.order)) + 1 });
}

/** One tap puts a skill on the CV, another takes it off. Taken off is not a "no": it can be offered again on the skill list. */
export function toggleSkill(d: CvState, skillId: string) {
  if (d.skills.some((s) => s.skillId === skillId && s.status === 'added')) d.skills = d.skills.filter((s) => s.skillId !== skillId);
  else decide(d, skillId, 'added');
}
