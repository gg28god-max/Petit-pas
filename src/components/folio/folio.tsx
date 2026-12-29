'use client';

import { useReducedMotionConfig } from 'motion/react';
import dynamic from 'next/dynamic';
import { useCallback, useMemo, useState } from 'react';
import { FOLIO_POSE_INDEX, FOLIO_RIVE_SRC, FOLIO_RIVE_STATE_MACHINE } from '@/lib/rive/runtime';
import { cn } from '@/lib/utils';
import { FolioPencil } from './folio-pencil';

// Lazy-loaded only when a .riv file is active, keeping the initial bundle lightweight.
const RiveGraphic = dynamic(() => import('@/components/motion/rive-graphic').then((m) => m.RiveGraphic), { ssr: false });

/**
 * The 6 canonical poses from the Folio character sheet (no sad/angry/disappointed Folio, R-10).
 */
export const FOLIO_POSES = [
  'proud-smile',
  'cheerful-wave',
  'blissful',
  'thrilled',
  'victory-jump',
  'eager-ready',
] as const;
export type FolioPose = (typeof FOLIO_POSES)[number];

/** Legacy mood names used across the content bible and existing screens, mapped cleanly to the 6 poses. */
export const FOLIO_MOODS = ['hello', 'thinking', 'happy', 'proud', 'cosy'] as const;
export type LegacyFolioMood = (typeof FOLIO_MOODS)[number];
export type FolioMood = LegacyFolioMood | FolioPose;

export type FolioSize = 64 | 96 | 128;

type FolioProps = {
  /** Either one of the 6 pose names or a legacy mood name. */
  mood?: FolioMood;
  /** Finished stages, 0 to 6 (kept for API compatibility and data-folds attribute). */
  folds?: number;
  /** Stage 7 / completion: triggers the Victory Jump celebration pose. */
  bird?: boolean;
  size?: FolioSize;
  /** The person just achieved something: Folio moves for a moment (R-96). */
  celebrate?: boolean;
  /** Optional short greeting shown in a subtle sketched pencil speech bubble (home hero). */
  greeting?: string;
  /** Optional .riv override (defaults to FOLIO_RIVE_SRC in src/lib/rive/runtime.ts). */
  riveSrc?: string | null;
  className?: string;
};

const MOOD_TO_POSE: Record<LegacyFolioMood, FolioPose> = {
  thinking: 'proud-smile',
  hello: 'cheerful-wave',
  cosy: 'blissful',
  happy: 'thrilled',
  proud: 'victory-jump',
};

export function resolveFolioPose(mood: FolioMood, bird?: boolean): FolioPose {
  if (bird) return 'victory-jump';
  if ((FOLIO_POSES as readonly string[]).includes(mood)) return mood as FolioPose;
  return MOOD_TO_POSE[mood as LegacyFolioMood] ?? 'proud-smile';
}

/**
 * Subtle hand-sketched pencil speech bubble near Folio's waving hand.
 * Drawn with delicate double-stroke organic pencil lines and low-contrast tint so it blends
 * naturally with the 2B graphite rough-animation character.
 */
