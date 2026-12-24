'use client';

import { type MotionValue, motion } from 'motion/react';
import { useId } from 'react';
import { cn } from '@/lib/utils';
import type { FolioPose } from './folio';

/**
 * Pure-vector Cream Paper & Royal-Ink die-cut vinyl sticker renderer for Folio.
 * Proportions, stroke weights, lavender shading, baby hand, chubby legs, and 3/4 briefcase are
 * measured directly from the approved Royal-Ink & Cream sticker reference (w/h = 0.857).
 * Uses a synced double-layer vector halo so the smooth die-cut white vinyl border wraps around
 * moving limbs (waving hand, swinging briefcase) at 60fps with zero raster blur.
 */
const PAPER = '#fffdf8';
const INK = '#1f297d';
const LAV = '#e1e6fa';
const CASE_FILL = '#25348f';
const CASE_HI = '#7e8fda';

const SW = 4.2;
const HALO_SW = 21;

// Chubby rounded document body (w=162, h=190 -> w/h=0.853, centered around cx=156)
const DOC_PATH =
  'M75 60 C75 46 86 35 100 35 H188 C194 35 199 37 204 42 L231 69 C235 73 237 79 237 85 V203 C237 216 226 227 213 227 H100 C86 227 75 216 75 203 Z';

type StickerRigProps = {
  pose: FolioPose;
  animated: boolean;
  hovered: boolean;
  blink: boolean;
  eyeX: MotionValue<number>;
  eyeY: MotionValue<number>;
};

function Briefcase({
  x,
  y,
  rotate = 0,
  swing = false,
  isHalo,
}: {
  x: number;
  y: number;
  rotate?: number;
  swing?: boolean;
  isHalo: boolean;
}) {
  const stroke = isHalo ? PAPER : INK;
  const sw = isHalo ? HALO_SW : SW;
  const fill = isHalo ? PAPER : CASE_FILL;

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <g
        style={{ transformOrigin: '26px 8px' }}
        className={cn(swing && 'folio-case-swing')}
      >
        {/* Handle */}
        <path
          d="M17 13 V7 C17 3 20 1 24 1 H31 C35 1 38 3 38 7 V13"
          fill="none"
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
        />
        {/* 3/4 rounded briefcase body */}
        <path
          d="M3 20 C3 14 7 11 13 11 L52 6 C58 5 62 9 62 15 L63 52 C63 58 59 62 53 63 L14 68 C8 69 3 65 3 59 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        {isHalo ? null : (
          <>
            {/* Left 3/4 side bevel highlight */}
            <path
              d="M13 13 C11 16 11 22 11 28 L12 64"
              fill="none"
              stroke={CASE_HI}
              strokeWidth={2.6}
              strokeLinecap="round"
            />
            {/* Top bevel highlight */}
            <path
              d="M14 14 L54 9"
              fill="none"
              stroke={CASE_HI}
              strokeWidth={2.6}
              strokeLinecap="round"
            />
            {/* Flap curve */}
            <path
              d="M11 33 C25 39 46 37 62 29"
              fill="none"
              stroke={CASE_HI}
              strokeWidth={3}
              strokeLinecap="round"
            />
            <path
              d="M11 30 C25 36 46 34 62 26"
              fill="none"
              stroke={INK}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
            {/* Cream square clasp */}
            <rect
              x={34}
              y={30}
              width={10.5}
              height={10.5}
              rx={2.5}
              transform="rotate(-7 39 35)"
              fill={PAPER}
              stroke={INK}
              strokeWidth={3}
            />
          </>
        )}
      </g>
    </g>
  );
}

