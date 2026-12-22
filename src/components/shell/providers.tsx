'use client';

import { MotionConfig } from 'motion/react';
import { useLocale } from 'next-intl';
import { type ReactNode, useEffect } from 'react';
import { isAppLocale } from '@/i18n/routing';
import { useSound } from '@/lib/sound/use-sound';
import { useStore } from '@/store/store';

/** Reads saved data once in the browser, then keeps the app language in step with the address. */
function useStoreSetup() {
  const locale = useLocale();
  const hydrated = useStore((state) => state.hydrated);

  useEffect(() => {
    void useStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (!hydrated || !isAppLocale(locale)) return;
    // A marker that the page is interactive and saved data is loaded (browser tests wait for it).
    document.documentElement.dataset.ready = 'true';
    const { settings, fromSave, setSetting } = useStore.getState();
    // The address wins: someone who opens /fr wants French screens.
    if (settings.uiLocale !== locale) setSetting('uiLocale', locale);
    // On a first visit the CV starts in the same language. After that it is its own setting (R-32).
    if (!fromSave && settings.cvLocale !== locale) setSetting('cvLocale', locale);
  }, [hydrated, locale]);
}

export function Providers({ children }: { children: ReactNode }) {
  useStoreSetup();
  useSound(); // keeps the sound engine in step with the settings
  const motion = useStore((state) => state.settings.motion);
  const calm = useStore((state) => state.settings.calmMode);

  useEffect(() => {
    document.documentElement.dataset.calm = calm ? 'on' : 'off';
  }, [calm]);

  // "system" follows the device; "reduced" always reduces (SDD section 14). Motion's default ignores both.
  return <MotionConfig reducedMotion={motion === 'reduced' ? 'always' : 'user'}>{children}</MotionConfig>;
}
