'use client';

import { ChevronDown, Plus, Search, X } from 'lucide-react';
import { useReducedMotionConfig } from 'motion/react';
import { useLocale } from 'next-intl';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ClayIcon } from '@/components/icons/clay-icon';
import { GROUP_ICONS } from '@/components/icons/group-icons';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { StarMark } from '@/components/ui/chip';
import type { Lang, PickGroup } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { bestMax, picksOf, tooMany } from '@/lib/skills/best';
import { skillOf } from '@/lib/skills/infer';
import { cleanOwn, nextOwnId, OWN_MAX, searchSkills } from '@/lib/skills/search';
import { useSound } from '@/lib/sound/use-sound';
import { cn } from '@/lib/utils';
import type { CvState } from '@/store/schema';
import { ChipGroup, StarNote } from './parts';
import { useSay } from './say';
import type { StepProps } from './types';
import { useDraft, useKeep } from './use-draft';

// One screen for picking tools or topics (R-76, R-77). Groups that fit the person's role, one open at a time, so the
// screen stays short. No limit: the best ones for the CV are chosen on the next screen (R-78). Nothing from another line of work is offered; the search box finds it if they want it.

const PREVIEW = 2; // a taste of what is inside, not the list
type OwnTools = CvState['ownTools'];

/** Saves the picks. A tool or topic taken back here comes off the CV too. */
function saveSkills(d: CvState, picked: string[], own: OwnTools) {
  const gone = [...d.toolPicks, ...d.knowledge].filter((id) => !picked.includes(id));
  d.toolPicks = picked.filter((id) => !id.startsWith('k.'));
  d.knowledge = picked.filter((id) => id.startsWith('k.'));
  d.tools = d.tools.filter((tool) => picked.includes(tool.skillId));
  d.skills = d.skills.filter((s) => !gone.includes(s.skillId));
  d.best = d.best.filter((id) => picked.includes(id));
  d.ownTools = own.filter((o) => picked.includes(o.id));
}

export function SkillPicker({
  state,
  nav,
  frame,
  groups: allGroups,
  inAds = [],
  elsewhere,
  defaultOpen = -1,
  prefix,
  question,
  hint,
  none,
}: Pick<StepProps, 'state' | 'nav' | 'frame'> & {
  groups: PickGroup[];
  /** Tools of these groups that job ads often ask for (R-101): first in their group, with a small star. */
  inAds?: string[];
  /** Picks that belong to another job's screen: not shown here, and never touched. */
  elsewhere?: string[];
  /** Index of a group to open initially when a specialty or upstream pick ranked a clear #1 match. */
  defaultOpen?: number;
  /** Tools ("h.") get the search box. Topics ("k.") are a short list. */
  prefix: 'h.' | 'k.';
  question: string;
  hint?: string;
  none: string;
}) {
  const t = useMarketT();
  const say = useSay();
  const play = useSound();
  const baseId = useId();
  const note = `${baseId}-star`;
  const [picked, setPicked] = useState<string[]>([...state.toolPicks, ...state.knowledge]);
  const [own, setOwn] = useState<OwnTools>(state.ownTools);
  const listed = useMemo(() => allGroups.flatMap((g) => g.skills), [allGroups]);
  const groups = allGroups.map((g) => ({ ...g, skills: [...inAds.filter((id) => g.skills.includes(id)), ...g.skills.filter((id) => !inAds.includes(id))] }));
  // Picked, but in no group here: found with the search box, or typed. Kept on screen when tapped off, so it can be tapped back.
  const [added, setAdded] = useState<string[]>(() => picked.filter((id) => id.startsWith(prefix) && !listed.includes(id) && !elsewhere?.includes(id)));
  const [open, setOpen] = useState(defaultOpen >= 0 && defaultOpen < groups.length ? defaultOpen : -1);
  const reduce = useReducedMotionConfig();

  const name = (id: string) => {
    const skill = skillOf({ ownTools: own }, id);
    return skill ? say(skill.name) : '';
  };
  const visible = [...added, ...listed];
  useDraft({ skills: picked, own });
  // More than the CV has room for: said at once, so the question about the best ones is no surprise.
  const kind = prefix === 'h.' ? 'tools' : 'topics';
  const asPicked = { ...state, toolPicks: picked.filter((id) => !id.startsWith('k.')), knowledge: picked.filter((id) => id.startsWith('k.')), ownTools: own };
  const many = tooMany(asPicked, kind) && !picksOf(state, kind).some((id) => state.best.includes(id));

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  /** From the search box: picks it, and shows where it went. */
  const add = (id: string) => {
    if (!picked.includes(id)) setPicked([...picked, id]);
    const group = groups.findIndex((g) => g.skills.includes(id));
    if (group !== -1) setOpen(group);
    else if (!listed.includes(id) && !added.includes(id)) setAdded([...added, id]);
  };
  const addOwn = (text: string) => {
    const id = nextOwnId([...own.map((o) => o.id), ...state.skills.map((s) => s.skillId)]);
    setOwn([...own, { id, name: text }]);
    add(id);
  };
  useKeep((d) => saveSkills(d, picked, own));
  const save = (ids: string[]) => nav.finish((d) => saveSkills(d, ids, own));

  return (
    <StepFrame
      {...frame}
      question={question}
      hint={hint}
      note={visible.some((id) => picked.includes(id)) ? (many ? t('journey.picked_many', { n: picksOf(asPicked, kind).length, max: bestMax(asPicked, kind) }) : t('journey.picked_skills')) : undefined}
      ways={
        // Only takes back what is on this screen: picks from another job stay.
        <Button variant="ghost" size="sm" onClick={() => save(picked.filter((id) => !visible.includes(id)))}>
          {none}
        </Button>
      }
      onContinue={() => save(picked)}
      continueDisabled={!visible.some((id) => picked.includes(id))}
    >
      {prefix === 'h.' ? <SkillSearch near={listed} own={own} picked={picked} name={name} onPick={add} onOwn={addOwn} /> : null}

      {added.length ? (
        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-base font-semibold">{t('journey.pick_added')}</h2>
          <ChipGroup flies="skills" items={added.map((id) => ({ id, label: name(id) }))} selected={picked} onToggle={toggle} label={t('journey.pick_added')} />
        </section>
      ) : null}

      {inAds.length ? (
        <StarNote id={note}>{t('journey.pick_ads_hint')}</StarNote>
      ) : null}

      <div className="flex flex-col gap-3">
        {groups.map((g, i) => {
          const mine = g.skills.filter((id) => picked.includes(id));
          const starred = g.skills.filter((id) => inAds.includes(id));
          const isOpen = open === i;
          const panel = `${baseId}-${i}`;
          return (
            <section key={g.name.en} className={cn('rounded-control', isOpen && 'bg-card/40')}>
              <h2>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panel}
                  onClick={(e) => {
                    play('tap');
                    const section = e.currentTarget.closest('section');
                    flushSync(() => setOpen(isOpen ? -1 : i));
                    // Its choices must not open behind the Continue bar.
                    if (!isOpen) section?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
                  }}
                  className="edge flex min-h-20 w-full items-center gap-4 rounded-control bg-card px-4 py-4 text-left hover:bg-accent sm:px-5"
                >
                  {GROUP_ICONS[g.name.en] ? <ClayIcon name={GROUP_ICONS[g.name.en]!} className="size-11" /> : null}
                  <span className="min-w-0 flex-1">
                    <span className="block font-heading text-lg leading-snug font-bold">{say(g.name)}</span>
                    {/* What was picked, or what job ads often ask for, or a taste of the rest, so a closed group still says something. */}
                    {isOpen ? null : (
                      <span className="mt-1 flex items-center gap-1.5 font-sans text-sm font-normal tracking-normal text-muted-foreground">
                        {!mine.length && starred.length ? <StarMark className="size-3.5" /> : null}
                        <span className="truncate">{(mine.length ? mine : starred.length ? starred : g.skills.slice(0, PREVIEW)).map(name).join(', ')}</span>
                      </span>
                    )}
                  </span>
                  {mine.length ? <span className="shrink-0 rounded-pill bg-primary px-2.5 py-1 font-sans text-sm font-semibold tracking-normal text-primary-foreground">{t('journey.pick_count', { n: mine.length })}</span> : null}
                  <ChevronDown aria-hidden="true" className={cn('size-5 shrink-0 transition-transform', isOpen && 'rotate-180')} />
                </button>
              </h2>
              <div id={panel} hidden={!isOpen} className="px-4 pt-4 pb-5 sm:px-5">
                {isOpen ? <ChipGroup flies="skills" items={g.skills.map((id) => ({ id, label: name(id) }))} selected={picked} onToggle={toggle} label={say(g.name)} starred={starred} starNote={note} /> : null}
              </div>
            </section>
          );
        })}
      </div>
    </StepFrame>
  );
}

