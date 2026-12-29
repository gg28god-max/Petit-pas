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
import { type KeyboardEvent, useRef, useState } from 'react';
import type { Cue } from '@/lib/sound/cues';
import { useSound } from '@/lib/sound/use-sound';
import { cn } from '@/lib/utils';
import { cardSceneSrc } from './card-scene';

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

export function decideFromDrag(offset: { x: number; y: number }, velocity: { x: number; y: number }): Sort | null {
  const up = offset.y < -DECIDE_UP || velocity.y < -FLICK;
  if (up && Math.abs(offset.y) >= Math.abs(offset.x) * 0.8) return 'lots';
  if (offset.x > DECIDE_X || velocity.x > FLICK) return 'did';
  if (offset.x < -DECIDE_X || velocity.x < -FLICK) return 'not';
  return null;
}

/** "flown": a copy of the card is on its way to the CV, so the card itself just goes. */
type Exit = Sort | 'flown' | undefined;

const exitFor = (sort: Exit, reduce: boolean) => {
  if (sort === 'flown') return { opacity: 0, transition: { duration: 0 } };
  if (reduce || !sort) return { opacity: 0, transition: { duration: 0.15 } };
  return {
    x: sort === 'did' ? 480 : sort === 'not' ? -480 : 0,
    y: sort === 'lots' ? -480 : 40,
    rotate: sort === 'did' ? 12 : sort === 'not' ? -12 : 0,
    opacity: 0,
    transition: { duration: 0.3, ease: [0.2, 0.8, 0.2, 1] as const },
  };
};

