// Postgres -> Snapshot, and the price writes. No Next.js imports: also used by the parity test on PGlite.
import { asc, inArray, sql } from "drizzle-orm";
import type * as T from "@/lib/data/schemas";
import type { Database } from "@/lib/db/client";
import * as s from "@/lib/db/schema";
import type { Snapshot } from "../core";
import type { PriceRepo } from "../types";

const DATE_KEYS = new Set(["createdAt", "updatedAt", "publishAt", "verifiedAt", "publishedAt", "at", "from", "to"]);

/** Postgres timestamptz text ("2026-11-28 09:00:00+00") -> ISO 8601 with milliseconds. */
function toIso(v: string): string {
  return new Date(v.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00")).toISOString();
}

/** Row -> domain object: drop nulls (optional fields are absent, not null), drop db-only columns, ISO dates. */
function clean<R>(row: Record<string, unknown>, drop: string[] = []): R {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    if (v === null || k === "pos" || drop.includes(k)) continue;
    out[k] = DATE_KEYS.has(k) && typeof v === "string" ? toIso(v) : v;
  }
  return out as R;
}

const all = <R>(rows: Record<string, unknown>[], drop?: string[]) => rows.map((r) => clean<R>(r, drop));

export async function loadSnapshot(db: Database, now = Date.now()): Promise<Snapshot> {
  const [
    brands, categories, credits, homeSections, journal, kits, mountCompat, mounts, orders, priceHistory,
    prices, products, qa, quotes, rentals, settings, shootTypes, shotOn, specTemplates, tradeIns, users, variants,
  ] = await Promise.all([
    db.select().from(s.brands).orderBy(asc(s.brands.pos)),
    db.select().from(s.categories).orderBy(asc(s.categories.pos)),
    db.select().from(s.credits).orderBy(asc(s.credits.pos)),
    db.select().from(s.homeSections).orderBy(asc(s.homeSections.order)),
    db.select().from(s.journalPosts).orderBy(asc(s.journalPosts.pos)),
    db.select().from(s.kits).orderBy(asc(s.kits.pos)),
    db.select().from(s.mountCompat).orderBy(asc(s.mountCompat.pos)),
    db.select().from(s.mounts).orderBy(asc(s.mounts.pos)),
    db.select().from(s.orders).orderBy(asc(s.orders.pos)),
    db.select().from(s.priceHistory).orderBy(asc(s.priceHistory.id)),
    db.select().from(s.prices),
    db.select().from(s.products).orderBy(asc(s.products.pos)),
    db.select().from(s.qa).orderBy(asc(s.qa.pos)),
    db.select().from(s.quotes).orderBy(asc(s.quotes.pos)),
    db.select().from(s.rentals).orderBy(asc(s.rentals.pos)),
    db.select().from(s.settings).limit(1),
    db.select().from(s.shootPages).orderBy(asc(s.shootPages.pos)),
    db.select().from(s.shotOn).orderBy(asc(s.shotOn.pos)),
    db.select().from(s.specTemplates).orderBy(asc(s.specTemplates.pos)),
    db.select().from(s.tradeIns).orderBy(asc(s.tradeIns.pos)),
    db.select().from(s.users).orderBy(asc(s.users.pos)),
    db.select().from(s.variants).orderBy(asc(s.variants.pos)),
  ]);
  if (!settings[0]) throw new Error("settings row missing: run npm run db:seed");
  return {
    now,
    brands: all(brands),
    categories: all(categories),
    credits: all(credits, ["id"]),
    homeSections: all(homeSections),
    journal: all(journal),
    kits: all(kits),
    mountCompat: all(mountCompat),
    mounts: all(mounts),
    orders: all(orders),
    priceHistory: all(priceHistory, ["id"]),
    prices: all<T.Price>(prices, ["cost"]), // cost is admin only and never leaves the db through the storefront
    products: all(products),
    qa: all(qa, ["id"]),
    quotes: all(quotes),
    rentals: all(rentals),
    settings: settings[0].data,
    shootTypes: all(shootTypes),
    shotOn: all(shotOn),
    specTemplates: all(specTemplates),
    tradeIns: all(tradeIns),
    users: all(users),
    variants: all(variants),
  };
}

const wholeRupees = (n: number | undefined, what: string) => {
  if (n !== undefined && !(Number.isInteger(n) && n > 0)) throw new Error(`${what} must be a positive whole number of rupees`);
};

/** Price writes. Every change is stamped verified now; price_history is written by the db trigger. */
export function priceWrites(db: Database): Pick<PriceRepo, "update" | "bulkUpdate"> {
  return {
    async update(variantId, patch) {
      wholeRupees(patch.price, "price");
      wholeRupees(patch.mrp, "mrp");
      const [row] = await db
        .update(s.prices)
        .set({
          ...patch,
          verifiedAt: patch.verifiedAt ?? new Date().toISOString(),
          source: patch.source ?? "manual",
        })
        .where(sql`${s.prices.variantId} = ${variantId}`)
        .returning();
      if (!row) throw new Error(`no price for variant ${variantId}`);
      return clean<T.Price>(row, ["cost"]);
    },
    async bulkUpdate(rows, source = "csv") {
      if (!rows.length) return [];
      rows.forEach((r) => (wholeRupees(r.price, `price for ${r.variantId}`), wholeRupees(r.mrp, `mrp for ${r.variantId}`)));
      // one statement: all rows change together or none do
      const values = sql.join(
        rows.map((r) => sql`(${r.variantId}, ${r.price}::integer, ${r.mrp ?? null}::integer)`),
        sql`, `,
      );
      await db.execute(sql`
        UPDATE prices AS p
        SET price = v.price, mrp = COALESCE(v.mrp, p.mrp), verified_at = now(), source = ${source}::price_source
        FROM (VALUES ${values}) AS v(variant_id, price, mrp)
        WHERE p.variant_id = v.variant_id`);
      const ids = rows.map((r) => r.variantId);
      return all<T.Price>(await db.select().from(s.prices).where(inArray(s.prices.variantId, ids)), ["cost"]);
    },
  };
}
