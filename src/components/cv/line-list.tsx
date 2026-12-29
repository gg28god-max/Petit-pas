'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useNav } from '@/components/journey/use-journey';
import { Button } from '@/components/ui/button';
import { SwapList } from '@/components/ui/swap-list';
import { useMarketT } from '@/i18n/use-market-t';
import { arrangeCards, orderedCards } from '@/lib/cards';
import type { CvLine } from '@/lib/cv/view';
import { cn } from '@/lib/utils';
import type { CvState, Experience } from '@/store/schema';

/** The lines of one experience (R-23), in the person's order. The eye hides a line. */
export function LineList({ exp, state, lines }: { exp: Experience; state: CvState; lines: CvLine[] }) {
  const t = useMarketT();
  const nav = useNav();
  const textOf = (id: string) => lines.find((l) => l.key === `${exp.id}:${id}`)?.text ?? '';
  const isHidden = (id: string) => exp.cards.find((c) => c.cardId === id)?.hidden ?? false;
  return (
    <SwapList
      ids={orderedCards(exp).map((c) => c.cardId).filter(textOf)}
      nameOf={textOf}
      onSave={(order) =>
        nav.apply((d) => {
          const e = d.experiences.find((x) => x.id === exp.id);
          if (e) arrangeCards(e, order);
        })
      }
      className="bg-[color-mix(in_srgb,white_6%,var(--color-card))]"
      words={(id) => (
        <span lang={state.settings.cvLocale} className={cn('min-w-0 flex-1 basis-64 py-2 break-words', isHidden(id) && 'text-muted-foreground line-through')}>
          {textOf(id)}
        </span>
      )}
      buttons={(id) => (
        <Button
          variant="ghost"
          size="icon"
          aria-pressed={isHidden(id)}
          aria-label={`${t('common.hide_line')}: ${textOf(id)}`}
          onClick={() =>
            nav.apply((d) => {
              const c = d.experiences.find((x) => x.id === exp.id)?.cards.find((x) => x.cardId === id);
              if (c) c.hidden = !c.hidden;
            })
          }
        >
          {isHidden(id) ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </Button>
      )}
    />
  );
}
