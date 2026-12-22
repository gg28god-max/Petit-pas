import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { AppHeader, SkipLink } from './app-header';
import { LanguageSwitch } from './language-switch';
import { Notices } from './notices';
import { SettingsSheet } from './settings-sheet';
import { PlaceLinks } from './side-nav';
import { SoundButton } from './sound-toggle';

/**
 * The frame around every working screen (SDD section 5). From 1024 px: the menu on the left, so the top of the
 * page belongs to the content. Below that: the top bar, with the same places inside the menu.
 * `--bar` is the height the top bar takes, so pages can fill exactly what's left.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const t = useTranslations('app');
  return (
    <div className="[--bar:66px] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:[--bar:0px]">
      <SkipLink />
      <div className="hidden lg:block">
        <div className="sticky top-0 flex h-dvh flex-col gap-8 overflow-y-auto bg-popover/45 px-4 py-6">
          <Link href="/" className="display px-3 text-2xl whitespace-nowrap">
            Petit Pas
          </Link>
          <nav aria-label={t('menu')}>
            <PlaceLinks />
          </nav>
          <div className="mt-auto flex flex-col gap-2">
            <div className="flex gap-2">
              <LanguageSwitch className="flex-1" />
              <SoundButton />
            </div>
            <SettingsSheet label={t('settings')} />
          </div>
        </div>
      </div>
      <div className="min-w-0">
        <div className="contents lg:hidden">
          <AppHeader bare />
        </div>
        <Notices />
        {children}
      </div>
    </div>
  );
}
