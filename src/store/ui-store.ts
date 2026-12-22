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
  celebrate: { id: number; milestone: number } | null;
  setCelebrate: (milestone: number | null) => void;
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
  celebrate: null,
  setCelebrate: (milestone) => set({ celebrate: milestone === null ? null : { id: next++, milestone } }),
  pageCount: null,
  setPageCount: (pageCount) => set({ pageCount }),
}));
