'use client';

import { useEffect, useState } from 'react';
import { Roadmap, StageCard, useRoad } from '@/components/journey/roadmap';
import { useMarketT } from '@/i18n/use-market-t';
import type { Stage } from '@/lib/journey/steps';

/** The roadmap, on its own screen: the road, and one bar at the foot about the stop you picked. */
export function Path() {
  const t = useMarketT();
  const { here } = useRoad();
  // The step the bar shows: the next one, until the person taps another.
  const [tapped, setTapped] = useState<Stage | null>(null);
  const picked = tapped ?? here;

  useEffect(() => {
    // Open with the next step in view, not at the top of a long road.
    document.querySelector('main [aria-current="step"]')?.scrollIntoView({ block: 'center' });
    // Next.js keeps this page in memory after leaving it (cacheComponents) and runs this clean-up when it
    // hides the page. So coming back always starts on the next step, not on an old pick.
    return () => setTapped(null);
  }, []);

  return (
    <main id="main" className="flex min-h-[calc(100dvh-var(--bar))] flex-col">
      <div className="mx-auto w-full max-w-md flex-1 px-6 pt-8 pb-12">
        <h1 className="mb-8 text-center text-2xl">{t('app.your_path')}</h1>
        <Roadmap picked={picked} onPick={setTapped} />
      </div>
      <div className="sticky bottom-0 z-20 bg-popover shadow-[0_-12px_24px_-14px_rgb(0_0_0/0.9)]">
        <StageCard picked={picked} />
      </div>
    </main>
  );
}
