import { create } from 'zustand';

/** The search panel: opened by the header button, the bottom bar and the keyboard shortcuts. */
export const useSearchPanel = create<{ open: boolean; setOpen: (open: boolean) => void }>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
