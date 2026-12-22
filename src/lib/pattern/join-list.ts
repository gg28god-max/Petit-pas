import type { Lang } from '@/content/types';

/**
 * "A, B and C" / « A, B et C », with no comma before "and" or « et » (SDD section 7.3).
 * Written by hand because Intl.ListFormat adds a comma before "and" in some English settings.
 */
export function joinList(items: readonly string[], lang: Lang): string {
  const list = items.filter((item) => item.length > 0);
  if (list.length <= 1) return list[0] ?? '';
  const and = lang === 'en' ? 'and' : 'et';
  return `${list.slice(0, -1).join(', ')} ${and} ${list[list.length - 1]}`;
}
