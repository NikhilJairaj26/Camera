import type { Metadata } from "next";
import { ProductsList } from "@/components/admin/pages/Products";

export const metadata: Metadata = { title: "Products" };

export default function Page() {
  return <ProductsList />;
}
