import type { Metadata } from "next";
import { Taxonomy } from "@/components/admin/pages/Settings";

export const metadata: Metadata = { title: "Categories" };

export default function Page() {
  return <Taxonomy tab="categories" />;
}
