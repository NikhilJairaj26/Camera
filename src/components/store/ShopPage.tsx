import { Suspense } from "react";
import { repo } from "@/lib/repo";
import type { Category } from "@/lib/data/schemas";
import { ProductCard } from "./ProductCard";
import { ShopBrowser } from "./ShopBrowser";

const COPY: Record<string, string> = {
  all: "Everything on the shelf, with the price we checked this week.",
  cameras: "Bodies from the four systems we service in-house. Ask us to put two side by side at the counter.",
  lenses: "Native and third-party glass. Filter by mount and we only show what fits.",
  lighting: "Flash and continuous light, Bowens and Godox mount.",
  support: "Tripods that actually come on the trip.",
  audio: "Better sound is the cheapest upgrade to any video.",
  "storage-power": "Genuine cards and batteries only, bought from the distributor.",
  bags: "Carry it all without looking like you are carrying it all.",
  "drones-gimbals": "Registered, insured, legal to fly. We help with the Digital Sky paperwork.",
};

export async function ShopPage({ category }: { category?: Category }) {
  const [products, brands, mounts, now] = await Promise.all([
    repo.catalog.listProducts({ category: category?.id }),
    repo.catalog.listBrands(),
    repo.catalog.listMounts(),
    repo.settings.now(),
  ]);
  return (
    <div className="container-grid pt-32 pb-24">
      <header className="grid grid-cols-12 gap-x-6 gap-y-4 pb-12">
        <p className="col-span-12 font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase md:col-span-3">
          Shop {category && <span>/ {category.name}</span>}
        </p>
        <h1 className="col-span-12 text-[3rem] font-semibold tracking-[-0.04em] md:col-span-9 md:text-[5.5rem]">
          {category?.name ?? "All gear"}
        </h1>
        <p className="col-span-12 max-w-xl text-bone/80 md:col-span-6 md:col-start-4">
          {COPY[category?.slug ?? "all"]}
        </p>
      </header>
      <Suspense
        fallback={
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:ml-[25%] xl:grid-cols-3">
            {products.map((p) => (
              <li key={p.id} className="flex">
                <ProductCard product={p} now={now} className="w-full" />
              </li>
            ))}
          </ul>
        }
      >
        <ShopBrowser products={products} brands={brands} mounts={mounts} now={now} />
      </Suspense>
    </div>
  );
}
