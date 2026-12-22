'use client';

import { useLocale } from 'next-intl';
import { useMarketT } from '@/i18n/use-market-t';
import type { Lang } from '@/content/types';
import { toCvView, type CvView } from '@/lib/cv/view';
import { cn } from '@/lib/utils';
import type { CvState } from '@/store/schema';

const LANG_NAME: Record<Lang, Record<Lang, string>> = {
  en: { en: 'English', fr: 'French' },
  fr: { en: 'anglais', fr: 'français' },
};

/** Soft grey bars where content will go (R-07). They never reach the PDF or the plain text. */
function Example({ lines = 2 }: { lines?: number }) {
  return (
    <span aria-hidden="true" className="flex flex-col gap-1.5 py-1">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className={cn('h-2.5 rounded bg-line/25', i === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </span>
  );
}

/**
 * The live CV (SDD 11). Same model as the PDF and plain text (R-60). When the CV language differs from
 * the app language, each line shows its meaning underneath (R-31), with the right lang attributes.
 */
export function CvPreview({ state, compact = false, view: given }: { state: CvState; compact?: boolean; view?: CvView }) {
  const t = useMarketT();
  const ui = useLocale() as Lang;
  const { cvLocale: cv, market } = state.settings;
  const view = given ?? toCvView(state, cv, market);
  const meaning = ui !== cv ? toCvView(state, ui, market) : null;
  const findMeaning = (key: string) => {
    if (!meaning) return undefined;
    for (const s of meaning.sections) {
      for (const l of s.lines) if (l.key === key) return l.text;
      for (const e of s.entries) for (const b of e.bullets) if (b.key === key) return b.text;
    }
    return undefined;
  };
  const meaningOf = (k: string, text: string) => {
    const m = findMeaning(k);
    return m && m !== text ? (
      <span lang={ui} className="block text-[0.92em] text-muted-foreground italic">
        {m}
      </span>
    ) : null;
  };

  return (
    <article
      lang={view.langTag}
      aria-label={t('common.your_cv')}
      className={cn('on-light flex flex-col gap-1 rounded-card bg-card shadow-float', compact ? 'p-4 text-[13px] leading-snug' : 'p-6 text-sm leading-relaxed sm:p-8')}
    >
      {view.name ? <h2 className={cn('font-semibold', compact ? 'text-lg' : 'text-2xl')}>{view.name}</h2> : <p className="text-lg font-semibold text-muted-foreground">{t('journey.example_name_line')}</p>}
      {view.contactLine ? <p className="text-muted-foreground">{view.contactLine}</p> : <p className="text-muted-foreground">{t('journey.example_contact')}</p>}

      {view.sections.length === 0 ? (
        <div className="mt-3 flex flex-col gap-2">
          <p className="text-muted-foreground">{t('journey.example_line')}</p>
          <Example lines={3} />
          <Example lines={2} />
        </div>
      ) : null}

      {view.sections.map((section) => (
        <section key={section.id} className="mt-3">
          <h3 className="border-b border-line pb-0.5 font-semibold">{section.heading}</h3>
          {section.lines.map((line) => (
            <p key={line.key} className="mt-1">
              {line.text}
              {meaningOf(line.key, line.text)}
            </p>
          ))}
          {section.entries.map((entry) => (
            <div key={entry.key} className="mt-2">
              {entry.title ? (
                <p className="font-semibold">
                  <span className={cn(entry.otherLang && 'underline decoration-sunny decoration-wavy underline-offset-4')}>{entry.title}</span>
                  {entry.otherLang ? (
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      {t('notices.typed_other_lang', { lang: LANG_NAME[ui][cv === 'en' ? 'fr' : 'en'], cvLang: LANG_NAME[ui][cv] })}
                    </span>
                  ) : null}
                </p>
              ) : null}
              {entry.subtitle ? <p className="text-muted-foreground">{entry.subtitle}</p> : null}
              {entry.bullets.length ? (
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
        </section>
      ))}
    </article>
  );
}
