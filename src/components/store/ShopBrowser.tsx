"use client";
import { LayoutGrid, List } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { Brand, Mount, ProductListing } from "@/lib/data/schemas";
import { cn } from "@/lib/cn";
import { filterProducts, queryFromParams } from "@/lib/catalog";
import { sensorLabel } from "@/lib/format";
import { COMPARE_MAX, useShop } from "@/lib/store/shop";
import { PriceBlock } from "@/components/ui/PriceBlock";
import { Tag } from "@/components/ui/Tag";
import { ProductCard } from "./ProductCard";
import { ProductSchematic } from "./ProductSchematic";
import { QuickView } from "./QuickView";

const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";
const PRICE_BANDS: [string, number | undefined, number | undefined][] = [
  ["Under 25k", undefined, 25000],
  ["25k - 1L", 25000, 100000],
  ["1L - 2.5L", 100000, 250000],
  ["Above 2.5L", 250000, undefined],
];
const SORTS = [
  ["featured", "Featured"],
  ["price-asc", "Price, low to high"],
  ["price-desc", "Price, high to low"],
  ["newest", "Newest"],
] as const;

function Check({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-h-9 cursor-pointer items-center gap-3 text-[0.9375rem] text-bone/80 hover:text-bone">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-4 accent-[var(--signal)]"
      />
      {children}
    </label>
  );
}

