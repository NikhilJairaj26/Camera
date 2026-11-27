import type { MetadataRoute } from "next";

// Phase 1 prototype: keep everything out of search engines.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
