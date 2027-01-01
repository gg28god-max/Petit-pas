'use client';

import { ArrowLeftRight, X } from 'lucide-react';
import type { Lang } from '@/content/types';

type CvTitleCardProps = {
  /** Small eyebrow label, e.g. "Your CV will say". */
  label: string;
  /** The exact title that will print on the CV (targeted by [data-title-pick]). */
  title: string;
  /** Language of the CV title itself. */
  cv: Lang;
  /** Optional subtitle explaining the matched role when the list is hidden. */
  hint?: string;
  /** Optional swap button text, e.g. 'Use "Ux" instead'. */
  swapLabel?: string;
  onSwap?: () => void;
  /** Optional clear button when the search input is empty and a title was picked from suggestions. */
  clearLabel?: string;
  onClear?: () => void;
  /** Optional helper note (e.g., when typing in another language than the CV). */
  note?: string;
};

/**
 * Tactile mini warm-ivory CV paper strip showing the job title that will print on the CV.
 * Mirrors PaperSnippet (S2.6) so "ivory paper = what lands on your CV" stays consistent from S2.3 onward,
 * clearly separating the CV preview from the dark interactive controls below it.
 */
export function CvTitleCard({ label, title, cv, hint, swapLabel, onSwap, clearLabel, onClear, note }: CvTitleCardProps) {
  return (
    <div
      data-title-says
      style={{
        filter: 'drop-shadow(0 12px 22px rgba(4, 6, 22, 0.38)) drop-shadow(0 2px 6px rgba(4, 6, 22, 0.22))',
      }}
    >
      <div
        className="on-light relative overflow-hidden rounded-card px-4 py-3.5 sm:px-5 sm:py-4"
        style={{
          background: 'linear-gradient(180deg, #fffefb 0%, #f8f6ef 100%)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.95)',
          clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)',
        }}
      >
        {/* Subtle folded top-right paper dog-ear echoing Folio and S2.6 PaperSnippet */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 size-[18px]"
          style={{
            background: 'linear-gradient(225deg, transparent 49%, #e4e0d4 50%, #f3f1e8 100%)',
            boxShadow: '-2px 2px 4px rgba(20, 24, 56, 0.14)',
            borderBottomLeftRadius: '3px',
          }}
        />

        <div className="flex items-start gap-2.5 pr-4">
          <p className="min-w-0 flex-1">
            <span className="block text-[12px] leading-tight font-extrabold tracking-[0.08em] text-[#434fd6] uppercase">
              {label}
            </span>
            <span data-title-pick lang={cv} className="mt-1 block font-heading text-xl leading-snug font-extrabold text-ink break-words">
              {title}
            </span>
            {hint ? <span className="mt-0.5 block text-sm text-pretty text-[#555a78]">{hint}</span> : null}
          </p>

          {onClear && clearLabel ? (
            <button
              type="button"
              aria-label={clearLabel}
              onClick={onClear}
              className="-mr-1 grid size-11 shrink-0 place-items-center rounded-control text-[#555a78] transition-colors hover:bg-[#eee8ff] hover:text-ink"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          ) : null}
        </div>

        {swapLabel && onSwap ? (
          <div className="mt-3 border-t border-[#e5e2d8] pt-2.5">
            <button
              type="button"
              onClick={onSwap}
              className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-pill bg-[#eee8ff] px-3.5 py-2 text-left text-sm font-semibold text-ink transition-colors hover:bg-[#e2d8ff] active:scale-[0.99]"
            >
              <ArrowLeftRight aria-hidden="true" className="size-4 shrink-0 text-[#434fd6]" />
              <span className="min-w-0 break-words">{swapLabel}</span>
            </button>
          </div>
        ) : null}

        {note ? <p className="mt-2 text-sm text-pretty text-[#555a78]">{note}</p> : null}
      </div>
    </div>
  );
}
