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

/** One skill, the answer behind it, and one tap to put it on the CV or take it off (R-25, R-102). */
function SkillTick({ skillId, reason, state, nav }: { skillId: string; reason?: string | T; state: CvState; nav: StepProps['nav'] }) {
  const say = useSay();
  const play = useSound();
  const name = useRef<HTMLSpanElement>(null);
  const skill = skillOf(state, skillId);
  const on = state.skills.some((s) => s.skillId === skillId && s.status === 'added');
  if (!skill) return null;
  return (
    <li>
      <button
        type="button"
        aria-pressed={on}
        onClick={() => {
          if (!on) flyToCv(name.current, 'ticks');
          play(on ? 'tap' : 'did');
          nav.apply((d) => toggleSkill(d, skillId));
        }}
        className={cn(
          'edge group flex min-h-16 w-full cursor-pointer items-start gap-4 rounded-card bg-card p-4 text-left transition-colors duration-150 select-none hover:bg-accent',
          on && 'bg-primary text-primary-foreground hover:bg-blurple-dark',
        )}
      >
        <span
          aria-hidden="true"
          className={cn('grid size-7 shrink-0 place-items-center rounded-full', on ? 'bg-white text-blurple-dark' : 'border-2 border-white/40 bg-background/25 group-hover:border-white/60')}
        >
          {on ? <Check className="size-4" strokeWidth={3.5} /> : null}
        </span>
        <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
          <span ref={name} className="text-lg leading-snug font-bold">
            {say(skill.name)}
          </span>
          {/* The space keeps the two apart when a screen reader says the button's name. */}{' '}
          {reason ? (
            <span className={cn('text-sm leading-snug', on ? 'text-primary-foreground' : 'text-muted-foreground')}>
              {typeof reason === 'string' ? reason : say(reason)}
            </span>
          ) : null}
        </span>
      </button>
    </li>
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
