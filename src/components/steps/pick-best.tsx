'use client';

import { Sparkles } from 'lucide-react';
import { useId, useState } from 'react';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { useMarketT } from '@/i18n/use-market-t';
import { bestMax, chosenBest, inGroupOrder, picksInAds, picksInFocus, saveBest, suggestBest, type BestKind } from '@/lib/skills/best';
import { skillOf } from '@/lib/skills/infer';
import { useSound } from '@/lib/sound/use-sound';
import { cn } from '@/lib/utils';
import { ChipGroup, StarNote } from './parts';
import { useSay } from './say';
import type { StepProps } from './types';
import { useDraft, useKeep } from './use-draft';

/** "Pick your best" (R-78): only what the person picked, and the few places the CV has for it. */
function PickBest({ kind, question, state, nav, frame }: Pick<StepProps, 'state' | 'nav' | 'frame'> & { kind: BestKind; question: string }) {
  const t = useMarketT();
  const say = useSay();
  const play = useSound();
  const [max] = useState(() => bestMax(state, kind));
  const [best, setBest] = useState(() => chosenBest(state, kind));
  const [suggested, setSuggested] = useState(false);
  const full = best.length >= max;
  const items = inGroupOrder(state, kind).map((id) => ({ id, label: say(skillOf(state, id)!.name) }));

  const inAds = picksInAds(state, kind);
  const note = useId();

  useDraft({ skills: best });
  useKeep((d) => saveBest(d, kind, best));

  return (
    <StepFrame
      {...frame}
      question={question}
      hint={t('journey.best_hint', { n: max })}
      onContinue={() => nav.finish((d) => saveBest(d, kind, best))}
      continueDisabled={best.length === 0}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-card bg-card py-3 pr-2 pl-5 shadow-raise">
        <div className="flex min-h-12 items-center gap-3">
          <span aria-hidden="true" className="hidden gap-1.5 sm:flex">
            {Array.from({ length: max }, (_, i) => (
              <span key={i} className={cn('size-3.5 rounded-full transition-colors duration-200', i < best.length ? 'bg-mint' : 'bg-background')} />
            ))}
          </span>
          <p className="font-semibold">{t('journey.best_count', { n: best.length, max })}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          disabled={full}
          onClick={() => {
            play('select');
            setBest(suggestBest(state, kind, best));
            setSuggested(true);
          }}
        >
          <Sparkles aria-hidden="true" />
          {t('journey.best_suggest')}
        </Button>
      </div>
      {/* One calm line: what the suggestion did, or how to swap. */}
      <p role="status" className={full ? 'text-sm text-muted-foreground' : 'sr-only'}>
        {full ? t(suggested ? (picksInFocus(state, kind).length ? 'journey.best_suggested_focus' : inAds.length ? 'journey.best_suggested_ads' : 'journey.best_suggested') : 'journey.best_full') : ''}
      </p>
      {inAds.length ? <StarNote id={note}>{t('journey.pick_ads')}</StarNote> : null}
      <ChipGroup
        starred={inAds}
        starNote={note}
        flies="skills"
        items={items}
        selected={best}
        full={full}
        label={question}
        onToggle={(id) => {
          play('select');
          setSuggested(false);
          setBest((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]));
        }}
      />
    </StepFrame>
  );
}

/** S3.4b, or S2.4f for a job added after stage 3. */
export function BestToolsStep({ state, nav, frame }: StepProps) {
  const t = useMarketT();
  return <PickBest kind="tools" question={t('questions.S2_4f')} state={state} nav={nav} frame={frame} />;
}

/** S3.5e, or S2.4g. */
export function BestTopicsStep({ state, nav, frame }: StepProps) {
  const t = useMarketT();
  return <PickBest kind="topics" question={t('questions.S2_4g')} state={state} nav={nav} frame={frame} />;
}
