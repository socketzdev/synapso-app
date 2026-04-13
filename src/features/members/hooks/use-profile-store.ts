import { create } from "zustand";

interface ProfileStore {
  userId: string | null;
  isOpen: boolean;
  open: (userId: string) => void;
  close: () => void;
}

export const useProfileStore = create<ProfileStore>((set) => ({
  userId: null,
  isOpen: false,
  open: (userId) => set({ userId, isOpen: true }),
  close: () => set({ userId: null, isOpen: false }),
}));
