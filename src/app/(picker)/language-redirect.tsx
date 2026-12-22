'use client';

import { useEffect } from 'react';
import { pickStartLocale } from '@/i18n/pick-start-locale';

export function LanguageRedirect() {
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem('petit-pas:state');
    } catch {
      // Storage blocked: fall back to the browser language.
    }
    const locale = pickStartLocale(saved, navigator.languages ?? [navigator.language]);
    window.location.replace(`/${locale}${window.location.hash}`);
  }, []);
  return null;
}
