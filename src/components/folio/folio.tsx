'use client';

import { motion, useReducedMotionConfig } from 'motion/react';
import dynamic from 'next/dynamic';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { FOLIO_POSE_INDEX, FOLIO_RIVE_SRC, FOLIO_RIVE_STATE_MACHINE } from '@/lib/rive/runtime';
import { cn } from '@/lib/utils';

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
  /** Stage 7 / completion: triggers the Victory Jump celebration pose with confetti. */
  bird?: boolean;
  size?: FolioSize;
  /** Enable playful hover/click reaction (defaults to true). */
  interactive?: boolean;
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

type EyeSpec = { cx: number; cy: number; rx: number; ry: number };

/** Pixel-measured eye coordinates mapped to the 512×512 SVG blink overlay for the 1024×1024 3D WebP poses. */
const POSE_EYES: Partial<Record<FolioPose, [EyeSpec, EyeSpec]>> = {
  'proud-smile': [
    { cx: 199.5, cy: 229.5, rx: 17.5, ry: 21.5 },
    { cx: 313.5, cy: 229.0, rx: 17.5, ry: 21.0 },
  ],
  'cheerful-wave': [
    { cx: 198.5, cy: 230.0, rx: 17.5, ry: 21.0 },
    { cx: 313.5, cy: 230.0, rx: 17.5, ry: 21.0 },
  ],
  thrilled: [
    { cx: 196.0, cy: 214.0, rx: 18.0, ry: 22.0 },
    { cx: 308.0, cy: 203.5, rx: 17.0, ry: 21.5 },
  ],
  'eager-ready': [
    { cx: 199.5, cy: 222.0, rx: 16.5, ry: 21.0 },
    { cx: 306.0, cy: 228.0, rx: 17.0, ry: 21.0 },
  ],
};

let preloaded = false;
function preloadPoses() {
  if (preloaded || typeof window === 'undefined') return;
  preloaded = true;
  const srcs = [
    ...FOLIO_POSES.map((pose) => `/folio/${pose}.webp`),
    '/folio/cheerful-wave-body.webp',
    '/folio/cheerful-wave-arm.webp',
  ];
  for (const src of srcs) {
    const img = new window.Image();
    img.src = src;
  }
}

/**
 * Natural periodic blinking every 3–5 seconds with organic variation (and occasional quick double-blink).
 * Disabled automatically when reduced motion is active or on closed-eye poses.
 */
function useNaturalBlink(enabled: boolean) {
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    let t3: ReturnType<typeof setTimeout>;
    let t4: ReturnType<typeof setTimeout>;

    const schedule = () => {
      const wait = 3000 + Math.random() * 2000;
      t1 = setTimeout(() => {
        if (!alive) return;
        setClosed(true);
        t2 = setTimeout(() => {
          if (!alive) return;
          setClosed(false);
          if (Math.random() < 0.16) {
            t3 = setTimeout(() => {
              if (!alive) return;
              setClosed(true);
              t4 = setTimeout(() => {
                if (!alive) return;
                setClosed(false);
                schedule();
              }, 110);
            }, 130);
          } else {
            schedule();
          }
        }, 125);
      }, wait);
    };

    schedule();
    return () => {
      alive = false;
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [enabled]);
  return closed && enabled;
}

