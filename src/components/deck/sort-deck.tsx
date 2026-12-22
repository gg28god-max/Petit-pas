'use client';

import { ArrowUp, Check, Undo2, X } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  type PanInfo,
  useMotionValue,
  useReducedMotionConfig,
  useTransform,
} from 'motion/react';
import { useTranslations } from 'next-intl';
import { type KeyboardEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Cue } from '@/lib/sound/cues';
import { useSound } from '@/lib/sound/use-sound';
import { cn } from '@/lib/utils';

export type Sort = 'not' | 'did' | 'lots';
export type SortDecision = { id: string; sort: Sort };
export type DeckCard = { id: string; text: string };

// Thresholds from SDD section 14.
const DECIDE_X = 120;
const DECIDE_UP = 100;
const FLICK = 600;
const LABEL_AT = 60;
const MAX_TILT = 12;

const CUE: Record<Sort, Cue> = { not: 'notMe', did: 'did', lots: 'lots' };

// On narrow screens the icon sits above the words, so long labels ("Did this a lot!") never overflow.
const SORT_BUTTON = 'h-auto min-h-16 flex-col gap-1 px-2 py-2 text-center leading-tight whitespace-normal sm:min-h-14 sm:flex-row';

export function decideFromDrag(offset: { x: number; y: number }, velocity: { x: number; y: number }): Sort | null {
  const up = offset.y < -DECIDE_UP || velocity.y < -FLICK;
  if (up && Math.abs(offset.y) >= Math.abs(offset.x) * 0.8) return 'lots';
  if (offset.x > DECIDE_X || velocity.x > FLICK) return 'did';
  if (offset.x < -DECIDE_X || velocity.x < -FLICK) return 'not';
  return null;
}

const exitFor = (sort: Sort | undefined, reduce: boolean) => {
  if (reduce || !sort) return { opacity: 0, transition: { duration: 0.15 } };
  return {
    x: sort === 'did' ? 480 : sort === 'not' ? -480 : 0,
    y: sort === 'lots' ? -480 : 40,
    rotate: sort === 'did' ? 12 : sort === 'not' ? -12 : 0,
    opacity: 0,
    transition: { duration: 0.3, ease: [0.2, 0.8, 0.2, 1] as const },
  };
};

function TopCard({ card, onDecide, reduce }: { card: DeckCard; onDecide: (sort: Sort) => void; reduce: boolean }) {
  const t = useTranslations('common');
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, (v) => Math.max(-MAX_TILT, Math.min(MAX_TILT, v / 20)));
  const didOpacity = useTransform(x, [LABEL_AT, LABEL_AT + 40], [0, 1]);
  const notOpacity = useTransform(x, [-LABEL_AT - 40, -LABEL_AT], [1, 0]);
  const lotsOpacity = useTransform(y, [-LABEL_AT - 40, -LABEL_AT], [1, 0]);

  return (
    <motion.div
      className={cn(
        'absolute inset-0 flex touch-none flex-col overflow-hidden rounded-card border-2 border-ink bg-white shadow-card select-none',
        !reduce && 'cursor-grab active:cursor-grabbing',
      )}
      style={reduce ? undefined : { x, y, rotate }}
      initial={reduce ? { opacity: 0 } : { scale: 0.96, opacity: 0.6 }}
      animate={{ scale: 1, opacity: 1 }}
      drag={!reduce}
      dragSnapToOrigin
      dragElastic={0.9}
      onDragEnd={(_e, info: PanInfo) => {
        const sort = decideFromDrag(info.offset, info.velocity);
        if (sort) onDecide(sort);
      }}
    >
      <div className="h-3 border-b-2 border-ink bg-coral" />
      <p className="flex flex-1 items-center justify-center p-6 text-center text-xl leading-snug font-semibold text-balance sm:text-2xl">
        {card.text}
      </p>
      {!reduce ? (
        <>
          {/* Pile labels with words and icons, so the direction is never colour alone (R-73). */}
          <motion.span style={{ opacity: didOpacity }} aria-hidden="true" className="absolute top-6 left-4 inline-flex -rotate-6 items-center gap-1 rounded-control border-2 border-ink bg-mint px-3 py-1 font-bold">
            <Check className="size-5" strokeWidth={3} /> {t('sort_did')}
          </motion.span>
          <motion.span style={{ opacity: notOpacity }} aria-hidden="true" className="absolute top-6 right-4 inline-flex rotate-6 items-center gap-1 rounded-control border-2 border-ink bg-white px-3 py-1 font-bold">
            <X className="size-5" strokeWidth={3} /> {t('sort_not_me')}
          </motion.span>
          <motion.span style={{ opacity: lotsOpacity }} aria-hidden="true" className="absolute bottom-6 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-control border-2 border-ink bg-sunny px-3 py-1 font-bold">
            <ArrowUp className="size-5" strokeWidth={3} /> {t('sort_lots')}
          </motion.span>
        </>
      ) : null}
    </motion.div>
  );
}

