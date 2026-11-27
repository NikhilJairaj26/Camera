"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { Price, SiteSettings } from "@/lib/data/schemas";
import { mergePrice, useAdmin } from "@/lib/store/admin";

export type VariantInfo = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  label: string;
  categoryId: string;
  price: Price;
  stock: number;
};
type Ctx = { variants: Record<string, VariantInfo>; settings: SiteSettings; now: number };
const C = createContext<Ctx | null>(null);

export function CatalogProvider({ value, children }: { value: Ctx; children: ReactNode }) {
  return <C.Provider value={value}>{children}</C.Provider>;
}

/** Variant lookup with live admin price/stock overrides merged in. */
export function useCatalog() {
  const ctx = useContext(C);
  const prices = useAdmin((s) => s.prices);
  const stock = useAdmin((s) => s.stock);
  if (!ctx) throw new Error("useCatalog outside CatalogProvider");
  const get = (id: string): VariantInfo | undefined => {
    const v = ctx.variants[id];
    return v && { ...v, price: mergePrice(v.price, prices[id]), stock: stock[id] ?? v.stock };
  };
  return { ...ctx, get };
}