function PoseLimbs({
  pose,
  animated,
  hovered,
  isHalo,
}: {
  pose: FolioPose;
  animated: boolean;
  hovered: boolean;
  isHalo: boolean;
}) {
  const stroke = isHalo ? PAPER : INK;
  const sw = isHalo ? HALO_SW : SW;
  const fill = PAPER;
  const waveClass = animated ? (hovered ? 'folio-arm-wave-excited' : 'folio-arm-wave') : undefined;

  // Chubby, cute baby legs (planted wide, tapering softly into plump rounded toes)
  let legs: React.ReactNode;
  if (pose === 'victory-jump') {
    legs = (
      <>
        <path
          d="M112 224 C109 242 99 253 86 249 C78 246 80 235 89 232 L98 228 L100 223"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M198 224 C201 242 211 253 224 249 C232 246 230 235 221 232 L212 228 L210 223"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    );
  } else if (pose === 'thrilled') {
    legs = (
      <>
        <path
          d="M112 226 C113 238 113 247 112 251 C106 254 99 259 101 266 C103 271 112 272 122 271 C132 270 137 265 136 256 L134 226"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M188 226 C192 242 203 252 216 248 C224 245 222 234 212 231 L205 228 L203 224"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {!isHalo ? <path d="M114 229 H132 V237 H114 Z" fill={LAV} /> : null}
      </>
    );
  } else {
    legs = (
      <>
        {/* Left chubby baby leg + plump foot */}
        <path
          d="M108 226 C111 238 112 248 110 253 C103 256 97 261 99 268 C101 273 111 274 123 273 C133 272 138 267 137 257 L135 226 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Right chubby baby leg + plump foot */}
        <path
          d="M204 226 C201 238 200 248 202 253 C209 256 215 261 213 268 C211 273 201 274 189 273 C179 272 174 267 175 257 L177 226 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {!isHalo ? (
          <>
            <path d="M111 229 H133 L134 238 H113 Z" fill={LAV} />
            <path d="M179 229 H201 L199 238 H178 Z" fill={LAV} />
          </>
        ) : null}
      </>
    );
  }

  // Left arm (viewer's left) — plump, stubby, adorable baby hand!
  let leftArm: React.ReactNode = null;
  if (pose === 'cheerful-wave') {
    leftArm = (
      <g style={{ transformOrigin: '78px 170px' }} className={waveClass}>
        <path
          d="M78 176 C56 175 40 164 29 149 C22 145 19 138 23 134 C26 131 31 133 34 137 C31 129 33 123 38 122 C43 121 46 127 47 132 C48 125 52 121 56 123 C60 124 61 131 58 138 C63 135 67 137 67 142 C67 147 61 151 56 151 C62 157 70 159 78 159 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {!isHalo ? (
          <path
            d="M39 158 C50 168 63 172 75 172"
            fill="none"
            stroke={LAV}
            strokeWidth={5}
            strokeLinecap="round"
          />
        ) : null}
      </g>
    );
  } else if (pose === 'proud-smile') {
    leftArm = (
      <path
        d="M78 148 C50 151 44 182 65 198 C71 202 79 198 79 191 C79 185 73 183 69 179 C63 173 67 164 78 163 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  } else if (pose === 'thrilled' || pose === 'victory-jump') {
    leftArm = (
      <g style={{ transformOrigin: '78px 160px' }} className={waveClass}>
        <path
          d="M78 166 C56 164 41 148 34 128 C30 119 37 110 47 112 C56 113 60 122 57 131 C62 142 70 148 78 149 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  } else if (pose === 'eager-ready') {
    leftArm = (
      <path
        d="M78 171 H51 C42 171 37 165 37 158 C37 152 41 148 47 148 H50 V135 C50 127 60 127 60 136 V146 H67 C71 146 75 150 78 152 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }

  // Right arm + 3/4 Briefcase (viewer's right)
  let rightArmAndCase: React.ReactNode = null;
  if (pose === 'thrilled' || pose === 'victory-jump') {
    rightArmAndCase = (
      <>
        <path
          d="M234 158 C252 155 264 142 269 124 C272 116 282 119 280 128 C276 150 259 170 234 173 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Briefcase x={242} y={76} rotate={-22} swing={false} isHalo={isHalo} />
      </>
    );
  } else if (pose !== 'blissful') {
    rightArmAndCase = (
      <>
        {/* Plump curved right arm dipping smoothly into the briefcase handle */}
        <path
          d="M234 150 C257 155 268 176 266 202 C265 212 248 213 248 202 C249 185 244 174 234 169 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {!isHalo ? (
          <path
            d="M238 158 C247 166 251 178 251 192"
            fill="none"
            stroke={LAV}
            strokeWidth={5}
            strokeLinecap="round"
          />
        ) : null}
        <Briefcase x={228} y={196} rotate={0} swing={animated} isHalo={isHalo} />
      </>
    );
  }

  // Front-hugged briefcase + chubby hugging arms for Blissful
  const huggedFront =
    pose === 'blissful' ? (
      <>
        <Briefcase x={125} y={154} rotate={0} swing={false} isHalo={isHalo} />
        <path
          d="M78 156 C82 184 103 197 132 195 C140 194 140 181 131 181 C112 181 98 172 95 156 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M234 156 C230 184 209 197 180 195 C172 194 172 181 181 181 C200 181 214 172 217 156 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ) : null;

  return (
    <>
      {legs}
      {leftArm}
      {rightArmAndCase}
      {isHalo ? (
        <path d={DOC_PATH} fill={PAPER} stroke={PAPER} strokeWidth={HALO_SW} strokeLinejoin="round" />
      ) : null}
      {huggedFront}
    </>
  );
}

export function FolioSticker({ pose, animated, hovered, blink, eyeX, eyeY }: StickerRigProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const docClipId = `folio-doc-${uid}`;
  const tieClipId = `folio-tie-${uid}`;

  const showOpenEyes = !blink && pose !== 'blissful' && pose !== 'victory-jump';
  const showTie = pose !== 'blissful';

  return (
    <svg
      viewBox="0 0 320 304"
      aria-hidden="true"
      focusable="false"
      shapeRendering="geometricPrecision"
      className="block size-full overflow-visible drop-shadow-[0_6px_12px_rgb(0_0_0/0.42)]"
    >
      <defs>
        <clipPath id={docClipId}>
          <path d={DOC_PATH} />
        </clipPath>
        <clipPath id={tieClipId}>
          <path d="M150 181 H162 L167 211 L156 222 L145 211 Z" />
        </clipPath>
      </defs>

      {/* Victory Jump floating confetti (kept cleanly outside the white sticker border) */}
      {pose === 'victory-jump' ? (
        <g className={cn(animated && 'folio-confetti')}>
          <rect x={28} y={64} width={14} height={7} rx={2.5} fill="#ffc93c" transform="rotate(-24 35 67)" />
          <rect x={274} y={48} width={14} height={7} rx={2.5} fill="#62c6ff" transform="rotate(26 281 51)" />
          <rect x={44} y={194} width={12} height={7} rx={2.5} fill="#3ddc97" transform="rotate(20 50 197)" />
          <rect x={276} y={180} width={13} height={7} rx={2.5} fill="#ff8a73" transform="rotate(-28 282 183)" />
          <circle cx={62} cy={40} r={5} fill="#ff8a73" />
          <circle cx={248} cy={32} r={5} fill="#ffc93c" />
        </g>
      ) : null}

      {/* LAYER 1: Synced pure-vector Cream Paper die-cut vinyl sticker halo */}
      <g strokeLinejoin="round" strokeLinecap="round">
        <PoseLimbs pose={pose} animated={animated} hovered={hovered} isHalo={true} />
      </g>

      {/* LAYER 2: Crisp Royal-Ink & Cream character artwork */}
      <g>
        {/* Limbs & briefcase behind document edge (hugging arms for Blissful are layered after doc) */}
        {pose !== 'blissful' ? (
          <PoseLimbs pose={pose} animated={animated} hovered={hovered} isHalo={false} />
        ) : null}

        {/* Document base cream fill */}
        <path d={DOC_PATH} fill={PAPER} />

        {/* Subtle lavender-blue interior accents matching reference */}
        <g clipPath={`url(#${docClipId})`}>
          {/* Bottom-left soft lavender corner triangle */}
          <path d="M75 182 L120 227 H75 Z" fill={LAV} />
          {/* Soft lavender shadow right beneath folded top-right corner */}
          <path d="M196 76 C203 82 214 83 237 83 V72 H196 Z" fill={LAV} />
        </g>

        {/* Crisp uniform Royal-Ink document outline */}
        <path d={DOC_PATH} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />

        {/* Top-right folded corner */}
        <path
          d="M196 35 V61 C196 70 202 76 211 76 H237 C235 72 233 69 229 65 L204 40 C201 37 199 36 196 35 Z"
          fill={LAV}
          stroke={INK}
          strokeWidth={SW}
          strokeLinejoin="round"
        />

        {/* Top-left profile badge */}
        <rect x={95} y={53} width={31} height={31} rx={6.5} fill={LAV} stroke={INK} strokeWidth={3.6} />
        <circle cx={110.5} cy={65} r={5.4} fill={INK} />
        <path d="M101 81 C101.8 75 105.5 72.5 110.5 72.5 C115.5 72.5 119.2 75 120 81 Z" fill={INK} />

        {/* Top resume header lines */}
        <line x1={139} y1={59} x2={168} y2={59} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <line x1={139} y1={70} x2={184} y2={70} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <line x1={139} y1={81} x2={184} y2={81} stroke={INK} strokeWidth={4} strokeLinecap="round" />

        {/* Cute eyebrows */}
        <path d="M117 104 C121 100 127 99 131 101" fill="none" stroke={INK} strokeWidth={3.8} strokeLinecap="round" />
        <path d="M181 101 C185 99 191 100 195 104" fill="none" stroke={INK} strokeWidth={3.8} strokeLinecap="round" />

        {/* Big kawaii eyes (wide-set, juicy oval highlights, cursor-tracking glints) */}
        {pose === 'blissful' || blink ? (
          <>
            <path d="M115 129 C120 118 130 118 135 129" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
            <path d="M177 129 C182 118 192 118 197 129" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
          </>
        ) : pose === 'victory-jump' ? (
          <>
            <path d="M116 119 L132 127 L116 135" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M196 119 L180 127 L196 135" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : pose === 'thrilled' ? (
          <>
            <ellipse cx={125} cy={127} rx={10.5} ry={13.2} fill={INK} />
            <ellipse cx={187} cy={127} rx={10.5} ry={13.2} fill={INK} />
            <motion.g style={animated ? { x: eyeX, y: eyeY } : undefined}>
              <path d="M125 119 L127.4 124.6 L133 127 L127.4 129.4 L125 135 L122.6 129.4 L117 127 L122.6 124.6 Z" fill={PAPER} />
              <path d="M187 119 L189.4 124.6 L195 127 L189.4 129.4 L187 135 L184.6 129.4 L179 127 L184.6 124.6 Z" fill={PAPER} />
            </motion.g>
          </>
        ) : showOpenEyes ? (
          <>
            <ellipse cx={125} cy={127} rx={10.4} ry={13} fill={INK} />
            <ellipse cx={187} cy={127} rx={10.4} ry={13} fill={INK} />
            <motion.g style={animated ? { x: eyeX, y: eyeY } : undefined}>
              <ellipse cx={121.2} cy={122} rx={3.8} ry={4.8} transform="rotate(-12 121.2 122)" fill={PAPER} />
              <ellipse cx={183.2} cy={122} rx={3.8} ry={4.8} transform="rotate(-12 183.2 122)" fill={PAPER} />
            </motion.g>
          </>
        ) : null}

        {/* Plump joyful mouth tucked snugly between the lower eyes */}
        {pose === 'proud-smile' || pose === 'blissful' ? (
          <path d="M143 144 C149 154 163 154 169 144" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
        ) : (
          <>
            <path
              d="M141 141 C150 142.5 162 142.5 171 141 C171 155 164 160 156 160 C148 160 141 155 141 141 Z"
              fill={INK}
              stroke={INK}
              strokeWidth={3.4}
              strokeLinejoin="round"
            />
            <path d="M148 154.5 C152 150.5 160 150.5 164 154.5 C161 158 151 158 148 154.5 Z" fill={PAPER} />
          </>
        )}

        {/* Lower resume lines + bold royal-ink striped necktie */}
        {showTie ? (
          <>
            <line x1={104} y1={182} x2={137} y2={182} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <line x1={104} y1={194} x2={137} y2={194} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <line x1={104} y1={206} x2={125} y2={206} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <line x1={174} y1={182} x2={202} y2={182} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <line x1={174} y1={194} x2={187} y2={194} stroke={INK} strokeWidth={4} strokeLinecap="round" />

            {/* Tie knot */}
            <path d="M147 170 H165 L162 181 H150 Z" fill={INK} stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
            {/* Tie blade with crisp diagonal cream stripes */}
            <path d="M150 181 H162 L167 211 L156 222 L145 211 Z" fill={INK} />
            <g clipPath={`url(#${tieClipId})`} stroke={PAPER} strokeWidth={3.4} strokeLinecap="round">
              <line x1={143} y1={192} x2={169} y2={182} />
              <line x1={143} y1={204} x2={169} y2={194} />
              <line x1={143} y1={216} x2={169} y2={206} />
            </g>
            <path d="M150 181 H162 L167 211 L156 222 L145 211 Z" fill="none" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
          </>
        ) : null}

        {/* For Blissful, legs + front-hugged briefcase & arms render over the body */}
        {pose === 'blissful' ? (
          <PoseLimbs pose={pose} animated={animated} hovered={hovered} isHalo={false} />
        ) : null}
      </g>
    </svg>
  );
}
