import type { Lang } from '@/store/schema';

/** Each language named in itself (an autonym), so it reads the same in both app languages. */
export const LOCALE_NAMES: Record<Lang, string> = {
  en: 'English',
  fr: 'Français',
};
