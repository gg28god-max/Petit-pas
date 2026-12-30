'use client';

import { useLocale } from 'next-intl';
import { Download, FolderOpen, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useMarketT } from '@/i18n/use-market-t';
import { copyFileName, copyText, downloadBlob, eraseAll, readCopy } from '@/lib/storage/copy';
import { type CvState, defaultState } from '@/store/schema';
import { savedPart, useStore } from '@/store/store';
import { useUi } from '@/store/ui-store';

export function saveCopy() {
  const state = savedPart(useStore.getState());
  downloadBlob(new Blob([copyText(state)], { type: 'application/json' }), copyFileName());
}

/** "Save a copy" (R-63): a JSON file the person keeps. */
export function SaveCopyButton({ className, variant = 'outline' }: { className?: string; variant?: 'outline' | 'ghost' }) {
  const t = useMarketT();
  return (
    <Button variant={variant} className={className} onClick={saveCopy}>
      <Download aria-hidden="true" />
      {t('common.save_copy')}
    </Button>
  );
}

/** "Open a copy" (R-63): checks the file, asks before replacing, then replaces. */
export function OpenCopyButton({ className, variant = 'outline' }: { className?: string; variant?: 'outline' | 'ghost' }) {
  const t = useMarketT();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<CvState | null>(null);
  const [bad, setBad] = useState(false);
  return (
    <>
      <Button variant={variant} className={className} onClick={() => input.current?.click()}>
        <FolderOpen aria-hidden="true" />
        {t('common.open_copy')}
      </Button>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          const state = file.size <= 1024 * 1024 ? readCopy(await file.text()) : null;
          if (state) setPending(state);
          else setBad(true);
        }}
      />
      <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent closeLabel={t('app.close')}>
          <DialogHeader>
            <DialogTitle>{t('common.open_copy')}</DialogTitle>
            <DialogDescription>{t('notices.open_replace')}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPending(null)}>
              {t('common.not_now')}
            </Button>
            <Button
              onClick={() => {
                if (pending) useStore.getState().replace(pending);
                setPending(null);
              }}
            >
              {t('common.continue')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={bad} onOpenChange={setBad}>
        <DialogContent closeLabel={t('app.close')}>
          <DialogHeader>
            <DialogTitle>{t('common.open_copy')}</DialogTitle>
            <DialogDescription>{t('journey.open_bad_file')}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setBad(false)}>{t('common.continue')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** "Erase everything on this device" (R-64): offers a copy first, then removes all petit-pas:* keys. */
export function EraseButton({ className }: { className?: string }) {
  const t = useMarketT();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" className={className} onClick={() => setOpen(true)}>
        <Trash2 aria-hidden="true" />
        {t('common.erase')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent closeLabel={t('app.close')}>
          <DialogHeader>
            <DialogTitle>{t('common.erase')}</DialogTitle>
            <DialogDescription>{t('notices.erase_confirm')}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button variant="outline" onClick={saveCopy}>
              {t('common.save_copy')}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const { settings } = useStore.getState();
                eraseAll();
                useStore.getState().replace(defaultState(settings.uiLocale));
                useUi.setState({ notices: [] });
                setOpen(false);
                // A full reload to the welcome page, on purpose: nothing from the old CV stays in memory, and
                // the journey's address updates can't cancel a client-side move.
                // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                window.location.assign(`/${locale}`);
              }}
            >
              {t('notices.erase_yes')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
