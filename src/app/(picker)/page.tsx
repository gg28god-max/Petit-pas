import Link from 'next/link';
import en from '../../../messages/en.json';
import fr from '../../../messages/fr.json';
import { LanguageRedirect } from './language-redirect';

// "/" picks a language in the browser and moves on. With JavaScript off, the two links still work.
export default function LanguagePickerPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 p-6 text-center">
      <LanguageRedirect />
      <h1 className="text-question font-extrabold">
        {en.app.choose_language}
        <br />
        <span lang="fr">{fr.app.choose_language}</span>
      </h1>
      <nav className="flex w-full flex-col gap-3 sm:flex-row">
        <Link href="/en" hrefLang="en" className="edge flex min-h-14 flex-1 items-center justify-center rounded-control bg-white px-6 text-lg font-bold">
          English
        </Link>
        <Link href="/fr" hrefLang="fr" lang="fr" className="edge flex min-h-14 flex-1 items-center justify-center rounded-control bg-white px-6 text-lg font-bold">
          Français
        </Link>
      </nav>
    </main>
  );
}
