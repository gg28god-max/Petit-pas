'use client';

import { Check } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { SkillArt } from '@/components/icons/skill-art';
import { CHOICE_ICONS, WORLD_ICONS } from '@/components/steps/experience';
import { useSay } from '@/components/steps/say';
import { useMarketT } from '@/i18n/use-market-t';
import { cardFor } from '@/lib/cards';
import type { JobPanel as Panel, PickList } from '@/lib/cv/job-panel';
import { cn } from '@/lib/utils';
import type { Experience } from '@/store/schema';

/** The words and drawings of the tab: the types of work picked, or the kind of experience until then. */
export function useTab(tab: Panel['tab']): Array<{ id: string; icon: ClayIconName; name: string }> {
  const t = useMarketT();
  if (!tab) return [];
  if ('worlds' in tab) return tab.worlds.map((id) => ({ id, icon: WORLD_ICONS[id], name: t(`journey.world_${id}`) }));
  return [{ id: tab.choice, icon: CHOICE_ICONS[tab.choice], name: t(`journey.kind_${tab.choice}`) }];
}

/** The mark before a line: a check for words that just landed, the typing mark for the lit spot, or a plain dot. */
function Mark({ as }: { as: 'fresh' | 'here' | 'dot' | 'quiet' }) {
  return (
    <span aria-hidden="true" className="grid h-[1.45em] w-4.5 shrink-0 place-items-center">
      {as === 'fresh' ? (
        <span className="grid size-4.5 place-items-center rounded-full bg-mint text-ink">
          <Check className="size-3" strokeWidth={4} />
        </span>
      ) : as === 'here' ? (
        <span className="h-4.5 w-0.5 rounded-full bg-blurple" />
      ) : (
        <span className={cn('size-1.5 rounded-full', as === 'dot' ? 'bg-ink' : 'bg-line/60')} />
      )}
    </span>
  );
}

/** The one lit spot: where the next answer goes. */
function Spot({ children, big, inset, lang }: { children: ReactNode; big?: boolean; inset?: boolean; lang?: string }) {
  return (
    <div data-land="spot" data-spot className={cn('flex gap-2.5 rounded-control bg-lilac-tint px-3 py-2.5 font-semibold text-blurple-dark', !inset && '-mx-3', big && 'text-lg leading-snug')}>
      <Mark as="here" />
      <span lang={lang} className="min-w-0 break-words">
        {children}
      </span>
    </div>
  );
}

/** One list of picks under its own name, with the small drawing of its type of skill. */
function PickedList({ list, arrive }: { list: PickList; arrive: string | false }) {
  const t = useMarketT();
  const say = useSay();
  return (
    <section data-picks={list.id} data-land={list.here ? 'skills' : undefined} data-list-here={list.here || undefined} className="-mx-3 -my-2 rounded-control px-3 py-2">
      <h3 className="mb-2 flex items-center gap-2 font-sans text-[0.9375rem] leading-snug font-semibold tracking-normal">
        {list.type ? <SkillArt type={list.type} className="size-5" /> : null}
        {t(`journey.${list.heading}`)}
      </h3>
      {list.names.length && list.id === 'can' ? (
        // Whole sentences, so every tap shows: two of them can lead to the same skill.
        <ul className="flex flex-col gap-1.5">
          {list.names.map((n) => {
            const text = typeof n === 'string' ? n : say(n);
            return (
              <li key={text} className={cn('flex gap-2.5', arrive)}>
                <Mark as="dot" />
                <span className="min-w-0">{text}</span>
              </li>
            );
          })}
        </ul>
      ) : list.names.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {list.names.map((n) => {
            const name = typeof n === 'string' ? n : say(n);
            return (
              <li key={name} className={cn('rounded-lg bg-lilac-tint px-2.5 py-1 text-sm font-semibold text-blurple-dark', arrive)}>
                {name}
              </li>
            );
          })}
        </ul>
      ) : (
        <Spot inset>{t('journey.panel_skills_empty')}</Spot>
      )}
    </section>
  );
}

type JobPanelProps = {
  panel: Panel;
  exp?: Experience;
  /** Keys of the words the last answer wrote (R-109). */
  fresh: readonly string[];
  /** The language of the CV. */
  lang: string;
  live: boolean;
};

/**
 * The live panel (R-110): the job being built, as a sheet of paper. The card picked is its tab, so everything under it
 * clearly belongs to that pick. The words are the CV's own; one spot is lit, where the next answer goes; a green check
 * marks what the last answer wrote.
 */
