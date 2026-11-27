import type { Metadata } from "next";
import { Suspense } from "react";
import { KitBuilder } from "@/components/store/tools/KitBuilder";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Kit builder" };

export default async function KitBuilderPage() {
  const [products, compat, kits] = await Promise.all([
    repo.catalog.listProducts(),
    repo.catalog.listMountCompat(),
    repo.content.listKits(),
  ]);
  return (
    <div className="container-grid pt-32 pb-24">
      <header className="mb-12 grid grid-cols-12 gap-x-6 gap-y-4">
        <p className="col-span-12 font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase md:col-span-3">
          Kit builder
        </p>
        <h1 className="col-span-12 text-[2.75rem] font-semibold tracking-[-0.04em] md:col-span-9 md:text-[5rem]">
          Build it the way you shoot.
        </h1>
      </header>
      <Suspense fallback={<p className="font-mono text-[0.75rem] text-steel uppercase">Loading builder…</p>}>
        <KitBuilder products={products} compat={compat} kits={kits} />
      </Suspense>
    </div>
  );
}
