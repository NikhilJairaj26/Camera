"use client";
import { X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Category, ProductListing, SpecField, SpecTemplate } from "@/lib/data/schemas";
import { cn } from "@/lib/cn";
import { COMPARE_MAX, useShop } from "@/lib/store/shop";
import { Button } from "@/components/ui/Button";
import { PriceBlock } from "@/components/ui/PriceBlock";
import { ProductSchematic } from "../ProductSchematic";

const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";
const fmt = (f: SpecField, v: unknown) =>
  v === undefined ? "—" : typeof v === "boolean" ? (v ? "Yes" : "No") : `${v}${f.unit ? ` ${f.unit}` : ""}`;

export function CompareView({
  products,
  categories,
  templates,
  now,
}: {
  products: ProductListing[];
  categories: Category[];
  templates: SpecTemplate[];
  now: number;
}) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [diffOnly, setDiffOnly] = useState(false);
  const [copied, setCopied] = useState(false);
  const setCompare = useShop((s) => s.set);
  const slugs = (sp.get("ids") ?? "").split(",").filter(Boolean).slice(0, COMPARE_MAX);
  const chosen = slugs.map((s) => products.find((p) => p.slug === s)).filter((p): p is ProductListing => !!p);

  const go = (next: ProductListing[]) => {
    setCompare({
      compare: next.map((p) => ({ id: p.id, slug: p.slug, name: p.name, categoryId: p.categoryId })),
    });
    router.replace(next.length ? `${pathname}?ids=${next.map((p) => p.slug).join(",")}` : pathname, {
      scroll: false,
    });
  };

  // spec rows: union of the chosen products' templates, in template order, grouped
  const fields: SpecField[] = [];
  for (const p of chosen) {
    const tpl = templates.find((t) => t.id === categories.find((c) => c.id === p.categoryId)?.specTemplateId);
    tpl?.fields
      .filter((f) => f.showInCompare)
      .forEach((f) => !fields.some((x) => x.key === f.key) && fields.push(f));
  }
  const differs = (f: SpecField) => new Set(chosen.map((p) => String(p.specs[f.key]))).size > 1;
  const rows = fields.filter(
    (f) => chosen.some((p) => p.specs[f.key] !== undefined) && (!diffOnly || differs(f)),
  );
  const groups = [...new Set(rows.map((f) => f.group))];
  const suggestions = products.filter(
    (p) => !chosen.some((c) => c.id === p.id) && (!chosen[0] || p.categoryId === chosen[0].categoryId),
  );
  const cols = `minmax(9rem,1fr) repeat(${Math.max(chosen.length, 1)}, minmax(12rem,1.4fr))`;

  return (
    <div className="paper min-h-screen pb-24">
      <div className="container-grid pt-12">
        <p className={`${label} opacity-60`}>Compare / up to {COMPARE_MAX}</p>
        <h1 className="mt-3 text-[2.75rem] font-semibold tracking-[-0.04em] md:text-[4.5rem]">
          Side by side.
        </h1>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {chosen.length < COMPARE_MAX && (
            <label className="flex items-center gap-2">
              <span className="sr-only">Add a product to compare</span>
              <select
                value=""
                onChange={(e) => {
                  const p = products.find((x) => x.id === e.target.value);
                  if (p) go([...chosen, p]);
                }}
                className="min-h-11 rounded-xs border border-paper-rule bg-paper px-3 text-[0.9375rem]"
              >
                <option value="">Add a product…</option>
                {suggestions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {chosen.length > 1 && (
            <label className={`${label} flex min-h-11 cursor-pointer items-center gap-2`}>
              <input
                type="checkbox"
                checked={diffOnly}
                onChange={(e) => setDiffOnly(e.target.checked)}
                className="size-4 accent-[var(--signal)]"
              />
              Highlight differences only
            </label>
          )}
          {chosen.length > 0 && (
            <Button
              variant="paper"
              className="ml-auto"
              onClick={async () => {
                await navigator.clipboard?.writeText(location.href).catch(() => {});
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? "Link copied" : "Share link"}
            </Button>
          )}
        </div>

        {chosen.length === 0 ? (
          <p className="mt-16 max-w-md text-lg opacity-80">
            Nothing picked yet. Tick Compare on any product in the{" "}
            <Link href="/shop" className="underline underline-offset-4">
              shop
            </Link>
            , or add one above.
          </p>
        ) : (
          <div className="mt-10 overflow-x-auto" data-lenis-prevent>
            <div className="min-w-max" role="table" aria-label="Product comparison">
              <div role="rowgroup" className="sticky top-16 z-10 bg-paper">
                <div
                  role="row"
                  className="grid border-b border-paper-ink pb-4"
                  style={{ gridTemplateColumns: cols }}
                >
                  <span role="columnheader" className="sr-only">
                    Specification
                  </span>
                  <span aria-hidden />
                  {chosen.map((p) => (
                    <div key={p.id} role="columnheader" className="relative pr-6">
                      <button
                        type="button"
                        onClick={() => go(chosen.filter((c) => c.id !== p.id))}
                        aria-label={`Remove ${p.name}`}
                        className="absolute top-0 right-2 inline-flex size-9 items-center justify-center opacity-60 hover:opacity-100"
                      >
                        <X className="size-4" />
                      </button>
                      <ProductSchematic
                        product={{ ...p, mountName: p.mount?.name }}
                        className="w-40 bg-transparent text-paper-ink"
                      />
                      <p className={`${label} mt-2 opacity-60`}>{p.brand.name}</p>
                      <Link href={`/product/${p.slug}`} className="block font-medium hover:underline">
                        {p.name}
                      </Link>
                      {p.variants[0] && (
                        <PriceBlock
                          price={p.variants[0].price}
                          now={now}
                          priceOnRequest={p.priceOnRequest}
                          className="mt-2"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
              {groups.map((g) => (
                <div role="rowgroup" key={g}>
                  <div role="row" className="border-b border-paper-rule pt-8 pb-2">
                    <span role="rowheader" className="font-display text-lg font-semibold">
                      {g}
                    </span>
                  </div>
                  {rows
                    .filter((f) => f.group === g)
                    .map((f) => {
                      const d = chosen.length > 1 && differs(f);
                      return (
                        <div
                          key={f.key}
                          role="row"
                          className="grid border-b border-paper-rule"
                          style={{ gridTemplateColumns: cols }}
                        >
                          <span role="rowheader" className="py-3 pr-4 opacity-70">
                            {f.label}
                          </span>
                          {chosen.map((p) => (
                            <span
                              key={p.id}
                              role="cell"
                              className={cn(
                                "py-3 pr-6 font-mono text-[0.875rem] tabular-nums",
                                d && "bg-[color-mix(in_srgb,var(--amber)_14%,transparent)]",
                              )}
                            >
                              {fmt(f, p.specs[f.key])}
                            </span>
                          ))}
                        </div>
                      );
                    })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
