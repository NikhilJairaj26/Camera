"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type UiState = {
  hud: boolean;
  sound: boolean;
  shotsLeft: number;
  toggleHud: () => void;
  toggleSound: () => void;
  takeShot: () => void;
  searchOpen: boolean;
  recent: string[];
  setSearch: (open: boolean) => void;
  addRecent: (q: string) => void;
};

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      hud: true,
      sound: false,
      shotsLeft: 842,
      toggleHud: () => set((s) => ({ hud: !s.hud })),
      toggleSound: () => set((s) => ({ sound: !s.sound })),
      takeShot: () => set((s) => ({ shotsLeft: s.shotsLeft > 1 ? s.shotsLeft - 1 : 999 })),
      searchOpen: false,
      recent: [],
      setSearch: (searchOpen) => set({ searchOpen }),
      addRecent: (q) => set((s) => ({ recent: [q, ...s.recent.filter((r) => r !== q)].slice(0, 6) })),
    }),
    {
      name: "aperture-ui",
      skipHydration: true,
      partialize: ({ hud, sound, shotsLeft, recent }) => ({ hud, sound, shotsLeft, recent }),
    }, // rehydrated after mount to avoid SSR mismatch,
  ),
);
