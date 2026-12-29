'use client';

import { RotateCw } from 'lucide-react';
import { motion, useReducedMotionConfig } from 'motion/react';
import { useState } from 'react';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { ROAD_ICONS } from '@/components/icons/stage-icons';
import { StepFrame } from '@/components/shell/step-frame';
import { useMarketT } from '@/i18n/use-market-t';
import { useSound } from '@/lib/sound/use-sound';
import { cn } from '@/lib/utils';
import type { StepProps } from './types';

const EASE = [0.2, 0.8, 0.2, 1] as const;
const FACE = 'flex min-w-0 items-center gap-4 rounded-card px-4 py-2.5 [grid-area:1/1] [backface-visibility:hidden] @lg:flex-col @lg:justify-center @lg:p-5 @lg:text-center';

/**
 * One idea on a card: its drawing and name in front, one example behind. A tap flips it, another flips it back.
 * It is dealt in, then tips a little once, to show that it turns. With reduced motion, the faces just change.
 */
function ConceptCard({ stage, n, icon }: { stage: 2 | 3; n: 1 | 2 | 3; icon: ClayIconName }) {
  const t = useMarketT();
  const play = useSound();
  const reduce = useReducedMotionConfig() ?? false;
  const [flipped, setFlipped] = useState<boolean | null>(null); // null: not tapped yet
  const step = `s${stage}_${n}` as const;
  const deal = (n - 1) * 0.12;

  return (
    <motion.li
      className="grid [perspective:900px]"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0.15 : 0.4, delay: reduce ? 0 : deal, ease: EASE }}
    >
      <motion.button
        type="button"
        aria-pressed={flipped === true}
        onClick={() => {
          play('flip');
          setFlipped(!flipped);
        }}
        whileHover={reduce ? undefined : { y: -4 }}
        className="grid min-h-18 rounded-card text-left [transform-style:preserve-3d] @lg:min-h-60 short:@lg:min-h-40"
      >
        <motion.span
          className="grid [transform-style:preserve-3d]"
          initial={false}
          animate={{ rotateY: flipped ? 180 : flipped === null && !reduce ? [0, 24, 0] : 0 }}
          transition={reduce ? { duration: 0 } : flipped === null ? { duration: 0.7, delay: 0.7 + deal, ease: 'easeInOut' } : { duration: 0.45, ease: EASE }}
        >
          <span aria-hidden={flipped === true} className={cn(FACE, 'relative bg-gradient-to-b from-[#2c3377] to-[#1d2254] shadow-[0_12px_24px_rgba(4,6,22,0.5)]')}>
            <ClayIcon name={icon} className="size-12 @lg:size-20 short:@lg:size-14" />
            <span className="min-w-0 flex-1 text-lg leading-snug font-bold text-balance @lg:flex-none">
              {t(`road.${step}`)}
              {stage === 3 ? <span className="block text-base font-normal text-muted-foreground">{t(`road.s3_${n}_more`)}</span> : null}
            </span>
            <RotateCw aria-hidden="true" className="size-5 shrink-0 text-muted-foreground @lg:absolute @lg:top-4 @lg:right-4" />
          </span>
          <span aria-hidden={!flipped} className={cn(FACE, 'on-light bg-paper text-ink [transform:rotateY(180deg)]')}>
            <span className="min-w-0 flex-1 @lg:flex-none">
              <span className="block text-sm font-semibold text-muted-foreground">
                <span className="sr-only">{t(`road.${step}`)} · </span>
                {t('road_more.example')}
              </span>
              <span className="block leading-snug font-bold text-balance @lg:text-lg">{t(`road_more.${step}_cv`)}</span>
            </span>
          </span>
        </motion.span>
      </motion.button>
      {/* The words on the button change under the finger: say the example too. */}
      <span aria-live="polite" className="sr-only">
        {flipped ? t(`road_more.${step}_cv`) : ''}
      </span>
    </motion.li>
  );
}

/** S2.0a and S3.0: the three ideas of a section on three cards that flip, before its first question (R-93). It asks nothing. */
export function ConceptCardsStep({ entry, nav, frame }: StepProps) {
  const t = useMarketT();
  const work = entry.def.kind === 'workParts';
  const stage = work ? 2 : 3;
  return (
    <StepFrame
      {...frame}
      onSkip={undefined}
      question={t(work ? 'questions.S2_0a' : 'questions.S3_0')}
      hint={t(work ? 'journey.intro_cards' : 'journey.intro_skills')}
      onContinue={() => nav.finish()}
    >
      <div className="@container">
        <ul data-enough className="grid gap-2.5 @lg:grid-cols-3 @lg:gap-4">
          {([1, 2, 3] as const).map((n) => (
            <ConceptCard key={n} stage={stage} n={n} icon={ROAD_ICONS[stage][n - 1]!} />
          ))}
        </ul>
      </div>
    </StepFrame>
  );
}
