'use client';

import { Check, Search, X } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { Chip } from '@/components/ui/chip';
import { pick, pickFr } from '@/content/pick';
import { catalogRoleById, type CatalogRole } from '@/content/roles';
import type { DeckId, Lang, Market } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { roleLabel, searchRoles } from '@/lib/roles/match';
import { cn } from '@/lib/utils';
import type { Experience } from '@/store/schema';

type RolePickerProps = {
  /** Optional task-based suggestions shown when query is empty (S2.5b after sorting tasks, S2.3 for some kinds of experience). */
  suggestions?: CatalogRole[];
  decks: DeckId[];
  kind?: Experience['kind'];
  ui: Lang;
  cv: Lang;
  market: Market;
  roleId?: string;
  customText: string;
  form: 'f' | 'm';
  onSelectRole: (id: string) => void;
  onClearRole: () => void;
  onCustomChange: (text: string) => void;
  onFormChange: (form: 'f' | 'm') => void;
  onSubmit?: () => void;
};

/**
 * Instant bilingual role search (SDD / inclusive role design):
 * - Search bar appears right away (no extra clicks or cluttered starter chips).
 * - Matches everyday words, NOC/ROME synonyms, typos, accents, and both EN & FR terms.
 * - Always offers an honest custom-wording option + French f/m form picker (R-40).
 */
