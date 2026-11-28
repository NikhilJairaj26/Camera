import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getDatabase } from "@/lib/db/client";
import heroManifest from "@/mock/hero-manifest.json";
import { makeRepo, type Snapshot } from "../core";
import type { Repo } from "../types";
import { loadSnapshot, priceWrites } from "./load";

// shortcut: the whole snapshot is one cache entry (tiny catalogue, ~40 products); P2-M3 splits it per product /
// category / home with their own tags when admin writes land, and moves commerce out of the cache.
async function cachedSnapshot(): Promise<Snapshot> {
  "use cache";
  cacheLife("hours");
  cacheTag("db", "catalog", "prices", "content", "settings", "commerce");
  return loadSnapshot(getDatabase());
}

export const dbRepo: Repo = makeRepo(
  cachedSnapshot,
  {
    update: (...a) => priceWrites(getDatabase()).update(...a),
    bulkUpdate: (...a) => priceWrites(getDatabase()).bulkUpdate(...a),
  },
  heroManifest as Parameters<typeof makeRepo>[2],
);
