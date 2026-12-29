'use client';

import { create } from 'zustand';

// Runtime-only state: never saved.
export type NoticeId = 'notice_private' | 'notice_full' | 'notice_other_tab' | 'notice_broken' | 'notice_safari';

type UiStore = {
  notices: NoticeId[];
  showNotice: (id: NoticeId) => void;
  dismissNotice: (id: NoticeId) => void;
  cvOpen: boolean; // the "Your CV" sheet on narrow screens
  setCvOpen: (open: boolean) => void;
  toast: { id: number; text: string } | null; // XP and other short messages
  showToast: (text: string) => void;
  /** The milestone just reached, and the step that says so (R-97). It goes with the next move. */
  win: { milestone: number; at: string } | null;
  setWin: (win: { milestone: number; at: string } | null) => void;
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
  toast: null,
  showToast: (text) => set({ toast: { id: next++, text } }),
  win: null,
  setWin: (win) => set({ win }),
  pageCount: null,
  setPageCount: (pageCount) => set({ pageCount }),
}));
