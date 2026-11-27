import type { SearchDoc } from "@/components/store/SearchOverlay";
import { repo } from "@/lib/repo";

/** Static search index, fetched by the overlay on first open instead of shipping in every page. */
export async function GET() {
  const [products, brands, journal, categories] = await Promise.all([
    repo.catalog.listProducts(),
    repo.catalog.listBrands(),
    repo.content.listJournal(),
    repo.catalog.listCategories(),
  ]);
  const docs: SearchDoc[] = [
    ...products.map((p) => ({
      kind: "Product" as const,
      title: p.name,
      sub: `${categories.find((c) => c.id === p.categoryId)?.name ?? ""} / ${p.pitch}`,
      href: `/product/${p.slug}`,
      keywords: [p.brand.name, p.mount?.name, p.sensor, ...Object.values(p.specs).map(String)].join(" "),
    })),
    ...brands.map((b) => ({
      kind: "Brand" as const,
      title: b.name,
      sub: b.authorised ? "Authorised dealer" : "In stock",
      href: `/brands/${b.slug}`,
      keywords: "",
    })),
    ...journal.map((j) => ({
      kind: "Journal" as const,
      title: j.title,
      sub: j.excerpt,
      href: `/journal/${j.slug}`,
      keywords: "",
    })),
  ];
  return Response.json(docs);
}
