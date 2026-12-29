'use client';

import { useLocale } from 'next-intl';
import { useCallback } from 'react';
import { pick } from '@/content/pick';
import type { Lang, T } from '@/content/types';
import { frScreen } from '@/lib/typography';
import { useStore } from '@/store/store';

/** Content text for the app's screens: app language, France wording where the market calls for it, screen typography. */
export function useSay() {
  const ui = useLocale() as Lang;
  const market = useStore((s) => s.settings.market);
  return useCallback((t: T) => (ui === 'fr' ? frScreen(pick(t, 'fr', market)) : pick(t, 'en', market)), [ui, market]);
}
