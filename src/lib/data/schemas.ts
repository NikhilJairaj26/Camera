// Source of truth for data shapes: docs/DATA_MODEL.md. Types are inferred from these schemas.
import { z } from "zod";

const id = z.string().min(1);
const iso = z.iso.datetime();

export const MediaRef = z.object({
  id,
  url: z.string(),
  alt: z.string(),
  width: z.number().optional(),
  height: z.number().optional(),
  credit: z.object({ name: z.string(), url: z.string(), license: z.string() }).optional(),
});

export const Sensor = z.enum(["full-frame", "aps-c", "m43", "medium-format", "1-inch"]);

export const Product = z.object({
  id,
  slug: z.string(),
  name: z.string(),
  brandId: id,
  categoryId: id,
  mountId: id.optional(),
  sensor: Sensor.optional(),
  condition: z.enum(["new", "used"]),
  usedGrade: z.enum(["A", "B", "C"]).optional(),
  shutterCount: z.number().int().optional(),
  warrantyMonths: z.number().int().optional(),
  pitch: z.string(),
  description: z.string(),
  specs: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
  inTheBox: z.array(z.string()),
  accentColor: z.string().optional(),
  showOnHome: z.boolean(),
  featured: z.boolean(),
  isNew: z.boolean(),
  rentable: z.object({ perDay: z.number(), deposit: z.number() }).optional(),
  priceOnRequest: z.boolean(),
  status: z.enum(["draft", "published", "scheduled"]),
  publishAt: iso.optional(),
  media: z.object({
    images: z.array(MediaRef),
    spin360: z.array(MediaRef).optional(),
    model3d: MediaRef.optional(),
    samples: z.array(MediaRef).optional(),
  }),
  pairings: z.array(id),
  seo: z.object({ title: z.string().optional(), description: z.string().optional() }).optional(),
  createdAt: iso,
  updatedAt: iso,
});

export const Variant = z.object({
  id,
  productId: id,
  sku: z.string(),
  label: z.string(),
  stock: z.number().int(),
});

export const PriceSourceKind = z.enum(["manual", "csv", "sync"]);

export const Price = z.object({
  variantId: id,
  price: z.number(),
  mrp: z.number().optional(),
  sale: z.object({ price: z.number(), from: iso, to: iso }).optional(),
  cost: z.number().optional(), // admin only
  verifiedAt: iso,
  source: PriceSourceKind,
  locked: z.boolean().optional(),
});

export const PriceHistory = z.object({ variantId: id, price: z.number(), at: iso, source: PriceSourceKind });

export const Category = z.object({
  id,
  slug: z.string(),
  name: z.string(),
  specTemplateId: id,
  parentId: id.optional(),
  renderImage: MediaRef.optional(),
});

export const SpecField = z.object({
  key: z.string(),
  label: z.string(),
  type: z.enum(["text", "number", "bool", "select"]),
  unit: z.string().optional(),
  group: z.string(),
  showInCompare: z.boolean(),
  options: z.array(z.string()).optional(),
});
export const SpecTemplate = z.object({ id, fields: z.array(SpecField) });

export const Brand = z.object({
  id,
  slug: z.string(),
  name: z.string(),
  story: z.string().optional(),
  authorised: z.boolean(),
});
export const Mount = z.object({ id, name: z.string(), brandIds: z.array(id) });
export const MountCompat = z.object({
  lensMountId: id,
  bodyMountId: id,
  adapter: z.string().optional(),
  af: z.enum(["full", "limited", "manual"]),
});

export const ShootType = z.enum(["wedding", "wildlife", "cinema", "travel", "astro", "street"]);
export const Kit = z.object({
  id,
  slug: z.string(),
  name: z.string(),
  shootType: ShootType,
  budget: z.enum(["starter", "pro", "flagship"]),
  productIds: z.array(id),
  note: z.string(),
});

const Customer = z.object({ name: z.string(), email: z.string(), phone: z.string(), city: z.string() });
const LineItem = z.object({ variantId: id, qty: z.number().int(), price: z.number() });

