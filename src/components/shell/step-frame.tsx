'use client';

import { ArrowLeft, Check } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Folio, type FolioMood } from '@/components/folio/folio';
import { FolioCoachCard } from '@/components/folio/folio-coach';
import { Button } from '@/components/ui/button';
import type { FolioCoachContent } from '@/lib/journey/folio-coach';
import { cn } from '@/lib/utils';
import { MoreBelow } from './more-below';

type StepFrameProps = {
  /** Changes for every step, so the step animates in and focus moves to the question. */
  stepKey: string;
  question: string;
  /** A small line above the question: the type of skill it asks about, and what that means where there is room (R-89). */
  about?: { name: string; means: string };
  /** Good news about the CV, above the question (R-97). Journey reads it out to screen readers. */
  win?: string;
  /** A short line under the question (help, "There's no wrong answer"). */
  hint?: ReactNode;
  mood?: FolioMood;
  folds?: number;
  bird?: boolean;
  /** The person just achieved something. The only time Folio moves (R-96). */
  achieved?: boolean;
  /** Above the step: the progress bar on the journey. */
  top?: ReactNode;
  /** Under the progress bar: what is left and what comes next, or the part of the CV on smaller screens. */
  place?: ReactNode;
  /** "3 small steps left · Next: Skills", read out by screen readers on every screen size (R-05). */
  left?: string;
  onBack?: () => void;
  /** "Skip for now" (R-03). */
  onSkip?: () => void;
  skipLabel?: string;
  /** Other ways out: "None of these", "I'm not sure", "I know this, skip". */
  ways?: ReactNode;
  /** Optional on-demand recruiter tip, example, cheer & local read-aloud opened when clicking Folio. */
  coach?: FolioCoachContent;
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
const LONG = 60;

/** « voulez-vous » stays on one line where there is room: a break after the hyphen is hard to read in big letters. */
const keepTogether = (text: string) =>
  text.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="@md:whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );

export function StepFrame({
  stepKey,
  question,
  about,
  win,
  hint,
  mood = 'thinking',
  folds = 0,
  bird,
  achieved,
  top,
  place,
  left,
  onBack,
  onSkip,
  skipLabel,
  ways,
  coach,
  onContinue,
  continueLabel,
  continueDisabled,
  children,
}: StepFrameProps) {
  const t = useTranslations('common');
  const reduce = useReducedMotionConfig();
  const questionRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const coachId = useId();
  const aboutId = useId();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const coachOpen = Boolean(coach && openKey === stepKey);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    questionRef.current?.focus();
  }, [stepKey]);

  const hasWays = Boolean(onSkip || ways);

  return (
    <div className="flex min-h-[calc(100dvh-var(--bar,66px))] w-full flex-col px-4 pt-3 sm:px-8 lg:pt-8 mid:pt-5 short:pt-2 lg:short:pt-3.5">
      {/* One quiet row: back, and how far you are or the name of the section. */}
      <div className="lg:@container">
        <div className="flex min-h-12 items-center gap-3 lg:gap-1.5">
          {onBack ? (
            <Button variant="ghost" size="icon" aria-label={t('back')} title={t('back')} onClick={onBack} className="-ml-4">
              <ArrowLeft aria-hidden="true" className="size-6" />
            </Button>
          ) : null}
          {top}
        </div>
        {place ? <div className="mt-1 min-w-0 text-sm font-semibold text-muted-foreground short:mt-0 lg:mt-2 lg:short:mt-1">{typeof place === 'string' ? <p>{place}</p> : place}</div> : null}
      </div>
      <p aria-live="polite" className="sr-only">
        {left}
      </p>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={stepKey}
          id="step"
          className="mt-6 flex flex-1 flex-col gap-8 pb-6 sm:mt-8 mid:mt-5 short:mt-2 short:gap-4 lg:short:mt-6 short:pb-2"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
          transition={{ duration: reduce ? 0.15 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {/* Folio asks the question: the character on the left, the words in a bubble on the stage's own
              gradient. It is the one bright thing above the answers, and its words are the largest on the page (R-87). White text: 4.5:1 or more. */}
          {/* The sizes follow the room there is, so it still fits when the menu and the CV are both beside it. */}
          <div className="@container">
            <div className="flex items-end gap-4 sm:@md:gap-6 short:gap-4">
              {/* Folio's picture has a little air on its left. Moved by that much, it stands on the same edge as the rest (R-88). */}
              {coach ? (
                <button
                  type="button"
                  aria-expanded={coachOpen}
                  aria-controls={coachId}
                  aria-label={coach.triggerLabel}
                  title={coach.title}
                  onClick={() => setOpenKey((cur) => (cur === stepKey ? null : stepKey))}
                  className="group relative shrink-0 -translate-x-[5%] cursor-pointer rounded-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  <Folio key={win} mood={win && !bird ? 'happy' : mood} folds={folds} bird={bird} celebrate={achieved || Boolean(win)} size={96} className="size-16 sm:@md:size-32 mid:size-28! short:size-20! tiny:size-16!" />
                </button>
              ) : (
                <Folio key={win} mood={win && !bird ? 'happy' : mood} folds={folds} bird={bird} celebrate={achieved || Boolean(win)} size={96} className="size-16 -translate-x-[5%] sm:@md:size-32 mid:size-28! short:size-20! tiny:size-16!" />
              )}
              <div className="bg-stage relative mb-2 flex min-w-0 flex-1 flex-col justify-center rounded-panel px-5 py-5 text-white shadow-float before:absolute before:bottom-5 before:-left-1.5 before:size-4 before:rotate-45 before:bg-[var(--stage-from)] sm:@md:mb-4 sm:@md:min-h-40 sm:@md:px-8 sm:@md:py-7 mid:min-h-0! mid:py-5! short:mb-1! short:px-6! short:py-4! tiny:py-3!">
                {win ? (
                  <p data-win aria-hidden="true" className="mb-2 flex items-start gap-2 text-base leading-snug font-semibold text-white short:mb-1">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white text-blurple-dark">
                      <Check className="size-3.5" strokeWidth={3.5} />
                    </span>
                    {win}
                  </p>
                ) : null}
                {about ? (
                  <p id={aboutId} className="mb-1 text-sm font-semibold text-white sm:@md:text-base mid:text-sm! short:mb-0">
                    {about.name}
                    <span className="hidden sm:@md:inline"> · {about.means}</span>
                  </p>
                ) : null}
                <h1 ref={questionRef} tabIndex={-1} aria-describedby={about ? aboutId : undefined} className={cn(
                    'text-xl leading-tight text-balance outline-none @xs:text-2xl short:text-2xl! tiny:text-xl!',
                    // A long question goes one size down, so it never pushes the answers away.
                    typeof question === 'string' && question.length > LONG ? 'sm:@md:text-3xl mid:@md:text-[1.625rem]' : 'sm:@md:text-[2rem] sm:@xl:text-4xl mid:@md:text-[1.875rem]',
                  )}
                >
                  {typeof question === 'string' ? keepTogether(question) : question}
                </h1>
                {hint ? <div className="mt-2 text-base font-medium text-pretty text-white sm:@md:text-xl mid:text-base! short:mt-1">{hint}</div> : null}
              </div>
            </div>
          </div>
          {coach ? (
            <FolioCoachCard
              id={coachId}
              open={coachOpen}
              onClose={() => setOpenKey(null)}
              coach={coach}
            />
          ) : null}
          <div className="flex flex-1 flex-col gap-4">{children}</div>
        </motion.div>
      </AnimatePresence>

      {/* Other ways out on the left, the main action on the right (under each other on phones). */}
      {hasWays || onContinue ? (
        <div className="sticky bottom-0 z-20 -mx-4 flex flex-col gap-1 bg-linear-to-t from-background from-75% to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] sm:mx-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-0 lg:pb-8 short:pt-2 short:pb-2">
          <MoreBelow />
          <div className="flex flex-wrap items-center justify-center gap-x-1 sm:-ml-4 sm:justify-start">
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
