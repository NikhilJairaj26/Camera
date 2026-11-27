import type { Metadata } from "next";
import { Inbox } from "@/components/admin/pages/Inbox";

export const metadata: Metadata = { title: "Trade-ins" };

export default function Page() {
  return <Inbox kind="trade-ins" />;
}
