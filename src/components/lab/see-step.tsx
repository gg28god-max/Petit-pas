'use client';

import { useEffect } from 'react';
import { Market } from '@/content/types';
import { useRouter } from '@/i18n/navigation';
import { sampleAt } from '@/lib/lab/sample';
import { useStore } from '@/store/store';

const PAGES = ['/play', '/path', '/cv'] as const;

/** Reads ?at=S2.4b&job=support&page=/play&market=US, loads the sample CV and goes there. &title=Android developer is a typed job title. &full=1 opens a pick list with too many picks. &show=lines-1 scrolls to that part of the page. */
export function SeeStep() {
  const router = useRouter();
  const hydrated = useStore((s) => s.hydrated);
  useEffect(() => {
    if (!hydrated) return;
    const q = new URLSearchParams(window.location.search);
    const sample = sampleAt(q.get('at') ?? 'S2.1', q.get('job') ?? undefined, Number(q.get('jobs') ?? 1), q.get('full') === '1', q.get('title') ?? undefined);
    if (sample) {
      const { settings } = useStore.getState();
      const market = Market.safeParse(q.get('market')).data ?? settings.market;
      useStore.getState().replace({ ...sample, settings: { ...settings, market } });
    }
    const page = PAGES.find((p) => p === q.get('page')) ?? '/play';
    const show = q.get('show');
    router.replace(page === '/cv' && show ? `${page}#${show}` : page);
    // This step is gone by the time the page is there, so the wait does not belong to it.
    let tries = 0;
    const look = () => {
      const part = show && document.getElementById(show);
      // A moment more: a step moves to its own top when it opens.
      if (part) window.setTimeout(() => part.scrollIntoView(), 500);
      else if (show && tries++ < 50) window.setTimeout(look, 100);
    };
    look();
  }, [hydrated, router]);
  return null;
}
