'use client';

import { Check, ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { CvMini } from '@/components/cv/cv-map';
import { ClayIcon } from '@/components/icons/clay-icon';
import { STAGE_ICONS } from '@/components/icons/stage-icons';
import { useTab } from '@/components/cv/job-panel';
import type { JobPanel } from '@/lib/cv/job-panel';
import type { CvPart } from '@/lib/cv/parts';
import type { SectionProgress } from '@/lib/journey/section';
import { STAGES, type Stage } from '@/lib/journey/steps';
import { useMarketT } from '@/i18n/use-market-t';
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
 * Enhanced 8-stage progress bar, below 1024 px (from there, the CV map shows the whole and the section title and bar the rest):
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

/**
 * From 1024 px, beside the back arrow: the name of the section, big, so nobody has to remember what the question is
 * about (R-84), and how many small steps are left (R-80). Where both don't fit, the steps go under the bar.
 * Screen readers get the steps from the step frame.
 */
export function SectionTitle({ name, left }: { name: string; left?: string }) {
  return (
    <div data-section className="hidden min-w-0 flex-1 items-center justify-between gap-4 lg:flex">
      <p className="min-w-0 truncate py-0.5 font-heading text-[1.375rem] leading-tight font-bold text-foreground @xl:text-[1.75rem] mid:text-[1.375rem]! short:text-xl!">{name}</p>
      {left ? (
        <p aria-hidden="true" className="hidden shrink-0 text-base font-semibold text-foreground @lg:block">
          {left}
        </p>
      ) : null}
    </div>
  );
}

type SectionBarProps = { label: string; progress: SectionProgress; inside: number; which?: string; left?: string; next?: string };

/**
 * Under them, one piece for each small step of the section (R-88), so the bar and "2 small steps left" say the same
 * thing. The piece being answered fills as the person goes. Then, where there is room, which experience it is and
 * what comes next. That line keeps its place when it is empty, so the question never jumps.
 */
export function SectionBar({ label, progress, inside, which, left, next }: SectionBarProps) {
  const { done, total, part } = progress;
  return (
    <div className="hidden lg:block">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(part * 100)}
        aria-valuetext={[left, next].filter(Boolean).join(' · ') || undefined}
        className="flex gap-1.5"
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} data-piece={i < done ? 'done' : i === done ? 'here' : 'later'} className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/13">
            {/* The current piece has a first part from the start, so it never looks untouched. */}
            <span className="block h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: i < done ? '100%' : i === done ? `${Math.round(35 + 65 * inside)}%` : '0%' }} />
          </span>
        ))}
      </div>
      <div aria-hidden="true" className="mt-2.5 flex min-h-6 items-baseline justify-between gap-4 text-base leading-6 font-medium text-muted-foreground mid:mt-2 short:mt-1.5 short:@lg:hidden">
        <span className="shrink-0 font-semibold text-foreground @lg:hidden">{left}</span>
        <span className="hidden min-w-0 truncate @lg:inline">{which}</span>
        <span className="min-w-0 truncate short:hidden">{next}</span>
      </div>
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
  /** The words that just landed in this part (R-109), in the language of the CV. */
  news?: string;
  lang: string;
  /** What was picked for the job being built (R-110). It stays here while that job is asked about. */
  tab?: JobPanel['tab'];
  onOpen: () => void;
};

/**
 * Right under the progress bar: a tiny picture of the CV with the current part lit, and that part's name (R-79).
 * When an answer writes something there, its words take the place of "On your CV" until the next question is answered.
 * While a job is built, the card picked for it takes the place of the tiny CV, and stays (R-110).
 * A press opens the CV map, or the live panel of that job. Only below 1024 px: from there the map itself is beside the question.
 */
export function CvPlace({ name, which, onCv, parts, news, lang, tab, onOpen }: CvPlaceProps) {
  const t = useMarketT();
  const picked = useTab(tab ?? null);
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onOpen}
      className="group -ml-2 inline-flex min-h-12 max-w-full cursor-pointer items-center gap-3 rounded-control px-2 py-1 text-left transition-[background-color,transform] duration-150 select-none hover:bg-card/85 active:scale-[0.98] lg:hidden"
    >
      {picked.length ? (
        <span aria-hidden="true" data-land="tab" data-panel-mini className="flex shrink-0 gap-1 rounded-control bg-blurple p-1.5">
          {picked.map((x) => (
            <ClayIcon key={x.id} name={x.icon} className="size-8 drop-shadow-none" />
          ))}
        </span>
      ) : (
        <span data-land={onCv ? 'tab' : undefined} className="shrink-0">
          <CvMini parts={parts} />
        </span>
      )}
      <span className="min-w-0">
        {onCv && news ? (
          <span data-news className="flex items-center gap-1.5 leading-tight font-semibold text-foreground">
            <span className="sr-only">{t('journey.on_cv')} </span>
            <Check aria-hidden="true" className="size-4 shrink-0 text-mint" strokeWidth={3.5} />
            <span lang={lang} className="truncate">
              {news}
            </span>{' '}
          </span>
        ) : picked.length ? (
          <span data-picked className="block truncate leading-tight font-semibold text-foreground">
            <span className="sr-only">{t('journey.on_cv')} </span>
            {picked.map((x) => x.name).join(' · ')}{' '}
          </span>
        ) : onCv ? (
          <span className="block truncate leading-tight text-muted-foreground">{t('journey.on_cv')}{which ? ` · ${which}` : null} </span>
        ) : null}
        <span className="block font-heading text-xl leading-tight font-bold text-foreground sm:text-2xl">{name}</span>
      </span>
      <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
    </button>
  );
}
