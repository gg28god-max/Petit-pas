'use client';

import { Check, Search, X } from 'lucide-react';
import { useId, useMemo, type ReactNode } from 'react';
import { Chip } from '@/components/ui/chip';
import { pick, pickFr } from '@/content/pick';
import type { DeckId, Lang, Market } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { findExactJob, keepsTyped, roleLabel, sameJob, searchJobs, type JobMatch } from '@/lib/roles/match';
import { cn } from '@/lib/utils';
import type { Experience } from '@/store/schema';

type RolePickerProps = {
  /** Shown while nothing is typed (S2.5b after sorting tasks, S2.3 for some kinds of experience). */
  suggestions?: JobMatch[];
  decks: DeckId[];
  kind?: Experience['kind'];
  ui: Lang;
  cv: Lang;
  market: Market;
  text: string;
  /** The closest job. null: "None of these" was tapped. */
  job: JobMatch | null | undefined;
  /** The CV shows the typed words, not the job's own title. */
  typed: boolean;
  form: 'f' | 'm';
  onText: (text: string) => void;
  onJob: (job: JobMatch | null) => void;
  onTyped: (typed: boolean) => void;
  onClear: () => void;
  onFormChange: (form: 'f' | 'm') => void;
  onSubmit?: () => void;
};

const SHOWN = 5;

/** One answer in a list of jobs. */
function JobRow({ picked, title, hint, lang, onClick }: { picked: boolean; title: string; hint?: string; lang?: Lang; onClick: () => void }) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={picked}
        onClick={onClick}
        className={cn(
          'edge flex min-h-14 w-full items-center gap-3 rounded-control bg-card px-4 py-3 text-left hover:bg-accent',
          picked && 'bg-primary text-primary-foreground hover:bg-blurple-dark',
        )}
      >
        <span className="flex-1">
          <span className="block text-base font-semibold" lang={lang}>
            {title}
          </span>
          {hint ? <span className={cn('block text-sm', picked ? 'text-primary-foreground' : 'text-muted-foreground')}>{hint}</span> : null}
        </span>
        {picked ? <Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={3} /> : null}
      </button>
    </li>
  );
}

