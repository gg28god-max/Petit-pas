'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Folio, FOLIO_MOODS, type FolioMood } from '@/components/folio/folio';
import { FolioSays } from '@/components/folio/folio-says';
import { Chip } from '@/components/ui/chip';
import { folioMoods } from '@/content/generated/folio-moods';

export function FolioGallery() {
  // Sample lines take different values; a loose call keeps the demo simple.
  const t = useTranslations('folio') as unknown as (key: string, values?: Record<string, string | number>) => string;
  const [mood, setMood] = useState<FolioMood>('hello');
  const sample = (Object.keys(folioMoods) as Array<keyof typeof folioMoods>).find((key) => folioMoods[key] === mood);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Mood">
        {FOLIO_MOODS.map((m) => (
          <Chip key={m} selected={mood === m} onSelectedChange={() => setMood(m)}>
            {m}
          </Chip>
        ))}
      </div>
      <FolioSays mood={mood} size={128}>
        {sample ? t(sample, { n: 3, lastDone: '…', next: '…' }) : null}
      </FolioSays>
      <div>
        <p className="mb-2 text-sm font-bold text-muted-foreground">Folds 0 to 6, then the bird (stage 7)</p>
        <div className="flex flex-wrap items-end gap-4">
          {[0, 1, 2, 3, 4, 5, 6].map((folds) => (
            <div key={folds} className="flex flex-col items-center gap-1 text-sm">
              <Folio mood={mood} folds={folds} size={96} />
              {folds}
            </div>
          ))}
          <div className="flex flex-col items-center gap-1 text-sm">
            <Folio mood={mood} bird size={96} />7
          </div>
        </div>
      </div>
      <div className="flex items-end gap-4 text-sm">
        {([64, 96, 128] as const).map((size) => (
          <div key={size} className="flex flex-col items-center gap-1">
            <Folio mood={mood} folds={3} size={size} />
            {size} px
          </div>
        ))}
      </div>
    </div>
  );
}
