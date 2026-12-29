'use client';

import { Check, ChevronDown } from 'lucide-react';
import { useReducedMotionConfig } from 'motion/react';
import { useId, useState } from 'react';
import { flushSync } from 'react-dom';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { ROAD_ICONS, STAGE_ICONS } from '@/components/icons/stage-icons';
import { Button } from '@/components/ui/button';
import { Link, useRouter } from '@/i18n/navigation';
import { useMarketT } from '@/i18n/use-market-t';
import { visitStage } from '@/lib/journey/actions';
import { current, stageDone, stageReached } from '@/lib/journey/engine';
import { STAGES, type Stage } from '@/lib/journey/steps';
import { cn } from '@/lib/utils';
import { useStore } from '@/store/store';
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

/** Brings a stop and its panel into view: whole when they fit, from the top when they don't. */
export function showStop(stop: Element | null | undefined, smooth = false) {
  if (!stop) return;
  const tall = stop.getBoundingClientRect().height > window.innerHeight * 0.7;
  stop.scrollIntoView({ block: tall ? 'start' : smooth ? 'nearest' : 'center', behavior: smooth ? 'smooth' : 'auto' });
}

/** Opens or closes something without moving the button that was tapped, then brings `whole` into view. */
function useSteadyToggle() {
  const still = useReducedMotionConfig() ?? false;
  const calm = useStore((s) => s.settings.calmMode);
  return (button: HTMLElement, change: () => void, whole?: Element | null) => {
    const before = button.getBoundingClientRect().top;
    flushSync(change);
    // A panel that closes above would pull this button away from the finger: keep it where it was.
    window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: 'instant' });
    showStop(whole, !still && !calm);
  };
}

/** Stages whose small steps open one level deeper (R-92). The other stages follow once this one is approved. */
const DEEPER = 2;

/** One small step: a drawing, its name and a few words. */
function StepText({ stage, n, icon }: { stage: Stage; n: 1 | 2 | 3; icon: ClayIconName }) {
  const t = useMarketT();
  const key = `road.s${stage}_${n}` as const;
  return (
    <>
      <ClayIcon name={icon} className="size-12" />
      <span className="min-w-0 flex-1">
        <span className="block leading-snug font-bold">{t(key)}</span>
        <span className="block leading-snug text-muted-foreground">{t(`${key}_more`)}</span>
      </span>
    </>
  );
}

/** A small step that opens (R-92): what we ask, an example, and what it becomes on the CV. */
function DeepStep({ n, icon, open, onToggle }: { n: 1 | 2 | 3 | 4; icon: ClayIconName; open: boolean; onToggle: () => void }) {
  const t = useMarketT();
  const toggle = useSteadyToggle();
  const id = useId();
  const key = `road_more.s${DEEPER}_${n}` as const;
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={(e) => toggle(e.currentTarget, onToggle, open ? null : e.currentTarget.parentElement)}
        className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-4 rounded-control p-2 text-left hover:bg-accent"
      >
        {/* Only stage 2 has a fourth step, so its key is named as if it were one of the first three. */}
        <StepText stage={DEEPER} n={n as 3} icon={icon} />
        <ChevronDown aria-hidden="true" className={cn('size-5 shrink-0 text-muted-foreground', open && 'rotate-180')} />
      </button>
      {open ? (
        <dl id={id} className="road-card mt-1 mb-2 flex flex-col gap-3 sm:pl-16">
          <div>
            <dt className="text-sm font-semibold text-muted-foreground">{t('road_more.ask')}</dt>
            <dd className="leading-snug">{t(`${key}_ask`)}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-muted-foreground">{t('road_more.example')}</dt>
            <dd className="leading-snug">{t(`${key}_example`)}</dd>
          </div>
          {/* A little piece of the CV paper: what the answer turns into. */}
          <div className="on-light rounded-control bg-paper px-4 py-3 text-ink">
            <dt className="text-sm font-semibold text-muted-foreground">{t('road_more.on_cv')}</dt>
            <dd className="leading-snug font-bold">{t(`${key}_cv`)}</dd>
          </div>
        </dl>
      ) : null}
    </li>
  );
}

