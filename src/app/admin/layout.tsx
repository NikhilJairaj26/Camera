import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminDataProvider } from "@/components/admin/AdminData";
import { AdminShell } from "@/components/admin/AdminShell";
import { repo } from "@/lib/repo";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s — Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const [
    products,
    categories,
    brands,
    mounts,
    compat,
    kits,
    journal,
    home,
    orders,
    quotes,
    rentals,
    tradeIns,
    settings,
    users,
    now,
  ] = await Promise.all([
    repo.catalog.listProducts(),
    repo.catalog.listCategories(),
    repo.catalog.listBrands(),
    repo.catalog.listMounts(),
    repo.catalog.listMountCompat(),
    repo.content.listKits(),
    repo.content.listJournal(),
    repo.content.listHomeSections(),
    repo.commerce.listOrders(),
    repo.commerce.listQuotes(),
    repo.commerce.listRentals(),
    repo.commerce.listTradeIns(),
    repo.settings.getSettings(),
    repo.settings.listUsers(),
    repo.settings.now(),
  ]);
  const [templates, history] = await Promise.all([
    Promise.all(categories.map((c) => repo.catalog.getSpecTemplate(c.specTemplateId))).then((t) =>
      t.filter((x) => x !== null),
    ),
    Promise.all(products.flatMap((p) => p.variants.map((v) => repo.prices.history(v.id)))).then((h) =>
      h.flat(),
    ),
  ]);
  return (
    <AdminDataProvider
      seed={{
        products,
        categories,
        templates,
        brands,
        mounts,
        compat,
        kits,
        journal,
        home,
        orders,
        quotes,
        rentals,
        tradeIns,
        settings,
        users,
        history,
        now,
      }}
    >
      <Suspense fallback={<div className="admin min-h-dvh" />}>
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </AdminDataProvider>
  );
}
