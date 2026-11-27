import type { ProductListing } from "@/lib/data/schemas";
import type { ProductQuery, Repo } from "../types";
import heroManifest from "@/mock/hero-manifest.json";
import { getDb } from "./db";

type Db = Awaited<ReturnType<typeof getDb>>;

function join(db: Db, p: Db["products"][number]): ProductListing {
  return {
    ...p,
    brand: db.brands.find((b) => b.id === p.brandId)!,
    mount: db.mounts.find((m) => m.id === p.mountId),
    variants: db.variants
      .filter((v) => v.productId === p.id)
      .map((v) => ({ ...v, price: db.prices.find((x) => x.variantId === v.id)! })),
  };
}

const basePrice = (p: ProductListing) => p.variants[0]?.price.price ?? 0;

export function queryProducts(db: Db, q: ProductQuery = {}): ProductListing[] {
  let list = db.products.filter((p) => p.status === "published").map((p) => join(db, p));
  if (q.ids) list = q.ids.map((id) => list.find((p) => p.id === id)).filter((p) => p !== undefined);
  if (q.category) list = list.filter((p) => p.categoryId === q.category);
  if (q.brand?.length) list = list.filter((p) => q.brand!.includes(p.brand.slug));
  if (q.mount?.length) list = list.filter((p) => p.mountId && q.mount!.includes(p.mountId));
  if (q.sensor?.length) list = list.filter((p) => p.sensor && q.sensor!.includes(p.sensor));
  if (q.condition) list = list.filter((p) => p.condition === q.condition);
  if (q.inStock) list = list.filter((p) => p.variants.some((v) => v.stock > 0));
  if (q.featured) list = list.filter((p) => p.featured);
  if (q.isNew) list = list.filter((p) => p.isNew);
  if (q.rentable) list = list.filter((p) => p.rentable);
  if (q.minPrice != null) list = list.filter((p) => basePrice(p) >= q.minPrice!);
  if (q.maxPrice != null) list = list.filter((p) => basePrice(p) <= q.maxPrice!);
  const sorts: Record<NonNullable<ProductQuery["sort"]>, (a: ProductListing, b: ProductListing) => number> = {
    featured: (a, b) => Number(b.featured) - Number(a.featured),
    "price-asc": (a, b) => basePrice(a) - basePrice(b),
    "price-desc": (a, b) => basePrice(b) - basePrice(a),
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  };
  if (q.sort) list = [...list].sort(sorts[q.sort]);
  return q.limit ? list.slice(0, q.limit) : list;
}

const readOnly = (): never => {
  throw new Error(
    "Mock repo is read-only on the server; admin writes arrive in M7 (persisted client store).",
  );
};

export const mockRepo: Repo = {
  catalog: {
    listProducts: async (q) => queryProducts(await getDb(), q),
    getProduct: async (slug) => {
      const db = await getDb();
      const p = db.products.find((x) => x.slug === slug);
      return p ? join(db, p) : null;
    },
    listCategories: async () => (await getDb()).categories,
    getCategory: async (slug) => (await getDb()).categories.find((c) => c.slug === slug) ?? null,
    getSpecTemplate: async (id) => (await getDb()).specTemplates.find((t) => t.id === id) ?? null,
    listBrands: async () => (await getDb()).brands,
    listMounts: async () => (await getDb()).mounts,
    listMountCompat: async () => (await getDb()).mountCompat,
  },
  prices: {
    list: async () => (await getDb()).prices,
    getPrice: async (variantId) => (await getDb()).prices.find((p) => p.variantId === variantId) ?? null,
    history: async (variantId) => (await getDb()).priceHistory.filter((h) => h.variantId === variantId),
    update: async () => readOnly(),
    bulkUpdate: async () => readOnly(),
  },
  content: {
    listKits: async () => (await getDb()).kits,
    listJournal: async () => (await getDb()).journal,
    getJournalPost: async (slug) => (await getDb()).journal.find((j) => j.slug === slug) ?? null,
    listHomeSections: async () => [...(await getDb()).homeSections].sort((a, b) => a.order - b.order),
    listCredits: async () => (await getDb()).credits,
    listShootTypes: async () => (await getDb()).shootTypes,
    listShotOn: async () => (await getDb()).shotOn,
    getHeroManifest: async () => heroManifest as Awaited<ReturnType<Repo["content"]["getHeroManifest"]>>,
  },
  commerce: {
    listOrders: async () => (await getDb()).orders,
    listQuotes: async () => (await getDb()).quotes,
    listRentals: async () => (await getDb()).rentals,
    listTradeIns: async () => (await getDb()).tradeIns,
  },
  settings: {
    getSettings: async () => (await getDb()).settings,
    listUsers: async () => (await getDb()).users,
    now: async () => (await getDb()).now,
  },
};