/** Soft warm-cream eyelid overlay matched to Folio's 3D face shading for seamless blinking. */
function BlinkOverlay({ eyes, id }: { eyes: [EyeSpec, EyeSpec]; id: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-0 size-full"
    >
      <defs>
        <radialGradient id={`${id}-lid`} cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#fff4df" />
          <stop offset="72%" stopColor="#fbead0" />
          <stop offset="100%" stopColor="#f5dfb9" stopOpacity="0" />
        </radialGradient>
      </defs>
      {eyes.map((e, i) => (
        <g key={i}>
          {/* Soft cream mask blending naturally over the glossy eye */}
          <ellipse cx={e.cx} cy={e.cy} rx={e.rx + 7} ry={e.ry + 6} fill={`url(#${id}-lid)`} />
          {/* Gentle closed-eye curve */}
          <path
            d={`M${e.cx - e.rx * 0.85} ${e.cy + 2} Q${e.cx} ${e.cy + 10} ${e.cx + e.rx * 0.85} ${e.cy + 2}`}
            fill="none"
            stroke="#4b3228"
            strokeWidth={7.5}
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}

const SIZE_CLASS: Record<FolioSize, string> = {
  64: 'size-16',
  96: 'size-24',
  128: 'size-32',
};

/**
 * Folio, the redesigned 3D resume mascot:
 * Renders self-hosted transparent 3D WebP poses from the character sheet, driven by
 * Framer Motion spring transitions, GPU-composited CSS idle motion, organic periodic blinking,
 * playful hover/click reactions, and full prefers-reduced-motion / Calm Mode support.
 * Uses the same 6-pose API so a Rive (.riv) state machine can drop in cleanly later.
 */
export function Folio({
  mood = 'proud-smile',
  folds = 0,
  bird = false,
  size = 96,
  interactive = true,
  riveSrc = FOLIO_RIVE_SRC,
  className,
}: FolioProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const animated = !reduce;
  const basePose = resolveFolioPose(mood, bird);

  const [hovered, setHovered] = useState(false);
  const [clickedPose, setClickedPose] = useState<FolioPose | null>(null);
  const [reactCount, setReactCount] = useState(0);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    preloadPoses();
    return () => {
      if (clickTimer.current) clearTimeout(clickTimer.current);
    };
  }, []);

  const hoverPose: FolioPose | null =
    interactive && animated && hovered
      ? basePose === 'eager-ready'
        ? 'cheerful-wave'
        : basePose === 'victory-jump'
          ? 'victory-jump'
          : 'eager-ready'
      : null;

  const activePose: FolioPose = clickedPose ?? hoverPose ?? basePose;
  const eyes = POSE_EYES[activePose];
  const blink = useNaturalBlink(animated && Boolean(eyes));
  const id = `folio${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const triggerPlayfulClick = () => {
    if (!interactive) return;
    setReactCount((c) => c + 1);
    const next: FolioPose =
      basePose === 'cheerful-wave'
        ? 'eager-ready'
        : basePose === 'victory-jump'
          ? 'thrilled'
          : 'cheerful-wave';
    setClickedPose(next);
    if (clickTimer.current) clearTimeout(clickTimer.current);
    clickTimer.current = setTimeout(() => setClickedPose(null), 1600);
  };

  const riveInputs = useMemo(
    () => ({ pose: FOLIO_POSE_INDEX[basePose], isHovered: hovered }),
    [basePose, hovered],
  );
  const riveTrigger = useMemo(() => ({ name: 'react', count: reactCount }), [reactCount]);

  const isAirborne = activePose === 'victory-jump';
  const isWaving = activePose === 'cheerful-wave';
  // Keep Cheerful Wave's body completely still so only the waving arm moves cleanly.
  const motionClass = !animated || isWaving
    ? undefined
    : activePose === 'victory-jump'
      ? 'folio-jump'
      : activePose === 'thrilled'
        ? 'folio-thrilled'
        : 'folio-idle';

  const webpVisual = (
    <>
      {/* Soft centered ground shadow */}
      <span
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-[3%] mx-auto h-[8%] rounded-full bg-black/45 blur-[4px]',
          isAirborne ? 'w-[42%] opacity-60' : 'w-[58%] opacity-85',
          animated && !isWaving && (isAirborne ? 'folio-shadow-jump' : 'folio-shadow-idle'),
        )}
      />

      {/* Idle breathing / floating loop container (still on Cheerful Wave so only the arm waves) */}
      <span className={cn('relative block size-full', motionClass)}>
        {/* Smooth spring transition when switching poses or reacting on hover/click */}
        <motion.span
          key={activePose}
          className="relative block size-full"
          initial={animated ? { opacity: 0.55, scale: 0.93, y: 3 } : false}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={animated ? { type: 'spring', stiffness: 420, damping: 24, mass: 0.7 } : { duration: 0 }}
        >
          {isWaving ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/folio/cheerful-wave-arm.webp"
                alt=""
                width={1024}
                height={1024}
                draggable={false}
                decoding="async"
                loading="eager"
                fetchPriority={size >= 128 ? 'high' : undefined}
                style={{ transformOrigin: '22.95% 54.64%' }}
                className={cn('pointer-events-none absolute inset-0 block size-full object-contain', animated && 'folio-arm-wave')}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/folio/cheerful-wave-body.webp"
                alt=""
                width={1024}
                height={1024}
                draggable={false}
                decoding="async"
                loading="eager"
                fetchPriority={size >= 128 ? 'high' : undefined}
                className="relative block size-full object-contain"
              />
            </>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={`/folio/${activePose}.webp`}
              alt=""
              width={1024}
              height={1024}
              draggable={false}
              decoding="async"
              loading="eager"
              fetchPriority={size >= 128 ? 'high' : undefined}
              className="block size-full object-contain"
            />
          )}
          {blink && eyes ? <BlinkOverlay eyes={eyes} id={id} /> : null}
        </motion.span>
      </span>
    </>
  );

  return (
    <span
      aria-hidden="true"
      onPointerEnter={interactive ? () => setHovered(true) : undefined}
      onPointerLeave={interactive ? () => setHovered(false) : undefined}
      onClick={interactive ? triggerPlayfulClick : undefined}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center select-none',
        SIZE_CLASS[size],
        interactive && 'cursor-pointer',
        className,
      )}
      data-mood={mood}
      data-pose={activePose}
      data-folds={folds}
      data-animated={animated ? 'true' : 'false'}
    >
      {riveSrc ? (
        <RiveGraphic
          src={riveSrc}
          stateMachine={FOLIO_RIVE_STATE_MACHINE}
          inputs={riveInputs}
          trigger={riveTrigger}
          fallback={webpVisual}
        />
      ) : (
        webpVisual
      )}
    </span>
  );
}
