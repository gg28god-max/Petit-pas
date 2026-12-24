'use client';

import { Check, ChevronDown, Map } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { ClayIcon } from '@/components/icons/clay-icon';
import { STAGE_ICONS } from '@/components/icons/stage-icons';
import { Link } from '@/i18n/navigation';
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
  open: boolean;
  onToggle: () => void;
};

/**
 * Enhanced 8-stage progress bar:
 * - Completed sections show in Mint with a crisp checkmark (never color alone, R-73).
 * - The active section stands out with a highlighted Blurple fill tracking step-by-step progress.
 * - Upcoming sections stay quietly recessed so done vs not-done reads at a glance.
 * Hovering any segment previews its section name & status; clicking toggles the full 8-section checklist.
 */
export function StageBar({ here, done, reached, part, open, onToggle }: StageBarProps) {
  const t = useTranslations('journey');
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
    <div className="relative flex-1" onPointerLeave={() => setHovered(null)}>
      <div
        role="progressbar"
        aria-label={t(`stage_${here}`)}
        aria-valuemin={1}
        aria-valuemax={8}
        aria-valuenow={here + 1}
        aria-valuetext={t('path_count', { n: String(here + 1) })}
        onClick={onToggle}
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

      {/* Desktop hover preview pill — stays clear when the full checklist panel is already open */}
      {previewStage !== null && previewStatus && !open ? (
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

type StagePillProps = {
  here: Stage;
  doneCount: number;
  open: boolean;
  panelId: string;
  onToggle: () => void;
};

/**
 * Interactive section pill right below the progress bar:
 * shows the current section's icon, name, step count, completed badge, and expands the 8-section checklist.
 */
export function StagePill({ here, doneCount, open, panelId, onToggle }: StagePillProps) {
  const t = useTranslations('journey');
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={panelId}
      onClick={onToggle}
      className={cn(
        'group -ml-2 inline-flex min-h-10 max-w-full cursor-pointer items-center gap-2 rounded-pill px-2.5 py-1 text-left transition-[background-color,transform] duration-150 select-none',
        'hover:bg-card/85 active:scale-[0.98]',
        open && 'bg-card/90',
      )}
    >
      <ClayIcon name={STAGE_ICONS[here]} className="size-5 shrink-0" />
      <span className="truncate font-bold text-foreground">{t(`stage_${here}`)}</span>
      <span className="hidden shrink-0 text-xs font-semibold text-muted-foreground sm:inline">
        · {t('path_count', { n: String(here + 1) })}
      </span>
      {doneCount > 0 ? (
        <span
          aria-hidden="true"
          className="hidden shrink-0 items-center gap-0.5 rounded-pill bg-mint/15 px-2 py-0.5 text-xs font-bold text-mint sm:inline-flex"
        >
          <Check className="size-3" strokeWidth={3.5} />
          {doneCount}/8
        </span>
      ) : null}
      <ChevronDown
        aria-hidden="true"
        className={cn('size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:text-foreground', open && 'rotate-180')}
      />
    </button>
  );
}

type StagePanelProps = {
  id: string;
  open: boolean;
  onClose: () => void;
  here: Stage;
  done: (stage: Stage) => boolean;
  reached: Stage;
  part: number;
  onSelect: (stage: Stage) => void;
};

/**
 * Expandable 8-section checklist right below the progress bar:
 * clearly separates Finished (Mint ✓), Current (Blurple with live fill), and Not done yet (muted ○),
 * and lets users jump straight to any completed or reached section to review.
 */
export function StagePanel({ id, open, onClose, here, done, reached, part, onSelect }: StagePanelProps) {
  const t = useTranslations('journey');
  const ta = useTranslations('app');
  const reduce = useReducedMotionConfig() ?? false;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target || !ref.current) return;
      // Ignore clicks inside the panel or on its toggle button/progressbar
      if (ref.current.contains(target)) return;
      const el = target instanceof Element ? target : target.parentElement;
      if (el?.closest(`[aria-controls="${id}"], [role="progressbar"]`)) return;
      onClose();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open, onClose, id]);

  const doneCount = STAGES.filter((s) => done(s)).length;

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          ref={ref}
          id={id}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: reduce ? 0.12 : 0.18, ease: [0.2, 0.8, 0.2, 1] }}
          className="mt-2.5 origin-top rounded-card bg-card p-3 shadow-lift ring-1 ring-white/10"
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <span className="inline-flex items-center gap-1 rounded-pill bg-mint/15 px-2 py-0.5 font-bold text-mint">
                <Check className="size-3" strokeWidth={3.5} />
                {doneCount}/8
              </span>
              <span>{t('path_count', { n: String(here + 1) })}</span>
            </div>
            <Link
              href="/path"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-bold text-foreground transition-colors hover:bg-accent"
            >
              <Map aria-hidden="true" className="size-3.5 text-blurple-soft" />
              {ta('your_path')}
            </Link>
          </div>

          <ol className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {STAGES.map((stage) => {
              const status = getStageStatus(stage, here, done, reached);
              const isDone = status === 'done';
              const isCurrent = status === 'here';
              const isOpen = status === 'open';
              const canJump = isDone || isOpen;

              const badge = isDone ? (
                <span
                  aria-hidden="true"
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-mint text-ink shadow-xs"
                >
                  <Check className="size-3.5" strokeWidth={3.5} />
                </span>
              ) : isCurrent ? (
                <span
                  aria-hidden="true"
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
                >
                  {stage + 1}
                </span>
              ) : isOpen ? (
                <span
                  aria-hidden="true"
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-foreground ring-1 ring-blurple-soft/75"
                >
                  {stage + 1}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="grid size-6 shrink-0 place-items-center rounded-full border border-dashed border-white/30 text-xs font-semibold text-muted-foreground"
                >
                  {stage + 1}
                </span>
              );

              const content = (
                <>
                  {badge}
                  <ClayIcon
                    name={STAGE_ICONS[stage]}
                    className={cn('size-6 shrink-0', status === 'later' && 'opacity-50 grayscale-[0.4]')}
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        'block truncate text-sm leading-tight',
                        status === 'later' ? 'font-semibold text-muted-foreground' : 'font-bold text-foreground',
                      )}
                    >
                      {t(`stage_${stage}`)}
                    </span>
                    {isCurrent ? (
                      <span className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                        <span
                          className="block h-full rounded-full bg-primary transition-[width] duration-300"
                          style={{ width: `${done(stage) ? 100 : Math.max(15, Math.round(part * 100))}%` }}
                        />
                      </span>
                    ) : (
                      <span
                        className={cn(
                          'mt-0.5 block truncate text-xs font-medium',
                          isDone ? 'text-mint' : 'text-muted-foreground',
                        )}
                      >
                        {isDone ? (
                          <>
                            {t('edu_done')}
                            <span className="text-muted-foreground"> · {t('path_again')}</span>
                          </>
                        ) : isOpen ? (
                          t('path_open')
                        ) : (
                          t('path_later')
                        )}
                      </span>
                    )}
                  </span>
                </>
              );

              return (
                <li key={stage}>
                  {canJump ? (
                    <button
                      type="button"
                      onClick={() => onSelect(stage)}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-control bg-background/40 px-2.5 py-2 text-left transition-[background-color,transform] duration-150 hover:bg-accent/75 active:scale-[0.99]"
                    >
                      {content}
                    </button>
                  ) : (
                    <div
                      aria-current={isCurrent ? 'step' : undefined}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-control px-2.5 py-2',
                        isCurrent ? 'bg-accent ring-1 ring-blurple-soft/75' : 'bg-background/30',
                      )}
                    >
                      {content}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
