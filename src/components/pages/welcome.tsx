'use client';

import { useLocale, useTranslations } from 'next-intl';
import { FolioSays } from '@/components/folio/folio-says';
import { SoundSwitch } from '@/components/shell/sound-toggle';
import { Chip } from '@/components/ui/chip';
import { LOCALE_NAMES } from '@/content/locale-names';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { useMarketT } from '@/i18n/use-market-t';
import { recap, stageDone } from '@/lib/journey/engine';
import { useCvState } from '@/components/journey/use-journey';
import { useStore } from '@/store/store';

const startClass =
  'edge inline-flex min-h-14 items-center justify-center rounded-control bg-primary px-8 text-lg font-bold text-primary-foreground hover:bg-blurple-dark';

/** S0.1 on a first visit; "Welcome back" with the return line on later visits (R-12). */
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

  if (returning) {
    const r = recap(state);
    return (
      <main id="main" className="mx-auto flex min-h-[calc(100dvh-66px)] max-w-xl flex-col justify-center gap-6 p-6">
        <h1 className="display text-center text-6xl sm:text-7xl">Petit Pas</h1>
        <FolioSays mood="hello" size={128} folds={folds} bird={flying}>
          <span className="block">{t('folio.welcome_back')}</span>
          {/* The return line names where they were and what's next; once the CV is done there is no "next". */}
          {r.lastDone !== null && !flying ? (
            <span className="mt-1 block font-normal">{t('folio.return_recap', { lastDone: tj(`stage_${r.lastDone}`), next: tj(`stage_${r.next}`) })}</span>
          ) : null}
        </FolioSays>
        <Link href="/play" className={startClass}>
          {t('app.resume')}
        </Link>
        <Link href="/cv" className="text-center font-bold underline underline-offset-4 hover:no-underline">
          {t('journey.full_cv')}
        </Link>
        <p className="text-center text-sm text-muted-foreground">{t('common.privacy_line')}</p>
      </main>
    );
  }

  return (
    <main id="main" className="mx-auto flex min-h-[calc(100dvh-66px)] max-w-xl flex-col justify-center gap-8 p-6">
      {/* Discord-style hero: the brand name in heavy capitals. The name is the same in both languages. */}
      <h1 className="display text-center text-6xl sm:text-7xl">Petit Pas</h1>
      <FolioSays mood="hello" size={128}>
        {t('folio.first_hello')}
      </FolioSays>
      <div role="group" aria-label={t('common.app_language')} className="flex justify-center gap-2">
        {routing.locales.map((code) => (
          <Chip
            key={code}
            lang={code}
            selected={locale === code}
            onSelectedChange={() => {
              if (code === locale) return;
              setSetting('uiLocale', code);
              setSetting('cvLocale', code);
              router.replace(pathname, { locale: code });
            }}
          >
            {LOCALE_NAMES[code]}
          </Chip>
        ))}
      </div>
      <Link href="/play" className={startClass}>
        {t('app.start')}
      </Link>
      <SoundSwitch />
      <p className="text-center text-sm text-muted-foreground">{t('common.privacy_line')}</p>
    </main>
  );
}