function SketchGreetingBubble({ text }: { text: string }) {
  const isLong = text.length > 4;
  return (
    <span
      className={cn(
        'pointer-events-none absolute top-[1%] right-[1%] z-20 -rotate-2 opacity-90 inline-flex items-center justify-center',
        isLong ? 'h-10 w-[5.25rem]' : 'h-9 w-16',
      )}
    >
      <svg
        viewBox={isLong ? '0 0 112 52' : '0 0 84 48'}
        fill="none"
        aria-hidden="true"
        focusable="false"
        className="absolute inset-0 size-full overflow-visible"
      >
        {/* Subtle translucent fill so text stays legible without looking like a heavy UI pill */}
        <path
          d={
            isLong
              ? 'M22 8 C46 5 84 6 98 14 C107 19 107 32 95 37 C76 43 44 41 28 38 C21 41 15 44 10 47 C13 42 15 38 15 34 C7 29 7 14 22 8 Z'
              : 'M18 8 C36 5 60 6 72 13 C80 18 79 30 69 35 C55 40 35 39 24 36 C18 39 13 42 8 44 C11 39 12 36 12 32 C6 27 6 14 18 8 Z'
          }
          fill="rgba(14, 16, 50, 0.42)"
        />
        {/* Primary organic graphite/cream pencil stroke */}
        <path
          d={
            isLong
              ? 'M22 8 C46 5 84 6 98 14 C107 19 107 32 95 37 C76 43 44 41 28 38 C21 41 15 44 10 47 C13 42 15 38 15 34 C7 29 7 14 22 8 Z'
              : 'M18 8 C36 5 60 6 72 13 C80 18 79 30 69 35 C55 40 35 39 24 36 C18 39 13 42 8 44 C11 39 12 36 12 32 C6 27 6 14 18 8 Z'
          }
          stroke="rgba(255, 250, 238, 0.72)"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Delicate secondary sketchy over-stroke for authentic pencil character */}
        <path
          d={
            isLong
              ? 'M25 6.5 C50 4.5 85 7.5 99 15.5 C106 21 103 33.5 91 38.5 C72 42 42 40 27 36.5'
              : 'M20 6.5 C38 4.8 61 7.2 73 14.2 C79 19.5 76 31.5 66 36 C52 39 34 38 23 35'
          }
          stroke="rgba(255, 250, 238, 0.30)"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </svg>
      <span
        className="relative -mt-1.5 ml-1 text-[12px] font-semibold tracking-wide italic whitespace-nowrap"
        style={{ color: 'rgba(255, 250, 238, 0.88)' }}
      >
        {text}
      </span>
    </span>
  );
}

const SIZE_CLASS: Record<FolioSize, string> = {
  64: 'size-16',
  96: 'size-24',
  128: 'size-32',
};

/**
 * Folio, Petit Pas's hand-drawn pencil mascot. Folio stands still while people read and answer. With `celebrate`,
 * Folio moves for about two seconds, once, then stands still again (R-96). Never with reduced motion or calm mode.
 */
export function Folio({
  mood = 'proud-smile',
  folds = 0,
  bird = false,
  size = 96,
  celebrate = false,
  greeting,
  riveSrc = FOLIO_RIVE_SRC,
  className,
}: FolioProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const basePose = resolveFolioPose(mood, bird);
  const [doneFor, setDoneFor] = useState<FolioPose | null>(null);
  const [shadowScale, setShadowScale] = useState(1);
  // The win is over: forget it, so the next one plays too.
  if (!celebrate && doneFor) setDoneFor(null);
  const playing = celebrate && !reduce && doneFor !== basePose;
  // Every frame of the jump is in the air, so Folio lands on a standing pose.
  const pose = basePose === 'victory-jump' && !playing ? 'thrilled' : basePose;
  const onDone = useCallback(() => setDoneFor(basePose), [basePose]);

  const riveInputs = useMemo(() => ({ pose: FOLIO_POSE_INDEX[basePose], isHovered: false }), [basePose]);

  const pencilVisual = (
    <>
      {/* Soft grounded shadow under Folio's feet, scaling gently with squash & stretch */}
      <span
        className="pointer-events-none absolute inset-x-0 bottom-[2.5%] mx-auto h-[6.5%] w-[52%] rounded-full bg-black/50 blur-[4px]"
        style={{ transform: `scaleX(${shadowScale})` }}
      />
      <FolioPencil key={`${pose}:${playing}`} pose={pose} playing={playing} priority={size === 128} onShadow={setShadowScale} onDone={onDone} />
      {greeting ? <SketchGreetingBubble text={greeting} /> : null}
    </>
  );

  return (
    <span
      aria-hidden="true"
      className={cn('relative inline-flex shrink-0 items-center justify-center select-none', SIZE_CLASS[size], className)}
      data-mood={mood}
      data-pose={basePose}
      data-folds={folds}
      data-moving={playing}
    >
      {riveSrc ? <RiveGraphic src={riveSrc} stateMachine={FOLIO_RIVE_STATE_MACHINE} inputs={riveInputs} fallback={pencilVisual} /> : pencilVisual}
    </span>
  );
}
