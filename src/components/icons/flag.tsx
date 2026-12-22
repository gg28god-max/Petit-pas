import { useId } from 'react';
import type { Lang, Market } from '@/content/types';
import { cn } from '@/lib/utils';

export type FlagName = 'ca' | 'qc' | 'fr' | 'uk';

/**
 * The flag beside a language. A flag stands for a place, not a language, so the language name is always
 * written next to it. French shows the wording the app will use (R-32): Québec by default, France otherwise.
 */
export const languageFlag = (lang: Lang, market: Market): FlagName => (lang === 'en' ? 'uk' : market === 'CA' ? 'qc' : 'fr');

const FLEUR =
  'M0 -4.6 C1.5 -2.9 1.7 -1.6 0.9 0.2 C1.6 -1.5 3.6 -1.7 3.9 0 C4 1.2 2.8 1.7 2.1 1 C2.1 1.6 1.6 1.9 1 1.9 L1.5 3.9 L0 4.8 L-1.5 3.9 L-1 1.9 C-1.6 1.9 -2.1 1.6 -2.1 1 C-2.8 1.7 -4 1.2 -3.9 0 C-3.6 -1.7 -1.6 -1.5 -0.9 0.2 C-1.7 -1.6 -1.5 -2.9 0 -4.6 Z';
const MAPLE =
  'M0 -8 L1.6 -5 L3.4 -5.9 L2.6 -1.7 L4.9 -3.9 L5.4 -2.7 L8 -3.1 L7.1 -0.4 L8.2 0.4 L3.9 3.9 L4.3 5.4 L0.4 4.8 V8 H-0.4 V4.8 L-4.3 5.4 L-3.9 3.9 L-8.2 0.4 L-7.1 -0.4 L-8 -3.1 L-5.4 -2.7 L-4.9 -3.9 L-2.6 -1.7 L-3.4 -5.9 L-1.6 -5 Z';

/** All drawn on the same 36 x 26 box so they line up, with soft corners and a clay-like light on top. */
export function Flag({ name, className }: { name: FlagName; className?: string }) {
  const id = `flag${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg viewBox="0 0 36 26" aria-hidden="true" focusable="false" data-flag={name} className={cn('h-6 w-auto shrink-0 drop-shadow-[0_2px_3px_rgb(0_0_0/0.45)]', className)}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect width={36} height={26} rx={6} />
        </clipPath>
        <linearGradient id={`${id}-light`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="0.4" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.7" stopColor="#1a1040" stopOpacity="0" />
          <stop offset="1" stopColor="#1a1040" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        {name === 'ca' ? (
          <>
            <rect width={36} height={26} fill="#ffffff" />
            <path d="M0 0 H9 V26 H0 Z M27 0 H36 V26 H27 Z" fill="#e0283a" />
            <path d={MAPLE} transform="translate(18 13)" fill="#e0283a" />
          </>
        ) : name === 'fr' ? (
          <>
            <rect width={36} height={26} fill="#ffffff" />
            <rect width={12} height={26} fill="#2340a8" />
            <rect x={24} width={12} height={26} fill="#e6394a" />
          </>
        ) : name === 'qc' ? (
          <>
            <rect width={36} height={26} fill="#1b55b8" />
            <path d="M15.6 0 H20.4 V10.6 H36 V15.4 H20.4 V26 H15.6 V15.4 H0 V10.6 H15.6 Z" fill="#ffffff" />
            {[
              [7.8, 5.2],
              [28.2, 5.2],
              [7.8, 20.6],
              [28.2, 20.6],
            ].map(([x, y]) => (
              <path key={`${x}-${y}`} d={FLEUR} transform={`translate(${x} ${y}) scale(0.94)`} fill="#ffffff" />
            ))}
          </>
        ) : (
          <>
            <rect width={36} height={26} fill="#21357f" />
            <path d="M0 0 L36 26 M36 0 L0 26" stroke="#ffffff" strokeWidth={5.4} />
            <path d="M0 0 L36 26 M36 0 L0 26" stroke="#d92b3f" strokeWidth={2} />
            <path d="M18 0 V26 M0 13 H36" stroke="#ffffff" strokeWidth={8.6} />
            <path d="M18 0 V26 M0 13 H36" stroke="#d92b3f" strokeWidth={5} />
          </>
        )}
        <rect width={36} height={26} fill={`url(#${id}-light)`} />
      </g>
    </svg>
  );
}
