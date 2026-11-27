import type { Metadata } from "next";
import { ProductEditorRoute } from "@/components/admin/pages/EditorRoute";

export const metadata: Metadata = { title: "Edit product" };

export default function Page() {
  return <ProductEditorRoute />;
}
