'use client';

import { useTranslations } from 'next-intl';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

const PLACES = [
  { href: '/play', key: 'questions', icon: 'chat' },
  { href: '/path', key: 'your_path', icon: 'map' },
  { href: '/cv', key: 'your_cv', icon: 'clipboard' },
] as const satisfies ReadonlyArray<{ href: string; key: string; icon: ClayIconName }>;

/** The three places in the app. In the left menu on wide screens, and inside the menu sheet on phones. */
export function PlaceLinks({ onGo, iconsOnly = false }: { onGo?: () => void; iconsOnly?: boolean }) {
  const t = useTranslations('app');
  const pathname = usePathname();
  return (
    <ul className="flex flex-col gap-1.5">
      {PLACES.map(({ href, key, icon }) => {
        const here = pathname === href;
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={here ? 'page' : undefined}
              onClick={onGo}
              title={iconsOnly ? t(key) : undefined}
              className={cn(
                'flex min-h-14 items-center gap-3 rounded-control px-3 font-bold transition-colors',
                iconsOnly && 'justify-center px-0',
                here ? 'bg-accent text-foreground shadow-raise' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground',
              )}
            >
              <ClayIcon name={icon} className="size-8" />
              <span className={iconsOnly ? 'sr-only' : undefined}>{t(key)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
