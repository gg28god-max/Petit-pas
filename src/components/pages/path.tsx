'use client';

import { useEffect, useState } from 'react';
import { NextStepBar, Roadmap, showStop, useRoad } from '@/components/journey/roadmap';
import { useMarketT } from '@/i18n/use-market-t';
import type { Stage } from '@/lib/journey/steps';

/** The roadmap, on its own screen: the road, where each stop opens to say what it is, and one bar that leads to the next step. */
export function Path() {
  const t = useMarketT();
  const { here } = useRoad();
  // The open stop: the next step, until the person taps another or closes it (null).
  const [tapped, setTapped] = useState<Stage | null>();
  const picked = tapped === undefined ? here : tapped;

  useEffect(() => {
    // Open with the next step in view, not at the top of a long road.
    showStop(document.querySelector('main [aria-current="step"]')?.closest('li'));
    // Next.js keeps this page in memory after leaving it (cacheComponents) and runs this clean-up when it
    // hides the page. So coming back always starts on the next step, not on an old pick.
    return () => setTapped(undefined);
  }, []);

  return (
    <main id="main" className="flex min-h-[calc(100dvh-var(--bar))] flex-col">
      <div className="mx-auto w-full max-w-md flex-1 px-6 pt-8 pb-12">
        <h1 className="mb-8 text-center text-2xl">{t('app.your_path')}</h1>
        <Roadmap picked={picked} onPick={setTapped} />
      </div>
      <div className="under-bar sticky bottom-0 z-20 flat:static bg-popover [--over:0_-12px_24px_-14px_rgb(0_0_0/0.9)] [--under:var(--color-popover)]">
        <NextStepBar />
      </div>
    </main>
  );
}