function JobList({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <div>
        <p id={id} className="font-semibold">
          {title}
        </p>
        {hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
      </div>
      <ul className="flex flex-col gap-2">{children}</ul>
    </div>
  );
}

/**
 * The job title (R-06, R-114): one search field, what the CV will say, and the closest job when the title is not one we know.
 * It finds everyday words, short names, typing slips and accents in English and French.
 */
export function RolePicker({ suggestions, decks, kind, ui, cv, market, text, job, typed, form, onText, onJob, onTyped, onClear, onFormChange, onSubmit }: RolePickerProps) {
  const t = useMarketT();
  const inputId = useId();
  const trimmed = text.trim();
  // A title we know needs no question: it is its own closest job.
  const known = findExactJob(trimmed);
  const matches = useMemo(() => {
    const found = searchJobs(trimmed, { decks, kind, limit: SHOWN });
    // The one picked for them is always in the list.
    return job && !found.some((m) => sameJob(m, job)) ? [job, ...found.slice(0, SHOWN - 1)] : found;
    // Tapping another one never reorders the list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trimmed, decks, kind]);

  const forms = job ? { f: pickFr(job.fr.f, market), m: pickFr(job.fr.m, market) } : null;
  const askForm = cv === 'fr' && !typed && !known?.form && Boolean(forms && forms.f !== forms.m);
  const titleOf = (x: JobMatch) => roleLabel(x, cv, market, askForm || !known?.form ? undefined : known.form);
  // With another app language, the title's meaning comes first (R-31).
  const hintFor = (x: JobMatch) => {
    const gloss = pick(x.gloss, ui, market);
    return ui === cv ? gloss : `${roleLabel(x, ui, market)} — ${gloss}`;
  };

  const says = typed ? trimmed : job ? (cv === 'fr' ? forms![form] : titleOf(job)) : '';
  // Nothing to switch when the person's own title is the usual choice: less to read.
  const instead = typed ? (job && !keepsTyped(trimmed, job) ? (cv === 'fr' ? forms![form] : titleOf(job)) : '') : known ? '' : trimmed;
  const ask = trimmed.length >= 2 && !known && matches.length > 0;

  return (
    <div className="flex flex-col gap-5">
      <div>
        {/* The question right above already says what to type, so the label is for screen readers only. */}
        <label htmlFor={inputId} className="sr-only">
          {t('journey.role_search_label')}
        </label>
        <div className="relative flex items-center">
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 size-6 text-foreground" />
          <input
            id={inputId}
            type="text"
            value={text}
            autoComplete="off"
            enterKeyHint="done"
            placeholder={t('journey.role_search_placeholder')}
            onChange={(e) => onText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && onSubmit && says) {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                e.preventDefault();
                onSubmit();
              }
            }}
            className={cn('field field-search min-h-16 w-full rounded-card pl-13 text-lg placeholder:text-base placeholder:text-muted-foreground', text ? 'pr-14' : 'pr-4')}
          />
          {text ? (
            <button
              type="button"
              aria-label={t('journey.role_clear_search')}
              onClick={onClear}
              className="absolute right-2 grid size-12 place-items-center rounded-control text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          ) : null}
        </div>
      </div>

      {trimmed.length >= 2 && !known ? (
        <p aria-live="polite" className="sr-only">
          {t('journey.role_matches_count', { n: matches.length })}
        </p>
      ) : null}

      {says ? (
        <div data-title-says className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <p className="flex-1">
              <span className="block text-sm text-muted-foreground">{t('journey.role_on_cv')}</span>
              <span data-title-pick lang={cv} className="block text-xl font-semibold break-words">
                {says}
              </span>
              {job && !typed && !ask ? <span className="block text-sm text-muted-foreground">{hintFor(job)}</span> : null}
            </p>
            {!text ? (
              <button
                type="button"
                aria-label={t('journey.role_clear_search')}
                onClick={onClear}
                className="grid size-12 shrink-0 place-items-center rounded-control text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            ) : null}
          </div>
          {instead ? (
            <button type="button" onClick={() => onTyped(!typed)} className="-ml-1 min-h-12 self-start rounded-control px-1 text-left text-sm font-semibold underline underline-offset-4 hover:bg-accent">
              {t('journey.role_swap', { text: instead })}
            </button>
          ) : null}
          {typed && ui !== cv ? <p className="text-sm text-muted-foreground">{t('journey.role_picked_other_lang')}</p> : null}
        </div>
      ) : null}

      {/* R-40: French feminine / masculine title form picker. */}
      {askForm && forms ? (
        <div role="group" aria-label={t('journey.title_form')} className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{t('journey.title_form')}</span>
          {(['f', 'm'] as const).map((k) => (
            <Chip key={k} lang="fr" selected={form === k} onSelectedChange={() => onFormChange(k)}>
              {forms[k]}
            </Chip>
          ))}
        </div>
      ) : null}

      {ask ? (
        <JobList title={t('journey.role_closest')} hint={t('journey.role_closest_hint')}>
          {matches.map((m) => (
            <JobRow key={m.focus ?? m.roleId} picked={sameJob(m, job ?? undefined)} title={roleLabel(m, cv, market)} hint={hintFor(m)} lang={cv} onClick={() => onJob(m)} />
          ))}
          <JobRow picked={job === null} title={t('journey.role_none')} onClick={() => onJob(null)} />
        </JobList>
      ) : null}

      {!trimmed && suggestions?.length ? (
        <JobList title={t('journey.role_matches_label')}>
          {suggestions.map((m) => (
            <JobRow key={m.roleId} picked={sameJob(m, job ?? undefined)} title={roleLabel(m, cv, market)} hint={hintFor(m)} lang={cv} onClick={() => onJob(m)} />
          ))}
        </JobList>
      ) : null}
    </div>
  );
}
