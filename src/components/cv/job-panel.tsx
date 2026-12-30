'use client';

import { Check, Pencil } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { SkillArt } from '@/components/icons/skill-art';
import { CHOICE_ICONS, WORLD_ICONS } from '@/components/steps/experience';
import { useSay } from '@/components/steps/say';
import { useMarketT } from '@/i18n/use-market-t';
import { cardFor } from '@/lib/cards';
import type { JobEdits, JobPanel as Panel, JobTab, PickList } from '@/lib/cv/job-panel';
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

/** Covers the part it stands in, so it is easy to hit. The pencil is always there: a phone has no hover. */
function ChangeButton({ name, onChange }: { name: string; onChange: () => void }) {
  const t = useMarketT();
  return (
    <button type="button" onClick={onChange} aria-label={`${t('journey.panel_change')} · ${name}`} className="absolute inset-0 flex cursor-pointer items-start justify-end rounded-control px-3 py-3 text-blurple">
      <Pencil aria-hidden="true" className="size-4.5" strokeWidth={2.25} />
    </button>
  );
}

/** A part of a job that can be changed (R-112). The whole part is the target, and the pencil says so. */
function Changeable({ name, onChange, className, children }: { name: string; onChange?: () => void; className?: string; children: ReactNode }) {
  if (!onChange) return <div className={className}>{children}</div>;
  return (
    <div className={cn('relative -mx-3 min-h-12 rounded-control py-2 pr-11 pl-3 transition-colors hover:bg-line/12', className)}>
      {children}
      <ChangeButton name={name} onChange={onChange} />
    </div>
  );
}

/** One list of picks under its own name, with the small drawing of its type of skill. */
function PickedList({ list, arrive, onChange }: { list: PickList; arrive: string | false; onChange?: () => void }) {
  const t = useMarketT();
  const say = useSay();
  return (
    <section data-picks={list.id} data-land={list.here ? 'skills' : undefined} data-list-here={list.here || undefined} className={cn('relative -mx-3 -my-2 rounded-control px-3 py-2', onChange && 'pr-11 transition-colors hover:bg-line/12')}>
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
      {onChange ? <ChangeButton name={t(`journey.${list.heading}`)} onChange={onChange} /> : null}
    </section>
  );
}

/**
 * One folder tab for each experience (R-112), once there are several. A press shows that job; the question on screen
 * stays. From three jobs, only the one shown carries its name: the others keep their drawing, so all of them stay in sight.
 */
function JobTabs({ tabs, shown, here, onShow }: { tabs: JobTab[]; shown?: string; here?: string; onShow: (id: string) => void }) {
  const t = useMarketT();
  const row = useRef<HTMLDivElement>(null);
  // The others keep only their drawing when room is short: from three jobs, or beside a pick shown in full.
  const small = tabs.length > 2 || tabs.some((x) => x.id === shown && !x.title);
  // With more jobs than fit, the row scrolls to the one shown. Only the row moves.
  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row.current && el) row.current.scrollLeft = el.offsetLeft + el.offsetWidth - row.current.clientWidth;
  }, [shown, tabs.length]);
  return (
    <div ref={row} role="group" aria-label={t('journey.panel_tabs')} data-job-tabs className="relative flex items-end gap-1 overflow-x-auto px-0.5 pt-1 -mx-0.5 [scrollbar-width:none]">
      {tabs.map((job) => (
        <JobTabButton key={job.id} job={job} on={job.id === shown} here={job.id === here} small={small} many={tabs.length} onShow={() => onShow(job.id)} />
      ))}
    </div>
  );
}

function JobTabButton({ job, on, here, small, many, onShow }: { job: JobTab; on: boolean; here: boolean; small: boolean; many: number; onShow: () => void }) {
  const t = useMarketT();
  const picked = useTab(job.tab);
  const name = job.title || picked.map((x) => x.name).join(' · ') || t(on ? 'journey.panel_pick' : 'journey.panel_new');
  const full = [name, job.title && job.place].filter(Boolean).join(' · ');
  const icon = picked[0]?.icon;
  return (
    <button
      type="button"
      aria-pressed={on}
      title={full}
      onClick={onShow}
      data-land={here ? 'tab' : undefined}
      data-job-tab={job.id}
      className={cn(
        'flex min-h-14.5 cursor-pointer items-center gap-2 rounded-t-card px-3 pt-2 pb-2.5 text-left font-semibold transition-colors',
        on ? 'min-w-22 flex-[0_1_auto] bg-blurple text-white' : cn('bg-accent text-muted-foreground hover:text-foreground', small ? 'min-w-12 shrink-0 justify-center px-2.5' : 'min-w-12 flex-[0_2_auto]'),
      )}
    >
      {on && !job.title && picked.length ? (
        // No job title yet: the pick itself is the tab, in full (R-110).
        <span className="flex min-w-0 flex-col gap-1">
          {picked.map((x) => (
            <span key={x.id} data-tab className="flex min-w-0 items-center gap-2 leading-tight">
              <ClayIcon name={x.icon} className="size-7 shrink-0 drop-shadow-none" />
              <span className="min-w-0">{x.name}</span>
            </span>
          ))}
        </span>
      ) : (
        <>
          {icon ? <ClayIcon name={icon} className={cn('size-7 shrink-0 drop-shadow-none', on && many > 4 && 'hidden')} /> : null}
          <span data-tab={on || undefined} className={cn('min-w-0 truncate', !on && icon && small && 'sr-only')}>
            {name}
          </span>
        </>
      )}
      {/* Looking at another job: this mark says which one the question is about. */}
      {here && !on ? (
        <span className="size-2 shrink-0 rounded-full bg-mint">
          <span className="sr-only"> · {t('journey.map_here')}</span>
        </span>
      ) : null}
    </button>
  );
}

