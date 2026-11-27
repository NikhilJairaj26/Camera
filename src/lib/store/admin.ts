"use client";
// Phase 1 "database writes": admin edits persist in localStorage and are merged over server seed data
// by storefront client islands (prices, stock, home sections, hero copy). Phase 2 replaces with real writes.
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Brand,
  Category,
  HomeSection,
  JournalPost,
  Kit,
  MountCompat,
  Order,
  Quote,
  Rental,
  TradeIn,
  Price,
  PriceHistory,
  Product,
  SiteSettings,
  SpecTemplate,
  User,
} from "@/lib/data/schemas";

export type PricePatch = Partial<Pick<Price, "price" | "mrp" | "verifiedAt" | "source" | "locked">>;
export type Status = Record<string, string>; // inbox item id -> status

type AdminState = {
  authed: boolean;
  /** "View as" role for the permissions demo: staff cannot edit prices, editors only see the journal. */
  role: User["role"];
  prices: Record<string, PricePatch>;
  history: PriceHistory[]; // appended by admin edits
  stock: Record<string, number>;
  products: Record<string, Partial<Product>>;
  newProducts: Product[];
  homeSections: HomeSection[] | null;
  settings: Partial<SiteSettings>;
  kits: Kit[] | null;
  journal: JournalPost[] | null;
  categories: Category[] | null;
  brands: Brand[] | null;
  mountCompat: MountCompat[] | null;
  specTemplates: SpecTemplate[] | null;
  users: User[] | null;
  status: Status;
  /** Inbox items created on the storefront during the demo (checkout, quote, rental, trade-in). */
  added: { orders: Order[]; quotes: Quote[]; rentals: Rental[]; tradeIns: TradeIn[] };
  media: { id: string; url: string; alt: string; type: string; name: string }[];
  set: (fn: (s: AdminState) => Partial<AdminState>) => void;
  setPrice: (variantId: string, patch: PricePatch, source?: Price["source"]) => void;
  reset: () => void;
};

const initial = {
  authed: false,
  role: "owner" as User["role"],
  prices: {},
  history: [],
  stock: {},
  products: {},
  newProducts: [],
  homeSections: null,
  settings: {},
  kits: null,
  journal: null,
  categories: null,
  brands: null,
  mountCompat: null,
  specTemplates: null,
  users: null,
  status: {},
  added: { orders: [], quotes: [], rentals: [], tradeIns: [] },
  media: [],
} satisfies Partial<AdminState>;

export const useAdmin = create<AdminState>()(
  persist(
    (set) => ({
      ...initial,
      set: (fn) => set(fn),
      setPrice: (variantId, patch, source = "manual") =>
        set((s) => {
          const at = new Date().toISOString();
          return {
            prices: {
              ...s.prices,
              [variantId]: { ...s.prices[variantId], ...patch, verifiedAt: at, source },
            },
            history:
              patch.price != null ? [...s.history, { variantId, price: patch.price, at, source }] : s.history,
          };
        }),
      reset: () => set({ ...initial, authed: true }),
    }),
    { name: "aperture-admin", skipHydration: true },
  ),
);

/** Merge an admin price patch over a server price. */
export const mergePrice = (p: Price, patch?: PricePatch): Price => (patch ? { ...p, ...patch } : p);
