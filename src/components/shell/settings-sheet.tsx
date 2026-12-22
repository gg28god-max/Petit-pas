'use client';

import { Menu } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useId } from 'react';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { LOCALE_NAMES } from '@/content/locale-names';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { sound } from '@/lib/sound/engine';
import { useStore } from '@/store/store';

function SettingRow({ label, children, hint }: { label: ReactNode; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 border-b-2 border-lilac-tint py-3 last:border-b-0">
      <div className="flex flex-col">
        {label}
        {hint ? <span className="text-sm text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
    </div>
  );
}

/** The menu: app language, sound, volume, calm mode and reduced motion. Every change is saved at once. */
export function SettingsSheet() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const settings = useStore((state) => state.settings);
  const setSetting = useStore((state) => state.setSetting);
  const ids = { sound: useId(), volume: useId(), calm: useId(), motion: useId(), lang: useId() };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="min-w-12 px-3 sm:px-5">
          <Menu aria-hidden="true" />
          {/* Icon only on narrow screens; the word stays for screen readers. */}
          <span className="sr-only sm:not-sr-only">{t('app.menu')}</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" closeLabel={t('app.close')} className="w-[min(24rem,100vw)] border-l-2 p-0">
        <SheetHeader className="border-b-2 border-ink p-5">
          <SheetTitle className="font-heading text-2xl font-semibold">{t('app.menu')}</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col px-5">
          <SettingRow label={<span id={ids.lang} className="font-semibold">{t('common.app_language')}</span>}>
            <div role="group" aria-labelledby={ids.lang} className="flex gap-2">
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
        </div>
        <p className="mt-auto border-t-2 border-lilac-tint p-5 text-sm text-muted-foreground">{t('common.privacy_line')}</p>
      </SheetContent>
    </Sheet>
  );
}
