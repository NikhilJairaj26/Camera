import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/ProductCard";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { formatINR } from "@/lib/format";
import { repo } from "@/lib/repo";

export async function generateStaticParams() {
  return (await repo.content.listShootTypes()).map((t) => ({ type: t.slug }));
}
export async function generateMetadata({ params }: PageProps<"/shoot/[type]">): Promise<Metadata> {
  const { type } = await params;
  const t = (await repo.content.listShootTypes()).find((x) => x.slug === type);
  return t ? { title: `${t.name} gear`, description: t.intro } : {};
}

const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";

export default async function Shoot({ params }: PageProps<"/shoot/[type]">) {
  const { type } = await params;
  const [types, kits, products, journal, now] = await Promise.all([
    repo.content.listShootTypes(),
    repo.content.listKits(),
    repo.catalog.listProducts(),
    repo.content.listJournal(),
    repo.settings.now(),
  ]);
  const t = types.find((x) => x.slug === type);
  if (!t) notFound();
  const mine = kits.filter((k) => k.shootType === t.slug);
  const ids = new Set(mine.flatMap((k) => k.productIds));
  const gear = products.filter((p) => ids.has(p.id));
  const reads = journal.filter((j) => j.productIds.some((id) => ids.has(id)));
  const total = (xs: string[]) =>
    xs.reduce((s, id) => s + (products.find((p) => p.id === id)?.variants[0]?.price.price ?? 0), 0);
  const slugOf = (id: string) => products.find((p) => p.id === id)?.slug;

  return (
    <div className="pt-32 pb-24">
      <header className="container-grid grid grid-cols-12 gap-x-6 gap-y-6">
        <p className={`${label} col-span-12 text-steel md:col-span-3`}>Shoot / {t.name}</p>
        <h1 className="col-span-12 text-[3rem] font-semibold tracking-[-0.04em] md:col-span-9 md:text-[7rem]">
          {t.line}
        </h1>
        <p className="col-span-12 max-w-2xl text-xl text-bone/80 md:col-span-7 md:col-start-4">{t.intro}</p>
      </header>

      <section className="container-grid section" aria-labelledby="kits-h">
        <SectionHeader id="kits-h" index="01" eyebrow="Kits" title="Packed and priced." />
        <ul className="mt-12 grid gap-6 md:grid-cols-2">
          {mine.map((k) => (
            <li key={k.id} className="flex flex-col border border-rule p-6">
              <p className={`${label} text-amber`}>{k.budget}</p>
              <p className="mt-2 font-display text-3xl font-semibold">{k.name}</p>
              <p className="mt-3 text-bone/70">{k.note}</p>
              <p className="mt-6 font-mono text-2xl tabular-nums">{formatINR(total(k.productIds))}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button href={`/kit-builder?kit=${k.slug}`}>Start from this kit</Button>
                <Button
                  href={`/contact?topic=quote&kit=${k.productIds.map(slugOf).join(",")}`}
                  variant="secondary"
                >
                  Quote this kit
                </Button>
              </div>
            </li>
          ))}
          <li className="flex flex-col justify-end border border-dashed border-rule p-6">
            <p className="font-display text-2xl font-semibold">Something different in mind?</p>
            <Link href="/kit-builder" className={`${label} mt-4 underline underline-offset-4`}>
              Build your own -&gt;
            </Link>
          </li>
        </ul>
      </section>

      {gear.length > 0 && (
        <section className="container-grid section pt-0" aria-labelledby="gear-h">
          <SectionHeader id="gear-h" index="02" eyebrow="The gear" title="Every piece, individually." />
          <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {gear.map((p) => (
              <li key={p.id} className="flex">
                <ProductCard product={p} now={now} className="w-full" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {reads.length > 0 && (
        <section className="container-grid" aria-labelledby="reads-h">
          <SectionHeader id="reads-h" index="03" eyebrow="Read first" title="From the journal." />
          <ul className="mt-10 border-t border-rule">
            {reads.map((a) => (
              <li key={a.id} className="border-b border-rule">
                <Link
                  href={`/journal/${a.slug}`}
                  className="grid gap-2 py-6 hover:bg-graphite md:grid-cols-12 md:gap-6"
                >
                  <span className="font-display text-xl font-semibold md:col-span-5">{a.title}</span>
                  <span className="text-bone/70 md:col-span-7">{a.excerpt}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
