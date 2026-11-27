import type { Metadata } from "next";
import { Checkout } from "@/components/store/Checkout";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="paper min-h-screen pt-16">
      <div className="container-grid pt-12 pb-24">
        <p className="font-mono text-[0.75rem] tracking-[0.08em] uppercase opacity-60">Checkout</p>
        <h1 className="mt-3 text-[2.75rem] font-semibold tracking-[-0.04em] md:text-[4rem]">Almost yours.</h1>
        <Checkout />
      </div>
    </div>
  );
}