/**
 * The sort deck (S2.5): swipe right "Did this", left "Not me", up "Did this a lot!" (R-19).
 * The three big buttons are always there; arrow keys and U work while the deck has focus (R-21).
 * With reduced motion there is no dragging, only the buttons and a fade.
 */
export function SortDeck({
  cards,
  decisions,
  onChange,
  className,
}: {
  cards: DeckCard[];
  decisions: SortDecision[];
  onChange: (decisions: SortDecision[]) => void;
  className?: string;
}) {
  const t = useTranslations('common');
  const play = useSound();
  const reduce = useReducedMotionConfig() ?? false;
  const [lastSort, setLastSort] = useState<Sort | undefined>(undefined);

  const index = decisions.length;
  const current = cards[index];
  const next = cards[index + 1];
  const left = cards.length - index;

  const decide = (sort: Sort) => {
    if (!current) return;
    setLastSort(sort);
    play(CUE[sort]);
    onChange([...decisions, { id: current.id, sort }]);
  };

  const undo = () => {
    if (decisions.length === 0) return;
    setLastSort(undefined);
    play('undo');
    onChange(decisions.slice(0, -1));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, () => void> = {
      ArrowLeft: () => decide('not'),
      ArrowRight: () => decide('did'),
      ArrowUp: () => decide('lots'),
      u: undo,
      U: undo,
    };
    const action = keys[event.key];
    if (action && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      action();
    }
  };

  return (
    <div className={cn('flex flex-col gap-5', className)}>
      <div
        role="group"
        aria-roledescription="deck"
        aria-label={current?.text}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="relative mx-auto h-52 w-full max-w-md rounded-card sm:h-60"
      >
        {next ? (
          <div aria-hidden="true" className="absolute inset-0 translate-y-2 scale-[0.96] rounded-card border-2 border-ink bg-lilac-tint" />
        ) : null}
        <AnimatePresence initial={false} custom={lastSort}>
          {current ? (
            <motion.div key={current.id} className="absolute inset-0" custom={lastSort} exit="exit" variants={{ exit: (s: Sort | undefined) => exitFor(s, reduce) }}>
              <TopCard card={current} onDecide={decide} reduce={reduce} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <p aria-live="polite" className="text-center text-sm font-semibold text-muted-foreground">
        {left > 0 ? t('left_small', { n: left }) : null}
      </p>

      <div className="grid grid-cols-3 gap-3">
        <Button variant="outline" size="lg" className={SORT_BUTTON} onClick={() => decide('not')} disabled={!current}>
          <X aria-hidden="true" strokeWidth={3} />
          {t('sort_not_me')}
        </Button>
        <Button size="lg" className={SORT_BUTTON} onClick={() => decide('did')} disabled={!current}>
          <Check aria-hidden="true" strokeWidth={3} />
          {t('sort_did')}
        </Button>
        <Button variant="secondary" size="lg" className={SORT_BUTTON} onClick={() => decide('lots')} disabled={!current}>
          <ArrowUp aria-hidden="true" strokeWidth={3} />
          {t('sort_lots')}
        </Button>
      </div>
      <Button variant="ghost" className="self-center" onClick={undo} disabled={decisions.length === 0}>
        <Undo2 aria-hidden="true" />
        {t('undo')}
      </Button>
    </div>
  );
}
