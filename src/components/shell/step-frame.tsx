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
  /** Above the step: the progress bar on the journey. */
  top?: ReactNode;
  /** The stage's name or interactive stage pill, under the progress bar. */
  place?: ReactNode;
  /** Optional expandable panel directly beneath the progress header (e.g. section checklist). */
  panel?: ReactNode;
  /** At the end of the progress row: the "Your CV" button. */
  corner?: ReactNode;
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
 * The frame every step uses (SDD section 5): back and progress, Folio asking the question, the step itself,
 * then the ways out and Continue. A new step slides 24 px and fades in over 200 ms, or just fades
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
  place,
  panel,
  corner,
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
    <div className="flex min-h-[calc(100dvh-var(--bar,66px))] w-full flex-col px-4 pt-3 sm:px-8 lg:pt-8">
      {/* One quiet row: back, how far you are, your CV. */}
      <div className="flex min-h-12 items-center gap-3">
        {onBack ? (
          <Button variant="ghost" size="icon" aria-label={t('back')} title={t('back')} onClick={onBack} className="-ml-3">
            <ArrowLeft aria-hidden="true" className="size-6" />
          </Button>
        ) : null}
        {top}
        {corner}
      </div>
      {place || left ? (
        <div className="mt-1 flex items-center justify-between gap-3 text-sm font-semibold text-muted-foreground">
          <div className="min-w-0 flex-1">{typeof place === 'string' ? <p>{place}</p> : place}</div>
          <p aria-live="polite" className="shrink-0">
            {left ? t('left_small', { n: left }) : null}
          </p>
        </div>
      ) : null}
      {panel}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={stepKey}
          id="step"
          className="mt-6 flex flex-1 flex-col gap-8 pb-6 sm:mt-10"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
          transition={{ duration: reduce ? 0.15 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {/* Folio asks the question: the character on the left, the words in a bubble on the stage's own
              gradient. It is the one bright thing above the answers. White text: 4.5:1 or more. */}
          <div className="flex items-end gap-4 sm:gap-6">
            <Folio mood={mood} folds={folds} bird={bird} size={96} className="size-16 sm:size-28" />
            <div className="bg-stage relative mb-2 min-w-0 flex-1 rounded-panel px-5 py-4 text-white shadow-float before:absolute before:bottom-5 before:-left-1.5 before:size-4 before:rotate-45 before:bg-[var(--stage-from)] sm:mb-4 sm:px-7 sm:py-6">
              <h1 ref={questionRef} tabIndex={-1} className="text-xl leading-snug outline-none sm:text-question">
                {question}
              </h1>
              {hint ? <div className="mt-1.5 text-base font-medium text-white">{hint}</div> : null}
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-4">{children}</div>
        </motion.div>
      </AnimatePresence>

      {/* Other ways out on the left, the main action on the right (under each other on phones). */}
      {hasWays || onContinue ? (
        <div className="sticky bottom-0 z-20 -mx-4 flex flex-col gap-1 bg-linear-to-t from-background from-75% to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] sm:mx-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-0 lg:pb-8">
          <div className="flex flex-wrap items-center justify-center gap-x-1 sm:-ml-4">
            {ways}
            {onSkip ? (
              <Button variant="ghost" size="sm" onClick={onSkip}>
                {skipLabel ?? t('skip_for_now')}
              </Button>
            ) : null}
          </div>
          {onContinue ? (
            <Button size="lg" onClick={onContinue} disabled={continueDisabled} className="w-full sm:w-auto sm:min-w-44">
              {continueLabel ?? t('continue')}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
