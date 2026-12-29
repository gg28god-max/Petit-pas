'use client';

import { motion, useReducedMotionConfig } from 'motion/react';
import { ClayIcon } from '@/components/icons/clay-icon';
import { ROAD_ICONS } from '@/components/icons/stage-icons';
import { StepFrame } from '@/components/shell/step-frame';
import { useMarketT } from '@/i18n/use-market-t';
import { cn } from '@/lib/utils';
import type { StepProps } from './types';

/** A highlighter for each part, light enough for dark text. */
const MARKER = ['#ffe08a', '#bfe6ff', '#b9f3d6'];
/** Pencil lines from a note to the paper, each a little different, as if drawn by hand. */
const LINE = ['M2 12 C16 5 30 17 50 11 M43 5 L51 11 L44 18', 'M2 11 C18 18 32 5 50 12 M43 6 L51 12 L43 18', 'M2 13 C14 6 34 8 50 12 M44 5 L51 12 L43 17'];

/**
 * One sheet of a CV, with a note beside each part. The notes are read at a glance: nothing to tap, and nothing hidden.
 * The highlighter goes over the parts once, in order. With a mouse, pointing at a part dims the others.
 */
function ConceptSheet({ stage }: { stage: 2 | 3 }) {
  const t = useMarketT();
  const reduce = useReducedMotionConfig() ?? false;

  return (
    <div className="@container">
      <motion.dl
        data-enough
        data-sheet
        className="relative cursor-default py-1.5 @lg:py-4 [&:has(>div:hover)>div:not(:hover)]:opacity-45"
        initial={{ opacity: 0, y: reduce ? 0 : 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0.15 : 0.35 }}
      >
        {/* The paper, with the same folded corner as Folio. On phones the notes are on it; with more room, they stand beside it. */}
        <span aria-hidden="true" className="absolute inset-0 bg-paper shadow-float [clip-path:polygon(0_0,calc(100%-1.75rem)_0,100%_1.75rem,100%_100%,0_100%)] @lg:left-[14.5rem]" />
        <span aria-hidden="true" className="absolute top-0 right-0 size-7 bg-[#d9cfbf] [clip-path:polygon(0_0,100%_100%,0_100%)]" />
        {([1, 2, 3] as const).map((n) => {
          const wait = 0.35 + (n - 1) * 0.55;
          return (
            <div key={n} className="group relative grid items-center gap-x-2 px-4 py-1.5 transition-opacity duration-200 @lg:grid-cols-[12.5rem_3rem_minmax(0,1fr)] @lg:py-5 @lg:pr-7.5 @lg:pl-0 mid:@lg:py-3 short:@lg:py-1.5">
              <dt className="flex items-center gap-2 text-base leading-snug font-semibold text-blurple-dark @lg:gap-3 @lg:text-lg @lg:text-white">
                <ClayIcon name={ROAD_ICONS[stage][n - 1]!} className="size-7 shrink-0 transition-transform duration-200 @lg:size-11 @lg:group-hover:-rotate-6 @lg:group-hover:scale-110" />
                <span className="min-w-0">
                  {t(`road.s${stage}_${n}`)}
                  {stage === 3 ? <span className="block text-base font-normal text-ink @lg:text-muted-foreground">{t(`road.s3_${n}_more`)}</span> : null}
                </span>
              </dt>
              <svg aria-hidden="true" viewBox="0 0 54 24" className="hidden w-12 @lg:block" fill="none" stroke={MARKER[n - 1]} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <motion.path d={LINE[n - 1]} initial={reduce ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.35, delay: wait }} />
              </svg>
              <dd className={cn('py-0.5 pr-1.5 text-ink @lg:pl-6', stage === 2 && n === 1 ? 'text-xl leading-snug font-bold' : 'text-lg leading-snug')}>
                <motion.span
                  className="box-decoration-clone rounded-sm bg-no-repeat px-1 py-0.5"
                  style={{ backgroundImage: `linear-gradient(${MARKER[n - 1]}, ${MARKER[n - 1]})` }}
                  initial={{ backgroundSize: reduce ? '100% 100%' : '0% 100%' }}
                  animate={{ backgroundSize: '100% 100%' }}
                  transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : wait + 0.2, ease: 'easeInOut' }}
                >
                  {t(`road_more.s${stage}_${n}_cv`)}
                </motion.span>
              </dd>
            </div>
          );
        })}
      </motion.dl>
    </div>
  );
}

/** S2.0 and S3.0: the three ideas of a section on one sheet of a CV, before its first question (R-93). It asks nothing. */
export function ConceptSheetStep({ entry, nav, frame }: StepProps) {
  const t = useMarketT();
  const work = entry.def.kind === 'workIntro';
  return (
    <StepFrame
      {...frame}
      onSkip={undefined}
      question={t(work ? 'questions.S2_0' : 'questions.S3_0')}
      hint={t(work ? 'journey.intro_work' : 'journey.intro_skills')}
      onContinue={() => nav.finish()}
    >
      <ConceptSheet stage={work ? 2 : 3} />
    </StepFrame>
  );
}
