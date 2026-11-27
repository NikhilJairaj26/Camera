// Pure, client-safe catalogue helpers shared by the mock repo and the shop browser.
import type { ProductListing, Sensor } from "@/lib/data/schemas";
import type { ProductQuery } from "@/lib/repo/types";

export const basePrice = (p: ProductListing) => p.variants[0]?.price.price ?? 0;
export const inStock = (p: ProductListing) => p.variants.some((v) => v.stock > 0);

export function filterProducts(list: ProductListing[], q: ProductQuery = {}): ProductListing[] {
  let out = list;
  if (q.ids) out = q.ids.map((id) => out.find((p) => p.id === id)).filter((p) => p !== undefined);
  if (q.category) out = out.filter((p) => p.categoryId === q.category);
  if (q.brand?.length) out = out.filter((p) => q.brand!.includes(p.brand.slug));
  if (q.mount?.length) out = out.filter((p) => p.mountId && q.mount!.includes(p.mountId));
  if (q.sensor?.length) out = out.filter((p) => p.sensor && q.sensor!.includes(p.sensor));
  if (q.condition) out = out.filter((p) => p.condition === q.condition);
  if (q.inStock) out = out.filter(inStock);
  if (q.featured) out = out.filter((p) => p.featured);
  if (q.isNew) out = out.filter((p) => p.isNew);
  if (q.rentable) out = out.filter((p) => p.rentable);
  if (q.minPrice != null) out = out.filter((p) => basePrice(p) >= q.minPrice!);
  if (q.maxPrice != null) out = out.filter((p) => basePrice(p) <= q.maxPrice!);
  const sorts: Record<NonNullable<ProductQuery["sort"]>, (a: ProductListing, b: ProductListing) => number> = {
    featured: (a, b) => Number(b.featured) - Number(a.featured) || Number(b.isNew) - Number(a.isNew),
    "price-asc": (a, b) => basePrice(a) - basePrice(b),
    "price-desc": (a, b) => basePrice(b) - basePrice(a),
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  };
  if (q.sort) out = [...out].sort(sorts[q.sort]);
  return q.limit ? out.slice(0, q.limit) : out;
}

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : undefined);
const num = (v: string | null) => (v && !Number.isNaN(Number(v)) ? Number(v) : undefined);

/** URL <-> query, so filters are shareable/deep-linkable. */
export function queryFromParams(sp: URLSearchParams): ProductQuery {
  return {
    brand: list(sp.get("brand")),
    mount: list(sp.get("mount")),
    sensor: list(sp.get("sensor")) as Sensor[] | undefined,
    condition: (sp.get("condition") as ProductQuery["condition"]) ?? undefined,
    inStock: sp.get("stock") === "1" || undefined,
    minPrice: num(sp.get("min")),
    maxPrice: num(sp.get("max")),
    sort: (sp.get("sort") as ProductQuery["sort"]) ?? "featured",
  };
}
