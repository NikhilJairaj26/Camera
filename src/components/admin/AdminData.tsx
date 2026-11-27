"use client";
import { createContext, useContext, type ReactNode } from "react";
import type {
  Brand,
  Category,
  HomeSection,
  JournalPost,
  Kit,
  Mount,
  MountCompat,
  Order,
  PriceHistory,
  ProductListing,
  Quote,
  Rental,
  SiteSettings,
  SpecTemplate,
  TradeIn,
  User,
} from "@/lib/data/schemas";
import { mergePrice, useAdmin } from "@/lib/store/admin";

export type Seed = {
  products: ProductListing[];
  categories: Category[];
  templates: SpecTemplate[];
  brands: Brand[];
  mounts: Mount[];
  compat: MountCompat[];
  kits: Kit[];
  journal: JournalPost[];
  home: HomeSection[];
  orders: Order[];
  quotes: Quote[];
  rentals: Rental[];
  tradeIns: TradeIn[];
  settings: SiteSettings;
  users: User[];
  history: PriceHistory[];
  now: number;
};
const C = createContext<Seed | null>(null);
export const AdminDataProvider = ({ seed, children }: { seed: Seed; children: ReactNode }) => (
  <C.Provider value={seed}>{children}</C.Provider>
);

/** Seed data with every persisted admin edit merged on top. This is the "database" the CMS works against in Phase 1. */
export function useData() {
  const seed = useContext(C);
  const a = useAdmin();
  if (!seed) throw new Error("useData outside AdminDataProvider");
  const products: ProductListing[] = [...seed.products, ...(a.newProducts as ProductListing[])].map((p) => ({
    ...p,
    ...a.products[p.id],
    variants: p.variants.map((v) => ({
      ...v,
      stock: a.stock[v.id] ?? v.stock,
      price: mergePrice(v.price, a.prices[v.id]),
    })),
  }));
  const st = <T extends { id: string; status: string }>(xs: T[]) =>
    xs.map((x) => ({ ...x, status: (a.status[x.id] ?? x.status) as T["status"] }));
  return {
    ...seed,
    products,
    categories: a.categories ?? seed.categories,
    templates: a.specTemplates ?? seed.templates,
    brands: a.brands ?? seed.brands,
    compat: a.mountCompat ?? seed.compat,
    kits: a.kits ?? seed.kits,
    journal: a.journal ?? seed.journal,
    home: a.homeSections ?? seed.home,
    settings: { ...seed.settings, ...a.settings },
    users: a.users ?? seed.users,
    history: [...seed.history, ...a.history],
    orders: st([...a.added.orders, ...seed.orders]),
    quotes: st([...a.added.quotes, ...seed.quotes]),
    rentals: st([...a.added.rentals, ...seed.rentals]),
    tradeIns: st([...a.added.tradeIns, ...seed.tradeIns]),
    admin: a,
  };
}
