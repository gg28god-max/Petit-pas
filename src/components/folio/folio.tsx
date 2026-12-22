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
const CHEEK = 'var(--color-coral)';

// Fold order and colours follow the stage order (SDD section 18): sky, coral, mint, sunny, lilac, peach.
const FOLDS = [
  { color: 'var(--color-sky)', points: '18,108 18,86 40,108' },
  { color: 'var(--color-coral)', points: '102,108 102,86 80,108' },
  { color: 'var(--color-mint)', points: '18,16 42,16 18,40' },
  { color: 'var(--color-sunny)', points: '18,68 29,79 18,90' },
  { color: 'var(--color-lilac)', points: '102,68 91,79 102,90' },
  { color: 'var(--color-peach)', points: '49,108 60,97 71,108' },
] as const;

// A chunky, pillowy page with a soft dog-ear at the top right (the clay-toy look, 22 Dec 2026).
const PAGE = 'M36 16 H76 Q80 16 83 19 L99 35 Q102 38 102 42 V94 Q102 108 88 108 H32 Q18 108 18 94 V34 Q18 16 36 16 Z';
const EAR = 'M80 18 L100 38 H87 Q80 38 80 31 Z';

/**
 * Shared shading for every Folio: a soft clay look made only of SVG gradients and filters, no outline.
 * `clay` darkens the lower right rim and lights the upper left rim of whatever it is applied to.
 */
function Defs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-body`} cx="34%" cy="24%" r="88%">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.45" stopColor="#fff6e8" />
        <stop offset="1" stopColor="#efd6b8" />
      </radialGradient>
      <radialGradient id={`${id}-limb`} cx="35%" cy="30%" r="80%">
        <stop offset="0" stopColor="#fffaf2" />
        <stop offset="1" stopColor="#e6c9a5" />
      </radialGradient>
      <linearGradient id={`${id}-ear`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#ddd2ff" />
      </linearGradient>
      <filter id={`${id}-clay`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="blur" />
        <feOffset in="blur" dx="-4" dy="-6" result="upLeft" />
        <feComposite in="SourceAlpha" in2="upLeft" operator="out" result="lowRim" />
        <feFlood floodColor="#7a4a2e" floodOpacity="0.3" />
        <feComposite in2="lowRim" operator="in" result="shade" />
        <feOffset in="blur" dx="3" dy="4" result="downRight" />
        <feComposite in="SourceAlpha" in2="downRight" operator="out" result="highRim" />
        <feFlood floodColor="#ffffff" floodOpacity="0.75" />
        <feComposite in2="highRim" operator="in" result="light" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="shade" />
          <feMergeNode in="light" />
        </feMerge>
      </filter>
      <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="1.6" />
      </filter>
      <filter id={`${id}-shadow`} x="-50%" y="-200%" width="200%" height="500%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
    </defs>
  );
}

/** The soft shadow Folio casts on the ground. */
function Ground({ id, cx = 60, rx = 36 }: { id: string; cx?: number; rx?: number }) {
  return <ellipse cx={cx} cy={114} rx={rx} ry={5} fill="#000000" opacity={0.35} filter={`url(#${id}-shadow)`} />;
}

