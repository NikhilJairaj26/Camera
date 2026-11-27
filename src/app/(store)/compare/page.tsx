import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareView } from "@/components/store/tools/CompareView";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Compare" };

export default async function Compare() {
  const [products, categories, now] = await Promise.all([
    repo.catalog.listProducts(),
    repo.catalog.listCategories(),
    repo.settings.now(),
  ]);
  const templates = await Promise.all(categories.map((c) => repo.catalog.getSpecTemplate(c.specTemplateId)));
  return (
    <div className="pt-16">
      <Suspense
        fallback={
          <div className="container-grid min-h-[60vh] pt-8 font-mono text-[0.75rem] text-steel uppercase">
            Loading comparison…
          </div>
        }
      >
        <CompareView
          products={products}
          categories={categories}
          templates={templates.filter((t) => t !== null)}
          now={now}
        />
      </Suspense>
    </div>
  );
}
