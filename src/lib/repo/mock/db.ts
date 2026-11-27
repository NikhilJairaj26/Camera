import { cacheLife } from "next/cache";
import type * as T from "@/lib/data/schemas";
import brands from "@/mock/brands.json";
import categories from "@/mock/categories.json";
import credits from "@/mock/credits.json";
import homeSections from "@/mock/home-sections.json";
import journal from "@/mock/journal.json";
import kits from "@/mock/kits.json";
import meta from "@/mock/meta.json";
import mountCompat from "@/mock/mount-compat.json";
import mounts from "@/mock/mounts.json";
import orders from "@/mock/orders.json";
import priceHistory from "@/mock/price-history.json";
import prices from "@/mock/prices.json";
import products from "@/mock/products.json";
import qa from "@/mock/qa.json";
import quotes from "@/mock/quotes.json";
import rentals from "@/mock/rentals.json";
import settings from "@/mock/settings.json";
import shootTypes from "@/mock/shoot-types.json";
import shotOn from "@/mock/shot-on.json";
import specTemplates from "@/mock/spec-templates.json";
import tradeIns from "@/mock/trade-ins.json";
import users from "@/mock/users.json";
import variants from "@/mock/variants.json";

const DATE_KEY = /(At|^at|^from|^to)$/;

/** Shift every seed timestamp by `shift` ms so the seed anchor lands on "now" and the demo never goes stale. */
export function rebase<V>(value: V, shift: number): V {
  if (Array.isArray(value)) return value.map((v) => rebase(v, shift)) as V;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] =
        typeof v === "string" && DATE_KEY.test(k) && !Number.isNaN(Date.parse(v))
          ? new Date(Date.parse(v) + shift).toISOString()
          : rebase(v, shift);
    }
    return out as V;
  }
  return value;
}

// shortcut: seed is read-only on the server; admin edits (M7) live in a persisted client store merged over this.
export async function getDb() {
  "use cache";
  cacheLife("hours");
  const now = Date.now();
  const shift = now - Date.parse(meta.seedAnchor);
  return {
    now,
    ...rebase(
      {
        brands: brands as unknown as T.Brand[],
        categories: categories as unknown as T.Category[],
        credits: credits as unknown as T.Credit[],
        homeSections: homeSections as unknown as T.HomeSection[],
        journal: journal as unknown as T.JournalPost[],
        kits: kits as unknown as T.Kit[],
        mountCompat: mountCompat as unknown as T.MountCompat[],
        mounts: mounts as unknown as T.Mount[],
        orders: orders as unknown as T.Order[],
        priceHistory: priceHistory as unknown as T.PriceHistory[],
        prices: prices as unknown as T.Price[],
        products: products as unknown as T.Product[],
        qa: qa as unknown as T.QA[],
        quotes: quotes as unknown as T.Quote[],
        rentals: rentals as unknown as T.Rental[],
        settings: settings as unknown as T.SiteSettings,
        shootTypes: shootTypes as unknown as T.ShootPage[],
        shotOn: shotOn as unknown as T.ShotOn[],
        specTemplates: specTemplates as unknown as T.SpecTemplate[],
        tradeIns: tradeIns as unknown as T.TradeIn[],
        users: users as unknown as T.User[],
        variants: variants as unknown as T.Variant[],
      },
      shift,
    ),
  };
}