/** A small clay arm: a darker underside and a lighter top, both with round ends. */
function Limb({ d, id }: { d: string; id: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#dcbf9b" strokeWidth={10} />
      <path d={d} stroke={`url(#${id}-limb)`} strokeWidth={7} transform="translate(-0.6 -1)" />
    </g>
  );
}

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
        const ex = x + (mood === 'thinking' ? 1.5 : 0);
        return (
          <g key={x}>
            <ellipse cx={ex} cy={cy + lookUp} rx={4.8} ry={blink ? 0.8 : 6.2} fill={INK} style={{ transition: 'ry 60ms linear' }} />
            {/* The glossy light dot that makes the eye look round. */}
            {!blink ? <circle cx={ex - 1.6} cy={cy + lookUp - 2.4} r={1.7} fill="#ffffff" /> : null}
          </g>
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

function Cheeks({ cx, cy, id }: { cx: [number, number]; cy: number; id: string }) {
  return (
    <g opacity={0.75} filter={`url(#${id}-soft)`}>
      {cx.map((x) => (
        <ellipse key={x} cx={x} cy={cy} rx={6.5} ry={4} fill={CHEEK} />
      ))}
    </g>
  );
}

function PageBody({ id, mood, folds, blink, wave }: { id: string; mood: FolioMood; folds: number; blink: boolean; wave: boolean }) {
  const clip = `${id}-page`;
  return (
    <g>
      <Ground id={id} />
      {/* Little feet, peeking out under the page. */}
      <ellipse cx={44} cy={108} rx={9} ry={6} fill={`url(#${id}-limb)`} filter={`url(#${id}-clay)`} />
      <ellipse cx={76} cy={108} rx={9} ry={6} fill={`url(#${id}-limb)`} filter={`url(#${id}-clay)`} />

      {/* Arms: the right one waves when Folio says hello. */}
      <Limb id={id} d="M21 74 Q11 80 10 90" />
      <motion.g
        style={{ originX: '99px', originY: '70px', transformBox: 'view-box' }}
        animate={wave ? { rotate: [0, -28, 0, -28, 0] } : { rotate: 0 }}
        transition={{ duration: 1.2, ease: 'easeInOut' }}
      >
        <Limb id={id} d={mood === 'hello' ? 'M99 70 Q111 62 112 50' : 'M99 74 Q109 80 110 90'} />
      </motion.g>

      {/* The page, its coloured folds and the dog-ear are shaded together, so they read as one soft object. */}
      <clipPath id={clip}>
        <path d={PAGE} />
      </clipPath>
      <g filter={`url(#${id}-clay)`}>
        <path d={PAGE} fill={`url(#${id}-body)`} />
        <g clipPath={`url(#${clip})`}>
          {FOLDS.slice(0, Math.max(0, Math.min(6, folds))).map((fold) => (
            <polygon key={fold.points} points={fold.points} fill={fold.color} stroke={fold.color} strokeWidth={4} strokeLinejoin="round" />
          ))}
        </g>
      </g>
      {/* Folded top corner: a soft shadow under it, then the flap. */}
      <path d={EAR} fill="#5a3a24" opacity={0.25} transform="translate(-1.5 2.5)" filter={`url(#${id}-soft)`} />
      <path d={EAR} fill={`url(#${id}-ear)`} filter={`url(#${id}-clay)`} />
      {/* A glossy highlight, as on a clay toy under a soft light. */}
      <ellipse cx={34} cy={32} rx={8} ry={4.5} fill="#ffffff" opacity={0.8} transform="rotate(-35 34 32)" filter={`url(#${id}-soft)`} />

      <Eyes mood={mood} cx={[48, 72]} cy={58} blink={blink} />
      <Cheeks id={id} cx={[38, 82]} cy={70} />
      <Mouth mood={mood} cx={60} cy={70} />
    </g>
  );
}

function BirdBody({ id, mood, blink }: { id: string; mood: FolioMood; blink: boolean }) {
  // Each piece is shaded on its own, so the folds of the paper bird stay visible without outlines.
  const piece = (points: string, fill: string) => (
    <polygon points={points} fill={fill} stroke={fill} strokeWidth={5} strokeLinejoin="round" filter={`url(#${id}-clay)`} />
  );
  return (
    <g>
      <Ground id={id} cx={60} rx={40} />
      {piece('60,50 88,14 76,66', `url(#${id}-ear)`)}
      {piece('104,74 118,50 96,70', '#fbeedd')}
      {piece('16,74 60,50 104,74 60,100', `url(#${id}-body)`)}
      {piece('16,74 4,62 28,68', 'var(--color-sunny)')}
      {piece('60,50 32,12 50,66', '#fdf3e4')}
      <ellipse cx={44} cy={66} rx={7} ry={3.5} fill="#ffffff" opacity={0.75} transform="rotate(-20 44 66)" filter={`url(#${id}-soft)`} />
      <Eyes mood={mood} cx={[46, 68]} cy={76} blink={blink} />
      <Cheeks id={id} cx={[37, 78]} cy={86} />
      <Mouth mood={mood} cx={57} cy={86} />
    </g>
  );
}

/**
 * Folio, the mascot: a blank page that fills up and folds as the CV grows (SDD section 18).
 * Drawn as a soft clay toy: gradients and SVG filters give it light and depth, with no outline.
 * Decorative only: what Folio "says" is real text in <FolioSays>.
 */
export function Folio({ mood = 'hello', folds = 0, bird = false, size = 96, className }: FolioProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const blink = useBlink(!reduce && mood !== 'happy' && mood !== 'cosy');
  const wave = mood === 'hello' && !reduce;
  // Filter and gradient ids must be unique per Folio, since several can be on one page.
  const id = `folio${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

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
      <Defs id={id} />
      {bird ? <BirdBody id={id} mood={mood} blink={blink} /> : <PageBody id={id} mood={mood} folds={folds} blink={blink} wave={wave} />}
    </svg>
  );
}