function TopCard({
  card,
  position,
  total,
  onDecide,
  reduce,
}: {
  card: DeckCard;
  position: number;
  total: number;
  onDecide: (sort: Sort) => void;
  reduce: boolean;
}) {
  const t = useTranslations('common');
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, (v) => Math.max(-MAX_TILT, Math.min(MAX_TILT, v / 20)));
  const didOpacity = useTransform(x, [LABEL_AT, LABEL_AT + 40], [0, 1]);
  const notOpacity = useTransform(x, [-LABEL_AT - 40, -LABEL_AT], [1, 0]);
  const lotsOpacity = useTransform(y, [-LABEL_AT - 40, -LABEL_AT], [1, 0]);

  return (
    <motion.div
      data-card={card.id}
      className={cn(
        'absolute inset-0 flex touch-none flex-col items-center justify-between overflow-hidden rounded-card bg-gradient-to-b from-[#252b66] to-[#1d2254] px-5 pt-3.5 pb-5 short:pt-2 short:pb-3 shadow-[0_16px_32px_rgba(4,6,22,0.55)] select-none',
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
      {/* Subtle card position counter (replaces the old coral top band) */}
      <div className="flex w-full items-center justify-end short:absolute short:top-2 short:right-4 short:w-auto">
        <span aria-hidden="true" className="font-mono text-xs font-medium tabular-nums text-muted-foreground/80">
          {position} / {total}
        </span>
      </div>

      {/* Hand-drawn 2B graphite pencil spot illustration matching Folio */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center py-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-20 w-36 rounded-full blur-2xl"
          style={{ background: 'radial-gradient(circle, rgba(130,148,255,0.16) 0%, rgba(130,148,255,0) 75%)' }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cardSceneSrc(card.id)}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          fetchPriority="high"
          className="pointer-events-none relative h-full max-h-[6.5rem] w-[9.5rem] object-contain select-none sm:max-h-[7.75rem] sm:w-[11.5rem] short:max-h-[5.25rem]"
        />
      </div>

      <p className="w-full px-1 text-center text-lg leading-snug font-semibold text-balance text-foreground sm:text-xl short:text-lg">
        {card.text}
      </p>

      {!reduce ? (
        <>
          {/* Pile labels with words and icons, so the direction is never colour alone (R-73). */}
          <motion.span style={{ opacity: didOpacity }} aria-hidden="true" className="absolute top-5 left-4 inline-flex -rotate-6 items-center gap-1 on-light rounded-control bg-mint px-3 py-1 font-bold">
            <Check className="size-5" strokeWidth={3} /> {t('sort_did')}
          </motion.span>
          <motion.span style={{ opacity: notOpacity }} aria-hidden="true" className="absolute top-5 right-4 inline-flex rotate-6 items-center gap-1 rounded-control bg-accent px-3 py-1 font-bold shadow-raise">
            <X className="size-5" strokeWidth={3} /> {t('sort_not_me')}
          </motion.span>
          <motion.span style={{ opacity: lotsOpacity }} aria-hidden="true" className="absolute bottom-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 on-light rounded-control bg-sunny px-3 py-1 font-bold">
            <ArrowUp className="size-5" strokeWidth={3} /> {t('sort_lots')}
          </motion.span>
        </>
      ) : null}
    </motion.div>
  );
}

const ACTION_BUTTON_BASE =
  'group inline-flex min-h-12 min-w-12 flex-col items-center gap-1.5 short:gap-1 rounded-xl px-1 py-0.5 cursor-pointer transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40';

const ACTION_CIRCLE_BASE =
  'inline-flex size-[54px] items-center justify-center rounded-full short:size-11 shadow-[0_6px_14px_rgba(4,6,22,0.46)] transition-transform duration-150 group-hover:scale-105 group-active:scale-95';

/**
 * The sort deck (S2.5): swipe right "Did this", left "Not me", up "Did this a lot!" (R-19).
 * Three compact, equal-sized borderless circular buttons sit centered under the card (each >= 48x48);
 * arrow keys and U work while the deck has focus (R-21).
 * With reduced motion there is no dragging, only the buttons and a fade.
 */
export function SortDeck({
  cards,
  decisions,
  onChange,
  onKeep,
  className,
}: {
  cards: DeckCard[];
  decisions: SortDecision[];
  onChange: (decisions: SortDecision[]) => void;
  /** Called with the card when the answer is yes. Returns true when it takes over how the card leaves. */
  onKeep?: (card: HTMLElement | null, decision: SortDecision) => boolean;
  className?: string;
}) {
  const t = useTranslations('common');
  const play = useSound();
  const reduce = useReducedMotionConfig() ?? false;
  const [lastSort, setLastSort] = useState<Exit>(undefined);

  const deck = useRef<HTMLDivElement>(null);

  const index = decisions.length;
  const current = cards[index];
  const next = cards[index + 1];
  const left = cards.length - index;

  const decide = (sort: Sort) => {
    if (!current) return;
    const card = deck.current?.querySelector<HTMLElement>(`[data-card="${current.id}"]`) ?? null;
    setLastSort(sort !== 'not' && onKeep?.(card, { id: current.id, sort }) ? 'flown' : sort);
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
    <div className={cn('flex flex-col items-center gap-4 short:gap-3', className)}>
      <div
        ref={deck}
        role="group"
        aria-roledescription="deck"
        aria-label={current?.text}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="relative mx-auto h-[clamp(12.5rem,100dvh_-_34.5rem,16.5rem)] w-full max-w-[24rem] rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:h-[clamp(11.5rem,100dvh_-_42rem,18.25rem)] mid:h-[clamp(11.5rem,100dvh_-_38rem,18.25rem)] short:h-[clamp(8.5rem,100dvh_-_27rem,14.25rem)] short:max-w-[30rem]"
      >
        {next ? (
          <div aria-hidden="true" className="absolute inset-x-3 -bottom-2 h-full rounded-card bg-[#242a62]/55" />
        ) : null}
        <AnimatePresence initial={false} custom={lastSort}>
          {current ? (
            <motion.div key={current.id} className="absolute inset-0" custom={lastSort} exit="exit" variants={{ exit: (s: Exit) => exitFor(s, reduce) }}>
              <TopCard
                card={current}
                position={Math.min(index + 1, cards.length)}
                total={cards.length}
                onDecide={decide}
                reduce={reduce}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Centered borderless 54px circular dock with "Did this" aligned directly under the card center */}
      <div className="relative mt-1 flex w-full max-w-[24rem] flex-col items-center gap-2 sm:flex-row sm:items-start sm:justify-center">
        <div data-enough className="grid w-[258px] max-w-full grid-cols-3 items-start">
          <button type="button" className={ACTION_BUTTON_BASE} onClick={() => decide('not')} disabled={!current}>
            <span className={cn(ACTION_CIRCLE_BASE, 'bg-[#262c63] text-[#e2e8ff]')}>
              <X aria-hidden="true" className="size-5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium whitespace-nowrap text-[#d4dcff]">{t('sort_not_me')}</span>
          </button>

          <button type="button" className={ACTION_BUTTON_BASE} onClick={() => decide('did')} disabled={!current}>
            <span className={cn(ACTION_CIRCLE_BASE, 'bg-primary text-white')}>
              <Check aria-hidden="true" className="size-5" strokeWidth={2.6} />
            </span>
            <span className="text-xs font-semibold whitespace-nowrap text-white">{t('sort_did')}</span>
          </button>

          <button type="button" className={ACTION_BUTTON_BASE} onClick={() => decide('lots')} disabled={!current}>
            <span className={cn(ACTION_CIRCLE_BASE, 'bg-[#fff7e6] text-[#1a2155]')}>
              <ArrowUp aria-hidden="true" className="size-5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium whitespace-nowrap text-[#ffe7a8]">{t('sort_lots')}</span>
          </button>
        </div>

        {/* Independent Undo button tucked cleanly on the far left on wider screens, centered neatly below on narrow phones */}
        <button
          type="button"
          onClick={undo}
          disabled={decisions.length === 0}
          aria-label={t('undo')}
          title={t('undo')}
          className="-my-1 inline-flex size-12 items-center justify-center rounded-full bg-[#23285c] text-[#d4dcff] shadow-[0_5px_12px_rgba(4,6,22,0.42)] transition hover:brightness-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-30 sm:absolute sm:top-2 sm:left-0"
        >
          <Undo2 aria-hidden="true" className="size-4" strokeWidth={2.1} />
        </button>
      </div>

      <p aria-live="polite" className="text-center text-xs font-medium text-muted-foreground short:sr-only">
        {left > 0 ? t('left_small', { n: left }) : null}
      </p>
    </div>
  );
}
