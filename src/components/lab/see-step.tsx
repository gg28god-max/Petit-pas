'use client';

import { useEffect } from 'react';
import { useRouter } from '@/i18n/navigation';
import { sampleAt } from '@/lib/lab/sample';
import { useStore } from '@/store/store';

const PAGES = ['/play', '/path', '/cv'] as const;

/** Reads ?at=S2.4b&job=support&page=/play, loads the sample CV and goes there. &show=lines-1 scrolls to that part of the page. */
export function SeeStep() {
  const router = useRouter();
  const hydrated = useStore((s) => s.hydrated);
  useEffect(() => {
    if (!hydrated) return;
    const q = new URLSearchParams(window.location.search);
    const sample = sampleAt(q.get('at') ?? 'S2.1', q.get('job') ?? undefined, Number(q.get('jobs') ?? 1));
    if (sample) {
      const { settings } = useStore.getState();
      useStore.getState().replace({ ...sample, settings });
    }
    const page = PAGES.find((p) => p === q.get('page')) ?? '/play';
    const show = q.get('show');
    router.replace(page !== '/play' && show && /^[\w-]+$/.test(show) ? `${page}#${show}` : page);
  }, [hydrated, router]);
  return null;
}
