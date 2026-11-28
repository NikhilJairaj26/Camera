// Load the Phase 1 seed (src/mock) into Postgres. Replaces all content.
// Usage: npm run db:seed   (reads DATABASE_URL from .env.local)
import { readdir, readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../src/lib/db/schema.ts";
import { seed, snapshotFromSeed } from "../src/lib/db/seed.ts";
import { rebase } from "../src/lib/repo/rebase.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set (see docs/SETUP_PHASE2.md)");

const json: Record<string, unknown> = {};
for (const f of await readdir("src/mock")) {
  if (f.endsWith(".json")) json[f.slice(0, -5)] = JSON.parse(await readFile(`src/mock/${f}`, "utf8"));
}
const db = drizzle({ client: neon(url), schema });
await seed(db as never, snapshotFromSeed(json, rebase, Date.now()));
console.log("seeded", (json.products as unknown[]).length, "products");
