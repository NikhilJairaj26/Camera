import { repo } from "@/lib/repo";
import { NavBar } from "./NavBar";

export async function Nav() {
  const [categories, products] = await Promise.all([
    repo.catalog.listCategories(),
    repo.catalog.listProducts(),
  ]);
  return (
    <NavBar
      categories={categories.map((c) => ({
        slug: c.slug,
        name: c.name,
        count: products.filter((p) => p.categoryId === c.id).length,
        brands: [...new Set(products.filter((p) => p.categoryId === c.id).map((p) => p.brand.name))],
      }))}
    />
  );
}
