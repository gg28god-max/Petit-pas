import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

// 404 inside /en or /fr (a page called notFound()). Unknown addresses use global-not-found.tsx.
export default function LocaleNotFound() {
  const t = useTranslations('app');
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-question font-bold">{t('not_found')}</h1>
      <Link href="/" className="edge flex min-h-14 items-center justify-center rounded-control bg-white px-6 font-bold">
        {t('back_home')}
      </Link>
    </main>
  );
}
