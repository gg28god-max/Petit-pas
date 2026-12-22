'use client';

import { motion, useReducedMotionConfig } from 'motion/react';
import { useEffect, useId, useState } from 'react';
import { cn } from '@/lib/utils';

/** The only moods that exist. There is no sad, angry or disappointed Folio, in code or in art (R-10). */
export const FOLIO_MOODS = ['hello', 'thinking', 'happy', 'proud', 'cosy'] as const;
export type FolioMood = (typeof FOLIO_MOODS)[number];

export type FolioSize = 64 | 96 | 128;

type FolioProps = {
  mood?: FolioMood;
  /** Finished stages, 0 to 6. Each adds one coloured fold, always in the same order (R-45). */
  folds?: number;
  /** Stage 7: Folio has folded into an origami bird. */
  bird?: boolean;
  size?: FolioSize;
  className?: string;
};

const INK = 'var(--color-ink)';
const PAPER = 'var(--color-paper)';
const CHEEK = 'var(--color-coral)';

// Fold order and colours follow the stage colours (SDD section 18): sky, coral, mint, sunny, lilac, peach.
const FOLDS = [
  { color: 'var(--color-sky)', points: '22,108 22,90 40,108' },
  { color: 'var(--color-coral)', points: '98,108 98,90 80,108' },
  { color: 'var(--color-mint)', points: '22,12 40,12 22,30' },
  { color: 'var(--color-sunny)', points: '22,72 30,80 22,88' },
  { color: 'var(--color-lilac)', points: '98,72 90,80 98,88' },
  { color: 'var(--color-peach)', points: '51,108 60,99 69,108' },
] as const;

const PAGE = 'M30 12 H80 L98 30 V100 Q98 108 90 108 H30 Q22 108 22 100 V20 Q22 12 30 12 Z';

/** Random blink every 4 to 7 seconds. Off with reduced motion (SDD section 18). */
function useBlink(enabled: boolean) {
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(
        () => {
          setClosed(true);
          timer = setTimeout(() => {
            setClosed(false);
            schedule();
          }, 130);
        },
        4000 + Math.random() * 3000,
      );
    };
    schedule();
    return () => clearTimeout(timer);
  }, [enabled]);
  return closed && enabled;
}

