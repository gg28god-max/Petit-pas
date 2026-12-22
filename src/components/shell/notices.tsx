'use client';

import { X } from 'lucide-react';
import { SaveCopyButton } from '@/components/cv/file-actions';
import { Button } from '@/components/ui/button';
import { useMarketT } from '@/i18n/use-market-t';
import { useUi } from '@/store/ui-store';

const WITH_COPY = new Set(['notice_private', 'notice_full', 'notice_safari', 'notice_broken']);

/** Storage notices and "updated from your other tab" (SDD 8.5, 8.7). Calm, amber, never red. */
export function Notices() {
  const t = useMarketT();
  const notices = useUi((s) => s.notices);
  const dismiss = useUi((s) => s.dismissNotice);
  return (
    <div role="status" className="mx-auto flex max-w-5xl flex-col gap-2 px-3 empty:hidden sm:px-4">
      {notices.map((id) => (
        <div key={id} className="mt-2 flex flex-wrap items-center gap-2 rounded-card on-light bg-amber p-3">
          <p className="min-w-0 flex-1 font-semibold">{t(`notices.${id}`)}</p>
          {WITH_COPY.has(id) ? <SaveCopyButton variant="outline" /> : null}
          <Button variant="ghost" size="icon" aria-label={t('app.close')} onClick={() => dismiss(id)}>
            <X aria-hidden="true" />
          </Button>
        </div>
      ))}
    </div>
  );
}
