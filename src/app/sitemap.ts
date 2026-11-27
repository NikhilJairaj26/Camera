import type { MetadataRoute } from "next";
import { repo } from "@/lib/repo";

const BASE = "https://camera-store-prototype.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, journal, brands, shoot] = await Promise.all([
    repo.catalog.listProducts(),
    repo.catalog.listCategories(),
    repo.content.listJournal(),
    repo.catalog.listBrands(),
    repo.content.listShootTypes(),
  ]);
  const paths = [
    "",
    "/shop",
    "/kit-builder",
    "/mount-finder",
    "/compare",
    "/rentals",
    "/used",
    "/trade-in",
    "/journal",
    "/about",
    "/contact",
    "/brands",
    ...categories.map((c) => `/shop/${c.slug}`),
    ...products.map((p) => `/product/${p.slug}`),
    ...journal.map((j) => `/journal/${j.slug}`),
    ...brands.map((b) => `/brands/${b.slug}`),
    ...shoot.map((s) => `/shoot/${s.slug}`),
  ];
  return paths.map((p) => ({ url: BASE + p }));
}
