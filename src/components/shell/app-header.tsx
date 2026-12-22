import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { LanguageSwitch } from './language-switch';
import { Notices } from './notices';
import { SettingsSheet } from './settings-sheet';
import { SoundButton } from './sound-toggle';

/** Top bar: name, language switch, sound (R-50) and the menu. The brand name is the same in both languages. */
export function AppHeader() {
  const t = useTranslations('app');
  return (
    <>
      {/* Skip link (SDD section 5): the first thing keyboard users reach. */}
      <a
        href="#main"
        className="sr-only z-50 on-light rounded-control bg-sunny px-4 py-3 font-bold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t('skip_to_step')}
      </a>
      <header className="sticky top-0 z-40 bg-background/80 shadow-[0_12px_24px_-14px_rgb(0_0_0/0.9)] backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2 sm:px-4">
          <Link href="/" className="display text-lg whitespace-nowrap max-[22rem]:text-[0.95rem] sm:text-2xl">
            Petit Pas
          </Link>
          <div className="flex items-center gap-2 max-[22rem]:gap-1.5">
            <LanguageSwitch />
            <SoundButton />
            <SettingsSheet />
          </div>
        </div>
      </header>
      <Notices />
    </>
  );
}
