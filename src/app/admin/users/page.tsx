import type { Metadata } from "next";
import { UsersPage } from "@/components/admin/pages/Settings";

export const metadata: Metadata = { title: "Users" };

export default function Page() {
  return <UsersPage />;
}
