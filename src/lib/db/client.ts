import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

/** Any Drizzle Postgres database over this schema (Neon over HTTP in the app, PGlite in tests). */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

let db: Database | undefined;

/** Lazily connects on first use, so REPO=mock builds never need DATABASE_URL. */
export function getDatabase(): Database {
  if (!db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("REPO=db but DATABASE_URL is not set (see docs/SETUP_PHASE2.md)");
    db = drizzle({ client: neon(url), schema }) as unknown as Database;
  }
  return db;
}
