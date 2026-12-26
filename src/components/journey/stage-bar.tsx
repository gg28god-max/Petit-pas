'use client';

import { Check, ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { CvMini } from '@/components/cv/cv-map';
import { ClayIcon } from '@/components/icons/clay-icon';
import { STAGE_ICONS } from '@/components/icons/stage-icons';
import type { CvPart } from '@/lib/cv/parts';
import type { SectionProgress } from '@/lib/journey/section';
import { STAGES, type Stage } from '@/lib/journey/steps';
import { cn } from '@/lib/utils';

type StageStatus = 'done' | 'here' | 'open' | 'later';

function getStageStatus(stage: Stage, here: Stage, done: (s: Stage) => boolean, reached: Stage): StageStatus {
  if (stage === here) return 'here';
  if (done(stage)) return 'done';
  if (stage <= reached) return 'open';
  return 'later';
}

type StageBarProps = {
  here: Stage;
  done: (stage: Stage) => boolean;
  reached: Stage;
  part: number;
  onOpen: () => void;
};

/**
 * Enhanced 8-stage progress bar, below 1024 px (from there, the CV map shows the whole and SectionBar the rest):
 * - Completed sections show in Mint with a crisp checkmark (never color alone, R-73).
 * - The active section stands out with a highlighted Blurple fill tracking step-by-step progress.
 * - Upcoming sections stay quietly recessed so done vs not-done reads at a glance.
 * Hovering any segment previews its section name & status; clicking opens the CV map.
 */
export function StageBar({ here, done, reached, part, onOpen }: StageBarProps) {
  const t = useTranslations('journey');
  const ta = useTranslations('app');
  const [hovered, setHovered] = useState<Stage | null>(null);

  const previewStage = hovered;
  const previewStatus = previewStage !== null ? getStageStatus(previewStage, here, done, reached) : null;
  const previewAlign =
    previewStage !== null
      ? previewStage <= 1
        ? 'left-0'
        : previewStage >= 6
          ? 'right-0'
          : 'left-1/2 -translate-x-1/2'
      : '';

  return (
    <div className="relative flex-1 lg:hidden" onPointerLeave={() => setHovered(null)}>
      <div
        role="progressbar"
        aria-label={ta('your_path')}
        aria-valuemin={1}
        aria-valuemax={8}
        aria-valuenow={here + 1}
        aria-valuetext={t('path_count', { n: String(here + 1) })}
        onClick={onOpen}
        className="flex cursor-pointer items-center gap-1.5 py-2"
      >
        {STAGES.map((s) => {
          const status = getStageStatus(s, here, done, reached);
          const isCurrent = status === 'here';
          const isDone = status === 'done';
          const isOpen = status === 'open';
          const fillWidth = isCurrent ? `${done(s) ? 100 : Math.max(18, Math.round(part * 100))}%` : isDone ? '100%' : '0%';

          return (
            <span
              key={s}
              onPointerEnter={() => setHovered(s)}
              className={cn(
                'relative flex flex-1 items-center overflow-hidden rounded-full transition-[transform,box-shadow,background-color] duration-200',
                isCurrent
                  ? 'h-4 bg-card ring-2 ring-blurple-soft/85 shadow-raise'
                  : isDone
                    ? 'h-3.5 bg-mint/20'
                    : isOpen
                      ? 'h-3.5 bg-accent/85 ring-1 ring-inset ring-blurple-soft/45'
                      : 'h-3.5 bg-white/10 ring-1 ring-inset ring-white/10',
                hovered === s && 'scale-y-115',
              )}
            >
              <span
                className={cn(
                  'block h-full rounded-full transition-[width] duration-500',
                  isCurrent
                    ? 'bg-primary shadow-[inset_0_2px_0_rgb(255_255_255/0.28)]'
                    : isDone
                      ? 'bg-mint shadow-[inset_0_2px_0_rgb(255_255_255/0.35)]'
                      : '',
                )}
                style={{ width: fillWidth }}
              />
              {isDone ? (
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 hidden items-center justify-center sm:flex">
                  <Check className="size-2.5 text-ink" strokeWidth={4} />
                </span>
              ) : null}
              {isOpen ? (
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="size-1.5 rounded-full bg-blurple-soft" />
                </span>
              ) : null}
            </span>
          );
        })}
      </div>

      {/* Desktop hover preview pill */}
      {previewStage !== null && previewStatus ? (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute top-full z-30 mt-1 hidden items-center gap-2 rounded-pill bg-popover px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-foreground shadow-lift ring-1 ring-white/15 sm:inline-flex',
            previewAlign,
          )}
        >
          <ClayIcon name={STAGE_ICONS[previewStage]} className="size-4 shrink-0" />
          <span>{t(`stage_${previewStage}`)}</span>
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-[0.75rem] font-bold',
              previewStatus === 'done'
                ? 'bg-mint/20 text-mint'
                : previewStatus === 'here'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-white/10 text-muted-foreground',
            )}
          >
            {previewStatus === 'done' ? (
              <>
                <Check className="size-3" strokeWidth={3.5} />
                {t('edu_done')}
              </>
            ) : previewStatus === 'here' ? (
              t('path_count', { n: String(previewStage + 1) })
            ) : previewStatus === 'open' ? (
              t('path_open')
            ) : (
              t('path_later')
            )}
          </span>
        </div>
      ) : null}
    </div>
  );
}

