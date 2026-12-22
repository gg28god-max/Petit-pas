import { isAppLocale, type AppLocale } from './routing';

/**
 * The language for "/": the saved app language first, then the browser's, then English (SDD section 4).
 * `saved` is the raw value of localStorage "petit-pas:state" ({ state, version } from Zustand persist).
 */
export function pickStartLocale(saved: string | null, browserLanguages: readonly string[]): AppLocale {
  if (saved) {
    try {
      const uiLocale: unknown = JSON.parse(saved)?.state?.settings?.uiLocale;
      if (isAppLocale(uiLocale)) return uiLocale;
    } catch {
      // Broken data is handled by the store later. Here we just ignore it.
    }
  }
  for (const language of browserLanguages) {
    const base = language.toLowerCase().split('-')[0];
    if (base === 'fr') return 'fr';
    if (base === 'en') return 'en';
  }
  return 'en';
}
