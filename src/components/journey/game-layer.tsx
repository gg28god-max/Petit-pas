'use client';

import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { FolioSays } from '@/components/folio/folio-says';
import { Button } from '@/components/ui/button';
import { useMarketT } from '@/i18n/use-market-t';
import { useStore } from '@/store/store';
import { useUi } from '@/store/ui-store';

/**
 * Points, streaks and milestones (SDD 9.3, R-42 to R-48). Calm mode hides all of it (R-47).
 * Confetti only once, at milestone 4, and never with reduced motion.
 */
export function GameLayer() {
  const t = useMarketT();
  const reduce = useReducedMotionConfig();
  const calm = useStore((s) => s.settings.calmMode);
  const confettiShown = useStore((s) => s.progress.confettiShown);
  const folds = useStore((s) => [1, 2, 3, 4, 5, 6].filter((n) => s.progress.completed.includes(`stage-${n}`)).length);
  const toast = useUi((s) => s.toast);
  const celebrate = useUi((s) => s.celebrate);

  // A toast goes away by itself after a short while. It is never the only way to learn anything.
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => useUi.setState({ toast: null }), 1800);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (celebrate?.milestone !== 4 || calm || confettiShown) return;
    useStore.getState().apply((d) => {
      d.progress.confettiShown = true;
    });
    if (reduce) return;
    void import('canvas-confetti').then(({ default: confetti }) =>
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.7 }, colors: ['#5865f2', '#ffc93c', '#3ddc97', '#62c6ff', '#ff8a73'], disableForReducedMotion: true }),
    );
  }, [celebrate, calm, confettiShown, reduce]);

  if (calm) return null;

  const milestoneKey = celebrate ? (`folio.milestone_${celebrate.milestone}` as 'folio.milestone_1') : null;

  return (
    <>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center">
        <AnimatePresence>
          {toast ? (
            <motion.p
              key={toast.id}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="on-light rounded-pill bg-sunny px-4 py-1.5 font-heading text-lg font-semibold"
            >
              {toast.text}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {milestoneKey && celebrate ? (
          <motion.div
            key={celebrate.id}
            role="status"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed inset-x-3 bottom-40 z-50 mx-auto flex max-w-md flex-col items-start gap-2 stage-7 bg-stage rounded-panel p-4 shadow-float"
          >
            <p className="font-heading text-sm font-semibold tracking-wide uppercase">{t('journey.milestone')}</p>
            <FolioSays mood={celebrate.milestone >= 2 ? 'proud' : 'happy'} folds={folds} bird={celebrate.milestone === 4} celebrate size={64} live={false}>
              {t(milestoneKey)}
            </FolioSays>
            <Button size="sm" className="self-end" onClick={() => useUi.getState().setCelebrate(null)}>
              {t('app.close')}
            </Button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