export function JobPanel({ panel, exp, fresh, lang, live }: JobPanelProps) {
  const t = useMarketT();
  const say = useSay();
  const { spot, title, place, dates, lines, leads, picks } = panel;
  const ref = useRef<HTMLDivElement>(null);
  // The part asked about now stays in sight inside the panel, however much is above it. The page itself never moves.
  const listHere = picks.find((l) => l.here);
  const follow = `${spot} ${listHere?.id} ${listHere?.names.length} ${lines.length} ${panel.lineHere}`;
  useEffect(() => {
    const box = ref.current?.closest('[data-map-scroll]');
    const el = ref.current?.querySelector('[data-list-here]') ?? ref.current?.querySelector('[data-spot]');
    if (!box || !el) return;
    const [a, b] = [el.getBoundingClientRect(), box.getBoundingClientRect()];
    const top = a.top - b.top + box.scrollTop;
    // From the top whenever it fits, so the pick and the job title are in sight too.
    box.scrollTop = Math.max(0, Math.min(top + a.height + 24 - b.height, top - 12));
  }, [follow]);
  const tab = useTab(panel.tab);
  const arrive = live && 'transition-opacity delay-300 duration-300 starting:opacity-0';
  const isFresh = (what: string) => Boolean(exp && fresh.includes(`${exp.id}:${what}`));
  const about = isFresh('about');

  return (
    <div ref={ref} data-job-panel className="text-[0.9375rem] leading-[1.45] text-ink">
      <div
        data-land="tab"
        className={cn(
          'relative -mb-2.5 inline-flex max-w-[92%] min-w-0 flex-col gap-1 rounded-t-card pt-2 pr-4.5 pb-4.5 pl-3 font-semibold',
          tab.length ? 'bg-blurple text-white' : 'bg-accent text-muted-foreground',
        )}
      >
        {tab.length ? (
          tab.map((x) => (
            <span key={x.id} data-tab className={cn('flex items-center gap-2.5 leading-tight', arrive)}>
              <ClayIcon name={x.icon} className="size-7.5 drop-shadow-none" />
              {x.name}
            </span>
          ))
        ) : (
          <span className="flex min-h-7.5 items-center pl-1.5">{t('journey.panel_pick')}</span>
        )}
      </div>

      <div className="on-light relative rounded-card rounded-tl-[10px] bg-card px-5.5 py-6 shadow-float">
        {title ? (
          <div data-land={isFresh('title') ? 'fresh' : undefined} className="flex gap-2.5 text-xl leading-tight">
            {isFresh('title') ? <Mark as="fresh" /> : null}
            <p lang={lang} data-panel-title className="min-w-0 font-bold break-words">
              {title}
            </p>
          </div>
        ) : spot === 'title' ? (
          <Spot big>{t(panel.paid ? 'journey.panel_title' : 'journey.panel_role')}</Spot>
        ) : spot === 'pick' ? (
          <p className="text-lg font-semibold text-muted-foreground">{t('journey.panel_role')}</p>
        ) : null}

        {spot === 'where' ? (
          <div className="mt-2">
            <Spot>{t('journey.panel_where')}</Spot>
          </div>
        ) : place || dates ? (
          <div data-land={about ? 'fresh' : undefined} className="mt-1 flex gap-2.5 text-muted-foreground">
            {about ? <Mark as="fresh" /> : null}
            <p lang={lang} data-panel-about className="min-w-0 break-words">
              {place ? <span className="block">{place}</span> : null}
              {dates ? <span className="block">{dates}</span> : null}
            </p>
          </div>
        ) : panel.thenWhere ? (
          <p className={cn('mt-2.5 text-sm text-muted-foreground', spot === 'title' && 'pl-7')}>{t('journey.panel_then')}</p>
        ) : null}

        {lines.length || spot === 'task' ? (
          <ul className="mt-4 flex flex-col gap-2.5" data-panel-lines>
            {lines.map((l) => {
              const isNew = fresh.includes(l.key);
              const here = l.cardId === panel.lineHere;
              return (
                <li key={l.key}>
                  {here ? (
                    <Spot lang={lang}>{l.text}</Spot>
                  ) : (
                    <div data-land={isNew ? 'fresh' : undefined} className={cn('flex gap-2.5', isNew && 'font-semibold')}>
                      <Mark as={isNew ? 'fresh' : 'dot'} />
                      <span lang={lang} className="min-w-0 break-words">
                        {l.text}
                      </span>
                    </div>
                  )}
                </li>
              );
            })}
            {spot === 'task' ? (
              <li>
                <Spot>{t(lines.length ? 'journey.panel_next' : 'journey.panel_first')}</Spot>
                {panel.room > 0 ? <p className="mt-2.5 pl-7 text-sm text-muted-foreground">{t('journey.panel_room', { n: panel.room })}</p> : null}
              </li>
            ) : null}
          </ul>
        ) : null}

        {picks.length ? (
          <div className={cn('flex flex-col gap-5', (title || place || dates || lines.length > 0) && 'mt-5 border-t border-line/20 pt-4')}>
            {picks.map((list) => (
              <PickedList key={list.id} list={list} arrive={arrive} />
            ))}
            {/* Said once, under all the lists. Skills ticked for the CV are not "for later". */}
            {spot === 'skills' && !leads.length && picks[0]!.id !== 'cv' ? <p className="text-sm text-muted-foreground">{t('journey.picked_skills')}</p> : null}
          </div>
        ) : null}
        {leads.length ? (
          <div data-leads className="mt-5 border-t border-line/20 pt-4">
            <p className="font-semibold">{t('journey.panel_leads')}</p>
            <ul className="mt-1.5 flex flex-col gap-1.5 text-muted-foreground">
              {leads.map((id) => (
                <li key={id} className={cn('flex gap-2.5', live && 'transition-opacity duration-300 starting:opacity-0')}>
                  <Mark as="quiet" />
                  <span className="min-w-0">{say(cardFor(exp, id)!.front)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 font-semibold">{t('journey.panel_choose')}</p>
          </div>
        ) : null}

      </div>
    </div>
  );
}

export type PanelView = 'job' | 'cv';

/** "This job" or "Full CV": two words, the one shown is underlined. */
export function PanelSwitch({ view, paid, onView }: { view: PanelView; paid: boolean; onView: (view: PanelView) => void }) {
  const t = useMarketT();
  return (
    <div role="group" aria-label={t('common.your_cv')} className="flex min-w-0 gap-5">
      {(['job', 'cv'] as const).map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={view === id}
          onClick={() => onView(id)}
          className="group min-h-12 cursor-pointer rounded-sm text-base font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-foreground"
        >
          <span className="border-b-2 border-transparent pb-1.5 group-aria-pressed:border-blurple-soft">{t(id === 'cv' ? 'journey.panel_full' : paid ? 'journey.panel_job' : 'journey.panel_exp')}</span>
        </button>
      ))}
    </div>
  );
}