export function RolePicker({
  suggestions,
  decks,
  kind,
  ui,
  cv,
  market,
  roleId,
  customText,
  form,
  onSelectRole,
  onClearRole,
  onCustomChange,
  onFormChange,
  onSubmit,
}: RolePickerProps) {
  const t = useMarketT();
  const inputId = useId();
  const [query, setQuery] = useState(customText);

  const selectedRole = useMemo(() => {
    if (!roleId) return undefined;
    return suggestions?.find((r) => r.id === roleId) ?? catalogRoleById(roleId);
  }, [roleId, suggestions]);

  const matches = useMemo(
    () => searchRoles(query, { decks, kind, limit: 5 }),
    [query, decks, kind],
  );

  const trimmed = query.trim();
  const usingCustom = !roleId && trimmed.length > 0;
  const forms = selectedRole ? { f: pickFr(selectedRole.fr.f, market), m: pickFr(selectedRole.fr.m, market) } : null;
  const askForm = cv === 'fr' && Boolean(forms && forms.f !== forms.m);

  // Plain-language hint: show UI translation + gloss when app and CV languages differ (R-31).
  const hintFor = (r: CatalogRole) => {
    const gloss = pick(r.gloss, ui, market);
    if (ui === cv) return gloss;
    const translated = roleLabel(r, ui, market);
    return `${translated} — ${gloss}`;
  };

  const cvTitleFor = (r: CatalogRole) => roleLabel(r, cv, market);

  const handleQuery = (value: string) => {
    setQuery(value);
    onCustomChange(value);
  };

  const pickMatch = (r: CatalogRole) => {
    onSelectRole(r.id);
    setQuery('');
  };

  const hasAliasMatch = matches.some((m) => m.viaAlias);

  return (
    <div className="flex flex-col gap-4">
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
            value={query}
            autoComplete="off"
            enterKeyHint="done"
            placeholder={t('journey.role_search_placeholder')}
            onChange={(e) => handleQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && onSubmit && (roleId || trimmed)) {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                e.preventDefault();
                onSubmit();
              }
            }}
            className={cn('field field-search min-h-16 w-full rounded-card pl-13 text-lg placeholder:text-base placeholder:text-muted-foreground', query ? 'pr-14' : 'pr-4')}
          />
          {query ? (
            <button
              type="button"
              aria-label={t('journey.role_clear_search')}
              onClick={() => handleQuery('')}
              className="absolute right-2 grid size-12 place-items-center rounded-control text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          ) : null}
        </div>
      </div>

      {trimmed.length >= 2 ? (
        <p aria-live="polite" className="sr-only">
          {t('journey.role_matches_count', { n: matches.length })}
        </p>
      ) : null}

      {/* Selected catalog role summary when chosen and search box is clear. */}
      {selectedRole && trimmed.length === 0 ? (
        <div data-title-pick className="flex items-center gap-3 rounded-control bg-primary py-2 pr-2 pl-4 text-primary-foreground shadow-raise">
          <Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={3} />
          <span className="flex-1 py-1">
            <span className="block text-base font-semibold" lang={cv}>
              {cvTitleFor(selectedRole)}
            </span>
            <span className="block text-sm text-primary-foreground">{hintFor(selectedRole)}</span>
          </span>
          <button
            type="button"
            aria-label={t('journey.role_clear_search')}
            onClick={onClearRole}
            className="grid size-12 shrink-0 place-items-center rounded-control text-primary-foreground hover:bg-blurple-dark"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
      ) : null}

      {/* Live bilingual search results (max 5). */}
      {matches.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-muted-foreground">
            {hasAliasMatch ? t('journey.role_recruiter_hint') : t('journey.role_matches_label')}
          </p>
          <ul className="flex flex-col gap-2">
            {matches.map(({ role }) => {
              const picked = roleId === role.id;
              return (
                <li key={role.id}>
                  <button
                    type="button"
                    aria-pressed={picked}
                    onClick={() => pickMatch(role)}
                    className={cn(
                      'edge flex min-h-14 w-full items-center gap-3 rounded-control bg-card px-4 py-3 text-left hover:bg-accent',
                      picked && 'bg-primary text-primary-foreground hover:bg-blurple-dark',
                    )}
                  >
                    <span className="flex-1">
                      <span className="block text-base font-semibold" lang={cv}>
                        {cvTitleFor(role)}
                      </span>
                      <span className={cn('block text-sm', picked ? 'text-primary-foreground' : 'text-muted-foreground')}>
                        {hintFor(role)}
                      </span>
                    </span>
                    {picked ? <Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={3} /> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {/* Suggestions (S2.5b, and S2.3 for some kinds of experience, R-94), when the user hasn't started typing. */}
      {suggestions?.length && trimmed.length === 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-muted-foreground">{t('journey.role_matches_label')}</p>
          <ul className="flex flex-col gap-2">
            {suggestions.map((role) => {
              const picked = roleId === role.id;
              return (
                <li key={role.id}>
                  <button
                    type="button"
                    aria-pressed={picked}
                    onClick={() => pickMatch(role)}
                    className={cn(
                      'edge flex min-h-14 w-full items-center gap-3 rounded-control bg-card px-4 py-3 text-left hover:bg-accent',
                      picked && 'bg-primary text-primary-foreground hover:bg-blurple-dark',
                    )}
                  >
                    <span className="flex-1">
                      <span className="block text-base font-semibold" lang={cv}>
                        {cvTitleFor(role)}
                      </span>
                      <span className={cn('block text-sm', picked ? 'text-primary-foreground' : 'text-muted-foreground')}>
                        {hintFor(role)}
                      </span>
                    </span>
                    {picked ? <Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={3} /> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {/* Always-available honest free-text fallback while typing. */}
      {trimmed.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            aria-pressed={usingCustom}
            data-title-pick={usingCustom || undefined}
            onClick={() => onCustomChange(trimmed)}
            className={cn(
              'edge flex min-h-12 w-full items-center justify-between gap-3 rounded-control px-4 py-2.5 text-left text-base font-semibold',
              usingCustom ? 'bg-primary text-primary-foreground hover:bg-blurple-dark' : 'bg-card hover:bg-accent',
            )}
          >
            <span>{t('journey.role_use_custom', { text: trimmed })}</span>
            {usingCustom ? <Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={3} /> : null}
          </button>
          {usingCustom && ui !== cv ? (
            <p className="text-sm text-muted-foreground">{t('journey.role_picked_other_lang')}</p>
          ) : null}
        </div>
      ) : null}

      {/* R-40: French feminine / masculine title form picker. */}
      {askForm && forms && !usingCustom ? (
        <div role="group" aria-label={t('journey.title_form')} className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{t('journey.title_form')}</span>
          {(['f', 'm'] as const).map((k) => (
            <Chip key={k} lang="fr" selected={form === k} onSelectedChange={() => onFormChange(k)}>
              {forms[k]}
            </Chip>
          ))}
        </div>
      ) : null}
    </div>
  );
}
