import { useTranslations } from 'next-intl';
import { STAGES, type Stage } from '@/lib/journey/steps';

/**
 * One slim progress bar (changed 22 Dec 2026, after Duolingo): eight short parts, one per stage. Finished parts
 * are full, the current one fills step by step. The numbers are in words for screen readers; stages are
 * reopened from the roadmap (R-13).
 */
export function StageBar({ here, done, part }: { here: Stage; done: (stage: Stage) => boolean; part: number }) {
  const t = useTranslations('journey');
  return (
    <div
      role="progressbar"
      aria-label={t(`stage_${here}`)}
      aria-valuemin={1}
      aria-valuemax={8}
      aria-valuenow={here + 1}
      aria-valuetext={t('path_count', { n: String(here + 1) })}
      className="flex flex-1 items-center gap-1.5"
    >
      {STAGES.map((s) => (
        <span key={s} className="h-3 flex-1 overflow-hidden rounded-full bg-white/12">
          <span
            className="block h-full rounded-full bg-blurple shadow-[inset_0_2px_0_rgb(255_255_255/0.25)] transition-[width] duration-500"
            style={{ width: s === here ? `${Math.max(12, part * 100)}%` : done(s) ? '100%' : '0%' }}
          />
        </span>
      ))}
    </div>
  );
}
