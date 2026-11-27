import type { Metadata } from "next";
import { HomeBuilder } from "@/components/admin/pages/Content";

export const metadata: Metadata = { title: "Home builder" };

export default function Page() {
  return <HomeBuilder />;
}
