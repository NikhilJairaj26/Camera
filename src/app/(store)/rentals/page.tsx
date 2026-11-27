import type { Metadata } from "next";
import Link from "next/link";
import { ProductSchematic } from "@/components/store/ProductSchematic";
import { formatINR } from "@/lib/format";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Rentals" };
const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";

export default async function Rentals() {
  const items = await repo.catalog.listProducts({ rentable: true, condition: "new" });
  return (
    <div className="container-grid pt-32 pb-24">
      <header className="grid grid-cols-12 gap-x-6 gap-y-4 pb-12">
        <p className={`${label} col-span-12 text-steel md:col-span-3`}>Rentals</p>
        <h1 className="col-span-12 text-[2.75rem] font-semibold tracking-[-0.04em] md:col-span-9 md:text-[5rem]">
          Rent the lens for the one job that needs it.
        </h1>
        <p className="col-span-12 max-w-xl text-bone/80 md:col-span-6 md:col-start-4">
          Cleaned, updated and tested before every rental. Rent first, and if you buy within 30 days, we take
          the rent off.
        </p>
      </header>
      <ul className="grid border-t border-l border-rule sm:grid-cols-2">
        {items.map((p) => (
          <li key={p.id} className="border-r border-b border-rule">
            <Link
              href={`/rentals/${p.slug}`}
              className="grid gap-6 p-6 transition-colors duration-150 hover:bg-graphite md:grid-cols-2"
            >
              <ProductSchematic product={{ ...p, mountName: p.mount?.name }} />
              <div className="flex flex-col">
                <p className={`${label} text-steel`}>{p.brand.name}</p>
                <p className="mt-1 font-display text-2xl font-semibold">{p.name}</p>
                <p className="mt-auto pt-6 font-mono text-2xl tabular-nums">
                  {formatINR(p.rentable!.perDay)}
                  <span className="text-[0.875rem] text-steel">/day</span>
                </p>
                <p className={`${label} mt-1 text-steel`}>
                  Deposit {formatINR(p.rentable!.deposit)}, refundable
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
