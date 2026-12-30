'use client';

import { Check } from 'lucide-react';
import { useRef } from 'react';
import { flyToCv } from '@/components/cv/fly-to-cv';
import type { T } from '@/content/types';
import { toggleSkill } from '@/lib/skills/decide';
import { skillOf } from '@/lib/skills/infer';
import { useSound } from '@/lib/sound/use-sound';
import { cn } from '@/lib/utils';
import type { CvState } from '@/store/schema';
import { useSay } from './say';
import type { StepProps } from './types';

/** One thing to say yes to: a round tick and its words. The whole row is the button. */
export function TickRow({ on, onTap, title, sub }: { on: boolean; onTap: (words: Element | null) => void; title: string; sub?: string }) {
  const words = useRef<HTMLSpanElement>(null);
  return (
    <li>
      <button
        type="button"
        aria-pressed={on}
        onClick={() => onTap(words.current)}
        className={cn(
          'edge group flex min-h-16 w-full cursor-pointer items-start gap-4 rounded-card bg-card p-4 text-left transition-colors duration-150 select-none hover:bg-accent',
          on && 'bg-primary text-primary-foreground hover:bg-blurple-dark',
          !sub && 'items-center',
        )}
      >
        <span
          aria-hidden="true"
          className={cn('grid size-7 shrink-0 place-items-center rounded-full', on ? 'bg-white text-blurple-dark' : 'border-2 border-white/40 bg-background/25 group-hover:border-white/60')}
        >
          {on ? <Check className="size-4" strokeWidth={3.5} /> : null}
        </span>
        <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
          <span ref={words} className={cn('leading-snug', sub ? 'text-lg font-bold' : 'text-base font-semibold sm:text-lg')}>
            {title}
          </span>
          {/* The space keeps the two apart when a screen reader says the button's name. */}{' '}
          {sub ? <span className={cn('text-sm leading-snug', on ? 'text-primary-foreground' : 'text-muted-foreground')}>{sub}</span> : null}
        </span>
      </button>
    </li>
  );
}

/** One skill, the answer behind it, and one tap to put it on the CV or take it off (R-25, R-102). */
function SkillTick({ skillId, reason, state, nav }: { skillId: string; reason?: string | T; state: CvState; nav: StepProps['nav'] }) {
  const say = useSay();
  const play = useSound();
  const skill = skillOf(state, skillId);
  const on = state.skills.some((s) => s.skillId === skillId && s.status === 'added');
  if (!skill) return null;
  return (
    <TickRow
      on={on}
      title={say(skill.name)}
      sub={typeof reason === 'object' ? say(reason) : reason}
      onTap={(words) => {
        if (!on) flyToCv(words, 'ticks');
        play(on ? 'tap' : 'did');
        nav.apply((d) => toggleSkill(d, skillId));
      }}
    />
  );
}

export function SkillTicks({ ids, reasons, state, nav, label }: { ids: string[]; reasons: Record<string, string | T | undefined>; state: CvState; nav: StepProps['nav']; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-col gap-3">
      {ids.map((id) => (
        <SkillTick key={id} skillId={id} reason={reasons[id]} state={state} nav={nav} />
      ))}
    </ul>
  );
}