/** What a stage is about, right under its stop (R-91): one sentence, then its small steps with a drawing each. */
function StopPanel({ stage, look, id, onOpen }: { stage: Stage; look: Look; id: string; onOpen: () => void }) {
  const t = useMarketT();
  const [step, setStep] = useState<number | null>(null);
  return (
    <div id={id} className="road-card mt-2 mb-6 rounded-panel bg-card p-4 shadow-raise sm:p-5">
      <p className="font-semibold text-balance">{t(`journey.about_${stage}`)}</p>
      <ul className={cn('mt-3 flex flex-col sm:mt-4', stage === DEEPER ? 'gap-1' : 'gap-3 sm:gap-4')}>
        {ROAD_ICONS[stage].map((icon, i) =>
          stage === DEEPER ? (
            <DeepStep key={i} n={(i + 1) as 1 | 2 | 3 | 4} icon={icon} open={step === i} onToggle={() => setStep(step === i ? null : i)} />
          ) : (
            <li key={i} className="flex items-center gap-4">
              <StepText stage={stage} n={(i + 1) as 1 | 2 | 3} icon={icon} />
            </li>
          ),
        )}
      </ul>
      {stage === DEEPER ? <p className="mt-3 text-muted-foreground">{t('road_more.s2_end')}</p> : null}
      {/* The next step has the main button at the foot of the page. */}
      {look === 'done' || look === 'open' ? (
        <Button variant="outline" className="mt-4 w-full bg-accent hover:bg-accent/80" onClick={onOpen}>
          {t(look === 'done' ? 'journey.path_again' : 'journey.path_open')}
        </Button>
      ) : null}
    </div>
  );
}

/**
 * The roadmap on its own screen (PRD 5.1), after Brilliant's lesson path (the user's reference, 22 Dec 2026):
 * eight platforms in two tidy columns, with each name on the right. No line between them. The icon stands in
 * the middle of its platform; on the next step it floats in a beam of light. Tapping a stop opens a short
 * explanation right under it (R-91), one at a time. Tapping it again closes it.
 */
export function Roadmap({ picked, onPick }: { picked: Stage | null; onPick: (stage: Stage | null) => void }) {
  const t = useMarketT();
  const { look, open } = useRoad();
  const steady = useSteadyToggle();
  const id = useId();
  const WORDS = { here: 'journey.path_next', done: 'journey.path_done', later: 'journey.path_later' } as const;

  const toggle = (stage: Stage, stop: HTMLElement) => {
    const opens = picked !== stage;
    steady(stop, () => onPick(opens ? stage : null), opens ? stop.closest('li') : null);
  };

  return (
    <nav aria-label={t('app.your_path')} className="@container mx-auto w-full max-w-md">
      <ol className="flex flex-col gap-1">
        {STAGES.map((stage) => {
          const as = look(stage);
          const selected = picked === stage;
          return (
            <li key={stage}>
              <button
                type="button"
                data-look={as}
                aria-expanded={selected}
                aria-controls={selected ? `${id}-${stage}` : undefined}
                aria-current={as === 'here' ? 'step' : undefined}
                onClick={(e) => toggle(stage, e.currentTarget)}
                className={cn('road-stop group flex w-full items-end gap-3 rounded-panel text-left', stage % 2 === 0 && 'pl-[16cqw]')}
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
                    'mb-[clamp(1.4rem,8cqw,2.1rem)] flex min-w-0 flex-1 items-center gap-2 font-heading text-lg leading-tight font-bold transition-colors',
                    as === 'later' && !selected ? 'text-muted-foreground group-hover:text-foreground' : 'text-foreground',
                  )}
                >
                  <span className="min-w-0 flex-1 text-balance">
                    {t(`journey.stage_${stage}`)}
                    {as !== 'open' ? <span className="sr-only"> · {t(WORDS[as])}</span> : null}
                  </span>
                  <ChevronDown aria-hidden="true" className={cn('size-5 shrink-0 text-muted-foreground', selected && 'rotate-180')} />
                </span>
              </button>
              {selected ? <StopPanel stage={stage} look={as} id={`${id}-${stage}`} onOpen={() => open(stage)} /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The bar under the road: always the next step, and one button to go there. */
export function NextStepBar() {
  const t = useMarketT();
  const { here } = useRoad();
  return (
    <section className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <p className="hidden min-w-0 sm:block">
        <span className="block text-sm text-muted-foreground">{t('journey.path_next')}</span>
        <span className="block font-heading text-xl leading-tight font-bold">{t(`journey.stage_${here}`)}</span>
      </p>
      <Link
        href="/play"
        className="edge flex min-h-14 w-full shrink-0 items-center justify-center rounded-control bg-primary px-8 text-lg font-bold text-primary-foreground hover:bg-blurple-dark sm:w-auto"
      >
        {t('app.resume')}
      </Link>
    </section>
  );
}
