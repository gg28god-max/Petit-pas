'use client';

import { Check } from 'lucide-react';
import { useId, useState } from 'react';
import { StepFrame } from '@/components/shell/step-frame';
import { Chip } from '@/components/ui/chip';
import { pick, pickFr } from '@/content/pick';
import { catalogRoleById } from '@/content/roles';
import { useMarketT } from '@/i18n/use-market-t';
import { CROSS_BRIDGES, kitForRole, roleSpecialties } from '@/lib/kits';
import { jobOf, roleLabel } from '@/lib/roles/match';
import { useSound } from '@/lib/sound/use-sound';
import { cn } from '@/lib/utils';
import type { Experience } from '@/store/schema';
import { expOf } from './experience';
import type { StepProps } from './types';
import { useDraft, useKeep } from './use-draft';

const MAX_TRACKS = 2;
const MAX_OUTSIDE = 2;

const toggled = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/**
 * S2.3b: Role focus (All-around generalist, 1–2 specific tracks, plus optional outside-role hats).
 * Never repeats the same tracks twice: the top list handles everything inside the role,
 * and the optional bottom section covers only genuinely outside-role cross-discipline areas.
 */
export function RoleFocusStep({ entry, state, nav, frame, ui, cv, market }: StepProps) {
  const t = useMarketT();
  const play = useSound();
  const mainId = useId();
  const outsideId = useId();
  const exp = expOf(state, entry.itemId);
  const role = catalogRoleById(exp?.roleId);
  const kit = kitForRole(exp?.roleId);
  const specialties = roleSpecialties(exp);
  const specIds = new Set(specialties.map((s) => s.id));

  const broadTitle = role ? (cv === 'fr' ? pickFr(role.fr[exp?.titleForm ?? 'f'], market) : role.en) : '';
  const initialCustom = exp?.customTitle?.[cv]?.trim() || exp?.customTitle?.[cv === 'en' ? 'fr' : 'en']?.trim() || '';
  const hasForeignCustom = Boolean(initialCustom && initialCustom !== broadTitle);

  // Selected tracks inside this role: [] = all-around generalist, [a] = specialist, [a, b] = dual-track hybrid.
  const [tracks, setTracks] = useState<string[]>(() => {
    const initial: string[] = [];
    if (exp?.focus && specIds.has(exp.focus)) initial.push(exp.focus);
    for (const id of exp?.alsoFocus ?? []) {
      if (specIds.has(id) && !initial.includes(id) && initial.length < MAX_TRACKS) initial.push(id);
    }
    return initial;
  });

  // Strictly outside-role cross-discipline hats (e.g. "kit:dev" for UX, "kit:ux" for Dev).
  const crossItems = (kit ? (CROSS_BRIDGES[kit.id] ?? []) : []).map((b) => ({
    id: b.id,
    label: t(`journey.${b.key}`),
  }));
  const crossIds = new Set(crossItems.map((c) => c.id));
  const [outside, setOutside] = useState<string[]>(() => (exp?.alsoFocus ?? []).filter((id) => crossIds.has(id)).slice(0, MAX_OUTSIDE));

  const [keepBroad, setKeepBroad] = useState<boolean>(() => Boolean(exp?.focus && initialCustom === broadTitle));
  const [form, setForm] = useState<'f' | 'm'>(exp?.titleForm ?? 'f');

  const focus = tracks[0];
  const secondaryTrack = tracks[1];
  const combinedAlso = [...(secondaryTrack ? [secondaryTrack] : []), ...outside];

  const pickedSpec = specialties.find((x) => x.id === focus);
  const specForms = pickedSpec ? { f: pickFr(pickedSpec.fr.f, market), m: pickFr(pickedSpec.fr.m, market) } : null;
  const askForm = Boolean(cv === 'fr' && pickedSpec && !hasForeignCustom && !keepBroad && specForms && specForms.f !== specForms.m);

  const specTitle = pickedSpec ? (cv === 'fr' ? specForms![form] : pickedSpec.en) : '';
  const displayTitle = hasForeignCustom ? initialCustom : pickedSpec && !keepBroad ? specTitle : broadTitle;
  const swapTitle = !hasForeignCustom && pickedSpec ? (keepBroad ? specTitle : broadTitle) : '';

  // Concrete all-around title & scope so the user knows immediately what it entails.
  const generalTitle =
    exp?.roleId === 'ux-designer'
      ? t('journey.focus_general_ux')
      : exp?.roleId === 'software-dev'
        ? t('journey.focus_general_dev')
        : exp?.roleId === 'webdev'
          ? t('journey.focus_general_webdev')
          : t('journey.focus_general', { role: broadTitle });
  const generalHint =
    exp?.roleId === 'ux-designer'
      ? t('journey.focus_general_ux_hint')
      : exp?.roleId === 'software-dev'
        ? t('journey.focus_general_dev_hint')
        : exp?.roleId === 'webdev'
          ? t('journey.focus_general_webdev_hint')
          : t('journey.focus_general_hint');
  const outsideHeading = kit?.id === 'ux' ? t('journey.focus_outside_ux') : t('journey.focus_outside_dev');

  const experienceHere = (d: typeof state) => d.experiences.find((e) => e.id === entry.itemId)!;

  const write = (e: Experience) => {
    e.focus = focus;
    e.alsoFocus = combinedAlso.length ? combinedAlso : undefined;
    e.titleForm = form;
    if (!hasForeignCustom) {
      e.customTitle = focus && keepBroad && broadTitle ? { [cv]: broadTitle } : undefined;
    }
  };

  const preview: Partial<Pick<Experience, 'roleId' | 'focus' | 'alsoFocus' | 'customTitle' | 'titleForm'>> = {
    roleId: exp?.roleId,
    focus,
    alsoFocus: combinedAlso.length ? combinedAlso : undefined,
    titleForm: form,
    customTitle: hasForeignCustom ? exp?.customTitle : focus && keepBroad && broadTitle ? { [cv]: broadTitle } : undefined,
  };
  useDraft({ role: preview });
  useKeep((d) => {
    const e = experienceHere(d);
    if (e) write(e);
  });

  const save = () =>
    nav.finish((d) => {
      const e = experienceHere(d);
      if (e) write(e);
    });

  const selectGeneral = () => {
    play('select');
    setTracks([]);
    setKeepBroad(false);
  };

  const toggleTrack = (id: string) => {
    play('select');
    setTracks((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((x) => x !== id);
        if (!next.length) setKeepBroad(false);
        return next;
      }
      if (prev.length >= MAX_TRACKS) return prev;
      return [...prev, id];
    });
  };

  const tracksFull = tracks.length >= MAX_TRACKS;
  const outsideFull = outside.length >= MAX_OUTSIDE;

  return (
    <StepFrame
      {...frame}
      question={t('questions.S2_3b')}
      hint={t('journey.focus_hint')}
      onContinue={save}
    >
      <div className="flex flex-col gap-5">
        {displayTitle ? (
          <div data-title-says className="flex flex-col gap-1">
            <p>
              <span className="block text-sm text-muted-foreground">{t('journey.role_on_cv')}</span>
              <span data-title-pick lang={cv} className="block text-xl font-semibold break-words">
                {displayTitle}
              </span>
            </p>
            {swapTitle ? (
              <button
                type="button"
                onClick={() => {
                  play('tap');
                  setKeepBroad((v) => !v);
                }}
                className="-ml-1 min-h-12 self-start rounded-control px-1 text-left text-sm font-semibold underline underline-offset-4 hover:bg-accent"
              >
                {t('journey.role_swap', { text: swapTitle })}
              </button>
            ) : null}
          </div>
        ) : null}

        {askForm && specForms ? (
          <div role="group" aria-label={t('journey.title_form')} className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{t('journey.title_form')}</span>
            {(['f', 'm'] as const).map((k) => (
              <Chip key={k} lang="fr" selected={form === k} onSelectedChange={() => setForm(k)}>
                {specForms[k]}
              </Chip>
            ))}
          </div>
        ) : null}

        <ul role="group" aria-labelledby={mainId} className="flex flex-col gap-2">
          <li id={mainId} className="sr-only">
            {t('questions.S2_3b')}
          </li>
          <li>
            <button
              type="button"
              aria-pressed={tracks.length === 0}
              onClick={selectGeneral}
              className={cn(
                'edge flex min-h-14 w-full items-center gap-3 rounded-control bg-card px-4 py-3 text-left hover:bg-accent',
                tracks.length === 0 && 'bg-primary text-primary-foreground hover:bg-blurple-dark',
              )}
            >
              <span className="flex-1">
                <span className="block text-base font-semibold">{generalTitle}</span>
                <span className={cn('block text-sm', tracks.length === 0 ? 'text-primary-foreground' : 'text-muted-foreground')}>
                  {generalHint}
                </span>
              </span>
              {tracks.length === 0 ? <Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={3} /> : null}
            </button>
          </li>
          {specialties.map((s) => {
            const idx = tracks.indexOf(s.id);
            const on = idx !== -1;
            const disabled = tracksFull && !on;
            const title = roleLabel(jobOf(s), cv, market);
            const gloss = pick(s.gloss, ui, market);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  disabled={disabled}
                  onClick={() => toggleTrack(s.id)}
                  className={cn(
                    'edge flex min-h-14 w-full items-center gap-3 rounded-control bg-card px-4 py-3 text-left hover:bg-accent',
                    on && 'bg-primary text-primary-foreground hover:bg-blurple-dark',
                    disabled && 'cursor-not-allowed opacity-55 hover:bg-card',
                  )}
                >
                  <span className="flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold" lang={cv}>
                        {title}
                      </span>
                      {on && tracks.length === 2 ? (
                        <span className="inline-flex items-center rounded-pill bg-blurple-dark/55 px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                          {idx === 0 ? t('journey.focus_main') : t('journey.focus_second')}
                        </span>
                      ) : null}
                    </span>
                    <span className={cn('block text-sm', on ? 'text-primary-foreground' : 'text-muted-foreground')}>{gloss}</span>
                  </span>
                  {on ? <Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={3} /> : null}
                </button>
              </li>
            );
          })}
        </ul>

        {crossItems.length ? (
          <section role="group" aria-labelledby={outsideId} className="flex flex-col gap-2.5 rounded-control bg-card/55 px-4 py-4 shadow-raise">
            <div>
              <h2 id={outsideId} className="font-heading text-base font-bold">
                {outsideHeading}
              </h2>
              <p className="text-sm text-muted-foreground">{t('journey.focus_outside_hint')}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {crossItems.map((item) => {
                const on = outside.includes(item.id);
                return (
                  <Chip
                    key={item.id}
                    selected={on}
                    disabled={outsideFull && !on}
                    className="text-left text-sm"
                    onSelectedChange={() => {
                      play('tap');
                      setOutside((prev) => toggled(prev, item.id).slice(0, MAX_OUTSIDE));
                    }}
                  >
                    {item.label}
                  </Chip>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>
    </StepFrame>
  );
}
