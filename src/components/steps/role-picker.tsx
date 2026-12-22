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
  starters: CatalogRole[];
  decks: DeckId[];
  kind?: Experience['kind'];
  ui: Lang;
  cv: Lang;
  market: Market;
  roleId?: string;
  customText: string;
  searchOpen: boolean;
  form: 'f' | 'm';
  ariaLabel: string;
  onSelectRole: (id: string) => void;
  onOpenSearch: () => void;
  onCustomChange: (text: string) => void;
  onFormChange: (form: 'f' | 'm') => void;
  onSubmit?: () => void;
};

/**
 * Two-speed role picker (SDD / inclusive role research):
 * 1) Calm starter chips for one-tap picking.
 * 2) Bilingual, synonym-aware search with plain-language glosses and honest custom-wording fallback.
 * 3) French feminine / masculine title form picker (R-40) for every catalog role.
 */
export function RolePicker({
  starters,
  decks,
  kind,
  ui,
  cv,
  market,
  roleId,
  customText,
  searchOpen,
  form,
  ariaLabel,
  onSelectRole,
  onOpenSearch,
  onCustomChange,
  onFormChange,
  onSubmit,
}: RolePickerProps) {
  const t = useMarketT();
  const inputId = useId();
  const helpId = useId();
  const [query, setQuery] = useState(customText);

  const selectedRole = useMemo(() => {
    if (!roleId) return undefined;
    return starters.find((r) => r.id === roleId) ?? catalogRoleById(roleId);
  }, [roleId, starters]);

  // If the user selected a role from search that isn't in the starter chips, surface it at the front.
  const visibleChips = useMemo(() => {
    if (!selectedRole || starters.some((r) => r.id === selectedRole.id)) return starters;
    return [selectedRole, ...starters];
  }, [selectedRole, starters]);

  const matches = useMemo(
    () => (searchOpen ? searchRoles(query, { decks, kind, limit: 5 }) : []),
    [searchOpen, query, decks, kind],
  );

  const trimmed = query.trim();
  const usingCustom = searchOpen && !roleId && trimmed.length > 0;
  const forms = selectedRole ? { f: pickFr(selectedRole.fr.f, market), m: pickFr(selectedRole.fr.m, market) } : null;
  const askForm = cv === 'fr' && Boolean(forms && forms.f !== forms.m);

  const labelFor = (r: CatalogRole) => roleLabel(r, ui, market);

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
      <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-2">
        {visibleChips.map((r) => (
          <Chip
            key={r.id}
            selected={!searchOpen && roleId === r.id}
            onSelectedChange={() => onSelectRole(r.id)}
          >
            {labelFor(r)}
          </Chip>
        ))}
        <Chip selected={searchOpen} onSelectedChange={onOpenSearch}>
          {t('journey.role_other')}
        </Chip>
      </div>

      {/* Show a calm plain-language gloss under the chips for the chosen catalog role. */}
      {selectedRole && !searchOpen ? (
        <p className="text-sm text-muted-foreground">
          {ui !== cv ? (
            <>
              <span className="font-semibold text-foreground" lang={cv}>
                {cvTitleFor(selectedRole)}
              </span>{' '}
              — {pick(selectedRole.gloss, ui, market)}
            </>
          ) : (
            pick(selectedRole.gloss, ui, market)
          )}
        </p>
      ) : null}

      {/* Synonym-aware bilingual search + honest free-text escape hatch. */}
      {searchOpen ? (
        <div className="flex flex-col gap-3 rounded-card bg-card/60 p-4 shadow-raise">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={inputId} className="font-semibold">
              {t('journey.role_search_label')}
            </label>
            <div className="relative flex items-center">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 size-5 text-muted-foreground" />
              <input
                id={inputId}
                type="text"
                value={query}
                autoComplete="off"
                enterKeyHint="done"
                placeholder={t('journey.role_search_placeholder')}
                aria-describedby={helpId}
                onChange={(e) => handleQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && onSubmit && trimmed) {
                    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                    e.preventDefault();
                    onSubmit();
                  }
                }}
                className="field min-h-14 w-full rounded-control pr-12 pl-11 text-lg placeholder:text-muted-foreground"
              />
              {query ? (
                <button
                  type="button"
                  aria-label={t('journey.role_clear_search')}
                  onClick={() => handleQuery('')}
                  className="absolute right-1 grid size-12 place-items-center rounded-control text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X aria-hidden="true" className="size-5" />
                </button>
              ) : null}
            </div>
            <p id={helpId} className="text-sm text-muted-foreground">
              {t('journey.role_search_help')}
            </p>
          </div>

          {trimmed.length >= 2 ? (
            <p aria-live="polite" className="sr-only">
              {t('journey.role_matches_count', { n: matches.length })}
            </p>
          ) : null}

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
                          <span className={cn('block text-sm', picked ? 'text-white/90' : 'text-muted-foreground')}>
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

          {trimmed.length > 0 ? (
            <div className="flex flex-col gap-1.5 pt-1">
              <button
                type="button"
                aria-pressed={usingCustom}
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
