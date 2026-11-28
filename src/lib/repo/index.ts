import { dbRepo } from "./db";
import { mockRepo } from "./mock";

export type * from "./types";
// REPO=db reads Postgres (docs/SETUP_PHASE2.md); anything else keeps the Phase 1 seed data.
export const repo = process.env.REPO === "db" ? dbRepo : mockRepo;
