import type { Metadata } from "next";
import { Brands } from "@/components/store/home/Sections";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Brands" };

export default async function BrandsPage() {
  const [brands, products] = await Promise.all([repo.catalog.listBrands(), repo.catalog.listProducts()]);
  return (
    <div className="pt-16">
      <h1 className="sr-only">Brands</h1>
      <Brands brands={brands} products={products} />
    </div>
  );
}
