'use client';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useStore } from '@/store/store';
import { AppHeader, SkipLink } from './app-header';
import { BrandMark } from './brand-mark';
import { LanguageSwitch } from './language-switch';
import { Notices } from './notices';
import { SettingsSheet } from './settings-sheet';
import { PlaceLinks } from './side-nav';
import { SoundButton } from './sound-toggle';

/**
 * The frame around every working screen (SDD section 5). From 1024 px: the menu on the left, so the top of the
 * page belongs to the content. Below that: the top bar, with the same places inside the menu.
 * The left menu can be folded down to its icons, and stays that way (R-81).
 * `--bar` is the height the top bar takes, so pages can fill exactly what's left.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const t = useTranslations('app');
  const folded = useStore((state) => state.settings.menuFolded);
  const hydrated = useStore((state) => state.hydrated);
  const setSetting = useStore((state) => state.setSetting);
  const foldLabel = t(folded ? 'menu_unfold' : 'menu_fold');
  return (
    <div className={cn('[--bar:66px] lg:grid lg:[--bar:0px]', folded ? 'lg:grid-cols-[5.5rem_minmax(0,1fr)]' : 'lg:grid-cols-[15rem_minmax(0,1fr)]')}>
      <SkipLink />
      <div className="hidden lg:block">
        <div className="sticky top-0 flex h-dvh flex-col gap-8 overflow-y-auto [scrollbar-width:none] bg-popover/45 px-4 py-6">
          <div className={cn('flex items-center', folded ? 'justify-center' : 'justify-between')}>
            {/* Folded, the button takes the logo's place: one clear thing at the top. */}
            {folded ? null : <BrandMark />}
            <Button
              variant="ghost"
              size="icon"
              aria-label={foldLabel}
              title={foldLabel}
              disabled={!hydrated}
              onClick={() => setSetting('menuFolded', !folded)}
              className={cn('shrink-0 text-muted-foreground hover:text-foreground', !folded && '-mr-2')}
            >
              {folded ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
            </Button>
          </div>
          <nav aria-label={t('menu')}>
            <PlaceLinks iconsOnly={folded} />
          </nav>
          <div className={cn('mt-auto flex flex-col gap-2', folded && 'items-center')}>
            <div className={cn('flex gap-2', folded && 'flex-col')}>
              <LanguageSwitch flagOnly={folded} className={folded ? 'size-12 px-0 sm:px-0' : 'flex-1'} />
              <SoundButton />
            </div>
            <SettingsSheet label={t('settings')} iconOnly={folded} />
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
