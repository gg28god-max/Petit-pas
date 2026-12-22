'use client';

import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { ClayIcon } from '@/components/icons/clay-icon';
import { STAGE_ICONS } from '@/components/icons/stage-icons';
import { Link, useRouter } from '@/i18n/navigation';
import { visitStage } from '@/lib/journey/actions';
import { current, stageDone, stageReached } from '@/lib/journey/engine';
import { STAGES, type Stage } from '@/lib/journey/steps';
import { cn } from '@/lib/utils';
import { useCvState, useNav } from './use-journey';

type Look = 'here' | 'done' | 'open' | 'later';

/** Where the person is on the road, and what a stage may do. Shared by the road and its bar. */
export function useRoad() {
  const state = useCvState();
  const nav = useNav();
  const router = useRouter();
  const here = current(state).def.stage;
  const reached = stageReached(state);
  const look = (stage: Stage): Look => (stage === here ? 'here' : stageDone(state, stage) ? 'done' : stage <= reached ? 'open' : 'later');
  const open = (stage: Stage) => {
    if (look(stage) === 'later') return;
    if (stage !== here) nav.apply((d) => visitStage(d, stage));
    router.push('/play');
  };
  return { here, look, open };
}

const FACE: Record<Look, { top: [string, string]; wall: [string, string]; groove: string }> = {
  here: { top: ['#ffffff', '#dfe3ff'], wall: ['#7c88ff', '#3442d9'], groove: '#8f9aff' },
  done: { top: ['#7f8bff', '#5865f2'], wall: ['#4752e0', '#262f9c'], groove: '#a9b1ff' },
  open: { top: ['#3d428f', '#2b2f72'], wall: ['#2b2f72', '#171a4a'], groove: '#6068b8' },
  later: { top: ['#33377c', '#272b69'], wall: ['#20245c', '#121540'], groove: '#474c93' },
};

/** A round platform seen from above, in the clay style: wall, top, and a groove where the icon stands. */
function Platform({ look, selected }: { look: Look; selected: boolean }) {
  const id = `plat${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const c = FACE[look];
  return (
    <svg viewBox="0 0 128 80" aria-hidden="true" className="absolute inset-x-0 bottom-0 w-full overflow-visible">
      <defs>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.top[0]} />
          <stop offset="1" stopColor={c.top[1]} />
        </linearGradient>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={c.wall[1]} />
          <stop offset="0.45" stopColor={c.wall[0]} />
          <stop offset="1" stopColor={c.wall[1]} />
        </linearGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#c9d0ff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#c9d0ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx={64} cy={52} rx={50} ry={25} fill="#000000" opacity={0.35} />
      {/* The ring around the stop you picked. */}
      <ellipse cx={64} cy={45} rx={61} ry={32} fill="none" stroke="#7c88ff" strokeWidth={4} className="road-ring" data-on={selected} />
      <path d="M16 36 V46 A48 24 0 0 0 112 46 V36 Z" fill={`url(#${id}-wall)`} />
      <g className="road-top">
        <ellipse cx={64} cy={36} rx={48} ry={24} fill={`url(#${id}-top)`} />
        <ellipse cx={64} cy={36} rx={33} ry={16} fill="none" stroke={c.groove} strokeWidth={3} strokeLinecap="round" pathLength={100} strokeDasharray="42 8" strokeDashoffset={-4} />
        {look === 'here' ? <path d="M31 36 L24 -26 H104 L97 36 A33 16 0 0 1 31 36 Z" fill={`url(#${id}-beam)`} className="road-beam" /> : null}
      </g>
    </svg>
  );
}

/**
 * The roadmap on its own screen (PRD 5.1), after Brilliant's lesson path (the user's reference, 22 Dec 2026):
 * eight platforms in two tidy columns, with each name on the right. No line between them. The icon stands in
 * the middle of its platform; on the next step it floats in a beam of light. Tapping a stop picks it, and
 * the bar at the foot says what it is. Tapping the picked stop again opens it.
 */
export function Roadmap({ picked, onPick }: { picked: Stage; onPick: (stage: Stage) => void }) {
  const t = useTranslations('journey');
  const label = useTranslations('app')('your_path');
  const { look, open } = useRoad();
  const WORDS = { here: 'path_next', done: 'path_done', later: 'path_later' } as const;

  return (
    <nav aria-label={label} className="@container mx-auto w-full max-w-md">
      <ol className="flex flex-col gap-1">
        {STAGES.map((stage) => {
          const as = look(stage);
          const selected = picked === stage;
          return (
            <li key={stage} className={cn(stage % 2 === 0 ? 'pl-[16cqw]' : 'pl-0')}>
              <button
                type="button"
                data-look={as}
                aria-pressed={selected}
                aria-current={as === 'here' ? 'step' : undefined}
                onClick={() => (selected ? open(stage) : onPick(stage))}
                className="road-stop group flex w-full scroll-mb-12 items-end gap-3 rounded-panel text-left"
              >
                {/* One fixed box for every stop, so platforms and icons always line up. */}
                <span className="relative block aspect-[128/116] w-[clamp(6rem,30cqw,8.5rem)] shrink-0">
                  <Platform look={as} selected={selected} />
                  <span className="road-icon absolute inset-x-0 bottom-[29%] flex justify-center">
                    <ClayIcon name={STAGE_ICONS[stage]} className={cn('size-[clamp(2.75rem,14cqw,4rem)]', as === 'later' && 'opacity-60 grayscale-[0.4]')} />
                  </span>
                  {as === 'done' ? (
                    <span aria-hidden="true" className="absolute right-[10%] bottom-[8%] grid size-7 place-items-center rounded-full bg-white text-blurple-dark shadow-raise">
                      <Check className="size-4" strokeWidth={4} />
                    </span>
                  ) : null}
                </span>
                <span
                  className={cn(
                    'mb-[clamp(1.4rem,8cqw,2.1rem)] min-w-0 flex-1 font-heading text-lg leading-tight font-bold text-balance transition-colors',
                    as === 'later' && !selected ? 'text-muted-foreground group-hover:text-foreground' : 'text-foreground',
                  )}
                >
                  {t(`stage_${stage}`)}
                  {as !== 'open' ? <span className="sr-only"> · {t(WORDS[as])}</span> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const buttonClass =
  'edge flex min-h-14 w-full shrink-0 items-center justify-center rounded-control bg-primary px-8 text-lg font-bold text-primary-foreground hover:bg-blurple-dark sm:w-auto';

/** The bar under the road: what the picked stop is, in one line, and one button. */
export function StageCard({ picked }: { picked: Stage }) {
  const t = useTranslations('journey');
  const resume = useTranslations('app')('resume');
  const { look, open } = useRoad();
  const as = look(picked);
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between">
      <div aria-live="polite" key={picked} className="road-card min-w-0">
        <h2 className="text-xl leading-tight">
          {t(`stage_${picked}`)}
          {as === 'later' ? <span className="font-sans text-sm font-semibold tracking-normal text-muted-foreground"> · {t('path_later')}</span> : null}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{t(`about_${picked}`)}</p>
      </div>
      {as === 'done' || as === 'open' ? (
        <button type="button" onClick={() => open(picked)} className={buttonClass}>
          {as === 'done' ? t('path_again') : t('path_open')}
        </button>
      ) : (
        // The next step, or a stage further on: the button always leads to the next step.
        <Link href="/play" className={buttonClass}>
          {resume}
        </Link>
      )}
    </section>
  );
}
