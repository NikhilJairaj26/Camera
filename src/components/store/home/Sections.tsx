import Link from "next/link";
import type {
  Brand,
  Kit,
  ProductListing,
  ShootPage,
  ShotOn as ShotOnT,
  SiteSettings,
} from "@/lib/data/schemas";
import { emi, formatINR } from "@/lib/format";
import { FilmStrip } from "@/components/motion/FilmStrip";
import { FocusPull } from "@/components/motion/FocusPull";
import { PriceFlip } from "@/components/motion/PriceFlip";
import { Button } from "@/components/ui/Button";
import { FrameCorners } from "@/components/ui/FrameCorners";
import { PriceBlock } from "@/components/ui/PriceBlock";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProductCard } from "../ProductCard";
import { ProductSchematic } from "../ProductSchematic";

const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";
const kitTotal = (k: Kit, all: ProductListing[]) =>
  k.productIds.reduce((s, id) => s + (all.find((p) => p.id === id)?.variants[0]?.price.price ?? 0), 0);

export function ShootBy({
  shootTypes,
  kits,
  products,
}: {
  shootTypes: ShootPage[];
  kits: Kit[];
  products: ProductListing[];
}) {
  return (
    <section className="container-grid section" aria-labelledby="shoot-h">
      <SectionHeader
        id="shoot-h"
        index="01"
        eyebrow="Shop by what you shoot"
        title="Start from the job, not the spec sheet."
      />
      <ul className="mt-12 grid border-t border-l border-rule sm:grid-cols-2 lg:grid-cols-3">
        {shootTypes.map((t, i) => {
          const ks = kits.filter((k) => k.shootType === t.slug);
          const from = ks.length ? Math.min(...ks.map((k) => kitTotal(k, products))) : 0;
          return (
            <li key={t.slug} className="border-r border-b border-rule">
              <Link
                href={`/shoot/${t.slug}`}
                className="group block h-full focus-visible:outline-offset-[-2px]"
              >
                <FrameCorners
                  className="flex h-full min-h-64 flex-col p-6 transition-colors duration-150 group-hover:bg-graphite md:min-h-80 md:p-8"
                  cornerClassName="m-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                  size={12}
                >
                  <span className={`${label} flex justify-between text-steel tabular-nums`}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {from > 0 && <span>Kits from {formatINR(from)}</span>}
                  </span>
                  <span className="mt-auto font-display text-[2.5rem] leading-none font-semibold tracking-[-0.03em] md:text-[3.5rem]">
                    {t.name}
                  </span>
                  <span className="mt-3 text-bone/70">{t.line}</span>
                </FrameCorners>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Featured({
  products,
  now,
  title,
}: {
  products: ProductListing[];
  now: number;
  title: string;
}) {
  return (
    <section className="container-grid section" aria-labelledby="featured-h">
      <SectionHeader
        id="featured-h"
        index="02"
        eyebrow="Featured"
        title={title}
        action={{ href: "/shop", label: "All gear" }}
      />
      <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => (
          <li key={p.id} className="flex">
            <ProductCard product={p} now={now} className="w-full" />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function NewArrivals({
  products,
  now,
  title,
}: {
  products: ProductListing[];
  now: number;
  title: string;
}) {
  return (
    <section className="section overflow-hidden" aria-labelledby="new-h">
      <div className="container-grid">
        <SectionHeader id="new-h" index="03" eyebrow="New arrivals" title={title} />
      </div>
      <FilmStrip label="New arrivals" className="container-grid mt-8">
        {products.map((p, i) => (
          <Link key={p.id} href={`/product/${p.slug}`} className="group block p-3 pb-5">
            <ProductSchematic
              product={{ ...p, mountName: p.mount?.name }}
              className="transition-colors duration-150 group-hover:bg-graphite-2"
            />
            <span className={`${label} mt-3 flex justify-between text-amber tabular-nums`}>
              <span>{`${i * 2 + 12}A`}</span>
              <span className="text-steel">{p.brand.name}</span>
            </span>
            <span className="mt-2 block font-medium">{p.name}</span>
            {p.variants[0] && (
              <PriceBlock
                price={p.variants[0].price}
                now={now}
                priceOnRequest={p.priceOnRequest}
                className="mt-2"
              />
            )}
          </Link>
        ))}
      </FilmStrip>
    </section>
  );
}

export function Brands({ brands, products }: { brands: Brand[]; products: ProductListing[] }) {
  return (
    <section className="container-grid section" aria-labelledby="brands-h">
      <SectionHeader
        id="brands-h"
        index="04"
        eyebrow="Brands"
        title="Authorised for the names that matter."
        action={{ href: "/brands", label: "All brands" }}
      />
      <ul className="mt-12 grid grid-cols-2 border-t border-l border-rule sm:grid-cols-4 lg:grid-cols-7">
        {brands.map((b) => (
          <li key={b.id} className="border-r border-b border-rule">
            <Link
              href={`/brands/${b.slug}`}
              className="group flex h-28 flex-col justify-between p-4 transition-colors duration-150 hover:bg-graphite"
            >
              <span translate="no" className="font-display text-xl font-semibold tracking-[-0.02em]">
                {b.name}
              </span>
              <span className={`${label} flex justify-between text-steel`}>
                <span>{products.filter((p) => p.brandId === b.id).length} items</span>
                {b.authorised && <span className="text-bone/70">Auth.</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ShotOn({ items, products }: { items: ShotOnT[]; products: ProductListing[] }) {
  const name = (id: string) => products.find((p) => p.id === id);
  return (
    <section className="container-grid section" aria-labelledby="shot-h">
      <SectionHeader id="shot-h" index="05" eyebrow="Shot on" title="The settings behind the frame." />
      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((s) => {
          const cam = name(s.cameraId);
          const lens = name(s.lensId);
          return (
            <li key={s.id}>
              <FocusPull>
                <FrameCorners
                  className="flex aspect-[4/5] flex-col bg-graphite p-6"
                  cornerClassName="m-3"
                  size={14}
                >
                  <p className={`${label} flex justify-between text-steel`}>
                    <span>{s.title}</span>
                    <span className="flex items-center gap-1.5 text-bone">
                      <span aria-hidden className="size-1.5 rounded-full bg-signal" />
                      REC
                    </span>
                  </p>
                  <p className="mt-auto font-mono text-[clamp(3rem,6vw,4.5rem)] leading-none font-medium tracking-[-0.04em] tabular-nums">
                    {s.exif.shutter}
                  </p>
                  <dl
                    className={`${label} mt-5 grid grid-cols-3 gap-2 border-t border-rule pt-4 text-bone/80 tabular-nums`}
                  >
                    {(["f", "iso", "focal"] as const).map((k) => (
                      <div key={k}>
                        <dt className="text-steel">
                          {k === "f" ? "Aperture" : k === "iso" ? "ISO" : "Focal"}
                        </dt>
                        <dd className="mt-1">{s.exif[k]}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-5 text-[0.9375rem] text-bone/80">
                    {cam && (
                      <Link href={`/product/${cam.slug}`} className="hover:text-bone hover:underline">
                        {cam.name}
                      </Link>
                    )}
                    {lens && (
                      <>
                        {" + "}
                        <Link href={`/product/${lens.slug}`} className="hover:text-bone hover:underline">
                          {lens.name}
                        </Link>
                      </>
                    )}
                  </p>
                  <p className={`${label} mt-2 text-steel`}>{s.photographer}</p>
                </FrameCorners>
              </FocusPull>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function KitTeaser({ kit, products, now }: { kit: Kit; products: ProductListing[]; now: number }) {
  const items = kit.productIds.map((id) => products.find((p) => p.id === id)).filter((p) => p !== undefined);
  const total = kitTotal(kit, products);
  return (
    <section className="container-grid section" aria-labelledby="kit-h">
      <SectionHeader
        id="kit-h"
        index="06"
        eyebrow="Kit builder"
        title="Body, glass, the bits nobody remembers."
      />
      <div className="mt-12 grid grid-cols-12 gap-x-6 gap-y-10">
        <div className="col-span-12 lg:col-span-5">
          <p className={`${label} text-steel`}>Sample kit / {kit.shootType}</p>
          <p className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em]">{kit.name}</p>
          <p className="mt-4 max-w-md text-bone/80">{kit.note}</p>
          <p className={`${label} mt-10 text-steel`}>Kit total</p>
          <PriceFlip value={total} className="mt-2 text-5xl font-medium" />
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/kit-builder">Build your own</Button>
            <Button href={`/kit-builder?kit=${kit.slug}`} variant="secondary">
              Start from this kit
            </Button>
          </div>
        </div>
        <ol className="col-span-12 border-t border-rule lg:col-span-6 lg:col-start-7">
          {items.map((p, i) => (
            <li
              key={p.id}
              className="grid grid-cols-[2rem_1fr_auto] items-baseline gap-4 border-b border-rule py-4"
            >
              <span className={`${label} text-steel tabular-nums`}>{String(i + 1).padStart(2, "0")}</span>
              <Link href={`/product/${p.slug}`} className="font-medium hover:underline">
                {p.name}
              </Link>
              {p.variants[0] && (
                <PriceBlock
                  price={p.variants[0].price}
                  now={now}
                  className="text-right [&>p:last-child]:hidden"
                />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Trust({ settings }: { settings: SiteSettings }) {
  const items = [
    ["Authorised dealer", "Manufacturer warranty honoured at every service centre in India."],
    ["GST invoice", `${settings.gstPercent}% GST included in every price. Input credit for businesses.`],
    ["EMI", `From ${formatINR(emi(100000, 12, settings.emi.annualRate))}/month per lakh over 12 months.`],
    ["Service desk", "Sensor cleaning, firmware and warranty paperwork handled in Kochi."],
  ];
  return (
    <section className="container-grid pb-24" aria-label="Why buy here">
      <ul className="grid border-t border-rule sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([t, d], i) => (
          <li key={t} className="border-b border-rule py-8 pr-6 lg:border-b-0">
            <p className={`${label} text-steel tabular-nums`}>{String(i + 1).padStart(2, "0")}</p>
            <p className="mt-4 font-display text-xl font-semibold tracking-[-0.02em]">{t}</p>
            <p className="mt-2 max-w-xs text-[0.9375rem] text-bone/70">{d}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
