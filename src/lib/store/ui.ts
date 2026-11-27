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
    }),
    { name: "aperture-ui", skipHydration: true }, // rehydrated after mount to avoid SSR mismatch,
  ),
);
