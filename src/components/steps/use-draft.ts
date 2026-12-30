import { useEffect, useRef } from 'react';
import type { CvState } from '@/store/schema';
import { type Draft, useUi } from '@/store/ui-store';

/** Tells the live panel what is picked on this screen before it is saved (R-110). */
export function useDraft(draft: Draft) {
  const now = JSON.stringify(draft);
  useEffect(() => {
    useUi.getState().setDraft(JSON.parse(now) as Draft);
    return () => useUi.getState().setDraft(null);
  }, [now]);
}

type Save = (draft: CvState) => void;
let onScreen: Save | null = null;

/** Says how to save what is on this screen, so leaving it for another job never loses an answer (R-112). */
export function useKeep(save: Save) {
  const latest = useRef(save);
  useEffect(() => {
    latest.current = save;
  });
  useEffect(() => {
    const mine: Save = (d) => latest.current(d);
    onScreen = mine;
    return () => {
      if (onScreen === mine) onScreen = null;
    };
  }, []);
}

/** Saves what is on the screen without ending the question. */
export const keepScreen: Save = (d) => onScreen?.(d);
