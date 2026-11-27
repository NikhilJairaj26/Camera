import type { Metadata } from "next";
import { ProductCard } from "@/components/store/ProductCard";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Used gear" };
const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";
const GRADES = [
  ["A", "Like new", "No marks under a loupe. Usually under 10k shots or a boxed return."],
  ["B", "Lightly used", "Fine wear on grips or rings. Sensor and glass spotless."],
  ["C", "Shooter copy", "Visible cosmetic marks. Optically and mechanically perfect."],
];

export default async function Used() {
  const [items, now] = await Promise.all([
    repo.catalog.listProducts({ condition: "used" }),
    repo.settings.now(),
  ]);
  return (
    <div className="container-grid pt-32 pb-24">
      <header className="grid grid-cols-12 gap-x-6 gap-y-4 pb-12">
        <p className={`${label} col-span-12 text-steel md:col-span-3`}>Used</p>
        <h1 className="col-span-12 text-[2.75rem] font-semibold tracking-[-0.04em] md:col-span-9 md:text-[5rem]">
          Checked on our bench, graded honestly.
        </h1>
      </header>
      <dl className="mb-16 grid border-t border-rule md:grid-cols-3">
        {GRADES.map(([g, n, d]) => (
          <div key={g} className="border-b border-rule py-6 md:pr-8">
            <dt className="flex items-baseline gap-3">
              <span className="font-mono text-3xl text-amber">{g}</span>
              <span className="font-display text-xl font-semibold">{n}</span>
            </dt>
            <dd className="mt-2 text-bone/70">{d}</dd>
          </div>
        ))}
      </dl>
      <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((p) => (
          <li key={p.id} className="flex">
            <ProductCard
              product={p}
              now={now}
              className="w-full"
              actions={
                <span className={`${label} text-steel`}>
                  {p.shutterCount ? `${p.shutterCount.toLocaleString("en-IN")} shots / ` : ""}
                  {p.warrantyMonths} mo warranty
                </span>
              }
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
