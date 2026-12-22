'use client';

import { ArrowLeft } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useRef } from 'react';
import { FolioSays } from '@/components/folio/folio-says';
import type { FolioMood } from '@/components/folio/folio';
import { Button } from '@/components/ui/button';

type StepFrameProps = {
  /** Changes for every step, so the step animates in and focus moves to the question. */
  stepKey: string;
  question: string;
  mood?: FolioMood;
  folds?: number;
  /** 0 to 1 progress through the stage. Shown as a bar with real text for screen readers. */
  progress: number;
  progressLabel: string;
  onBack?: () => void;
  onContinue?: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  children: ReactNode;
};

/**
 * The frame every step uses (SDD section 5): progress, Folio asking the question, the step itself,
 * and Back / Continue. A new step slides 24 px and fades in over 200 ms, or just fades with reduced motion.
 */
export function StepFrame({
  stepKey,
  question,
  mood = 'thinking',
  folds = 0,
  progress,
  progressLabel,
  onBack,
  onContinue,
  continueLabel,
  continueDisabled,
  children,
}: StepFrameProps) {
  const t = useTranslations('common');
  const reduce = useReducedMotionConfig();
  const questionRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  // Move focus to the new question on step change (not on first load), so keyboard and screen reader users follow.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    questionRef.current?.focus();
  }, [stepKey]);

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-66px)] w-full max-w-2xl flex-col gap-6 px-4 pt-4 pb-6">
      <div className="flex items-center gap-3">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          aria-valuetext={progressLabel}
          aria-label={progressLabel}
          className="h-4 flex-1 overflow-hidden rounded-pill border-2 border-ink bg-white"
        >
          <motion.div
            className="h-full bg-mint"
            initial={false}
            animate={{ width: `${Math.max(4, progress * 100)}%` }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={stepKey}
          className="flex flex-1 flex-col gap-6"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
          transition={{ duration: reduce ? 0.15 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <FolioSays mood={mood} folds={folds} size={96} live={false}>
            <h1 ref={questionRef} tabIndex={-1} className="text-question font-semibold outline-none">
              {question}
            </h1>
          </FolioSays>
          <div className="flex flex-1 flex-col">{children}</div>
        </motion.div>
      </AnimatePresence>

      <nav className="sticky bottom-0 -mx-4 flex items-center justify-between gap-3 border-t-2 border-ink bg-paper px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {onBack ? (
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft aria-hidden="true" />
            {t('back')}
          </Button>
        ) : (
          <span />
        )}
        {onContinue ? (
          <Button size="lg" onClick={onContinue} disabled={continueDisabled}>
            {continueLabel ?? t('continue')}
          </Button>
        ) : null}
      </nav>
    </div>
  );
}
