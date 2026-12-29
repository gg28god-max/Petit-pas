import type { ReactNode } from 'react';
import type { SkillType } from '@/lib/skills/types';
import { cn } from '@/lib/utils';

const DARK = '#14163a';

// Flat shapes in one colour each, with no outline, so they stay clean at a small size.
const ART: Record<SkillType, ReactNode> = {
  practical: (
    <>
      <path d="M11.5 10 V8.5 a2.5 2.5 0 0 1 2.5 -2.5 h4 a2.5 2.5 0 0 1 2.5 2.5 V10" stroke="#ffc93c" strokeWidth="2.5" />
      <rect x="3" y="10" width="26" height="17" rx="4" fill="#ffc93c" />
      <path d="M3 17.5 H12.5 M19.5 17.5 H29" stroke={DARK} strokeWidth="2" />
      <rect x="13.5" y="15" width="5" height="5.5" rx="1.5" fill={DARK} />
    </>
  ),
  knowledge: (
    <>
      <path d="M15 9 C12 6.5 7.5 6 4.5 6.5 A1.8 1.8 0 0 0 3 8.3 V22.7 A1.8 1.8 0 0 0 5 24.5 C8.5 24.2 12 25 15 27 Z" fill="#62c6ff" />
      <path d="M17 9 C20 6.5 24.5 6 27.5 6.5 A1.8 1.8 0 0 1 29 8.3 V22.7 A1.8 1.8 0 0 1 27 24.5 C23.5 24.2 20 25 17 27 Z" fill="#62c6ff" />
      <path d="M7 12 C8.8 11.9 10 12.2 11.3 12.8 M7 16.5 C8.8 16.4 10 16.7 11.3 17.3" stroke={DARK} strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  personal: (
    <>
      <path d="M16 27.5 C8 22 3 17.5 3 11.8 C3 7.8 6 5 9.6 5 C12.4 5 14.7 6.5 16 9 C17.3 6.5 19.6 5 22.4 5 C26 5 29 7.8 29 11.8 C29 17.5 24 22 16 27.5 Z" fill="#ff9d94" />
      <path d="M7.5 12 C7.5 10.3 8.6 9.3 10 9.3" stroke={DARK} strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
};

/** The three types of skills as three small, flat drawings (R-98): a toolbox, a book and a heart. */
export function SkillArt({ type, className }: { type: SkillType; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false" className={cn('shrink-0', className)}>
      {ART[type]}
    </svg>
  );
}
