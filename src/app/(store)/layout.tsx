import { ApertureTransition } from "@/components/motion/ApertureTransition";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ViewfinderHUD } from "@/components/motion/ViewfinderHUD";
import { CartDrawer } from "@/components/store/CartDrawer";
import { CatalogProvider, type VariantInfo } from "@/components/store/CatalogProvider";
import { CompareTray } from "@/components/store/CompareTray";
import { Footer } from "@/components/store/Footer";
import { Nav } from "@/components/store/Nav";
import { SearchOverlay, type SearchDoc } from "@/components/store/SearchOverlay";
import { WhatsAppButton } from "@/components/store/WhatsAppButton";
import { repo } from "@/lib/repo";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [settings, products, brands, journal, categories, now] = await Promise.all([
    repo.settings.getSettings(),
    repo.catalog.listProducts(),
    repo.catalog.listBrands(),
    repo.content.listJournal(),
    repo.catalog.listCategories(),
    repo.settings.now(),
  ]);
  const variants: Record<string, VariantInfo> = Object.fromEntries(
    products.flatMap((p) =>
      p.variants.map((v) => [
        v.id,
        {
          variantId: v.id,
          productId: p.id,
          slug: p.slug,
          name: p.name,
          label: v.label,
          categoryId: p.categoryId,
          price: v.price,
          stock: v.stock,
        },
      ]),
    ),
  );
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
  return (
    <CatalogProvider value={{ variants, settings, now }}>
      <a
        href="#main"
        className="fixed top-2 left-2 z-[110] -translate-y-20 bg-bone px-4 py-3 font-mono text-[0.75rem] tracking-[0.08em] text-ink uppercase focus:translate-y-0"
      >
        Skip to content
      </a>
      <SmoothScroll />
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <CompareTray />
      <SearchOverlay docs={docs} />
      <WhatsAppButton number={settings.whatsapp} />
      <ViewfinderHUD />
      <CartDrawer />
      <ApertureTransition />
    </CatalogProvider>
  );
}
