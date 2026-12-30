'use client';

import { Check, CheckCheck, Undo2, X } from 'lucide-react';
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
          <motion.span style={{ opacity: didOpacity }} aria-hidden="true" className="absolute top-5 left-16 inline-flex -rotate-6 items-center gap-1 on-light rounded-control bg-mint px-3 py-1 font-bold">
            <Check className="size-5" strokeWidth={3} /> {t('sort_did')}
          </motion.span>
          <motion.span style={{ opacity: notOpacity }} aria-hidden="true" className="absolute top-5 right-4 inline-flex rotate-6 items-center gap-1 rounded-control bg-accent px-3 py-1 font-bold shadow-raise">
            <X className="size-5" strokeWidth={3} /> {t('sort_not_me')}
          </motion.span>
          <motion.span style={{ opacity: lotsOpacity }} aria-hidden="true" className="absolute bottom-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 on-light rounded-control bg-sunny px-3 py-1 font-bold">
            <CheckCheck className="size-5" strokeWidth={3} /> {t('sort_lots')}
          </motion.span>
        </>
      ) : null}
    </motion.div>
  );
}

/** The three answers look the same, so none is pushed. The icon's colour is the one of its pile label. */
const ANSWERS = [
  { sort: 'not', label: 'sort_not_me', Icon: X, tone: 'text-muted-foreground' },
  { sort: 'did', label: 'sort_did', Icon: Check, tone: 'text-mint' },
  { sort: 'lots', label: 'sort_lots', Icon: CheckCheck, tone: 'text-sunny' },
] as const;

/**
 * The sort deck (S2.5): swipe right "Did this", left "Not me", up "Did this a lot!" (R-19).
 * Three equal buttons, together as wide as the card, with their words inside. Undo sits on the card's corner, so it takes no room.
 * Arrow keys and U work while the deck has focus (R-21).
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
    // Nothing left to undo: the button goes, and the keyboard stays on the deck.
    if (decisions.length === 1) deck.current?.focus();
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
    <div className={cn('flex flex-col items-center gap-5 short:gap-4', className)}>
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
        {index > 0 && current ? (
          <button
            type="button"
            onClick={undo}
            aria-label={t('undo')}
            title={t('undo')}
            className="absolute top-0 left-1 z-10 grid size-12 place-items-center rounded-card text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Undo2 aria-hidden="true" className="size-5" />
          </button>
        ) : null}
      </div>

      <div data-enough className="grid w-full max-w-[24rem] grid-cols-3 gap-2 short:max-w-[30rem]">
        {ANSWERS.map(({ sort, label, Icon, tone }) => (
          <button
            key={sort}
            type="button"
            onClick={() => decide(sort)}
            disabled={!current}
            className="edge flex min-h-16 flex-col items-center justify-center gap-1 rounded-control bg-card px-1 py-2 text-center text-sm leading-tight font-semibold sm:text-[0.9375rem] hover:bg-accent short:min-h-12 short:flex-row short:gap-2 short:py-1"
          >
            <Icon aria-hidden="true" className={cn('size-5 shrink-0', tone)} strokeWidth={3} />
            {t(label)}
          </button>
        ))}
      </div>

      {/* The card's corner shows where they are. This says it out loud. */}
      <p aria-live="polite" className="sr-only">
        {left > 0 ? t('left_small', { n: left }) : null}
      </p>
    </div>
  );
}
