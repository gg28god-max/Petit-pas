'use client';

import { ArrowLeft } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useRef } from 'react';
import { Folio, type FolioMood } from '@/components/folio/folio';
import { Button } from '@/components/ui/button';

type StepFrameProps = {
  /** Changes for every step, so the step animates in and focus moves to the question. */
  stepKey: string;
  question: string;
  /** A short line under the question (help, "There's no wrong answer"). */
  hint?: ReactNode;
  mood?: FolioMood;
  folds?: number;
  bird?: boolean;
  /** Above the step: the path (stages) on the journey. */
  top?: ReactNode;
  /** Steps left in this stage, shown as "2 quick taps left" (R-05). */
  left?: number;
  onBack?: () => void;
  /** "Skip for now" (R-03). */
  onSkip?: () => void;
  skipLabel?: string;
  /** Other ways out: "None of these", "I'm not sure", "I know this, skip". */
  ways?: ReactNode;
  onContinue?: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  children: ReactNode;
};

/**
 * The frame every step uses (SDD section 5): the path, Folio asking the question, the step itself,
 * the ways out, and Back / Continue. A new step slides 24 px and fades in over 200 ms, or just fades
 * with reduced motion. Focus moves to the question, so keyboard and screen reader users follow.
 */
export function StepFrame({
  stepKey,
  question,
  hint,
  mood = 'thinking',
  folds = 0,
  bird,
  top,
  left,
  onBack,
  onSkip,
  skipLabel,
  ways,
  onContinue,
  continueLabel,
  continueDisabled,
  children,
}: StepFrameProps) {
  const t = useTranslations('common');
  const reduce = useReducedMotionConfig();
  const questionRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    questionRef.current?.focus();
  }, [stepKey]);

  const hasWays = Boolean(onSkip || ways);

  return (
    <div className="flex min-h-[calc(100dvh-66px)] w-full flex-col gap-5 px-4 pt-4 pb-0">
      {top}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={stepKey}
          id="step"
          className="flex flex-1 flex-col gap-5"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
          transition={{ duration: reduce ? 0.15 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {/* The question on the stage's own gradient, like a Discord feature card. Folio peeks over
              the top edge, as Discord's characters overlap their cards. White text: 4.5:1 or more. */}
          <div className="bg-stage relative mt-14 rounded-panel px-5 pt-6 pb-5 text-white shadow-float sm:px-7 sm:pt-7 sm:pb-6">
            <Folio mood={mood} folds={folds} bird={bird} size={96} className="absolute -top-16 right-3 drop-shadow-[0_8px_12px_rgb(0_0_0/0.45)]" />
            <h1 ref={questionRef} tabIndex={-1} className="text-question pr-2 outline-none">
              {question}
            </h1>
            {hint ? <div className="mt-2 text-base font-medium text-white">{hint}</div> : null}
          </div>
          <div className="flex flex-1 flex-col gap-4">{children}</div>
        </motion.div>
      </AnimatePresence>

      <div className="sticky bottom-0 z-20 -mx-4 flex flex-col gap-2 bg-background/90 px-4 shadow-[0_-12px_24px_-14px_rgb(0_0_0/0.9)] backdrop-blur-md pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {hasWays || left ? (
          <div className="flex flex-wrap items-center justify-center gap-x-2">
            {ways}
            {onSkip ? (
              <Button variant="ghost" size="sm" onClick={onSkip}>
                {skipLabel ?? t('skip_for_now')}
              </Button>
            ) : null}
            {left ? (
              <p aria-live="polite" className="w-full text-center text-sm font-semibold text-muted-foreground sm:w-auto">
                {t('left_small', { n: left })}
              </p>
            ) : null}
          </div>
        ) : null}
        <nav className="flex items-center justify-between gap-3">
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
    </div>
  );
}
