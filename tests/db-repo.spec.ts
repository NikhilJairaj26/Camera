// P2-M1 parity: migrations apply on a real Postgres (PGlite, in memory), the seed loads, the db repo returns exactly
// what the mock repo returns, and every price change writes price_history (db trigger).
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { expect, test } from "@playwright/test";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "../src/lib/db/schema";
import { seed, snapshotFromSeed } from "../src/lib/db/seed";
import { makeRepo } from "../src/lib/repo/core";
import { loadSnapshot, priceWrites } from "../src/lib/repo/db/load";
import { rebase } from "../src/lib/repo/rebase";

test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "node-only test, run once"));

const NOW = Date.parse("2026-11-28T12:00:00.000Z");
const json = Object.fromEntries(
  readdirSync("src/mock")
    .filter((f) => f.endsWith(".json"))
    .map((f) => [f.slice(0, -5), JSON.parse(readFileSync(`src/mock/${f}`, "utf8"))]),
);

async function freshDb() {
  const db = drizzle({ client: new PGlite(), schema });
  await migrate(db, { migrationsFolder: "drizzle" });
  const snap = snapshotFromSeed(json, rebase, NOW);
  await seed(db as never, snap);
  return { db, snap };
}

test("db snapshot equals the seed snapshot", async () => {
  const { db, snap } = await freshDb();
  const loaded = await loadSnapshot(db as never, NOW);
  // cost is admin-only and stripped on read
  const expected = { ...snap, prices: snap.prices.map((p) => ({ ...p, cost: undefined })) };
  for (const key of Object.keys(expected) as (keyof typeof expected)[]) expect(loaded[key], key).toEqual(expected[key]);
});

test("db repo answers like the mock repo", async () => {
  const { db, snap } = await freshDb();
  const noWrites = { update: async () => { throw new Error("x"); }, bulkUpdate: async () => { throw new Error("x"); } };
  const mock = makeRepo(async () => snap, noWrites, null);
  const real = makeRepo(() => loadSnapshot(db as never, NOW), noWrites, null);
  const strip = (v: unknown) => JSON.parse(JSON.stringify(v, (k, x) => (k === "cost" ? undefined : x)));
  const same = async (f: (r: typeof mock) => Promise<unknown>) => expect(strip(await f(real))).toEqual(strip(await f(mock)));

  for (const q of [{}, { category: "cameras" }, { mount: ["sony-e"], inStock: true }, { sort: "price-asc" as const }, { featured: true, limit: 4 }, { rentable: true }])
    await same((r) => r.catalog.listProducts(q));
  const slug = snap.products.find((p) => p.status === "published")!.slug;
  await same((r) => r.catalog.getProduct(slug));
  await same((r) => r.catalog.listCategories());
  await same((r) => r.catalog.listMountCompat());
  await same((r) => r.content.listHomeSections());
  await same((r) => r.content.getJournalPost(snap.journal[0].slug));
  await same((r) => r.content.listQA(snap.qa[0].categoryId));
  await same((r) => r.prices.history(snap.prices[0].variantId));
  await same((r) => r.commerce.listOrders());
  await same((r) => r.settings.getSettings());
  expect((await real.catalog.listProducts()).length).toBeGreaterThan(30);
});

test("every price change writes history; re-verifying does not", async () => {
  const { db, snap } = await freshDb();
  const w = priceWrites(db as never);
  const [a, b] = snap.prices;
  const count = async (id: string) =>
    (await db.select().from(schema.priceHistory).where(eq(schema.priceHistory.variantId, id))).length;
  const before = await count(a.variantId);

  const updated = await w.update(a.variantId, { price: a.price + 1000 });
  expect(updated.price).toBe(a.price + 1000);
  expect(Date.parse(updated.verifiedAt)).toBeGreaterThan(NOW - 60_000 * 60 * 24 * 365); // stamped now
  expect(await count(a.variantId)).toBe(before + 1);

  await w.update(a.variantId, {}); // mark verified only
  expect(await count(a.variantId)).toBe(before + 1);

  const beforeB = await count(b.variantId);
  const bulk = await w.bulkUpdate([
    { variantId: a.variantId, price: a.price + 2000 },
    { variantId: b.variantId, price: b.price - 500 },
  ]);
  expect(bulk.map((p) => p.source)).toEqual(["csv", "csv"]);
  expect(await count(a.variantId)).toBe(before + 2);
  expect(await count(b.variantId)).toBe(beforeB + 1);

  await expect(w.update(a.variantId, { price: -5 })).rejects.toThrow(/positive whole number/);

  // a brand-new variant's first price opens its history
  await db.insert(schema.variants).values({ id: "v-test", productId: snap.products[0].id, sku: "TEST-1", label: "Test", stock: 1 });
  await db.insert(schema.prices).values({ variantId: "v-test", price: 999, verifiedAt: new Date(NOW).toISOString(), source: "manual" });
  expect(await count("v-test")).toBe(1);
  const [{ n }] = (await db.execute(sql`SELECT count(*)::int AS n FROM price_history`)).rows as { n: number }[];
  expect(n).toBe(snap.priceHistory.length + 4);
});
