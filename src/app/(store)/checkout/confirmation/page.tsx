import type { Metadata } from "next";
import { Suspense } from "react";
import { Confirmation } from "@/components/store/Confirmation";

export const metadata: Metadata = { title: "Order confirmed" };

export default function ConfirmationPage() {
  return (
    <div className="container-grid min-h-[80vh] pt-32 pb-24">
      <Suspense>
        <Confirmation />
      </Suspense>
    </div>
  );
}
