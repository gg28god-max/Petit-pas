'use client';

import { ChevronDown, Info, Menu, Settings } from 'lucide-react';
import { useLocale } from 'next-intl';
import { type ReactNode, useEffect, useId, useRef, useSyncExternalStore } from 'react';
import { EraseButton, OpenCopyButton, SaveCopyButton } from '@/components/cv/file-actions';
import { MARKETS } from '@/components/icons/markets';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { LOCALE_NAMES } from '@/content/locale-names';
import type { Lang } from '@/content/types';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { useMarketT } from '@/i18n/use-market-t';
import { sound } from '@/lib/sound/engine';
import { cn } from '@/lib/utils';
import { Market } from '@/store/schema';
import { useStore } from '@/store/store';
import { useUi } from '@/store/ui-store';
import { PlaceLinks } from './side-nav';

const STILL = '(prefers-reduced-motion: reduce)';
const watchStill = (change: () => void) => {
  const query = window.matchMedia(STILL);
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
};
/** True when the phone or computer itself asks for less motion. */
const useDeviceStill = () => useSyncExternalStore(watchStill, () => window.matchMedia(STILL).matches, () => false);

const GROUP = 'flex flex-col rounded-card bg-black/20 py-1';
/** The name and its choice on one line when they fit; if not, the choice gets its own full line. */
const PAIR = 'flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2';
const FILE_ROW = 'h-auto min-h-12 w-full justify-start rounded-card bg-transparent px-4 py-2 text-left whitespace-normal shadow-none hover:bg-accent';

/** One named group of the menu (R-117). */
function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <h3 id={id} className="px-1 font-heading text-base font-semibold">
        {title}
      </h3>
      <div className={GROUP}>
        {children}
        {hint ? <p className="px-4 pt-1 pb-3 text-sm text-muted-foreground">{hint}</p> : null}
      </div>
    </section>
  );
}

