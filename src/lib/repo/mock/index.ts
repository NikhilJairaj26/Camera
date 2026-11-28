import heroManifest from "@/mock/hero-manifest.json";
import { makeRepo } from "../core";
import type { Repo } from "../types";
import { getDb } from "./db";

const readOnly = (): never => {
  throw new Error("Mock repo is read-only on the server; admin edits live in the persisted client store (REPO=mock).");
};

export const mockRepo: Repo = makeRepo(
  getDb,
  { update: async () => readOnly(), bulkUpdate: async () => readOnly() },
  heroManifest as Parameters<typeof makeRepo>[2],
);
