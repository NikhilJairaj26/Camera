import type { ProductListing } from "@/lib/data/schemas";
import type { ProductQuery, Repo } from "../types";
import heroManifest from "@/mock/hero-manifest.json";
import { filterProducts } from "@/lib/catalog";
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

export function queryProducts(db: Db, q: ProductQuery = {}): ProductListing[] {
  const published = db.products.filter((p) => p.status === "published").map((p) => join(db, p));
  return filterProducts(published, q);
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
    listQA: async (categoryId) => (await getDb()).qa.filter((x) => x.categoryId === categoryId),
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
