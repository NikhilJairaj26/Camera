import type { Metadata } from "next";
import { Media } from "@/components/admin/pages/Settings";

export const metadata: Metadata = { title: "Media" };

export default function Page() {
  return <Media />;
}
