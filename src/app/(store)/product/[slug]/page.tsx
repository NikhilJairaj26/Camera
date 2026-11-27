import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductSchematic } from "@/components/store/ProductSchematic";
import { BuyPanel } from "@/components/store/product/BuyPanel";
import { Gallery } from "@/components/store/product/Gallery";
import { SpecCallouts, type Callout } from "@/components/store/product/SpecCallouts";
import { ProductViewerLazy } from "@/components/three/ProductViewerLazy";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Tag } from "@/components/ui/Tag";
import type { ProductListing, SpecField } from "@/lib/data/schemas";
import { sensorLabel } from "@/lib/format";
import { repo } from "@/lib/repo";

export async function generateStaticParams() {
  return (await repo.catalog.listProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = await repo.catalog.getProduct((await params).slug);
  if (!p) return {};
  return { title: p.seo?.title ?? p.name, description: p.seo?.description ?? p.pitch };
}

const fmt = (f: SpecField | undefined, v: string | number | boolean) =>
  typeof v === "boolean" ? (v ? "Yes" : "No") : `${v}${f?.unit ? ` ${f.unit}` : ""}`;

// Leader-line anchors on the 400x300 schematic, per category drawing.
const ANCHORS: Record<string, [number, number][]> = {
  cameras: [
    [180, 170],
    [306, 89],
    [200, 66],
    [292, 200],
    [110, 130],
    [180, 245],
  ],
  lenses: [
    [110, 150],
    [190, 100],
    [250, 150],
    [300, 110],
    [330, 190],
    [150, 190],
  ],
  default: [
    [150, 110],
    [250, 110],
    [200, 80],
    [150, 210],
    [250, 200],
    [200, 160],
  ],
};

const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = await repo.catalog.getProduct(slug);
  if (!product) notFound();

  const [category, all, compat, settings, now, qa, journal] = await Promise.all([
    repo.catalog
      .getCategory(product.categoryId)
      .then(
        (c) => c ?? repo.catalog.listCategories().then((cs) => cs.find((x) => x.id === product.categoryId)),
      ),
    repo.catalog.listProducts(),
    repo.catalog.listMountCompat(),
    repo.settings.getSettings(),
    repo.settings.now(),
    repo.content.listQA(product.categoryId),
    repo.content.listJournal(),
  ]);
  const [template, history] = await Promise.all([
    category ? repo.catalog.getSpecTemplate(category.specTemplateId) : null,
    Promise.all(product.variants.map((v) => repo.prices.history(v.id))).then((h) => h.flat()),
  ]);
  const fields = template?.fields ?? [];
  const field = (k: string) => fields.find((f) => f.key === k);
  const specEntries = fields.filter((f) => product.specs[f.key] !== undefined);
  const anchors = ANCHORS[product.categoryId] ?? ANCHORS.default;
  const callouts: Callout[] = specEntries
    .filter((f) => f.showInCompare)
    .slice(0, 6)
    .map((f, i) => ({
      label: f.label,
      value: fmt(f, product.specs[f.key]),
      at: anchors[i % anchors.length],
    }));
  const groups = [...new Set(specEntries.map((f) => f.group))];
  const schematicProps = { ...product, mountName: product.mount?.name };

  // Goes great with: compatible bodies/lenses through the mount table, then manual pairings.
  const compatible: { p: ProductListing; note: string }[] = [];
  if (product.mountId && (product.categoryId === "cameras" || product.categoryId === "lenses")) {
    const isBody = product.categoryId === "cameras";
    for (const c of compat) {
      const mine = isBody ? c.bodyMountId : c.lensMountId;
      const theirs = isBody ? c.lensMountId : c.bodyMountId;
      if (mine !== product.mountId) continue;
      all
        .filter(
          (x) =>
            x.condition === "new" && x.mountId === theirs && x.categoryId === (isBody ? "lenses" : "cameras"),
        )
        .forEach((x) =>
          compatible.push({ p: x, note: c.adapter ? `Via ${c.adapter}, ${c.af} AF` : "Native mount" }),
        );
    }
  }
  const pairings = product.pairings
    .map((id) => all.find((x) => x.id === id))
    .filter((x): x is ProductListing => !!x && !compatible.some((c) => c.p.id === x.id))
    .map((p) => ({ p, note: "Pairs well" }));
  const goesWith = [...compatible, ...pairings].slice(0, 4);
  const related = all
    .filter((x) => x.categoryId === product.categoryId && x.id !== product.id && x.condition === "new")
    .slice(0, 4);
  const articles = journal.filter((j) => j.productIds.includes(product.id));

  const v0 = product.variants[0];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.pitch,
    sku: v0?.sku,
    brand: { "@type": "Brand", name: product.brand.name },
    itemCondition:
      product.condition === "used" ? "https://schema.org/UsedCondition" : "https://schema.org/NewCondition",
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      priceCurrency: "INR",
      price: v.price.price,
      availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    })),
  };

  const plate = (eyebrow: string, big: string, small: string) => (
    <div className="flex size-full flex-col justify-end bg-graphite p-8">
      <p className={`${label} text-steel`}>{eyebrow}</p>
      <p className="mt-3 font-display text-[clamp(2.5rem,6vw,5rem)] leading-none font-semibold tracking-[-0.04em]">
        {big}
      </p>
      <p className="mt-3 max-w-sm text-bone/70">{small}</p>
    </div>
  );
  const frames = [
    <ProductSchematic key="s" product={schematicProps} className="size-full" />,
    ...callouts.slice(0, 2).map((c) => plate(c.label, c.value, product.pitch)),
    <div key="box" className="flex size-full flex-col justify-end bg-graphite p-8">
      <p className={`${label} text-steel`}>In the box</p>
      <ul className="mt-4 columns-2 gap-6 text-[0.9375rem] text-bone/80">
        {product.inTheBox.map((b) => (
          <li key={b} className="border-b border-rule py-1.5">
            {b}
          </li>
        ))}
      </ul>
    </div>,
  ];
  const frameLabels = ["Line drawing", ...callouts.slice(0, 2).map((c) => c.label), "In the box"];
  const gallery = <Gallery frames={frames} labels={frameLabels} />;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="container-grid pt-24 pb-24 md:pt-28">
        <nav aria-label="Breadcrumb" className={`${label} mb-8 text-steel`}>
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link href="/shop" className="hover:text-bone">
                Shop
              </Link>
              <span aria-hidden> /</span>
            </li>
            {category && (
              <li>
                <Link href={`/shop/${category.slug}`} className="hover:text-bone">
                  {category.name}
                </Link>
                <span aria-hidden> /</span>
              </li>
            )}
            <li aria-current="page" className="text-bone/80">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-12 gap-x-6 gap-y-10">
          <div className="col-span-12 lg:col-span-7">
            {product.media.model3d ? (
              <ProductViewerLazy
                url={product.media.model3d.url}
                alt={product.media.model3d.alt}
                fallback={gallery}
              />
            ) : (
              gallery
            )}
          </div>
          <div className="col-span-12 lg:col-span-5 lg:col-start-8">
            <p className={`${label} text-steel`}>
              <Link href={`/brands/${product.brand.slug}`} className="hover:text-bone">
                {product.brand.name}
              </Link>
              {product.brand.authorised && <span> / Authorised dealer</span>}
            </p>
            <h1 className="mt-2 text-[2.5rem] font-semibold tracking-[-0.03em] md:text-[3.25rem]">
              {product.name}
            </h1>
            <p className="mt-4 max-w-md text-lg text-bone/80">{product.pitch}</p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {product.condition === "used" && (
                <Tag dot="amber">
                  Used, grade {product.usedGrade}
                  {product.shutterCount ? `, ${product.shutterCount.toLocaleString("en-IN")} shots` : ""}
                </Tag>
              )}
              {product.mount && <Tag>{product.mount.name}</Tag>}
              {product.sensor && <Tag>{sensorLabel[product.sensor]}</Tag>}
              {product.warrantyMonths && <Tag>{product.warrantyMonths} mo warranty</Tag>}
              {product.rentable && <Tag dot="focus">Also for rent</Tag>}
            </div>
            <div className="mt-10">
              <BuyPanel product={product} history={history} settings={settings} now={now} />
            </div>
          </div>
        </div>
      </div>

      <section className="paper" aria-labelledby="lab-h">
        <div className="container-grid section">
          <SectionHeader
            id="lab-h"
            index="01"
            eyebrow="Precision lab"
            title="What you are actually paying for."
          />
          {callouts.length > 0 && (
            <div className="mt-12">
              <SpecCallouts
                figure={
                  <ProductSchematic product={schematicProps} className="bg-transparent text-paper-ink" />
                }
                callouts={callouts}
              />
            </div>
          )}

          <div className="mt-24 grid grid-cols-12 gap-x-6 gap-y-12">
            <div className="col-span-12 lg:col-span-8">
              <h3 className={`${label} mb-4 opacity-60`}>Full specifications</h3>
              {groups.map((g) => (
                <table key={g} className="mb-8 w-full border-collapse text-[0.9375rem]">
                  <caption className="border-b border-paper-ink py-2 text-left font-display text-lg font-semibold">
                    {g}
                  </caption>
                  <tbody>
                    {specEntries
                      .filter((f) => f.group === g)
                      .map((f) => (
                        <tr key={f.key} className="border-b border-paper-rule">
                          <th scope="row" className="w-2/5 py-3 pr-4 text-left font-normal opacity-70">
                            {f.label}
                          </th>
                          <td className="py-3 font-mono text-[0.875rem] tabular-nums">
                            {fmt(field(f.key), product.specs[f.key])}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              ))}
            </div>
            <div className="col-span-12 lg:col-span-4">
              <h3 className={`${label} mb-4 opacity-60`}>In the box</h3>
              <ul className="border-t border-paper-ink">
                {product.inTheBox.map((b, i) => (
                  <li key={b} className="flex gap-4 border-b border-paper-rule py-3">
                    <span className="font-mono text-[0.75rem] tabular-nums opacity-50">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
              {qa.length > 0 && (
                <>
                  <h3 className={`${label} mt-12 mb-4 opacity-60`}>Questions we get at the counter</h3>
                  <div className="border-t border-paper-ink">
                    {qa.map((x) => (
                      <details key={x.q} className="group border-b border-paper-rule">
                        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium">
                          {x.q}
                          <span
                            aria-hidden
                            className="font-mono transition-transform duration-150 group-open:rotate-45"
                          >
                            +
                          </span>
                        </summary>
                        <p className="pb-4 opacity-80">{x.a}</p>
                      </details>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {goesWith.length > 0 && (
        <section className="container-grid section" aria-labelledby="goes-h">
          <SectionHeader
            id="goes-h"
            index="02"
            eyebrow="Goes great with"
            title="Checked for fit, not just suggested."
          />
          <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {goesWith.map(({ p, note }) => (
              <li key={p.id} className="flex">
                <ProductCard
                  product={p}
                  now={now}
                  className="w-full"
                  actions={<span className={`${label} text-steel`}>{note}</span>}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="container-grid section pt-0" aria-labelledby="rel-h">
          <SectionHeader
            id="rel-h"
            index="03"
            eyebrow="Also consider"
            title={`Other ${category?.name.toLowerCase() ?? "gear"} on the shelf.`}
            action={category && { href: `/shop/${category.slug}`, label: "See all" }}
          />
          <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <li key={p.id} className="flex">
                <ProductCard product={p} now={now} className="w-full" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {articles.length > 0 && (
        <section className="container-grid pb-24" aria-labelledby="journal-h">
          <SectionHeader id="journal-h" index="04" eyebrow="From the journal" title="Read before you buy." />
          <ul className="mt-10 border-t border-rule">
            {articles.map((a) => (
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
    </>
  );
}
