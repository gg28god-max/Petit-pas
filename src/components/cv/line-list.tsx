'use client';

import { Eye, EyeOff, Pencil } from 'lucide-react';
import { useState } from 'react';
import { useNav } from '@/components/journey/use-journey';
import { TextEditor } from './edit-text';
import { Button } from '@/components/ui/button';
import { SwapList } from '@/components/ui/swap-list';
import { useMarketT } from '@/i18n/use-market-t';
import { arrangeCards, orderedCards } from '@/lib/cards';
import { writeOwn } from '@/lib/cv/own-words';
import type { CvLine } from '@/lib/cv/view';
import { cn } from '@/lib/utils';
import type { CvState, Experience } from '@/store/schema';

/** The lines of one experience (R-23), in the person's order. The pencil changes its words (R-126), the eye hides it. */
export function LineList({ exp, state, lines }: { exp: Experience; state: CvState; lines: CvLine[] }) {
  const t = useMarketT();
  const nav = useNav();
  const [editing, setEditing] = useState<string | null>(null);
  const cv = state.settings.cvLocale;
  const lineOf = (id: string) => lines.find((l) => l.key === `${exp.id}:${id}`);
  const textOf = (id: string) => lineOf(id)?.text ?? '';
  const done = (id: string) => {
    setEditing(null);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-line="${id}"] [data-edit="${exp.id}"]`)?.focus({ preventScroll: true }));
  };
  const suggestionOf = (id: string) => lineOf(id)?.built ?? textOf(id);
  const isHidden = (id: string) => exp.cards.find((c) => c.cardId === id)?.hidden ?? false;
  return (
    <SwapList
      ids={orderedCards(exp)
        .map((c) => c.cardId)
        .filter(textOf)}
      nameOf={textOf}
      onSave={(order) =>
        nav.apply((d) => {
          const e = d.experiences.find((x) => x.id === exp.id);
          if (e) arrangeCards(e, order);
        })
      }
      className="bg-[color-mix(in_srgb,white_6%,var(--color-card))]"
      words={(id) =>
        editing === id ? (
          <div className="flex-1 basis-full py-2 pr-2">
            <TextEditor
              text={textOf(id)}
              suggestion={suggestionOf(id)}
              lang={cv}
              onWrite={(words) =>
                nav.apply((d) => {
                  const c = d.experiences.find((x) => x.id === exp.id)?.cards.find((x) => x.cardId === id);
                  if (c) writeOwn(c, cv, words, suggestionOf(id));
                })
              }
              onDone={() => done(id)}
            />
          </div>
        ) : (
          <span lang={cv} className={cn('min-w-0 flex-1 basis-64 py-2 break-words', isHidden(id) && 'text-muted-foreground line-through')}>
            {textOf(id)}
          </span>
        )
      }
      buttons={(id) => (
        <>
          <Button
            data-edit={exp.id}
            variant="ghost"
            size="icon"
            aria-expanded={editing === id}
            aria-label={`${t('journey.edit_line')}: ${textOf(id)}`}
            onClick={() => (editing === id ? done(id) : setEditing(id))}
          >
            <Pencil aria-hidden="true" />
          </Button>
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
        </>
      )}
    />
  );
}
