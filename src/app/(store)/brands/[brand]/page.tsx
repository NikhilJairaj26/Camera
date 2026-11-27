import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/ProductCard";
import { repo } from "@/lib/repo";

export async function generateStaticParams() {
  return (await repo.catalog.listBrands()).map((b) => ({ brand: b.slug }));
}
export async function generateMetadata({ params }: PageProps<"/brands/[brand]">): Promise<Metadata> {
  const { brand } = await params;
  const b = (await repo.catalog.listBrands()).find((x) => x.slug === brand);
  return { title: b?.name ?? "Brands" };
}

export default async function BrandPage({ params }: PageProps<"/brands/[brand]">) {
  const { brand } = await params;
  const b = (await repo.catalog.listBrands()).find((x) => x.slug === brand);
  if (!b) notFound();
  const [products, now] = await Promise.all([
    repo.catalog.listProducts({ brand: [b.slug] }),
    repo.settings.now(),
  ]);
  return (
    <div className="container-grid pt-32 pb-24">
      <header className="grid grid-cols-12 gap-x-6 gap-y-4 pb-12">
        <p className="col-span-12 font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase md:col-span-3">
          Brands {b.authorised && "/ Authorised dealer"}
        </p>
        <h1
          translate="no"
          className="col-span-12 text-[3rem] font-semibold tracking-[-0.04em] md:col-span-9 md:text-[7rem]"
        >
          {b.name}
        </h1>
        <p className="col-span-12 max-w-xl text-bone/80 md:col-span-6 md:col-start-4">
          {b.story ??
            (b.authorised
              ? `Bought from the authorised ${b.name} distributor in India. Full manufacturer warranty, GST invoice, service handled from our counter.`
              : "Sourced from the official importer with full warranty.")}
        </p>
      </header>
      <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => (
          <li key={p.id} className="flex">
            <ProductCard product={p} now={now} className="w-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}
