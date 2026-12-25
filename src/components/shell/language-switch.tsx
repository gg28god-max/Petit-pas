'use client';

import { useLocale } from 'next-intl';
import { Flag, languageFlag } from '@/components/icons/flag';
import { LOCALE_NAMES } from '@/content/locale-names';
import { Link, usePathname } from '@/i18n/navigation';
import { isAppLocale } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { useStore } from '@/store/store';

/**
 * Moves the same page to the other language (/en/… ↔ /fr/…). The saved CV is shared, because
 * localStorage belongs to the whole site (SDD section 4). No cookie is written.
 */
export function LanguageSwitch({ className, flagOnly = false }: { className?: string; flagOnly?: boolean }) {
  const locale = useLocale();
  const pathname = usePathname();
  const setSetting = useStore((state) => state.setSetting);
  const other = locale === 'en' ? 'fr' : 'en';

  return (
    <Link
      href={pathname}
      locale={other}
      hrefLang={other}
      lang={other}
      title={flagOnly ? LOCALE_NAMES[other] : undefined}
      onClick={() => {
        if (isAppLocale(other)) setSetting('uiLocale', other);
      }}
      className={cn(
        'edge inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-control bg-card px-3 text-base font-bold hover:bg-accent sm:px-4',
        className,
      )}
    >
      <Flag name={languageFlag(other)} className="h-5" />
      {/* On narrow phones the flag stands alone, so the whole top bar fits. Screen readers still hear the name. */}
      <span className={flagOnly ? 'sr-only' : 'max-[25rem]:sr-only'}>{LOCALE_NAMES[other]}</span>
    </Link>
  );
}
