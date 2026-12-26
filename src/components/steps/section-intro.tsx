'use client';

import { motion, useReducedMotionConfig } from 'motion/react';
import { StepFrame } from '@/components/shell/step-frame';
import { cardSceneUrl, type CardSceneId } from '@/components/deck/card-scene';
import { Button } from '@/components/ui/button';
import { useMarketT } from '@/i18n/use-market-t';
import { cn } from '@/lib/utils';
import type { StepProps } from './types';

const FAN = [
  { className: 'z-0 translate-x-7 translate-y-3 short:translate-x-5', rotate: -9 },
  { className: 'z-10', rotate: 0 },
  { className: 'z-0 -translate-x-7 translate-y-3 short:-translate-x-5', rotate: 9 },
];

/** Three picture cards, the same drawings as the cards sorted later. A picture only. They open like a hand of cards, once. */
function CardFan({ scenes }: { scenes: [CardSceneId, CardSceneId, CardSceneId] }) {
  const reduce = useReducedMotionConfig() ?? false;
  return (
    <div aria-hidden="true" data-intro-art className="flex flex-1 items-center justify-center py-3 sm:py-4 short:py-1">
      {scenes.map((scene, i) => (
        <div key={scene} className={cn('relative', FAN[i]!.className)}>
          <motion.div
            className="grid h-32 w-26 place-items-center rounded-card bg-gradient-to-b from-[#2c3377] to-[#1d2254] p-3 shadow-[0_16px_32px_rgba(4,6,22,0.55)] sm:h-56 sm:w-44 sm:p-5 short:h-34 short:w-28 short:p-3"
            initial={reduce ? { opacity: 0, rotate: FAN[i]!.rotate } : { opacity: 0, rotate: 0, y: 24 }}
            animate={{ opacity: 1, rotate: FAN[i]!.rotate, y: 0 }}
            transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cardSceneUrl(scene)} alt="" draggable={false} className="w-full object-contain select-none" />
          </motion.div>
        </div>
      ))}
    </div>
  );
}

/** S2.0 and S3.0: one short screen that says what the next questions are about (R-83). It asks nothing. */
export function SectionIntroStep({ entry, nav, frame }: StepProps) {
  const t = useMarketT();
  const work = entry.def.kind === 'workIntro';
  return (
    <StepFrame
      {...frame}
      onSkip={undefined}
      question={t(work ? 'questions.S2_0' : 'questions.S3_0')}
      hint={t(work ? 'journey.intro_work' : 'journey.intro_skills')}
      ways={
        work ? (
          <Button variant="ghost" size="sm" onClick={() => nav.finish()}>
            {t('common.not_sure')}
          </Button>
        ) : undefined
      }
      onContinue={() => nav.finish()}
      continueLabel={work ? t('journey.intro_work_go') : undefined}
    >
      {/* Once the words are in view, nothing is missing: "More below" is not for a drawing. */}
      <div data-enough />
      <CardFan scenes={work ? ['orders', 'team', 'stock'] : ['design', 'fix', 'charts']} />
    </StepFrame>
  );
}
