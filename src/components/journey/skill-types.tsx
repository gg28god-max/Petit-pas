'use client';

import { SkillArt } from '@/components/icons/skill-art';
import { useMarketT } from '@/i18n/use-market-t';
import { SKILL_TYPES, type SkillType } from '@/lib/skills/types';
import { cn } from '@/lib/utils';

const TINT: Record<SkillType, string> = { practical: 'bg-[#ffc93c]', knowledge: 'bg-[#62c6ff]', personal: 'bg-[#ff9d94]' };

/**
 * The three types of skills side by side, above every question about one (R-98). The one asked about is big, with its line lit;
 * the others stay small, so people see where they are among the three. It is a sign, not buttons.
 * Screen readers get the type with the question instead (`about` in StepFrame).
 */
export function SkillTypes({ here }: { here: SkillType }) {
  const t = useMarketT();
  return (
    <div className="@container" aria-hidden="true" data-skill-type={here}>
      <div className="flex items-stretch gap-2 @xs:gap-3 @lg:gap-4">
        {SKILL_TYPES.map((type) => {
          const on = type === here;
          return (
            <div key={type} className={cn('flex min-w-0 flex-col justify-end gap-1.5', on ? 'flex-1 @lg:flex-[1.6]' : '@lg:flex-1')}>
              <div className={cn('flex flex-1 items-center', on ? 'gap-2 @lg:gap-3' : 'gap-1.5')}>
                <SkillArt type={type} className={on ? 'size-12 @xs:size-16 @lg:size-20 short:size-14!' : 'size-8 opacity-45 @xs:size-10 @lg:size-9'} />
                <div className={cn('min-w-0', !on && 'hidden @lg:block')}>
                  <p className={on ? 'font-heading text-lg leading-tight font-bold text-white @lg:text-xl' : 'text-sm leading-tight font-semibold text-muted-foreground'}>{t(`journey.type_${type}`)}</p>
                  {on ? <p className="text-sm leading-snug text-white @xs:text-base">{t(`journey.type_${type}_is`)}</p> : null}
                </div>
              </div>
              <span className={cn('h-1 rounded-full', on ? TINT[type] : 'bg-white/15')} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
