import type { Metadata } from "next";
import { Prices } from "@/components/admin/pages/Prices";

export const metadata: Metadata = { title: "Prices & stock" };

export default function Page() {
  return <Prices />;
}
