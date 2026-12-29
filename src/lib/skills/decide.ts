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

/** Puts these skills in this order. They share the places they already had, so the other skills stay where they are. */
export function arrangeSkills(d: CvState, ids: readonly string[]): void {
  const rows = ids.map((id) => d.skills.find((s) => s.skillId === id)).filter((s) => s !== undefined);
  const places = rows.map((s) => s.order).sort((a, b) => a - b);
  rows.forEach((s, i) => {
    if (i > 0 && places[i]! <= places[i - 1]!) places[i] = places[i - 1]! + 1;
    s.order = places[i]!;
  });
}
