"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  label: string;
  qty: number;
};
export type CompareItem = { id: string; slug: string; name: string; categoryId: string };

type ShopState = {
  cart: CartLine[];
  compare: CompareItem[];
  wishlist: string[]; // product ids
  savedKits: { id: string; name: string; productIds: string[]; at: string }[];
  user: { name: string; email: string } | null;
  coupon: string | null;
  cartOpen: boolean;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clearCart: () => void;
  toggleCompare: (item: CompareItem) => void;
  clearCompare: () => void;
  toggleWish: (id: string) => void;
  set: (patch: Partial<ShopState>) => void;
};

export const COMPARE_MAX = 3;

export const useShop = create<ShopState>()(
  persist(
    (set) => ({
      cart: [],
      compare: [],
      wishlist: [],
      savedKits: [],
      user: null,
      coupon: null,
      cartOpen: false,
      add: (line, qty = 1) =>
        set((s) => {
          const hit = s.cart.find((l) => l.variantId === line.variantId);
          return {
            cart: hit
              ? s.cart.map((l) => (l === hit ? { ...l, qty: l.qty + qty } : l))
              : [...s.cart, { ...line, qty }],
          };
        }),
      setQty: (variantId, qty) =>
        set((s) => ({
          cart: s.cart.map((l) => (l.variantId === variantId ? { ...l, qty: Math.max(1, qty) } : l)),
        })),
      remove: (variantId) => set((s) => ({ cart: s.cart.filter((l) => l.variantId !== variantId) })),
      clearCart: () => set({ cart: [], coupon: null }),
      toggleCompare: (item) =>
        set((s) =>
          s.compare.some((c) => c.id === item.id)
            ? { compare: s.compare.filter((c) => c.id !== item.id) }
            : s.compare.length >= COMPARE_MAX
              ? s
              : { compare: [...s.compare, item] },
        ),
      clearCompare: () => set({ compare: [] }),
      toggleWish: (id) =>
        set((s) => ({
          wishlist: s.wishlist.includes(id) ? s.wishlist.filter((w) => w !== id) : [...s.wishlist, id],
        })),
      set: (patch) => set(patch),
    }),
    {
      name: "aperture-shop",
      skipHydration: true,
      partialize: ({ cart, compare, wishlist, savedKits, user, coupon }) => ({
        cart,
        compare,
        wishlist,
        savedKits,
        user,
        coupon,
      }),
    },
  ),
);
