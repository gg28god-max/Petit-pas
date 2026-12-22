import { Folio } from '@/components/folio/folio';
import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';

/** Folio says hello, alone on the screen, with one button (S0.1). The first question comes next. */
export function Hello() {
  const t = useTranslations();
  return (
    <main id="main" className="flex min-h-[calc(100dvh-66px)] flex-col">
      <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-10">
        <h1 className="relative max-w-sm rounded-panel bg-card px-7 py-5 text-center font-sans text-xl leading-snug font-semibold tracking-normal text-balance shadow-lift before:absolute before:-bottom-2 before:left-1/2 before:size-5 before:-translate-x-1/2 before:rotate-45 before:bg-card">
          {t('folio.first_hello')}
        </h1>
        <Folio mood="hello" size={128} className="size-44 sm:size-52" />
      </div>
      <div className="bg-popover/60">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-4 px-6 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-between">
          <p className="text-center text-sm text-muted-foreground sm:text-left">{t('common.privacy_line')}</p>
          <Link
            href="/play"
            className="edge inline-flex min-h-14 w-full items-center justify-center rounded-control bg-primary px-10 text-lg font-bold text-primary-foreground hover:bg-blurple-dark sm:w-auto"
          >
            {t('common.continue')}
          </Link>
        </div>
      </div>
    </main>
  );
}
