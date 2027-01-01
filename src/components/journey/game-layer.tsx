'use client';

import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { useStore } from '@/store/store';
import { useUi } from '@/store/ui-store';

/**
 * Points, streaks and confetti (SDD 9.3, R-42 to R-48). A finished section has its own party (section-party.tsx, R-97). Calm mode hides all of it (R-47).
 * Confetti only once, at milestone 4, and never with reduced motion.
 */
export function GameLayer() {
  const reduce = useReducedMotionConfig();
  const calm = useStore((s) => s.settings.calmMode);
  const confettiShown = useStore((s) => s.progress.confettiShown);
  const toast = useUi((s) => s.toast);
  const ready = useUi((s) => s.party?.stage === 7);

  // A toast goes away by itself after a short while. It is never the only way to learn anything.
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => useUi.setState({ toast: null }), 1800);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!ready || calm || confettiShown) return;
    useStore.getState().apply((d) => {
      d.progress.confettiShown = true;
    });
    if (reduce) return;
    void import('canvas-confetti').then(({ default: confetti }) =>
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.7 }, colors: ['#5865f2', '#ffc93c', '#3ddc97', '#62c6ff', '#ff8a73'], disableForReducedMotion: true }),
    );
  }, [ready, calm, confettiShown, reduce]);

  if (calm) return null;

  // In the top bar, or above the section's name on wide screens: never over the question, the bar or "Next".
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-3.5 z-50 flex justify-start px-3 sm:justify-center lg:top-1 lg:mid:top-0.5 lg:short:top-0.5">
      <AnimatePresence>
        {toast ? (
          <motion.p
            key={toast.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="on-light rounded-pill bg-sunny px-4 py-1.5 font-heading text-lg leading-tight font-semibold lg:py-1 lg:text-base lg:leading-tight lg:mid:py-0.5 lg:mid:text-sm lg:short:py-0 lg:short:text-sm"
          >
            {toast.text}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