export function ShopBrowser({
  products,
  brands,
  mounts,
  now,
}: {
  products: ProductListing[];
  brands: Brand[];
  mounts: Mount[];
  now: number;
}) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const q = queryFromParams(new URLSearchParams(sp.toString()));
  const view = sp.get("view") === "list" ? "list" : "grid";
  const results = useMemo(() => filterProducts(products, q), [products, sp]); // eslint-disable-line react-hooks/exhaustive-deps
  const [quick, setQuick] = useState<ProductListing | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const compare = useShop((s) => s.compare);
  const toggleCompare = useShop((s) => s.toggleCompare);

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };
  const toggleIn = (key: string, v: string) => {
    const cur = new Set((sp.get(key) ?? "").split(",").filter(Boolean));
    if (cur.has(v)) cur.delete(v);
    else cur.add(v);
    update(key, [...cur].join(",") || null);
  };

  // facet options only from what exists in this listing
  const present = <T,>(xs: (T | undefined)[]) => [...new Set(xs.filter((x): x is T => x !== undefined))];
  const brandOpts = brands.filter((b) => products.some((p) => p.brandId === b.id));
  const mountOpts = mounts.filter((m) => products.some((p) => p.mountId === m.id));
  const sensorOpts = present(products.map((p) => p.sensor));
  const hasUsed = products.some((p) => p.condition === "used");
  const active = [...sp.keys()].filter((k) => !["sort", "view"].includes(k)).length;

  const filters = (
    <div className="space-y-8">
      {brandOpts.length > 1 && (
        <fieldset>
          <legend className={`${label} mb-2 text-steel`}>Brand</legend>
          {brandOpts.map((b) => (
            <Check
              key={b.id}
              checked={!!q.brand?.includes(b.slug)}
              onChange={() => toggleIn("brand", b.slug)}
            >
              {b.name}
            </Check>
          ))}
        </fieldset>
      )}
      {mountOpts.length > 0 && (
        <fieldset>
          <legend className={`${label} mb-2 text-steel`}>Mount</legend>
          {mountOpts.map((m) => (
            <Check key={m.id} checked={!!q.mount?.includes(m.id)} onChange={() => toggleIn("mount", m.id)}>
              {m.name}
            </Check>
          ))}
        </fieldset>
      )}
      {sensorOpts.length > 1 && (
        <fieldset>
          <legend className={`${label} mb-2 text-steel`}>Sensor</legend>
          {sensorOpts.map((s) => (
            <Check key={s} checked={!!q.sensor?.includes(s)} onChange={() => toggleIn("sensor", s)}>
              {sensorLabel[s]}
            </Check>
          ))}
        </fieldset>
      )}
      <fieldset>
        <legend className={`${label} mb-2 text-steel`}>Price</legend>
        {PRICE_BANDS.map(([name, min, max]) => {
          const on = q.minPrice === min && q.maxPrice === max;
          return (
            <Check
              key={name}
              checked={on}
              onChange={() => {
                const next = new URLSearchParams(sp.toString());
                next.delete("min");
                next.delete("max");
                if (!on) {
                  if (min) next.set("min", String(min));
                  if (max) next.set("max", String(max));
                }
                router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
              }}
            >
              {name}
            </Check>
          );
        })}
      </fieldset>
      <fieldset>
        <legend className={`${label} mb-2 text-steel`}>Availability</legend>
        <Check checked={!!q.inStock} onChange={() => update("stock", q.inStock ? null : "1")}>
          In stock only
        </Check>
        {hasUsed &&
          (["new", "used"] as const).map((c) => (
            <Check
              key={c}
              checked={q.condition === c}
              onChange={() => update("condition", q.condition === c ? null : c)}
            >
              {c === "new" ? "New only" : "Used only"}
            </Check>
          ))}
      </fieldset>
      {active > 0 && (
        <button
          type="button"
          onClick={() => router.replace(pathname, { scroll: false })}
          className={`${label} text-bone underline underline-offset-4`}
        >
          Clear {active} filter{active > 1 ? "s" : ""}
        </button>
      )}
    </div>
  );

  const actions = (p: ProductListing) => {
    const on = compare.some((c) => c.id === p.id);
    const full = !on && compare.length >= COMPARE_MAX;
    return (
      <>
        <label
          className={cn(
            label,
            "flex min-h-9 items-center gap-2 text-steel",
            full ? "opacity-40" : "cursor-pointer hover:text-bone",
          )}
        >
          <input
            type="checkbox"
            checked={on}
            disabled={full}
            onChange={() => toggleCompare({ id: p.id, slug: p.slug, name: p.name, categoryId: p.categoryId })}
            className="size-4 accent-[var(--signal)]"
          />
          Compare
        </label>
        <button
          type="button"
          onClick={() => setQuick(p)}
          className={`${label} ml-auto min-h-9 text-steel hover:text-bone`}
        >
          Quick view
        </button>
      </>
    );
  };

  return (
    <div className="grid grid-cols-12 gap-x-6">
      <aside className="col-span-12 lg:col-span-3" aria-label="Filters">
        <button
          type="button"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen((o) => !o)}
          className={`${label} mb-6 flex min-h-11 w-full items-center justify-between border border-rule px-4 lg:hidden`}
        >
          Filters {active > 0 && `(${active})`} <span aria-hidden>{filtersOpen ? "-" : "+"}</span>
        </button>
        <div className={cn("lg:sticky lg:top-24 lg:block", filtersOpen ? "block pb-8" : "hidden")}>
          {filters}
        </div>
      </aside>

      <div className="col-span-12 lg:col-span-9">
        <div className="mb-8 flex flex-wrap items-center gap-4 border-b border-rule pb-4">
          <p className={`${label} text-steel tabular-nums`} aria-live="polite">
            {results.length} {results.length === 1 ? "item" : "items"}
          </p>
          <label className={`${label} ml-auto flex items-center gap-2 text-steel`}>
            Sort
            <select
              value={q.sort}
              onChange={(e) => update("sort", e.target.value === "featured" ? null : e.target.value)}
              className="min-h-9 rounded-xs border border-rule bg-ink px-2 font-mono text-[0.75rem] text-bone"
            >
              {SORTS.map(([v, n]) => (
                <option key={v} value={v}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <div className="flex" role="group" aria-label="View">
            {(["grid", "list"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                aria-label={`${v} view`}
                onClick={() => update("view", v === "grid" ? null : v)}
                className={cn(
                  "inline-flex size-9 items-center justify-center border border-rule",
                  view === v ? "bg-graphite-2 text-bone" : "text-steel hover:text-bone",
                )}
              >
                {v === "grid" ? (
                  <LayoutGrid className="size-4" strokeWidth={1.5} />
                ) : (
                  <List className="size-4" strokeWidth={1.5} />
                )}
              </button>
            ))}
          </div>
        </div>

        {results.length === 0 ? (
          <div className="border border-rule p-10">
            <p className="font-display text-2xl font-semibold">Nothing matches all of that.</p>
            <p className="mt-2 text-bone/70">
              Loosen a filter, or WhatsApp us: we can usually source it within a week.
            </p>
          </div>
        ) : view === "grid" ? (
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((p) => (
              <li key={p.id} className="flex">
                <ProductCard product={p} now={now} actions={actions(p)} className="w-full" />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="border-t border-rule">
            {results.map((p) => (
              <li
                key={p.id}
                className="group relative grid grid-cols-[96px_1fr] gap-4 border-b border-rule py-4 sm:grid-cols-[160px_1fr_auto] sm:gap-6"
              >
                <ProductSchematic product={{ ...p, mountName: p.mount?.name }} />
                <div className="min-w-0">
                  <p className={`${label} text-steel`}>{p.brand.name}</p>
                  <Link
                    href={`/product/${p.slug}`}
                    className="mt-1 block font-medium after:absolute after:inset-0"
                  >
                    {p.name}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-[0.9375rem] text-bone/70">{p.pitch}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.mount && <Tag>{p.mount.name}</Tag>}
                    {p.sensor && <Tag>{sensorLabel[p.sensor]}</Tag>}
                  </div>
                  <div className="relative z-10 mt-3 flex gap-4 sm:hidden">{actions(p)}</div>
                </div>
                <div className="col-span-2 flex flex-col items-start gap-3 sm:col-span-1 sm:items-end">
                  {p.variants[0] && (
                    <PriceBlock
                      price={p.variants[0].price}
                      now={now}
                      priceOnRequest={p.priceOnRequest}
                      className="sm:text-right"
                    />
                  )}
                  <div className="relative z-10 hidden gap-4 sm:flex">{actions(p)}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <QuickView product={quick} now={now} onClose={() => setQuick(null)} />
    </div>
  );
}
