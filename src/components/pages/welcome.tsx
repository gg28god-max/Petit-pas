'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Flag, languageFlag } from '@/components/icons/flag';
import { useCvState } from '@/components/journey/use-journey';
import { Chip } from '@/components/ui/chip';
import { LOCALE_NAMES } from '@/content/locale-names';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { useMarketT } from '@/i18n/use-market-t';
import { recap, stageDone } from '@/lib/journey/engine';
import { useStore } from '@/store/store';
import { HeroArt } from './hero-art';

const mainClass =
  'edge inline-flex min-h-14 w-full items-center justify-center rounded-control bg-primary px-8 text-lg font-bold text-primary-foreground hover:bg-blurple-dark';
const secondClass = 'edge inline-flex min-h-14 w-full items-center justify-center rounded-control bg-card px-8 text-lg font-bold hover:bg-accent';

/**
 * The start screen (S0.1): one picture, one sentence, one main button, and the two languages at the foot.
 * On later visits the sentence says welcome back, with where they were and what's next (R-12).
 * Folio's hello and the roadmap have their own screens, so nothing competes here.
 */
export function Welcome() {
  const t = useMarketT();
  const tj = useTranslations('journey');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const state = useCvState();
  const setSetting = useStore((s) => s.setSetting);
  const returning = state.progress.completed.length > 0;
  const folds = [1, 2, 3, 4, 5, 6].filter((s) => stageDone(state, s as 1)).length;
  const flying = stageDone(state, 7);
  const r = recap(state);
  const next = tj(`stage_${r.next}`);

  return (
    <main id="main" className="flex min-h-[calc(100dvh-66px)] flex-col">
      <div className="mx-auto grid w-full max-w-5xl flex-1 content-center items-center gap-8 px-6 py-8 lg:grid-cols-2 lg:gap-16">
        <HeroArt folds={folds} bird={flying} />
        <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-8 text-center">
          <div className="flex flex-col gap-3">
            <h1 className="text-[1.75rem] leading-tight text-balance sm:text-4xl">{returning ? t('journey.back_title') : t('app.tagline')}</h1>
            {/* Once the CV is done there is no "next". */}
            {returning && !flying ? (
              <p className="text-balance text-muted-foreground">
                {r.lastDone !== null && r.lastDone !== r.next
                  ? t('folio.return_recap', { lastDone: tj(`stage_${r.lastDone}`), next })
                  : t('journey.next_only', { next })}
              </p>
            ) : null}
          </div>
          <div className="flex w-full flex-col gap-3">
            {returning ? (
              <>
                <Link href="/play" className={mainClass}>
                  {t('app.resume')}
                </Link>
                <Link href="/path" className={secondClass}>
                  {t('app.your_path')}
                </Link>
              </>
            ) : (
              <Link href="/hello" className={mainClass}>
                {t('app.start')}
              </Link>
            )}
          </div>
        </div>
      </div>
      <div role="group" aria-label={t('common.app_language')} className="flex justify-center gap-3 px-6 pt-4 pb-8">
        {routing.locales.map((code) => (
          <Chip
            key={code}
            lang={code}
            // Quieter than usual, so the main button stays the only Blurple thing on the screen.
            className="bg-transparent shadow-none data-[selected=true]:bg-accent data-[selected=true]:text-foreground data-[selected=true]:shadow-none"
            selected={locale === code}
            onSelectedChange={() => {
              if (code === locale) return;
              setSetting('uiLocale', code);
              // Before the CV is started, its language follows the app language (R-32).
              if (!returning) setSetting('cvLocale', code);
              router.replace(pathname, { locale: code });
            }}
          >
            <span className="flex items-center gap-2.5">
              <Flag name={languageFlag(code, state.settings.market)} />
              {LOCALE_NAMES[code]}
            </span>
          </Chip>
        ))}
      </div>
    </main>
  );
}
