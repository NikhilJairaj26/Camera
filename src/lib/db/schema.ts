// Postgres schema (Drizzle). Mirrors src/lib/data/schemas.ts: keys, filters and statuses are columns; nested shapes
// that are always read whole (specs, media, line items...) are typed jsonb. `pos` keeps the seed's display order.
// Relative imports only: this file is also loaded by Node scripts (seed, drizzle-kit) without the "@/" alias.
import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type * as T from "../data/schemas.ts";

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "string" });
const pos = () => integer("pos").notNull().default(0);

export const sensor = pgEnum("sensor", ["full-frame", "aps-c", "m43", "medium-format", "1-inch"]);
export const condition = pgEnum("condition", ["new", "used"]);
export const usedGrade = pgEnum("used_grade", ["A", "B", "C"]);
export const productStatus = pgEnum("product_status", ["draft", "published", "scheduled"]);
export const priceSource = pgEnum("price_source", ["manual", "csv", "sync"]);
export const compatAf = pgEnum("compat_af", ["full", "limited", "manual"]);
export const shootType = pgEnum("shoot_type", ["wedding", "wildlife", "cinema", "travel", "astro", "street"]);
export const kitBudget = pgEnum("kit_budget", ["starter", "pro", "flagship"]);
export const orderStatus = pgEnum("order_status", ["new", "paid", "packed", "shipped", "delivered", "cancelled"]);
export const quoteStatus = pgEnum("quote_status", ["new", "replied", "won", "lost"]);
export const rentalStatus = pgEnum("rental_status", ["requested", "confirmed", "out", "returned", "cancelled"]);
export const tradeInCondition = pgEnum("trade_in_condition", ["like-new", "good", "fair", "worn"]);
export const tradeInStatus = pgEnum("trade_in_status", ["new", "inspecting", "offered", "accepted", "declined"]);
export const homeSectionType = pgEnum("home_section_type", [
  "hero",
  "shootBy",
  "featured",
  "newArrivals",
  "brands",
  "shotOn",
  "kitTeaser",
  "trust",
]);
export const userRole = pgEnum("user_role", ["owner", "staff", "editor"]);

// ---------------------------------------------------------------- catalogue
export const brands = pgTable("brands", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  story: text("story"),
  authorised: boolean("authorised").notNull(),
  pos: pos(),
});

export const mounts = pgTable("mounts", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  brandIds: jsonb("brand_ids").$type<string[]>().notNull(),
  pos: pos(),
});

export const mountCompat = pgTable(
  "mount_compat",
  {
    lensMountId: text("lens_mount_id").notNull().references(() => mounts.id, { onDelete: "cascade" }),
    bodyMountId: text("body_mount_id").notNull().references(() => mounts.id, { onDelete: "cascade" }),
    adapter: text("adapter"),
    af: compatAf("af").notNull(),
    pos: pos(),
  },
  (t) => [primaryKey({ columns: [t.lensMountId, t.bodyMountId] })],
);

export const specTemplates = pgTable("spec_templates", {
  id: text("id").primaryKey(),
  fields: jsonb("fields").$type<T.SpecField[]>().notNull(),
  pos: pos(),
});

export const categories = pgTable("categories", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  specTemplateId: text("spec_template_id").notNull().references(() => specTemplates.id),
  parentId: text("parent_id"),
  renderImage: jsonb("render_image").$type<T.MediaRef>(),
  pos: pos(),
});

export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    brandId: text("brand_id").notNull().references(() => brands.id),
    categoryId: text("category_id").notNull().references(() => categories.id),
    mountId: text("mount_id").references(() => mounts.id),
    sensor: sensor("sensor"),
    condition: condition("condition").notNull(),
    usedGrade: usedGrade("used_grade"),
    shutterCount: integer("shutter_count"),
    warrantyMonths: integer("warranty_months"),
    pitch: text("pitch").notNull(),
    description: text("description").notNull(),
    specs: jsonb("specs").$type<T.Product["specs"]>().notNull(),
    inTheBox: jsonb("in_the_box").$type<string[]>().notNull(),
    accentColor: text("accent_color"),
    showOnHome: boolean("show_on_home").notNull(),
    featured: boolean("featured").notNull(),
    isNew: boolean("is_new").notNull(),
    rentable: jsonb("rentable").$type<NonNullable<T.Product["rentable"]>>(),
    priceOnRequest: boolean("price_on_request").notNull(),
    status: productStatus("status").notNull(),
    publishAt: ts("publish_at"),
    media: jsonb("media").$type<T.Product["media"]>().notNull(),
    pairings: jsonb("pairings").$type<string[]>().notNull(),
    seo: jsonb("seo").$type<NonNullable<T.Product["seo"]>>(),
    createdAt: ts("created_at").notNull(),
    updatedAt: ts("updated_at").notNull(),
    pos: pos(),
  },
  (t) => [index("products_category_idx").on(t.categoryId), index("products_status_idx").on(t.status)],
);

