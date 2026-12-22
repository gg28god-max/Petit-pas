import Link from 'next/link';
import type { Metadata } from 'next';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import { fontVariables } from '@/styles/fonts';
import '@/styles/globals.css';

// One 404 page for any address outside /en and /fr. It skips the normal layouts, so it is bilingual.
export const metadata: Metadata = {
  title: `404 – ${en.app.not_found} / ${fr.app.not_found}`,
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-6 p-6 text-center">
          <h1 className="text-question font-extrabold">
            {en.app.not_found}
            <br />
            <span lang="fr">{fr.app.not_found}</span>
          </h1>
          <nav className="flex w-full flex-col gap-3 sm:flex-row">
            <Link href="/en" hrefLang="en" className="edge flex min-h-14 flex-1 items-center justify-center rounded-control bg-card px-6 font-bold">
              {en.app.back_home}
            </Link>
            <Link href="/fr" hrefLang="fr" lang="fr" className="edge flex min-h-14 flex-1 items-center justify-center rounded-control bg-card px-6 font-bold">
              {fr.app.back_home}
            </Link>
          </nav>
        </main>
      </body>
    </html>
  );
}
