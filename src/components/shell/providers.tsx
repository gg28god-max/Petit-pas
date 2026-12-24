'use client';

import { MotionConfig } from 'motion/react';
import { useLocale } from 'next-intl';
import { type ReactNode, useEffect } from 'react';
import { isAppLocale } from '@/i18n/routing';
import { useSound } from '@/lib/sound/use-sound';
import { onStorageProblem, STATE_KEY, storageAvailable } from '@/lib/storage/safe-storage';
import { isEcho, useStore } from '@/store/store';
import { useUi } from '@/store/ui-store';

/** Storage notices (SDD section 8.7) and two open tabs kept in step (SDD section 8.5). */
function useStorageWatch() {
  const hydrated = useStore((state) => state.hydrated);
  useEffect(() => {
    if (!hydrated) return;
    const { showNotice } = useUi.getState();
    if (!storageAvailable()) showNotice('notice_private');
    if (useStore.getState().recoveredFromBroken) showNotice('notice_broken');
    const stop = onStorageProblem(() => showNotice('notice_full'));
    // Another tab saved: read its data (the newest save wins) and say so.
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STATE_KEY || event.newValue === null || isEcho(event.newValue)) return;
      void useStore.persist.rehydrate();
      showNotice('notice_other_tab');
    };
    window.addEventListener('storage', onStorage);
    return () => {
      stop();
      window.removeEventListener('storage', onStorage);
    };
  }, [hydrated]);
}

/** Reads saved data once in the browser, then keeps the app language in step with the address. */
function useStoreSetup() {
  const locale = useLocale();
  const hydrated = useStore((state) => state.hydrated);

  // Not only on the first load: while developing, a code change can replace the store under an open page,
  // and the new one is empty until it reads the saved data again.
  useEffect(() => {
    if (!hydrated) void useStore.persist.rehydrate();
  }, [hydrated]);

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
  useStorageWatch();
  useSound(); // keeps the sound engine in step with the settings
  const motion = useStore((state) => state.settings.motion);
  const calm = useStore((state) => state.settings.calmMode);

  useEffect(() => {
    document.documentElement.dataset.calm = calm ? 'on' : 'off';
  }, [calm]);

  // "system" follows the device; "reduced" always reduces (SDD section 14). Motion's default ignores both.
  return <MotionConfig reducedMotion={motion === 'reduced' ? 'always' : 'user'}>{children}</MotionConfig>;
}
