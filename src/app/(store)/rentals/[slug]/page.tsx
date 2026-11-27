import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductSchematic } from "@/components/store/ProductSchematic";
import { RentalBooking } from "@/components/store/RentalBooking";
import { repo } from "@/lib/repo";

export async function generateStaticParams() {
  return (await repo.catalog.listProducts({ rentable: true, condition: "new" })).map((p) => ({
    slug: p.slug,
  }));
}
export async function generateMetadata({ params }: PageProps<"/rentals/[slug]">): Promise<Metadata> {
  const p = await repo.catalog.getProduct((await params).slug);
  return { title: p ? `Rent the ${p.name}` : "Rentals" };
}

export default async function RentalPage({ params }: PageProps<"/rentals/[slug]">) {
  const p = await repo.catalog.getProduct((await params).slug);
  if (!p?.rentable) notFound();
  return (
    <div className="container-grid grid grid-cols-12 gap-x-6 gap-y-10 pt-32 pb-24">
      <div className="col-span-12 lg:col-span-6">
        <p className="font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase">
          Rentals / {p.brand.name}
        </p>
        <h1 className="mt-3 text-[2.5rem] font-semibold tracking-[-0.04em] md:text-[4rem]">
          Rent the {p.name}
        </h1>
        <p className="mt-4 max-w-md text-lg text-bone/80">{p.pitch}</p>
        <ProductSchematic product={{ ...p, mountName: p.mount?.name }} className="mt-10" />
      </div>
      <div className="col-span-12 lg:col-span-5 lg:col-start-8">
        <RentalBooking
          productId={p.id}
          name={p.name}
          perDay={p.rentable.perDay}
          deposit={p.rentable.deposit}
        />
      </div>
    </div>
  );
}
