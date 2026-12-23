'use client';

import { useReducedMotionConfig } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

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

const INK = '#2b2030';
const BROW = '#54382c';
const MOUTH_DARK = '#5b2a26';
const TONGUE = '#f07b79';
const CHEEK = '#ff8b80';
const RESUME_LINE = '#dec8ac';
const AVATAR_BG = '#ebd7bd';
const AVATAR_FG = '#c1a280';

// 3D rounded resume silhouette with folded top-right corner, centered cleanly in 160x160 viewBox.
const PAGE_BODY =
  'M46 22 H101 Q105 22 108 25 L125 42 Q128 45 128 49 V114 Q128 128 114 128 H46 Q32 128 32 114 V36 Q32 22 46 22 Z';
const DOG_EAR = 'M104 23 L126 45 H112 Q104 45 104 37 Z';
const BLUE_CORNER = 'M30 97 L63 130 H30 Z';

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
      const wait = 3000 + Math.random() * 2000; // 3–5s natural variation
      t1 = setTimeout(() => {
        if (!alive) return;
        setClosed(true);
        t2 = setTimeout(() => {
          if (!alive) return;
          setClosed(false);
          // Occasional natural double-blink (~16%) so it never feels mechanical.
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

function Defs({ id }: { id: string }) {
  return (
    <defs>
      {/* Warm 3D cream page shading */}
      <radialGradient id={`${id}-page`} cx="30%" cy="22%" r="86%">
        <stop offset="0%" stopColor="#fffef9" />
        <stop offset="48%" stopColor="#fff5e3" />
        <stop offset="85%" stopColor="#f4dfc1" />
        <stop offset="100%" stopColor="#e8cca5" />
      </radialGradient>

      {/* Soft cream 3D side/bottom thickness edge */}
      <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#efd8b8" />
        <stop offset="100%" stopColor="#d4b389" />
      </linearGradient>

      {/* Folded white-lavender top-right corner */}
      <linearGradient id={`${id}-ear`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#f3eff9" />
        <stop offset="100%" stopColor="#ded6eb" />
      </linearGradient>

      {/* Light sky-blue bottom-left corner accent */}
      <linearGradient id={`${id}-blue`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#89ccf6" />
        <stop offset="100%" stopColor="#4ea6e2" />
      </linearGradient>

      {/* 3D plump cream limbs */}
      <radialGradient id={`${id}-limb`} cx="32%" cy="28%" r="82%">
        <stop offset="0%" stopColor="#fffcf5" />
        <stop offset="55%" stopColor="#f8e5ca" />
        <stop offset="100%" stopColor="#dbb990" />
      </radialGradient>

      {/* Navy tie base + subtle 3D cylinder sheen */}
      <linearGradient id={`${id}-tie`} x1="0" y1="0" x2="1" y2="0.2">
        <stop offset="0%" stopColor="#445484" />
        <stop offset="45%" stopColor="#2e3b63" />
        <stop offset="100%" stopColor="#1e2744" />
      </linearGradient>

      {/* Brown leather briefcase */}
      <linearGradient id={`${id}-case`} x1="0.15" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#b06f44" />
        <stop offset="52%" stopColor="#8c502b" />
        <stop offset="100%" stopColor="#65351a" />
      </linearGradient>
      <linearGradient id={`${id}-case-flap`} x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#bd7a4e" />
        <stop offset="100%" stopColor="#854925" />
      </linearGradient>

      {/* Gold briefcase clasp */}
      <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff0a8" />
        <stop offset="50%" stopColor="#f0b93b" />
        <stop offset="100%" stopColor="#b87c16" />
      </linearGradient>

      {/* Soft clay rim light & warm ambient underside */}
      <filter id={`${id}-clay`} x="-22%" y="-22%" width="144%" height="144%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="3.4" result="blur" />
        <feOffset in="blur" dx="-2.8" dy="-4" result="upLeft" />
        <feComposite in="SourceAlpha" in2="upLeft" operator="out" result="lowRim" />
        <feFlood floodColor="#6e4326" floodOpacity="0.28" />
        <feComposite in2="lowRim" operator="in" result="shade" />
        <feOffset in="blur" dx="2.4" dy="3" result="downRight" />
        <feComposite in="SourceAlpha" in2="downRight" operator="out" result="highRim" />
        <feFlood floodColor="#ffffff" floodOpacity="0.72" />
        <feComposite in2="highRim" operator="in" result="light" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="shade" />
          <feMergeNode in="light" />
        </feMerge>
      </filter>

      {/* Subtle soft blur for blush cheeks & drop shadows */}
      <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
      <filter id={`${id}-shadow`} x="-50%" y="-200%" width="200%" height="500%">
        <feGaussianBlur stdDeviation="3.2" />
      </filter>

      <clipPath id={`${id}-page-clip`}>
        <path d={PAGE_BODY} />
      </clipPath>
      <clipPath id={`${id}-tie-clip`}>
        <path d="M74 96 Q80 94 86 96 L84 102 L87 118 Q87 120 80 126 Q73 120 73 118 L76 102 Z" />
      </clipPath>
    </defs>
  );
}

/** 3D-styled brown leather briefcase with gold clasp, drawn around its handle grip at (0, 0). */
function Briefcase({ id, transform, swing }: { id: string; transform: string; swing?: boolean }) {
  return (
    <g transform={transform}>
      <g className={swing ? 'folio-briefcase-swing' : undefined}>
        {/* Top handle */}
        <path
          d="M-6 2 V-3.5 Q-6 -7 -2 -7 H2 Q6 -7 6 -3.5 V2"
          fill="none"
          stroke="#68381d"
          strokeWidth={3.6}
          strokeLinecap="round"
        />
        <path
          d="M-5.5 1.5 V-3.2 Q-5.5 -6 -2 -6 H2 Q5.5 -6 5.5 -3.2 V1.5"
          fill="none"
          stroke="#aa6a40"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        {/* Briefcase body */}
        <g filter={`url(#${id}-clay)`}>
          <rect x={-16} y={1} width={32} height={24} rx={5.5} fill={`url(#${id}-case)`} />
          {/* Curved front flap */}
          <path
            d="M-16 6.5 Q-16 1 -10.5 1 H10.5 Q16 1 16 6.5 V10 Q8 14.5 0 14.5 Q-8 14.5 -16 10 Z"
            fill={`url(#${id}-case-flap)`}
          />
        </g>
        {/* Soft flap shadow crease */}
        <path d="M-14 11 Q0 16 14 11" fill="none" stroke="#45210e" strokeOpacity={0.35} strokeWidth={1.3} strokeLinecap="round" />
        {/* Gold clasp */}
        <rect x={-3.5} y={10.5} width={7} height={6} rx={1.6} fill={`url(#${id}-gold)`} stroke="#8f5c0d" strokeWidth={0.6} />
        <line x1={-2} y1={13.5} x2={2} y2={13.5} stroke="#9c6812" strokeWidth={0.8} strokeLinecap="round" />
      </g>
    </g>
  );
}

/** Navy & coral-red diagonally striped tie centered below Folio's smile. */
function Tie({ id }: { id: string }) {
  return (
    <g>
      {/* Subtle drop shadow on resume page */}
      <path
        d="M75 97 Q81 95 87 97 L85 103 L88 119 Q88 121 81 127 Q74 121 74 119 L77 103 Z"
        fill="#6e472c"
        opacity={0.22}
        filter={`url(#${id}-soft)`}
      />
      <g clipPath={`url(#${id}-tie-clip)`}>
        <rect x={71} y={93} width={18} height={35} fill={`url(#${id}-tie)`} />
        {/* Diagonal red stripes */}
        <g stroke="#d45260" strokeWidth={2.2} strokeLinecap="round">
          <line x1={69} y1={102} x2={89} y2={92} />
          <line x1={69} y1={110} x2={89} y2={100} />
          <line x1={69} y1={118} x2={89} y2={108} />
          <line x1={69} y1={126} x2={89} y2={116} />
          <line x1={69} y1={134} x2={89} y2={124} />
        </g>
        {/* Soft specular highlight along left side */}
        <rect x={75} y={95} width={2.4} height={30} fill="#ffffff" opacity={0.14} />
      </g>
      {/* Knot crease */}
      <path d="M75.5 102 Q80 104 84.5 102" fill="none" stroke="#182038" strokeWidth={1.1} strokeLinecap="round" opacity={0.7} />
    </g>
  );
}

/** Subtle resume profile icon (top-left) and text bars on the cream page. */
function ResumeDetails() {
  return (
    <g>
      {/* Top-left profile photo icon */}
      <rect x={42} y={32} width={16} height={17} rx={3.5} fill={AVATAR_BG} />
      <circle cx={50} cy={38} r={2.8} fill={AVATAR_FG} />
      <path d="M45 46.5 Q45 42.2 50 42.2 Q55 42.2 55 46.5 Z" fill={AVATAR_FG} />

      {/* Top header lines beside avatar */}
      <rect x={63} y={34} width={22} height={2.6} rx={1.3} fill={RESUME_LINE} />
      <rect x={63} y={39.5} width={29} height={2.6} rx={1.3} fill={RESUME_LINE} />
      <rect x={63} y={45} width={25} height={2.6} rx={1.3} fill={RESUME_LINE} />

      {/* Lower body lines behind tie */}
      <rect x={44} y={100} width={68} height={2.5} rx={1.25} fill={RESUME_LINE} opacity={0.85} />
      <rect x={44} y={107} width={58} height={2.5} rx={1.25} fill={RESUME_LINE} opacity={0.8} />
      <rect x={44} y={114} width={44} height={2.5} rx={1.25} fill={RESUME_LINE} opacity={0.7} />
    </g>
  );
}

function EyesAndBrows({ pose, blink }: { pose: FolioPose; blink: boolean }) {
  const xs = [64, 96] as const;
  const cy = 69;

  return (
    <g>
      {/* Eyebrows */}
      {pose === 'blissful' ? (
        <>
          <path d="M58 55 Q64 52 69 55" fill="none" stroke={BROW} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M91 55 Q96 52 102 55" fill="none" stroke={BROW} strokeWidth={2.4} strokeLinecap="round" />
        </>
      ) : pose === 'victory-jump' ? (
        <>
          <path d="M58 53 Q64 49.5 70 53" fill="none" stroke={BROW} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M90 53 Q96 49.5 102 53" fill="none" stroke={BROW} strokeWidth={2.4} strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M58 56 Q64 52.5 70 55" fill="none" stroke={BROW} strokeWidth={2.5} strokeLinecap="round" />
          <path d="M90 55 Q96 52.5 102 56" fill="none" stroke={BROW} strokeWidth={2.5} strokeLinecap="round" />
        </>
      )}

      {/* Eyes */}
      {xs.map((x, idx) => {
        if (pose === 'blissful') {
          return (
            <path
              key={x}
              d={`M${x - 7} ${cy + 1} Q${x} ${cy - 7} ${x + 7} ${cy + 1}`}
              fill="none"
              stroke={INK}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
          );
        }
        if (pose === 'victory-jump') {
          // Joyful > < eyes
          return idx === 0 ? (
            <path
              key={x}
              d={`M${x - 6} ${cy - 5} L${x + 5} ${cy} L${x - 6} ${cy + 5}`}
              fill="none"
              stroke={INK}
              strokeWidth={3.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <path
              key={x}
              d={`M${x + 6} ${cy - 5} L${x - 5} ${cy} L${x + 6} ${cy + 5}`}
              fill="none"
              stroke={INK}
              strokeWidth={3.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        }

        return (
          <g
            key={x}
            style={{
              transformOrigin: `${x}px ${cy}px`,
              transform: blink ? 'scaleY(0.1)' : 'scaleY(1)',
              transition: 'transform 65ms ease-in-out',
            }}
          >
            <ellipse cx={x} cy={cy} rx={6.4} ry={7.6} fill={INK} />
            {/* Subtle warm lower eye reflection */}
            <ellipse cx={x + 1} cy={cy + 4.4} rx={3.4} ry={1.5} fill="#5e4b6b" opacity={0.45} />
            {pose === 'thrilled' ? (
              <>
                {/* Starry excited catchlight */}
                <path
                  d={`M${x - 1} ${cy - 4.5} L${x + 0.2} ${cy - 1.3} L${x + 3.4} ${cy - 0.1} L${x + 0.2} ${cy + 1.1} L${x - 1} ${cy + 4.3} L${x - 2.2} ${cy + 1.1} L${x - 5.4} ${cy - 0.1} L${x - 2.2} ${cy - 1.3} Z`}
                  fill="#ffffff"
                />
                <circle cx={x + 2.8} cy={cy - 3.6} r={1.2} fill="#ffe07d" />
              </>
            ) : (
              <>
                {/* Classic dual glossy catchlights */}
                <circle cx={x - 2} cy={cy - 2.8} r={2.3} fill="#ffffff" />
                <circle cx={x + 2.2} cy={cy + 2.5} r={1.0} fill="#ffffff" opacity={0.85} />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Mouth({ pose }: { pose: FolioPose }) {
  const cx = 80;
  const cy = 78;
  if (pose === 'proud-smile' || pose === 'blissful') {
    return <path d={`M${cx - 8} ${cy - 1} Q${cx} ${cy + 7} ${cx + 8} ${cy - 1}`} fill="none" stroke={BROW} strokeWidth={3} strokeLinecap="round" />;
  }
  if (pose === 'victory-jump') {
    return (
      <g>
        <path
          d={`M${cx - 12} ${cy - 2} Q${cx} ${cy + 1} ${cx + 12} ${cy - 2} Q${cx + 11} ${cy + 12} ${cx} ${cy + 12} Q${cx - 11} ${cy + 12} ${cx - 12} ${cy - 2} Z`}
          fill={MOUTH_DARK}
        />
        <path d={`M${cx - 6.5} ${cy + 8.5} Q${cx} ${cy + 4.5} ${cx + 6.5} ${cy + 8.5} Q${cx} ${cy + 12} ${cx - 6.5} ${cy + 8.5} Z`} fill={TONGUE} />
      </g>
    );
  }
  // Cheerful Wave, Thrilled, Eager & Ready: warm open smile with tongue
  return (
    <g>
      <path
        d={`M${cx - 10} ${cy - 1.5} Q${cx} ${cy + 0.5} ${cx + 10} ${cy - 1.5} Q${cx + 9} ${cy + 10} ${cx} ${cy + 10} Q${cx - 9} ${cy + 10} ${cx - 10} ${cy - 1.5} Z`}
        fill={MOUTH_DARK}
      />
      <path d={`M${cx - 5.5} ${cy + 7} Q${cx} ${cy + 3.8} ${cx + 5.5} ${cy + 7} Q${cx} ${cy + 10} ${cx - 5.5} ${cy + 7} Z`} fill={TONGUE} />
    </g>
  );
}

/** Cute plump 3D arm stroke helper. */
function ArmPath({ d, id }: { d: string; id: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#d5b389" strokeWidth={11.5} />
      <path d={d} stroke={`url(#${id}-limb)`} strokeWidth={8.5} transform="translate(-0.8 -1)" />
    </g>
  );
}

function LeftArm({ pose, id, animated }: { pose: FolioPose; id: string; animated: boolean }) {
  if (pose === 'blissful') return null; // Blissful arms render IN FRONT of the briefcase!

  if (pose === 'cheerful-wave') {
    return (
      <g
        className={animated ? 'folio-wave' : undefined}
        style={{ transformOrigin: '34px 86px' }}
      >
        <ArmPath id={id} d="M34 86 Q19 80 14 66" />
        {/* Waving hand with cute rounded fingers */}
        <g filter={`url(#${id}-clay)`} fill={`url(#${id}-limb)`}>
          <circle cx={13} cy={63} r={5.4} />
          <ellipse cx={7} cy={59.5} rx={2.2} ry={4.6} transform="rotate(-38 7 59.5)" />
          <ellipse cx={10.5} cy={55.5} rx={2.1} ry={5} transform="rotate(-14 10.5 55.5)" />
          <ellipse cx={15} cy={55.5} rx={2.1} ry={4.8} transform="rotate(10 15 55.5)" />
          <ellipse cx={18.5} cy={58.5} rx={1.9} ry={4} transform="rotate(32 18.5 58.5)" />
        </g>
      </g>
    );
  }

  if (pose === 'thrilled') {
    return (
      <g className={animated ? 'folio-wave' : undefined} style={{ transformOrigin: '34px 86px' }}>
        <ArmPath id={id} d="M34 86 Q18 82 11 70" />
        <g filter={`url(#${id}-clay)`} fill={`url(#${id}-limb)`}>
          <circle cx={10.5} cy={67} r={5.2} />
          <ellipse cx={5} cy={64} rx={2} ry={4.4} transform="rotate(-44 5 64)" />
          <ellipse cx={8.5} cy={60} rx={2} ry={4.6} transform="rotate(-16 8.5 60)" />
          <ellipse cx={13} cy={60} rx={2} ry={4.4} transform="rotate(12 13 60)" />
          <ellipse cx={16.5} cy={63} rx={1.8} ry={3.8} transform="rotate(35 16.5 63)" />
        </g>
      </g>
    );
  }

  if (pose === 'victory-jump') {
    return (
      <g className={animated ? 'folio-arm-pump' : undefined} style={{ transformOrigin: '34px 84px' }}>
        <ArmPath id={id} d="M34 84 Q18 76 15 62" />
        {/* Cheerful little fist pump */}
        <g filter={`url(#${id}-clay)`} fill={`url(#${id}-limb)`}>
          <circle cx={14.5} cy={59.5} r={6.2} />
          <ellipse cx={19.5} cy={57.5} rx={2.6} ry={3.4} transform="rotate(24 19.5 57.5)" />
        </g>
      </g>
    );
  }

  if (pose === 'eager-ready') {
    return (
      <g className={animated ? 'folio-thumbs' : undefined} style={{ transformOrigin: '34px 86px' }}>
        <ArmPath id={id} d="M34 86 Q21 86 15 80" />
        {/* Friendly thumbs-up hand */}
        <g filter={`url(#${id}-clay)`} fill={`url(#${id}-limb)`}>
          <rect x={8.5} y={74.5} width={11.5} height={11} rx={5.2} />
          <rect x={12} y={64} width={5.2} height={12} rx={2.6} />
        </g>
      </g>
    );
  }

  // Proud Smile: confident hand on hip
  return (
    <g className={animated ? 'folio-sway-left' : undefined} style={{ transformOrigin: '34px 82px' }}>
      <ArmPath id={id} d="M34 82 Q16 90 28 106" />
    </g>
  );
}

function RightArmAndBriefcase({ pose, id, animated }: { pose: FolioPose; id: string; animated: boolean }) {
  if (pose === 'blissful') return null; // Rendered in front of body for the cozy hug!

  if (pose === 'thrilled' || pose === 'victory-jump') {
    return (
      <g className={animated ? 'folio-arm-lift' : undefined} style={{ transformOrigin: '126px 84px' }}>
        <ArmPath id={id} d="M126 84 Q138 78 140 65" />
        <Briefcase id={id} transform="translate(141 64) rotate(-38) scale(0.92)" swing={animated} />
        <circle cx={140} cy={64} r={4.8} fill={`url(#${id}-limb)`} filter={`url(#${id}-clay)`} />
      </g>
    );
  }

  // Proud Smile, Cheerful Wave, Eager & Ready: right arm holds briefcase at side
  return (
    <g className={animated ? 'folio-sway-right' : undefined} style={{ transformOrigin: '126px 84px' }}>
      <ArmPath id={id} d="M126 84 Q138 92 136 106" />
      <Briefcase id={id} transform="translate(136 111)" swing={animated} />
      {/* Little hand wrapping the briefcase handle */}
      <circle cx={136} cy={106} r={5.2} fill={`url(#${id}-limb)`} filter={`url(#${id}-clay)`} />
    </g>
  );
}

function Legs({ pose, id }: { pose: FolioPose; id: string }) {
  if (pose === 'victory-jump') {
    return (
      <g filter={`url(#${id}-clay)`} fill={`url(#${id}-limb)`}>
        <path d="M58 124 Q50 137 42 141 Q38 143 40 147 Q44 150 53 145 Q62 139 67 126 Z" />
        <path d="M100 124 Q108 137 112 143 Q114 147 109 149 Q103 150 99 143 Q94 135 92 126 Z" />
      </g>
    );
  }
  if (pose === 'thrilled') {
    return (
      <g filter={`url(#${id}-clay)`} fill={`url(#${id}-limb)`}>
        <path d="M59 124 V138 Q59 144 51 144 Q46 144 46 140 Q46 136 53 136 V124 Z" />
        <path d="M96 124 Q102 134 109 138 Q113 140 110 144 Q105 147 97 141 Q91 136 89 125 Z" />
      </g>
    );
  }
  // Grounded cute stubby legs + rounded feet
  return (
    <g filter={`url(#${id}-clay)`} fill={`url(#${id}-limb)`}>
      <rect x={54} y={122} width={11} height={19} rx={5} />
      <ellipse cx={55} cy={141} rx={9.5} ry={5.2} />
      <rect x={95} y={122} width={11} height={19} rx={5} />
      <ellipse cx={105} cy={141} rx={9.5} ry={5.2} />
    </g>
  );
}

function VictoryConfetti({ animated }: { animated: boolean }) {
  return (
    <g className={animated ? 'folio-confetti' : undefined} aria-hidden="true">
      <rect x={16} y={24} width={8} height={4} rx={1.2} fill="#62c6ff" transform="rotate(-32 20 26)" />
      <rect x={8} y={44} width={9} height={4} rx={1.2} fill="#ff7f6e" transform="rotate(24 12 46)" />
      <rect x={12} y={92} width={8} height={4} rx={1.2} fill="#3ddc97" transform="rotate(-28 16 94)" />
      <rect x={20} y={114} width={7} height={4} rx={1.2} fill="#c9b8ff" transform="rotate(18 23 116)" />
      <rect x={128} y={18} width={9} height={4.2} rx={1.2} fill="#ffc93c" transform="rotate(36 132 20)" />
      <rect x={144} y={38} width={7} height={4} rx={1.2} fill="#ff7f6e" transform="rotate(-22 147 40)" />
      <rect x={142} y={102} width={8} height={4} rx={1.2} fill="#62c6ff" transform="rotate(26 146 104)" />
      <rect x={130} y={118} width={7} height={4} rx={1.2} fill="#ffc93c" transform="rotate(-18 133 120)" />
    </g>
  );
}

/**
 * Folio, the redesigned 3D-styled resume mascot:
 * Soft cream document body, folded corner, sky-blue accent, subtle resume lines & avatar,
 * navy-and-red striped tie, rosy cheeks, and brown leather briefcase with gold clasp.
 * Supports 6 expressive poses, organic blinking, lightweight 60fps CSS micro-animations,
 * playful hover/click reactions, and full prefers-reduced-motion / Calm Mode support.
 */
export function Folio({
  mood = 'proud-smile',
  folds = 0,
  bird = false,
  size = 96,
  interactive = true,
  className,
}: FolioProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const animated = !reduce;
  const basePose = resolveFolioPose(mood, bird);

  const [hovered, setHovered] = useState(false);
  const [clickedPose, setClickedPose] = useState<FolioPose | null>(null);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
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
  const eyesOpen = activePose !== 'blissful' && activePose !== 'victory-jump';
  const blink = useNaturalBlink(animated && eyesOpen);
  const id = `folio${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const triggerPlayfulClick = () => {
    if (!interactive) return;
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

  const bodyTilt =
    activePose === 'blissful'
      ? 'rotate(3.5 80 80)'
      : activePose === 'victory-jump'
        ? 'translate(0 -9) rotate(-3 80 80)'
        : activePose === 'thrilled'
          ? 'translate(0 -3) rotate(-2 80 80)'
          : activePose === 'eager-ready'
            ? 'rotate(1.5 80 80)'
            : undefined;

  const isAirborne = activePose === 'victory-jump';

  return (
    <svg
      viewBox="4 10 152 146"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      onPointerEnter={interactive ? () => setHovered(true) : undefined}
      onPointerLeave={interactive ? () => setHovered(false) : undefined}
      onClick={interactive ? triggerPlayfulClick : undefined}
      className={cn(
        'shrink-0 overflow-visible select-none',
        interactive && 'cursor-pointer',
        className,
      )}
      data-mood={mood}
      data-pose={activePose}
      data-folds={folds}
      data-animated={animated ? 'true' : 'false'}
    >
      <Defs id={id} />

      {/* Ground shadow */}
      <ellipse
        cx={80}
        cy={147}
        rx={isAirborne ? 30 : 44}
        ry={isAirborne ? 4.5 : 6.5}
        fill="#000000"
        opacity={isAirborne ? 0.28 : 0.38}
        filter={`url(#${id}-shadow)`}
        className={animated ? (isAirborne ? 'folio-shadow-jump' : 'folio-shadow-idle') : undefined}
      />

      {activePose === 'victory-jump' ? <VictoryConfetti animated={animated} /> : null}

      {/* Animated character rig (soft idle breathing or buoyant jump) */}
      <g
        className={
          animated
            ? isAirborne
              ? 'folio-jump'
              : clickedPose
                ? 'folio-pop'
                : 'folio-idle'
            : undefined
        }
      >
        <g transform={bodyTilt}>
          <Legs pose={activePose} id={id} />
          <LeftArm pose={activePose} id={id} animated={animated} />
          <RightArmAndBriefcase pose={activePose} id={id} animated={animated} />

          {/* Subtle 3D thickness edge behind page */}
          <path d={PAGE_BODY} fill={`url(#${id}-edge)`} transform="translate(2.5 2.5)" />

          {/* Main 3D cream page body + clipped sky-blue bottom-left accent */}
          <g filter={`url(#${id}-clay)`}>
            <path d={PAGE_BODY} fill={`url(#${id}-page)`} />
            <g clipPath={`url(#${id}-page-clip)`}>
              <path d={BLUE_CORNER} fill={`url(#${id}-blue)`} />
            </g>
          </g>

          {/* Folded top-right dog-ear corner */}
          <path d={DOG_EAR} fill="#6b4b32" opacity={0.22} transform="translate(-2 3)" filter={`url(#${id}-soft)`} />
          <path d={DOG_EAR} fill={`url(#${id}-ear)`} filter={`url(#${id}-clay)`} />

          {/* Resume avatar icon & text lines */}
          <ResumeDetails />

          {/* Rosy cheeks */}
          <g opacity={0.72} filter={`url(#${id}-soft)`}>
            <ellipse cx={53} cy={80} rx={7.5} ry={4.6} fill={CHEEK} />
            <ellipse cx={107} cy={80} rx={7.5} ry={4.6} fill={CHEEK} />
          </g>

          {/* Eyes, eyebrows & mouth */}
          <EyesAndBrows pose={activePose} blink={blink} />
          <Mouth pose={activePose} />

          {/* Navy & red striped tie (hidden cleanly behind hugged briefcase on Blissful) */}
          {activePose === 'blissful' ? (
            <g>
              <Briefcase id={id} transform="translate(80 98) scale(1.06)" />
              {/* Cozy hugging arms wrapped around the briefcase */}
              <ArmPath id={id} d="M35 90 Q44 112 67 112" />
              <ArmPath id={id} d="M125 90 Q116 112 93 112" />
              <circle cx={67} cy={112} r={4.6} fill={`url(#${id}-limb)`} filter={`url(#${id}-clay)`} />
              <circle cx={93} cy={112} r={4.6} fill={`url(#${id}-limb)`} filter={`url(#${id}-clay)`} />
            </g>
          ) : (
            <Tie id={id} />
          )}
        </g>
      </g>
    </svg>
  );
}
