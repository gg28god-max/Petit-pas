'use client';

import { SkillArt } from '@/components/icons/skill-art';
import { useMarketT } from '@/i18n/use-market-t';
import { SKILL_TYPES, type SkillType } from '@/lib/skills/types';

/**
 * One quiet line above every question about skills (R-98): the type asked about, in colour with its name, and the two others
 * as small grey drawings, so people see where they are among the three. It is a sign, not buttons.
 * Screen readers get the type with the question instead (`about` in StepFrame).
 */
export function SkillTypes({ here }: { here: SkillType }) {
  const t = useMarketT();
  return (
    <div aria-hidden="true" data-skill-type={here} className="flex min-h-7 items-center gap-4">
      {SKILL_TYPES.map((type) =>
        type === here ? (
          <p key={type} className="flex min-w-0 items-center gap-2.5 text-lg leading-tight font-semibold text-white">
            <SkillArt type={type} className="size-7" />
            {t(`journey.type_${type}`)}
          </p>
        ) : (
          <SkillArt key={type} type={type} className="size-5 opacity-40 grayscale" />
        ),
      )}
    </div>
  );
}
