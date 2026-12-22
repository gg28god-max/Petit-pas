import { Link } from '@/i18n/navigation';
import { LanguageSwitch } from './language-switch';
import { SettingsSheet } from './settings-sheet';
import { SoundButton } from './sound-toggle';

/** Top bar: name, language switch, sound (R-50) and the menu. The brand name is the same in both languages. */
export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2 sm:px-4">
        <Link href="/" className="font-heading text-xl font-semibold tracking-tight whitespace-nowrap sm:text-2xl">
          Petit Pas
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSwitch />
          <SoundButton />
          <SettingsSheet />
        </div>
      </div>
    </header>
  );
}
