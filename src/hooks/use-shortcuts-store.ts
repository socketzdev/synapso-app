import { create } from "zustand";

type ShortcutsStore = {
  isHelpOpen: boolean;
  isSearchOpen: boolean;
  isTaskCreateOpen: boolean;
  setHelpOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setTaskCreateOpen: (open: boolean) => void;
  toggleHelp: () => void;
  toggleSearch: () => void;
  toggleTaskCreate: () => void;
  closeAll: () => void;
};

export const useShortcutsStore = create<ShortcutsStore>((set) => ({
  isHelpOpen: false,
  isSearchOpen: false,
  isTaskCreateOpen: false,

  setHelpOpen: (open) => set({ isHelpOpen: open }),
  setSearchOpen: (open) => set({ isSearchOpen: open }),
  setTaskCreateOpen: (open) => set({ isTaskCreateOpen: open }),

  toggleHelp: () => set((state) => ({ isHelpOpen: !state.isHelpOpen })),
  toggleSearch: () => set((state) => ({ isSearchOpen: !state.isSearchOpen })),
  toggleTaskCreate: () => set((state) => ({ isTaskCreateOpen: !state.isTaskCreateOpen })),

  closeAll: () => set({ 
    isHelpOpen: false, 
    isSearchOpen: false, 
    isTaskCreateOpen: false 
  }),
}));
