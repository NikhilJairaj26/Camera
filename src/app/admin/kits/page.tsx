import type { Metadata } from "next";
import { Kits } from "@/components/admin/pages/Content";

export const metadata: Metadata = { title: "Kits" };

export default function Page() {
  return <Kits />;
}
