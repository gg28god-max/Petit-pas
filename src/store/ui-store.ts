'use client';

import { create } from 'zustand';
import type { Experience } from '@/store/schema';
import type { CvState } from './schema';

// Runtime-only state: never saved.
export type NoticeId = 'notice_private' | 'notice_full' | 'notice_other_tab' | 'notice_broken' | 'notice_safari';

export type Draft = {
  /** The job title and the closest job (R-114). */
  role?: Partial<Pick<Experience, 'roleId' | 'focus' | 'alsoFocus' | 'customTitle' | 'titleForm'>>;
  worlds?: string[]; // S2.2
  skills?: string[]; // S2.4b, S2.4e: every tool and topic picked. S2.4d, and "pick your best": the ones chosen
  own?: CvState['ownTools']; // S2.4b: tools typed on this screen
  canDo?: string[]; // S2.4c
  card?: string; // S2.6: the task getting its details
};

type UiStore = {
  notices: NoticeId[];
  showNotice: (id: NoticeId) => void;
  dismissNotice: (id: NoticeId) => void;
  cvOpen: boolean; // the "Your CV" sheet on narrow screens
  setCvOpen: (open: boolean) => void;
  /** The open menu (R-117). Kept here because changing the app language rebuilds the page, and the menu must stay open. */
  menu: { kind: 'menu' | 'settings'; path: string; app: boolean } | null;
  setMenu: (menu: UiStore['menu']) => void;
  /** What is picked on this screen and not saved yet, so the live panel shows it at once (R-110). */
  draft: Draft | null;
  setDraft: (draft: Draft | null) => void;
  toast: { id: number; text: string } | null; // XP and other short messages
  showToast: (text: string) => void;
  /** The section just finished (R-97). It ends by itself, with a tap or a key, or with the next move. */
  party: { stage: number } | null;
  setParty: (stage: number | null) => void;
  /** The step where Folio moves because the CV just got a name (R-97). */
  cheerAt: string | null;
  setCheerAt: (stepKey: string | null) => void;
  /** The full CV is about to open again (R-128): the question page stays blank, so no other question flashes by. */
  leaving: boolean;
  setLeaving: (leaving: boolean) => void;
  /** Pages in the last PDF made (R-57). Null until one is made. */
  pageCount: number | null;
  setPageCount: (n: number) => void;
};

let next = 1;

export const useUi = create<UiStore>()((set) => ({
  notices: [],
  showNotice: (id) => set((s) => (s.notices.includes(id) ? s : { notices: [...s.notices, id] })),
  dismissNotice: (id) => set((s) => ({ notices: s.notices.filter((n) => n !== id) })),
  cvOpen: false,
  setCvOpen: (cvOpen) => set({ cvOpen }),
  menu: null,
  setMenu: (menu) => set({ menu }),
  draft: null,
  setDraft: (draft) => set({ draft }),
  toast: null,
  showToast: (text) => set({ toast: { id: next++, text } }),
  party: null,
  setParty: (stage) => {
    const party = stage === null ? null : { stage };
    set({ party });
    if (!party) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => set((s) => (s.party === party ? { party: null } : s)), still ? 1500 : 2750);
  },
  cheerAt: null,
  setCheerAt: (cheerAt) => set({ cheerAt }),
  leaving: false,
  setLeaving: (leaving) => set({ leaving }),
  pageCount: null,
  setPageCount: (pageCount) => set({ pageCount }),
}));
