'use client';

import { Menu, Settings } from 'lucide-react';
import { useLocale } from 'next-intl';
import { type ReactNode, useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { EraseButton, OpenCopyButton, SaveCopyButton } from '@/components/cv/file-actions';
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { LOCALE_NAMES } from '@/content/locale-names';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { useMarketT } from '@/i18n/use-market-t';
import { sound } from '@/lib/sound/engine';
import { useStore } from '@/store/store';
import { PlaceLinks } from './side-nav';

function SettingRow({ label, children, hint }: { label: ReactNode; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 last:border-b-0">
      <div className="flex flex-col">
        {label}
        {hint ? <span className="text-sm text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
    </div>
  );
}

/** The menu (SDD section 5): languages, sound, calm mode, motion, copies, about, erase. Every change is saved at once. */
export function SettingsSheet({
  label,
  iconOnly = false,
}: {
  /** The left menu's version: a wide button with this name, without the page links. */
  label?: string;
  /** The folded left menu: the icon alone. The name stays for screen readers. */
  iconOnly?: boolean;
} = {}) {
  const t = useMarketT();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const settings = useStore((state) => state.settings);
  const setSetting = useStore((state) => state.setSetting);
  const ids = { sound: useId(), volume: useId(), calm: useId(), motion: useId(), lang: useId(), cv: useId() };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" title={iconOnly ? label : undefined} className={iconOnly ? 'size-12 px-0' : label ? 'w-full' : 'min-w-12 px-3 sm:px-5'}>
          {label ? <Settings aria-hidden="true" /> : <Menu aria-hidden="true" />}
          {/* Icon only on narrow screens; the word stays for screen readers. */}
          <span className={iconOnly ? 'sr-only' : label ? undefined : 'sr-only sm:not-sr-only'}>{label ?? t('app.menu')}</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" closeLabel={t('app.close')} className="w-[min(24rem,100vw)] overflow-y-auto border-l-2 p-0">
        <SheetHeader className=" p-5">
          <SheetTitle className="font-heading text-2xl font-semibold">{label ?? t('app.menu')}</SheetTitle>
        </SheetHeader>
        {label ? null : (
          <nav aria-label={t('app.menu')} className="px-3 pb-2">
            <PlaceLinks onGo={() => setOpen(false)} />
          </nav>
        )}
        <div className="flex flex-col px-5">
          <SettingRow label={<span id={ids.lang} className="font-semibold">{t('common.app_language')}</span>}>
            <div role="group" aria-labelledby={ids.lang} className="flex flex-wrap gap-2">
              {routing.locales.map((code) => (
                <Chip
                  key={code}
                  lang={code}
                  selected={locale === code}
                  onSelectedChange={() => {
                    if (code === locale) return;
                    setSetting('uiLocale', code);
                    router.replace(pathname, { locale: code });
                  }}
                >
                  {LOCALE_NAMES[code]}
                </Chip>
              ))}
            </div>
          </SettingRow>

          <SettingRow
            label={
              <label htmlFor={ids.sound} className="font-semibold">
                {t('app.sound')}
              </label>
            }
            hint={settings.sound ? t('common.sound_on') : t('common.sound_off')}
          >
            <Switch
              id={ids.sound}
              checked={settings.sound}
              onCheckedChange={(on) => {
                setSetting('sound', on);
                // This click is what lets the browser start audio. Play a soft cue so people hear it work.
                if (on) {
                  sound.configure({ ...settings, sound: true });
                  sound.play('select');
                }
              }}
            />
          </SettingRow>

          <SettingRow label={<span id={ids.volume} className="font-semibold">{t('app.volume')}</span>}>
            <Slider
              className="w-36"
              min={0}
              max={1}
              step={0.1}
              value={[settings.volume]}
              disabled={!settings.sound}
              thumbLabel={t('app.volume')}
              onValueChange={([v]) => setSetting('volume', v ?? settings.volume)}
              onValueCommit={() => sound.play('tap')}
            />
          </SettingRow>

          <SettingRow
            label={
              <label htmlFor={ids.calm} className="font-semibold">
                {t('common.calm_mode')}
              </label>
            }
            hint={settings.calmMode ? t('folio.calm_mode_on') : undefined}
          >
            <Switch id={ids.calm} checked={settings.calmMode} onCheckedChange={(on) => setSetting('calmMode', on)} />
          </SettingRow>

          <SettingRow
            label={
              <label htmlFor={ids.motion} className="font-semibold">
                {t('common.reduce_motion')}
              </label>
            }
          >
            <Switch
              id={ids.motion}
              checked={settings.motion === 'reduced'}
              onCheckedChange={(on) => setSetting('motion', on ? 'reduced' : 'system')}
            />
          </SettingRow>

          <SettingRow label={<span id={ids.cv} className="font-semibold">{t('common.cv_language')}</span>}>
            <div role="group" aria-labelledby={ids.cv} className="flex flex-wrap gap-2">
              {routing.locales.map((code) => (
                <Chip key={code} lang={code} selected={settings.cvLocale === code} onSelectedChange={() => setSetting('cvLocale', code)}>
                  {LOCALE_NAMES[code]}
                </Chip>
              ))}
            </div>
          </SettingRow>
        </div>
        <div className="flex flex-col gap-2 p-5">
          <SaveCopyButton className="h-auto justify-start whitespace-normal text-left" />
          <OpenCopyButton className="h-auto justify-start whitespace-normal text-left" />
          <SheetClose asChild>
            <Link href="/about" className="inline-flex min-h-12 items-center rounded-control px-5 font-bold underline underline-offset-4 hover:no-underline">
              {t('journey.about')}
            </Link>
          </SheetClose>
          <EraseButton className="h-auto justify-start whitespace-normal text-left" />
        </div>
        <p className="mt-auto p-5 text-sm text-muted-foreground">{t('common.privacy_line')}</p>
      </SheetContent>
    </Sheet>
  );
}
