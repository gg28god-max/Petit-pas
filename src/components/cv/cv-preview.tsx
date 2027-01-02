'use client';

import { Pencil } from 'lucide-react';
import { useLocale } from 'next-intl';
import type { ReactNode } from 'react';
import { useMarketT } from '@/i18n/use-market-t';
import type { Lang } from '@/content/types';
import { anchorOf } from '@/lib/cv/parts';
import { toCvView, type CvSection, type CvView } from '@/lib/cv/view';
import { cn } from '@/lib/utils';
import type { CvState } from '@/store/schema';

const LANG_NAME: Record<Lang, Record<Lang, string>> = {
  en: { en: 'English', fr: 'French' },
  fr: { en: 'anglais', fr: 'français' },
};

/** Soft grey bars where content will go (R-07). They never reach the PDF or the plain text. */
export function Example({ lines = 2 }: { lines?: number }) {
  return (
    <span aria-hidden="true" className="flex flex-col gap-1.5 py-1">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className={cn('h-2.5 rounded bg-line/25', i === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </span>
  );
}

type MeaningOf = (key: string, text: string) => ReactNode;

/** When the CV language differs from the app language: a line's meaning, to show underneath (R-31). */
export function useMeaningOf(state: CvState): MeaningOf {
  const ui = useLocale() as Lang;
  const { cvLocale: cv, market } = state.settings;
  const meanings = new Map<string, string>();
  if (ui !== cv) {
    const linesOf = (lang: Lang) => toCvView(state, lang, market).sections.flatMap((s) => [...s.lines, ...s.entries.flatMap((e) => e.bullets)]);
    for (const l of linesOf(ui)) meanings.set(l.key, l.text);
    // A line in their own words (`built`, R-126) has no translation, unless they wrote that one too.
    const mine = new Set(
      linesOf(ui)
        .filter((l) => l.built !== undefined)
        .map((l) => l.key),
    );
    for (const l of linesOf(cv)) if (l.built !== undefined && !mine.has(l.key)) meanings.delete(l.key);
  }
  return function meaningOf(key, text) {
    const m = meanings.get(key);
    return m && m !== text ? (
      <span lang={ui} className="block text-[0.92em] text-muted-foreground italic">
        {m}
      </span>
    ) : null;
  };
}

/** The pencil of a section on the page (R-128). It opens that section in the list under the CV. */
function ChangeButton({ name, onPress }: { name: string; onPress: () => void }) {
  const t = useMarketT();
  const ui = useLocale() as Lang;
  return (
    <button
      type="button"
      lang={ui}
      aria-label={t('journey.change_part', { name })}
      title={t('journey.change_part', { name })}
      onClick={onPress}
      className="-my-3 -mr-3 ml-auto grid size-12 shrink-0 cursor-pointer place-items-center rounded-control text-blurple hover:bg-line/12"
    >
      <Pencil aria-hidden="true" className="size-4" />
    </button>
  );
}

/** What a section holds, without its heading. `brief`: titles and two lines at most, for the CV map. */
export function SectionBody({
  section,
  view,
  meaningOf,
  brief = false,
  changeEntry,
}: {
  section: CvSection;
  view: CvView;
  meaningOf: MeaningOf;
  brief?: boolean;
  changeEntry?: (key: string) => void;
}) {
  const t = useMarketT();
  const ui = useLocale() as Lang;
  const cv = view.lang;
  return (
    <div lang={view.langTag}>
      {section.lines.map((line) => (
        <p key={line.key} className={cn('mt-1', brief && 'line-clamp-2')}>
          {line.text}
          {brief ? null : meaningOf(line.key, line.text)}
        </p>
      ))}
      {section.entries.map((entry) => (
        <div key={entry.key} className={cn(brief ? 'mt-1' : 'mt-2', changeEntry && 'relative')}>
          {changeEntry ? (
            <span className="absolute top-0 right-0">
              <ChangeButton name={entry.title || section.heading} onPress={() => changeEntry(entry.key)} />
            </span>
          ) : null}
          {entry.title ? (
            <p className={cn('font-semibold', changeEntry && 'pr-10')}>
              <span className={cn(entry.otherLang && 'underline decoration-sunny decoration-wavy underline-offset-4')}>{entry.title}</span>
              {entry.otherLang && !brief ? (
                <span lang={ui} className="ml-2 text-xs font-normal text-muted-foreground">
                  {t('notices.typed_other_lang', { lang: LANG_NAME[ui][cv === 'en' ? 'fr' : 'en'], cvLang: LANG_NAME[ui][cv] })}
                </span>
              ) : null}
            </p>
          ) : null}
          {entry.subtitle ? <p className={cn('text-muted-foreground', changeEntry && 'pr-10')}>{entry.subtitle}</p> : null}
          {brief ? null : entry.bullets.length ? (
            <ul className="mt-0.5 flex list-disc flex-col gap-0.5 pl-4">
              {entry.bullets.map((b) => (
                <li key={b.key}>
                  {b.text}
                  {meaningOf(b.key, b.text)}
                </li>
              ))}
            </ul>
          ) : section.id === 'education' ? null : (
            // An experience with no lines yet shows where they will go. Education never has lines.
            <Example lines={2} />
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * The finished-looking CV (SDD 11). Same model as the PDF and plain text (R-60). When the CV language differs
 * from the app language, each line shows its meaning underneath (R-31), with the right lang attributes.
 * Beside a question, the CV map (cv-map.tsx) shows the same sections with the current one lit.
 */
export function CvPreview({ state, view: given, onChange }: { state: CvState; view?: CvView; onChange?: (anchor: string) => void }) {
  const t = useMarketT();
  const { cvLocale: cv, market } = state.settings;
  const view = given ?? toCvView(state, cv, market);
  const meaningOf = useMeaningOf(state);
  // An experience or a school has its own pencil; the other sections have one beside their heading.
  const changeEntry = (key: string) => {
    const job = state.experiences.findIndex((e) => e.id === key);
    onChange?.(job === -1 ? anchorOf.school(state.education.findIndex((e) => e.id === key)) : anchorOf.job(job));
  };

  return (
    <article lang={view.langTag} aria-label={t('common.your_cv')} className="on-light flex flex-col gap-1 rounded-card bg-card p-6 text-sm leading-relaxed shadow-float sm:p-8">
      <div className="flex items-center">
        {view.name ? <h2 className="text-2xl font-semibold">{view.name}</h2> : <p className="text-lg font-semibold text-muted-foreground">{t('journey.example_name_line')}</p>}
        {onChange ? <ChangeButton name={t('journey.part_contact')} onPress={() => onChange(anchorOf.part('contact'))} /> : null}
      </div>
      {view.contactLine ? <p className="text-muted-foreground">{view.contactLine}</p> : <p className="text-muted-foreground">{t('journey.example_contact')}</p>}
      {view.links.length ? <p className="break-words text-muted-foreground">{view.links.map((l) => l.text).join(' | ')}</p> : null}

      {view.sections.length === 0 ? (
        <div className="mt-3 flex flex-col gap-2">
          <p className="text-muted-foreground">{t('journey.example_line')}</p>
          <Example lines={3} />
          <Example lines={2} />
        </div>
      ) : null}

      {view.sections.map((section) => (
        <section key={section.id} className="mt-3">
          <div className="flex items-center border-b border-line pb-0.5">
            <h3 className="font-semibold">{section.heading}</h3>
            {onChange && !section.entries.length ? <ChangeButton name={section.heading} onPress={() => onChange(anchorOf.part(section.id))} /> : null}
          </div>
          <SectionBody section={section} view={view} meaningOf={meaningOf} changeEntry={onChange ? changeEntry : undefined} />
        </section>
      ))}
    </article>
  );
}