/** From 1024 px, beside the CV map: one bar for the current section only, so it fills quickly (R-80). */
export function SectionBar({ label, text, progress }: { label: string; text?: string; progress: SectionProgress }) {
  const percent = Math.round(progress.part * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={text}
      className="hidden h-4 flex-1 overflow-hidden rounded-full bg-white/10 lg:block"
    >
      {/* A first sliver from the start, so it never looks untouched. */}
      <span className="block h-full rounded-full bg-primary shadow-[inset_0_2px_0_rgb(255_255_255/0.28)] transition-[width] duration-500" style={{ width: `${Math.max(6, percent)}%` }} />
    </div>
  );
}

/**
 * Under that bar: the name of the section, big, so nobody has to remember what the question is about (R-84).
 * Then, smaller, "3 small steps left · Next: Skills". Screen readers get that line from the step frame.
 */
export function SectionLine({ name, which, left, next }: { name: string; which?: string; left?: string; next?: string }) {
  return (
    <div data-section className="mt-1 hidden flex-col gap-0.5 lg:flex short:mt-0 short:flex-row short:flex-wrap short:items-baseline short:justify-between short:gap-x-4 short:gap-y-0">
      <p className="min-w-0 truncate py-0.5 text-[1.375rem] leading-tight text-foreground xl:text-[1.75rem] mid:text-[1.375rem]! short:text-xl!">
        <span className="font-heading font-bold">{name}</span>
        {which ? <span className="text-lg font-medium text-muted-foreground short:hidden"> · {which}</span> : null}
      </p>
      {left ? (
        <p aria-hidden="true" className="text-base leading-6 short:shrink-0">
          <span className="font-semibold text-foreground">{left}</span>
          {next ? (
            <span className="font-medium text-muted-foreground short:hidden">
              {' · '}
              <span>{next}</span>
            </span>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

type CvPlaceProps = {
  /** The name of the section this question belongs to. */
  name: string;
  /** Which experience, when there are several. */
  which?: string;
  /** It is a part of the CV. Not for the first two questions and the last check. */
  onCv: boolean;
  parts: CvPart[];
  onOpen: () => void;
};

/**
 * Right under the progress bar: a tiny picture of the CV with the current part lit, and that part's name (R-79).
 * A press opens the CV map. Only below 1024 px: from there the map itself is beside the question.
 */
export function CvPlace({ name, which, onCv, parts, onOpen }: CvPlaceProps) {
  const t = useTranslations('journey');
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onOpen}
      className="group -ml-2 inline-flex min-h-12 max-w-full cursor-pointer items-center gap-3 rounded-control px-2 py-1 text-left transition-[background-color,transform] duration-150 select-none hover:bg-card/85 active:scale-[0.98] lg:hidden"
    >
      <CvMini parts={parts} />
      <span className="min-w-0">
        {onCv ? <span className="block truncate leading-tight text-muted-foreground">{t('on_cv')}{which ? ` · ${which}` : null} </span> : null}
        <span className="block font-heading text-xl leading-tight font-bold text-foreground sm:text-2xl">{name}</span>
      </span>
      <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
    </button>
  );
}
