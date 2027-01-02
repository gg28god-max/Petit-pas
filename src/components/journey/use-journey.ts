'use client';

import { useShallow } from 'zustand/react/shallow';
import { useRouter } from '@/i18n/navigation';
import { useMarketT } from '@/i18n/use-market-t';
import { keepScreen } from '@/components/steps/use-draft';
import { finish, goBack, skip, type Outcome } from '@/lib/journey/actions';
import { current } from '@/lib/journey/engine';
import { useSound } from '@/lib/sound/use-sound';
import type { CvState } from '@/store/schema';
import { savedPart, useStore } from '@/store/store';
import { useUi } from '@/store/ui-store';

/** The saved state, as one object that only changes when saved data changes. */
export function useCvState(): CvState {
  return useStore(useShallow((s) => savedPart(s)));
}

export type Change = (draft: CvState) => void;

export type Nav = {
  /** Saves a change without moving. */
  apply: (change: Change) => void;
  /** Saves a change (optional), ends the step and moves on, with points (SDD 9.3). */
  finish: (change?: Change) => void;
  skip: () => void;
  back: () => void;
  /** Goes to another question. What is on this screen is kept first. */
  go: (change: Change) => void;
};

const STEP_CHANGE = 'petit-pas:step';

/** Journey moves, with sound and the game layer. Steps call these; they never move the cursor themselves. */
export function useNav(): Nav {
  const apply = useStore((s) => s.apply);
  const play = useSound();
  const t = useMarketT();
  const router = useRouter();

  const celebrate = (out: Outcome) => {
    const calm = useStore.getState().settings.calmMode;
    const ui = useUi.getState();
    if (out.stageDone !== undefined) play(out.stageDone === 7 ? 'cvReady' : 'sectionDone');
    else if (out.xp > 0) play('lineLands');
    if (calm) return; // R-47: no points, streaks or banners in calm mode
    // The two welcome questions are not a section.
    if (out.stageDone) ui.setParty(out.stageDone);
    else if (out.milestone) ui.setCheerAt(current(savedPart(useStore.getState())).key);
    else if (out.streak) {
      play('streak');
      ui.showToast(t('common.streak', { n: out.streak }));
    }
  };

  const move = (fn: (d: CvState) => Outcome | void, push = true) => {
    const box: { out?: Outcome } = {};
    useUi.getState().setParty(null);
    useUi.getState().setCheerAt(null);
    apply((d) => {
      box.out = fn(d) ?? undefined;
    });
    const cv = box.out?.cv;
    if (cv) {
      // A change that started on the full CV ends there (R-128).
      useUi.getState().setLeaving(true);
      play('select');
      // After the page has written its own address, so the two don't cross.
      window.setTimeout(() => router.push(`/cv#${cv}`), 0);
      return;
    }
    window.dispatchEvent(new CustomEvent(STEP_CHANGE, { detail: { push } }));
    if (box.out) celebrate(box.out);
  };

  return {
    apply,
    finish: (change) =>
      move((d) => {
        change?.(d);
        return finish(d);
      }),
    skip: () => move((d) => skip(d)),
    back: () => move((d) => goBack(d), false),
    go: (change) =>
      move((d) => {
        keepScreen(d);
        change(d);
      }),
  };
}

export { STEP_CHANGE };