export const variants = pgTable(
  "variants",
  {
    id: text("id").primaryKey(),
    productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    sku: text("sku").notNull().unique(),
    label: text("label").notNull(),
    stock: integer("stock").notNull(),
    pos: pos(),
  },
  (t) => [index("variants_product_idx").on(t.productId)],
);

// Whole rupees (INR has no paise on this store's prices).
export const prices = pgTable("prices", {
  variantId: text("variant_id").primaryKey().references(() => variants.id, { onDelete: "cascade" }),
  price: integer("price").notNull(),
  mrp: integer("mrp"),
  sale: jsonb("sale").$type<NonNullable<T.Price["sale"]>>(),
  cost: integer("cost"), // admin only, never sent to the storefront
  verifiedAt: ts("verified_at").notNull(),
  source: priceSource("source").notNull(),
  locked: boolean("locked"),
});

// Written by the prices_history trigger (see the custom migration), never by app code.
export const priceHistory = pgTable(
  "price_history",
  {
    id: serial("id").primaryKey(),
    variantId: text("variant_id").notNull().references(() => variants.id, { onDelete: "cascade" }),
    price: integer("price").notNull(),
    at: ts("at").notNull().default(sql`now()`),
    source: priceSource("source").notNull(),
  },
  (t) => [index("price_history_variant_idx").on(t.variantId, t.at)],
);

// ---------------------------------------------------------------- content
export const kits = pgTable("kits", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  shootType: shootType("shoot_type").notNull(),
  budget: kitBudget("budget").notNull(),
  productIds: jsonb("product_ids").$type<string[]>().notNull(),
  note: text("note").notNull(),
  pos: pos(),
});

export const journalPosts = pgTable("journal_posts", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  cover: jsonb("cover").$type<T.MediaRef>().notNull(),
  body: jsonb("body").$type<unknown>().notNull(),
  productIds: jsonb("product_ids").$type<string[]>().notNull(),
  publishedAt: ts("published_at").notNull(),
  pos: pos(),
});

export const homeSections = pgTable("home_sections", {
  id: text("id").primaryKey(),
  type: homeSectionType("type").notNull(),
  enabled: boolean("enabled").notNull(),
  order: integer("order").notNull(),
  config: jsonb("config").$type<Record<string, unknown>>().notNull(),
});

export const shootPages = pgTable("shoot_pages", {
  slug: shootType("slug").primaryKey(),
  name: text("name").notNull(),
  line: text("line").notNull(),
  intro: text("intro").notNull(),
  pos: pos(),
});

export const shotOn = pgTable("shot_on", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  cameraId: text("camera_id").notNull(),
  lensId: text("lens_id").notNull(),
  exif: jsonb("exif").$type<T.ShotOn["exif"]>().notNull(),
  photographer: text("photographer").notNull(),
  image: jsonb("image").$type<T.MediaRef>(),
  pos: pos(),
});

export const qa = pgTable("qa", {
  id: serial("id").primaryKey(),
  categoryId: text("category_id").notNull(),
  q: text("q").notNull(),
  a: text("a").notNull(),
  pos: pos(),
});

export const credits = pgTable("credits", {
  id: serial("id").primaryKey(),
  asset: text("asset").notNull(),
  author: text("author").notNull(),
  url: text("url").notNull(),
  license: text("license").notNull(),
  pos: pos(),
});

// ---------------------------------------------------------------- commerce
type Customer = T.Order["customer"];
type LineItems = T.Order["items"];

export const orders = pgTable("orders", {
  id: text("id").primaryKey(),
  number: text("number").notNull().unique(),
  customer: jsonb("customer").$type<Customer>().notNull(),
  items: jsonb("items").$type<LineItems>().notNull(),
  totals: jsonb("totals").$type<T.Order["totals"]>().notNull(),
  status: orderStatus("status").notNull(),
  createdAt: ts("created_at").notNull(),
  pos: pos(),
});

export const quotes = pgTable("quotes", {
  id: text("id").primaryKey(),
  customer: jsonb("customer").$type<Customer>().notNull(),
  items: jsonb("items").$type<LineItems>().notNull(),
  message: text("message").notNull(),
  status: quoteStatus("status").notNull(),
  createdAt: ts("created_at").notNull(),
  pos: pos(),
});

export const rentals = pgTable("rentals", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull().references(() => products.id),
  from: ts("from").notNull(),
  to: ts("to").notNull(),
  customer: jsonb("customer").$type<Customer>().notNull(),
  deposit: integer("deposit").notNull(),
  status: rentalStatus("status").notNull(),
  pos: pos(),
});

export const tradeIns = pgTable("trade_ins", {
  id: text("id").primaryKey(),
  customer: jsonb("customer").$type<Customer>().notNull(),
  item: text("item").notNull(),
  condition: tradeInCondition("condition").notNull(),
  photos: jsonb("photos").$type<string[]>().notNull(),
  estimate: jsonb("estimate").$type<[number, number]>().notNull(),
  status: tradeInStatus("status").notNull(),
  pos: pos(),
});

// ---------------------------------------------------------------- settings + people
export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1), // single row
  data: jsonb("data").$type<T.SiteSettings>().notNull(),
});

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: userRole("role").notNull(),
  pos: pos(),
});
