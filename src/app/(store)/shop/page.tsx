import type { Metadata } from "next";
import { ShopPage } from "@/components/store/ShopPage";

export const metadata: Metadata = { title: "Shop all gear" };

export default function Shop() {
  return <ShopPage />;
}
