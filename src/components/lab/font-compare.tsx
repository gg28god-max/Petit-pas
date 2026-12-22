import type { CSSProperties } from 'react';
import en from '../../../messages/en.json';
import fr from '../../../messages/fr.json';

// T-05: the three font options side by side, with real lines in both languages.
const OPTIONS = [
  { id: 'A', name: 'Nunito', app: 'var(--font-nunito)', display: 'var(--font-nunito)' },
  { id: 'B', name: 'Fredoka headings + Nunito text (current)', app: 'var(--font-nunito)', display: 'var(--font-fredoka)' },
  { id: 'C', name: 'Atkinson Hyperlegible Next', app: 'var(--font-atkinson)', display: 'var(--font-atkinson)' },
] as const;

export function FontCompare() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {OPTIONS.map((option) => (
        <div
          key={option.id}
          className="font-sans flex flex-col gap-3 rounded-card border-2 border-ink bg-white p-5 shadow-card"
          style={{ '--font-app': option.app, '--font-display': option.display } as CSSProperties}
        >
          <p className="text-sm font-bold text-muted-foreground">
            {option.id} · {option.name}
          </p>
          <h3 className="text-question font-semibold">{en.app.meta_title}</h3>
          <p>{en.folio.first_hello}</p>
          <h3 lang="fr" className="text-question font-semibold">
            {fr.app.meta_title}
          </h3>
          <p lang="fr">{fr.folio.first_hello}</p>
          <p lang="fr" className="text-sm">
            {fr.notices.notice_private}
          </p>
          <p className="text-sm text-muted-foreground">Il1| O0 rn m · àâçéèêëîïôœùûüÿ « » ’ 0123456789</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="edge inline-flex min-h-12 items-center rounded-control bg-primary px-5 font-bold text-primary-foreground">
              {en.common.sort_did}
            </span>
            <span lang="fr" className="edge inline-flex min-h-12 items-center rounded-control bg-secondary px-5 font-bold">
              {fr.common.sort_lots}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
