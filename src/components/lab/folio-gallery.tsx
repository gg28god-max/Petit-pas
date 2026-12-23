'use client';

import { useState } from 'react';
import { Folio, FOLIO_POSES, type FolioPose } from '@/components/folio/folio';
import { FolioSays } from '@/components/folio/folio-says';
import { Chip } from '@/components/ui/chip';

const POSE_LABELS: Record<FolioPose, { title: string; line: string }> = {
  'proud-smile': { title: 'Proud Smile', line: 'Ready when you are — one small step at a time.' },
  'cheerful-wave': { title: 'Cheerful Wave', line: 'Hi! I’m Folio. Let’s build your CV together.' },
  blissful: { title: 'Blissful', line: 'All saved on this device. Take a break anytime.' },
  thrilled: { title: 'Thrilled', line: 'Look at that — a brand new line on your CV!' },
  'victory-jump': { title: 'Victory Jump', line: 'Ready to fly! You did this, one small step at a time.' },
  'eager-ready': { title: 'Eager & Ready', line: 'Looking sharp! Ready for the next step?' },
};

export function FolioGallery() {
  const [pose, setPose] = useState<FolioPose>('proud-smile');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pose">
        {FOLIO_POSES.map((p) => (
          <Chip key={p} selected={pose === p} onSelectedChange={() => setPose(p)}>
            {POSE_LABELS[p].title}
          </Chip>
        ))}
      </div>

      <FolioSays mood={pose} size={128}>
        {POSE_LABELS[pose].line}
      </FolioSays>

      <div>
        <p className="mb-3 text-sm font-bold text-muted-foreground">All 6 poses (hover or tap any Folio for a reaction)</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {FOLIO_POSES.map((p) => (
            <div key={p} className="flex flex-col items-center gap-2 rounded-card bg-card p-4 shadow-raise">
              <Folio mood={p} size={128} />
              <span className="text-sm font-bold">{POSE_LABELS[p].title}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-end gap-4 text-sm">
        {([64, 96, 128] as const).map((size) => (
          <div key={size} className="flex flex-col items-center gap-1">
            <Folio mood={pose} size={size} />
            {size} px
          </div>
        ))}
      </div>
    </div>
  );
}
