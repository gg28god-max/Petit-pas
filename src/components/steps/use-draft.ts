import { useEffect } from 'react';
import { type Draft, useUi } from '@/store/ui-store';

/** Tells the live panel what is picked on this screen before it is saved (R-110). */
export function useDraft(draft: Draft) {
  const now = JSON.stringify(draft);
  useEffect(() => {
    useUi.getState().setDraft(JSON.parse(now) as Draft);
    return () => useUi.getState().setDraft(null);
  }, [now]);
}
