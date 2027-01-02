import { roleById } from '@/content/roles';
import { pickEn, pickFr } from '@/content/pick';
import type { Lang, Market } from '@/content/types';
import { specialtyOf } from '@/lib/kits';
import type { Experience } from '@/store/schema';

/** The job title as the CV shows it. `otherLang`: it was typed in the other language (R-39). */
export function roleTitle(exp: Experience, lang: Lang, market: Market): { title: string; otherLang?: boolean } {
  const own = Boolean(exp.customTitle?.en?.trim() || exp.customTitle?.fr?.trim());
  if (exp.roleId && !own) {
    const role = specialtyOf(exp) ?? roleById(exp.roleId, exp.decks);
    if (role) return { title: lang === 'en' ? pickEn(role.en, market) : pickFr(role.fr[exp.titleForm], market) };
  }
  const typed = exp.customTitle;
  if (typed?.[lang]?.trim()) return { title: typed[lang].trim() };
  const other = typed?.[lang === 'en' ? 'fr' : 'en']?.trim();
  if (other) return { title: other, otherLang: true };
  return { title: '' };
}

/** For sorting: the latest job has the highest number. */
export const dateKey = (e: Experience) => (e.current ? 999999 : (e.end ?? e.start) ? ((e.end ?? e.start)!.year * 100 + ((e.end ?? e.start)!.month ?? 0)) : 0);
