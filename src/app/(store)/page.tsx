import { HeroSequence, type HeroCopy } from "@/components/motion/HeroSequence";
import { HomeSections } from "@/components/store/home/HomeSections";
import {
  Brands,
  Featured,
  KitTeaser,
  NewArrivals,
  ShootBy,
  ShotOn,
  Trust,
} from "@/components/store/home/Sections";
import { repo } from "@/lib/repo";

export default async function Home() {
  const [sections, products, kits, shootTypes, brands, shotOn, settings, manifest, now] = await Promise.all([
    repo.content.listHomeSections(),
    repo.catalog.listProducts(),
    repo.content.listKits(),
    repo.content.listShootTypes(),
    repo.catalog.listBrands(),
    repo.content.listShotOn(),
    repo.settings.getSettings(),
    repo.content.getHeroManifest(),
    repo.settings.now(),
  ]);
  const cfg = (t: string) => sections.find((s) => s.type === t)?.config ?? {};
  const fresh = products.filter((p) => p.condition === "new");
  const kit = kits.find((k) => k.slug === cfg("kitTeaser").kitSlug) ?? kits[0];

  return (
    <HomeSections
      sections={sections}
      nodes={{
        hero: <HeroSequence copy={cfg("hero") as HeroCopy} manifest={manifest} />,
        shootBy: <ShootBy shootTypes={shootTypes} kits={kits} products={products} />,
        featured: (
          <Featured
            products={fresh.filter((p) => p.featured).slice(0, 8)}
            now={now}
            title={String(cfg("featured").title ?? "Featured")}
          />
        ),
        newArrivals: (
          <NewArrivals
            products={[...fresh]
              .sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.createdAt.localeCompare(a.createdAt))
              .slice(0, 10)}
            now={now}
            title={String(cfg("newArrivals").title ?? "New arrivals")}
          />
        ),
        brands: <Brands brands={brands} products={products} />,
        shotOn: <ShotOn items={shotOn} products={products} />,
        kitTeaser: kit && <KitTeaser kit={kit} products={products} now={now} />,
        trust: <Trust settings={settings} />,
      }}
    />
  );
}