export const Order = z.object({
  id,
  number: z.string(),
  customer: Customer,
  items: z.array(LineItem),
  totals: z.object({ subtotal: z.number(), gst: z.number(), shipping: z.number(), total: z.number() }),
  status: z.enum(["new", "paid", "packed", "shipped", "delivered", "cancelled"]),
  createdAt: iso,
});
export const Quote = z.object({
  id,
  customer: Customer,
  items: z.array(LineItem),
  message: z.string(),
  status: z.enum(["new", "replied", "won", "lost"]),
  createdAt: iso,
});
export const Rental = z.object({
  id,
  productId: id,
  from: iso,
  to: iso,
  customer: Customer,
  deposit: z.number(),
  status: z.enum(["requested", "confirmed", "out", "returned", "cancelled"]),
});
export const TradeIn = z.object({
  id,
  customer: Customer,
  item: z.string(),
  condition: z.enum(["like-new", "good", "fair", "worn"]),
  photos: z.array(z.string()),
  estimate: z.tuple([z.number(), z.number()]),
  status: z.enum(["new", "inspecting", "offered", "accepted", "declined"]),
});

export const JournalPost = z.object({
  id,
  slug: z.string(),
  title: z.string(),
  excerpt: z.string(),
  cover: MediaRef,
  body: z.unknown(), // Tiptap JSON
  productIds: z.array(id),
  publishedAt: iso,
});

export const HomeSection = z.object({
  id,
  type: z.enum(["hero", "shootBy", "featured", "newArrivals", "brands", "shotOn", "kitTeaser", "trust"]),
  enabled: z.boolean(),
  order: z.number().int(),
  config: z.record(z.string(), z.unknown()),
});

export const SiteSettings = z.object({
  storeName: z.string(),
  tagline: z.string(),
  address: z.string(),
  phones: z.array(z.string()),
  whatsapp: z.string(),
  hours: z.array(z.object({ days: z.string(), time: z.string() })),
  mapUrl: z.string(),
  gstPercent: z.number(),
  delivery: z.object({ freeAbove: z.number(), fee: z.number(), days: z.string() }),
  emi: z.object({ minAmount: z.number(), months: z.array(z.number()), annualRate: z.number() }),
  legal: z.object({ gstin: z.string(), entity: z.string() }),
});

export const User = z.object({
  id,
  name: z.string(),
  email: z.string(),
  role: z.enum(["owner", "staff", "editor"]),
});

export const ShootPage = z.object({ slug: ShootType, name: z.string(), line: z.string(), intro: z.string() });
export const ShotOn = z.object({
  id,
  title: z.string(),
  cameraId: id,
  lensId: id,
  exif: z.object({ f: z.string(), shutter: z.string(), iso: z.string(), focal: z.string() }),
  photographer: z.string(),
  image: MediaRef.optional(),
});

export const QA = z.object({ categoryId: id, q: z.string(), a: z.string() });

export const Credit = z.object({
  asset: z.string(),
  author: z.string(),
  url: z.string(),
  license: z.string(),
});

export type MediaRef = z.infer<typeof MediaRef>;
export type Sensor = z.infer<typeof Sensor>;
export type Product = z.infer<typeof Product>;
export type Variant = z.infer<typeof Variant>;
export type Price = z.infer<typeof Price>;
export type PriceHistory = z.infer<typeof PriceHistory>;
export type Category = z.infer<typeof Category>;
export type SpecField = z.infer<typeof SpecField>;
export type SpecTemplate = z.infer<typeof SpecTemplate>;
export type Brand = z.infer<typeof Brand>;
export type Mount = z.infer<typeof Mount>;
export type MountCompat = z.infer<typeof MountCompat>;
export type ShootType = z.infer<typeof ShootType>;
export type Kit = z.infer<typeof Kit>;
export type Order = z.infer<typeof Order>;
export type Quote = z.infer<typeof Quote>;
export type Rental = z.infer<typeof Rental>;
export type TradeIn = z.infer<typeof TradeIn>;
export type JournalPost = z.infer<typeof JournalPost>;
export type HomeSection = z.infer<typeof HomeSection>;
export type SiteSettings = z.infer<typeof SiteSettings>;
export type User = z.infer<typeof User>;
export type Credit = z.infer<typeof Credit>;
export type ShootPage = z.infer<typeof ShootPage>;
export type ShotOn = z.infer<typeof ShotOn>;
export type QA = z.infer<typeof QA>;

/** Storefront read model: product joined with its variants, prices and brand. */
export type ProductListing = Product & {
  brand: Brand;
  mount?: Mount;
  variants: (Variant & { price: Price })[];
};
