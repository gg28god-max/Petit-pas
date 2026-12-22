'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useCallback } from 'react';
import type { Market } from '@/store/schema';
import { useStore } from '@/store/store';

/**
 * Which message key to use. In French, outside Canada (France and "somewhere else"), a sibling key
 * ending in __FR holds the France wording when it differs (SDD section 6.2).
 */
export function pickMarketKey(key: string, locale: string, market: Market, has: (key: string) => boolean): string {
  if (locale === 'fr' && market !== 'CA') {
    const variant = `${key}__FR`;
    if (has(variant)) return variant;
  }
  return key;
}

/** Any message key, checked against messages/en.json. */
type MessageKey = Parameters<ReturnType<typeof useTranslations>>[0];
type Values = Record<string, string | number | Date>;
type LooseT = { (key: string, values?: Values): string; has(key: string): boolean };

/** Like useTranslations(), but uses the France wording when the market calls for it. */
export function useMarketT() {
  const t = useTranslations() as unknown as LooseT;
  const locale = useLocale();
  const market = useStore((state) => state.settings.market);
  return useCallback(
    (key: MessageKey, values?: Values) => t(pickMarketKey(key, locale, market, (k) => t.has(k)), values),
    [t, locale, market],
  );
}
