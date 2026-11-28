// Replace all db content with a Snapshot (the Phase 1 seed). Idempotent: truncates first.
// Relative .ts imports so plain Node (scripts/db-seed.mts) can load it.
import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type { Snapshot } from "../repo/core.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT, typeof s>;
const withPos = <R extends object>(rows: R[]) => rows.map((r, pos) => ({ ...r, pos }));

export async function seed(db: Db, d: Snapshot) {
  await db.execute(sql`TRUNCATE brands, mounts, mount_compat, spec_templates, categories, products, variants, prices,
    price_history, kits, journal_posts, home_sections, shoot_pages, shot_on, qa, credits, orders, quotes, rentals,
    trade_ins, settings, users RESTART IDENTITY CASCADE`);
  // parents before children
  await db.insert(s.brands).values(withPos(d.brands));
  await db.insert(s.mounts).values(withPos(d.mounts));
  await db.insert(s.mountCompat).values(withPos(d.mountCompat));
  await db.insert(s.specTemplates).values(withPos(d.specTemplates));
  await db.insert(s.categories).values(withPos(d.categories));
  await db.insert(s.products).values(withPos(d.products));
  await db.insert(s.variants).values(withPos(d.variants));
  // past history first, so the insert trigger on prices does not add a duplicate opening row
  await db.insert(s.priceHistory).values(d.priceHistory);
  await db.insert(s.prices).values(d.prices);
  await db.insert(s.kits).values(withPos(d.kits));
  await db.insert(s.journalPosts).values(withPos(d.journal));
  await db.insert(s.homeSections).values(d.homeSections);
  await db.insert(s.shootPages).values(withPos(d.shootTypes));
  await db.insert(s.shotOn).values(withPos(d.shotOn));
  await db.insert(s.qa).values(withPos(d.qa));
  await db.insert(s.credits).values(withPos(d.credits));
  await db.insert(s.orders).values(withPos(d.orders));
  await db.insert(s.quotes).values(withPos(d.quotes));
  await db.insert(s.rentals).values(withPos(d.rentals));
  await db.insert(s.tradeIns).values(withPos(d.tradeIns));
  await db.insert(s.users).values(withPos(d.users));
  await db.insert(s.settings).values({ id: 1, data: d.settings });
}

/** Seed JSON (src/mock) as a Snapshot, dates shifted so the seed anchor = `now`. */
export function snapshotFromSeed(json: Record<string, unknown>, rebase: <V>(v: V, shift: number) => V, now: number): Snapshot {
  const meta = json.meta as { seedAnchor: string };
  const shift = now - Date.parse(meta.seedAnchor);
  const pick = (k: string) => json[k] as never;
  return {
    now,
    ...rebase(
      {
        brands: pick("brands"),
        categories: pick("categories"),
        credits: pick("credits"),
        homeSections: pick("home-sections"),
        journal: pick("journal"),
        kits: pick("kits"),
        mountCompat: pick("mount-compat"),
        mounts: pick("mounts"),
        orders: pick("orders"),
        priceHistory: pick("price-history"),
        prices: pick("prices"),
        products: pick("products"),
        qa: pick("qa"),
        quotes: pick("quotes"),
        rentals: pick("rentals"),
        settings: pick("settings"),
        shootTypes: pick("shoot-types"),
        shotOn: pick("shot-on"),
        specTemplates: pick("spec-templates"),
        tradeIns: pick("trade-ins"),
        users: pick("users"),
        variants: pick("variants"),
      },
      shift,
    ),
  };
}
