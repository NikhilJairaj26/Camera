# Data model (Phase 1 mock, Phase 2 Postgres)

Types live in `src/lib/data/schemas.ts` as Zod schemas; infer TS types from them. Mock seed JSON in `src/mock/*.json`. All reads/writes go through `src/lib/repo`.

## Entities
```ts
Product {
  id: string; slug: string; name: string; brandId: string; categoryId: string;
  mountId?: string;            // cameras + lenses
  sensor?: 'full-frame' | 'aps-c' | 'm43' | 'medium-format' | '1-inch';
  condition: 'new' | 'used';
  usedGrade?: 'A' | 'B' | 'C'; shutterCount?: number; warrantyMonths?: number;
  pitch: string;               // one-line, shop-owner voice
  description: string;         // markdown
  specs: Record<string, string | number | boolean>; // keys from SpecTemplate
  inTheBox: string[];
  accentColor?: string;        // hex
  showOnHome: boolean; featured: boolean; isNew: boolean;
  rentable?: { perDay: number; deposit: number };
  priceOnRequest: boolean;
  status: 'draft' | 'published' | 'scheduled'; publishAt?: string;
  media: { images: MediaRef[]; spin360?: MediaRef[]; model3d?: MediaRef; samples?: MediaRef[] };
  pairings: string[];          // product ids ("Goes great with")
  seo?: { title?: string; description?: string };
  createdAt: string; updatedAt: string;
}
Variant { id; productId; sku; label: 'Body only' | string; stock: number; }
Price { variantId; price: number; mrp?: number; sale?: { price: number; from: string; to: string };
        cost?: number /* admin only */; verifiedAt: string; source: 'manual' | 'csv' | 'sync'; locked?: boolean }
PriceHistory { variantId; price: number; at: string; source }
MediaRef { id; url; alt; width?; height?; credit?: { name: string; url: string; license: string } }
Category { id; slug; name; specTemplateId; parentId?; renderImage? }
SpecTemplate { id; fields: { key; label; type: 'text'|'number'|'bool'|'select'; unit?; group; showInCompare: boolean; options?: string[] }[] }
Brand { id; slug; name; story?; authorised: boolean }
Mount { id; name; brandIds: string[] }
MountCompat { lensMountId; bodyMountId; adapter?: string; af: 'full' | 'limited' | 'manual' }
Kit { id; slug; name; shootType; budget: 'starter'|'pro'|'flagship'; productIds: string[]; note }
Order { id; number; customer; items: { variantId; qty; price }[]; totals; status: 'new'|'paid'|'packed'|'shipped'|'delivered'|'cancelled'; createdAt }
Quote { id; customer; items; message; status: 'new'|'replied'|'won'|'lost'; createdAt }
Rental { id; productId; from; to; customer; deposit; status }
TradeIn { id; customer; item; condition; photos: string[]; estimate: [number, number]; status }
JournalPost { id; slug; title; excerpt; cover: MediaRef; body: TiptapJSON; productIds: string[]; publishedAt }
HomeSection { id; type: 'hero'|'shootBy'|'featured'|'newArrivals'|'brands'|'shotOn'|'kitTeaser'|'trust'; enabled; order; config }
SiteSettings { storeName; tagline; address; phones; whatsapp; hours; mapUrl; gstPercent; delivery; emi; legal }
User { id; name; email; role: 'owner'|'staff'|'editor' }
```

## Repository layer
```
src/lib/repo/types.ts      interface CatalogRepo { listProducts(q), getProduct(slug), ... }
                           interface PriceRepo { getPrice(variantId), history(variantId), update(...), bulkUpdate(...) }
                           interface ContentRepo, CommerceRepo, SettingsRepo
src/lib/repo/mock/*        Phase 1: reads src/mock JSON; admin writes go to a Zustand store persisted in localStorage
                           and are merged over seed data (client side). Storefront client components read through the
                           same merged store so admin edits show up live in the demo.
src/lib/repo/index.ts      export const repo = mockRepo  // Phase 2: dbRepo
```
`PriceSource` adapter interface (Phase 3 billing sync): `fetchPrices(): Promise<{ sku; price; stock }[]>`.

## Seed data to generate (M1)
~40 products across 8 categories: Cameras, Lenses, Lighting, Tripods & Support, Audio, Storage & Power, Bags, Drones/Gimbals. Use real model names (see `ASSETS.md` catalogue). Prices are **demo** INR values, roughly realistic; mark site footer "Demo prices". 90 days of price history per variant (a few small changes, one drop). 6 brands, 4 mounts (Sony E, Canon RF, Nikon Z, Fujifilm X) + compat table. 6 kits, 6 journal posts, 12 orders, 6 quotes, 4 rentals, 3 trade-ins.
