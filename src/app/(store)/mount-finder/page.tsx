import type { Metadata } from "next";
import { MountFinder } from "@/components/store/tools/MountFinder";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Mount finder" };

export default async function MountFinderPage() {
  const [products, compat, now] = await Promise.all([
    repo.catalog.listProducts({ condition: "new" }),
    repo.catalog.listMountCompat(),
    repo.settings.now(),
  ]);
  return (
    <div className="container-grid pt-32 pb-24">
      <header className="mb-12 grid grid-cols-12 gap-x-6 gap-y-4">
        <p className="col-span-12 font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase md:col-span-3">
          Mount finder
        </p>
        <h1 className="col-span-12 text-[2.75rem] font-semibold tracking-[-0.04em] md:col-span-9 md:text-[5rem]">
          Will it fit my camera?
        </h1>
      </header>
      <MountFinder products={products} compat={compat} now={now} />
    </div>
  );
}
