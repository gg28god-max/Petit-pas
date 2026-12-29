import type { ReactNode } from 'react';
import type { SkillType } from '@/lib/skills/types';
import { cn } from '@/lib/utils';

const INK = '#2b2a33';
const PAPER = '#fbf7ea';
const line = { stroke: INK, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** The same face as Folio: two eyes, a small smile, pink cheeks. */
function Face({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="-9" cy="0" rx="2.4" ry="3.4" fill={INK} />
      <ellipse cx="9" cy="0" rx="2.4" ry="3.4" fill={INK} />
      <path d="M-5 5.5 C-3 9 3 9 5 5.5" fill="none" {...line} strokeWidth="2.4" />
      <ellipse cx="-16" cy="5.5" rx="4" ry="2.6" fill="#f08a78" opacity="0.65" />
      <ellipse cx="16" cy="5.5" rx="4" ry="2.6" fill="#f08a78" opacity="0.65" />
    </g>
  );
}

const Feet = ({ y }: { y: number }) => <path d={`M38 ${y} v5 q-1 3 -7 3 M58 ${y} v5 q1 3 7 3`} fill="none" stroke={PAPER} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />;

const ART: Record<SkillType, ReactNode> = {
  // A toolbox, with a wrench and a screwdriver sticking out.
  practical: (
    <>
      <Feet y={83} />
      <path d="M27 45 L22 23 C15 20 13 12 18 7 L21 15 L28 13 L28 5 C35 7 37 15 32 21 L37 44 Z" fill="#cfd8ea" {...line} />
      <path d="M63 45 L65 27 L70 28 L68 45 Z" fill="#cfd8ea" {...line} />
      <path d="M63 27 C61 17 63 8 69 7 C75 8 76 18 73 28 Z" fill="#ff8a73" {...line} />
      <path d="M40 45 C40 34 56 34 56 45" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M40 45 C40 34 56 34 56 45" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round" />
      <path d="M12 47 C12 44 14 43 17 43 L80 44 C83 44 85 46 85 48 L83 80 C83 83 81 84 78 84 L18 84 C15 84 14 82 14 80 Z" fill="#ffc93c" {...line} />
      <path d="M13 55 C36 57 62 54 84 56" fill="none" {...line} strokeWidth="2.4" />
      <path d="M43 52 h11 v8 h-11 Z" fill={PAPER} {...line} strokeWidth="2.4" />
      <path d="M72 76 l6 -6 M66 78 l10 -11" fill="none" {...line} strokeWidth="1.4" opacity="0.5" />
      <Face x={48} y={68} />
    </>
  ),
  // An open book, with an idea above it.
  knowledge: (
    <>
      <Feet y={83} />
      <path d="M48 5 C38 5 33 12 34 19 C35 25 41 27 42 33 L54 33 C55 27 61 25 62 19 C63 12 58 5 48 5 Z" fill="#ffe08a" {...line} />
      <path d="M43 37 h10 M45 41 h6 M45 24 l3 -5 l3 5" fill="none" {...line} strokeWidth="2.4" />
      <path d="M22 10 l5 3 M20 24 h6 M74 10 l-5 3 M76 24 h-6" fill="none" stroke="#ffe08a" strokeWidth="3" strokeLinecap="round" />
      <path d="M8 50 L48 56 L88 50 L88 82 L48 87 L8 82 Z" fill="#62c6ff" {...line} />
      <path d="M48 54 C38 45 22 45 13 48 L13 77 C24 75 38 76 48 83 C58 76 72 75 83 77 L83 48 C74 45 58 45 48 54 Z" fill={PAPER} {...line} />
      <path d="M48 54 V60 M48 77 V83" fill="none" {...line} strokeWidth="2" />
      <path d="M19 54 C24 53 29 53 34 55 M77 54 C72 53 67 53 62 55" fill="none" {...line} strokeWidth="1.6" opacity="0.5" />
      <Face x={48} y={66} />
    </>
  ),
  // A heart with open arms.
  personal: (
    <>
      <Feet y={82} />
      <path d="M17 50 C9 47 6 40 6 33 M79 50 C87 47 90 40 90 33" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M17 50 C9 47 6 40 6 33 M79 50 C87 47 90 40 90 33" fill="none" stroke={PAPER} strokeWidth="4" strokeLinecap="round" />
      <path d="M48 85 C30 74 14 60 14 41 C14 27 24 19 33 19 C41 19 46 24 48 30 C51 23 56 19 64 19 C74 19 83 28 82 42 C81 60 66 74 48 85 Z" fill="#ff9d94" {...line} />
      <path d="M23 38 C23 31 28 27 33 27" fill="none" stroke={PAPER} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M64 70 l8 -9 M59 75 l15 -17" fill="none" {...line} strokeWidth="1.4" opacity="0.45" />
      <path d="M48 4 v7 M35 7 l3 6 M61 7 l-3 6" fill="none" stroke="#ff9d94" strokeWidth="3" strokeLinecap="round" />
      <Face x={48} y={48} />
    </>
  ),
};

/** The three types of skills as three small characters, drawn like Folio (R-98): a toolbox, a book and a heart. */
export function SkillArt({ type, className }: { type: SkillType; className?: string }) {
  return (
    <svg viewBox="0 0 96 96" fill="none" aria-hidden="true" focusable="false" className={cn('shrink-0', className)}>
      {ART[type]}
    </svg>
  );
}
