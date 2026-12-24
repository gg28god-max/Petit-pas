'use client';

import { AnimatePresence, type MotionValue, motion, useMotionValue, useReducedMotionConfig, useSpring, useTransform } from 'motion/react';
import dynamic from 'next/dynamic';
import { type PointerEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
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
  /** Optional short greeting pill shown beside Folio's hand on hover (used on the home hero). */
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

/** Subtle cursor-tracking eye overlay clipped inside Folio's glossy dark eyes when hovered. */
function EyeTrackOverlay({
  eyes,
  id,
  active,
  eyeX,
  eyeY,
}: {
  eyes: [EyeSpec, EyeSpec];
  id: string;
  active: boolean;
  eyeX: MotionValue<number>;
  eyeY: MotionValue<number>;
}) {
  return (
    <motion.svg
      viewBox="0 0 512 512"
      aria-hidden="true"
      focusable="false"
      initial={false}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      className="pointer-events-none absolute inset-0 size-full"
    >
      <defs>
        <radialGradient id={`${id}-eye-bg`} cx="55%" cy="62%" r="68%">
          <stop offset="0%" stopColor="#3e3542" />
          <stop offset="65%" stopColor="#2d2734" />
          <stop offset="100%" stopColor="#201921" />
        </radialGradient>
        {eyes.map((e, i) => (
          <clipPath key={i} id={`${id}-eye-clip-${i}`}>
            <ellipse cx={e.cx} cy={e.cy} rx={e.rx * 0.88} ry={e.ry * 0.88} />
          </clipPath>
        ))}
      </defs>
      {eyes.map((e, i) => (
        <g key={i} clipPath={`url(#${id}-eye-clip-${i})`}>
          {/* Matches Folio's native glossy dark eye interior so the static highlight never doubles */}
          <ellipse cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill={`url(#${id}-eye-bg)`} />
          <motion.g style={{ x: eyeX, y: eyeY }}>
            {/* Subtle deep pupil core */}
            <ellipse cx={e.cx} cy={e.cy + 1} rx={e.rx * 0.56} ry={e.ry * 0.58} fill="#1b1521" opacity={0.55} />
            {/* Crisp upper-left specular highlight */}
            <ellipse cx={e.cx - e.rx * 0.28} cy={e.cy - e.ry * 0.3} rx={4.8} ry={5.4} fill="#ffffff" />
            {/* Tiny lower-right ambient catchlight */}
            <circle cx={e.cx + e.rx * 0.3} cy={e.cy + e.ry * 0.34} r={2} fill="#ffffff" opacity={0.45} />
          </motion.g>
        </g>
      ))}
    </motion.svg>
  );
}

const SPARKLES = [
  { x: -34, y: -26, delay: 0, size: 12, color: '#ffc93c', top: '16%', left: '16%' },
  { x: 34, y: -24, delay: 0.04, size: 11, color: '#62c6ff', top: '14%', left: '78%' },
  { x: -28, y: -34, delay: 0.07, size: 9, color: '#ff8a73', top: '28%', left: '10%' },
  { x: 30, y: -14, delay: 0.05, size: 10, color: '#3ddc97', top: '30%', left: '84%' },
] as const;

/** Cheerful 4-star burst played briefly when clicking/tapping Folio. */
function SparkleBurst({ burstId }: { burstId: number }) {
  return (
    <span key={burstId} className="pointer-events-none absolute inset-0 overflow-visible">
      {SPARKLES.map((s, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
          style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
          className="absolute"
          initial={{ opacity: 0, scale: 0.3, x: 0, y: 0, rotate: -25 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.3, 1.15, 0.9, 0.2], x: s.x, y: s.y, rotate: 40 }}
          transition={{ duration: 0.62, delay: s.delay, ease: 'easeOut' }}
        >
          <path d="M12 1.5 L14.8 9.2 L22.5 12 L14.8 14.8 L12 22.5 L9.2 14.8 L1.5 12 L9.2 9.2 Z" fill={s.color} />
        </motion.svg>
      ))}
    </span>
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
  const sparkleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Spring-driven pointer tracking (zero React re-renders on mouse move)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 240, damping: 20, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 240, damping: 20, mass: 0.6 });
  const tiltY = useTransform(smoothX, [-1, 1], [-10, 10]);
  const tiltX = useTransform(smoothY, [-1, 1], [8, -8]);
  const eyeX = useTransform(smoothX, [-1, 1], [-4.5, 4.5]);
  const eyeY = useTransform(smoothY, [-1, 1], [-3.5, 3.5]);

  useEffect(() => {
    preloadPoses();
    return () => {
      if (sparkleTimer.current) clearTimeout(sparkleTimer.current);
    };
  }, []);

  const activePose: FolioPose = basePose;
  const eyes = POSE_EYES[activePose];
  const blink = useNaturalBlink(animated && Boolean(eyes));
  const id = `folio${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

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
    sparkleTimer.current = setTimeout(() => setSparkleId(0), 700);
  };

  const riveInputs = useMemo(
    () => ({ pose: FOLIO_POSE_INDEX[basePose], isHovered: hovered }),
    [basePose, hovered],
  );
  const riveTrigger = useMemo(() => ({ name: 'react', count: boopCount }), [boopCount]);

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
      {/* Soft centered ground shadow — subtly softens as Folio lifts on hover */}
      <span
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-[3%] mx-auto h-[8%] rounded-full bg-black/45 blur-[4px] transition-[transform,opacity] duration-200',
          isAirborne ? 'w-[42%] opacity-60' : 'w-[58%] opacity-85',
          hovered && animated && 'scale-95 opacity-65',
          animated && !isWaving && (isAirborne ? 'folio-shadow-jump' : 'folio-shadow-idle'),
        )}
      />

      {/* Idle breathing / floating loop container (still on Cheerful Wave so only the arm waves) */}
      <span className={cn('relative block size-full', motionClass)}>
        {/* Elastic 3D cursor tilt + gentle hover lift */}
        <motion.span
          className="relative block size-full"
          style={animated ? { rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' } : undefined}
          animate={animated ? (hovered ? { y: -4, scale: 1.03 } : { y: 0, scale: 1 }) : undefined}
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        >
          {/* Squishy cartoon "boop" hop on click/tap */}
          <motion.span
            key={`boop-${boopCount}`}
            className="relative block size-full"
            style={{ transformOrigin: '50% 92%' }}
            animate={
              animated && boopCount > 0
                ? {
                    scaleX: [1, 1.09, 0.94, 1.03, 1],
                    scaleY: [1, 0.91, 1.08, 0.98, 1],
                    y: [0, 3, -12, 0, 0],
                  }
                : undefined
            }
            transition={{ duration: 0.52, ease: 'easeOut' }}
          >
            {/* Smooth spring transition when base pose changes between journey steps */}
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
                    className={cn(
                      'pointer-events-none absolute inset-0 block size-full object-contain',
                      animated && (hovered ? 'folio-arm-wave-excited' : 'folio-arm-wave'),
                    )}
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
              {animated && eyes && !blink ? (
                <EyeTrackOverlay eyes={eyes} id={id} active={hovered} eyeX={eyeX} eyeY={eyeY} />
              ) : null}
              {blink && eyes ? <BlinkOverlay eyes={eyes} id={id} /> : null}
            </motion.span>
          </motion.span>
        </motion.span>
      </span>

      {/* Tiny floating greeting pill on hover (home hero) */}
      <AnimatePresence>
        {greeting && hovered && animated ? (
          <motion.span
            key="greeting"
            initial={{ opacity: 0, y: 8, scale: 0.84 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
            className="pointer-events-none absolute top-[10%] left-[2%] z-20 rounded-pill bg-card/95 px-3 py-1 text-xs font-bold whitespace-nowrap text-foreground shadow-raise ring-1 ring-white/15"
          >
            {greeting}
          </motion.span>
        ) : null}
      </AnimatePresence>

      {/* Click sparkle burst */}
      {sparkleId > 0 && animated ? <SparkleBurst burstId={sparkleId} /> : null}
    </>
  );

  return (
    <span
      aria-hidden="true"
      style={animated ? { perspective: 700 } : undefined}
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
