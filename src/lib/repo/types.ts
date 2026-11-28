// Repository contracts. UI depends on these only; Phase 2 swaps the mock impl for Postgres.
import type {
  Brand,
  Category,
  Credit,
  HomeSection,
  JournalPost,
  Kit,
  Mount,
  MountCompat,
  Order,
  Price,
  PriceHistory,
  Product,
  ProductListing,
  QA,
  Quote,
  Rental,
  Sensor,
  ShootPage,
  ShotOn,
  SiteSettings,
  SpecTemplate,
  TradeIn,
  User,
} from "@/lib/data/schemas";

export type ProductQuery = {
  category?: string; // slug
  brand?: string[]; // slugs
  mount?: string[];
  sensor?: Sensor[];
  condition?: Product["condition"];
  inStock?: boolean;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  isNew?: boolean;
  rentable?: boolean;
  ids?: string[];
  sort?: "featured" | "price-asc" | "price-desc" | "newest";
  limit?: number;
};

export interface CatalogRepo {
  listProducts(q?: ProductQuery): Promise<ProductListing[]>;
  getProduct(slug: string): Promise<ProductListing | null>;
  listCategories(): Promise<Category[]>;
  getCategory(slug: string): Promise<Category | null>;
  getSpecTemplate(id: string): Promise<SpecTemplate | null>;
  listBrands(): Promise<Brand[]>;
  listMounts(): Promise<Mount[]>;
  listMountCompat(): Promise<MountCompat[]>;
}

export interface PriceRepo {
  list(): Promise<Price[]>;
  getPrice(variantId: string): Promise<Price | null>;
  history(variantId: string): Promise<PriceHistory[]>;
  update(variantId: string, patch: Partial<Omit<Price, "variantId">>): Promise<Price>;
  bulkUpdate(rows: { variantId: string; price: number; mrp?: number }[], source?: Price["source"]): Promise<Price[]>;
}

export interface ContentRepo {
  listKits(): Promise<Kit[]>;
  listJournal(): Promise<JournalPost[]>;
  getJournalPost(slug: string): Promise<JournalPost | null>;
  listHomeSections(): Promise<HomeSection[]>;
  listCredits(): Promise<Credit[]>;
  listShootTypes(): Promise<ShootPage[]>;
  listShotOn(): Promise<ShotOn[]>;
  listQA(categoryId: string): Promise<QA[]>;
  /** Hero image-sequence manifest, or null while the TEMP procedural sequence is used. */
  getHeroManifest(): Promise<{
    frames: number;
    pattern: string;
    sizes: number[];
    formats: string[];
    /** per-frame label anchor positions (exported from Blender), relative to /renders/hero/ */
    labels?: string;
    poster?: string;
    /** label visibility as scroll progress: fade in a..b, hold b..c, fade out c..d */
    labelWindow?: [number, number, number, number];
  } | null>;
}

export interface CommerceRepo {
  listOrders(): Promise<Order[]>;
  listQuotes(): Promise<Quote[]>;
  listRentals(): Promise<Rental[]>;
  listTradeIns(): Promise<TradeIn[]>;
}

export interface SettingsRepo {
  getSettings(): Promise<SiteSettings>;
  listUsers(): Promise<User[]>;
  /** Reference "now" the data was read at. Pass to formatAgo so stamps stay deterministic per render. */
  now(): Promise<number>;
}

/** Phase 3 billing sync (Tally / Zoho / Busy). */
export interface PriceSource {
  fetchPrices(): Promise<{ sku: string; price: number; stock: number }[]>;
}

export type Repo = {
  catalog: CatalogRepo;
  prices: PriceRepo;
  content: ContentRepo;
  commerce: CommerceRepo;
  settings: SettingsRepo;
};