/** A name on the left, its switch on the right. A long name wraps, so the switch always stays on the right. */
function SwitchRow({ label, hint, ...props }: { label: string; hint?: string; checked: boolean; disabled?: boolean; onCheckedChange: (on: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex min-h-14 items-center justify-between gap-4 px-4 py-2">
      <div className="flex min-w-0 flex-col">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        {hint ? (
          <span id={`${id}-hint`} className="text-sm text-muted-foreground">
            {hint}
          </span>
        ) : null}
      </div>
      <Switch id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
    </div>
  );
}

function LanguageRow({ label, name = label, value, onPick }: { label: string; name?: string; value: string; onPick: (lang: Lang) => void }) {
  return (
    <div className={PAIR}>
      <span aria-hidden="true" className="grow-[999] font-semibold">
        {label}
      </span>
      <div role="group" aria-label={name} className="flex grow flex-wrap gap-2">
        {routing.locales.map((code) => (
          <Chip key={code} lang={code} className="grow justify-center" selected={value === code} onSelectedChange={() => code !== value && onPick(code)}>
            {LOCALE_NAMES[code]}
          </Chip>
        ))}
      </div>
    </div>
  );
}

/** Where the person is applying (S0.2). The phone's own list: short, and easy with one thumb. */
function MarketRow() {
  const t = useMarketT();
  const id = useId();
  const market = useStore((state) => state.settings.market);
  const setSetting = useStore((state) => state.setSetting);
  return (
    <div className={PAIR}>
      <label htmlFor={id} className="grow-[999] font-semibold">
        {t('app.menu_market')}
      </label>
      <div className="relative grow basis-44">
        <select
          id={id}
          value={market}
          aria-describedby={`${id}-hint`}
          onChange={(e) => setSetting('market', Market.parse(e.target.value))}
          className="min-h-12 w-full appearance-none rounded-control bg-card pr-11 pl-4 text-base font-semibold text-foreground shadow-raise hover:bg-accent"
        >
          {MARKETS.map((m) => (
            <option key={m.id} value={m.id} className="bg-card text-foreground">
              {t(m.key)}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2" />
      </div>
      <p id={`${id}-hint`} className="w-full pb-1 text-sm text-muted-foreground">
        {t('app.menu_market_hint')}
      </p>
    </div>
  );
}

/** Language, sound, calm mode and motion. */
function AppSettings() {
  const t = useMarketT();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const settings = useStore((state) => state.settings);
  const setSetting = useStore((state) => state.setSetting);
  const deviceStill = useDeviceStill();
  return (
    <>
      <LanguageRow
        label={t('app.menu_language')}
        name={t('common.app_language')}
        value={locale}
        onPick={(code) => {
          setSetting('uiLocale', code);
          router.replace(pathname, { locale: code });
        }}
      />
      <SwitchRow
        label={t('app.sound')}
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
      {settings.sound ? (
        <div className="flex min-h-14 items-center justify-between gap-4 px-4 py-2">
          <span aria-hidden="true" className="font-semibold">
            {t('app.volume')}
          </span>
          <Slider
            className="w-36"
            min={0}
            max={1}
            step={0.1}
            value={[settings.volume]}
            thumbLabel={t('app.volume')}
            onValueChange={([v]) => setSetting('volume', v ?? settings.volume)}
            onValueCommit={() => sound.play('tap')}
          />
        </div>
      ) : null}
      <SwitchRow label={t('common.calm_mode')} hint={t('app.calm_hint')} checked={settings.calmMode} onCheckedChange={(on) => setSetting('calmMode', on)} />
      {/* The device's own choice always wins, so the switch shows it instead of a wrong "off". */}
      <SwitchRow
        label={t('common.reduce_motion')}
        hint={deviceStill ? t('app.motion_device') : undefined}
        checked={deviceStill || settings.motion === 'reduced'}
        disabled={deviceStill}
        onCheckedChange={(on) => setSetting('motion', on ? 'reduced' : 'system')}
      />
    </>
  );
}

/**
 * The menu (SDD section 5, R-117), in named groups: places (phones), the CV, a copy, the app, then about and erase.
 * Every change is saved at once.
 */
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
  const pathname = usePathname();
  const kind = label ? 'settings' : 'menu';
  const menu = useUi((state) => state.menu);
  const setMenu = useUi((state) => state.setMenu);
  const open = menu?.kind === kind && menu.path === pathname;
  const setOpen = (on: boolean) => setMenu(on ? { kind, path: pathname, app: false } : null);
  // Phones only: language and sound are already in the top bar, so this group waits for a tap.
  const appOpen = open && menu.app;
  // Left by another way, such as the browser's Back button: closed for good, not only out of sight.
  useEffect(() => {
    if (menu && menu.path !== pathname) setMenu(null);
  }, [menu, pathname, setMenu]);
  const title = useRef<HTMLHeadingElement>(null);
  const appId = useId();
  const cvLocale = useStore((state) => state.settings.cvLocale);
  const setSetting = useStore((state) => state.setSetting);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" title={iconOnly ? label : undefined} className={iconOnly ? 'size-12 px-0' : label ? 'w-full' : 'min-w-12 px-3 sm:px-5'}>
          {label ? <Settings aria-hidden="true" /> : <Menu aria-hidden="true" />}
          {/* Icon only on narrow screens; the word stays for screen readers. */}
          <span className={iconOnly ? 'sr-only' : label ? undefined : 'sr-only sm:not-sr-only'}>{label ?? t('app.menu')}</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        closeLabel={t('app.close')}
        className="gap-0 p-0 data-[side=right]:w-[min(28rem,calc(100vw-1.5rem))] data-[side=right]:border-l-0 data-[side=right]:sm:max-w-none"
        onOpenAutoFocus={(e) => {
          // Start at the title, so the first thing read is where you are. The default skips the links.
          e.preventDefault();
          title.current?.focus();
        }}
      >
        <SheetHeader className="min-h-18 shrink-0 justify-center py-3 pr-18 pl-5">
          <SheetTitle ref={title} tabIndex={-1} className="font-heading text-2xl font-semibold outline-none">
            {label ?? t('app.menu')}
          </SheetTitle>
        </SheetHeader>
        {/* Only this part scrolls: the title and the close button stay in view. */}
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-4 pt-1 pb-6 [scrollbar-color:var(--color-line)_transparent] [scrollbar-width:thin]">
          {label ? null : (
            <nav aria-label={t('app.menu')}>
              <PlaceLinks tiles onGo={() => setOpen(false)} />
            </nav>
          )}

          <Group title={t('app.your_cv')}>
            <LanguageRow label={t('common.cv_language')} value={cvLocale} onPick={(code) => setSetting('cvLocale', code)} />
            <MarketRow />
          </Group>

          <Group title={t('app.menu_copy')} hint={t('app.menu_copy_hint')}>
            <SaveCopyButton variant="ghost" className={FILE_ROW} />
            <OpenCopyButton variant="ghost" className={FILE_ROW} />
          </Group>

          {label ? (
            <Group title={t('app.menu_app')}>
              <AppSettings />
            </Group>
          ) : (
            <section aria-labelledby={appId} className={GROUP}>
              <h3>
                <button
                  type="button"
                  aria-expanded={appOpen}
                  onClick={() => setMenu({ kind, path: pathname, app: !appOpen })}
                  className="flex min-h-14 w-full items-center justify-between gap-4 rounded-card px-4 py-2 text-left hover:bg-accent"
                >
                  <span className="flex flex-col">
                    <span id={appId} className="font-heading text-base font-semibold">
                      {t('app.menu_app')}
                    </span>
                    {appOpen ? null : <span className="text-sm font-normal text-muted-foreground">{t('app.menu_app_more')}</span>}
                  </span>
                  <ChevronDown aria-hidden="true" className={cn('size-5 shrink-0', appOpen && 'rotate-180')} />
                </button>
              </h3>
              {appOpen ? <AppSettings /> : null}
            </section>
          )}

          <div className="flex flex-col">
            <SheetClose asChild>
              <Link href="/about" className="inline-flex min-h-12 items-center gap-2 rounded-control px-4 font-bold hover:bg-accent">
                <Info aria-hidden="true" className="size-5 shrink-0" />
                {t('journey.about')}
              </Link>
            </SheetClose>
            <EraseButton className="h-auto justify-start px-4 py-2 text-left whitespace-normal text-muted-foreground hover:text-foreground" />
            <p className="px-4 pt-3 text-sm text-muted-foreground">{t('common.privacy_line')}</p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
