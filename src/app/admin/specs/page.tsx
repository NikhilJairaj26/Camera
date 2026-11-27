import type { Metadata } from "next";
import { Specs } from "@/components/admin/pages/Settings";

export const metadata: Metadata = { title: "Spec templates" };

export default function Page() {
  return <Specs />;
}
