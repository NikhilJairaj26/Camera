// Shared read logic for every repo implementation: each one only has to load a Snapshot (mock: seed JSON,
// db: Postgres) and supply its price writes. Same query code on both sides = same results on both sides.
import type * as T from "@/lib/data/schemas";
import { filterProducts } from "@/lib/catalog";
import type { PriceRepo, ProductQuery, Repo } from "./types";

export type Snapshot = {
  /** Reference "now" the snapshot was read at (see SettingsRepo.now). */
  now: number;
  brands: T.Brand[];
  categories: T.Category[];
  credits: T.Credit[];
  homeSections: T.HomeSection[];
  journal: T.JournalPost[];
  kits: T.Kit[];
  mountCompat: T.MountCompat[];
  mounts: T.Mount[];
  orders: T.Order[];
  priceHistory: T.PriceHistory[];
  prices: T.Price[];
  products: T.Product[];
  qa: T.QA[];
  quotes: T.Quote[];
  rentals: T.Rental[];
  settings: T.SiteSettings;
  shootTypes: T.ShootPage[];
  shotOn: T.ShotOn[];
  specTemplates: T.SpecTemplate[];
  tradeIns: T.TradeIn[];
  users: T.User[];
  variants: T.Variant[];
};

type HeroManifest = Awaited<ReturnType<Repo["content"]["getHeroManifest"]>>;

function join(db: Snapshot, p: T.Product): T.ProductListing {
  return {
    ...p,
    brand: db.brands.find((b) => b.id === p.brandId)!,
    mount: db.mounts.find((m) => m.id === p.mountId),
    variants: db.variants
      .filter((v) => v.productId === p.id)
      .map((v) => ({ ...v, price: db.prices.find((x) => x.variantId === v.id)! })),
  };
}

export function queryProducts(db: Snapshot, q: ProductQuery = {}): T.ProductListing[] {
  const published = db.products.filter((p) => p.status === "published").map((p) => join(db, p));
  return filterProducts(published, q);
}

export function makeRepo(
  load: () => Promise<Snapshot>,
  writes: Pick<PriceRepo, "update" | "bulkUpdate">,
  heroManifest: HeroManifest,
): Repo {
  return {
    catalog: {
      listProducts: async (q) => queryProducts(await load(), q),
      getProduct: async (slug) => {
        const db = await load();
        const p = db.products.find((x) => x.slug === slug);
        return p ? join(db, p) : null;
      },
      listCategories: async () => (await load()).categories,
      getCategory: async (slug) => (await load()).categories.find((c) => c.slug === slug) ?? null,
      getSpecTemplate: async (id) => (await load()).specTemplates.find((t) => t.id === id) ?? null,
      listBrands: async () => (await load()).brands,
      listMounts: async () => (await load()).mounts,
      listMountCompat: async () => (await load()).mountCompat,
    },
    prices: {
      list: async () => (await load()).prices,
      getPrice: async (variantId) => (await load()).prices.find((p) => p.variantId === variantId) ?? null,
      history: async (variantId) => (await load()).priceHistory.filter((h) => h.variantId === variantId),
      ...writes,
    },
    content: {
      listKits: async () => (await load()).kits,
      listJournal: async () => (await load()).journal,
      getJournalPost: async (slug) => (await load()).journal.find((j) => j.slug === slug) ?? null,
      listHomeSections: async () => [...(await load()).homeSections].sort((a, b) => a.order - b.order),
      listCredits: async () => (await load()).credits,
      listShootTypes: async () => (await load()).shootTypes,
      listShotOn: async () => (await load()).shotOn,
      listQA: async (categoryId) => (await load()).qa.filter((x) => x.categoryId === categoryId),
      // the hero sequence is a build artefact of `npm run frames`, not content: same file for every repo
      getHeroManifest: async () => heroManifest,
    },
    commerce: {
      listOrders: async () => (await load()).orders,
      listQuotes: async () => (await load()).quotes,
      listRentals: async () => (await load()).rentals,
      listTradeIns: async () => (await load()).tradeIns,
    },
    settings: {
      getSettings: async () => (await load()).settings,
      listUsers: async () => (await load()).users,
      now: async () => (await load()).now,
    },
  };
}
