'use client';

import { RotateCw } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useSound } from '@/lib/sound/use-sound';

const face = 'rounded-card border-2 border-ink bg-white p-6 shadow-card';
const backFace = cn(face, 'bg-mint-tint');

/**
 * The flip card (S2.7): what you did on the front, what recruiters call it on the back.
 * Full motion: rotateY over 450 ms. Reduced motion: a split card, front above back, with a fade (SDD section 14).
 * The hidden face is inert, so keyboard focus never lands on it.
 */
export function FlipCard({
  front,
  back,
  flipped,
  onFlip,
}: {
  front: ReactNode;
  back: ReactNode;
  flipped: boolean;
  onFlip: () => void;
}) {
  const t = useTranslations('common');
  const play = useSound();
  const reduce = useReducedMotionConfig() ?? false;

  const flip = () => {
    play('flip');
    onFlip();
  };

  if (reduce) {
    return (
      <div className="flex flex-col gap-4">
        <div className={face}>{front}</div>
        <AnimatePresence initial={false}>
          {flipped ? (
            <motion.div key="back" className={backFace} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              {back}
            </motion.div>
          ) : null}
        </AnimatePresence>
        {!flipped ? (
          <Button size="lg" className="self-center" onClick={flip}>
            <RotateCw aria-hidden="true" />
            {t('flip')}
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="[perspective:1000px]">
        <motion.div
          className="grid [transform-style:preserve-3d]"
          initial={false}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <div className={cn(face, '[grid-area:1/1] [backface-visibility:hidden]')} inert={flipped} aria-hidden={flipped}>
            {front}
          </div>
          <div
            className={cn(backFace, '[grid-area:1/1] [backface-visibility:hidden] [transform:rotateY(180deg)]')}
            inert={!flipped}
            aria-hidden={!flipped}
          >
            {back}
          </div>
        </motion.div>
      </div>
      {!flipped ? (
        <Button size="lg" className="self-center" onClick={flip}>
          <RotateCw aria-hidden="true" />
          {t('flip')}
        </Button>
      ) : null}
    </div>
  );
}
