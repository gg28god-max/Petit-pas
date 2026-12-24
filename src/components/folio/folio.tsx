'use client';

import { AnimatePresence, motion, useMotionValue, useReducedMotionConfig, useSpring, useTransform } from 'motion/react';
import dynamic from 'next/dynamic';
import { type PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  /** Enable playful hover/click reaction (defaults to true). */
  interactive?: boolean;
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

const PENCIL_SPARKLES = [
  { x: -30, y: -24, delay: 0, size: 13, color: '#fff8ea', top: '16%', left: '16%' },
  { x: 32, y: -22, delay: 0.04, size: 12, color: '#e8dcff', top: '12%', left: '78%' },
  { x: -24, y: -32, delay: 0.07, size: 10, color: '#ffd5c8', top: '28%', left: '10%' },
  { x: 28, y: -14, delay: 0.05, size: 11, color: '#fff8ea', top: '28%', left: '84%' },
] as const;

/** Hand-sketched graphite/cream pencil star burst played briefly when clicking/tapping Folio. */
function SparkleBurst({ burstId }: { burstId: number }) {
  return (
    <span key={burstId} className="pointer-events-none absolute inset-0 overflow-visible">
      {PENCIL_SPARKLES.map((s, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
          style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
          className="absolute"
          initial={{ opacity: 0, scale: 0.35, x: 0, y: 0, rotate: -18 }}
          animate={{ opacity: [0, 0.9, 0.85, 0], scale: [0.35, 1.12, 0.92, 0.25], x: s.x, y: s.y, rotate: 28 }}
          transition={{ duration: 0.58, delay: s.delay, ease: 'easeOut' }}
        >
          <path
            d="M12 2.2 C12.4 7.8 14.2 10.6 21.6 12 C14.6 13.1 12.6 15.2 12 21.8 C11.2 15.6 9.3 13.2 2.4 12 C9.2 10.8 11.4 8.2 12 2.2 Z"
            fill="none"
            stroke={s.color}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      ))}
    </span>
  );
}

/**
 * Subtle hand-sketched pencil speech bubble floating softly near Folio's waving hand.
 * Drawn with delicate double-stroke organic pencil lines and low-contrast tint so it blends
 * naturally with the 2B graphite rough-animation character.
 */
function SketchGreetingBubble({ text }: { text: string }) {
  const isLong = text.length > 4;
  return (
    <motion.span
      key="sketch-greeting"
      initial={{ opacity: 0, y: 5, scale: 0.88, rotate: -4 }}
      animate={{ opacity: 0.92, y: 0, scale: 1, rotate: -2 }}
      exit={{ opacity: 0, y: 3, scale: 0.92, rotate: -4 }}
      transition={{ duration: 0.26, ease: 'easeOut' }}
      className={cn(
        'pointer-events-none absolute top-[1%] right-[1%] z-20 inline-flex items-center justify-center',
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
    </motion.span>
  );
}

const SIZE_CLASS: Record<FolioSize, string> = {
  64: 'size-16',
  96: 'size-24',
  128: 'size-32',
};

/**
 * Folio, Petit Pas's hand-drawn 2B graphite Disney rough pencil-test mascot:
 * Plays Retina frame-by-frame squash-and-stretch sprite animations across all 6 poses,
 * paired with a subtle hand-sketched speech bubble, gentle sketchbook cursor tilt,
 * click replay + pencil star burst, and full prefers-reduced-motion / Calm Mode support.
 */
export function Folio({
  mood = 'proud-smile',
  folds = 0,
  bird = false,
  size = 96,
  interactive = true,
  greeting,
  riveSrc = FOLIO_RIVE_SRC,
  className,
}: FolioProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const animated = !reduce;
  const basePose = resolveFolioPose(mood, bird);

  const [hovered, setHovered] = useState(false);
  const [boopCount, setBoopCount] = useState(0);
  const [sparkleId, setSparkleId] = useState(0);
  const [shadowScale, setShadowScale] = useState(1);
  const [waveGreetingPeak, setWaveGreetingPeak] = useState(false);
  const sparkleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Subtle sketchbook-page tilt on pointer move (zero React re-renders)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 220, damping: 22, mass: 0.65 });
  const smoothY = useSpring(pointerY, { stiffness: 220, damping: 22, mass: 0.65 });
  const tiltY = useTransform(smoothX, [-1, 1], [-5.5, 5.5]);
  const tiltX = useTransform(smoothY, [-1, 1], [4.5, -4.5]);

  useEffect(() => {
    return () => {
      if (sparkleTimer.current) clearTimeout(sparkleTimer.current);
    };
  }, []);

  const handleStepChange = useCallback(
    ({ shadow, greetingVisible }: { shadow: number; greetingVisible: boolean }) => {
      setShadowScale(shadow);
      setWaveGreetingPeak(greetingVisible);
    },
    [],
  );

  const handlePointerMove = (event: PointerEvent<HTMLSpanElement>) => {
    if (!interactive || !animated) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    pointerX.set(0);
    pointerY.set(0);
  };

  const triggerPlayfulClick = () => {
    if (!interactive || !animated) return;
    const next = boopCount + 1;
    setBoopCount(next);
    setSparkleId(next);
    if (sparkleTimer.current) clearTimeout(sparkleTimer.current);
    sparkleTimer.current = setTimeout(() => setSparkleId(0), 650);
  };

  const riveInputs = useMemo(
    () => ({ pose: FOLIO_POSE_INDEX[basePose], isHovered: hovered }),
    [basePose, hovered],
  );
  const riveTrigger = useMemo(() => ({ name: 'react', count: boopCount }), [boopCount]);

  const showSketchGreeting = Boolean(greeting) && animated && (hovered || waveGreetingPeak);

  const pencilVisual = (
    <>
      {/* Soft grounded shadow under Folio's feet, scaling gently with squash & stretch */}
      <span
        className="pointer-events-none absolute inset-x-0 bottom-[2.5%] mx-auto h-[6.5%] w-[52%] rounded-full bg-black/50 blur-[4px] transition-transform duration-100"
        style={{ transform: `scaleX(${animated ? shadowScale : 1})` }}
      />

      {/* Subtle sketchbook cursor tilt + soft hover lift */}
      <motion.span
        className="relative block size-full"
        style={animated ? { rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' } : undefined}
        animate={animated ? (hovered ? { y: -3, scale: 1.02 } : { y: 0, scale: 1 }) : undefined}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      >
        {/* Smooth pose transition between journey steps */}
        <motion.span
          key={basePose}
          className="relative block size-full"
          initial={animated ? { opacity: 0.65, scale: 0.96 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={animated ? { duration: 0.22, ease: 'easeOut' } : { duration: 0 }}
        >
          <FolioPencil
            pose={basePose}
            animated={animated}
            hovered={hovered}
            reactCount={boopCount}
            priority={size === 128}
            onStepChange={handleStepChange}
          />
        </motion.span>
      </motion.span>

      {/* Subtle hand-sketched speech bubble synced softly with Folio's wave or hover */}
      <AnimatePresence>
        {showSketchGreeting && greeting ? <SketchGreetingBubble text={greeting} /> : null}
      </AnimatePresence>

      {/* Hand-drawn pencil star burst on click/tap */}
      {sparkleId > 0 && animated ? <SparkleBurst burstId={sparkleId} /> : null}
    </>
  );

  return (
    <span
      aria-hidden="true"
      style={animated ? { perspective: 760 } : undefined}
      onPointerEnter={interactive ? () => setHovered(true) : undefined}
      onPointerMove={interactive ? handlePointerMove : undefined}
      onPointerLeave={interactive ? handlePointerLeave : undefined}
      onClick={interactive ? triggerPlayfulClick : undefined}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center select-none',
        SIZE_CLASS[size],
        interactive && 'cursor-pointer',
        className,
      )}
      data-mood={mood}
      data-pose={basePose}
      data-folds={folds}
      data-animated={animated ? 'true' : 'false'}
    >
      {riveSrc ? (
        <RiveGraphic
          src={riveSrc}
          stateMachine={FOLIO_RIVE_STATE_MACHINE}
          inputs={riveInputs}
          trigger={riveTrigger}
          fallback={pencilVisual}
        />
      ) : (
        pencilVisual
      )}
    </span>
  );
}
