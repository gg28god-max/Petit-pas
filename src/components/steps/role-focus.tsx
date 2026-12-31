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

const MAX_ALSO = 2;

const toggled = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/**
 * S2.3b: Role focus (Generalist, Specialist, or T-shaped).
 * Shown only after S2.3 when the chosen role has specialties (e.g. Software developer, UX / UI designer, Web developer).
 */
export function RoleFocusStep({ entry, state, nav, frame, ui, cv, market }: StepProps) {
  const t = useMarketT();
  const play = useSound();
  const mainId = useId();
  const alsoId = useId();
  const exp = expOf(state, entry.itemId);
  const role = catalogRoleById(exp?.roleId);
  const kit = kitForRole(exp?.roleId);
  const specialties = roleSpecialties(exp);

  const broadTitle = role ? (cv === 'fr' ? pickFr(role.fr[exp?.titleForm ?? 'f'], market) : role.en) : '';
  const initialCustom = exp?.customTitle?.[cv]?.trim() || exp?.customTitle?.[cv === 'en' ? 'fr' : 'en']?.trim() || '';
  const hasForeignCustom = Boolean(initialCustom && initialCustom !== broadTitle);

  const [focus, setFocus] = useState<string | undefined>(exp?.focus);
  const [alsoFocus, setAlsoFocus] = useState<string[]>(exp?.alsoFocus ?? []);
  const [keepBroad, setKeepBroad] = useState<boolean>(() => Boolean(exp?.focus && initialCustom === broadTitle));
  const [form, setForm] = useState<'f' | 'm'>(exp?.titleForm ?? 'f');

  const pickedSpec = specialties.find((x) => x.id === focus);
  const specForms = pickedSpec ? { f: pickFr(pickedSpec.fr.f, market), m: pickFr(pickedSpec.fr.m, market) } : null;
  const askForm = Boolean(cv === 'fr' && pickedSpec && !hasForeignCustom && !keepBroad && specForms && specForms.f !== specForms.m);

  const specTitle = pickedSpec ? (cv === 'fr' ? specForms![form] : pickedSpec.en) : '';
  const displayTitle = hasForeignCustom ? initialCustom : pickedSpec && !keepBroad ? specTitle : broadTitle;
  const swapTitle = !hasForeignCustom && pickedSpec ? (keepBroad ? specTitle : broadTitle) : '';

  const experienceHere = (d: typeof state) => d.experiences.find((e) => e.id === entry.itemId)!;

  const write = (e: Experience) => {
    e.focus = focus;
    e.alsoFocus = alsoFocus.filter((id) => id !== focus).slice(0, MAX_ALSO);
    e.titleForm = form;
    if (!hasForeignCustom) {
      e.customTitle = focus && keepBroad && broadTitle ? { [cv]: broadTitle } : undefined;
    }
  };

  const preview: Partial<Pick<Experience, 'roleId' | 'focus' | 'alsoFocus' | 'customTitle' | 'titleForm'>> = {
    roleId: exp?.roleId,
    focus,
    alsoFocus: alsoFocus.filter((id) => id !== focus).slice(0, MAX_ALSO),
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

  // Secondary T-shape chips: other specialties in the same kit + cross-role bridges.
  const sameKitAlso = (kit?.specialties ?? [])
    .filter((x) => x.id !== focus)
    .map((x) => ({ id: x.id, label: roleLabel(jobOf(x), ui, market) }));
  const crossAlso = (kit ? (CROSS_BRIDGES[kit.id] ?? []) : []).map((b) => ({
    id: b.id,
    label: t(`journey.${b.key}`),
  }));
  const alsoItems = [...sameKitAlso, ...crossAlso];
  const alsoFull = alsoFocus.length >= MAX_ALSO;

  const selectMain = (next: string | undefined) => {
    play('select');
    setFocus(next);
    if (next) setAlsoFocus((prev) => prev.filter((id) => id !== next));
    if (!next) setKeepBroad(false);
  };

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
              aria-pressed={focus === undefined}
              onClick={() => selectMain(undefined)}
              className={cn(
                'edge flex min-h-14 w-full items-center gap-3 rounded-control bg-card px-4 py-3 text-left hover:bg-accent',
                focus === undefined && 'bg-primary text-primary-foreground hover:bg-blurple-dark',
              )}
            >
              <span className="flex-1">
                <span className="block text-base font-semibold">{t('journey.focus_general')}</span>
                <span className={cn('block text-sm', focus === undefined ? 'text-primary-foreground' : 'text-muted-foreground')}>
                  {t('journey.focus_general_hint')}
                </span>
              </span>
              {focus === undefined ? <Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={3} /> : null}
            </button>
          </li>
          {specialties.map((s) => {
            const on = focus === s.id;
            const title = roleLabel(jobOf(s), cv, market);
            const gloss = pick(s.gloss, ui, market);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => selectMain(s.id)}
                  className={cn(
                    'edge flex min-h-14 w-full items-center gap-3 rounded-control bg-card px-4 py-3 text-left hover:bg-accent',
                    on && 'bg-primary text-primary-foreground hover:bg-blurple-dark',
                  )}
                >
                  <span className="flex-1">
                    <span className="block text-base font-semibold" lang={cv}>
                      {title}
                    </span>
                    <span className={cn('block text-sm', on ? 'text-primary-foreground' : 'text-muted-foreground')}>{gloss}</span>
                  </span>
                  {on ? <Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={3} /> : null}
                </button>
              </li>
            );
          })}
        </ul>

        {alsoItems.length ? (
          <section role="group" aria-labelledby={alsoId} className="flex flex-col gap-2.5 rounded-control bg-card/55 px-4 py-4 shadow-raise">
            <div>
              <h2 id={alsoId} className="font-heading text-base font-bold">
                {t('journey.focus_also')}
              </h2>
              <p className="text-sm text-muted-foreground">{t('journey.focus_also_hint')}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {alsoItems.map((item) => {
                const on = alsoFocus.includes(item.id);
                return (
                  <Chip
                    key={item.id}
                    selected={on}
                    disabled={alsoFull && !on}
                    className="text-left text-sm"
                    onSelectedChange={() => {
                      play('tap');
                      setAlsoFocus((prev) => toggled(prev, item.id).slice(0, MAX_ALSO));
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