function Eyes({ mood, cx, cy, blink }: { mood: FolioMood; cx: [number, number]; cy: number; blink: boolean }) {
  return (
    <g>
      {cx.map((x) => {
        if (mood === 'happy') {
          return <path key={x} d={`M${x - 5} ${cy + 1} Q${x} ${cy - 6} ${x + 5} ${cy + 1}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />;
        }
        if (mood === 'cosy') {
          return <path key={x} d={`M${x - 5} ${cy - 1} H${x + 5} Q${x + 5} ${cy + 5} ${x} ${cy + 5} Q${x - 5} ${cy + 5} ${x - 5} ${cy - 1} Z`} fill={INK} />;
        }
        const lookUp = mood === 'thinking' ? -3 : 0;
        return (
          <ellipse
            key={x}
            cx={x + (mood === 'thinking' ? 1.5 : 0)}
            cy={cy + lookUp}
            rx={4.5}
            ry={blink ? 0.8 : 6}
            fill={INK}
            style={{ transition: 'ry 60ms linear' }}
          />
        );
      })}
    </g>
  );
}

function Mouth({ mood, cx, cy }: { mood: FolioMood; cx: number; cy: number }) {
  switch (mood) {
    case 'thinking':
      return <circle cx={cx + 2} cy={cy + 2} r={3.2} fill={INK} />;
    case 'proud':
      return (
        <g>
          <path d={`M${cx - 11} ${cy - 1} Q${cx} ${cy + 1} ${cx + 11} ${cy - 1} Q${cx + 9} ${cy + 12} ${cx} ${cy + 12} Q${cx - 9} ${cy + 12} ${cx - 11} ${cy - 1} Z`} fill={INK} />
          <path d={`M${cx - 5} ${cy + 9} Q${cx} ${cy + 5} ${cx + 5} ${cy + 9} Q${cx} ${cy + 12} ${cx - 5} ${cy + 9} Z`} fill={CHEEK} />
        </g>
      );
    case 'cosy':
      return <path d={`M${cx - 6} ${cy + 1} Q${cx} ${cy + 6} ${cx + 6} ${cy + 1}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />;
    default:
      return <path d={`M${cx - 9} ${cy} Q${cx} ${cy + 10} ${cx + 9} ${cy}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />;
  }
}

function Cheeks({ cx, cy }: { cx: [number, number]; cy: number }) {
  return (
    <g opacity={0.7}>
      {cx.map((x) => (
        <ellipse key={x} cx={x} cy={cy} rx={6} ry={3.5} fill={CHEEK} />
      ))}
    </g>
  );
}

function PageBody({ mood, folds, blink, wave }: { mood: FolioMood; folds: number; blink: boolean; wave: boolean }) {
  const clip = useId();
  return (
    <g>
      {/* Arms: the right one waves when Folio says hello. */}
      <path d="M22 74 Q12 78 10 88" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <motion.g
        style={{ originX: '98px', originY: '70px', transformBox: 'view-box' }}
        animate={wave ? { rotate: [0, -28, 0, -28, 0] } : { rotate: 0 }}
        transition={{ duration: 1.2, ease: 'easeInOut' }}
      >
        <path d={mood === 'hello' ? 'M98 70 Q110 62 112 50' : 'M98 74 Q108 78 110 88'} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      </motion.g>

      <path d={PAGE} fill={PAPER} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <clipPath id={clip}>
        <path d={PAGE} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        {FOLDS.slice(0, Math.max(0, Math.min(6, folds))).map((fold) => (
          <polygon key={fold.points} points={fold.points} fill={fold.color} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        ))}
      </g>
      {/* Folded top corner */}
      <path d="M80 12 V26 Q80 30 84 30 H98 Z" fill="var(--color-lilac-tint)" stroke={INK} strokeWidth={3} strokeLinejoin="round" />

      <Eyes mood={mood} cx={[48, 72]} cy={56} blink={blink} />
      <Cheeks cx={[39, 81]} cy={68} />
      <Mouth mood={mood} cx={60} cy={68} />
    </g>
  );
}

function BirdBody({ mood, blink }: { mood: FolioMood; blink: boolean }) {
  return (
    <g strokeLinejoin="round">
      <polygon points="60,50 88,14 76,66" fill="var(--color-lilac-tint)" stroke={INK} strokeWidth={3} />
      <polygon points="104,74 118,50 96,70" fill={PAPER} stroke={INK} strokeWidth={3} />
      <polygon points="16,74 60,50 104,74 60,100" fill={PAPER} stroke={INK} strokeWidth={3} />
      <polygon points="16,74 4,62 28,68" fill="var(--color-sunny)" stroke={INK} strokeWidth={3} />
      <polygon points="60,50 32,12 50,66" fill={PAPER} stroke={INK} strokeWidth={3} />
      <Eyes mood={mood} cx={[46, 68]} cy={74} blink={blink} />
      <Cheeks cx={[38, 77]} cy={84} />
      <Mouth mood={mood} cx={57} cy={84} />
    </g>
  );
}

/**
 * Folio, the mascot: a blank page that fills up and folds as the CV grows (SDD section 18).
 * Decorative only: what Folio "says" is real text in <FolioSays>.
 */
export function Folio({ mood = 'hello', folds = 0, bird = false, size = 96, className }: FolioProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const blink = useBlink(!reduce && mood !== 'happy' && mood !== 'cosy');
  const wave = mood === 'hello' && !reduce;

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0 overflow-visible', className)}
      data-mood={mood}
      data-folds={folds}
    >
      {bird ? <BirdBody mood={mood} blink={blink} /> : <PageBody mood={mood} folds={folds} blink={blink} wave={wave} />}
    </svg>
  );
}
