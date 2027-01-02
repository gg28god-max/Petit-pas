'use client';

import { Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Tip } from '@/components/steps/parts';
import { Button } from '@/components/ui/button';
import { useMarketT } from '@/i18n/use-market-t';
import type { Lang } from '@/content/types';
import { looksLikeInsuranceNumber } from '@/lib/text-checks';
import { useStore } from '@/store/store';

type Words = {
  /** The text on the CV now. */
  text: string;
  /** The text built from the answers. */
  suggestion: string;
  lang: Lang;
  /** Every letter is saved as it is typed, so the CV follows and nothing can be lost. */
  onWrite: (text: string) => void;
};

/** The open field (R-126). Enter or "Done" closes it. */
export function TextEditor({ text, suggestion, lang, onWrite, onDone }: Words & { onDone: () => void }) {
  const t = useMarketT();
  const market = useStore((s) => s.settings.market);
  const [value, setValue] = useState(text);
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = field.current;
    el?.focus();
    el?.setSelectionRange(el.value.length, el.value.length);
  }, []);
  const write = (next: string) => {
    setValue(next);
    onWrite(next);
  };
  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <textarea
        ref={field}
        lang={lang}
        aria-label={t('journey.edit_label')}
        value={value}
        rows={3}
        maxLength={1000}
        onChange={(e) => write(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.keyCode === 229) return;
          e.preventDefault();
          onDone();
        }}
        className="field field-sizing-content w-full resize-none rounded-control p-3 text-lg leading-relaxed select-text"
      />
      {looksLikeInsuranceNumber(value, market) ? <Tip>{t('notices.sin_warning')}</Tip> : null}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={onDone}>
          {t('journey.edit_done')}
        </Button>
        {suggestion && value.trim() !== suggestion ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              write(suggestion);
              field.current?.focus();
            }}
          >
            {t('journey.use_suggestion')}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/** A text of the CV with its "Edit the text" button, which opens the field in its place. */
export function EditText({ own, children, ...words }: Words & { own: boolean; children: React.ReactNode }) {
  const t = useMarketT();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  if (open)
    return (
      <TextEditor
        {...words}
        onDone={() => {
          setOpen(false);
          requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
        }}
      />
    );
  return (
    <div className="flex flex-col items-start gap-2">
      {children}
      {own ? <p className="text-sm text-muted-foreground">{t('journey.own_note')}</p> : null}
      <Button ref={button} variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Pencil aria-hidden="true" />
        {t('journey.edit_text')}
      </Button>
    </div>
  );
}