type JobPanelProps = {
  panel: Panel;
  /** Every experience, once there are several. */
  tabs: JobTab[];
  /** The experience the question on screen is about. */
  here?: string;
  onShow: (id: string) => void;
  /** Set while another job is looked at: which of its answers can be changed. */
  edits?: JobEdits;
  onEdit: (stepId: string) => void;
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
export function JobPanel({ panel, tabs, here, onShow, edits, onEdit, exp, fresh, lang, live }: JobPanelProps) {
  const t = useMarketT();
  const say = useSay();
  const { spot, title, place, dates, lines, leads, picks } = panel;
  const ref = useRef<HTMLDivElement>(null);
  // The part asked about now stays in sight inside the panel, however much is above it. The page itself never moves.
  const listHere = picks.find((l) => l.here);
  const looking = Boolean(edits);
  const follow = `${spot} ${listHere?.id} ${listHere?.names.length} ${lines.length} ${panel.lineHere} ${exp?.id}`;
  useEffect(() => {
    const box = ref.current?.closest('[data-map-scroll]');
    if (looking && box) box.scrollTop = 0;
    const el = ref.current?.querySelector('[data-list-here]') ?? ref.current?.querySelector('[data-spot]');
    if (!box || !el) return;
    const [a, b] = [el.getBoundingClientRect(), box.getBoundingClientRect()];
    const top = a.top - b.top + box.scrollTop;
    // From the top whenever it fits, so the pick and the job title are in sight too.
    box.scrollTop = Math.max(0, Math.min(top + a.height + 24 - b.height, top - 12));
  }, [follow, looking]);
  const tab = useTab(panel.tab);
  const arrive = live && 'transition-opacity delay-300 duration-300 starting:opacity-0';
  const isFresh = (what: string) => Boolean(exp && fresh.includes(`${exp.id}:${what}`));
  const about = isFresh('about');
  /** Opens the question behind a part, only while another job is looked at. */
  const change = (part: keyof JobEdits) => {
    const step = edits?.[part];
    return step ? () => onEdit(step) : undefined;
  };

  return (
    <div ref={ref} data-job-panel className="text-[0.9375rem] leading-[1.45] text-ink">
      {tabs.length > 1 ? (
        <div className="-mb-2.5">
          <JobTabs tabs={tabs} shown={exp?.id} here={here} onShow={onShow} />
        </div>
      ) : (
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
      )}

      <div className="on-light relative rounded-card rounded-tl-[10px] bg-card px-5.5 py-6 shadow-float">
        {edits ? (
          // Another job, as it stands. Each part opens its own question; what is missing says so in the same words as when it is asked.
          <div className="flex flex-col gap-1">
            <Changeable name={title || t('journey.panel_role')} onChange={change('title')} className="text-xl leading-tight">
              {title ? (
                <p lang={lang} data-panel-title className="min-w-0 font-bold break-words">
                  {title}
                </p>
              ) : (
                <p className="text-base font-semibold text-muted-foreground">{t(panel.paid && panel.tab ? 'journey.panel_title' : 'journey.panel_role')}</p>
              )}
            </Changeable>
            {edits.where ? (
              <Changeable name={t('journey.panel_where')} onChange={change('where')} className="text-muted-foreground">
                {place || dates ? (
                  <p lang={lang} data-panel-about className="min-w-0 break-words">
                    {place ? <span className="block">{place}</span> : null}
                    {dates ? <span className="block">{dates}</span> : null}
                  </p>
                ) : (
                  <p>{t('journey.panel_where')}</p>
                )}
              </Changeable>
            ) : null}
            {lines.length ? (
              <Changeable name={t('journey.panel_tasks')} onChange={change('lines')}>
                <ul className="flex flex-col gap-2.5" data-panel-lines>
                  {lines.map((l) => (
                    <li key={l.key} className="flex gap-2.5">
                      <Mark as="dot" />
                      <span lang={lang} className="min-w-0 break-words">
                        {l.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </Changeable>
            ) : null}
            {edits.more && lines.length < 4 ? (
              <Changeable name={t(lines.length ? 'journey.panel_next' : 'journey.panel_first')} onChange={change('more')} className="text-muted-foreground">
                <p>{t(lines.length ? 'journey.panel_next' : 'journey.panel_first')}</p>
              </Changeable>
            ) : null}
          </div>
        ) : (
          <>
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
          </>
        )}

        {picks.length ? (
          <div className={cn('flex flex-col gap-5', (title || place || dates || lines.length > 0) && 'mt-5 border-t border-line/20 pt-4')}>
            {picks.map((list) => (
              <PickedList key={list.id} list={list} arrive={arrive} onChange={list.id === 'cv' ? undefined : change(list.id)} />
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
