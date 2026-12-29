'use client';

import { ClipboardCopy, FileDown } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useMarketT } from '@/i18n/use-market-t';
import { canDownload } from '@/lib/journey/engine';
import { pdfFileName, toCvView, toPlainText } from '@/lib/cv/view';
import { downloadBlob } from '@/lib/storage/copy';
import { useSound } from '@/lib/sound/use-sound';
import type { CvState } from '@/store/schema';
import { useUi } from '@/store/ui-store';
import { SaveCopyButton } from './file-actions';

/** Loads the PDF code once (SDD 12.1). Also called quietly when stage 7 starts. */
export const loadPdf = () => import('@/lib/cv/pdf');

/**
 * Download PDF, Copy as plain text, Save a copy (S7.2, R-14, R-57, R-58).
 * Available as soon as the CV has a name and one experience line. The page count is shown, never blocking.
 */
export function DownloadPanel({ state, onDone }: { state: CvState; onDone?: () => void }) {
  const t = useMarketT();
  const play = useSound();
  const pageCount = useUi((s) => s.pageCount);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState<string | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const ready = canDownload(state);
  const { cvLocale: cv, market } = state.settings;

  const download = async () => {
    setBusy(true);
    try {
      const view = toCvView(state, cv, market);
      const { makePdf } = await loadPdf();
      const { blob, pages } = await makePdf(view, window.location.origin);
      useUi.getState().setPageCount(pages);
      downloadBlob(blob, pdfFileName(view.name, cv, market));
      play('cvReady');
      onDone?.();
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    const text = toPlainText(toCvView(state, cv, market));
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      play('select');
      onDone?.();
    } catch {
      // Some browsers block the clipboard: show the text already selected (SDD 12.2).
      setFallback(text);
      setTimeout(() => area.current?.select(), 50);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {!ready ? <p className="rounded-card on-light bg-amber p-3 font-semibold">{t('journey.download_gate')}</p> : null}
      <Button size="lg" onClick={download} disabled={!ready || busy} aria-busy={busy}>
        <FileDown aria-hidden="true" />
        {t('common.download_pdf')}
      </Button>
      <Button variant="secondary" size="lg" onClick={copy} disabled={!ready}>
        <ClipboardCopy aria-hidden="true" />
        {t('common.copy_text')}
      </Button>
      <SaveCopyButton />
      <p role="status" className="min-h-6 text-center text-sm font-semibold">
        {copied ? t('common.copied') : pageCount ? t('journey.pages', { n: pageCount }) : ''}
      </p>
      {pageCount && pageCount > 1 ? <p className="rounded-card on-light bg-amber p-3">{t('notices.page_count_over', { n: pageCount })}</p> : null}
      <Dialog
        open={fallback !== null}
        onOpenChange={(open) => {
          if (open) return;
          setFallback(null);
          // The text was in their hands, so this counts as done; celebrate after the dialog closes.
          onDone?.();
        }}
      >
        <DialogContent closeLabel={t('app.close')}>
          <DialogHeader>
            <DialogTitle>{t('common.copy_text')}</DialogTitle>
            <DialogDescription>{t('journey.copy_fallback')}</DialogDescription>
          </DialogHeader>
          <textarea ref={area} readOnly value={fallback ?? ''} rows={10} className="field w-full rounded-control p-3 font-mono text-sm" />
          <DialogFooter>
            <Button
              onClick={() => {
                setFallback(null);
                onDone?.();
              }}
            >
              {t('app.close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
