import { useTranslations } from 'next-intl';
import { FolioSays } from '@/components/folio/folio-says';
import { AppHeader } from '@/components/shell/app-header';
import { SoundSwitch } from '@/components/shell/sound-toggle';
import { Link } from '@/i18n/navigation';

// Welcome (first visit). CP4 adds "Welcome back" with the return recap (R-12).
export default function WelcomePage() {
  const t = useTranslations();
  return (
    <>
      <AppHeader />
      <main className="mx-auto flex min-h-[calc(100dvh-66px)] max-w-xl flex-col justify-center gap-8 p-6">
        <FolioSays mood="hello" size={128}>
          {t('folio.first_hello')}
        </FolioSays>
        <Link
          href="/play"
          className="edge inline-flex min-h-14 items-center justify-center rounded-control bg-primary px-8 text-lg font-bold text-primary-foreground hover:bg-[#5f2fd8]"
        >
          {t('app.start')}
        </Link>
        <SoundSwitch />
        <p className="text-center text-sm text-muted-foreground">{t('common.privacy_line')}</p>
      </main>
    </>
  );
}
