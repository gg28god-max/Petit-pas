import { useId } from 'react';
import type { Lang } from '@/content/types';
import { cn } from '@/lib/utils';

export type FlagName = 'ca' | 'us' | 'qc' | 'fr' | 'uk';

/**
 * The flag beside a language. A flag stands for a place, not a language, so the language name is always
 * written next to it.
 */
export const languageFlag = (lang: Lang): FlagName => (lang === 'en' ? 'uk' : 'fr');

const PAPER = '#fffdf8';
const INK = '#192482';
const RED = '#df3646';
const BLUE = '#2546b8';
const UK_BLUE = '#1f3696';

const FLEUR =
  'M0 -4.6 C1.5 -2.9 1.7 -1.6 0.9 0.2 C1.6 -1.5 3.6 -1.7 3.9 0 C4 1.2 2.8 1.7 2.1 1 C2.1 1.6 1.6 1.9 1 1.9 L1.5 3.9 L0 4.8 L-1.5 3.9 L-1 1.9 C-1.6 1.9 -2.1 1.6 -2.1 1 C-2.8 1.7 -4 1.2 -3.9 0 C-3.6 -1.7 -1.6 -1.5 -0.9 0.2 C-1.7 -1.6 -1.5 -2.9 0 -4.6 Z';
const MAPLE =
  'M0 -7.4 L1.5 -4.6 L3.2 -5.4 L2.4 -1.6 L4.6 -3.6 L5 -2.5 L7.4 -2.9 L6.6 -0.4 L7.6 0.4 L3.6 3.6 L4 5 L0.4 4.4 V7.4 H-0.4 V4.4 L-4 5 L-3.6 3.6 L-7.6 0.4 L-6.6 -0.4 L-7.4 -2.9 L-5 -2.5 L-4.6 -3.6 L-2.4 -1.6 L-3.2 -5.4 L-1.5 -4.6 Z';

/** Illustrated vinyl sticker flags in flat editorial colors with crisp royal-ink outlines and cream die-cut borders. */
export function Flag({ name, className }: { name: FlagName; className?: string }) {
  const id = `flag${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg
      viewBox="0 0 48 38"
      aria-hidden="true"
      focusable="false"
      shapeRendering="geometricPrecision"
      data-flag={name}
      className={cn('h-7 w-auto shrink-0 drop-shadow-[0_3px_5px_rgb(0_0_0/0.35)]', className)}
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect x={5.5} y={5.5} width={37} height={27} rx={5.5} />
        </clipPath>
      </defs>
      {/* Clean cream-paper die-cut sticker border */}
      <rect x={5.5} y={5.5} width={37} height={27} rx={5.5} fill={PAPER} stroke={PAPER} strokeWidth={7} strokeLinejoin="round" />
      <g clipPath={`url(#${id}-clip)`}>
        {name === 'ca' ? (
          <>
            <rect x={5.5} y={5.5} width={37} height={27} fill={PAPER} />
            <rect x={5.5} y={5.5} width={9.5} height={27} fill={RED} />
            <rect x={33} y={5.5} width={9.5} height={27} fill={RED} />
            <path d={MAPLE} transform="translate(24 19)" fill={RED} />
          </>
        ) : name === 'us' ? (
          <>
            <rect x={5.5} y={5.5} width={37} height={27} fill={PAPER} />
            {/* Seven stripes and nine stars: at this size, thirteen and fifty are a blur. */}
            {[0, 2, 4, 6].map((n) => (
              <rect key={n} x={5.5} y={5.5 + (n * 27) / 7} width={37} height={27 / 7} fill={RED} />
            ))}
            <rect x={5.5} y={5.5} width={17} height={(27 / 7) * 4} fill={UK_BLUE} />
            {[9.6, 13.2, 16.8].flatMap((y) => [10, 14.2, 18.4].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r={0.95} fill={PAPER} />))}
          </>
        ) : name === 'fr' ? (
          <>
            <rect x={5.5} y={5.5} width={37} height={27} fill={PAPER} />
            <rect x={5.5} y={5.5} width={12.35} height={27} fill={BLUE} />
            <rect x={30.15} y={5.5} width={12.35} height={27} fill={RED} />
          </>
        ) : name === 'qc' ? (
          <>
            <rect x={5.5} y={5.5} width={37} height={27} fill={BLUE} />
            <path d="M21.5 5.5 H26.5 V16.5 H42.5 V21.5 H26.5 V32.5 H21.5 V21.5 H5.5 V16.5 H21.5 Z" fill={PAPER} />
            {[
              [13.5, 11],
              [34.5, 11],
              [13.5, 27],
              [34.5, 27],
            ].map(([x, y]) => (
              <path key={`${x}-${y}`} d={FLEUR} transform={`translate(${x} ${y}) scale(0.9)`} fill={PAPER} />
            ))}
          </>
        ) : (
          <>
            <rect x={5.5} y={5.5} width={37} height={27} fill={UK_BLUE} />
            <path d="M5.5 5.5 L42.5 32.5 M42.5 5.5 L5.5 32.5" stroke={PAPER} strokeWidth={5.6} />
            <path d="M5.5 5.5 L42.5 32.5 M42.5 5.5 L5.5 32.5" stroke={RED} strokeWidth={2.2} />
            <path d="M24 5.5 V32.5 M5.5 19 H42.5" stroke={PAPER} strokeWidth={8.6} />
            <path d="M24 5.5 V32.5 M5.5 19 H42.5" stroke={RED} strokeWidth={5} />
          </>
        )}
      </g>
      {/* Crisp royal-ink outline matching all vinyl sticker icons */}
      <rect x={5.5} y={5.5} width={37} height={27} rx={5.5} fill="none" stroke={INK} strokeWidth={2.2} />
    </svg>
  );
}