function SkillSearch({
  near,
  own,
  picked,
  name,
  onPick,
  onOwn,
}: {
  near: string[];
  own: OwnTools;
  picked: string[];
  name: (id: string) => string;
  onPick: (id: string) => void;
  onOwn: (text: string) => void;
}): ReactNode {
  const t = useMarketT();
  const lang = useLocale() as Lang;
  const play = useSound();
  const inputId = useId();
  const [query, setQuery] = useState('');
  const { ids, exact } = searchSkills(query, { lang, near, own });
  const text = cleanOwn(query);
  const canAdd = text.length >= 2 && !exact;

  const choose = (action: () => void) => {
    play('select');
    action();
    setQuery('');
    document.getElementById(inputId)?.focus(); // the tapped result is gone: keep the keyboard where it was
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="font-semibold">
          {t('journey.pick_search_label')}
        </label>
        <div className="relative flex items-center">
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 size-6 text-foreground" />
          <input
            id={inputId}
            type="text"
            value={query}
            maxLength={OWN_MAX}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="done"
            placeholder={t('journey.pick_search_placeholder')}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.keyCode === 229) return;
              e.preventDefault();
              // Enter takes the exact tool, or adds what was typed when nothing matches. In between, the person chooses.
              if (exact) choose(() => onPick(ids[0]!));
              else if (canAdd && ids.length === 0) choose(() => onOwn(text));
            }}
            className={cn('field field-search min-h-16 w-full rounded-card pl-13 text-lg placeholder:text-base placeholder:text-muted-foreground', query ? 'pr-14' : 'pr-4')}
          />
          {query ? (
            <button
              type="button"
              aria-label={t('journey.role_clear_search')}
              onClick={() => {
                setQuery('');
                document.getElementById(inputId)?.focus();
              }}
              className="absolute right-2 grid size-12 place-items-center rounded-control text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          ) : null}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {text ? t('journey.pick_search_count', { n: ids.length }) : ''}
      </p>
      {ids.length || canAdd ? (
        <div className="flex flex-wrap gap-2">
          {ids.length ? <ChipGroup flies="skills" items={ids.map((id) => ({ id, label: name(id) }))} selected={picked} onToggle={(id) => choose(() => onPick(id))} label={t('journey.pick_search_label')} /> : null}
          {canAdd ? (
            <Button variant="outline" onClick={() => choose(() => onOwn(text))}>
              <Plus aria-hidden="true" />
              {t('journey.pick_own', { text })}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
